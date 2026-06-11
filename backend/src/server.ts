import "dotenv/config";
import { createApp } from "./app";
import { getEnv } from "./config/app-config";
import { logger } from "./config/logger";
import { prisma } from "./config/database";

async function main(): Promise<void> {
  const env = getEnv();
  const app = createApp();

  const server = app.listen(env.PORT, () => {
    logger.info(`API listening on port ${env.PORT} (${env.API_PREFIX})`);
  });

  const shutdown = async (signal: string): Promise<void> => {
    logger.info(`${signal} received — shutting down`);
    server.close();
    await prisma.$disconnect();
    process.exit(0);
  };

  process.on("SIGTERM", () => void shutdown("SIGTERM"));
  process.on("SIGINT", () => void shutdown("SIGINT"));
}

main().catch((err) => {
  logger.error(err, "Failed to start server");
  process.exit(1);
});
