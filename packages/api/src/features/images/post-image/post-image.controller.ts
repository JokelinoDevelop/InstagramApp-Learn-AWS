import type { APIGatewayProxyEventV2 } from "aws-lambda";

import {
  badRequest,
  internalServerError,
  ok,
  parseJsonBody,
} from "../../../shared/http.js";
import type { HttpResponse } from "../../../shared/http.js";
import { logger } from "../../../shared/logger.js";
import type { ImagesService } from "../images.service.js";
import { postImageRequestSchema } from "./post-image.schema.js";

const UPLOAD_URL_FAILED_EVENT = "image_upload_url_failed";

export class PostImageController {
  readonly #imagesService: Pick<ImagesService, "createUploadUrl">;

  constructor(imagesService: Pick<ImagesService, "createUploadUrl">) {
    this.#imagesService = imagesService;
  }

  async handle(event: APIGatewayProxyEventV2): Promise<HttpResponse> {
    const body = parseJsonBody(event);

    if (!body.success) {
      return badRequest("Invalid JSON body");
    }

    const request = postImageRequestSchema.safeParse(body.data);

    if (!request.success) {
      return badRequest("Invalid request body");
    }

    try {
      const { imageId, uploadUrl } = await this.#imagesService.createUploadUrl({
        contentType: request.data.contentType,
        filename: request.data.filename,
      });

      return ok({ imageId, uploadUrl });
    } catch (error: unknown) {
      logger.error(UPLOAD_URL_FAILED_EVENT, {
        error: error instanceof Error ? error : String(error),
      });

      return internalServerError();
    }
  }
}
