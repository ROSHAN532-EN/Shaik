import React, { useState, useRef } from 'react';
import { X, Upload, MapPin, Calendar, Clock, Users, Hash, FileText, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (data: any) => void;
  city: string;
}

export default function UploadModal({ isOpen, onClose, onUpload, city }: UploadModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    movie_name: '',
    theatre: '',
    show_time: '',
    seats: 1,
    seat_numbers: '',
    price: 'Free',
    type: 'post' as 'post' | 'story',
    image_data: ''
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, image_data: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.image_data) {
      alert('Please upload a ticket image or PDF');
      return;
    }
    onUpload({ ...formData, city });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
      />
      
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        className="relative w-full max-w-lg bg-white rounded-t-[32px] sm:rounded-[32px] overflow-hidden flex flex-col max-h-[90vh] shadow-2xl"
      >
        <div className="p-6 border-b border-black/5 flex justify-between items-center">
          <h2 className="text-xl font-black tracking-tighter">UPLOAD TICKET</h2>
          <button onClick={onClose} className="p-2 rounded-full bg-black/5 hover:bg-black/10 transition-colors">
            <X size={20} className="text-black" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
          {/* Type Selector */}
          <div className="flex p-1 bg-black/5 rounded-2xl">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, type: 'post' })}
              className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${formData.type === 'post' ? 'bg-black text-white' : 'text-black/40'}`}
            >
              Post
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, type: 'story' })}
              className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${formData.type === 'story' ? 'bg-black text-white' : 'text-black/40'}`}
            >
              Story
            </button>
          </div>

          {/* Image Placeholder / Upload Area */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*,application/pdf"
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={`w-full aspect-video rounded-2xl border-2 border-dashed transition-all flex flex-col items-center justify-center gap-2 bg-black/5 ${
              fileName ? 'border-black bg-black/5' : 'border-black/10 hover:border-black/20'
            }`}
          >
            {fileName ? (
              <>
                <div className="w-12 h-12 rounded-full bg-black flex items-center justify-center text-white">
                  {fileName.toLowerCase().endsWith('.pdf') ? <FileText size={24} /> : <CheckCircle2 size={24} />}
                </div>
                <span className="text-sm font-black text-black">{fileName}</span>
                <span className="text-[10px] text-black/40 font-black uppercase tracking-widest">Tap to change</span>
              </>
            ) : (
              <>
                <Upload className="text-black/20" size={32} />
                <span className="text-[10px] text-black/40 font-black uppercase tracking-widest">Upload Ticket Image / PDF</span>
              </>
            )}
          </button>

          {fileName && (
            <div className="flex items-center gap-3 p-4 bg-black/5 rounded-2xl border border-black/5">
              <div className="p-2 rounded-lg bg-black text-white">
                {fileName.toLowerCase().endsWith('.pdf') ? <FileText size={18} /> : <CheckCircle2 size={18} />}
              </div>
              <span className="text-xs font-bold truncate flex-1">{fileName}</span>
              <button onClick={() => { setFileName(null); setFormData({ ...formData, image_data: '' }); }} className="text-black/40 hover:text-black">
                <X size={16} />
              </button>
            </div>
          )}

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-black/30 ml-1">Movie Name</label>
              <input
                required
                value={formData.movie_name}
                onChange={e => setFormData({ ...formData, movie_name: e.target.value })}
                className="w-full bg-black/5 border border-black/5 rounded-xl p-4 text-sm font-bold focus:outline-none focus:border-black"
                placeholder="e.g. Dune: Part Two"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-black/30 ml-1">Theatre</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-black/20" size={18} />
                <input
                  required
                  value={formData.theatre}
                  onChange={e => setFormData({ ...formData, theatre: e.target.value })}
                  className="w-full bg-black/5 border border-black/5 rounded-xl p-4 pl-12 text-sm font-bold focus:outline-none focus:border-black"
                  placeholder="e.g. PVR Cinemas, Banjara Hills"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-black/30 ml-1">Show Time</label>
                <div className="relative">
                  <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-black/20" size={18} />
                  <input
                    required
                    value={formData.show_time}
                    onChange={e => setFormData({ ...formData, show_time: e.target.value })}
                    className="w-full bg-black/5 border border-black/5 rounded-xl p-4 pl-12 text-sm font-bold focus:outline-none focus:border-black"
                    placeholder="7:30 PM"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-black/30 ml-1">Price</label>
                <input
                  required
                  value={formData.price}
                  onChange={e => setFormData({ ...formData, price: e.target.value })}
                  className="w-full bg-black/5 border border-black/5 rounded-xl p-4 text-sm font-bold focus:outline-none focus:border-black"
                  placeholder="Free or Amount"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-black/30 ml-1">Seats</label>
                <div className="relative">
                  <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-black/20" size={18} />
                  <input
                    type="number"
                    required
                    value={formData.seats}
                    onChange={e => setFormData({ ...formData, seats: parseInt(e.target.value) })}
                    className="w-full bg-black/5 border border-black/5 rounded-xl p-4 pl-12 text-sm font-bold focus:outline-none focus:border-black"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-black/30 ml-1">Seat Numbers</label>
                <div className="relative">
                  <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-black/20" size={18} />
                  <input
                    required
                    value={formData.seat_numbers}
                    onChange={e => setFormData({ ...formData, seat_numbers: e.target.value })}
                    className="w-full bg-black/5 border border-black/5 rounded-xl p-4 pl-12 text-sm font-bold focus:outline-none focus:border-black"
                    placeholder="A1, A2"
                  />
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-black text-white py-5 rounded-2xl font-black uppercase tracking-widest text-lg active:scale-95 transition-transform shadow-xl"
          >
            Post Ticket
          </button>
        </form>
      </motion.div>
    </div>
  );
}
