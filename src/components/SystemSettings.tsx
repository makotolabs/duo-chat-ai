import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useChat } from '@/contexts/ChatContext';
import { usePersonas } from '@/contexts/PersonaContext';
import { useToast } from '@/hooks/use-toast';
import { Server, Zap, Globe, CheckCircle, AlertCircle, HelpCircle, RotateCcw, AlertTriangle } from 'lucide-react';

export function SystemSettings() {
  const { selectedPersonaA, selectedPersonaB } = usePersonas();
  const { 
    vllmEndpoint, 
    setVllmEndpoint, 
    outputMode, 
    setOutputMode, 
    modelName, 
    setModelName,
    historyLength,
    setHistoryLength,
    maxRetries,
    setMaxRetries,
    strictOutputMode,
    setStrictOutputMode,
    vllmEndpointA,
    setVllmEndpointA,
    vllmEndpointB,
    setVllmEndpointB,
    modelNameA,
    setModelNameA,
    modelNameB,
    setModelNameB,
    useSeparateEndpoints,
    setUseSeparateEndpoints,
    customSystemPrompt,
    isCustomSystemPromptActive,
    setCustomSystemPrompt,
    setIsCustomSystemPromptActive,
    getDefaultSystemPromptTemplate
  } = useChat();
  const { toast } = useToast();
  const [testingConnection, setTestingConnection] = React.useState(false);
  const [connectionStatus, setConnectionStatus] = React.useState<'unknown' | 'success' | 'error'>('unknown');
  const [models, setModels] = React.useState<string[]>([]);
  const [loadingModels, setLoadingModels] = React.useState(false);
  
  // Separate states for Agent A and B
  const [testingConnectionA, setTestingConnectionA] = React.useState(false);
  const [connectionStatusA, setConnectionStatusA] = React.useState<'unknown' | 'success' | 'error'>('unknown');
  const [modelsA, setModelsA] = React.useState<string[]>([]);
  const [loadingModelsA, setLoadingModelsA] = React.useState(false);
  
  const [testingConnectionB, setTestingConnectionB] = React.useState(false);
  const [connectionStatusB, setConnectionStatusB] = React.useState<'unknown' | 'success' | 'error'>('unknown');
  const [modelsB, setModelsB] = React.useState<string[]>([]);
  const [loadingModelsB, setLoadingModelsB] = React.useState(false);

  const testConnection = async () => {
    setTestingConnection(true);
    try {
      const response = await fetch(`${vllmEndpoint}/v1/models`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        setConnectionStatus('success');
        toast({
          title: "Connection Successful",
          description: "vLLM server is accessible and ready.",
        });
      } else {
        throw new Error(`HTTP ${response.status}`);
      }
    } catch (error) {
      setConnectionStatus('error');
      toast({
        title: "Connection Failed",
        description: error instanceof Error ? error.message : "Unable to connect to vLLM server.",
        variant: "destructive",
      });
    }
    setTestingConnection(false);
  };

  const handleEndpointChange = (value: string) => {
    setVllmEndpoint(value);
    setConnectionStatus('unknown');
    setModels([]); // Clear models when endpoint changes
  };

  const loadModels = async () => {
    if (!vllmEndpoint) return;
    
    setLoadingModels(true);
    try {
      const response = await fetch(`${vllmEndpoint}/v1/models`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const json = await response.json();
      const ids = (json?.data || []).map((m: any) => m.id).filter(Boolean);
      setModels(ids);
      
      // Set first model as default if no model is currently selected
      if (!modelName && ids[0]) {
        setModelName(ids[0]);
      }
      
      toast({
        title: "Models Loaded",
        description: `${ids.length} model(s) detected.`,
      });
    } catch (error) {
      toast({
        title: "Failed to Load Models",
        description: error instanceof Error ? error.message : "Unable to load models from vLLM server.",
        variant: "destructive",
      });
    }
    setLoadingModels(false);
  };

  // Helper functions for agent-specific operations
  const testConnectionAgent = async (
    endpoint: string,
    setTesting: (testing: boolean) => void,
    setStatus: (status: 'unknown' | 'success' | 'error') => void,
    agentName: string
  ) => {
    setTesting(true);
    try {
      const response = await fetch(`${endpoint}/v1/models`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        setStatus('success');
        toast({
          title: `${agentName} Connection Successful`,
          description: "vLLM server is accessible and ready.",
        });
      } else {
        throw new Error(`HTTP ${response.status}`);
      }
    } catch (error) {
      setStatus('error');
      toast({
        title: `${agentName} Connection Failed`,
        description: error instanceof Error ? error.message : `Unable to connect to ${agentName} vLLM server.`,
        variant: "destructive",
      });
    }
    setTesting(false);
  };

  const loadModelsAgent = async (
    endpoint: string,
    setLoading: (loading: boolean) => void,
    setModels: (models: string[]) => void,
    currentModel: string,
    setModel: (model: string) => void,
    agentName: string
  ) => {
    if (!endpoint) return;
    
    setLoading(true);
    try {
      const response = await fetch(`${endpoint}/v1/models`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const json = await response.json();
      const ids = (json?.data || []).map((m: any) => m.id).filter(Boolean);
      setModels(ids);
      
      // Set first model as default if no model is currently selected
      if (!currentModel && ids[0]) {
        setModel(ids[0]);
      }
      
      toast({
        title: `${agentName} Models Loaded`,
        description: `${ids.length} model(s) detected.`,
      });
    } catch (error) {
      toast({
        title: `Failed to Load ${agentName} Models`,
        description: error instanceof Error ? error.message : `Unable to load models from ${agentName} vLLM server.`,
        variant: "destructive",
      });
    }
    setLoading(false);
  };

  // Agent-specific handlers
  const handleTestConnectionA = () => testConnectionAgent(vllmEndpointA, setTestingConnectionA, setConnectionStatusA, "Agent A");
  const handleLoadModelsA = () => loadModelsAgent(vllmEndpointA, setLoadingModelsA, setModelsA, modelNameA, setModelNameA, "Agent A");
  const handleTestConnectionB = () => testConnectionAgent(vllmEndpointB, setTestingConnectionB, setConnectionStatusB, "Agent B");
  const handleLoadModelsB = () => loadModelsAgent(vllmEndpointB, setLoadingModelsB, setModelsB, modelNameB, setModelNameB, "Agent B");

  const getStatusBadge = (status: 'unknown' | 'success' | 'error') => {
    switch (status) {
      case 'success':
        return (
          <Badge className="bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-300 gap-1">
            <CheckCircle className="h-3 w-3" />
            Connected
          </Badge>
        );
      case 'error':
        return (
          <Badge variant="destructive" className="gap-1">
            <AlertCircle className="h-3 w-3" />
            Failed
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="gap-1">
            <Globe className="h-3 w-3" />
            Not Tested
          </Badge>
        );
    }
  };

  return (
    <TooltipProvider>
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-semibold">System Settings</h2>
        <p className="text-muted-foreground">
          Configure vLLM server connection and runtime options
        </p>
      </div>

      {/* vLLM Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Server className="h-5 w-5" />
            vLLM Server Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Endpoint URL */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="vllm-endpoint">Server Endpoint</Label>
              {getStatusBadge(connectionStatus)}
            </div>
            <div className="flex gap-2">
              <Input
                id="vllm-endpoint"
                type="url"
                value={vllmEndpoint}
                onChange={(e) => handleEndpointChange(e.target.value)}
                placeholder="http://localhost:8000"
                className="flex-1"
                disabled={useSeparateEndpoints}
              />
              <Button 
                onClick={testConnection} 
                disabled={testingConnection || !vllmEndpoint || useSeparateEndpoints}
                variant="outline"
              >
                {testingConnection ? 'Testing...' : 'Test'}
              </Button>
              <Button 
                onClick={loadModels} 
                disabled={loadingModels || !vllmEndpoint || useSeparateEndpoints}
                variant="outline"
              >
                {loadingModels ? 'Loading...' : 'Load Models'}
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              {useSeparateEndpoints 
                ? "Separate endpoints mode is enabled. Configure endpoints for each agent below."
                : "Enter the base URL of your vLLM server (e.g., http://localhost:8000)"
              }
            </p>
          </div>

          {/* Model Selection */}
          {models.length > 0 && !useSeparateEndpoints && (
            <div className="space-y-2">
              <Label htmlFor="model-select">Model</Label>
              <Select value={modelName} onValueChange={setModelName}>
                <SelectTrigger id="model-select">
                  <SelectValue placeholder="Select a model" />
                </SelectTrigger>
                <SelectContent>
                  {models.map((model) => (
                    <SelectItem key={model} value={model}>
                      {model}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground">
                Currently selected: <code className="bg-background border rounded px-1 py-0.5">{modelName}</code>
              </p>
            </div>
          )}

          {/* Separate Endpoints Toggle */}
          <div className="space-y-4 pt-4 border-t">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-sm font-medium">Use Separate Endpoints</Label>
                <p className="text-xs text-muted-foreground">
                  Configure different vLLM servers and models for Agent A and Agent B
                </p>
              </div>
              <Switch
                checked={useSeparateEndpoints}
                onCheckedChange={setUseSeparateEndpoints}
              />
            </div>
          </div>

          {/* Separate Agent Configuration */}
          {useSeparateEndpoints && (
            <div className="space-y-6 pt-4 border-t">
              <h4 className="font-medium text-sm">Agent Configuration</h4>
              
              <div className="grid gap-6 md:grid-cols-2">
                {/* Agent A Configuration */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                    <h5 className="font-medium text-sm">Agent A</h5>
                  </div>
                  
                  {/* Agent A Endpoint */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="vllm-endpoint-a" className="text-xs">Endpoint</Label>
                      {getStatusBadge(connectionStatusA)}
                    </div>
                    <div className="flex gap-2">
                      <Input
                        id="vllm-endpoint-a"
                        type="url"
                        value={vllmEndpointA}
                        onChange={(e) => {
                          setVllmEndpointA(e.target.value);
                          setConnectionStatusA('unknown');
                          setModelsA([]);
                        }}
                        placeholder="http://localhost:8000"
                        className="flex-1 text-xs"
                      />
                      <Button 
                        onClick={handleTestConnectionA} 
                        disabled={testingConnectionA || !vllmEndpointA}
                        variant="outline"
                        size="sm"
                        className="text-xs"
                      >
                        {testingConnectionA ? 'Testing...' : 'Test'}
                      </Button>
                    </div>
                    <Button 
                      onClick={handleLoadModelsA} 
                      disabled={loadingModelsA || !vllmEndpointA}
                      variant="outline"
                      size="sm"
                      className="w-full text-xs"
                    >
                      {loadingModelsA ? 'Loading...' : 'Load Models'}
                    </Button>
                  </div>

                  {/* Agent A Model Selection */}
                  {modelsA.length > 0 && (
                    <div className="space-y-2">
                      <Label htmlFor="model-select-a" className="text-xs">Model</Label>
                      <Select value={modelNameA} onValueChange={setModelNameA}>
                        <SelectTrigger id="model-select-a" className="text-xs">
                          <SelectValue placeholder="Select a model" />
                        </SelectTrigger>
                        <SelectContent>
                          {modelsA.map((model) => (
                            <SelectItem key={model} value={model} className="text-xs">
                              {model}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">
                        Selected: <code className="bg-background border rounded px-1 py-0.5">{modelNameA}</code>
                      </p>
                    </div>
                  )}
                </div>

                {/* Agent B Configuration */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-purple-500" />
                    <h5 className="font-medium text-sm">Agent B</h5>
                  </div>
                  
                  {/* Agent B Endpoint */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="vllm-endpoint-b" className="text-xs">Endpoint</Label>
                      {getStatusBadge(connectionStatusB)}
                    </div>
                    <div className="flex gap-2">
                      <Input
                        id="vllm-endpoint-b"
                        type="url"
                        value={vllmEndpointB}
                        onChange={(e) => {
                          setVllmEndpointB(e.target.value);
                          setConnectionStatusB('unknown');
                          setModelsB([]);
                        }}
                        placeholder="http://localhost:8001"
                        className="flex-1 text-xs"
                      />
                      <Button 
                        onClick={handleTestConnectionB} 
                        disabled={testingConnectionB || !vllmEndpointB}
                        variant="outline"
                        size="sm"
                        className="text-xs"
                      >
                        {testingConnectionB ? 'Testing...' : 'Test'}
                      </Button>
                    </div>
                    <Button 
                      onClick={handleLoadModelsB} 
                      disabled={loadingModelsB || !vllmEndpointB}
                      variant="outline"
                      size="sm"
                      className="w-full text-xs"
                    >
                      {loadingModelsB ? 'Loading...' : 'Load Models'}
                    </Button>
                  </div>

                  {/* Agent B Model Selection */}
                  {modelsB.length > 0 && (
                    <div className="space-y-2">
                      <Label htmlFor="model-select-b" className="text-xs">Model</Label>
                      <Select value={modelNameB} onValueChange={setModelNameB}>
                        <SelectTrigger id="model-select-b" className="text-xs">
                          <SelectValue placeholder="Select a model" />
                        </SelectTrigger>
                        <SelectContent>
                          {modelsB.map((model) => (
                            <SelectItem key={model} value={model} className="text-xs">
                              {model}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">
                        Selected: <code className="bg-background border rounded px-1 py-0.5">{modelNameB}</code>
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Connection Info */}
          <div className="border-t pt-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* How to run vLLM */}
            <div className="bg-muted/50 rounded-lg p-4">
              <h4 className="font-medium mb-2 flex items-center gap-2">
                <Zap className="h-4 w-4" />
                How to run vLLM
              </h4>
              <div className="text-sm text-muted-foreground space-y-2">
                <p>Start your vLLM server with:</p>
                <code className="block bg-background border rounded px-3 py-2 font-mono text-xs">
                  {useSeparateEndpoints 
                    ? "python -m vllm.entrypoints.openai.api_server --model your-model-name --port 8000 --enable-cors\npython -m vllm.entrypoints.openai.api_server --model your-model-name --port 8001 --enable-cors"
                    : "python -m vllm.entrypoints.openai.api_server --model your-model-name --port 8000 --enable-cors"
                  }
                </code>
                <p>
                  Replace <code className="bg-background border rounded px-1 py-0.5">your-model-name</code> with your desired model.
                  {useSeparateEndpoints && " Run separate servers on different ports for each agent."}
                </p>
              </div>
            </div>

            {/* Enable CORS */}
            <div className="bg-muted/50 rounded-lg p-4">
              <h4 className="font-medium mb-2 flex items-center gap-2">
                <Globe className="h-4 w-4" />
                Enable CORS
              </h4>
              <div className="text-sm text-muted-foreground space-y-2">
                <p>CORS is required for browser access:</p>
                <div className="space-y-1">
                  <p className="font-medium">Option 1: Enable all origins</p>
                  <code className="block bg-background border rounded px-2 py-1 font-mono text-xs text-foreground">
                    --enable-cors
                  </code>
                </div>
                <div className="space-y-1">
                  <p className="font-medium">Option 2: Specific origins</p>
                  <code className="block bg-background border rounded px-2 py-1 font-mono text-xs text-foreground">
                    --allowed-origins http://localhost:5173
                  </code>
                </div>
                <p className="text-xs">
                  Without CORS, your browser will block API requests from this web app to the vLLM server.
                </p>
              </div>
            </div>
          </div>

          {/* Runtime Info */}
          <div className="bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 dark:text-blue-300 mb-2">
              Runtime: {useSeparateEndpoints ? "Separate vLLM Servers" : "Single vLLM Server"}
            </h4>
            <p className="text-sm text-blue-700 dark:text-blue-400">
              {useSeparateEndpoints 
                ? "Agent A and Agent B will use separate vLLM servers, allowing different models for each agent."
                : "This interface will send requests to your vLLM server's OpenAI-compatible API endpoint at /v1/chat/completions"
              }
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Additional Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Advanced Options</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* History Length */}
          <div className="space-y-2">
            <Label htmlFor="history-length">Conversation History Length</Label>
            <div className="flex gap-2">
              <Input
                id="history-length"
                type="number"
                min="2"
                max="20"
                value={historyLength}
                onChange={(e) => setHistoryLength(Number(e.target.value))}
                className="w-24"
              />
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">
                  Number of previous messages to include as context for AI responses. 
                  Higher values provide more context but use more tokens.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-4">
            <div className="space-y-2">
              <div>
                <Label className="text-sm font-medium">Output Format</Label>
                <p className="text-xs text-muted-foreground">Control AI response format</p>
              </div>
              <Select value={outputMode} onValueChange={setOutputMode}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="plain">Plain Text</SelectItem>
                  <SelectItem value="json_schema">JSON Schema</SelectItem>
                  <SelectItem value="tool_call">Tool Call</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {outputMode === 'plain' && 'Simple plain text responses without formatting'}
                {outputMode === 'json_schema' && 'Force structured JSON responses with schema validation'}
                {outputMode === 'tool_call' && 'Use function/tool calling for structured responses'}
              </p>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-sm font-medium">Strict Output Mode</Label>
                  <p className="text-xs text-muted-foreground">Force AI to adhere to selected output format. Will fail if format is not met.</p>
                </div>
                <Switch
                  checked={strictOutputMode}
                  onCheckedChange={setStrictOutputMode}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="max-retries">Max Retries</Label>
                <Input
                  id="max-retries"
                  type="number"
                  min="0"
                  max="5"
                  value={maxRetries}
                  onChange={(e) => setMaxRetries(Number(e.target.value))}
                  className="w-24"
                />
                <p className="text-xs text-muted-foreground">
                  Number of times to retry AI generation on short/invalid responses.
                </p>
              </div>
            
            <div className="space-y-2">
              {/* Toggle Switch */}
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-sm font-medium">Enable Custom System Prompt</Label>
                  <p className="text-xs text-muted-foreground">Override the default system prompt with your own custom template</p>
                </div>
                <Switch
                  checked={isCustomSystemPromptActive}
                  onCheckedChange={setIsCustomSystemPromptActive}
                />
              </div>
              
              {/* Custom System Prompt Content - Smooth toggle */}
              <div className={`grid transition-all duration-300 ease-in-out ${
                isCustomSystemPromptActive 
                  ? 'grid-rows-[1fr] opacity-100' 
                  : 'grid-rows-[0fr] opacity-0'
              }`}>
                <div className="overflow-hidden">
                  <div className="space-y-4">
                    {/* Warning Message */}
                    <div className="bg-yellow-50 dark:bg-yellow-950/50 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="h-4 w-4 text-yellow-600 dark:text-yellow-400 mt-0.5 flex-shrink-0" />
                        <div className="text-sm">
                          <p className="font-medium text-yellow-800 dark:text-yellow-200 mb-1">
                            ⚠️ Developer Feature - Use with Caution
                          </p>
                          <p className="text-yellow-700 dark:text-yellow-300">
                            This is an advanced feature for developers only. Incorrect modifications may cause the AI to malfunction or produce unexpected results. Only modify if you understand system prompt engineering.
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Textarea
                        id="custom-system-prompt"
                        value={customSystemPrompt || getDefaultSystemPromptTemplate()}
                        onChange={(e) => setCustomSystemPrompt(e.target.value)}
                        rows={15}
                        className="resize-y font-mono text-xs"
                      />
                      <div className="flex items-center justify-between">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setCustomSystemPrompt('')}
                          className="gap-2"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Reset to Default
                        </Button>
                        <span className="text-xs text-muted-foreground">
                          {(customSystemPrompt || getDefaultSystemPromptTemplate()).length} characters
                        </span>
                      </div>
                    </div>
                    
                  </div>
                </div>
              </div>
            </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  </TooltipProvider>
  );
}