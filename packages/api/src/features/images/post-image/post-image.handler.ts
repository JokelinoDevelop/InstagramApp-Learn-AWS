// Lambda entry point and composition root: runs once per cold start and wires
// real dependencies. Keep logic out of here; it belongs in the controller and service.
import type { APIGatewayProxyEventV2 } from "aws-lambda";
import { z } from "zod";

import { s3Client } from "../../../shared/aws/s3.client.js";
import { loadConfig } from "../../../shared/config.js";
import { uuidV7IdGenerator } from "../../../shared/id-generator/uuid-v7-id-generator.js";
import { ImagesService } from "../images.service.js";
import { S3UploadUrlSigner } from "../s3-upload-url-signer.js";
import { PostImageController } from "./post-image.controller.js";

const UPLOAD_URL_EXPIRES_IN_SECONDS = 10 * 60;

const config = loadConfig(
  z.object({
    IMAGES_BUCKET_NAME: z.string().trim().nonempty(),
  })
);

const controller = new PostImageController(
  new ImagesService(
    new S3UploadUrlSigner(
      s3Client,
      config.IMAGES_BUCKET_NAME,
      UPLOAD_URL_EXPIRES_IN_SECONDS
    ),
    uuidV7IdGenerator
  )
);

export const handler = (event: APIGatewayProxyEventV2) =>
  controller.handle(event);
