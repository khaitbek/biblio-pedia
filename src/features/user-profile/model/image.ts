export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const IMAGE_MAX_BYTES = 4 * 1024 * 1024;

export function imageError(file: File) {
  if (!IMAGE_TYPES.includes(file.type)) return "Use a JPG, PNG or WebP image";
  if (file.size > IMAGE_MAX_BYTES) return "Keep the photo under 4 MB";
  return null;
}
