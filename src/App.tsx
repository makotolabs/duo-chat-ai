import React, { useState, useRef, useEffect } from 'react';
import { ThemeProvider } from '@/providers/ThemeProvider';
import { ChatInterface } from '@/components/ChatInterface';
import { Settings } from '@/components/Settings';
import { PersonaProvider } from '@/contexts/PersonaContext';
import { ChatProvider } from '@/contexts/ChatContext';
import { Toaster } from '@/components/ui/toaster';

function App() {
  const [currentView, setCurrentView] = useState<'chat' | 'settings'>('chat');

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <PersonaProvider>
        <ChatProvider>
          <div className="h-screen w-full bg-background">
            {currentView === 'chat' ? (
              <ChatInterface onOpenSettings={() => setCurrentView('settings')} />
            ) : (
              <Settings onBack={() => setCurrentView('chat')} />
            )}
            <Toaster />
          </div>
        </ChatProvider>
      </PersonaProvider>
    </ThemeProvider>
  );
}

export default App;