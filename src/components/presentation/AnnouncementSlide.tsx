import { motion } from "framer-motion";
import { Megaphone } from "lucide-react";

interface Props {
  title: string;
  body?: string;
}

export default function AnnouncementSlide({ title, body }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="flex flex-col items-center justify-center text-center px-12 max-w-4xl"
    >
      <motion.div
        initial={{ y: -20 }}
        animate={{ y: 0 }}
        className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-8"
      >
        <Megaphone size={36} className="text-primary" />
      </motion.div>
      <h1 className="text-6xl font-display font-bold mb-6">{title}</h1>
      {body && (
        <p className="text-2xl text-muted-foreground leading-relaxed max-w-2xl">
          {body}
        </p>
      )}
    </motion.div>
  );
}
