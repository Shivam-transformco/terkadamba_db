import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Bot, Send, User, Loader2, X, Minus, Sparkles } from 'lucide-react';
import { aiQueryApi } from '@/api/ai.api';
import type { AIChatMessage } from '@/types/api';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

export default function AIChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<AIChatMessage[]>([
    {
      role: 'assistant',
      content: 'Hare Krishna! Ask me anything about the devotee database.',
      type: 'chat',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      setHasUnread(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const handleSend = async () => {
    const message = input.trim();
    if (!message || isLoading) return;

    const userMessage: AIChatMessage = { role: 'user', content: message };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await aiQueryApi(message, messages);
      const aiMsg: AIChatMessage = {
        role: 'assistant',
        content: response.data.message,
        type: response.data.type,
        query: response.data.query,
        results: response.data.results,
        resultCount: response.data.resultCount,
      };
      setMessages((prev) => [...prev, aiMsg]);
      if (!isOpen) setHasUnread(true);
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'AI query failed');
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.', type: 'chat' },
      ]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Chat panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed bottom-20 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[400px] max-h-[70vh] flex flex-col rounded-2xl border-0 bg-card shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-[#14172b] text-white rounded-t-2xl">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-lime" />
                <span className="font-semibold text-sm">AI Assistant</span>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10"
                  onClick={() => setIsOpen(false)}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10"
                  onClick={() => {
                    setIsOpen(false);
                    setMessages([{
                      role: 'assistant',
                      content: 'Hare Krishna! Ask me anything about the devotee database.',
                      type: 'chat',
                    }]);
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-3 min-h-0 max-h-[calc(70vh-8rem)]">
              {messages.map((msg, i) => (
                <div key={i} className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {msg.role === 'assistant' && (
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground mt-1">
                      <Bot className="h-3 w-3" />
                    </div>
                  )}
                  <div className={`max-w-[85%] space-y-1.5 ${msg.role === 'user' ? 'text-right' : ''}`}>
                    <Card className={`border-0 shadow-sm ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                      <CardContent className="p-2.5">
                        <p className="text-xs leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                      </CardContent>
                    </Card>
                    {msg.type === 'query' && msg.results && (
                      <Card className="border-0 shadow-sm">
                        <CardContent className="p-2.5 space-y-1.5">
                          <div className="flex items-center gap-1.5">
                            <Badge variant="secondary" className="text-[10px] px-1.5 py-0">Result</Badge>
                            <span className="text-[10px] text-muted-foreground">{msg.resultCount} record(s)</span>
                          </div>
                          <div className="max-h-32 overflow-auto rounded bg-background p-1.5">
                            <pre className="text-[10px] whitespace-pre-wrap">
                              {JSON.stringify(msg.results, null, 2)}
                            </pre>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                  {msg.role === 'user' && (
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary mt-1">
                      <User className="h-3 w-3" />
                    </div>
                  )}
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Bot className="h-3 w-3" />
                  </div>
                  <Card className="border-0 shadow-sm bg-muted">
                    <CardContent className="flex items-center gap-2 p-2.5">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      <span className="text-xs text-muted-foreground">Thinking...</span>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="flex gap-2 p-3 border-t bg-card">
              <Input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about devotees..."
                disabled={isLoading}
                className="flex-1 h-9 text-xs border-0 bg-muted shadow-sm"
              />
              <Button onClick={handleSend} disabled={!input.trim() || isLoading} size="icon" className="h-9 w-9 shrink-0">
                <Send className="h-3.5 w-3.5" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-5 right-4 sm:right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-indigo text-white shadow-[0_12px_28px_-8px_rgba(44,58,140,.7)] hover:shadow-[0_16px_36px_-8px_rgba(44,58,140,.8)] transition-shadow"
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        aria-label="AI Chat"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
              <X className="h-5 w-5" />
            </motion.div>
          ) : (
            <motion.div key="sparkles" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}>
              <Sparkles className="h-5 w-5" />
            </motion.div>
          )}
        </AnimatePresence>
        {hasUnread && !isOpen && (
          <span className="absolute -top-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-lime border-2 border-page" />
        )}
      </motion.button>
    </>
  );
}
