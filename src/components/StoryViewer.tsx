import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, MapPin, Clock, Users, ChevronRight } from 'lucide-react';
import { Ticket } from '../types';

interface StoryViewerProps {
  story: Ticket;
  onClose: () => void;
  onClaim: (ticket: Ticket) => void;
}

export default function StoryViewer({ story, onClose, onClaim }: StoryViewerProps) {
  const [progress, setProgress] = useState(0);
  const duration = 7000; // 7 seconds

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const newProgress = Math.min((elapsed / duration) * 100, 100);
      setProgress(newProgress);
      
      if (newProgress >= 100) {
        onClose();
      }
    }, 16);

    return () => clearInterval(interval);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.1 }}
      className="fixed inset-0 z-[300] bg-black flex flex-col"
    >
      {/* Progress Bar */}
      <div className="absolute top-4 left-4 right-4 z-10 flex gap-1">
        <div className="h-1 flex-1 bg-white/20 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-white"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Header */}
      <div className="absolute top-8 left-4 right-4 z-10 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full border-2 border-white p-0.5">
            <img src={story.image_url} className="w-full h-full rounded-full object-cover" referrerPolicy="no-referrer" />
          </div>
          <div>
            <h4 className="text-white font-black text-sm tracking-tighter uppercase">{story.uploader_name}</h4>
            <div className="flex items-center gap-1 text-white/60 text-[8px] font-bold uppercase tracking-widest">
              <MapPin size={8} />
              <span>{story.theatre}</span>
            </div>
          </div>
        </div>
        <button onClick={onClose} className="p-2 text-white/60 hover:text-white">
          <X size={24} />
        </button>
      </div>

      {/* Full Photo */}
      <div className="flex-1 relative">
        <img 
          src={story.image_url} 
          className="w-full h-full object-cover" 
          alt={story.movie_name}
          referrerPolicy="no-referrer"
        />
        
        {/* Overlay Info */}
        <div className="absolute bottom-32 left-6 right-6 space-y-2">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-4xl font-black text-white tracking-tighter leading-none">{story.movie_name}</h2>
            <div className="flex items-center gap-4 mt-2">
              <div className="flex items-center gap-1 text-white/80 text-[10px] font-black uppercase tracking-widest">
                <Clock size={12} />
                <span>{story.show_time}</span>
              </div>
              <div className="flex items-center gap-1 text-white/80 text-[10px] font-black uppercase tracking-widest">
                <Users size={12} />
                <span>{story.seats} Seats</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="p-6 pb-12 bg-gradient-to-t from-black to-transparent">
        <button
          onClick={() => {
            onClaim(story);
            onClose();
          }}
          className="w-full bg-white text-black py-5 rounded-2xl font-black uppercase tracking-widest text-lg flex items-center justify-center gap-2 active:scale-95 transition-transform shadow-2xl"
        >
          <span>Buy Ticket</span>
          <ChevronRight size={20} />
        </button>
      </div>
    </motion.div>
  );
}
