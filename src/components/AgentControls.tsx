import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { usePersonas } from '@/contexts/PersonaContext';
import { ExternalLink, Thermometer, Target, Hash } from 'lucide-react';

export function AgentControls() {
  const { selectedPersonaA, selectedPersonaB, updatePersona } = usePersonas();

  const handlePersonaUpdate = (personaId: string, field: string, value: number) => {
    updatePersona(personaId, { [field]: value });
  };

  const PersonaControls = ({ persona, agentLabel }: { persona: any, agentLabel: string }) => {
    if (!persona) {
      return (
        <div className="text-center text-muted-foreground py-8">
          <p>No persona selected</p>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {/* Persona Info */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${agentLabel === 'A' ? 'bg-blue-500' : 'bg-purple-500'}`} />
              {persona.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-xs text-muted-foreground leading-relaxed">
              {persona.prompt.length > 100 
                ? `${persona.prompt.substring(0, 100)}...` 
                : persona.prompt}
            </p>
            <div className="flex justify-end mt-2">
              <Button variant="ghost" size="sm" className="h-6 text-xs">
                <ExternalLink className="h-3 w-3 mr-1" />
                Edit in Settings
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Generation Parameters */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium flex items-center gap-2">
            <Thermometer className="h-4 w-4" />
            Generation Controls
          </h4>

          {/* Temperature */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs">Temperature</Label>
              <Badge variant="outline" className="text-xs">
                {persona.temperature.toFixed(1)}
              </Badge>
            </div>
            <Slider
              value={[persona.temperature]}
              onValueChange={([value]) => handlePersonaUpdate(persona.id, 'temperature', value)}
              min={0}
              max={2}
              step={0.1}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">
              Controls randomness. Higher values = more creative
            </p>
          </div>

          {/* Top P */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs">Top P</Label>
              <Badge variant="outline" className="text-xs">
                {persona.topP.toFixed(2)}
              </Badge>
            </div>
            <Slider
              value={[persona.topP]}
              onValueChange={([value]) => handlePersonaUpdate(persona.id, 'topP', value)}
              min={0.1}
              max={1}
              step={0.05}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">
              Nucleus sampling. Lower values = more focused
            </p>
          </div>

          {/* Max Tokens */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs">Max Tokens</Label>
              <Badge variant="outline" className="text-xs">
                {persona.maxTokens}
              </Badge>
            </div>
            <Slider
              value={[persona.maxTokens]}
              onValueChange={([value]) => handlePersonaUpdate(persona.id, 'maxTokens', value)}
              min={50}
              max={500}
              step={10}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">
              Maximum response length
            </p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4 p-2">
      <div>
        <h3 className="text-lg font-semibold">Agent Controls</h3>
        <p className="text-sm text-muted-foreground">
          Fine-tune generation parameters for each agent
        </p>
      </div>

      <Tabs defaultValue="agent-a" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="agent-a" className="gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-500" />
            Agent A
          </TabsTrigger>
          <TabsTrigger value="agent-b" className="gap-2">
            <div className="w-2 h-2 rounded-full bg-purple-500" />
            Agent B
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="agent-a" className="mt-4">
          <PersonaControls persona={selectedPersonaA} agentLabel="A" />
        </TabsContent>
        
        <TabsContent value="agent-b" className="mt-4">
          <PersonaControls persona={selectedPersonaB} agentLabel="B" />
        </TabsContent>
      </Tabs>
    </div>
  );
}