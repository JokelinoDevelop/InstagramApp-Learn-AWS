import type { Image } from "../image.model.js";

/** Public body of `GET /images/{imageId}`; storage details such as the S3 object key stay internal. */
export interface GetImageResponse {
  imageId: string;
  filename: string;
  contentType: Image["contentType"];
  status: Image["status"];
  createdAt: string;
}

export const toGetImageResponse = (image: Image): GetImageResponse => ({
  contentType: image.contentType,
  createdAt: image.createdAt,
  filename: image.originalFilename,
  imageId: image.imageId,
  status: image.status,
});
