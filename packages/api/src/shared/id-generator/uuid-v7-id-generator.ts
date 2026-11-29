import { randomUUIDv7 } from "node:crypto";

import type { IdGenerator } from "./id-generator.port.js";

/** UUIDv7 IDs are time-ordered, so they sort by creation time. */
export const uuidV7IdGenerator: IdGenerator = {
  generate: () => randomUUIDv7(),
};
