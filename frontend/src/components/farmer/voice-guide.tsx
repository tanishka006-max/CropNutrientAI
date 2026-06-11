"use client";

import { useState } from "react";
import { Mic, MicOff, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface VoiceGuideProps {
  text: string;
  language?: string;
}

export function VoiceGuide({ text, language = "en-IN" }: VoiceGuideProps) {
  const [speaking, setSpeaking] = useState(false);

  const speak = () => {
    if (!("speechSynthesis" in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    utterance.rate = 0.85;
    utterance.onend = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={speak}
      className="flex items-center gap-1.5 rounded-full"
    >
      {speaking ? (
        <>
          <Volume2 className="h-3.5 w-3.5 text-primary-600 animate-pulse" />
          <span className="text-xs">Stop</span>
        </>
      ) : (
        <>
          <Mic className="h-3.5 w-3.5" />
          <span className="text-xs">Listen</span>
        </>
      )}
    </Button>
  );
}
