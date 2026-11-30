import type { IdGenerator } from "../../shared/id-generator/id-generator.port.js";
import { logger } from "../../shared/logger.js";
import type { ImageContentType } from "./image.model.js";
import type { ImagesRepository } from "./images-repository.port.js";
import type { UploadUrlSigner } from "./upload-url-signer.port.js";

const UPLOAD_URL_GENERATED_EVENT = "image_upload_url_generated";

export interface CreateUploadUrlInput {
  filename: string;
  contentType: ImageContentType;
}

export interface CreateUploadUrlResult {
  imageId: string;
  uploadUrl: string;
}

// Builds the object key for an image in S3 from the image id and filename.
const buildObjectKey = (imageId: string, filename: string) =>
  `${imageId}/${filename}`;

export class ImagesService {
  readonly #uploadUrlSigner: UploadUrlSigner;
  readonly #imagesRepository: ImagesRepository;
  readonly #idGenerator: IdGenerator;

  constructor(
    uploadUrlSigner: UploadUrlSigner,
    imagesRepository: ImagesRepository,
    idGenerator: IdGenerator
  ) {
    this.#uploadUrlSigner = uploadUrlSigner;
    this.#imagesRepository = imagesRepository;
    this.#idGenerator = idGenerator;
  }

  async createUploadUrl(
    input: CreateUploadUrlInput
  ): Promise<CreateUploadUrlResult> {
    const imageId = this.#idGenerator.generate();

    const imageObjectKey = buildObjectKey(imageId, input.filename);

    const uploadUrl = await this.#uploadUrlSigner.signUploadUrl({
      contentType: input.contentType,
      key: imageObjectKey,
    });

    await this.#imagesRepository.create({
      contentType: input.contentType,
      createdAt: new Date().toISOString(),
      imageId,
      objectKey: imageObjectKey,
      originalFilename: input.filename,
      status: "pending_upload",
    });

    logger.info(UPLOAD_URL_GENERATED_EVENT, {
      contentType: input.contentType,
      imageId,
    });

    return { imageId, uploadUrl };
  }
}
