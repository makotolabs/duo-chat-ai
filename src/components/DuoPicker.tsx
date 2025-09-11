import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { usePersonas, type Persona } from '@/contexts/PersonaContext';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeftRight, Shuffle, Star, Sliders } from 'lucide-react';
import { AgentControls } from './AgentControls';

const getPersonaColor = (color: string) => {
  const colors = {
    blue: 'bg-blue-500',
    purple: 'bg-purple-500', 
    green: 'bg-green-500',
    orange: 'bg-orange-500',
  };
  return colors[color as keyof typeof colors] || colors.blue;
};

export function DuoPicker() {
  const { 
    personas, 
    duoPresets, 
    selectedPersonaA, 
    selectedPersonaB, 
    selectPersonaA, 
    selectPersonaB, 
    swapPersonas,
    applyDuoPreset
  } = usePersonas();
  const { toast } = useToast();
  const [presetOpen, setPresetOpen] = useState(false);
  const [agentControlsOpen, setAgentControlsOpen] = useState(false);

  const handleSwap = () => {
    swapPersonas();
    toast({
      title: "Personas Swapped",
      description: `${selectedPersonaB?.name || 'None'} ↔ ${selectedPersonaA?.name || 'None'}`,
    });
  };

  const handlePresetSelect = (presetId: string) => {
    applyDuoPreset(presetId);
    setPresetOpen(false);
    const preset = duoPresets.find(p => p.id === presetId);
    if (preset) {
      toast({
        title: "Preset Applied",
        description: `Loaded "${preset.name}" configuration`,
      });
    }
  };

  return (
    <Card className="p-4">
      <div className="space-y-4">
        {/* Preset Selector */}
        <div className="flex items-center justify-between gap-2">
          <Popover open={presetOpen} onOpenChange={setPresetOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <Star className="h-3 w-3" />
                Quick Presets
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64" align="start">
              <div className="space-y-2">
                <h4 className="font-medium text-sm">Duo Presets</h4>
                {duoPresets.length > 0 ? (
                  duoPresets.map((preset) => {
                    const personaA = personas.find(p => p.id === preset.personaAId);
                    const personaB = personas.find(p => p.id === preset.personaBId);
                    return (
                      <Button
                        key={preset.id}
                        variant="ghost"
                        className="w-full justify-start text-left h-auto p-2"
                        onClick={() => handlePresetSelect(preset.id)}
                      >
                        <div>
                          <div className="font-medium text-sm">{preset.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {personaA?.name || 'Unknown'} vs {personaB?.name || 'Unknown'}
                          </div>
                        </div>
                      </Button>
                    );
                  })
                ) : (
                  <p className="text-sm text-muted-foreground">No presets available</p>
                )}
              </div>
            </PopoverContent>
          </Popover>
          
          <Sheet open={agentControlsOpen} onOpenChange={setAgentControlsOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <Sliders className="h-3 w-3" />
                <span className="hidden sm:inline">Controls</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80 md:w-96">
              <SheetHeader>
                <SheetTitle>Agent Controls</SheetTitle>
              </SheetHeader>
              <AgentControls />
            </SheetContent>
          </Sheet>
        </div>

        {/* Main Duo Picker */}
        <div className="flex items-center gap-3">
          {/* Agent A Selector */}
          <div className="flex-1">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-500" />
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Agent A
                </span>
              </div>
              <Select 
                value={selectedPersonaA?.id || ''} 
                onValueChange={(value) => {
                  const persona = personas.find(p => p.id === value);
                  if (persona) selectPersonaA(persona);
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select Agent A">
                    {selectedPersonaA && (
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${getPersonaColor(selectedPersonaA.color)}`} />
                        <span>{selectedPersonaA.name}</span>
                      </div>
                    )}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {personas.map((persona) => (
                    <SelectItem key={persona.id} value={persona.id}>
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${getPersonaColor(persona.color)}`} />
                        <span>{persona.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* VS Divider with Swap Button */}
          <div className="flex flex-col items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">VS</span>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={handleSwap}
              disabled={!selectedPersonaA || !selectedPersonaB}
            >
              <ArrowLeftRight className="h-3 w-3" />
            </Button>
          </div>

          {/* Agent B Selector */}
          <div className="flex-1">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-purple-500" />
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Agent B
                </span>
              </div>
              <Select 
                value={selectedPersonaB?.id || ''} 
                onValueChange={(value) => {
                  const persona = personas.find(p => p.id === value);
                  if (persona) selectPersonaB(persona);
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select Agent B">
                    {selectedPersonaB && (
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${getPersonaColor(selectedPersonaB.color)}`} />
                        <span>{selectedPersonaB.name}</span>
                      </div>
                    )}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {personas.map((persona) => (
                    <SelectItem key={persona.id} value={persona.id}>
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${getPersonaColor(persona.color)}`} />
                        <span>{persona.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

      </div>
    </Card>
  );
}