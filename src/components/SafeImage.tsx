import { useEffect, useState } from "react";
import { getLocalImage } from "@/lib/imageStorage";
import { cn } from "@/lib/utils";

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string;
}

export function SafeImage({ src, className, ...props }: SafeImageProps) {
  const [resolvedSrc, setResolvedSrc] = useState<string | undefined>(
    src?.startsWith("local-img://") ? undefined : src
  );
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false); // Reset error state on new src
    
    if (src?.startsWith("local-img://")) {
      setResolvedSrc(undefined); // Clear old src while loading new local one
      getLocalImage(src).then((resolved) => {
        if (resolved) {
          setResolvedSrc(resolved);
        } else {
          // If the local ID is not found in IndexedDB (e.g. cleared storage)
          setResolvedSrc("/placeholder.svg");
        }
      });
    } else {
      setResolvedSrc(src || "/placeholder.svg");
    }
  }, [src]);

  if (!resolvedSrc && src?.startsWith("local-img://")) {
    return <div className={cn("animate-pulse bg-muted font-bold flex items-center justify-center", className)}>Loading...</div>;
  }

  // Use placeholder if we have an error or if resolvedSrc is empty
  const finalSrc = hasError || !resolvedSrc ? "/placeholder.svg" : resolvedSrc;

  return (
    <img 
      src={finalSrc} 
      className={className}
      referrerPolicy="no-referrer"
      crossOrigin="anonymous"
      onError={() => setHasError(true)}
      {...props} 
    />
  );
}
