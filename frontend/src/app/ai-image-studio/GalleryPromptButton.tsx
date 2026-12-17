"use client";

import { Sparkles } from "lucide-react";

interface GalleryPromptButtonProps {
  prompt: string;
}

export function GalleryPromptButton({ prompt }: GalleryPromptButtonProps) {
  const handleClick = () => {
    window.dispatchEvent(
      new CustomEvent("fanique-use-prompt", {
        detail: { prompt },
      })
    );
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-600/10 hover:bg-violet-600/20 text-violet-600 border border-violet-500/30 text-xs font-bold transition-all hover:scale-105 active:scale-95"
    >
      <Sparkles className="w-3.5 h-3.5" />
      <span>Use This Prompt</span>
    </button>
  );
}
