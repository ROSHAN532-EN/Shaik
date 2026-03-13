import React from 'react';
import { Ticket } from '../types';
import { motion } from 'motion/react';

interface StoryCircleProps {
  key?: React.Key;
  ticket: Ticket;
  onClick: (ticket: Ticket) => void | Promise<void>;
}

export default function StoryCircle({ ticket, onClick }: StoryCircleProps) {
  return (
    <div className="flex flex-col items-center gap-1 shrink-0">
      <button
        onClick={() => onClick(ticket)}
        className="relative p-[2px] rounded-full bg-black active:scale-90 transition-transform"
      >
        <div className="p-[2px] bg-white rounded-full">
          <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-transparent">
            <img
              src={ticket.image_url}
              alt={ticket.movie_name}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </button>
      <span className="text-[10px] text-black/40 font-black uppercase tracking-widest truncate w-16 text-center">
        {ticket.movie_name}
      </span>
    </div>
  );
}
