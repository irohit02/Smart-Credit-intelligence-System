// src/components/CommandPalette.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, Zap, Terminal, Database, Sliders, 
  LayoutDashboard, FileText, Home, MessageSquare,
  Command, X
} from 'lucide-react';

const CommandPalette = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const inputRef = useRef(null);

  const commands = [
    { name: "Home Overview", path: "/", icon: <Home size={18} />, category: "Navigation" },
    { name: "Credit Predictor", path: "/predictor", icon: <Zap size={18} />, category: "Core" },
    { name: "XAI Insight Lab", path: "/insights", icon: <Sliders size={18} />, category: "Core" },
    { name: "AI Chatbot", path: "/chatbot", icon: <MessageSquare size={18} />, category: "Support" },
    { name: "Admin Dashboard", path: "/admin", icon: <LayoutDashboard size={18} />, category: "Admin" },
    { name: "Model Training Lab", path: "/lab", icon: <Database size={18} />, category: "Engineering" },
    { name: "System Documentation", path: "/docs", icon: <FileText size={18} />, category: "Help" },
  ];

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(prev => !prev);
      }
      if (e.key === 'Escape') setIsOpen(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const filteredCommands = commands.filter(cmd => 
    cmd.name.toLowerCase().includes(search.toLowerCase()) ||
    cmd.category.toLowerCase().includes(search.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[20vh] px-4 animate-fade-in">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-md"
        onClick={() => setIsOpen(false)}
      />

      {/* Palette */}
      <div className="relative w-full max-w-2xl glass-card rounded-2xl border border-white/10 shadow-2xl shadow-black overflow-hidden scale-in-center">
        <div className="flex items-center gap-4 px-6 py-4 border-b border-white/5 bg-white/5">
          <Search className="text-gray-500" size={20} />
          <input 
            ref={inputRef}
            type="text" 
            placeholder="Type a command or search..."
            className="flex-grow bg-transparent border-none outline-none text-white text-lg placeholder:text-gray-600"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="flex items-center gap-2 px-2 py-1 rounded bg-white/5 border border-white/10">
            <span className="text-[10px] font-black text-gray-500 uppercase">ESC</span>
          </div>
        </div>

        <div className="max-h-[400px] overflow-y-auto p-2 custom-scrollbar">
          {filteredCommands.length > 0 ? (
            <div className="space-y-4 py-2">
              {['Navigation', 'Core', 'Engineering', 'Admin', 'Support', 'Help'].map(cat => {
                const catCmds = filteredCommands.filter(c => c.category === cat);
                if (catCmds.length === 0) return null;
                return (
                  <div key={cat} className="px-2">
                    <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-4 mb-2">{cat}</h4>
                    <div className="space-y-1">
                      {catCmds.map(cmd => (
                        <button
                          key={cmd.path}
                          onClick={() => {
                            navigate(cmd.path);
                            setIsOpen(false);
                            setSearch('');
                          }}
                          className="w-full flex items-center gap-4 px-4 py-3 rounded-xl hover:bg-white/5 text-gray-400 hover:text-white transition-all group text-left"
                        >
                          <div className="p-2 rounded-lg bg-white/5 group-hover:bg-brand-500 group-hover:text-white transition-all">
                            {cmd.icon}
                          </div>
                          <span className="flex-grow font-bold">{cmd.name}</span>
                          <span className="text-[10px] text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity">Jump to ➔</span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-20 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto text-gray-600">
                <Search size={32} />
              </div>
              <p className="text-gray-500">No results found for "<span className="text-white">{search}</span>"</p>
            </div>
          )}
        </div>

        <div className="px-6 py-3 border-t border-white/5 bg-black/40 flex items-center justify-between">
          <div className="flex items-center gap-4 text-[10px] font-black text-gray-600 uppercase tracking-widest">
             <div className="flex items-center gap-1">
               <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-white font-mono">↑↓</span>
               <span>Navigate</span>
             </div>
             <div className="flex items-center gap-1">
               <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-white font-mono">↵</span>
               <span>Select</span>
             </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-[10px] font-black text-emerald-500/80 uppercase">System Online</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
