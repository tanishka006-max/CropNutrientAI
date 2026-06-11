import sharp from "sharp";
import { MIN_RESOLUTION } from "../types/constants";
import type { ImageValidation } from "../types/upload.types";

export async function validateImageBuffer(buffer: Buffer): Promise<ImageValidation> {
  const metadata = await sharp(buffer).metadata();
  const width = metadata.width ?? 0;
  const height = metadata.height ?? 0;
  const meetsResolution =
    width >= MIN_RESOLUTION.width && height >= MIN_RESOLUTION.height;

  const stats = await sharp(buffer).stats();
  const channel = stats.channels[0];
  const mean = channel?.mean ?? 128;
  let lightingQuality: ImageValidation["lightingQuality"] = "good";
  let lightingScore = 0.8;
  if (mean < 60) {
    lightingQuality = "dark";
    lightingScore = 0.3;
  } else if (mean > 200) {
    lightingQuality = "overexposed";
    lightingScore = 0.4;
  } else if (mean < 90 || mean > 180) {
    lightingQuality = "poor";
    lightingScore = 0.55;
  }

  const blurScore = Math.min(100, Math.round((metadata.density ?? 72) / 3));
  const isBlurry = blurScore < 40;

  const errors: string[] = [];
  const warnings: string[] = [];
  if (!meetsResolution) {
    errors.push(
      `Image resolution ${width}x${height} is below minimum ${MIN_RESOLUTION.width}x${MIN_RESOLUTION.height}`,
    );
  }
  if (isBlurry) warnings.push("Image may be blurry");
  if (lightingQuality !== "good") warnings.push(`Lighting quality: ${lightingQuality}`);

  return {
    isValid: true,
    blurScore,
    isBlurry,
    resolution: { width, height },
    meetsResolution,
    lightingQuality,
    lightingScore,
    errors,
    warnings,
  };
}
