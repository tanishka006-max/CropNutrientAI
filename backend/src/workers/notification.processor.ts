import { Worker, type Job } from "bullmq";
import { emailService } from "../integrations/email.service";
import { QUEUE_NAMES, type NotificationJobPayload } from "../jobs/queue.types";
import { getEnv } from "../config/app-config";
import { logger } from "../config/logger";

export function createNotificationWorker(): Worker<NotificationJobPayload> {
  return new Worker<NotificationJobPayload>(
    QUEUE_NAMES.notification,
    async (job: Job<NotificationJobPayload>) => {
      const { email, name, analysisId, deficiency, type } = job.data;

      if (type === "analysis_complete") {
        await emailService.sendAnalysisComplete(email, name, analysisId, deficiency);
      } else if (type === "report_ready") {
        await emailService.sendMail(
          email,
          "CropNutrient AI — Report Ready",
          `<p>Hello ${name}, your PDF report for analysis ${analysisId} is ready.</p>`,
        );
      }

      logger.info({ analysisId, type }, "Notification sent");
    },
    {
      connection: { url: getEnv().REDIS_URL },
      concurrency: 10,
    },
  );
}
