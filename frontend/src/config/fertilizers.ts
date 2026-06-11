import type { DeficiencyType, CropType } from "@/types/analysis.types";

export interface FertilizerOption {
  id: string;
  name: string;
  chemicalName: string;
  npkRatio: string;
  targetDeficiency: DeficiencyType;
  cropTypes: CropType[];
  dosageRange: { min: number; max: number; unit: string };
  applicationMethod: string[];
  timing: string;
  safetyLimit: number;
  warnings: string[];
  organicAlternative?: string;
  costCategory: "low" | "medium" | "high";
}

export const fertilizerDatabase: FertilizerOption[] = [
  {
    id: "urea",
    name: "Urea",
    chemicalName: "CO(NH₂)₂",
    npkRatio: "46-0-0",
    targetDeficiency: "nitrogen",
    cropTypes: ["rice", "wheat", "maize"],
    dosageRange: { min: 65, max: 130, unit: "kg/ha" },
    applicationMethod: ["Basal application", "Top dressing", "Split application"],
    timing: "Split into 2–3 doses across the crop season",
    safetyLimit: 150,
    warnings: [
      "Do not apply urea near seeds (seed damage risk)",
      "Avoid application before heavy rain (nitrogen loss)",
      "Nitrification inhibitors recommended in flood-prone areas",
    ],
    organicAlternative: "Green manure, compost, farmyard manure",
    costCategory: "low",
  },
  {
    id: "dap",
    name: "Di-Ammonium Phosphate (DAP)",
    chemicalName: "(NH₄)₂HPO₄",
    npkRatio: "18-46-0",
    targetDeficiency: "phosphorus",
    cropTypes: ["rice", "wheat", "maize"],
    dosageRange: { min: 50, max: 100, unit: "kg/ha" },
    applicationMethod: ["Basal application", "Band placement", "Foliar spray (diluted)"],
    timing: "Apply at sowing/transplanting for best root uptake",
    safetyLimit: 120,
    warnings: [
      "Excess phosphorus may lock out Zinc and Iron",
      "Alkaline soils may reduce availability",
    ],
    organicAlternative: "Rock phosphate, bone meal, compost",
    costCategory: "medium",
  },
  {
    id: "mop",
    name: "Muriate of Potash (MOP)",
    chemicalName: "KCl",
    npkRatio: "0-0-60",
    targetDeficiency: "potassium",
    cropTypes: ["rice", "wheat", "maize"],
    dosageRange: { min: 30, max: 80, unit: "kg/ha" },
    applicationMethod: ["Basal application", "Top dressing", "Soil drench"],
    timing: "Half at planting, half at active tillering/jointing",
    safetyLimit: 100,
    warnings: [
      "High chloride levels can be harmful to chloride-sensitive crops",
      "Avoid excess use in saline soils",
    ],
    organicAlternative: "Wood ash, compost, greensand",
    costCategory: "low",
  },
  {
    id: "ferrous-sulfate",
    name: "Ferrous Sulphate",
    chemicalName: "FeSO₄·7H₂O",
    npkRatio: "0-0-0 + 19% Fe",
    targetDeficiency: "iron",
    cropTypes: ["rice", "wheat", "maize"],
    dosageRange: { min: 20, max: 50, unit: "kg/ha" },
    applicationMethod: ["Soil application", "Foliar spray (0.5–1% solution)", "Seed treatment"],
    timing: "Apply at early symptom appearance; repeat foliar spray every 10–15 days",
    safetyLimit: 75,
    warnings: [
      "Foliar spray should be done in morning or evening to prevent leaf burn",
      "Avoid mixing with phosphate fertilizers",
    ],
    organicAlternative: "Chelated iron (Fe-EDTA), FYM incorporation",
    costCategory: "medium",
  },
  {
    id: "zinc-sulfate",
    name: "Zinc Sulphate",
    chemicalName: "ZnSO₄·7H₂O",
    npkRatio: "0-0-0 + 21% Zn",
    targetDeficiency: "zinc",
    cropTypes: ["rice", "wheat", "maize"],
    dosageRange: { min: 20, max: 40, unit: "kg/ha" },
    applicationMethod: ["Soil application", "Foliar spray (0.5% solution)", "Seed priming"],
    timing: "Basal application or within 2–3 weeks of transplanting",
    safetyLimit: 60,
    warnings: [
      "Excessive zinc application can be toxic to crops",
      "Do not apply with lime or alkaline fertilizers",
      "Soil test recommended before second application",
    ],
    organicAlternative: "Organic matter addition, biofertilizers (PSB)",
    costCategory: "medium",
  },
];

export function getFertilizersForDeficiency(
  deficiency: DeficiencyType,
  cropType: CropType
): FertilizerOption[] {
  return fertilizerDatabase.filter(
    (f) => f.targetDeficiency === deficiency && f.cropTypes.includes(cropType)
  );
}
