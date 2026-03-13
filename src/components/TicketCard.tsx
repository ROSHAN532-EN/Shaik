import React from 'react';
import { Ticket as TicketType } from '../types';
import { MapPin, Clock, Users, MessageCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface TicketCardProps {
  key?: React.Key;
  ticket: TicketType;
  onClaim: (ticket: TicketType) => void | Promise<void>;
  onChat: (ticket: TicketType) => void | Promise<void>;
}

export default function TicketCard({ ticket, onClaim, onChat }: TicketCardProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-[32px] overflow-hidden border border-black/5 shadow-[0_10px_40px_rgba(0,0,0,0.05)]"
    >
      <div className="relative aspect-[3/4] overflow-hidden">
        <img
          src={ticket.image_url}
          alt={ticket.movie_name}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-4 left-4 px-4 py-1.5 rounded-full bg-white/90 backdrop-blur-md text-black text-[10px] font-black uppercase tracking-widest shadow-sm">
          {ticket.price === '0' || ticket.price === 'Free' ? 'FREE' : `₹${ticket.price}`}
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
          <h3 className="text-xl font-black leading-tight text-white tracking-tighter">{ticket.movie_name}</h3>
          <div className="flex items-center gap-1 text-white/70 text-[10px] font-bold uppercase tracking-widest mt-1">
            <MapPin size={10} />
            <span>{ticket.theatre}</span>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-4">
        <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-black/40">
          <div className="flex items-center gap-1.5">
            <Clock size={14} className="text-black" />
            <span>{ticket.show_time}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users size={14} className="text-black" />
            <span>{ticket.seats} Seats</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => onClaim(ticket)}
            className="bg-black text-white py-4 rounded-2xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 active:scale-95 transition-transform"
          >
            <span>Take Ticket</span>
          </button>
          <button
            onClick={() => onChat(ticket)}
            className="bg-black/5 hover:bg-black/10 text-black py-4 rounded-2xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 active:scale-95 transition-transform"
          >
            <MessageCircle size={18} />
            <span>Chat</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
