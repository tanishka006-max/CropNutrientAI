import "dotenv/config";
import { getEnv } from "./config/app-config";
import { logger } from "./config/logger";
import { createAnalysisWorker } from "./workers/analysis.processor";
import { createReportWorker } from "./workers/report.processor";
import { createNotificationWorker } from "./workers/notification.processor";

async function main(): Promise<void> {
  getEnv();

  const analysisWorker = createAnalysisWorker();
  const reportWorker = createReportWorker();
  const notificationWorker = createNotificationWorker();

  logger.info("BullMQ workers started (analysis, report, notification)");

  const shutdown = async (): Promise<void> => {
    await Promise.all([
      analysisWorker.close(),
      reportWorker.close(),
      notificationWorker.close(),
    ]);
    process.exit(0);
  };

  process.on("SIGTERM", () => void shutdown());
  process.on("SIGINT", () => void shutdown());
}

main().catch((err) => {
  logger.error(err, "Worker failed to start");
  process.exit(1);
});
