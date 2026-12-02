import type {
  APIGatewayProxyEventV2,
  APIGatewayProxyStructuredResultV2,
} from "aws-lambda";

/** API Gateway result with the fields this API always sets made required. */
export type HttpResponse = APIGatewayProxyStructuredResultV2 & {
  body: string;
  statusCode: number;
};

type JsonBodyResult = { success: true; data: unknown } | { success: false };

const json = <Body extends object>(
  statusCode: number,
  body: Body
): HttpResponse => ({
  body: JSON.stringify(body),
  statusCode,
});

export const ok = <Body extends object>(body: Body) => json(200, body);

export const badRequest = (message: string) => json(400, { message });

export const notFound = (message: string) => json(404, { message });

export const internalServerError = () =>
  json(500, { message: "Internal Server Error" });

/** Parses the request body as JSON; a missing body is treated as `{}`. */
export const parseJsonBody = (
  event: APIGatewayProxyEventV2
): JsonBodyResult => {
  try {
    return { data: JSON.parse(event.body ?? "{}"), success: true };
  } catch {
    return { success: false };
  }
};
