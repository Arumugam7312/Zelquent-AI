import { motion } from 'motion/react';

export default function TypingIndicator() {
  return (
    <div className="flex items-center space-x-1 px-4 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-2xl w-fit">
      <motion.div
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ repeat: Infinity, duration: 0.6, delay: 0 }}
        className="w-1.5 h-1.5 bg-zinc-400 rounded-full"
      />
      <motion.div
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }}
        className="w-1.5 h-1.5 bg-zinc-400 rounded-full"
      />
      <motion.div
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }}
        className="w-1.5 h-1.5 bg-zinc-400 rounded-full"
      />
    </div>
  );
}
