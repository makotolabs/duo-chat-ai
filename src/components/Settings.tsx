import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PersonaManager } from './PersonaManager';
import { DuoPresets } from './DuoPresets';
import { SystemSettings } from './SystemSettings';
import { ArrowLeft, User, Users, Settings as SettingsIcon } from 'lucide-react';

interface SettingsProps {
  onBack: () => void;
}

export function Settings({ onBack }: SettingsProps) {
  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" onClick={onBack} className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Chat
            </Button>
            <div>
              <h1 className="text-xl font-semibold">Settings</h1>
              <p className="text-sm text-muted-foreground">
                Manage personas, presets, and system configuration
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto w-full p-6">
        <Tabs defaultValue="personas" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="personas" className="gap-2">
              <User className="h-4 w-4" />
              Personas
            </TabsTrigger>
            <TabsTrigger value="presets" className="gap-2">
              <Users className="h-4 w-4" />
              Duo Presets
            </TabsTrigger>
            <TabsTrigger value="system" className="gap-2">
              <SettingsIcon className="h-4 w-4" />
              System
            </TabsTrigger>
          </TabsList>

          <TabsContent value="personas">
            <PersonaManager />
          </TabsContent>

          <TabsContent value="presets">
            <DuoPresets />
          </TabsContent>

          <TabsContent value="system">
            <SystemSettings />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}