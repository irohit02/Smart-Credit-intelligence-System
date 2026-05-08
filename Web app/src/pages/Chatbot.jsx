// src/pages/Chatbot.jsx
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Send, Bot, User, Loader2, Sparkles, AlertCircle } from 'lucide-react';

const apiKey = import.meta.env.VITE_API_KEY;
const externalUserId = import.meta.env.VITE_EXTERNAL_USER_ID;

const Chatbot = () => {
  const [sessionId, setSessionId] = useState(null);
  const [query, setQuery] = useState('');
  const [responses, setResponses] = useState([
    { 
      role: 'bot', 
      text: "Hello! I'm your Smart Credit Assistant. Ask me anything about loan eligibility, credit scores, or financial risk factors." 
    }
  ]);
  const [loading, setLoading] = useState(false);
  const chatContainerRef = useRef(null);

  useEffect(() => {
    createChatSession();
  }, []);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [responses, loading]);

  const createChatSession = async () => {
    try {
      const response = await axios.post(
        'https://api.on-demand.io/chat/v1/sessions',
        { pluginIds: [], externalUserId },
        { headers: { apikey: apiKey } }
      );
      setSessionId(response.data.data.id);
    } catch (error) {
      console.error('Error creating chat session:', error);
    }
  };

  const submitQuery = async () => {
    if (!sessionId || !query.trim()) return;

    const userMessage = query.trim();
    setResponses(prev => [...prev, { role: 'user', text: userMessage }]);
    setQuery('');
    setLoading(true);

    try {
      const response = await axios.post(
        `https://api.on-demand.io/chat/v1/sessions/${sessionId}/query`,
        {
          endpointId: 'predefined-openai-gpt4o',
          query: userMessage,
          pluginIds: [],
          responseMode: 'sync',
        },
        { headers: { apikey: apiKey } }
      );

      if (response.data?.data?.answer) {
        setResponses(prev => [...prev, { role: 'bot', text: response.data.data.answer }]);
      } else {
        throw new Error("Empty response");
      }
    } catch (error) {
      setResponses(prev => [...prev, { 
        role: 'bot', 
        text: "I apologize, but I encountered an error processing your request. Please try again in a moment.",
        isError: true 
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitQuery();
    }
  };

  return (
    <div className="bg-surface py-10 px-6">
      <div className="max-w-4xl mx-auto flex flex-col h-[700px]">
        {/* Chat Header */}
        <div className="glass-card p-6 rounded-t-3xl border-b-0 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-brand-500 flex items-center justify-center text-white shadow-lg shadow-brand-500/20">
              <Bot size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                Credit AI Assistant
                <Sparkles size={16} className="text-brand-400" />
              </h2>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Active Assistant</span>
              </div>
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <div 
          ref={chatContainerRef}
          className="flex-grow glass-card border-y-0 p-8 overflow-y-auto space-y-8 scroll-smooth"
        >
          {responses.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
              <div className={`flex gap-4 max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-lg ${
                  msg.role === 'user' 
                    ? 'bg-brand-500 text-white' 
                    : msg.isError ? 'bg-rose-500 text-white' : 'bg-surface-200 text-brand-500'
                }`}>
                  {msg.role === 'user' ? <User size={20} /> : msg.isError ? <AlertCircle size={20} /> : <Bot size={20} />}
                </div>
                <div className={`p-5 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-brand-500 text-white rounded-tr-none' 
                    : msg.isError ? 'bg-rose-500/10 border border-rose-500/20 text-rose-400' : 'bg-surface-200 text-gray-300 rounded-tl-none border border-surface-300'
                }`}>
                  {msg.text}
                </div>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start animate-pulse">
              <div className="flex gap-4 max-w-[80%]">
                <div className="w-10 h-10 rounded-xl bg-surface-200 flex items-center justify-center text-brand-500">
                  <Loader2 size={20} className="animate-spin" />
                </div>
                <div className="p-5 rounded-2xl bg-surface-200 text-gray-500 text-sm italic rounded-tl-none border border-surface-300">
                  Assistant is typing...
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Chat Input */}
        <div className="glass-card p-6 rounded-b-3xl border-t-0">
          <div className="relative group">
            <textarea
              rows="1"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask about credit utilization, debt ratios, or loan tips..."
              className="w-full bg-surface-100 border border-surface-300 rounded-2xl py-4 pl-6 pr-16 text-white placeholder-gray-500 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-all duration-300 resize-none"
            />
            <button
              onClick={submitQuery}
              disabled={loading || !query.trim()}
              className={`absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${
                query.trim() ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20' : 'bg-surface-300 text-gray-500'
              }`}
            >
              <Send size={18} />
            </button>
          </div>
          <div className="flex justify-center mt-4">
            <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest">Powered by GPT-4o Intelligence</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
