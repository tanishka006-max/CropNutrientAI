"""
CropNutrientAI – Domain Constants
All domain-level enumerations, class maps, and agronomic lookup tables.
"""

from enum import Enum


# ── Deficiency classes (FR-003) ────────────────────────────────────────────────
class DeficiencyClass(str, Enum):
    NITROGEN = "Nitrogen Deficient"
    PHOSPHORUS = "Phosphorus Deficient"
    POTASSIUM = "Potassium Deficient"
    IRON = "Iron Deficient"
    ZINC = "Zinc Deficient"
    HEALTHY = "Healthy"


# Ordered to match the model's output softmax vector (index → class)
CLASS_INDEX_MAP: dict[int, DeficiencyClass] = {
    0: DeficiencyClass.NITROGEN,
    1: DeficiencyClass.PHOSPHORUS,
    2: DeficiencyClass.POTASSIUM,
    3: DeficiencyClass.IRON,
    4: DeficiencyClass.ZINC,
    5: DeficiencyClass.HEALTHY,
}

CLASS_LABEL_MAP: dict[DeficiencyClass, int] = {v: k for k, v in CLASS_INDEX_MAP.items()}


# ── Supported crops (FR-007) ───────────────────────────────────────────────────
class CropType(str, Enum):
    RICE = "rice"
    WHEAT = "wheat"
    MAIZE = "maize"


# ── Severity thresholds (FR-006) ──────────────────────────────────────────────
class SeverityLevel(str, Enum):
    MILD = "Mild"
    MODERATE = "Moderate"
    SEVERE = "Severe"


SEVERITY_THRESHOLDS: dict[SeverityLevel, tuple[float, float]] = {
    SeverityLevel.MILD: (0.50, 0.70),
    SeverityLevel.MODERATE: (0.70, 0.90),
    SeverityLevel.SEVERE: (0.90, 1.01),
}


def get_severity(confidence: float) -> SeverityLevel:
    """Map a model confidence score to a clinical severity label."""
    for level, (lo, hi) in SEVERITY_THRESHOLDS.items():
        if lo <= confidence < hi:
            return level
    return SeverityLevel.MILD   # fallback for very low-confidence predictions


# ── Agronomic knowledge base (FR-006) ─────────────────────────────────────────
# Keys are DeficiencyClass values.  Each entry provides the plain-language
# diagnostic information and ICAR-aligned remediation recommendations.
AGRONOMIC_KNOWLEDGE: dict[str, dict] = {
    DeficiencyClass.NITROGEN: {
        "description": (
            "Nitrogen (N) is the primary macronutrient responsible for vegetative "
            "growth, chlorophyll synthesis, and protein formation.  Deficiency is "
            "widespread in Indian soils following intensive cropping and is "
            "exacerbated by leaching in coarse-textured alluvial soils."
        ),
        "symptoms": (
            "Uniform yellowing (chlorosis) of older leaves progressing from the "
            "leaf tip; plants appear pale green overall; stunted growth; narrow, "
            "erect leaves in cereals."
        ),
        "recommendations": [
            "Apply urea (46-0-0) at 60–120 kg N/ha depending on crop and growth stage.",
            "Split application: 50 % basal + 25 % at tillering + 25 % at panicle initiation.",
            "Consider ammonium sulphate where sulphur deficiency co-occurs.",
            "Soil test before next season to calibrate dose to actual N status.",
        ],
    },
    DeficiencyClass.PHOSPHORUS: {
        "description": (
            "Phosphorus (P) is critical for root development, energy transfer (ATP), "
            "and early crop establishment.  Fixation in acidic red soils and "
            "calcareous soils limits P availability across large tracts of India."
        ),
        "symptoms": (
            "Purple or reddish discolouration on the undersides of leaves and stems "
            "(anthocyanin accumulation); delayed maturity; poor root development; "
            "dark-green older leaves turning dull."
        ),
        "recommendations": [
            "Apply DAP (18-46-0) at 40–60 kg P₂O₅/ha as basal dose.",
            "Incorporate superphosphate into soil before sowing for better contact.",
            "Use phosphate-solubilising biofertilisers (e.g., Pseudomonas striata) to improve availability.",
            "Maintain soil pH between 6.0–7.0 to optimise P availability.",
        ],
    },
    DeficiencyClass.POTASSIUM: {
        "description": (
            "Potassium (K) regulates stomatal opening, water-use efficiency, and "
            "disease resistance.  Deficiency is increasingly reported in high-yielding "
            "variety cultivation where K removal exceeds replenishment."
        ),
        "symptoms": (
            "Marginal leaf scorch (necrosis of leaf edges) starting on older leaves; "
            "inter-veinal browning; lodging susceptibility in cereals; poor grain filling."
        ),
        "recommendations": [
            "Apply MOP (Muriate of Potash, 0-0-60) at 40–80 kg K₂O/ha.",
            "Incorporate basal before sowing; top-dress a fraction at active tillering.",
            "Avoid over-irrigation which leaches potassium in sandy soils.",
            "Potassium silicate spray (0.5 %) can provide immediate relief on standing crop.",
        ],
    },
    DeficiencyClass.IRON: {
        "description": (
            "Iron (Fe) is essential for chlorophyll biosynthesis and electron transport. "
            "Fe deficiency (lime-induced chlorosis) is the most prevalent micronutrient "
            "disorder in calcareous and alkaline soils of north-west India."
        ),
        "symptoms": (
            "Interveinal chlorosis on young leaves (veins remain green); in severe "
            "cases entire young leaves turn yellow or white; stunted growth of apical "
            "meristem."
        ),
        "recommendations": [
            "Foliar spray of ferrous sulphate (FeSO₄) at 0.5 % (5 g/L water) 2–3 times at 10-day intervals.",
            "Soil application of FeSO₄ at 25 kg/ha mixed with organic matter to improve persistence.",
            "Use Fe-EDTA chelate for high-pH soils where inorganic iron is rapidly immobilised.",
            "Lower soil pH through acidifying fertilisers (ammonium sulphate) for long-term correction.",
        ],
    },
    DeficiencyClass.ZINC: {
        "description": (
            "Zinc (Zn) is involved in enzyme activation, auxin synthesis, and "
            "carbohydrate metabolism.  India has the largest area of Zn-deficient "
            "soils globally — an estimated 50 % of surveyed agricultural soils show "
            "sub-critical Zn levels."
        ),
        "symptoms": (
            "Brown rusty spots or streaks on young leaves (khaira disease in rice); "
            "shortened internodes (rosetting); white to light-yellow streaks along "
            "mid-rib in maize; delayed tillering."
        ),
        "recommendations": [
            "Soil application of zinc sulphate (ZnSO₄·7H₂O) at 25 kg/ha every 2–3 seasons.",
            "Foliar spray of 0.5 % ZnSO₄ + 0.25 % lime solution 2–3 times at weekly intervals.",
            "Seed treatment with 0.2 % ZnSO₄ solution before sowing.",
            "Use zinc-coated urea (ZCU) to address N and Zn deficiencies simultaneously.",
        ],
    },
    DeficiencyClass.HEALTHY: {
        "description": (
            "The crop leaf appears healthy with no detectable signs of nutrient "
            "deficiency.  Continue current fertilisation programme and monitor "
            "regularly for emerging stress symptoms."
        ),
        "symptoms": "No deficiency symptoms detected.",
        "recommendations": [
            "Maintain regular soil health monitoring at least once per season.",
            "Continue balanced NPK fertilisation following soil-test-based recommendations.",
            "Monitor for pest and disease outbreaks which can mimic nutrient deficiency.",
        ],
    },
}