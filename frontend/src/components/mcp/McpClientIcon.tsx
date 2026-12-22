import { Terminal, Plug, Sparkles, Repeat2, MessageSquareCode } from "lucide-react";
import type { McpClientId } from "@/lib/mcp-clients";

export function McpClientIcon({
  id,
  className = "w-4 h-4",
}: {
  id: McpClientId;
  className?: string;
}) {
  switch (id) {
    case "claude":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2.2c.55 0 1 .45 1 1v4.4l3.1-3.1a1 1 0 1 1 1.42 1.4l-3.11 3.12h4.4a1 1 0 1 1 0 2h-4.4l3.11 3.1a1 1 0 1 1-1.42 1.42L13 12.42v4.4a1 1 0 1 1-2 0v-4.4l-3.1 3.12a1 1 0 1 1-1.42-1.42l3.11-3.1H5.2a1 1 0 1 1 0-2h4.39L6.48 5.9A1 1 0 0 1 7.9 4.5L11 7.6V3.2c0-.55.45-1 1-1Z" />
        </svg>
      );
    case "chatgpt":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={className} aria-hidden="true">
          <path d="M12 3.2a4.4 4.4 0 0 1 3.9 2.38 4.4 4.4 0 0 1 4.1 6.13 4.4 4.4 0 0 1-1.7 5.83 4.4 4.4 0 0 1-6.3 2.75 4.4 4.4 0 0 1-5.8-1.7 4.4 4.4 0 0 1-2.2-6.18 4.4 4.4 0 0 1 1.7-5.83A4.4 4.4 0 0 1 12 3.2Z" />
          <path d="M8.8 10.2 12 8.4l3.2 1.8v3.6L12 15.6l-3.2-1.8v-3.6Z" />
        </svg>
      );
    case "claude-code":
      return <MessageSquareCode className={className} strokeWidth={1.8} aria-hidden="true" />;
    case "claude-duet":
      return <Repeat2 className={className} strokeWidth={1.8} aria-hidden="true" />;
    case "cli":
      return <Terminal className={className} strokeWidth={1.9} aria-hidden="true" />;
    case "other":
      return <Plug className={className} strokeWidth={1.8} aria-hidden="true" />;
    default:
      return <Sparkles className={className} strokeWidth={1.8} aria-hidden="true" />;
  }
}

export function getMcpBrandAccent(id: McpClientId): string {
  const palette: Record<McpClientId, string> = {
    claude: "text-[#f29b75] bg-[#f29b75]/12 border-[#f29b75]/25",
    chatgpt: "text-[#9be7c4] bg-[#9be7c4]/10 border-[#9be7c4]/20",
    "claude-code": "text-[#d1fe17] bg-[#d1fe17]/10 border-[#d1fe17]/25",
    "claude-duet": "text-[#c4b5fd] bg-[#c4b5fd]/10 border-[#c4b5fd]/22",
    cli: "text-[#f4f4f5] bg-white/8 border-white/15",
    other: "text-[#93c5fd] bg-[#93c5fd]/10 border-[#93c5fd]/22",
  };
  return palette[id];
}
