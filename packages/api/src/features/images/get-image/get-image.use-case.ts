import type { Image } from "../image.model.js";
import type { ImagesRepository } from "../images-repository.port.js";

/** Looks up a stored image's metadata by its id. */
export interface GetImage {
  /** Resolves to `undefined` when no image has the given id. */
  execute: (imageId: string) => Promise<Image | undefined>;
}

export class GetImageUseCase implements GetImage {
  readonly #imagesRepository: ImagesRepository;

  constructor(imagesRepository: ImagesRepository) {
    this.#imagesRepository = imagesRepository;
  }

  execute(imageId: string): Promise<Image | undefined> {
    return this.#imagesRepository.findById(imageId);
  }
}
