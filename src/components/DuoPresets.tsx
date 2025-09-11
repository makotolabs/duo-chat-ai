import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { usePersonas } from '@/contexts/PersonaContext';
import { useToast } from '@/hooks/use-toast';
import { Plus, Edit, Trash2, Users, Copy, MoreHorizontal, Download, Upload } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';

export function DuoPresets() {
  const { 
    personas, 
    duoPresets, 
    addDuoPreset, 
    deleteDuoPreset, 
    applyDuoPreset,
    importDuoPresets
  } = usePersonas();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPreset, setEditingPreset] = useState<any>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    name: '',
    personaAId: '',
    personaBId: '',
    maxRounds: 5,
    topic: '',
    scenario: '',
    firstSpeaker: 'A' as 'A' | 'B',
    initialMessage: '',
    audiencePrompt: '',
  });

  const resetForm = () => {
    setFormData({
      name: '',
      personaAId: '',
      personaBId: '',
      maxRounds: 5,
      topic: '',
      scenario: '',
      firstSpeaker: 'A',
      initialMessage: '',
      audiencePrompt: '',
    });
    setEditingPreset(null);
  };

  const openCreateDialog = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const openEditDialog = (preset: any) => {
    setFormData({
      name: preset.name,
      personaAId: preset.personaAId,
      personaBId: preset.personaBId,
      maxRounds: preset.maxRounds || 5,
      topic: preset.topic || '',
      scenario: preset.scenario || '',
      firstSpeaker: preset.firstSpeaker || 'A',
      initialMessage: preset.initialMessage || '',
      audiencePrompt: preset.audiencePrompt || '',
    });
    setEditingPreset(preset);
    setIsDialogOpen(true);
  };

  const openDuplicateDialog = (preset: any) => {
    setFormData({
      name: `${preset.name} (Copy)`,
      personaAId: preset.personaAId,
      personaBId: preset.personaBId,
      maxRounds: preset.maxRounds || 5,
      topic: preset.topic || '',
      scenario: preset.scenario || '',
      firstSpeaker: preset.firstSpeaker || 'A',
      initialMessage: preset.initialMessage || '',
      audiencePrompt: preset.audiencePrompt || '',
    });
    setEditingPreset(null);
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.personaAId || !formData.personaBId) {
      toast({
        title: "Validation Error",
        description: "All fields are required.",
        variant: "destructive",
      });
      return;
    }

    if (formData.personaAId === formData.personaBId) {
      toast({
        title: "Validation Error",
        description: "Please select different personas for Agent A and B.",
        variant: "destructive",
      });
      return;
    }

    if (editingPreset) {
      // For editing, we need to delete the old one and create a new one
      // since we don't have an updateDuoPreset function
      deleteDuoPreset(editingPreset.id);
      addDuoPreset(formData);
      toast({
        title: "Duo Preset Updated",
        description: `"${formData.name}" has been updated successfully.`,
      });
    } else {
      addDuoPreset(formData);
      toast({
        title: "Duo Preset Created",
        description: `"${formData.name}" has been created successfully.`,
      });
    }

    setIsDialogOpen(false);
    resetForm();
  };

  const handleDelete = (presetId: string) => {
    const preset = duoPresets.find(p => p.id === presetId);
    if (preset && window.confirm(`Are you sure you want to delete "${preset.name}"?`)) {
      deleteDuoPreset(presetId);
      toast({
        title: "Duo Preset Deleted",
        description: `"${preset.name}" has been deleted.`,
      });
    }
  };

  const handleExportPresets = () => {
    if (duoPresets.length === 0) {
      toast({
        title: "No Presets to Export",
        description: "Create some duo presets first before exporting.",
        variant: "destructive",
      });
      return;
    }

    try {
      const exportData = {
        exportedAt: new Date().toISOString(),
        version: "1.0",
        type: "duo-presets",
        data: duoPresets
      };

      const jsonString = JSON.stringify(exportData, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
      link.download = `duo-presets-backup-${timestamp}.json`;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      URL.revokeObjectURL(url);
      
      toast({
        title: "Duo Presets Exported",
        description: `${duoPresets.length} presets exported successfully.`,
      });
    } catch (error) {
      console.error('Export error:', error);
      toast({
        title: "Export Failed",
        description: "Failed to export duo presets.",
        variant: "destructive",
      });
    }
  };

  const handleImportPresets = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const importData = JSON.parse(content);
        
        // Validate import data structure
        if (!importData.data || !Array.isArray(importData.data)) {
          throw new Error('Invalid file format: missing or invalid data array');
        }

        const importedPresets = importData.data;
        
        // Validate each preset
        for (const preset of importedPresets) {
          if (!preset.name || !preset.personaAId || !preset.personaBId) {
            throw new Error('Invalid preset data: missing required fields');
          }
        }

        // Generate new IDs to avoid conflicts
        const presetsWithNewIds = importedPresets.map((preset: any) => ({
          ...preset,
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9)
        }));

        importDuoPresets(presetsWithNewIds);
        
        toast({
          title: "Duo Presets Imported",
          description: `${presetsWithNewIds.length} presets imported successfully.`,
        });
      } catch (error) {
        console.error('Import error:', error);
        toast({
          title: "Import Failed",
          description: error instanceof Error ? error.message : "Failed to import duo presets.",
          variant: "destructive",
        });
      }
    };
    
    reader.readAsText(file);
    // Reset file input
    event.target.value = '';
  };

  const handleApply = (presetId: string) => {
    applyDuoPreset(presetId);
    const preset = duoPresets.find(p => p.id === presetId);
    if (preset) {
      toast({
        title: "Preset Applied",
        description: `"${preset.name}" is now active in the chat.`,
      });
    }
  };

  const getPersonaColor = (personaId: string) => {
    const persona = personas.find(p => p.id === personaId);
    if (!persona) return 'bg-gray-500';
    
    const colors = {
      blue: 'bg-blue-500',
      purple: 'bg-purple-500',
      green: 'bg-green-500',
      orange: 'bg-orange-500',
    };
    return colors[persona.color] || colors.blue;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Duo Presets</h2>
          <p className="text-muted-foreground">
            Save and quickly apply your favorite persona combinations
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleExportPresets} variant="outline" className="gap-2">
            <Download className="h-4 w-4" />
            Export
          </Button>
          <Button onClick={handleImportPresets} variant="outline" className="gap-2">
            <Upload className="h-4 w-4" />
            Import
          </Button>
          <Button onClick={openCreateDialog} className="gap-2">
            <Plus className="h-4 w-4" />
            Create Preset
          </Button>
        </div>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />

      {/* Presets Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {duoPresets.map((preset) => {
          const personaA = personas.find(p => p.id === preset.personaAId);
          const personaB = personas.find(p => p.id === preset.personaBId);
          
          return (
            <Card key={preset.id} className="group">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    {preset.name}
                  </CardTitle>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openEditDialog(preset)}>
                        <Edit className="h-3 w-3 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => openDuplicateDialog(preset)}>
                        <Copy className="h-3 w-3 mr-2" />
                        Duplicate
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => handleDelete(preset.id)}
                        className="text-destructive focus:text-destructive"
                      >
                        <Trash2 className="h-3 w-3 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Personas */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${getPersonaColor(preset.personaAId)}`} />
                      <span className="text-sm font-medium">Agent A:</span>
                      <span className="text-sm text-muted-foreground">
                        {personaA?.name || 'Unknown Persona'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${getPersonaColor(preset.personaBId)}`} />
                      <span className="text-sm font-medium">Agent B:</span>
                      <span className="text-sm text-muted-foreground">
                        {personaB?.name || 'Unknown Persona'}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <Button 
                    className="w-full" 
                    onClick={() => handleApply(preset.id)}
                    disabled={!personaA || !personaB}
                  >
                    Apply Preset
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}

        {duoPresets.length === 0 && (
          <div className="col-span-full text-center py-12">
            <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-4">
              <Users className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium mb-2">No duo presets yet</h3>
            <p className="text-muted-foreground mb-4">
              Create presets to quickly switch between your favorite persona combinations
            </p>
            <Button onClick={openCreateDialog} className="gap-2">
              <Plus className="h-4 w-4" />
              Create Preset
            </Button>
          </div>
        )}
      </div>

      {/* Create Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={(open) => {
        setIsDialogOpen(open);
        if (!open) resetForm();
      }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingPreset ? 'Edit Duo Preset' : 'Create Duo Preset'}
            </DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="preset-name">Preset Name</Label>
              <Input
                id="preset-name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Comedy vs Critique"
              />
            </div>

            {/* Agent A */}
            {/* Agent A & B - Side by Side */}
            <div className="grid gap-4 md:grid-cols-2">
              {/* Agent A */}
              <div className="space-y-2">
                <Label>Agent A</Label>
                <Select 
                  value={formData.personaAId} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, personaAId: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select persona for Agent A">
                      {formData.personaAId && (
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${getPersonaColor(formData.personaAId)}`} />
                          <span>{personas.find(p => p.id === formData.personaAId)?.name}</span>
                        </div>
                      )}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {personas.map((persona) => (
                      <SelectItem key={persona.id} value={persona.id}>
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${getPersonaColor(persona.id)}`} />
                          <span>{persona.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Agent B */}
              <div className="space-y-2">
                <Label>Agent B</Label>
                <Select 
                  value={formData.personaBId} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, personaBId: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select persona for Agent B">
                      {formData.personaBId && (
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${getPersonaColor(formData.personaBId)}`} />
                          <span>{personas.find(p => p.id === formData.personaBId)?.name}</span>
                        </div>
                      )}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {personas.map((persona) => (
                      <SelectItem key={persona.id} value={persona.id}>
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${getPersonaColor(persona.id)}`} />
                          <span>{persona.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {/* Conversation Settings */}
            <div className="space-y-4 pt-4 border-t">
              <h4 className="font-medium">Conversation Settings</h4>
              
              {/* First Speaker and Rounds - Side by Side */}
              <div className="grid grid-cols-2 gap-4">
                {/* First Speaker */}
                <div className="space-y-2">
                  <Label>First Speaker</Label>
                  <Select 
                    value={formData.firstSpeaker} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, firstSpeaker: value as 'A' | 'B' }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A">Agent A</SelectItem>
                      <SelectItem value="B">Agent B</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Rounds */}
                <div className="space-y-2">
                  <Label htmlFor="rounds">Rounds</Label>
                  <Input
                    id="rounds"
                    type="number"
                    min="1"
                    max="20"
                    value={formData.maxRounds}
                    onChange={(e) => setFormData(prev => ({ ...prev, maxRounds: Number(e.target.value) }))}
                  />
                </div>
              </div>

              {/* Discussion Topic */}
              <div className="space-y-2">
                <Label htmlFor="topic">Discussion Topic</Label>
                <Input
                  id="topic"
                  value={formData.topic}
                  onChange={(e) => setFormData(prev => ({ ...prev, topic: e.target.value }))}
                  placeholder="Enter discussion topic..."
                />
              </div>

              {/* Audience Instructions */}
              <div className="space-y-2">
                <Label htmlFor="audience-prompt">Audience Instructions (Optional)</Label>
                <Textarea
                  id="audience-prompt"
                  value={formData.audiencePrompt}
                  onChange={(e) => setFormData(prev => ({ ...prev, audiencePrompt: e.target.value }))}
                  placeholder="Additional context for both agents..."
                  rows={2}
                />
              </div>

              {/* Scenario */}
              <div className="space-y-2">
                <Label htmlFor="scenario">Scenario (Optional)</Label>
                <Textarea
                  id="scenario"
                  value={formData.scenario}
                  onChange={(e) => setFormData(prev => ({ ...prev, scenario: e.target.value }))}
                  placeholder="Set a specific scenario or context..."
                  rows={2}
                />
              </div>

              {/* Initial Message */}
              <div className="space-y-2">
                <Label htmlFor="initial-message">Initial Message (Optional)</Label>
                <Textarea
                  id="initial-message"
                  value={formData.initialMessage}
                  onChange={(e) => setFormData(prev => ({ ...prev, initialMessage: e.target.value }))}
                  placeholder="Enter the first message to start the conversation..."
                  rows={2}
                />
              </div>
            </div>
            {/* Actions */}
            <div className="flex gap-2 pt-4">
              <Button type="submit" className="flex-1">
                {editingPreset ? 'Update Preset' : 'Create Preset'}
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsDialogOpen(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}