import { Queue } from "bullmq";
import { getEnv } from "../config/app-config";
import { QUEUE_NAMES } from "./queue.types";
import type {
  AnalysisJobPayload,
  ReportJobPayload,
  NotificationJobPayload,
} from "./queue.types";

const redisUrl = getEnv().REDIS_URL;

// Parse Redis URL for BullMQ connection
const connection = redisUrl.startsWith("rediss://")
  ? {
      url: redisUrl,
      tls: { rejectUnauthorized: false },
    }
  : { url: redisUrl };

export const analysisQueue = new Queue<AnalysisJobPayload>(QUEUE_NAMES.analysis, {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: "exponential", delay: 5000 },
    removeOnComplete: 100,
    removeOnFail: 200,
  },
});

export const reportQueue = new Queue<ReportJobPayload>(QUEUE_NAMES.report, {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: "exponential", delay: 5000 },
  },
});

export const notificationQueue = new Queue<NotificationJobPayload>(
  QUEUE_NAMES.notification,
  {
    connection,
    defaultJobOptions: { attempts: 3, backoff: { type: "fixed", delay: 3000 } },
  },
);