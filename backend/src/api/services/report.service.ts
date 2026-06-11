import PDFDocument from "pdfkit";
import { prisma } from "../../config/database";
import { s3Service } from "../../integrations/s3.service";
import { NotFoundError } from "../../utils/errors";
import { toAnalysisResult } from "./analysis.mapper";

export class ReportService {
  async generatePdf(analysisId: string, userId: string): Promise<string> {
    const analysis = await prisma.analysis.findUnique({
      where: { id: analysisId },
      include: {
        uploadedImage: true,
        prediction: { include: { recommendations: true } },
        gradCam: true,
        reviews: { include: { reviewer: true } },
      },
    });
    if (!analysis) throw new NotFoundError("Analysis not found");

    const dto = toAnalysisResult(analysis);
    const pdfBuffer = await this.buildPdf(dto);
    const key = s3Service.buildKey("reports", "pdf");
    const pdfUrl = await s3Service.uploadBuffer(key, pdfBuffer, "application/pdf");

    await prisma.report.upsert({
      where: { analysisId },
      create: {
        analysisId,
        userId,
        status: "ready",
        pdfUrl,
        s3Key: key,
      },
      update: {
        status: "ready",
        pdfUrl,
        s3Key: key,
      },
    });

    return pdfUrl;
  }

  async getReportUrl(analysisId: string): Promise<string | null> {
    const report = await prisma.report.findUnique({ where: { analysisId } });
    return report?.pdfUrl ?? null;
  }

  private buildPdf(dto: ReturnType<typeof toAnalysisResult>): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50 });
      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      doc.fontSize(20).text("CropNutrient AI — Diagnostic Report", { align: "center" });
      doc.moveDown();
      doc.fontSize(12);
      doc.text(`Analysis ID: ${dto.id}`);
      doc.text(`Crop: ${dto.cropType}`);
      doc.text(`Deficiency: ${dto.primaryPrediction}`);
      doc.text(`Confidence: ${(dto.confidence * 100).toFixed(1)}%`);
      doc.text(`Severity: ${dto.severity}`);
      doc.text(`Model: ${dto.modelVersion}`);
      doc.moveDown();
      doc.text("Symptoms:");
      dto.symptoms.forEach((s) => doc.text(`  • ${s}`));
      doc.moveDown();
      doc.text("Recommendations:");
      dto.recommendations.forEach((r) => {
        doc.text(`  • ${r.name} — ${r.dosage} (${r.applicationMethod})`);
      });
      if (dto.agronomistReview) {
        doc.moveDown();
        doc.text(`Agronomist Review: ${dto.agronomistReview.reviewerName}`);
        doc.text(`Rating: ${dto.agronomistReview.rating}/5`);
      }
      doc.end();
    });
  }
}

export const reportService = new ReportService();
