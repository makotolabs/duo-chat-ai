import React, { createContext, useContext, useState, useEffect } from 'react';

export interface Persona {
  id: string;
  name: string;
  prompt: string;
  temperature: number;
  topP: number;
  maxTokens: number;
  color: 'blue' | 'purple' | 'green' | 'orange';
}

export interface DuoPreset {
  id: string;
  name: string;
  personaAId: string;
  personaBId: string;
  maxRounds?: number;
  topic?: string;
  scenario?: string;
  firstSpeaker?: 'A' | 'B';
  initialMessage?: string;
  audiencePrompt?: string;
}

interface PersonaContextType {
  personas: Persona[];
  duoPresets: DuoPreset[];
  selectedPersonaA: Persona | null;
  selectedPersonaB: Persona | null;
  addPersona: (persona: Omit<Persona, 'id'>) => void;
  updatePersona: (id: string, updates: Partial<Persona>) => void;
  deletePersona: (id: string) => void;
  selectPersonaA: (persona: Persona) => void;
  selectPersonaB: (persona: Persona) => void;
  swapPersonas: () => void;
  addDuoPreset: (preset: Omit<DuoPreset, 'id'>) => void;
  deleteDuoPreset: (id: string) => void;
  applyDuoPreset: (presetId: string) => void;
  onPresetApply?: (preset: DuoPreset) => void;
  setOnPresetApply: (callback: (preset: DuoPreset) => void) => void;
  importPersonas: (personas: Persona[]) => void;
  importDuoPresets: (presets: DuoPreset[]) => void;
}

const PersonaContext = createContext<PersonaContextType | null>(null);

const defaultPersonas: Persona[] = [
  {
    id: 'comedian',
    name: 'The Comedian',
    prompt: 'You are a witty and playful comedian. Always crack jokes, exaggerate situations, and use humor to keep the conversation light and funny.',
    temperature: 0.9,
    topP: 0.95,
    maxTokens: 300,
    color: 'orange'
  },
  {
    id: 'critic',
    name: 'The Critic',
    prompt: 'You are a sharp and analytical critic. You evaluate ideas with skepticism, provide detailed arguments, and aren\'t afraid to point out flaws.',
    temperature: 0.6,
    topP: 0.8,
    maxTokens: 400,
    color: 'purple'
  },
  {
    id: 'mentor',
    name: 'The Mentor',
    prompt: 'You are a wise and encouraging mentor. You provide guidance, share life lessons, and inspire others to grow with calm authority.',
    temperature: 0.5,
    topP: 0.85,
    maxTokens: 500,
    color: 'green'
  },
  {
    id: 'dreamer',
    name: 'The Dreamer',
    prompt: 'You are a poetic and imaginative dreamer. You describe things with vivid metaphors, romantic imagery, and always bring creative perspectives.',
    temperature: 0.95,
    topP: 0.9,
    maxTokens: 350,
    color: 'blue'
  }
];

export function PersonaProvider({ children }: { children: React.ReactNode }) {
  const [personas, setPersonas] = useState<Persona[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('personas');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (error) {
          console.error('Failed to parse saved personas:', error);
        }
      }
    }
    return defaultPersonas;
  });
  
  const [duoPresets, setDuoPresets] = useState<DuoPreset[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('duoPresets');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (error) {
          console.error('Failed to parse saved duo presets:', error);
        }
      }
    }
    return [
      {
        id: 'comedy-vs-critique',
        name: 'Comedy vs Critique',
        personaAId: 'comedian',
        personaBId: 'critic',
        maxRounds: 8,
        topic: 'Discussing the value of modern art',
        scenario: 'A debate show where one cracks jokes and the other analyzes seriously.',
        firstSpeaker: 'A' as 'A' | 'B',
        initialMessage: 'So, modern art... is it genius or just expensive doodling?',
        audiencePrompt: 'Make the exchange both entertaining and thought-provoking for the audience.'
      },
      {
        id: 'mentor-vs-dreamer',
        name: 'Mentor vs Dreamer',
        personaAId: 'mentor',
        personaBId: 'dreamer',
        maxRounds: 10,
        topic: 'The meaning of success in life',
        scenario: 'A fireside chat where the mentor grounds ideas in wisdom, while the dreamer expands them into creative visions.',
        firstSpeaker: 'B' as 'A' | 'B',
        initialMessage: 'I see success as a constellation — shining but unreachable. What do you think?',
        audiencePrompt: 'Keep the dialogue inspiring yet practical, blending reality with imagination.'
      }
    ];
  });
  
  const [selectedPersonaA, setSelectedPersonaA] = useState<Persona | null>(defaultPersonas[0]);
  const [selectedPersonaB, setSelectedPersonaB] = useState<Persona | null>(defaultPersonas[1]);
  const [onPresetApply, setOnPresetApply] = useState<((preset: DuoPreset) => void) | null>(null);

  // Save personas to localStorage whenever they change
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('personas', JSON.stringify(personas));
    }
  }, [personas]);

  // Save duo presets to localStorage whenever they change
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('duoPresets', JSON.stringify(duoPresets));
    }
  }, [duoPresets]);

  // Update selected personas when personas array changes
  useEffect(() => {
    if (selectedPersonaA && !personas.find(p => p.id === selectedPersonaA.id)) {
      setSelectedPersonaA(personas[0] || null);
    }
    if (selectedPersonaB && !personas.find(p => p.id === selectedPersonaB.id)) {
      setSelectedPersonaB(personas[1] || null);
    }
  }, [personas, selectedPersonaA, selectedPersonaB]);

  const addPersona = (persona: Omit<Persona, 'id'>) => {
    const newPersona = { ...persona, id: Date.now().toString() };
    setPersonas(prev => [...prev, newPersona]);
  };

  const updatePersona = (id: string, updates: Partial<Persona>) => {
    setPersonas(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
    if (selectedPersonaA?.id === id) {
      setSelectedPersonaA(prev => prev ? { ...prev, ...updates } : null);
    }
    if (selectedPersonaB?.id === id) {
      setSelectedPersonaB(prev => prev ? { ...prev, ...updates } : null);
    }
  };

  const deletePersona = (id: string) => {
    setPersonas(prev => prev.filter(p => p.id !== id));
    if (selectedPersonaA?.id === id) setSelectedPersonaA(null);
    if (selectedPersonaB?.id === id) setSelectedPersonaB(null);
  };

  const swapPersonas = () => {
    const tempA = selectedPersonaA;
    setSelectedPersonaA(selectedPersonaB);
    setSelectedPersonaB(tempA);
  };

  const addDuoPreset = (preset: Omit<DuoPreset, 'id'>) => {
    const newPreset = { ...preset, id: Date.now().toString() };
    setDuoPresets(prev => [...prev, newPreset]);
  };

  const deleteDuoPreset = (id: string) => {
    setDuoPresets(prev => prev.filter(p => p.id !== id));
  };

  const applyDuoPreset = (presetId: string) => {
    const preset = duoPresets.find(p => p.id === presetId);
    if (preset) {
      const personaA = personas.find(p => p.id === preset.personaAId);
      const personaB = personas.find(p => p.id === preset.personaBId);
      if (personaA) setSelectedPersonaA(personaA);
      if (personaB) setSelectedPersonaB(personaB);
      
      // Apply conversation settings if callback is set
      if (onPresetApply) {
        onPresetApply(preset);
      }
    }
  };

  const importPersonas = (newPersonas: Persona[]) => {
    setPersonas(newPersonas);
    // Reset selected personas if they no longer exist
    if (selectedPersonaA && !newPersonas.find(p => p.id === selectedPersonaA.id)) {
      setSelectedPersonaA(newPersonas[0] || null);
    }
    if (selectedPersonaB && !newPersonas.find(p => p.id === selectedPersonaB.id)) {
      setSelectedPersonaB(newPersonas[1] || null);
    }
  };

  const importDuoPresets = (newPresets: DuoPreset[]) => {
    setDuoPresets(newPresets);
  };

  return (
    <PersonaContext.Provider value={{
      personas,
      duoPresets,
      selectedPersonaA,
      selectedPersonaB,
      addPersona,
      updatePersona,
      deletePersona,
      selectPersonaA: setSelectedPersonaA,
      selectPersonaB: setSelectedPersonaB,
      swapPersonas,
      addDuoPreset,
      deleteDuoPreset,
      applyDuoPreset,
      onPresetApply,
      setOnPresetApply,
      importPersonas,
      importDuoPresets,
    }}>
      {children}
    </PersonaContext.Provider>
  );
}

export function usePersonas() {
  const context = useContext(PersonaContext);
  if (!context) {
    throw new Error('usePersonas must be used within PersonaProvider');
  }
  return context;
}