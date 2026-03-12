import { saveLocalImage } from "./imageStorage";

/**
 * Saves the original image to local IndexedDB or returns Base64.
 * Embedding as Base64 in db.json is better for persistence across devices for small files.
 */
export async function uploadImage(file: File, options: { embed?: boolean } = {}): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (event) => {
      let dataUrl = event.target?.result as string;
      
      try {
        // Simple compression for embedded images to keep db.json manageable
        if (options.embed && file.size > 50 * 1024) { // > 50KB
           dataUrl = await compressImage(dataUrl, 600, 0.7);
        }

        if (options.embed) {
          resolve(dataUrl);
        } else {
          const localUrl = await saveLocalImage(dataUrl);
          resolve(localUrl);
        }
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function compressImage(dataUrl: string, maxWidth: number, quality: number): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.src = dataUrl;
  });
}
