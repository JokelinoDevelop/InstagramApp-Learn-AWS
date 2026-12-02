import type { Image } from "./image.model.js";

/** Persists image metadata records. */
export interface ImagesRepository {
  /** Stores a new image; rejects if an image with the same id already exists. */
  create: (image: Image) => Promise<void>;
  /** Returns the image with the given id, or `undefined` when none exists. */
  findById: (imageId: string) => Promise<Image | undefined>;
}
