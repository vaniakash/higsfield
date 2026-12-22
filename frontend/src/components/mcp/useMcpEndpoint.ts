"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_MCP_BASE_URL } from "@/lib/mcp-clients";

const subscribe = () => () => {};

export function useMcpEndpoint(): string {
  return useSyncExternalStore(
    subscribe,
    () => `${window.location.origin}/api/mcp`,
    () => `${DEFAULT_MCP_BASE_URL}/api/mcp`
  );
}
