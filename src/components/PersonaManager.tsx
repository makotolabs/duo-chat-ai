import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { usePersonas, type Persona } from '@/contexts/PersonaContext';
import { useToast } from '@/hooks/use-toast';
import { Plus, Edit, Trash2, Copy, MoreHorizontal, HelpCircle, Download, Upload } from 'lucide-react';

const colorOptions = [
  { value: 'blue', label: 'Blue', class: 'bg-blue-500' },
  { value: 'purple', label: 'Purple', class: 'bg-purple-500' },
  { value: 'green', label: 'Green', class: 'bg-green-500' },
  { value: 'orange', label: 'Orange', class: 'bg-orange-500' },
];

export function PersonaManager() {
  const { personas, addPersona, updatePersona, deletePersona, importPersonas } = usePersonas();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPersona, setEditingPersona] = useState<Persona | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    name: '',
    prompt: '',
    temperature: 0.7,
    topP: 0.8,
    maxTokens: 150,
    color: 'blue' as const,
  });

  const resetForm = () => {
    setFormData({
      name: '',
      prompt: '',
      temperature: 0.7,
      topP: 0.8,
      maxTokens: 150,
      color: 'blue',
    });
    setEditingPersona(null);
  };

  const openCreateDialog = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const openEditDialog = (persona: Persona) => {
    setFormData({
      name: persona.name,
      prompt: persona.prompt,
      temperature: persona.temperature,
      topP: persona.topP,
      maxTokens: persona.maxTokens,
      color: persona.color,
    });
    setEditingPersona(persona);
    setIsDialogOpen(true);
  };

  const openDuplicateDialog = (persona: Persona) => {
    setFormData({
      name: `${persona.name} (Copy)`,
      prompt: persona.prompt,
      temperature: persona.temperature,
      topP: persona.topP,
      maxTokens: persona.maxTokens,
      color: persona.color,
    });
    setEditingPersona(null);
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.prompt.trim()) {
      toast({
        title: "Validation Error",
        description: "Name and prompt are required.",
        variant: "destructive",
      });
      return;
    }

    if (editingPersona) {
      updatePersona(editingPersona.id, formData);
      toast({
        title: "Persona Updated",
        description: `"${formData.name}" has been updated successfully.`,
      });
    } else {
      addPersona(formData);
      toast({
        title: "Persona Created",
        description: `"${formData.name}" has been created successfully.`,
      });
    }

    setIsDialogOpen(false);
    resetForm();
  };

  const handleDelete = (persona: Persona) => {
    if (window.confirm(`Are you sure you want to delete "${persona.name}"?`)) {
      deletePersona(persona.id);
      toast({
        title: "Persona Deleted",
        description: `"${persona.name}" has been deleted.`,
      });
    }
  };

  const handleExportPersonas = () => {
    if (personas.length === 0) {
      toast({
        title: "No Personas to Export",
        description: "Create some personas first before exporting.",
        variant: "destructive",
      });
      return;
    }

    try {
      const exportData = {
        exportedAt: new Date().toISOString(),
        version: "1.0",
        type: "personas",
        data: personas
      };

      const jsonString = JSON.stringify(exportData, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
      link.download = `personas-backup-${timestamp}.json`;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      URL.revokeObjectURL(url);
      
      toast({
        title: "Personas Exported",
        description: `${personas.length} personas exported successfully.`,
      });
    } catch (error) {
      console.error('Export error:', error);
      toast({
        title: "Export Failed",
        description: "Failed to export personas.",
        variant: "destructive",
      });
    }
  };

  const handleImportPersonas = () => {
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

        const importedPersonas = importData.data;
        
        // Validate each persona
        for (const persona of importedPersonas) {
          if (!persona.name || !persona.prompt || typeof persona.temperature !== 'number') {
            throw new Error('Invalid persona data: missing required fields');
          }
        }

        // Generate new IDs to avoid conflicts
        const personasWithNewIds = importedPersonas.map((persona: any) => ({
          ...persona,
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9)
        }));

        importPersonas(personasWithNewIds);
        
        toast({
          title: "Personas Imported",
          description: `${personasWithNewIds.length} personas imported successfully.`,
        });
      } catch (error) {
        console.error('Import error:', error);
        toast({
          title: "Import Failed",
          description: error instanceof Error ? error.message : "Failed to import personas.",
          variant: "destructive",
        });
      }
    };
    
    reader.readAsText(file);
    // Reset file input
    event.target.value = '';
  };

  const getColorClass = (color: string) => {
    return colorOptions.find(opt => opt.value === color)?.class || 'bg-blue-500';
  };

  return (
    <TooltipProvider>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold">Persona Manager</h2>
            <p className="text-muted-foreground">
              Create and manage AI personas with custom prompts and parameters
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleExportPersonas} variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              Export
            </Button>
            <Button onClick={handleImportPersonas} variant="outline" className="gap-2">
              <Upload className="h-4 w-4" />
              Import
            </Button>
            <Button onClick={openCreateDialog} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Persona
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

      {/* Persona Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {personas.map((persona) => (
          <Card key={persona.id} className="relative group">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${getColorClass(persona.color)}`} />
                  <CardTitle className="text-lg">{persona.name}</CardTitle>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                     variant="ghost"
                      size="icon"
                     className="h-7 w-7"
                    >
                      <MoreHorizontal size={16} className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => openEditDialog(persona)}>
                      <Edit className="h-3 w-3 mr-2" strokeWidth={1.8} />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => openDuplicateDialog(persona)}>
                      <Copy className="h-3 w-3 mr-2" strokeWidth={1.8} />
                      Duplicate
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => handleDelete(persona)}
                      className="text-destructive focus:text-destructive"
                    >
                      <Trash2 className="h-3 w-3 mr-2" strokeWidth={1.8} />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {persona.prompt.length > 120
                    ? `${persona.prompt.substring(0, 120)}...`
                    : persona.prompt}
                </p>
                
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className="text-xs">
                    T: {persona.temperature}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    P: {persona.topP}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    Tokens: {persona.maxTokens}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {personas.length === 0 && (
          <div className="col-span-full text-center py-12">
            <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-4">
              <Plus className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium mb-2">No personas yet</h3>
            <p className="text-muted-foreground mb-4">
              Create your first AI persona to get started
            </p>
            <Button onClick={openCreateDialog} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Persona
            </Button>
          </div>
        )}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={(open) => {
        setIsDialogOpen(open);
        if (!open) resetForm();
      }}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingPersona ? 'Edit Persona' : 'Create New Persona'}
            </DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Basic Info */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., The Comedian"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="color">Color</Label>
                <Select 
                  value={formData.color} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, color: value as any }))}
                >
                  <SelectTrigger>
                    <SelectValue>
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${getColorClass(formData.color)}`} />
                        {colorOptions.find(opt => opt.value === formData.color)?.label}
                      </div>
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {colorOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${option.class}`} />
                          {option.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Prompt */}
            <div className="space-y-2">
              <Label htmlFor="prompt">System Prompt</Label>
              <Textarea
                id="prompt"
                value={formData.prompt}
                onChange={(e) => setFormData(prev => ({ ...prev, prompt: e.target.value }))}
                placeholder="Describe the persona's personality, role, and behavior..."
                rows={4}
              />
            </div>

            {/* Parameters */}
            <div className="space-y-4">
              <h4 className="font-medium">Generation Parameters</h4>
              
              {/* Parameter Presets */}
              <div className="space-y-2">
                <Label className="text-sm">Quick Presets</Label>
                <div className="flex gap-2 flex-wrap">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setFormData(prev => ({
                      ...prev,
                      temperature: 1.2,
                      topP: 0.9,
                      maxTokens: 200
                    }))}
                    className="text-xs"
                  >
                    🎨 Creative
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setFormData(prev => ({
                      ...prev,
                      temperature: 0.7,
                      topP: 0.8,
                      maxTokens: 150
                    }))}
                    className="text-xs"
                  >
                    ⚖️ Balanced
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setFormData(prev => ({
                      ...prev,
                      temperature: 0.3,
                      topP: 0.6,
                      maxTokens: 120
                    }))}
                    className="text-xs"
                  >
                    🎯 Precise
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Quick settings for different conversation styles
                </p>
              </div>
              
              <div className="grid gap-4 md:grid-cols-3">
                {/* Temperature */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <Label>Temperature</Label>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button type="button" variant="ghost" size="icon" className="h-4 w-4 p-0">
                            <HelpCircle className="h-3 w-3 text-muted-foreground" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs">
                          <p>
                            Controls randomness in responses. Higher values (0.8-1.2) = more creative and varied. Lower values (0.1-0.5) = more focused and consistent.
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    <Badge variant="outline">{formData.temperature}</Badge>
                  </div>
                  <Slider
                    value={[formData.temperature]}
                    onValueChange={([value]) => setFormData(prev => ({ ...prev, temperature: value }))}
                    min={0}
                    max={2}
                    step={0.1}
                  />
                </div>

                {/* Top P */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <Label>Top P</Label>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button type="button" variant="ghost" size="icon" className="h-4 w-4 p-0">
                            <HelpCircle className="h-3 w-3 text-muted-foreground" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs">
                          <p>
                            Nucleus sampling parameter. Controls diversity by limiting word choices. Lower values (0.1-0.5) = more focused. Higher values (0.8-1.0) = more diverse.
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    <Badge variant="outline">{formData.topP}</Badge>
                  </div>
                  <Slider
                    value={[formData.topP]}
                    onValueChange={([value]) => setFormData(prev => ({ ...prev, topP: value }))}
                    min={0.1}
                    max={1}
                    step={0.05}
                  />
                </div>

                {/* Max Tokens */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <Label>Max Tokens</Label>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button type="button" variant="ghost" size="icon" className="h-4 w-4 p-0">
                            <HelpCircle className="h-3 w-3 text-muted-foreground" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs">
                          <p>
                            Maximum length of generated responses. Higher values allow longer responses. 1 token ≈ 0.75 words in English.
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    <Badge variant="outline">{formData.maxTokens}</Badge>
                  </div>
                  <Slider
                    value={[formData.maxTokens]}
                    onValueChange={([value]) => setFormData(prev => ({ ...prev, maxTokens: value }))}
                    min={50}
                    max={500}
                    step={10}
                  />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-4">
              <Button type="submit" className="flex-1">
                {editingPersona ? 'Update Persona' : 'Create Persona'}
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
    </TooltipProvider>
  );
}