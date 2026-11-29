import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

const dynamoDbCoreClient = new DynamoDBClient({});

export const dynamoDbClient = DynamoDBDocumentClient.from(dynamoDbCoreClient);
