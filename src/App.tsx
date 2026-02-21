/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  Cpu, 
  Terminal, 
  Zap, 
  FileText, 
  Send, 
  Layers, 
  Activity, 
  Settings, 
  ChevronRight,
  Upload,
  X,
  Loader2,
  Globe,
  TrendingUp,
  Target,
  Briefcase,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { NexusService } from './services/nexusService';
import { cn } from './utils';
import { WealthDashboard } from './components/WealthDashboard';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  files?: string[];
}

type View = 'console' | 'wealth' | 'strategy' | 'tasks' | 'research';

export default function App() {
  const [activeView, setActiveView] = useState<View>('console');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Nexus Command Center Online. Personal Mentor, Chief Strategist, and Research Advisor active. Systems: OPTIMIZED. Awaiting mission-critical objectives.",
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState<{ name: string; data: string; type: string }[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const nexusRef = useRef<NexusService | null>(null);

  useEffect(() => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      nexusRef.current = new NexusService(apiKey);
    }
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if ((!input.trim() && attachedFiles.length === 0) || isLoading || !nexusRef.current) return;

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: new Date(),
      files: attachedFiles.map(f => f.name)
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    // Add a placeholder for the assistant's response
    const assistantMessageId = Date.now();
    setMessages(prev => [...prev, {
      role: 'assistant',
      content: '',
      timestamp: new Date(),
    }]);

    try {
      let fullResponse = '';
      const stream = nexusRef.current.sendMessageStream(
        input || (attachedFiles.length > 0 ? "Analyze the attached documents." : ""), 
        attachedFiles.map(f => ({ data: f.data, mimeType: f.type }))
      );
      
      for await (const chunk of stream) {
        fullResponse += chunk;
        setMessages(prev => {
          const newMessages = [...prev];
          const lastMsg = newMessages[newMessages.length - 1];
          if (lastMsg.role === 'assistant') {
            lastMsg.content = fullResponse;
          }
          return newMessages;
        });
      }
      
      setAttachedFiles([]);
    } catch (error) {
      console.error(error);
      setMessages(prev => {
        const newMessages = [...prev];
        const lastMsg = newMessages[newMessages.length - 1];
        if (lastMsg.role === 'assistant') {
          lastMsg.content = "CRITICAL ERROR: Connection to Nexus Core severed. Check API configuration.";
        }
        return newMessages;
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        setAttachedFiles(prev => [...prev, {
          name: file.name,
          data: event.target?.result as string,
          type: file.type
        }]);
      };
      reader.readAsDataURL(file);
    });
  };

  return (
    <div className="flex h-screen bg-nexus-bg text-nexus-accent overflow-hidden nexus-grid">
      {/* Sidebar */}
      <AnimatePresence mode="wait">
        {isSidebarOpen && (
          <motion.aside 
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 280, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="border-r border-nexus-border bg-white flex flex-col hidden md:flex shadow-sm z-20 overflow-hidden"
          >
            <div className="p-8 border-b border-nexus-border flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-nexus-accent text-white flex items-center justify-center shadow-lg">
                <Cpu className="w-7 h-7" />
              </div>
              <div>
                <h1 className="font-mono font-bold tracking-tighter text-xl text-nexus-accent leading-none">NEXUS</h1>
                <p className="text-[11px] text-nexus-text-dim uppercase tracking-widest font-bold mt-1">Command Hub</p>
              </div>
            </div>

            <nav className="flex-1 p-6 space-y-3 overflow-y-auto">
              <div className="text-[11px] font-bold text-nexus-text-dim uppercase tracking-widest mb-3 px-2">Strategic Command</div>
              <SidebarItem 
                icon={<Terminal size={18} />} 
                label="Command Console" 
                active={activeView === 'console'} 
                onClick={() => setActiveView('console')}
              />
              <SidebarItem 
                icon={<TrendingUp size={18} />} 
                label="Wealth & Finance" 
                active={activeView === 'wealth'} 
                onClick={() => setActiveView('wealth')}
              />
              <SidebarItem 
                icon={<Target size={18} />} 
                label="Life Strategy" 
                active={activeView === 'strategy'} 
                onClick={() => setActiveView('strategy')}
              />
              <SidebarItem 
                icon={<Clock size={18} />} 
                label="Task Management" 
                active={activeView === 'tasks'} 
                onClick={() => setActiveView('tasks')}
              />
              
              <div className="mt-10 text-[11px] font-bold text-nexus-text-dim uppercase tracking-widest mb-3 px-2">Engineering Core</div>
              <SidebarItem 
                icon={<Cpu size={18} />} 
                label="ECE Research" 
                active={activeView === 'research'} 
                onClick={() => setActiveView('research')}
              />
              <SidebarItem icon={<Layers size={18} />} label="Logic Architectures" />
              <SidebarItem icon={<Activity size={18} />} label="Signal Analysis" />
              <SidebarItem icon={<Globe size={18} />} label="Bilingual Core" />
              
              <div className="mt-10 text-[11px] font-bold text-nexus-text-dim uppercase tracking-widest mb-3 px-2">Research Data</div>
              <div className="px-2 space-y-2">
                <div className="p-4 rounded-xl border border-nexus-border bg-gray-50 text-xs text-nexus-text-dim italic leading-relaxed">
                  No local ECE files indexed. Use upload to bridge.
                </div>
              </div>
            </nav>

            <div className="p-6 border-t border-nexus-border">
              <div className="flex items-center gap-4 p-4 rounded-xl bg-gray-50 border border-nexus-border">
                <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
                <span className="text-[11px] font-mono uppercase tracking-widest text-nexus-accent font-bold">Core Status: Stable</span>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative bg-white min-w-0">
        {/* Header */}
        <header className="h-16 border-b border-nexus-border bg-white/80 backdrop-blur-md flex items-center justify-between px-8 z-10">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-gray-100 rounded-xl transition-all text-nexus-accent border border-nexus-border shadow-sm"
              title={isSidebarOpen ? "Hide Sidebar" : "Show Sidebar"}
            >
              <ChevronRight className={cn("w-5 h-5 transition-transform duration-300", isSidebarOpen ? "rotate-180" : "rotate-0")} />
            </button>
            <div className="flex flex-col">
              <h2 className="text-base font-mono font-bold uppercase tracking-tight text-nexus-accent">
                {activeView === 'console' ? 'Command Center' : 
                 activeView === 'wealth' ? 'Wealth & Finance Dashboard' :
                 activeView === 'strategy' ? 'Life Strategy Center' :
                 activeView === 'tasks' ? 'Task Management Hub' : 'ECE Research Core'}
              </h2>
              <p className="text-[10px] text-nexus-text-dim font-mono tracking-wider">SESSION_ID: 0x8F2A9C | STATUS: ACTIVE</p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3 bg-gray-50 px-3 py-1.5 rounded-lg border border-nexus-border">
              <Zap size={16} className="text-nexus-accent" />
              <span className="text-[10px] font-mono font-bold text-nexus-accent tracking-widest uppercase">3.1 PRO CORE</span>
            </div>
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-nexus-text-dim hover:text-nexus-accent">
              <Settings size={20} />
            </button>
          </div>
        </header>

        {/* View Content */}
        {activeView === 'console' ? (
          <>
            {/* Chat Area */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-8 space-y-8 scroll-smooth w-full max-w-[1800px] mx-auto"
            >
              {messages.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn(
                    "flex gap-6 w-full",
                    msg.role === 'user' ? "flex-row-reverse" : "flex-row"
                  )}
                >
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-1 shadow-sm",
                    msg.role === 'assistant' ? "bg-nexus-accent text-white" : "bg-gray-100 border border-nexus-border"
                  )}>
                    {msg.role === 'assistant' ? <Cpu size={20} /> : <Terminal size={20} className="text-nexus-accent" />}
                  </div>
                  <div className={cn(
                    "flex flex-col gap-2 max-w-[92%]",
                    msg.role === 'user' ? "items-end" : "items-start"
                  )}>
                    <div className={cn(
                      "px-6 py-4 rounded-2xl text-[16px] leading-relaxed shadow-md border transition-all",
                      msg.role === 'assistant' 
                        ? "bg-white border-nexus-border text-nexus-accent" 
                        : "bg-nexus-accent text-white border-nexus-accent font-medium"
                    )}>
                      {msg.role === 'assistant' ? (
                        <div className="markdown-body text-[16px]">
                          <Markdown remarkPlugins={[remarkGfm]}>{msg.content}</Markdown>
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      )}
                      
                      {msg.files && msg.files.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-3">
                          {msg.files.map((f, i) => (
                            <div key={i} className="flex items-center gap-2 px-3 py-1.5 bg-black/5 rounded-lg text-[11px] font-mono border border-black/5">
                              <FileText size={12} />
                              {f}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <span className="text-[10px] font-mono text-nexus-text-dim uppercase tracking-widest font-bold">
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <div className="flex gap-6 mr-auto w-full">
                  <div className="w-10 h-10 rounded-xl bg-nexus-accent text-white flex items-center justify-center shrink-0 mt-1 shadow-sm">
                    <Loader2 size={20} className="animate-spin" />
                  </div>
                  <div className="bg-white border border-nexus-border px-6 py-4 rounded-2xl shadow-sm">
                    <div className="flex gap-2">
                      <span className="w-2 h-2 bg-nexus-accent rounded-full animate-bounce [animation-delay:-0.3s]" />
                      <span className="w-2 h-2 bg-nexus-accent rounded-full animate-bounce [animation-delay:-0.15s]" />
                      <span className="w-2 h-2 bg-nexus-accent rounded-full animate-bounce" />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input Area */}
            <div className="p-8 border-t border-nexus-border bg-white">
              <div className="max-w-[1800px] mx-auto relative">
                <AnimatePresence>
                  {attachedFiles.length > 0 && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute bottom-full left-0 right-0 mb-4 flex flex-wrap gap-3"
                    >
                      {attachedFiles.map((file, i) => (
                        <div key={i} className="flex items-center gap-3 px-4 py-2 bg-white border border-nexus-border rounded-xl text-xs shadow-md">
                          <FileText size={16} className="text-nexus-accent" />
                          <span className="max-w-[200px] truncate text-nexus-accent font-bold">{file.name}</span>
                          <button 
                            onClick={() => setAttachedFiles(prev => prev.filter((_, idx) => idx !== i))}
                            className="p-1 hover:bg-gray-100 rounded-lg text-nexus-text-dim transition-colors"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="relative group shadow-xl rounded-2xl overflow-hidden border border-nexus-border focus-within:border-nexus-accent transition-all bg-white">
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSend();
                      }
                    }}
                    placeholder="Enter command or upload technical files..."
                    className="w-full bg-white px-6 py-5 pr-40 focus:outline-none transition-all resize-none h-16 min-h-[64px] max-h-[400px] font-sans text-[16px] text-nexus-accent leading-relaxed"
                  />
                  <div className="absolute right-4 bottom-3 flex items-center gap-3">
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleFileUpload} 
                      className="hidden" 
                      multiple
                    />
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="p-2 hover:bg-gray-50 rounded-xl text-nexus-text-dim hover:text-nexus-accent transition-all border border-transparent hover:border-nexus-border"
                      title="Upload Research Files"
                    >
                      <Upload size={22} />
                    </button>
                    <button 
                      onClick={handleSend}
                      disabled={isLoading || (!input.trim() && attachedFiles.length === 0)}
                      className="bg-nexus-accent text-white px-5 py-2.5 rounded-xl hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg flex items-center gap-2 font-bold uppercase tracking-widest text-[10px]"
                    >
                      <span>Execute</span>
                      <Send size={16} />
                    </button>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between text-[10px] font-mono text-nexus-text-dim uppercase tracking-widest font-bold px-2">
                  <div className="flex gap-6">
                    <span>Shift + Enter for new line</span>
                    <span>Supported: PDF, TXT, CSV, IMG</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ChevronRight size={10} />
                    <span>Nexus v1.0.6-Stable</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : activeView === 'wealth' ? (
          <div className="flex-1 overflow-hidden flex flex-col w-full">
            <WealthDashboard />
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-nexus-text-dim font-mono text-sm uppercase tracking-widest font-bold">
            System Module: Under Construction
          </div>
        )}
      </main>
    </div>
  );
}

function SidebarItem({ icon, label, active = false, onClick }: { 
  icon: React.ReactNode; 
  label: string; 
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-4 px-4 py-3.5 rounded-xl text-[15px] font-bold transition-all",
        active 
          ? "bg-nexus-accent text-white shadow-lg" 
          : "text-nexus-text-dim hover:text-nexus-accent hover:bg-gray-50"
      )}
    >
      {icon}
      <span>{label}</span>
      {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,1)]" />}
    </button>
  );
}
