import React, { useState, useEffect } from 'react';
import { Search, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CitySelectorProps {
  onSelect: (city: string) => void;
}

export default function CitySelector({ onSelect }: CitySelectorProps) {
  const [cities, setCities] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/cities')
      .then(res => res.json())
      .then(data => {
        setCities(data);
        setLoading(false);
      });
  }, []);

  const filtered = cities.filter(c => c.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="fixed inset-0 z-[100] bg-white flex flex-col p-6">
      <div className="mt-12 mb-8">
        <h1 className="text-4xl font-black mb-2 tracking-tighter">SELECT YOUR <span className="text-white bg-black px-2 py-1 rounded">CITY</span></h1>
        <p className="text-black/40 font-bold uppercase tracking-widest text-[10px]">Find tickets available in your area.</p>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-black/20" size={20} />
        <input
          type="text"
          placeholder="Search city..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-black/5 border border-black/5 rounded-2xl py-4 pl-12 pr-4 text-black focus:outline-none focus:border-black transition-colors font-bold"
        />
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 scrollbar-hide">
        {loading ? (
          <div className="flex justify-center py-10">
            <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          filtered.map(city => (
            <button
              key={city}
              onClick={() => onSelect(city)}
              className="w-full flex items-center gap-4 p-4 rounded-2xl bg-white border border-black/5 hover:border-black/20 active:scale-[0.98] transition-all shadow-sm"
            >
              <div className="w-10 h-10 rounded-xl bg-black flex items-center justify-center text-white">
                <MapPin size={20} />
              </div>
              <span className="text-lg font-black tracking-tighter">{city}</span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
