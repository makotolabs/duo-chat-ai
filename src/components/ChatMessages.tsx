import React, { useState } from 'react';
import { useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { useChat } from '@/contexts/ChatContext';
import { usePersonas } from '@/contexts/PersonaContext';
import { MoreHorizontal, Edit2, Trash2, RotateCcw, Save, X, RefreshCw } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export function ChatMessages() {
  const { messages, deleteMessage, editMessage, triggerRegenerate, typingAgent } = useChat();
  const { selectedPersonaA, selectedPersonaB } = usePersonas();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    requestAnimationFrame(() => {
      if (!scrollContainerRef.current || !messagesEndRef.current) return;

      const container = scrollContainerRef.current;
      const scrollHeight = container.scrollHeight;
      const scrollTop = container.scrollTop;
      const clientHeight = container.clientHeight;
      const distanceFromBottom = scrollHeight - scrollTop - clientHeight;

      // Auto-scroll if user is near bottom (within 80px) or if no messages yet
      if (distanceFromBottom < 80 || messages.length === 0) {
        messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, typingAgent]);

  const handleEdit = (id: string, content: string) => {
    setEditingId(id);
    setEditContent(content);
    
    // Find the <p data-role="content"> of the original message based on message.id
    const messageElement = document.querySelector(
      `[data-msg-id="${id}"] p[data-role="content"]`
    ) as HTMLElement | null;

    if (messageElement) {
      const height = messageElement.offsetHeight;
      const minHeight = Math.max(height + 20, 100);
      // Wait for DOM to switch to textarea before setting height
      setTimeout(() => {
        const textarea = document.querySelector(
          `textarea[data-editing-id="${id}"]`
        ) as HTMLTextAreaElement | null;
        if (textarea) {
          textarea.style.height = `${minHeight}px`;
        }
      }, 0);
    }
  };

  const handleSaveEdit = () => {
    if (editingId) {
      editMessage(editingId, editContent);
      setEditingId(null);
      setEditContent('');
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditContent('');
  };

  const getMessageStyling = (sender: 'A' | 'B' | 'system') => {
    switch (sender) {
      case 'A':
        return {
          container: 'bg-[hsl(var(--app-blue))] text-white rounded-2xl rounded-br-md px-4 py-3 shadow-sm',
          badge: 'bg-[hsl(var(--app-blue))]',
          name: 'text-[hsl(var(--app-blue))]'
        };
      case 'B':
        return {
          container: 'bg-muted text-foreground rounded-2xl rounded-bl-md px-4 py-3 shadow-sm',
          badge: 'bg-muted-foreground',
          name: 'text-muted-foreground'
        };
      default:
        return {
          container: 'bg-muted/50 rounded-lg px-4 py-2 shadow-sm',
          badge: 'bg-muted-foreground',
          name: 'text-muted-foreground'
        };
    }
  };

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 mx-auto bg-muted rounded-full flex items-center justify-center">
            <RotateCcw className="h-8 w-8 text-muted-foreground" />
          </div>
          <div>
            <h3 className="text-lg font-medium">No conversation yet</h3>
            <p className="text-muted-foreground">
              Select two personas and start a duo conversation
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={scrollContainerRef} className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.map((message) => {
        const styling = getMessageStyling(message.sender);
        
        // System messages - centered
        if (message.sender === 'system') {
          return (
            <div key={message.id} className="flex justify-center">
              <div className={`${styling.container} max-w-md relative group`}>
                {/* Delete button */}
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity bg-background border border-border hover:bg-destructive hover:text-destructive-foreground"
                  onClick={() => deleteMessage(message.id)}
                  aria-label="Delete system message"
                >
                  <X className="h-3 w-3" />
                </Button>
                <div className="text-center space-y-1">
                  <Badge className={styling.badge}>
                    System
                  </Badge>
                  <p className="text-sm leading-relaxed">
                    {message.content}
                  </p>
                  <span className="text-xs text-muted-foreground block mt-1">
                    {formatDistanceToNow(
                      typeof message.timestamp === 'number' || message.timestamp instanceof Date
                        ? message.timestamp
                        : new Date(message.timestamp),
                      { addSuffix: true }
                    )}
                  </span>
                </div>
              </div>
            </div>
          );
        }
        
        // Agent messages - bubble style
        const isAgentA = message.sender === 'A';
        
        return (
          <div key={message.id} className={`flex ${isAgentA ? 'justify-end' : 'justify-start'}`}>
            <div 
              className={`${styling.container} ${editingId === message.id ? 'w-[clamp(320px,60vw,640px)]' : 'max-w-[75%]'} relative group`}
              data-msg-id={message.id}
            >
              {/* Header with persona name */}
              <div className="flex items-center gap-2 mb-1">
                <div className={`w-2 h-2 rounded-full ${isAgentA ? 'bg-white/70' : 'bg-muted-foreground'}`} />
                <span className={`text-xs font-medium ${isAgentA ? 'text-white/90' : 'text-foreground'}`}>
                  {message.personaName}
                </span>
              </div>

              {/* Content */}
              {editingId === message.id ? (
                <div className="space-y-2">
                  <Textarea
                    data-editing-id={message.id}
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="resize-y min-h-[100px] w-full"
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleSaveEdit}>
                      <Save className="h-3 w-3 mr-1" />
                      Save
                    </Button>
                    <Button size="sm" variant="ghost" onClick={handleCancelEdit}>
                      <X className="h-3 w-3 mr-1" />
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <p 
                  className="text-sm leading-relaxed whitespace-pre-wrap"
                  data-role="content"
                >
                  {message.content}
                </p>
              )}
              
              {/* Footer with timestamp and actions */}
              {editingId !== message.id && (
                <div className={`flex items-center gap-2 mt-2 ${isAgentA ? 'justify-start' : 'justify-end'}`}>
                  <span className={`text-xs ${isAgentA ? 'text-white/70' : 'text-muted-foreground'}`}>
                    {formatDistanceToNow(
                      typeof message.timestamp === 'number' || message.timestamp instanceof Date
                        ? message.timestamp
                        : new Date(message.timestamp),
                      { addSuffix: true }
                    )}
                  </span>
                  
                  {/* Actions Menu */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button 
                        aria-label="Message actions"
                        variant="ghost" 
                        size="icon" 
                        className={`h-5 w-5 opacity-0 group-hover:opacity-100 transition-opacity ${
                          isAgentA ? 'hover:bg-white/20 text-white/70 hover:text-white' : 'hover:bg-muted text-muted-foreground'
                        }`}
                      >
                        <MoreHorizontal className="h-3 w-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEdit(message.id, message.content)}>
                        <Edit2 className="h-3 w-3 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => triggerRegenerate(message.id)}>
                        <RefreshCw className="h-3 w-3 mr-2" />
                        Regenerate from here
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => deleteMessage(message.id)}
                        className="text-destructive focus:text-destructive"
                      >
                        <Trash2 className="h-3 w-3 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )}
            </div>
          </div>
        );
      })}

      {/* Typing Indicator */}
      {typingAgent && (
        <div className={`flex ${typingAgent === 'A' ? 'justify-end' : 'justify-start'}`}>
          <div className={`${getMessageStyling(typingAgent).container} max-w-[75%] relative`}>
            {/* Header with persona name */}
            <div className="flex items-center gap-2 mb-1">
              <div className={`w-2 h-2 rounded-full ${typingAgent === 'A' ? 'bg-white/70' : 'bg-muted-foreground'}`} />
              <span className={`text-xs font-medium ${typingAgent === 'A' ? 'text-white/90' : 'text-foreground'}`}>
                {typingAgent === 'A' ? selectedPersonaA?.name : selectedPersonaB?.name}
              </span>
            </div>

            {/* Typing animation */}
            <div className="flex items-center gap-1">
              <div className="typing-indicator">
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
              </div>
              <span className={`text-xs ml-2 ${typingAgent === 'A' ? 'text-white/70' : 'text-muted-foreground'}`}>
                is thinking...
              </span>
            </div>
          </div>
        </div>
      )}
      
      {/* Scroll target - must be the last child */}
      <div ref={messagesEndRef} />
    </div>
  );
}