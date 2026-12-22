"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Copy, KeyRound, TerminalSquare } from "lucide-react";
import {
  MCP_CLIENTS,
  MCP_DROPDOWN_PLUGINS,
} from "@/lib/mcp-clients";
import { getMcpBrandAccent, McpClientIcon } from "./McpClientIcon";
import { useMcpEndpoint } from "./useMcpEndpoint";

export function McpNavDropdown({
  onNavigate,
  compact = false,
}: {
  onNavigate?: () => void;
  compact?: boolean;
}) {
  const endpoint = useMcpEndpoint();
  const [copied, setCopied] = useState(false);

  const handleCopy = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(endpoint);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
  };

  return (
    <div
      data-mcp-dropdown="true"
      className={
        compact
          ? "overflow-hidden rounded-2xl border border-white/10 bg-[#0d0e11] p-3 text-white shadow-xl"
          : "overflow-hidden rounded-[24px] border border-white/[0.11] bg-[linear-gradient(180deg,#121418_0%,#0b0c0f_100%)] p-4 text-white shadow-[0_32px_90px_rgba(0,0,0,0.62),0_1px_0_rgba(255,255,255,0.06)_inset]"
      }
    >
      {/* Header strip */}
      <div className="mb-3 flex items-center justify-between gap-3 px-1">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#bf8aff] shadow-[0_0_8px_#bf8aff]"
            aria-hidden="true"
          />
          <span className="text-[11px] font-semibold tracking-[0.14em] text-zinc-300 uppercase">
            Higsfield MCP
          </span>
          {!compact && (
            <span className="hidden truncate text-xs text-zinc-500 sm:inline">
              · Generate inside your AI apps
            </span>
          )}
        </div>
        <Link
          href="/mcp"
          onClick={onNavigate}
          className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-zinc-300 transition-colors hover:text-[#bf8aff]"
        >
          Open hub
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Provider cards grid */}
      <div className={compact ? "grid grid-cols-1 gap-1.5" : "grid grid-cols-2 gap-2.5 sm:grid-cols-3"}>
        {MCP_CLIENTS.map((client) => (
          <Link
            key={client.id}
            href={client.href}
            onClick={onNavigate}
            className="group flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3 text-left transition-all duration-150 hover:border-[#bf8aff]/35 hover:bg-white/[0.065] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#bf8aff]"
          >
            <div className="flex items-start justify-between gap-2">
              <span
                className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${getMcpBrandAccent(client.id)}`}
              >
                <McpClientIcon id={client.id} className="h-4 w-4" />
              </span>
              {client.badge && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide ${
                    client.id === "claude"
                      ? "bg-[#bf8aff]/15 text-[#bf8aff]"
                      : "bg-white/[0.07] text-zinc-400"
                  }`}
                >
                  {client.badge}
                </span>
              )}
            </div>
            <div className="mt-3">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[13.5px] font-semibold text-white group-hover:text-[#bf8aff]">
                  {client.label}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-zinc-500 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#bf8aff]" />
              </div>
              <p className="mt-1 line-clamp-2 text-[11.5px] leading-snug text-zinc-400">
                {client.cardDescription}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {/* Plugin / workflow links */}
      <div className="mt-3.5 border-t border-white/[0.08] pt-3">
        <div className="mb-2 px-1 text-[10px] font-semibold tracking-[0.14em] text-zinc-500 uppercase">
          Plugins &amp; Workflows
        </div>
        <div className={compact ? "grid grid-cols-1 gap-1" : "grid grid-cols-2 gap-1.5 sm:grid-cols-4"}>
          {MCP_DROPDOWN_PLUGINS.map((plugin) => (
            <Link
              key={plugin.title}
              href={plugin.href}
              onClick={onNavigate}
              className="group flex items-start justify-between gap-2 rounded-xl border border-transparent px-2.5 py-2 transition-colors hover:border-white/[0.08] hover:bg-white/[0.05]"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-[12.5px] font-medium text-zinc-100 group-hover:text-white">
                    {plugin.title}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-zinc-500 group-hover:text-zinc-400">
                  {plugin.description}
                </p>
              </div>
              <ArrowUpRight className="mt-0.5 h-3 w-3 shrink-0 text-zinc-600 transition-colors group-hover:text-[#bf8aff]" />
            </Link>
          ))}
        </div>
      </div>

      {/* API bar */}
      <div
        className={`mt-3 flex gap-2.5 rounded-2xl border border-white/[0.08] bg-white/[0.035] p-2.5 ${
          compact ? "flex-col" : "flex-col sm:flex-row sm:items-center sm:justify-between"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#bf8aff] text-[#0a0a0a]">
            <TerminalSquare className="h-4 w-4 stroke-[2.2]" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[12.5px] font-semibold text-white">MCP API Endpoint</span>
              <span className="rounded-full border border-white/10 bg-white/[0.05] px-1.5 py-0.5 text-[10px] font-medium text-zinc-300">
                HTTP
              </span>
            </div>
            <div className="mt-0.5 flex items-center gap-1.5">
              <code className="truncate font-mono text-[11px] text-zinc-400">{endpoint}</code>
              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy MCP endpoint URL"
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-white/10 bg-white/[0.05] px-1.5 py-0.5 text-[10px] font-medium text-zinc-300 transition-colors hover:border-[#bf8aff]/40 hover:text-white"
              >
                {copied ? (
                  <>
                    <Check className="h-2.5 w-2.5 text-[#bf8aff]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-2.5 w-2.5" />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
        <Link
          href="/mcp-keys"
          onClick={onNavigate}
          className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#bf8aff] px-3.5 text-[12px] font-semibold text-[#0a0a0a] transition-colors hover:bg-[#d5b2ff]"
        >
          <KeyRound className="h-3.5 w-3.5" />
          Get API Key
        </Link>
      </div>
    </div>
  );
}
