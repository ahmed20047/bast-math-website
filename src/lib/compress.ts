const MAX_DIMENSION = 1600;
const KEEP_ORIGINAL_BELOW = 2 * 1024 * 1024; // already small — send as-is

/**
 * Shrinks a phone screenshot in the browser (max 1600px, JPEG 85%)
 * so uploads stay well under the server's 5 MB image cap.
 */
export async function compressImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) return file;
  if (file.size <= KEEP_ORIGINAL_BELOW) return file;

  try {
    const img = await createImageBitmap(file);
    const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.85)
    );
    if (!blob || blob.size >= file.size) return file;

    return new File([blob], "receipt.jpg", { type: "image/jpeg" });
  } catch {
    return file; // decoding failed — let the server validation deal with it
  }
}
