type LogValue = string | number | boolean | Error;

type LogFields = Readonly<Record<string, LogValue>>;

/** Structured logs: every entry carries an `eventName` so CloudWatch queries can filter on it. */
export const logger = {
  error: (eventName: string, fields: LogFields = {}) => {
    console.error({ eventName, ...fields });
  },
  info: (eventName: string, fields: LogFields = {}) => {
    console.info({ eventName, ...fields });
  },
};
