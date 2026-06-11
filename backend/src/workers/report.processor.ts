import { Worker, type Job } from "bullmq";
import { reportService } from "../api/services/report.service";
import { notificationQueue } from "../jobs/queues";
import { QUEUE_NAMES, type ReportJobPayload } from "../jobs/queue.types";
import { getEnv } from "../config/app-config";
import { logger } from "../config/logger";
import { prisma } from "../config/database";

export function createReportWorker(): Worker<ReportJobPayload> {
  return new Worker<ReportJobPayload>(
    QUEUE_NAMES.report,
    async (job: Job<ReportJobPayload>) => {
      const { analysisId, userId } = job.data;
      const pdfUrl = await reportService.generatePdf(analysisId, userId);
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (user) {
        await notificationQueue.add("notify", {
          userId,
          email: user.email,
          name: user.name,
          analysisId,
          deficiency: "report",
          type: "report_ready",
        });
      }
      logger.info({ analysisId, pdfUrl }, "Report generated");
    },
    {
      connection: { url: getEnv().REDIS_URL },
      concurrency: 2,
    },
  );
}
