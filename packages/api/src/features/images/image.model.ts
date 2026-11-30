import { z } from "zod";

export const IMAGE_CONTENT_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type ImageContentType = (typeof IMAGE_CONTENT_TYPES)[number];

const IMAGE_STATUS = ["pending_upload", "uploaded", "failed"] as const;

export type ImageStatus = (typeof IMAGE_STATUS)[number];

export const imageSchema = z.object({
  contentType: z.enum(IMAGE_CONTENT_TYPES),
  createdAt: z.iso.datetime(),
  imageId: z.uuid(),
  objectKey: z.string().trim().nonempty(),
  originalFilename: z.string().trim().nonempty(),
  status: z.enum(IMAGE_STATUS),
});

export type Image = z.infer<typeof imageSchema>;
