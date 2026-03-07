import { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface Props {
  title: string;
  countdownTo: number;
}

export default function CountdownSlide({ title, countdownTo }: Props) {
  const [remaining, setRemaining] = useState(Math.max(0, countdownTo - Date.now()));

  useEffect(() => {
    const interval = setInterval(() => {
      setRemaining(Math.max(0, countdownTo - Date.now()));
    }, 100);
    return () => clearInterval(interval);
  }, [countdownTo]);

  const totalSeconds = Math.ceil(remaining / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col items-center justify-center text-center"
    >
      <h2 className="text-3xl font-display font-bold text-muted-foreground mb-8 uppercase">
        {title}
      </h2>
      <motion.div
        key={totalSeconds}
        initial={{ scale: 1.05 }}
        animate={{ scale: 1 }}
        className="text-[10rem] font-display font-bold leading-none text-primary"
      >
        {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
      </motion.div>
      {remaining === 0 && (
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl font-display font-bold mt-8 text-primary"
        >
          TIME'S UP!
        </motion.p>
      )}
    </motion.div>
  );
}
