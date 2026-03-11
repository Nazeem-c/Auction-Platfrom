import { saveLocalImage } from "./imageStorage";

/**
 * Saves the original image to local IndexedDB and returns a reference.
 * This ensures 100% quality, offline capability, and high performance.
 */
export async function uploadImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (event) => {
      const dataUrl = event.target?.result as string;
      try {
        const localUrl = await saveLocalImage(dataUrl);
        resolve(localUrl);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
