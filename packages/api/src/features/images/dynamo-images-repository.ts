import type { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { GetCommand, PutCommand } from "@aws-sdk/lib-dynamodb";

import { imageSchema } from "./image.model.js";
import type { Image } from "./image.model.js";
import type { ImagesRepository } from "./images-repository.port.js";

export class DynamoImagesRepository implements ImagesRepository {
  readonly #client: DynamoDBDocumentClient;
  readonly #tableName: string;

  constructor(dynamoDbClient: DynamoDBDocumentClient, tableName: string) {
    this.#client = dynamoDbClient;
    this.#tableName = tableName;
  }

  async create(image: Image): Promise<void> {
    const command = new PutCommand({
      ConditionExpression: "attribute_not_exists(imageId)",
      Item: image,
      TableName: this.#tableName,
    });

    await this.#client.send(command);
  }

  async findById(imageId: string): Promise<Image | undefined> {
    const command = new GetCommand({
      // Strongly consistent so an image is readable right after it is created.
      ConsistentRead: true,
      Key: { imageId },
      TableName: this.#tableName,
    });

    const { Item } = await this.#client.send(command);

    if (Item === undefined) {
      return undefined;
    }

    return imageSchema.parse(Item);
  }
}
