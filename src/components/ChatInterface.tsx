import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { usePersonas, Persona } from '@/contexts/PersonaContext';
import { useChat, ChatMessage } from '@/contexts/ChatContext';
import { useToast } from '@/hooks/use-toast';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { DuoPicker } from './DuoPicker';
import { ChatMessages } from './ChatMessages';
import { AgentControls } from './AgentControls'; 
import { 
  Play, 
  Square, 
  RotateCcw, 
  Settings, 
  Sliders,
  MessageSquare,
  Zap,
  TestTube,
  ChevronDown,
  ChevronUp,
  Download
} from 'lucide-react';

interface ChatInterfaceProps {
  onOpenSettings: () => void;
}

// --- Request Envelope Builder: buildApiPayload ---
const resolveCustomPromptVariables = (
  templateString: string,
  currentPersona: Persona,
  otherPersona: Persona,
  topic: string,
  scenario: string,
  audiencePrompt: string
): string => {
  return templateString
    .replace(/\{\{currentPersonaName\}\}/g, currentPersona.name)
    .replace(/\{\{otherPersonaName\}\}/g, otherPersona.name)
    .replace(/\{\{currentPersonaMaxTokens\}\}/g, currentPersona.maxTokens.toString())
    .replace(/\{\{topic\}\}/g, topic)
    .replace(/\{\{scenario\}\}/g, scenario)
    .replace(/\{\{audiencePrompt\}\}/g, audiencePrompt);
};

const buildApiPayload = (
  currentPersona: Persona,
  otherPersona: Persona,
  messages: ChatMessage[],
  topic: string,
  scenario: string,
  audiencePrompt: string,
  isFirstMessage: boolean,
  outputMode: 'plain' | 'json_schema' | 'tool_call' | 'auto',
  selectedPersonaA: Persona | null,
  selectedPersonaB: Persona | null,
  modelName: string,
  historyLength: number,
  generateDefaultSystemPrompt: any
) => {
  // Generate the default system prompt
  const systemPrompt = generateDefaultSystemPrompt(
    currentPersona,
    otherPersona,
    messages,
    topic,
    scenario,
    audiencePrompt
  );

  const apiMessages: { role: string; content: string }[] = [
    { role: 'system', content: systemPrompt }
  ];

  // Transform conversation history for the model's perspective
  const transformedHistory = messages
    .filter(m => m.sender !== 'system')
    .map(m => ({
      role: m.personaName === currentPersona.name ? 'assistant' : 'user',
      content: m.content
    }));

  // Token-aware history trimming (use configured history length)
  const historyToInclude = transformedHistory.slice(-historyLength);
  apiMessages.push(...historyToInclude);

  // Dynamic Stop Sequences - comprehensive coverage
  const nameStops = [selectedPersonaA?.name, selectedPersonaB?.name]
    .filter((s): s is string => Boolean(s));

  const stopSequences = [
    'Agent A:', 'Agent B:', 'Me:',
    ...nameStops.map(n => `${n}:`),
    '\nAgent A:', '\nAgent B:', '\nMe:',
    ...nameStops.map(n => `\n${n}:`),
  ];

  const payload: any = {
    model: modelName,
    messages: apiMessages,
    temperature: currentPersona.temperature,
    top_p: currentPersona.topP,
    max_tokens: currentPersona.maxTokens,
    stop: stopSequences,
  };

  // Output Format Control
  const effectiveOutputMode = outputMode === 'auto' ? 'json_schema' : outputMode;

  if (effectiveOutputMode === 'json_schema') {
    payload.response_format = {
      type: 'json_schema',
      json_schema: {
        name: 'DuoMessage',
        schema: {
          type: 'object',
          properties: {
            text: { type: 'string' }
          },
          required: ['text'],
          additionalProperties: false
        }
      }
    };
  } else if (effectiveOutputMode === 'tool_call') {
    // ⚠️ ปิดไว้ก่อนจนกว่าจะยืนยันได้ว่า vLLM build นี้รองรับ tool calling
    // payload.tools = [
    //   {
    //     type: 'function',
    //     function: {
    //       name: 'emit_message',
    //       description: 'Emits a message as part of the conversation.',
    //       parameters: {
    //         type: 'object',
    //         properties: {
    //           text: { type: 'string', description: 'The content of the message to emit.' }
    //         },
    //         required: ['text']
    //       }
    //     }
    //   }
    // ];
    // payload.tool_choice = { type: 'function', function: { name: 'emit_message' } };
  }

  return payload;
};

// --- Output Policy Layer: processAgentResponse ---
const processAgentResponse = (
  rawData: any,
  requestedOutputMode: 'plain' | 'json_schema' | 'tool_call' | 'auto',
  strictMode: boolean,
  senderPersonaName: string,
  otherPersonaName: string,
  toast: ReturnType<typeof useToast>['toast']
): string => {
  let content = '';
  let effectiveOutputMode = requestedOutputMode;

  // Auto mode detection
  if (requestedOutputMode === 'auto') {
    if (rawData.choices?.[0]?.message?.tool_calls || rawData.choices?.[0]?.message?.function_call) {
      effectiveOutputMode = 'tool_call';
    } else if (rawData.choices?.[0]?.message?.content?.trim().startsWith('{') && 
               rawData.choices?.[0]?.message?.content?.trim().endsWith('}')) {
      effectiveOutputMode = 'json_schema';
    } else {
      effectiveOutputMode = 'plain';
    }
    
    if (effectiveOutputMode !== 'json_schema') {
      toast({
        title: "Output Mode Fallback",
        description: `Auto mode detected "${effectiveOutputMode}" format.`,
      });
    }
  }

  try {
    if (effectiveOutputMode === 'json_schema') {
      const msg = rawData.choices?.[0]?.message;
      
      // 1) ลองรูปแบบ content เป็น array (สเปคใหม่)
      if (Array.isArray(msg?.content)) {
        const jsonBlock = msg.content.find((c: any) => c?.type === 'output_json' && c?.json);
        if (jsonBlock?.json) {
          const j = jsonBlock.json;
          if (typeof j.text === 'string') {
            content = j.text.trim();
          } else {
            throw new Error('JSON block missing "text" field');
          }
        } else {
          const textBlock = msg.content.find((c: any) => c?.type === 'output_text' && typeof c?.text === 'string');
          if (textBlock?.text) {
            content = textBlock.text.trim();
            effectiveOutputMode = 'plain'; // Fallback to plain processing
          } else {
            throw new Error('No valid content block found in array');
          }
        }
      } else {
        // 2) ตกมาใช้รูปแบบเดิม (content เป็น string)
        const jsonContent = msg?.content;
        if (jsonContent) {
          try {
            const parsed = JSON.parse(jsonContent);
            if (parsed && typeof parsed.text === 'string') {
              content = parsed.text;
            } else {
              throw new Error('JSON missing "text" field');
            }
          } catch (jsonError) {
            console.warn('JSON parsing failed, falling back to plain:', jsonError);
            if (strictMode) {
              throw new Error('Strict mode: AI response was not valid JSON');
            } else {
              toast({
                title: "JSON Parse Failed",
                description: "AI response was not valid JSON. Processing as plain text.",
                variant: "destructive",
              });
              content = jsonContent;
              effectiveOutputMode = 'plain';
            }
          }
        }
      }
    } else if (effectiveOutputMode === 'tool_call') {
      const toolCalls = rawData.choices?.[0]?.message?.tool_calls;
      const functionCall = rawData.choices?.[0]?.message?.function_call;

      if (toolCalls && toolCalls.length > 0) {
        const emitCall = toolCalls.find((call: any) => call.function.name === 'emit_message');
        if (emitCall) {
          try {
            const args = JSON.parse(emitCall.function.arguments);
            if (typeof args.text === 'string') {
              content = args.text;
            } else {
              throw new Error('Tool call missing "text" field');
            }
          } catch (argError) {
            console.warn('Tool call parsing failed:', argError);
            toast({
              title: "Tool Call Failed",
              description: "AI tool call was malformed. Processing as plain text.",
              variant: "destructive",
            });
            content = rawData.choices?.[0]?.message?.content || '';
            effectiveOutputMode = 'plain';
          }
        } else {
          toast({
            title: "Wrong Tool Called",
            description: "AI didn't call emit_message. Processing as plain text.",
            variant: "destructive",
          });
          content = rawData.choices?.[0]?.message?.content || '';
          effectiveOutputMode = 'plain';
        }
      } else if (functionCall && functionCall.name === 'emit_message') {
        try {
          const args = JSON.parse(functionCall.arguments);
          if (typeof args.text === 'string') {
            content = args.text;
          } else {
            throw new Error('Function call missing "text" field');
          }
        } catch (argError) {
          console.warn('Function call parsing failed:', argError);
          if (strictMode) {
            throw new Error('Strict mode: AI tool call was malformed');
          } else {
            toast({
              title: "Tool Call Failed",
              description: "AI tool call was malformed. Processing as plain text.",
              variant: "destructive",
            });
            content = rawData.choices?.[0]?.message?.content || '';
            effectiveOutputMode = 'plain';
          }
        }
      } else {
        if (strictMode) {
          throw new Error('Strict mode: AI didn\'t call the expected tool');
        } else {
          toast({
            title: "No Tool Called",
            description: "AI didn't call the expected tool. Processing as plain text.",
            variant: "destructive",
          });
          content = rawData.choices?.[0]?.message?.content || '';
          effectiveOutputMode = 'plain';
        }
      }
    } else {
      // Plain mode
      content = rawData.choices?.[0]?.message?.content || '';
    }
  } catch (error) {
    console.error('Error processing agent response:', error);
    if (strictMode) {
      throw error; // Re-throw in strict mode
    } else {
      toast({
        title: "Response Processing Error",
        description: `Failed to process AI response: ${error instanceof Error ? error.message : String(error)}`,
        variant: "destructive",
      });
      content = rawData.choices?.[0]?.message?.content || '';
      effectiveOutputMode = 'plain';
    }
  }

  // --- Sanitization Policy (Two-Layer Defense) ---
  
  // 1. Remove surrounding quotes
  if (content.startsWith('"') && content.endsWith('"')) {
    content = content.slice(1, -1);
  }
  if (content.startsWith("'") && content.endsWith("'")) {
    content = content.slice(1, -1);
  }

  // 2. Remove speaker labels at the beginning
  const allPersonaNames = [
    senderPersonaName, otherPersonaName, 'Agent A', 'Agent B', 'Me',
    'The Comedian', 'The Critic', 'The Optimist', 'The Skeptic'
  ];
  
  const labelRegex = new RegExp(
    `^\\s*(${allPersonaNames.map(name => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\s*(\\([^)]+\\))?:\\s*`,
    'i'
  );
  content = content.replace(labelRegex, '');

  // 3. Cut off at other agent's dialogue
  const otherAgentLabels = allPersonaNames.filter(name => name !== senderPersonaName);
  
  // More precise regex: match line start + persona name + colon (no other characters before name)
  const otherAgentRegex = new RegExp(
    `\\n\\s*^(${otherAgentLabels.map(name => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\s*:`,
    'im'
  );
  
  const cutoffMatch = content.match(otherAgentRegex);
  if (cutoffMatch) {
    content = content.substring(0, cutoffMatch.index);
    toast({
      title: "Response Trimmed",
      description: "Removed other agent's dialogue from AI response.",
    });
  }

  // 4. Final cleanup
  content = content.trim();

  // 5. Check for empty content after sanitization
  if (!content) {
    console.warn('Content is empty after sanitization');
    throw new Error('AI response was empty after processing');
  }

  return content;
};

export function ChatInterface({ onOpenSettings }: ChatInterfaceProps) {
  const { selectedPersonaA, selectedPersonaB, setOnPresetApply } = usePersonas();
  const { 
    messages, 
    isRunning, 
    currentRound, 
    maxRounds, 
    topic, 
    scenario,
    firstSpeaker,
    initialMessage,
    audiencePrompt,
    vllmEndpoint,
    outputMode,
    modelName,
    historyLength,
    maxRetries,
    strictOutputMode,
    vllmEndpointA,
    vllmEndpointB,
    modelNameA,
    modelNameB,
    useSeparateEndpoints,
    customSystemPrompt,
    generateDefaultSystemPrompt,
    setTypingAgent,
    addMessage,
    clearMessages,
    setIsRunning,
    setCurrentRound,
    setMaxRounds,
    setTopic,
    setScenario,
    setFirstSpeaker,
    setInitialMessage,
    setAudiencePrompt,
    regenerateTrigger,
    setRegenerateTrigger
  } = useChat();
  const [useMockMode, setUseMockMode] = useState(false);
  const [showAudienceInstructionsInput, setShowAudienceInstructionsInput] = useState(false);
  const [showScenarioInput, setShowScenarioInput] = useState(false);
  const [showInitialMessageInput, setShowInitialMessageInput] = useState(false);
  const { toast } = useToast();
  
  // State & Refs for race condition prevention
  const isRunningRef = useRef(isRunning);
  const currentRoundRef = useRef(currentRound);
  const maxRoundsRef = useRef(maxRounds);
  const abortControllerRef = useRef<AbortController | null>(null);
  const generationIdRef = useRef<string | null>(null);

  const generateMockResponse = async (sender: 'A' | 'B', isFirstMessage = false) => {
    if (!selectedPersonaA || !selectedPersonaB) return;

    const currentGenerationId = generationIdRef.current;
    setTypingAgent(sender);
    const currentPersona = sender === 'A' ? selectedPersonaA : selectedPersonaB;
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));

    // Check generation ID and running state
    if (!isRunningRef.current || generationIdRef.current !== currentGenerationId) {
      setTypingAgent(null);
      return;
    }

    const generateContextualResponse = (persona: any, isFirstMessage: boolean, messageCount: number) => {
      if (isFirstMessage && messageCount === 0) {
        const scenarioContext = scenario.trim() ? ` in the context of: ${scenario}` : '';
        return `I'd like to start our discussion about ${topic}${scenarioContext}. Let me share my perspective...`;
      }
      
      const responseStyles = {
        optimistic: [
          `I find ${topic} incredibly exciting! There are so many opportunities here that we should explore.`,
          `That's a great point! Building on what you said, I think we can take this even further.`,
          `I love the energy in this discussion! Let me add another positive angle to consider.`,
          `Absolutely! And here's another reason why I'm optimistic about this direction.`,
          `This conversation is so inspiring! I believe we're onto something really important here.`
        ],
        critical: [
          `I need to push back on that. ${topic} has some serious issues we can't ignore.`,
          `Hold on - I think we're being too hasty here. Let me point out some problems with that approach.`,
          `I appreciate the enthusiasm, but the reality is more complicated than that.`,
          `That sounds nice in theory, but what about the practical challenges?`,
          `I'm concerned we're overlooking some major red flags here.`
        ],
        analytical: [
          `Let me break down ${topic} from a different analytical perspective.`,
          `The data suggests a more nuanced view of this situation.`,
          `If we examine this systematically, we can see several key factors at play.`,
          `Based on the evidence, I think we need to consider multiple variables here.`,
          `Let me present a structured analysis of what we're discussing.`
        ],
        creative: [
          `What if we approached ${topic} from a completely different angle?`,
          `I have a wild idea that might sound crazy, but hear me out...`,
          `Let's think outside the box for a moment - what if we tried something unconventional?`,
          `This reminds me of an interesting parallel we could explore.`,
          `I'm imagining some really innovative possibilities here.`
        ]
      };

      const prompt = persona.prompt.toLowerCase();
      let style = 'analytical';
      
      if (prompt.includes('optimist') || prompt.includes('positive') || prompt.includes('bright')) {
        style = 'optimistic';
      } else if (prompt.includes('critic') || prompt.includes('skeptic') || prompt.includes('challenge')) {
        style = 'critical';
      } else if (prompt.includes('creative') || prompt.includes('innovative') || prompt.includes('imaginative')) {
        style = 'creative';
      }
      
      const responses = responseStyles[style as keyof typeof responseStyles];
      const responseIndex = Math.min(messageCount, responses.length - 1);
      return responses[responseIndex];
    };

    const messageCount = messages.filter(m => m.sender === sender && m.sender !== 'system').length;
    const content = generateContextualResponse(currentPersona, isFirstMessage, messageCount);
    
    console.debug(`[Mock] Adding message from ${sender} (${currentPersona.name}):`, content.substring(0, 50) + '...');
    
    addMessage({
      sender,
      content,
      personaName: currentPersona.name,
    });

    setTypingAgent(null);

    // Continue conversation logic with generation ID check
    setTimeout(() => {
      if (!isRunningRef.current || generationIdRef.current !== currentGenerationId) {
        console.debug('[Mock] Stopping - not running or generation changed');
        return;
      }

      const nextSender = sender === 'A' ? 'B' : 'A';
      
      // Atomic round counting: B finishing = round complete
      if (sender === 'B') {
        console.debug(`[Mock] Completed exchange, incrementing round from ${currentRoundRef.current}`);
        setCurrentRound(prev => {
          const next = prev + 1;
          currentRoundRef.current = next;
          console.debug(`[Mock] Round updated to ${next}/${maxRoundsRef.current}`);
          return next;
        });
        
        if (currentRoundRef.current >= maxRoundsRef.current) {
          console.debug('[Mock] Max rounds reached, ending conversation');
          setIsRunning(false);
          isRunningRef.current = false;
          setTypingAgent(null);
          addMessage({
            sender: 'system',
            content: `🏁 Discussion completed after ${maxRoundsRef.current} rounds!`,
            personaName: 'System'
          });
          return;
        }
      }
      
      if (isRunningRef.current && generationIdRef.current === currentGenerationId) {
        console.debug(`[Mock] Continuing with ${nextSender}`);
        setTypingAgent(nextSender);
        generateMockResponse(nextSender, false);
      }
    }, 1500);
  };

  // --- Turn Runner: generateResponse ---
  const generateResponse = useCallback(async (sender: 'A' | 'B', isFirstMessage = false, retryCount = 0) => {
    if (!selectedPersonaA || !selectedPersonaB) return;

    setTypingAgent(sender);
    const currentPersona = sender === 'A' ? selectedPersonaA : selectedPersonaB;
    const otherPersona = sender === 'A' ? selectedPersonaB : selectedPersonaA;

    if (useMockMode) {
      return generateMockResponse(sender, isFirstMessage);
    }

    console.debug(`[Server] Generating response for ${sender} (${currentPersona.name})`);

    // Select the appropriate model and endpoint based on configuration
    const selectedModelName = useSeparateEndpoints 
      ? (sender === 'A' ? modelNameA : modelNameB)
      : modelName;
    
    const selectedEndpoint = useSeparateEndpoints
      ? (sender === 'A' ? vllmEndpointA : vllmEndpointB)
      : vllmEndpoint;

    // Abort any ongoing request and set new generation ID
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    const currentGenerationId = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    generationIdRef.current = currentGenerationId;
    abortControllerRef.current = new AbortController();
    const signal = abortControllerRef.current.signal;

    try {
      const payload = buildApiPayload(
        currentPersona,
        otherPersona,
        messages,
        topic,
        scenario,
        audiencePrompt,
        isFirstMessage,
        outputMode,
        selectedPersonaA,
        selectedPersonaB,
        selectedModelName,
        historyLength,
        generateDefaultSystemPrompt
      );

      const response = await fetch(`${selectedEndpoint}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: signal,
      });

      // Check if generation is still current
      if (generationIdRef.current !== currentGenerationId) {
        console.debug('[Server] Generation superseded, aborting');
        return;
      }

      if (!response.ok) {
        const text = await response.text();
        let detail = text;
        try {
          const j = JSON.parse(text);
          detail = j.error?.message || j.detail || text;
        } catch {}
        throw new Error(`vLLM API error: ${response.status} - ${detail}`);
      }

      const data = await response.json();
      
      // Process response through Output Policy Layer
      const content = processAgentResponse(
        data, 
        outputMode, 
        strictOutputMode,
        currentPersona.name, 
        otherPersona.name, 
        toast
      );

      // Final generation ID check before adding message
      if (generationIdRef.current !== currentGenerationId) {
        console.debug('[Server] Generation superseded after processing, aborting');
        return;
      }

      console.debug(`[Server] Adding message from ${sender} (${currentPersona.name}):`, content.substring(0, 50) + '...');

      addMessage({
        sender,
        content,
        personaName: currentPersona.name,
      });

      setTypingAgent(null);
      abortControllerRef.current = null;

      // Continue conversation logic with generation ID checks
      setTimeout(() => {
        if (!isRunningRef.current || generationIdRef.current !== currentGenerationId) {
          console.debug('[Server] Stopping - not running or generation changed');
          return;
        }

        const nextSender = sender === 'A' ? 'B' : 'A';
        
        // Atomic round counting: B finishing = round complete
        if (sender === 'B') {
          console.debug(`[Server] Completed exchange, incrementing round from ${currentRoundRef.current}`);
          setCurrentRound(prev => {
            const next = prev + 1;
            currentRoundRef.current = next;
            console.debug(`[Server] Round updated to ${next}/${maxRoundsRef.current}`);
            return next;
          });
          
          if (currentRoundRef.current >= maxRoundsRef.current) {
            console.debug('[Server] Max rounds reached, ending conversation');
            setIsRunning(false);
            isRunningRef.current = false;
            setTypingAgent(null);
            addMessage({
              sender: 'system',
              content: `🏁 Discussion completed after ${maxRoundsRef.current} rounds!`,
              personaName: 'System'
            });
            return;
          }
        }
        
        if (isRunningRef.current && generationIdRef.current === currentGenerationId) {
          console.debug(`[Server] Continuing with ${nextSender}`);
          setTypingAgent(nextSender);
          generateResponse(nextSender);
        }
      }, 1500);

    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        console.log('Generation aborted');
      } else {
        console.error(`Error generating response (attempt ${retryCount + 1}/${maxRetries + 1}):`, error);
        
        // Retry logic
        if (retryCount < maxRetries && generationIdRef.current === currentGenerationId) {
          console.debug(`[Server] Retrying generation (${retryCount + 1}/${maxRetries})`);
          toast({
            title: "Retrying Generation",
            description: `Attempt ${retryCount + 2}/${maxRetries + 1}...`,
          });
          
          // Wait a bit before retrying
          setTimeout(() => {
            if (generationIdRef.current === currentGenerationId) {
              generateResponse(sender, isFirstMessage, retryCount + 1);
            }
          }, 1000);
          return;
        }
        
        // Final failure - only show error if this generation is still current
        if (generationIdRef.current === currentGenerationId) {
          toast({
            title: "Generation Error",
            description: error instanceof Error ? error.message : "Failed to generate response after retries. Check your vLLM endpoint in Settings.",
            variant: "destructive",
          });
        }
      }
      
      if (generationIdRef.current === currentGenerationId) {
        setIsRunning(false);
        isRunningRef.current = false;
        setTypingAgent(null);
      }
      abortControllerRef.current = null;
    }
  }, [selectedPersonaA, selectedPersonaB, useMockMode, messages, topic, scenario, audiencePrompt, vllmEndpoint, outputMode, modelName, historyLength, maxRetries, strictOutputMode, vllmEndpointA, vllmEndpointB, modelNameA, modelNameB, useSeparateEndpoints, addMessage, setIsRunning, setCurrentRound, setTypingAgent, toast]);

  // Keep refs in sync with state values
  useEffect(() => {
    isRunningRef.current = isRunning;
  }, [isRunning]);

  useEffect(() => {
    currentRoundRef.current = currentRound;
  }, [currentRound]);

  useEffect(() => {
    maxRoundsRef.current = maxRounds;
  }, [maxRounds]);

  // Set up preset apply callback
  useEffect(() => {
    setOnPresetApply((preset) => {
      if (!preset) return;
      
      if (preset.maxRounds) setMaxRounds(preset.maxRounds);
      if (preset.topic) setTopic(preset.topic);
      if (preset.scenario) setScenario(preset.scenario);
      if (preset.firstSpeaker) setFirstSpeaker(preset.firstSpeaker);
      if (preset.initialMessage) setInitialMessage(preset.initialMessage);
      if (preset.audiencePrompt) setAudiencePrompt(preset.audiencePrompt);
    });
  }, [setMaxRounds, setTopic, setScenario, setFirstSpeaker, setInitialMessage, setAudiencePrompt, setOnPresetApply]);

  // Handle regenerate trigger
  useEffect(() => {
    if (regenerateTrigger) {
      // Cancel old generation and set new generation ID
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      
      const newGenerationId = Date.now().toString() + Math.random().toString(36).substr(2, 9);
      generationIdRef.current = newGenerationId;

      setIsRunning(true);
      isRunningRef.current = true;
      setCurrentRound(regenerateTrigger.newRound);
      currentRoundRef.current = regenerateTrigger.newRound;
      
      // Add system message
      addMessage({
        sender: 'system',
        content: `🔄 Regenerating conversation from this point... | Round ${regenerateTrigger.newRound + 1}/${maxRounds}`,
        personaName: 'System'
      });

      // Start generating response after a short delay
      setTimeout(() => {
        if (isRunningRef.current && generationIdRef.current === newGenerationId) {
          setTypingAgent(regenerateTrigger.nextSpeaker);
          generateResponse(regenerateTrigger.nextSpeaker, false);
        }
      }, 1000);

      setRegenerateTrigger(null);
    }
  }, [regenerateTrigger, setRegenerateTrigger, setIsRunning, setCurrentRound, addMessage, maxRounds, setTypingAgent, generateResponse]);

  const handleStart = async () => {
    if (!selectedPersonaA || !selectedPersonaB) {
      toast({
        title: "Select Both Personas",
        description: "Please select both Agent A and Agent B to start the conversation.",
        variant: "destructive",
      });
      return;
    }

    if (!topic.trim()) {
      toast({
        title: "Set a Topic",
        description: "Please enter a topic for the discussion.",
        variant: "destructive",
      });
      return;
    }

    // Set new generation ID for this conversation
    const newGenerationId = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    generationIdRef.current = newGenerationId;

    setIsRunning(true);
    isRunningRef.current = true;
    setCurrentRound(0);
    currentRoundRef.current = 0;
    
    const actualFirstSpeaker = firstSpeaker;
    
    // Add initial system message
    const scenarioText = scenario.trim() ? ` | Scenario: ${scenario}` : '';
    addMessage({
      sender: 'system',
      content: `🎭 Starting discussion: "${topic}"${scenarioText}`,
      personaName: 'System'
    });

    // Handle initial message
    if (initialMessage.trim()) {
      const speakerPersona = actualFirstSpeaker === 'A' ? selectedPersonaA : selectedPersonaB;
      addMessage({
        sender: actualFirstSpeaker,
        content: initialMessage,
        personaName: speakerPersona!.name,
      });
      
      const nextSpeaker = actualFirstSpeaker === 'A' ? 'B' : 'A';
      setTimeout(() => {
        if (isRunningRef.current && generationIdRef.current === newGenerationId) {
          setTypingAgent(nextSpeaker);
          generateResponse(nextSpeaker);
        }
      }, 1500);
    } else {
      setTypingAgent(actualFirstSpeaker);
      await generateResponse(actualFirstSpeaker, true);
    }
  };

  const handleStop = () => {
    // Abort any ongoing request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    // Clear generation ID to prevent any pending operations
    generationIdRef.current = null;

    setIsRunning(false);
    isRunningRef.current = false;
    setTypingAgent(null);
    toast({
      title: "Conversation Stopped",
      description: "The duo conversation has been paused.",
    });
  };

  const handleClear = () => {
    // Abort any ongoing request before clearing
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    
    generationIdRef.current = null;
    clearMessages();
    setCurrentRound(0);
    currentRoundRef.current = 0;
    setTypingAgent(null);
    toast({
      title: "Chat Cleared",
      description: "All messages have been cleared.",
    });
  };

  const handleExportChat = () => {
    if (messages.length === 0) {
      toast({
        title: "No Messages to Export",
        description: "Start a conversation first before exporting.",
        variant: "destructive",
      });
      return;
    }

    try {
      // Enhanced export metadata with telemetry
      const exportData = {
        exportedAt: new Date().toISOString(),
        version: "2.0",
        metadata: {
          topic,
          scenario: scenario || null,
          maxRounds,
          currentRound,
          audiencePrompt: audiencePrompt || null,
          firstSpeaker,
          initialMessage: initialMessage || null,
          outputMode,
          engine: "vLLM", // Could be dynamic in future
          vllmEndpoint,
          systemPolicyVersion: "1.0",
          personaA: selectedPersonaA ? {
            id: selectedPersonaA.id,
            name: selectedPersonaA.name,
            prompt: selectedPersonaA.prompt,
            temperature: selectedPersonaA.temperature,
            topP: selectedPersonaA.topP,
            maxTokens: selectedPersonaA.maxTokens,
            color: selectedPersonaA.color
          } : null,
          personaB: selectedPersonaB ? {
            id: selectedPersonaB.id,
            name: selectedPersonaB.name,
            prompt: selectedPersonaB.prompt,
            temperature: selectedPersonaB.temperature,
            topP: selectedPersonaB.topP,
            maxTokens: selectedPersonaB.maxTokens,
            color: selectedPersonaB.color
          } : null,
        },
        messages: messages.map(msg => ({
          id: msg.id,
          sender: msg.sender,
          content: msg.content,
          personaName: msg.personaName,
          timestamp: msg.timestamp
        }))
      };

      const jsonString = JSON.stringify(exportData, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
      link.download = `duo-chat-${timestamp}.json`;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      URL.revokeObjectURL(url);
      
      toast({
        title: "Chat Exported",
        description: `Conversation exported as ${link.download}`,
      });
    } catch (error) {
      console.error('Export error:', error);
      toast({
        title: "Export Failed",
        description: "Failed to export chat history.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex flex-col flex-1 h-full">
      {/* Header Toolbar */}
      <div className="flex items-center justify-between px-3 md:px-4 py-2 md:py-3 border-b bg-card/60 backdrop-blur">
        <div className="flex items-center gap-2 md:gap-3">
          <MessageSquare className="h-5 w-5 text-primary" />
          <span className="font-semibold text-base md:text-lg">Duo Chat AI</span>
          <Button
            variant="outline"
            size="sm" 
            onClick={() => setUseMockMode(!useMockMode)}
            className="gap-1 h-6 ml-1 md:ml-2 text-xs"
          >
            {useMockMode ? (
              <>
                <MessageSquare className="h-3 w-3" />
                <span className="hidden sm:inline">Test Mode</span>
                <span className="sm:hidden">Test</span>
              </>
            ) : (
              <>
                <Zap className="h-3 w-3" />
                <span className="hidden sm:inline">Server Mode</span>
                <span className="sm:hidden">Server</span>
              </>
            )}
          </Button>
          <Badge variant="outline" className="text-xs">
            {outputMode.toUpperCase()}
          </Badge>
        </div>

        <div className="flex items-center gap-1 md:gap-2">
          <ThemeToggle />
          <Button variant="outline" size="sm" onClick={onOpenSettings}>
            <Settings className="h-4 w-4 md:mr-2" />
            <span className="hidden md:inline">Settings</span>
          </Button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
        {/* Chat Panel */}
        <div className="flex-1 flex flex-col md:border-r order-2 md:order-1">
          <ChatMessages />
        </div>

        {/* Sidebar Controls */}
        <div className="w-full md:w-[28rem] bg-card/40 p-3 md:p-4 space-y-3 md:space-y-4 border-b md:border-b-0 order-1 md:order-2 overflow-y-auto max-h-[45vh] md:max-h-[calc(100vh-8rem)]">
          {/* Duo Picker */}
          <DuoPicker />

          {/* Mobile: Compact Controls */}
          <div className="md:hidden">
            <div className="space-y-2 mb-3">
              {/* Topic and Rounds Row */}
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">Topic</label>
                  <Input
                    placeholder="Discussion topic..."
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">Rounds</label>
                  <Input
                    type="number"
                    min="1"
                    max="20"
                    value={maxRounds}
                    onChange={(e) => setMaxRounds(Number(e.target.value))}
                    className="text-sm"
                  />
                </div>
              </div>
              
              {/* Scenario Toggle */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-muted-foreground">Scenario (Optional)</label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-5 w-5 p-0"
                    onClick={() => setShowScenarioInput(!showScenarioInput)}
                  >
                    {showScenarioInput ? (
                      <ChevronUp className="h-3 w-3" />
                    ) : (
                      <ChevronDown className="h-3 w-3" />
                    )}
                  </Button>
                </div>
                {showScenarioInput && (
                  <Textarea
                    placeholder="Set a specific scenario or context..."
                    value={scenario}
                    onChange={(e) => setScenario(e.target.value)}
                    rows={2}
                    className="resize-none text-sm"
                  />
                )}
              </div>
              
              {/* Audience Instructions Toggle */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-muted-foreground">Audience Instructions (Optional)</label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-5 w-5 p-0"
                    onClick={() => setShowAudienceInstructionsInput(!showAudienceInstructionsInput)}
                  >
                    {showAudienceInstructionsInput ? (
                      <ChevronUp className="h-3 w-3" />
                    ) : (
                      <ChevronDown className="h-3 w-3" />
                    )}
                  </Button>
                </div>
                {showAudienceInstructionsInput && (
                  <Textarea
                    placeholder="Additional context for both agents..."
                    value={audiencePrompt}
                    onChange={(e) => setAudiencePrompt(e.target.value)}
                    rows={2}
                    className="resize-none text-sm"
                  />
                )}
              </div>
              
              {/* First Speaker and Initial Message Row */}
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">First Speaker</label>
                  <Select value={firstSpeaker} onValueChange={setFirstSpeaker}>
                    <SelectTrigger className="text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A">Agent A</SelectItem>
                      <SelectItem value="B">Agent B</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-muted-foreground">Initial Message (Optional)</label>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-5 w-5 p-0"
                      onClick={() => setShowInitialMessageInput(!showInitialMessageInput)}
                    >
                      {showInitialMessageInput ? (
                        <ChevronUp className="h-3 w-3" />
                      ) : (
                        <ChevronDown className="h-3 w-3" />
                      )}
                    </Button>
                  </div>
                  {showInitialMessageInput && (
                    <Textarea
                      placeholder="Set a specific opening message..."
                      value={initialMessage}
                      onChange={(e) => setInitialMessage(e.target.value)}
                      rows={2}
                      className="resize-none text-sm"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Desktop: Full Controls */}
          <div className="hidden md:block space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Conversation Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">First Speaker</label>
                    <Select value={firstSpeaker} onValueChange={setFirstSpeaker}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="A">Agent A</SelectItem>
                        <SelectItem value="B">Agent B</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Max Rounds</label>
                    <Input
                      type="number"
                      min="1"
                      max="20"
                      value={maxRounds}
                      onChange={(e) => setMaxRounds(Number(e.target.value))}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Discussion Topic</label>
                  <Input
                    placeholder="What should they discuss?"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Audience Instructions</label>
                  <Textarea
                    placeholder="Additional context for both agents..."
                    value={audiencePrompt}
                    onChange={(e) => setAudiencePrompt(e.target.value)}
                    rows={3}
                    className="resize-none"
                  />
                </div>

                <Accordion type="multiple" className="w-full">
                  <AccordionItem value="scenario">
                    <AccordionTrigger className="text-sm font-medium">
                      Scenario (Optional)
                    </AccordionTrigger>
                    <AccordionContent>
                      <Textarea
                        placeholder="Set a specific scenario or context for the discussion..."
                        value={scenario}
                        onChange={(e) => setScenario(e.target.value)}
                        rows={3}
                        className="resize-none"
                      />
                    </AccordionContent>
                  </AccordionItem>
                  
                  <AccordionItem value="initial-message">
                    <AccordionTrigger className="text-sm font-medium">
                      Initial Message (Optional)
                    </AccordionTrigger>
                    <AccordionContent>
                      <Textarea
                        placeholder="Set a specific opening message for the first speaker..."
                        value={initialMessage}
                        onChange={(e) => setInitialMessage(e.target.value)}
                        rows={3}
                        className="resize-none"
                      />
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>

              </CardContent>
            </Card>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            {!isRunning ? (
              <Button onClick={handleStart} className="flex-1 gap-2">
                <Play className="h-4 w-4" />
                Start
              </Button>
            ) : (
              <Button onClick={handleStop} variant="destructive" className="flex-1 gap-2">
                <Square className="h-4 w-4" />
                Stop
              </Button>
            )}
            <Button onClick={handleExportChat} variant="outline" className="gap-2" disabled={isRunning || messages.length === 0}>
              <Download className="h-4 w-4" />
              Export
            </Button>
            <Button onClick={handleClear} variant="outline" className="gap-2" disabled={isRunning}>
              <RotateCcw className="h-4 w-4" />
              Clear
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}