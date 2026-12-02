import { z } from "zod";

export const getImageRequestSchema = z.object({
  imageId: z.uuid(),
});

export type GetImageRequest = z.infer<typeof getImageRequestSchema>;
