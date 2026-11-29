export const IMAGE_CONTENT_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type ImageContentType = (typeof IMAGE_CONTENT_TYPES)[number];
