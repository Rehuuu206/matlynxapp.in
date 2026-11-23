const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB, per the listing form rules
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_DIMENSION = 1280;

export interface ImageValidation {
  ok: boolean;
  error?: string;
}

export function validateImageFile(file: File): ImageValidation {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return { ok: false, error: 'Use a JPG, PNG, or WebP image' };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { ok: false, error: 'Image must be 5MB or smaller' };
  }
  return { ok: true };
}

/**
 * Reads an image file into a resized data URL so several listing images fit in
 * localStorage, which has a ~5MB budget for the whole app.
 */
export function readImageAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read that image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(String(reader.result));
      img.onload = () => {
        const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        const context = canvas.getContext('2d');
        if (!context) {
          resolve(String(reader.result));
          return;
        }

        context.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
