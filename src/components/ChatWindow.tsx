import React, { useState, useRef, useEffect } from 'react';
import { Send, ChevronLeft, Info } from 'lucide-react';
import { useChat } from '../hooks/useChat';
import { User, Message } from '../types';
import { motion } from 'motion/react';

interface ChatWindowProps {
  user: User;
  ticketId: string;
  partnerName: string;
  partnerId: string;
  onBack: () => void;
}

export default function ChatWindow({ user, ticketId, partnerName, partnerId, onBack }: ChatWindowProps) {
  const { messages, sendMessage } = useChat(user.id, ticketId);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendMessage(partnerId, input);
    setInput('');
  };

  return (
    <div className="fixed inset-0 z-[120] bg-white flex flex-col">
      {/* Header */}
      <div className="bg-white p-4 flex items-center gap-4 border-b border-black/5 shadow-sm">
        <button onClick={onBack} className="p-2 rounded-full hover:bg-black/5">
          <ChevronLeft size={24} className="text-black" />
        </button>
        <div className="flex-1">
          <h3 className="font-black tracking-tighter text-lg">{partnerName}</h3>
          <p className="text-[10px] text-black/40 uppercase tracking-widest font-black">Ticket Discussion</p>
        </div>
        <button className="p-2 rounded-full hover:bg-black/5">
          <Info size={20} className="text-black/40" />
        </button>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
        {messages.map((msg) => {
          const isMe = msg.sender_id === user.id;
          const isSystem = msg.type === 'system';

          if (isSystem) {
            return (
              <div key={msg.id} className="flex justify-center">
                <div className="bg-black/5 px-4 py-1.5 rounded-full text-[10px] font-black text-black/30 uppercase tracking-widest">
                  {msg.content}
                </div>
              </div>
            );
          }

          return (
            <motion.div
              initial={{ opacity: 0, x: isMe ? 20 : -20 }}
              animate={{ opacity: 1, x: 0 }}
              key={msg.id}
              className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] px-5 py-3 rounded-2xl text-sm font-medium ${
                  isMe ? 'bg-black text-white rounded-tr-none shadow-lg' : 'bg-black/5 text-black border border-black/5 rounded-tl-none'
                }`}
              >
                {msg.content}
                <div className={`text-[8px] mt-1 font-black uppercase tracking-widest opacity-40 ${isMe ? 'text-right' : 'text-left'}`}>
                  {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="p-4 bg-white border-t border-black/5 safe-bottom shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 bg-black/5 border border-black/5 rounded-2xl px-5 py-4 text-sm font-bold focus:outline-none focus:border-black"
          />
          <button
            type="submit"
            className="w-14 h-14 rounded-2xl bg-black flex items-center justify-center text-white active:scale-90 transition-transform shadow-lg"
          >
            <Send size={20} />
          </button>
        </div>
      </form>
    </div>
  );
}
