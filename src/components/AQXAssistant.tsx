import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, BrainCircuit, Send, User, Bot, 
  ChevronDown, ChevronUp, BarChart3, Zap, ShieldCheck
} from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  reasoning?: string;
  confidence?: number;
  visualType?: 'chart' | 'scenario' | null;
}

const defaultPrompts = [
  "Why is my portfolio projected to grow 18%?",
  "What is the best move before Q4 dividend snapshot?",
  "Should I increase exposure to Financials?"
];

interface AQXAssistantProps {
  setActiveTab: (tab: string) => void;
}

export function AQXAssistant({ setActiveTab }: AQXAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'The AI assistant is currently unavailable.',
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [expandedReasoning, setExpandedReasoning] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (text: string = input) => {
    if (!text.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setMessages(prev => [...prev, {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: 'The AI assistant is currently unavailable.',
      timestamp: new Date(),
    }]);
    setIsTyping(false);
  };

  const toggleReasoning = (id: string) => {
    setExpandedReasoning(expandedReasoning === id ? null : id);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex items-center gap-4 mb-3 shrink-0">
        <button 
          onClick={() => setActiveTab('intelligence-ngx')}
          className="p-2 rounded-xl bg-white/10 text-zinc-300 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5"/>
        </button>
        <div>
          <p className="text-sm text-zinc-400">Conversational intelligence trained on your portfolio and AQX data.</p>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto py-4 mb-3 space-y-6 custom-scrollbar">
        {messages.map((msg) => (
          <motion.div 
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex gap-4 ${msg.role ==='user'?'flex-row-reverse' : ''}`}
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${ msg.role ==='user'?'bg-[#0066FF]/20' : 'bg-white/10'}`}>
              {msg.role ==='user'? <User className="w-5 h-5 text-[#0066FF]"/> : <Bot className="w-5 h-5 text-[#FFFFFF]"/>}
            </div>
            
            <div className={`max-w-[80%] ${msg.role ==='user'?'items-end' : 'items-start'} flex flex-col gap-2`}>
              <div className={`py-2 rounded-lg ${ msg.role ==='user'?'px-4 bg-[#1769FF] text-white rounded-tr-sm' : 'text-zinc-200'}`}>
                <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                
                {/* Visual Outputs */}
                {msg.visualType === 'chart' && (
                  <div className="mt-4 py-4 flex flex-col items-center justify-center h-32">
                    <BarChart3 className="w-8 h-8 text-[#0066FF] mb-2"/>
                    <span className="text-xs text-zinc-400 uppercase tracking-wider">Interactive Chart Generated</span>
                  </div>
                )}
                {msg.visualType === 'scenario' && (
                  <div className="mt-4 py-4 flex flex-col items-center justify-center h-32">
                    <Zap className="w-8 h-8 text-[#FFFFFF] mb-2"/>
                    <span className="text-xs text-zinc-400 uppercase tracking-wider">Scenario Simulation Ready</span>
                  </div>
                )}
              </div>

              {/* Assistant Metadata (Confidence & Reasoning) */}
              {msg.role === 'assistant' && msg.id !== 'welcome' && (
                <div className="flex flex-col gap-2 w-full">
                  <div className="flex items-center gap-3 px-1">
                    {msg.confidence && (
                      <span className="text-xs font-bold text-[#00C896] flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3"/>
                        {msg.confidence}% Certainty
                      </span>
                    )}
                    {msg.reasoning && (
                      <button 
                        onClick={() => toggleReasoning(msg.id)}
                        className="text-xs text-zinc-400 hover:text-[#0066FF] transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        Why this recommendation?
                        {expandedReasoning === msg.id ? <ChevronUp className="w-3 h-3"/> : <ChevronDown className="w-3 h-3"/>}
                      </button>
                    )}
                  </div>
                  
                  <AnimatePresence>
                    {expandedReasoning === msg.id && msg.reasoning && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="py-2 text-sm text-zinc-400 ml-2">
                          {msg.reasoning}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </motion.div>
        ))}
        
        {isTyping && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-4"
          >
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5 text-[#FFFFFF]"/>
            </div>
            <div className="py-3 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#FFFFFF] animate-bounce" style={{ animationDelay:'0ms'}} />
              <div className="w-2 h-2 rounded-full bg-[#FFFFFF] animate-bounce" style={{ animationDelay:'150ms'}} />
              <div className="w-2 h-2 rounded-full bg-[#FFFFFF] animate-bounce" style={{ animationDelay:'300ms'}} />
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="shrink-0 space-y-4">
        {/* Default Prompts */}
        <div className="flex flex-wrap gap-2">
          {defaultPrompts.map((prompt, i) => (
            <button
              key={i}
              onClick={() => handleSend(prompt)}
              className="px-3 py-1.5 rounded-lg bg-white/10 text-xs text-zinc-300 hover:text-white hover:bg-white/15 transition-colors whitespace-nowrap cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        <div className="relative flex items-center">
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask AI about your portfolio..."
            className="w-full bg-white/10 rounded-lg pl-4 pr-14 py-4 text-sm text-white placeholder:text-zinc-400 focus:outline-none transition-colors font-medium"
          />
          <button 
            onClick={() => handleSend()}
            disabled={!input.trim() || isTyping}
            className="absolute right-2 p-2.5 bg-[#1769FF] text-white hover:bg-blue-500 disabled:opacity-50 rounded-xl transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4"/>
          </button>
        </div>
      </div>
    </div>
  );
}
