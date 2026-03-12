import { motion } from "framer-motion";
import { SafeImage } from "../SafeImage";
import { X } from "lucide-react";

interface Props {
  imageUrl: string;
}

export default function FullscreenImageSlide({ imageUrl }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-[200] bg-black flex items-center justify-center p-4 lg:p-8"
    >
      {/* Background Blur Overlay for depth */}
      <div className="absolute inset-0 z-0">
        <SafeImage
          src={imageUrl}
          className="w-full h-full object-cover blur-3xl opacity-30"
          alt="Background"
        />
        <div className="absolute inset-0 bg-black/60" />
      </div>

      <div className="relative z-10 w-full h-full flex items-center justify-center">
        <SafeImage
          src={imageUrl}
          alt="Fullscreen Player"
          className="max-w-full max-h-full object-contain rounded-xl shadow-2xl border border-white/10"
        />
      </div>

      {/* Subtle Hint for the presenter */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 opacity-20 hover:opacity-100 transition-opacity">
         <p className="text-[10px] font-black text-white/50 uppercase tracking-[0.4em] flex items-center gap-2">
            <X size={12} /> Click image in control panel to close
         </p>
      </div>
    </motion.div>
  );
}
