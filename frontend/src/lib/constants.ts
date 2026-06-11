export const APP_NAME = "CropNutrient AI";
export const APP_TAGLINE = "AI-Powered Crop Nutrient Deficiency Detection";
export const API_VERSION = "v1";
export const CONFIDENCE_THRESHOLD = 0.70;
export const MAX_FILE_SIZE_MB = 10;
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png"];
export const MIN_RESOLUTION = { width: 224, height: 224 };
export const MODEL_VERSION = "ResNet50-v2.1.0";

export const CROPS = [
  { value: "rice",  label: "Rice (धान)",   hindiLabel: "धान",   icon: "🌾" },
  { value: "wheat", label: "Wheat (गेहूँ)", hindiLabel: "गेहूँ", icon: "🌿" },
  { value: "maize", label: "Maize (मक्का)", hindiLabel: "मक्का", icon: "🌽" },
  { value: "other", label: "Other Crop",    hindiLabel: "अन्य",  icon: "🌱" },
] as const;

export const DEFICIENCIES = [
  { value: "nitrogen",   label: "Nitrogen (N)",   symbol: "N",  color: "#3B82F6" },
  { value: "phosphorus", label: "Phosphorus (P)", symbol: "P",  color: "#A855F7" },
  { value: "potassium",  label: "Potassium (K)",  symbol: "K",  color: "#F59E0B" },
  { value: "iron",       label: "Iron (Fe)",       symbol: "Fe", color: "#EF4444" },
  { value: "zinc",       label: "Zinc (Zn)",       symbol: "Zn", color: "#06B6D4" },
  { value: "healthy",    label: "Healthy",          symbol: "✓", color: "#22C55E" },
] as const;

export const LANGUAGES = [
  { code: "en", label: "English", nativeLabel: "English" },
  { code: "hi", label: "Hindi",   nativeLabel: "हिन्दी" },
  { code: "mr", label: "Marathi", nativeLabel: "मराठी" },
  { code: "ta", label: "Tamil",   nativeLabel: "தமிழ்" },
  { code: "te", label: "Telugu",  nativeLabel: "తెలుగు" },
] as const;

export const SEVERITY_LABELS = {
  mild:     { label: "Mild",     color: "#22C55E", bg: "#F0FDF4" },
  moderate: { label: "Moderate", color: "#F59E0B", bg: "#FFFBEB" },
  severe:   { label: "Severe",   color: "#EF4444", bg: "#FEF2F2" },
};

export const AI_DISCLAIMER =
  "This recommendation is AI-assisted and should be validated by a certified agronomist before large-scale field application.";

export const INDIAN_STATES = [
  "Andhra Pradesh","Assam","Bihar","Chhattisgarh","Gujarat",
  "Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala",
  "Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram",
  "Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu",
  "Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal",
] as const;