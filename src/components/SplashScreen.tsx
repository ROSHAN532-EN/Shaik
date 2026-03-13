import React from 'react';
import { motion } from 'motion/react';
import { Ticket } from 'lucide-react';

export default function SplashScreen() {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8, ease: "easeInOut" }}
      className="fixed inset-0 z-[200] bg-white flex flex-col items-center justify-center overflow-hidden"
    >
      <div className="relative">
        {/* Floating Ticket Animation */}
        <motion.div
          animate={{
            y: [0, -20, 0],
            rotate: [0, 5, -5, 0],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="relative z-10"
        >
          <div className="bg-black text-white p-6 rounded-2xl shadow-2xl flex flex-col items-center gap-2 transform -rotate-12">
            <Ticket size={48} strokeWidth={1.5} />
            <div className="w-12 h-1 bg-white/20 rounded-full" />
            <div className="w-8 h-1 bg-white/20 rounded-full" />
          </div>
        </motion.div>

        {/* Decorative elements */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.1 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-black rounded-full blur-3xl"
        />
      </div>

      <div className="mt-12 text-center space-y-2">
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-4xl font-black tracking-tighter text-black"
        >
          TICKET <span className="text-white bg-black px-2 py-1 rounded">SWAP</span>
        </motion.h1>
        <motion.p
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="text-sm font-medium text-black/40 uppercase tracking-[0.2em]"
        >
          never waste your ticket
        </motion.p>
      </div>

      {/* Loading indicator */}
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 2, ease: "linear" }}
        className="absolute bottom-0 left-0 right-0 h-1 bg-black origin-left"
      />
    </motion.div>
  );
}
