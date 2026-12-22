import type { Metadata } from "next";
import { McpLandingClient } from "@/components/mcp/McpLandingClient";
import { isMcpClientId, type McpClientId } from "@/lib/mcp-clients";

export const metadata: Metadata = {
  title: "MCP — Connect Claude, ChatGPT, Claude Code & CLI",
  description:
    "Connect Higsfield to Claude, ChatGPT, Claude Code, Claude Duet, CLI scripts, and any MCP client via Streamable HTTP at /api/mcp.",
};

export default async function McpLandingPage({
  searchParams,
}: {
  searchParams: Promise<{ client?: string | string[] }>;
}) {
  const resolved = await searchParams;
  const rawClient = Array.isArray(resolved.client) ? resolved.client[0] : resolved.client;
  const initialClient: McpClientId = isMcpClientId(rawClient ?? null)
    ? (rawClient as McpClientId)
    : "claude";

  return <McpLandingClient initialClient={initialClient} />;
}
