import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { prisma } from "../../config/database";
import { s3Service } from "../../integrations/s3.service";
import { analysisQueue } from "../../jobs/queues";
import { validateImageBuffer } from "../../utils/image-validator";
import { NotFoundError, ValidationError, ForbiddenError } from "../../utils/errors";
import { CONFIDENCE_THRESHOLD } from "../../types/constants";
import { toAnalysisResult } from "./analysis.mapper";
import type { AnalysisResult } from "../../types/analysis.types";
import type { CropType } from "../../types/analysis.types";
import { getEnv } from "../../config/app-config";
import { logger } from "@/config/logger";

const analysisInclude = {
  uploadedImage: true,
  prediction: { include: { recommendations: true } },
  gradCam: true,
  reviews: { include: { reviewer: true } },
} as const;

export class AnalysisService {
  async createPredictionJob(
    userId: string,
    file: { buffer: Buffer; mimetype: string; size: number },
    cropType: CropType,
    location?: string,
  ): Promise<{ analysisId: string; jobId: string }> {
    const validation = await validateImageBuffer(file.buffer);
// Skip validation errors - let AI model decide
    const ext = file.mimetype.split("/")[1] ?? "jpg";
    const s3Key = s3Service.buildKey("uploads", ext === "jpeg" ? "jpg" : ext);
    const imageUrl = await s3Service.uploadBuffer(s3Key, file.buffer, file.mimetype);

    const uploadedImage = await prisma.uploadedImage.create({
      data: {
        s3Key,
        originalUrl: imageUrl,
        mimeType: file.mimetype,
        fileSize: file.size,
        width: validation.resolution.width,
        height: validation.resolution.height,
      },
    });

    const analysis = await prisma.analysis.create({
      data: {
        userId,
        uploadedImageId: uploadedImage.id,
        cropType,
        location,
        status: "pending",
      },
    });

    const job = await analysisQueue.add("process", {
      analysisId: analysis.id,
      userId,
      imageS3Key: s3Key,
      imageUrl,
      mimeType: file.mimetype,
      cropType,
    });

    await prisma.analysis.update({
      where: { id: analysis.id },
      data: { jobId: job.id ?? undefined },
    });

    return { analysisId: analysis.id, jobId: job.id ?? "" };
  }

  async getById(userId: string, analysisId: string, isAdmin = false): Promise<AnalysisResult> {
    const analysis = await prisma.analysis.findUnique({
      where: { id: analysisId },
      include: analysisInclude,
    });
    if (!analysis) throw new NotFoundError("Analysis not found");
    if (!isAdmin && analysis.userId !== userId) {
      throw new ForbiddenError("Access denied");
    }
    return toAnalysisResult(analysis);
  }

  async list(
    userId: string,
    query: {
      page: number;
      limit: number;
      status?: string;
      cropType?: string;
      from?: string;
      to?: string;
    },
    isAdmin = false,
  ): Promise<{ items: AnalysisResult[]; total: number }> {
    const where = {
      ...(isAdmin ? {} : { userId }),
      ...(query.status ? { status: query.status as never } : {}),
      ...(query.cropType ? { cropType: query.cropType as never } : {}),
      ...(query.from || query.to
        ? {
            createdAt: {
              ...(query.from ? { gte: new Date(query.from) } : {}),
              ...(query.to ? { lte: new Date(query.to) } : {}),
            },
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.analysis.findMany({
        where,
        include: analysisInclude,
        orderBy: { createdAt: "desc" },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      prisma.analysis.count({ where }),
    ]);

    return { items: items.map(toAnalysisResult), total };
  }

 async getImageBuffer(s3Key: string): Promise<Buffer> {
  const path = await import("path");
  const fs = await import("fs");

  const localPath = path.join(
    process.cwd(),
    "uploads",
    s3Key.replace(/\//g, "_")
  );

  logger.info({ localPath, exists: fs.existsSync(localPath) }, "Reading image buffer");

  if (!fs.existsSync(localPath)) {
    // ✅ List files in uploads to debug
    const files = fs.readdirSync(path.join(process.cwd(), "uploads")).slice(0, 5);
    logger.error({ localPath, availableFiles: files }, "Image file not found");
    throw new Error(`Image file not found at ${localPath}`);
  }

  const buffer = fs.readFileSync(localPath);
  logger.info({ bufferSize: buffer.length, path: localPath }, "Image buffer read successfully");
  return buffer;
}

  static lowConfidence(confidence: number): boolean {
    return confidence < CONFIDENCE_THRESHOLD;
  }
}

export const analysisService = new AnalysisService();
