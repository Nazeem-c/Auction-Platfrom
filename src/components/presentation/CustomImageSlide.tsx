import { motion } from "framer-motion";

interface Props {
  title?: string;
  imageUrl: string;
}

export default function CustomImageSlide({ title, imageUrl }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col items-center justify-center text-center max-w-5xl px-8"
    >
      {title && (
        <h1 className="text-4xl font-display font-bold mb-8">{title}</h1>
      )}
      <img
        src={imageUrl}
        alt={title || "Presentation"}
        className="max-h-[70vh] rounded-2xl object-contain shadow-2xl"
      />
    </motion.div>
  );
}
