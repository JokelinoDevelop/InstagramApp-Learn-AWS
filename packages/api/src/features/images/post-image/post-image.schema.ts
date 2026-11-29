import { z } from "zod";

import { IMAGE_CONTENT_TYPES } from "../image.model.js";

export const postImageRequestSchema = z.object({
  contentType: z.enum(IMAGE_CONTENT_TYPES),
  filename: z
    .string()
    .trim()
    .min(1)
    .max(255)
    // Reject "." and "..", path separators ("/" and "\"), and control characters.
    // oxlint-disable-next-line no-control-regex
    .regex(/^(?!\.{1,2}$)[^/\\\u0000-\u001F\u007F]+$/u, "Invalid filename"),
});

export type PostImageRequest = z.infer<typeof postImageRequestSchema>;
