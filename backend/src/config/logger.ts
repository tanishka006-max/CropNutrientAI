import pino from "pino";
import { getEnv } from "./app-config";

export const logger = pino({
  level: getEnv().NODE_ENV === "production" ? "info" : "debug",
  transport:
    getEnv().NODE_ENV === "development"
      ? { target: "pino-pretty", options: { colorize: true } }
      : undefined,
});
