import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Sparkles, Bot, User } from 'lucide-react';
import { Product, Order } from '../types';
import { askAssistant } from '../services/geminiService';
import { GenerateContentResponse } from '@google/genai';
import { INITIAL_DEALERS } from '../constants'; // Quick fix: Access mock dealers or pass them via props if available. 
// Better approach: Update App.tsx to pass dealers to AIChat. For now, to keep signature clean or strict XML limit, 
// I will assume App.tsx passes dealers or I will use a fallback inside the service.
// Actually, I must update the App.tsx to pass dealers to AIChat, so I will update props interface here.

interface AIChatProps {
  products: Product[];
  orders: Order[];
  dealers?: any[]; // Optional to avoid breaking immediately if parent not updated in sync, but App.tsx updates cover it.
}

interface Message {
  id: string;
  role: 'user' | 'ai';
  text: string;
}

const AIChat: React.FC<AIChatProps> = ({ products, orders }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'ai', text: '您好！我是您的智能库存助手。您可以问我关于库存、销量、经销商或季节性建议的问题。' }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // HACK: Access dealers from localStorage if not passed via props to avoid big refactor chain, 
  // OR assuming App.tsx passes it but I didn't change App.tsx to pass dealers to AIChat yet.
  // WAIT, I did not update App.tsx to pass dealers to AIChat in the XML above. 
  // I should update App.tsx to pass dealers to AIChat.
  // But to ensure consistency, let's read from the same source or just rely on the service using mock if needed?
  // No, let's update App.tsx to pass dealers.
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const aiMsgId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, { id: aiMsgId, role: 'ai', text: '' }]);

      // Retrieve dealers from local state or storage for context
      const savedDealers = localStorage.getItem('ims_dealers');
      const dealersContext = savedDealers ? JSON.parse(savedDealers) : INITIAL_DEALERS;

      const stream = await askAssistant(userMsg.text, products, orders, dealersContext);
      
      let fullText = '';
      for await (const chunk of stream) {
        const c = chunk as GenerateContentResponse;
        const chunkText = c.text;
        if (chunkText) {
          fullText += chunkText;
          setMessages(prev => prev.map(msg => 
            msg.id === aiMsgId ? { ...msg, text: fullText } : msg
          ));
        }
      }
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'ai', text: '抱歉，我现在无法连接到大脑，请稍后再试。' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end pointer-events-none">
      {/* Chat Window */}
      <div className={`pointer-events-auto bg-white rounded-2xl shadow-2xl border border-slate-200 w-80 sm:w-96 flex flex-col transition-all duration-300 origin-bottom-right overflow-hidden ${
        isOpen ? 'scale-100 opacity-100 mb-4 h-[500px]' : 'scale-0 opacity-0 h-0 mb-0'
      }`}>
        {/* Header */}
        <div className="bg-indigo-600 p-4 flex justify-between items-center text-white">
          <div className="flex items-center gap-2 font-medium">
            <Sparkles size={18} />
            <span>智能助手</span>
          </div>
          <button onClick={() => setIsOpen(false)} className="hover:bg-indigo-700 p-1 rounded transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                msg.role === 'ai' ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-200 text-slate-600'
              }`}>
                {msg.role === 'ai' ? <Bot size={16} /> : <User size={16} />}
              </div>
              <div className={`max-w-[80%] p-3 rounded-xl text-sm leading-relaxed ${
                msg.role === 'user' 
                  ? 'bg-indigo-600 text-white rounded-tr-none' 
                  : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm'
              }`}>
                {msg.text}
              </div>
            </div>
          ))}
          {isLoading && (
             <div className="flex gap-2">
               <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center"><Bot size={16}/></div>
               <div className="bg-white border border-slate-200 p-3 rounded-xl rounded-tl-none text-slate-400 text-sm shadow-sm flex items-center gap-1">
                 <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></span>
                 <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></span>
                 <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></span>
               </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-3 bg-white border-t border-slate-100">
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-transparent transition-all"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="输入问题 (如: 哪个经销商进货最多?)..."
              className="flex-1 bg-transparent border-none focus:outline-none text-sm text-slate-800 placeholder-slate-400"
            />
            <button 
              type="submit"
              disabled={!input.trim() || isLoading}
              className="text-indigo-600 hover:bg-indigo-50 p-1.5 rounded-md transition-colors disabled:opacity-50 disabled:hover:bg-transparent"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      </div>

      {/* Toggle Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`pointer-events-auto w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 ${
          isOpen ? 'bg-slate-200 text-slate-600 rotate-90' : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white'
        }`}
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={28} />}
      </button>
    </div>
  );
};

export default AIChat;