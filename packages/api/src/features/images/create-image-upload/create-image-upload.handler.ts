// Lambda entry point and composition root: runs once per cold start and wires
// real dependencies. Keep logic out of here; it belongs in the controller and use case.
import type { APIGatewayProxyEventV2 } from "aws-lambda";
import { z } from "zod";

import { dynamoDbClient } from "../../../shared/aws/dynamodb.client.js";
import { s3Client } from "../../../shared/aws/s3.client.js";
import { loadConfig } from "../../../shared/config.js";
import { uuidV7IdGenerator } from "../../../shared/id-generator/uuid-v7-id-generator.js";
import { DynamoImagesRepository } from "../dynamo-images-repository.js";
import { S3UploadUrlSigner } from "../s3-upload-url-signer.js";
import { CreateImageUploadController } from "./create-image-upload.controller.js";
import { CreateImageUploadUseCase } from "./create-image-upload.use-case.js";

// 10 minutes
const UPLOAD_URL_EXPIRES_IN_SECONDS = 10 * 60;

const config = loadConfig(
  z.object({
    IMAGES_BUCKET_NAME: z.string().trim().nonempty(),
    IMAGES_TABLE_NAME: z.string().trim().nonempty(),
  })
);

const controller = new CreateImageUploadController(
  new CreateImageUploadUseCase(
    new S3UploadUrlSigner(
      s3Client,
      config.IMAGES_BUCKET_NAME,
      UPLOAD_URL_EXPIRES_IN_SECONDS
    ),
    new DynamoImagesRepository(dynamoDbClient, config.IMAGES_TABLE_NAME),
    uuidV7IdGenerator
  )
);

export const handler = (event: APIGatewayProxyEventV2) =>
  controller.handle(event);
