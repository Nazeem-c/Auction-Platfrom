import { motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { usePresentationStore } from "@/store/presentationStore";

interface VideoSlideProps {
  videoUrl: string;
}

export default function VideoSlide({ videoUrl }: VideoSlideProps) {
  const { clearSlide } = usePresentationStore();
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(console.error);
    }
  }, [videoUrl]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black z-50 flex items-center justify-center"
    >
      <video
        ref={videoRef}
        src={videoUrl}
        className="w-full h-full object-contain"
        onEnded={clearSlide}
        controls={false}
      />
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 0.5, y: 0 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white text-sm font-display tracking-widest uppercase"
      >
        Icon Presentation
      </motion.div>
    </motion.div>
  );
}
