export type CropType = "rice" | "wheat" | "maize" | "other";

export type DeficiencyType =
  | "nitrogen"
  | "phosphorus"
  | "potassium"
  | "iron"
  | "zinc"
  | "healthy";

export type SeverityLevel = "mild" | "moderate" | "severe";

export type AnalysisStatus = "pending" | "processing" | "completed" | "failed" | "reviewed" | "corrected";

export interface PredictionProbability {
  deficiency: DeficiencyType;
  probability: number;
  label: string;
}

export interface FertilizerRecommendation {
  name: string;
  type: string;
  dosage: number;
  applicationMethod: string;
  timing: string;
  warnings?: string[];
  exceedsLimit?: boolean;
}

export interface GradCamData {
  heatmapUrl: string;
  affectedRegions: string[];
  interpretationText: string;
  confidenceReasoning: string;
  featureImportance: { feature: string; score: number }[];
  explainabilityScore: number;
}

export interface AgronomistReview {
  reviewerId: string;
  reviewerName: string;
  isCorrect: boolean;
  correctedDeficiency?: DeficiencyType;
  rating: 1 | 2 | 3 | 4 | 5;
  feedback?: string;
  flagForRetraining: boolean;
  escalated: boolean;
  reviewedAt: string;
}

export interface AnalysisResult {
  id: string;
  cropType: CropType;
  imageUrl: string;
  gradCamData: GradCamData;
  primaryPrediction: DeficiencyType;
  confidence: number;
  probabilities: PredictionProbability[];
  severity: SeverityLevel;
  symptoms: string[];
  recommendations: FertilizerRecommendation[];
  status: AnalysisStatus;
  agronomistReview?: AgronomistReview;
  location?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  inferenceLatencyMs: number;
  modelVersion: string;
  lowConfidenceWarning: boolean;
}

export interface AnalysisState {
  currentAnalysis: AnalysisResult | null;
  analysisHistory: AnalysisResult[];
  isAnalyzing: boolean;
  error: string | null;
}
