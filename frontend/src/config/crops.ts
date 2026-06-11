import type { CropType } from "@/types/analysis.types";

export interface CropConfig {
  value: CropType;
  label: string;
  hindiLabel: string;
  icon: string;
  description: string;
  seasons: string[];
}

export const cropConfigs: CropConfig[] = [
  {
    value: "rice",
    label: "Rice",
    hindiLabel: "धान",
    icon: "🌾",
    description: "Oryza sativa – major kharif crop",
    seasons: ["Kharif (Jun–Nov)"],
  },
  {
    value: "wheat",
    label: "Wheat",
    hindiLabel: "गेहूँ",
    icon: "🌿",
    description: "Triticum aestivum – major rabi crop",
    seasons: ["Rabi (Nov–Apr)"],
  },
  {
    value: "maize",
    label: "Maize",
    hindiLabel: "मक्का",
    icon: "🌽",
    description: "Zea mays – kharif and rabi crop",
    seasons: ["Kharif", "Rabi"],
  },
  {
    value: "other",
    label: "Other Crop",
    hindiLabel: "अन्य फसल",
    icon: "🌱",
    description: "Any other plant or crop leaf",
    seasons: ["All seasons"],
  },
];

export interface DeficiencyInfo {
  type: string;
  label: string;
  symbol: string;
  color: string;
  bgColor: string;
  description: string;
  symptoms: string[];
  causes: string[];
  affectedRegions: string[];
}

export const deficiencyInfo: DeficiencyInfo[] = [
  {
    type: "nitrogen",
    label: "Nitrogen Deficiency",
    symbol: "N",
    color: "#3B82F6",
    bgColor: "#EFF6FF",
    description: "Nitrogen is essential for chlorophyll production and overall plant growth.",
    symptoms: [
      "Yellowing of older leaves (chlorosis), starting from leaf tips",
      "Pale green to yellow coloration spreading from lower leaves upward",
      "Stunted plant growth and reduced tillering",
      "Thin, spindly stems",
    ],
    causes: [
      "Insufficient nitrogen fertilization",
      "Waterlogged soils reducing nitrogen availability",
      "High soil pH limiting uptake",
      "Leaching due to heavy rainfall",
    ],
    affectedRegions: ["older leaves", "leaf tips", "lower canopy"],
  },
  {
    type: "phosphorus",
    label: "Phosphorus Deficiency",
    symbol: "P",
    color: "#A855F7",
    bgColor: "#FAF5FF",
    description: "Phosphorus is critical for energy transfer and root development.",
    symptoms: [
      "Reddish-purple discoloration on older leaves",
      "Dark green or bluish-green appearance initially",
      "Delayed maturity and poor grain filling",
      "Purpling of leaf sheaths",
    ],
    causes: [
      "Acidic or alkaline soils fixing phosphorus",
      "Low soil temperature reducing availability",
      "Compacted soils restricting root growth",
      "Low soil organic matter",
    ],
    affectedRegions: ["older leaves", "leaf undersides", "stems"],
  },
  {
    type: "potassium",
    label: "Potassium Deficiency",
    symbol: "K",
    color: "#F59E0B",
    bgColor: "#FFFBEB",
    description: "Potassium regulates water use, disease resistance, and grain quality.",
    symptoms: [
      "Marginal leaf scorch (brown edges) on older leaves",
      "Interveinal chlorosis starting at leaf margins",
      "Weak stalks prone to lodging",
      "Poor drought tolerance",
    ],
    causes: [
      "Sandy or light-textured soils with low K",
      "Over-irrigation causing leaching",
      "High rainfall in humid regions",
      "Excessive nitrogen fertilization",
    ],
    affectedRegions: ["leaf margins", "older leaves", "stems"],
  },
  {
    type: "iron",
    label: "Iron Deficiency",
    symbol: "Fe",
    color: "#EF4444",
    bgColor: "#FEF2F2",
    description: "Iron is essential for chlorophyll synthesis and electron transport.",
    symptoms: [
      "Interveinal chlorosis on young leaves (veins remain green)",
      "Pale yellow or white new leaves",
      "Stunted growth of shoot tips",
      "In severe cases, complete leaf bleaching",
    ],
    causes: [
      "High soil pH (alkaline conditions)",
      "Waterlogged or compacted soils",
      "Excessive phosphorus or manganese",
      "Low soil temperature",
    ],
    affectedRegions: ["young leaves", "shoot apex", "interveinal tissue"],
  },
  {
    type: "zinc",
    label: "Zinc Deficiency",
    symbol: "Zn",
    color: "#06B6D4",
    bgColor: "#ECFEFF",
    description: "Zinc supports enzyme activity, protein synthesis, and auxin metabolism.",
    symptoms: [
      "Khaira disease in rice – white, rusty patches on leaves",
      "Interveinal chlorosis on young leaves",
      "Reduced leaf size and shortened internodes",
      "Delayed flowering and grain development",
    ],
    causes: [
      "Calcareous or alkaline soils",
      "Flooded/submerged conditions (rice paddy)",
      "High phosphorus levels interfering with Zn uptake",
      "Low soil organic matter",
    ],
    affectedRegions: ["young leaves", "growing tips", "leaf base"],
  },
  {
    type: "healthy",
    label: "Healthy Crop",
    symbol: "✓",
    color: "#22C55E",
    bgColor: "#F0FDF4",
    description: "No nutrient deficiency detected. Crop appears to be in good health.",
    symptoms: [],
    causes: [],
    affectedRegions: [],
  },
];