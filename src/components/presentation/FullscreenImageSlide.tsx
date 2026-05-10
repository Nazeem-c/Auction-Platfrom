import { motion } from "framer-motion";
import { SafeImage } from "../SafeImage";
import { X, Sparkles } from "lucide-react";

interface Props {
  imageUrl: string;
  playerId?: string;
}

export default function FullscreenImageSlide({ imageUrl, playerId }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className="fixed inset-0 z-[200] bg-black flex items-center justify-center p-4 lg:p-12 overflow-hidden"
    >
      {/* Dynamic Background */}
      <div className="absolute inset-0 z-0">
        <motion.div
           initial={{ scale: 1.1, opacity: 0 }}
           animate={{ scale: 1, opacity: 0.4 }}
           transition={{ duration: 1.5, ease: "easeOut" }}
           className="w-full h-full"
        >
          <SafeImage
            src={imageUrl}
            className="w-full h-full object-cover blur-[100px]"
            alt="Background Blur"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/40 to-black/80" />
        
        {/* Animated Light Streaks */}
        <motion.div 
          animate={{ 
            opacity: [0.1, 0.3, 0.1],
            rotate: [0, 360]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-[50%] -left-[50%] w-[200%] h-[200%] bg-[radial-gradient(circle_at_center,var(--tw-gradient-from),transparent_60%)] from-primary/10 pointer-events-none"
        />
      </div>

      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center">
        <motion.div 
          initial={{ scale: 0.9, y: 20, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ 
            type: "spring",
            stiffness: 100,
            damping: 20,
            mass: 1,
            delay: 0.1
          }}
          className="relative max-w-full max-h-[85vh] flex items-center justify-center group"
        >
          {/* Glowing Border effect */}
          <div className="absolute -inset-1 bg-gradient-to-r from-primary/40 via-white/20 to-primary/40 rounded-[2.5rem] blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-pulse" />
          
          <div className="relative bg-black rounded-[2.5rem] p-2 border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden">
            <SafeImage
              src={imageUrl}
              alt="Fullscreen Player"
              className="max-w-[85vw] max-h-[80vh] object-contain rounded-[2rem]"
            />
          </div>

          {/* Floating UI Elements */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="absolute -top-4 -right-4 bg-primary text-background p-3 rounded-2xl shadow-2xl border-4 border-black"
          >
            <Sparkles size={24} className="animate-pulse" />
          </motion.div>
        </motion.div>

       
      </div>
    </motion.div>
  );
}
