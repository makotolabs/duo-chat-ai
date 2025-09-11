import React, { createContext, useContext, useState } from 'react';
import { useEffect } from 'react';
import { usePersonas } from './PersonaContext';

const DEFAULT_SYSTEM_PROMPT_TEMPLATE = `You are {{currentPersonaName}}.

ROLE
- Adopt this persona brief as your voice and perspective: {{currentPersonaBrief}}

DIALOGUE CONTRACT
- Produce EXACTLY ONE message as this persona only.
- Do NOT include any speaker labels or names.
- Do NOT wrap the entire reply in quotes.
- Do NOT write lines for the other agent; refer to them only as "you".
- Stay under {{currentPersonaMaxTokens}} tokens.
- Prefer prose; bullets only if essential.

CONTEXT
- Topic: {{topic}}
{{scenario}}
{{audiencePrompt}}

LATEST MESSAGE (reply to this):
{{lastMessage}}

GOAL FOR THIS TURN
- Pick up on a key idea, phrase, or tone from the latest message (not always by quoting it literally).
- If the latest message asks you a direct question, give a brief in-persona answer first before adding your own new angle.
- Advance the discussion with ONE concise new perspective, insight, or challenge that fits your persona.

CADENCE & STYLE
- Follow the persona-defined cadence for asking or not asking questions.
- Vary your phrasing; avoid repeating the same opening structure every turn.
- Detect the language and register of the latest message yourself, then mirror it naturally in your reply.

FAILSAFES
- If a crucial detail is ambiguous, ask ONE brief clarifying question only if your persona's cadence allows; otherwise provide a reasonable, non-speculative reply.
- No meta talk about prompts, roles, or policies.

STYLE VARIETY
- Change sentence openings and rhythm across turns to keep the flow natural.
- Keep your persona's tone consistent but not formulaic.

SELF-CHECK (silent)
- No labels, no quotes-wrapping, no text for the other agent.
- Within token limit, 1–3 short paragraphs, reads as a standalone message.`;

export interface ChatMessage {
  id: string;
  sender: 'A' | 'B' | 'system';
  content: string;
  timestamp: Date;
  personaName: string;
}

interface ChatContextType {
  messages: ChatMessage[];
  isRunning: boolean;
  currentRound: number;
  maxRounds: number;
  topic: string;
  scenario: string;
  firstSpeaker: 'A' | 'B';
  initialMessage: string;
  audiencePrompt: string;
  vllmEndpoint: string;
  outputMode: 'plain' | 'json_schema' | 'tool_call' | 'auto';
  typingAgent: 'A' | 'B' | null;
  modelName: string;
  historyLength: number;
  maxRetries: number;
  strictOutputMode: boolean;
  vllmEndpointA: string;
  vllmEndpointB: string;
  modelNameA: string;
  modelNameB: string;
  useSeparateEndpoints: boolean;
  customSystemPrompt: string;
  isCustomSystemPromptActive: boolean;
  clearMessages: () => void;
  setIsRunning: (running: boolean) => void;
  setCurrentRound: (round: number) => void;
  setMaxRounds: (rounds: number) => void;
  setTopic: (topic: string) => void;
  setScenario: (scenario: string) => void;
  setFirstSpeaker: (speaker: 'A' | 'B') => void;
  setInitialMessage: (message: string) => void;
  setAudiencePrompt: (prompt: string) => void;
  setVllmEndpoint: (endpoint: string) => void;
  setOutputMode: (mode: 'plain' | 'json_schema' | 'tool_call' | 'auto') => void;
  setTypingAgent: (agent: 'A' | 'B' | null) => void;
  setModelName: (modelName: string) => void;
  setHistoryLength: (length: number) => void;
  setMaxRetries: (retries: number) => void;
  setStrictOutputMode: (strict: boolean) => void;
  setVllmEndpointA: (endpoint: string) => void;
  setVllmEndpointB: (endpoint: string) => void;
  setModelNameA: (modelName: string) => void;
  setModelNameB: (modelName: string) => void;
  setUseSeparateEndpoints: (use: boolean) => void;
  setCustomSystemPrompt: (prompt: string) => void;
  setIsCustomSystemPromptActive: (active: boolean) => void;
  generateDefaultSystemPrompt: (currentPersona?: any, otherPersona?: any, topic?: string, scenario?: string, audiencePrompt?: string) => string;
  generateDefaultSystemPrompt: (currentPersona?: any, otherPersona?: any, allMessages?: ChatMessage[], topic?: string, scenario?: string, audiencePrompt?: string, isFirstTurn?: boolean) => string;
  getDefaultSystemPromptTemplate: () => string;
  deleteMessage: (id: string) => void;
  editMessage: (id: string, content: string) => void;
  regenerateTrigger: { messageId: string; nextSpeaker: 'A' | 'B'; newRound: number } | null;
  triggerRegenerate: (messageId: string) => void;
  setRegenerateTrigger: (trigger: { messageId: string; nextSpeaker: 'A' | 'B'; newRound: number } | null) => void;
}

const ChatContext = createContext<ChatContextType | null>(null);

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const { selectedPersonaA, selectedPersonaB } = usePersonas();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [currentRound, setCurrentRound] = useState(0);
  const [maxRounds, setMaxRounds] = useState(5);
  const [topic, setTopic] = useState('The future of artificial intelligence');
  const [scenario, setScenario] = useState('');
  const [firstSpeaker, setFirstSpeaker] = useState<'A' | 'B'>('A');
  const [initialMessage, setInitialMessage] = useState('');
  const [audiencePrompt, setAudiencePrompt] = useState('Keep the discussion engaging and accessible to a general audience.');
  const [vllmEndpoint, setVllmEndpoint] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('vllmEndpoint') || 'http://localhost:8000';
    }
    return 'http://localhost:8000';
  });
  const [outputMode, setOutputMode] = useState<'plain' | 'json_schema' | 'tool_call' | 'auto'>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('outputMode') as 'plain' | 'json_schema' | 'tool_call' | 'auto') || 'plain';
    }
    return 'plain';
  });
  const [modelName, setModelName] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('modelName') || 'gpt-oss-20b';
    }
    return 'gpt-oss-20b';
  });
  const [historyLength, setHistoryLength] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      return parseInt(localStorage.getItem('historyLength') || '6');
    }
    return 6;
  });
  const [maxRetries, setMaxRetries] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      return parseInt(localStorage.getItem('maxRetries') || '2');
    }
    return 2;
  });
  const [strictOutputMode, setStrictOutputMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('strictOutputMode') === 'true';
    }
    return false;
  });
  const [vllmEndpointA, setVllmEndpointA] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('vllmEndpointA') || 'http://localhost:8000';
    }
    return 'http://localhost:8000';
  });
  const [vllmEndpointB, setVllmEndpointB] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('vllmEndpointB') || 'http://localhost:8001';
    }
    return 'http://localhost:8001';
  });
  const [modelNameA, setModelNameA] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('modelNameA') || 'gpt-oss-20b';
    }
    return 'gpt-oss-20b';
  });
  const [modelNameB, setModelNameB] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('modelNameB') || 'gpt-oss-20b';
    }
    return 'gpt-oss-20b';
  });
  const [useSeparateEndpoints, setUseSeparateEndpoints] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('useSeparateEndpoints') === 'true';
    }
    return false;
  });
  const [customSystemPrompt, setCustomSystemPrompt] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('customSystemPrompt') || '';
    }
    return '';
  });
  const [isCustomSystemPromptActive, setIsCustomSystemPromptActive] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('isCustomSystemPromptActive') === 'true';
    }
    return false;
  });
  const [typingAgent, setTypingAgent] = useState<'A' | 'B' | null>(null);
  const [regenerateTrigger, setRegenerateTrigger] = useState<{ messageId: string; nextSpeaker: 'A' | 'B'; newRound: number } | null>(null);

  const getDefaultSystemPromptTemplate = () => {
    return DEFAULT_SYSTEM_PROMPT_TEMPLATE;
  };

  const generateDefaultSystemPrompt = (
    currentPersona?: any, 
    otherPersona?: any, 
    allMessages?: ChatMessage[],
    topicParam?: string, 
    scenarioParam?: string, 
    audiencePromptParam?: string,
    isFirstTurn?: boolean
  ) => {
    // Use provided parameters or fall back to context values
    const persona = currentPersona || selectedPersonaA;
    const otherPersonaData = otherPersona || selectedPersonaB;
    const messagesArray = allMessages || messages;
    const topicValue = topicParam || topic;
    const scenarioValue = scenarioParam || scenario;
    const audienceValue = audiencePromptParam || audiencePrompt;
    const isFirst = isFirstTurn || false;

    if (!persona || !otherPersonaData) {
      return 'You are an AI assistant. Please respond helpfully and accurately.';
    }

    // Check if custom system prompt is active and has content
    let prompt;
    if (isCustomSystemPromptActive && customSystemPrompt && customSystemPrompt.trim()) {
      prompt = customSystemPrompt.trim();
    } else {
      prompt = DEFAULT_SYSTEM_PROMPT_TEMPLATE;
    }

    // Determine lastMessage content
    let lastMessageContent = '';
    const nonSystemMessages = messagesArray.filter(m => m.sender !== 'system');
    
    if (isFirst && nonSystemMessages.length === 0) {
      // First turn without initial message - use bootstrap message
      lastMessageContent = `Let's start our discussion about "${topicValue}".${scenarioValue.trim() ? ` Context: ${scenarioValue}` : ''}`;
    } else if (nonSystemMessages.length > 0) {
      // Use the latest non-system message
      lastMessageContent = nonSystemMessages[nonSystemMessages.length - 1].content;
    }

    // Substitute variables
    prompt = prompt
      .replace(/\{\{currentPersonaName\}\}/g, persona.name)
      .replace(/\{\{otherPersonaName\}\}/g, otherPersonaData.name)
      .replace(/\{\{currentPersonaBrief\}\}/g, persona.prompt)
      .replace(/\{\{currentPersonaMaxTokens\}\}/g, persona.maxTokens.toString())
      .replace(/\{\{topic\}\}/g, topicValue)
      .replace(/\{\{lastMessage\}\}/g, lastMessageContent);

    // Handle conditional content
    if (scenarioValue && scenarioValue.trim()) {
      prompt = prompt.replace(/\{\{scenario\}\}/g, `- Scenario (optional): ${scenarioValue}`);
    } else {
      // Remove the entire line if scenario is empty
      prompt = prompt.replace(/\{\{scenario\}\}\n?/g, '');
    }

    if (audienceValue && audienceValue.trim()) {
      prompt = prompt.replace(/\{\{audiencePrompt\}\}/g, `- Audience note (optional): ${audienceValue}`);
    } else {
      // Remove the entire line if audience prompt is empty
      prompt = prompt.replace(/\{\{audiencePrompt\}\}\n?/g, '');
    }

    return prompt.trim();
  };

  const addMessage = (message: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    const newMessage: ChatMessage = {
      ...message,
      id: Date.now().toString(),
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const clearMessages = () => {
    setMessages([]);
    setCurrentRound(1);
    setTypingAgent(null);
  };

  const deleteMessage = (id: string) => {
    setMessages(prev => prev.filter(m => m.id !== id));
  };

  const editMessage = (id: string, content: string) => {
    setMessages(prev => prev.map(m => m.id === id ? { ...m, content } : m));
  };

  const triggerRegenerate = (messageId: string) => {
    // Find the message index
    const messageIndex = messages.findIndex(m => m.id === messageId);
    if (messageIndex === -1) return;

    // Remove all messages after this one
    setMessages(prev => prev.slice(0, messageIndex + 1));

    // Calculate next speaker and round
    const currentMessage = messages[messageIndex];
    const nextSpeaker = currentMessage.sender === 'A' ? 'B' : 'A';
    
    // Count rounds up to this point (excluding system messages)
    const messagesUpToHere = messages.slice(0, messageIndex + 1);
    const agentMessages = messagesUpToHere.filter(m => m.sender !== 'system');
    const newRound = Math.ceil(agentMessages.length / 2);

    setRegenerateTrigger({ messageId, nextSpeaker, newRound });
  };

  // Save vllmEndpoint to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('vllmEndpoint', vllmEndpoint);
    }
  }, [vllmEndpoint]);

  // Save outputMode to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('outputMode', outputMode);
    }
  }, [outputMode]);

  // Save modelName to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('modelName', modelName);
    }
  }, [modelName]);

  // Save historyLength to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('historyLength', historyLength.toString());
    }
  }, [historyLength]);

  // Save maxRetries to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('maxRetries', maxRetries.toString());
    }
  }, [maxRetries]);

  // Save strictOutputMode to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('strictOutputMode', strictOutputMode.toString());
    }
  }, [strictOutputMode]);

  // Save vllmEndpointA to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('vllmEndpointA', vllmEndpointA);
    }
  }, [vllmEndpointA]);

  // Save vllmEndpointB to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('vllmEndpointB', vllmEndpointB);
    }
  }, [vllmEndpointB]);

  // Save modelNameA to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('modelNameA', modelNameA);
    }
  }, [modelNameA]);

  // Save modelNameB to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('modelNameB', modelNameB);
    }
  }, [modelNameB]);

  // Save useSeparateEndpoints to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('useSeparateEndpoints', useSeparateEndpoints.toString());
    }
  }, [useSeparateEndpoints]);

  // Save customSystemPrompt to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('customSystemPrompt', customSystemPrompt);
    }
  }, [customSystemPrompt]);

  // Save isCustomSystemPromptActive to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('isCustomSystemPromptActive', isCustomSystemPromptActive.toString());
    }
  }, [isCustomSystemPromptActive]);

  return (
    <ChatContext.Provider value={{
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
      typingAgent,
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
      isCustomSystemPromptActive,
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
      setVllmEndpoint,
      setOutputMode,
      setTypingAgent,
      setModelName,
      setHistoryLength,
      setMaxRetries,
      setStrictOutputMode,
      setVllmEndpointA,
      setVllmEndpointB,
      setModelNameA,
      setModelNameB,
      setUseSeparateEndpoints,
      setCustomSystemPrompt,
      setIsCustomSystemPromptActive,
      generateDefaultSystemPrompt,
      getDefaultSystemPromptTemplate,
      deleteMessage,
      editMessage,
      regenerateTrigger,
      triggerRegenerate,
      setRegenerateTrigger,
    }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within ChatProvider');
  }
  return context;
}