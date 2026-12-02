// Lambda entry point and composition root: runs once per cold start and wires
// real dependencies. Keep logic out of here; it belongs in the controller and use case.
import type { APIGatewayProxyEventV2 } from "aws-lambda";
import { z } from "zod";

import { dynamoDbClient } from "../../../shared/aws/dynamodb.client.js";
import { loadConfig } from "../../../shared/config.js";
import { DynamoImagesRepository } from "../dynamo-images-repository.js";
import { GetImageController } from "./get-image.controller.js";
import { GetImageUseCase } from "./get-image.use-case.js";

const config = loadConfig(
  z.object({
    IMAGES_TABLE_NAME: z.string().trim().nonempty(),
  })
);

const controller = new GetImageController(
  new GetImageUseCase(
    new DynamoImagesRepository(dynamoDbClient, config.IMAGES_TABLE_NAME)
  )
);

export const handler = (event: APIGatewayProxyEventV2) =>
  controller.handle(event);
