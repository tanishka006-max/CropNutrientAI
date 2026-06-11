import { prisma } from "../../config/database";
import { aiService } from "../../integrations/ai.service";
import type { DashboardStats, ModelMetrics, SystemHealth } from "../../types/api.types";

export class AnalyticsService {
  async getDashboardStats(query: {
    from?: string;
    to?: string;
  }): Promise<DashboardStats> {
    const dateFilter =
      query.from || query.to
        ? {
            createdAt: {
              ...(query.from ? { gte: new Date(query.from) } : {}),
              ...(query.to ? { lte: new Date(query.to) } : {}),
            },
          }
        : {};

    const [
      totalDiagnoses,
      activeUsers,
      pendingReviews,
      predictions,
      cropGroups,
      weeklyRaw,
    ] = await Promise.all([
      prisma.analysis.count({ where: dateFilter }),
      prisma.user.count(),
      prisma.analysis.count({
        where: { ...dateFilter, status: "completed" },
      }),
      prisma.prediction.findMany({
        where: dateFilter.createdAt
          ? { analysis: { createdAt: dateFilter.createdAt } }
          : {},
        select: { primaryDeficiency: true },
      }),
      prisma.analysis.groupBy({
        by: ["cropType"],
        where: dateFilter,
        _count: true,
      }),
      prisma.$queryRaw<{ date: Date; count: bigint }[]>`
        SELECT DATE(created_at) as date, COUNT(*)::bigint as count
        FROM analyses
        WHERE created_at >= NOW() - INTERVAL '7 days'
        GROUP BY DATE(created_at)
        ORDER BY date ASC
      `,
    ]);

    const deficiencyDistribution: Record<string, number> = {};
    predictions.forEach((p: { primaryDeficiency: string }) => {
      deficiencyDistribution[p.primaryDeficiency] =
        (deficiencyDistribution[p.primaryDeficiency] ?? 0) + 1;
    });

    const cropWiseDistribution: Record<string, number> = {};
    cropGroups.forEach((g: { cropType: string; _count: number }) => {
      cropWiseDistribution[g.cropType] = g._count;
    });

    const modelVersion = await prisma.modelVersion.findFirst({
      where: { isActive: true },
      orderBy: { deployedAt: "desc" },
    });

    return {
      totalDiagnoses,
      totalDiagnosesChange: 0,
      modelAccuracy: modelVersion?.overallAccuracy ?? 0,
      activeUsers,
      activeUsersChange: 0,
      pendingReviews,
      deficiencyDistribution,
      cropWiseDistribution,
      weeklyTrend: weeklyRaw.map((r: { date: Date; count: bigint }) => ({
        date: r.date.toISOString().split("T")[0] ?? "",
        count: Number(r.count),
      })),
      regionalData: [],
    };
  }

  async getModelMetrics(): Promise<ModelMetrics> {
    try {
      const raw = await aiService.getModelMetrics();
      return {
        overallAccuracy: Number(raw.overallAccuracy ?? raw.accuracy ?? 0),
        perCropAccuracy: {
          rice: Number((raw.perCropAccuracy as Record<string, number>)?.rice ?? 0),
          wheat: Number((raw.perCropAccuracy as Record<string, number>)?.wheat ?? 0),
          maize: Number((raw.perCropAccuracy as Record<string, number>)?.maize ?? 0),
        },
        perDeficiencyAccuracy: (raw.perDeficiencyAccuracy as Record<string, number>) ?? {},
        totalPredictions: await prisma.prediction.count(),
        avgInferenceLatencyMs: Number(raw.avgInferenceLatencyMs ?? 0),
        lastUpdated: new Date().toISOString(),
      };
    } catch {
      const active = await prisma.modelVersion.findFirst({ where: { isActive: true } });
      return {
        overallAccuracy: active?.overallAccuracy ?? 0,
        perCropAccuracy: { rice: 0, wheat: 0, maize: 0 },
        perDeficiencyAccuracy: {},
        totalPredictions: await prisma.prediction.count(),
        avgInferenceLatencyMs: 0,
        lastUpdated: new Date().toISOString(),
      };
    }
  }

  async getSystemHealth(): Promise<SystemHealth> {
    let modelStatus: SystemHealth["modelStatus"] = "healthy";
    try {
      const health = await aiService.healthCheck();
      modelStatus = health.status === "ok" ? "healthy" : "degraded";
    } catch {
      modelStatus = "down";
    }

    let dbStatus: SystemHealth["dbStatus"] = "healthy";
    try {
      await prisma.$queryRaw`SELECT 1`;
    } catch {
      dbStatus = "down";
    }

    return {
      apiStatus: "healthy",
      modelStatus,
      dbStatus,
      storageStatus: "healthy",
      concurrentUsers: 0,
      requestsPerMinute: 0,
      errorRate: 0,
    };
  }
}

export const analyticsService = new AnalyticsService();
