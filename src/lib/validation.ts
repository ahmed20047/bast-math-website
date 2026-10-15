export const EGYPT_PHONE = /^01[0125]\d{8}$/;

export function validatePhone(phone: string) {
  return EGYPT_PHONE.test(phone.trim());
}

export function validatePassword(password: string) {
  return password.length >= 6;
}

export const ALLOWED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateImage(file: File) {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return "الصورة لازم تكون PNG أو JPG أو WEBP";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return "حجم الصورة أكبر من ٥ ميجا";
  }
  return null;
}

/**
 * Checks the file's magic bytes, not just the client-declared MIME type —
 * a renamed script can't pretend to be an image.
 */
export async function isRealImage(file: File): Promise<boolean> {
  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const bytes = Array.from(head);

  const startsWith = (...sig: number[]) => sig.every((b, i) => bytes[i] === b);

  // JPEG: FF D8 FF — PNG: 89 50 4E 47 0D 0A 1A 0A — WEBP: "RIFF" ???? "WEBP"
  return (
    startsWith(0xff, 0xd8, 0xff) ||
    startsWith(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a) ||
    (startsWith(0x52, 0x49, 0x46, 0x46) &&
      bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50)
  );
}
