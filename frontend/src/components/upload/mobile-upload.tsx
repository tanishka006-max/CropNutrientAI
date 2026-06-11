"use client";

import { useRef } from "react";
import { Camera, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CropType } from "@/types/analysis.types";

interface MobileUploadProps {
  onFileSelect: (file: File, cropType: CropType) => void;
  cropType: CropType;
}

export function MobileUpload({ onFileSelect, cropType }: MobileUploadProps) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  const handleCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileSelect(file, cropType);
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      {/* Camera Capture */}
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleCapture}
      />
      <Button
        variant="outline"
        size="lg"
        className="flex-col gap-2 h-24 border-dashed"
        onClick={() => cameraRef.current?.click()}
      >
        <Camera className="h-6 w-6 text-primary-600" />
        <span className="text-xs font-medium">Take Photo</span>
      </Button>

      {/* Gallery Upload */}
      <input
        ref={galleryRef}
        type="file"
        accept="image/jpeg,image/png"
        className="hidden"
        onChange={handleCapture}
      />
      <Button
        variant="outline"
        size="lg"
        className="flex-col gap-2 h-24 border-dashed"
        onClick={() => galleryRef.current?.click()}
      >
        <Upload className="h-6 w-6 text-teal-600" />
        <span className="text-xs font-medium">Gallery</span>
      </Button>
    </div>
  );
}
