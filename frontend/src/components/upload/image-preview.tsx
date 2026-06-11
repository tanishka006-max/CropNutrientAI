"use client";

import { useState } from "react";
import { ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ImagePreviewProps {
  src: string;
  alt?: string;
  className?: string;
}

export function ImagePreview({ src, alt = "Crop leaf image", className }: ImagePreviewProps) {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);

  const zoomIn = () => setZoom((z) => Math.min(z + 0.25, 3));
  const zoomOut = () => setZoom((z) => Math.max(z - 0.25, 0.5));
  const reset = () => { setZoom(1); setRotation(0); };

  return (
    <div className={cn("relative overflow-hidden rounded-xl bg-gray-900", className)}>
      <div className="overflow-hidden h-full flex items-center justify-center">
        <img
          src={src}
          alt={alt}
          style={{ transform: `scale(${zoom}) rotate(${rotation}deg)`, transition: "transform 0.2s ease" }}
          className="max-w-full max-h-full object-contain cursor-zoom-in"
        />
      </div>
      {/* Controls */}
      <div className="absolute bottom-3 right-3 flex items-center gap-1">
        <Button variant="outline" size="icon-sm" onClick={zoomOut} className="h-7 w-7 bg-white/90 border-0 shadow">
          <ZoomOut className="h-3 w-3" />
        </Button>
        <span className="text-xs font-medium text-white bg-black/40 px-2 py-0.5 rounded">
          {Math.round(zoom * 100)}%
        </span>
        <Button variant="outline" size="icon-sm" onClick={zoomIn} className="h-7 w-7 bg-white/90 border-0 shadow">
          <ZoomIn className="h-3 w-3" />
        </Button>
        <Button variant="outline" size="icon-sm" onClick={reset} className="h-7 w-7 bg-white/90 border-0 shadow ml-1">
          <RotateCcw className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );
}
