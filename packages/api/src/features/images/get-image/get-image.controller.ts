import type { APIGatewayProxyEventV2 } from "aws-lambda";

import {
  badRequest,
  internalServerError,
  notFound,
  ok,
} from "../../../shared/http.js";
import type { HttpResponse } from "../../../shared/http.js";
import { logger } from "../../../shared/logger.js";
import { toGetImageResponse } from "./get-image.response.js";
import { getImageRequestSchema } from "./get-image.schema.js";
import type { GetImageUseCase } from "./get-image.use-case.js";

const IMAGE_FETCH_FAILED_EVENT = "image_fetch_failed";

export class GetImageController {
  readonly #getImage: Pick<GetImageUseCase, "execute">;

  constructor(getImage: Pick<GetImageUseCase, "execute">) {
    this.#getImage = getImage;
  }

  async handle(event: APIGatewayProxyEventV2): Promise<HttpResponse> {
    const request = getImageRequestSchema.safeParse(event.pathParameters ?? {});

    if (!request.success) {
      return badRequest("Invalid image id");
    }

    const { imageId } = request.data;

    try {
      const image = await this.#getImage.execute(imageId);

      if (image === undefined) {
        return notFound("Image not found");
      }

      return ok(toGetImageResponse(image));
    } catch (error: unknown) {
      logger.error(IMAGE_FETCH_FAILED_EVENT, {
        error: error instanceof Error ? error : String(error),
        imageId,
      });

      return internalServerError();
    }
  }
}
