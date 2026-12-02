import type { APIGatewayProxyEventV2 } from "aws-lambda";

import {
  badRequest,
  internalServerError,
  ok,
  parseJsonBody,
} from "../../../shared/http.js";
import type { HttpResponse } from "../../../shared/http.js";
import { logger } from "../../../shared/logger.js";
import { createImageUploadRequestSchema } from "./create-image-upload.schema.js";
import type { CreateImageUploadUseCase } from "./create-image-upload.use-case.js";

const UPLOAD_URL_FAILED_EVENT = "image_upload_url_failed";

export class CreateImageUploadController {
  readonly #createImageUpload: Pick<CreateImageUploadUseCase, "execute">;

  constructor(createImageUpload: Pick<CreateImageUploadUseCase, "execute">) {
    this.#createImageUpload = createImageUpload;
  }

  async handle(event: APIGatewayProxyEventV2): Promise<HttpResponse> {
    const body = parseJsonBody(event);

    if (!body.success) {
      return badRequest("Invalid JSON body");
    }

    const request = createImageUploadRequestSchema.safeParse(body.data);

    if (!request.success) {
      return badRequest("Invalid request body");
    }

    try {
      const { imageId, uploadUrl } = await this.#createImageUpload.execute({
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
