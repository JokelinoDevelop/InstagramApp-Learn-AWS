import type { APIGatewayProxyEventV2 } from "aws-lambda";

import { ok } from "../../shared/http.js";
import { logger } from "../../shared/logger.js";

const HEALTH_CHECK_STARTED_EVENT = "health_check_started";
const HEALTH_CHECK_COMPLETED_EVENT = "health_check_completed";

export const handler = (event: APIGatewayProxyEventV2) => {
  const { method, path } = event.requestContext.http;

  logger.info(HEALTH_CHECK_STARTED_EVENT, { method, path });

  const response = ok({ status: "ok" });

  logger.info(HEALTH_CHECK_COMPLETED_EVENT, {
    method,
    path,
    statusCode: response.statusCode,
  });

  return response;
};
