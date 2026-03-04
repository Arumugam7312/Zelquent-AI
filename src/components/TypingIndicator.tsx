import { motion } from "motion/react";

export default function TypingIndicator() {

  const dots = [0, 0.2, 0.4];

  return (

    <div className="flex items-center gap-1 px-4 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-2xl w-fit">

      {dots.map((delay, index) => (

        <motion.div
          key={index}
          animate={{ scale: [1, 1.3, 1] }}
          transition={{
            repeat: Infinity,
            duration: 0.8,
            delay: delay,
            ease: "easeInOut"
          }}
          className="w-1.5 h-1.5 bg-zinc-400 rounded-full"
        />

      ))}

    </div>

  );

}