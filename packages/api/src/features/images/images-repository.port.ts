import type { Image } from "./image.model.js";

/** The repository for managing images in the application */
export interface ImagesRepository {
  create: (image: Image) => Promise<void>;
}
