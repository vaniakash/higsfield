"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  KeyRound,
  Plus,
  ShieldCheck,
  Sparkles,
  Terminal,
  Zap,
} from "lucide-react";
import { HigsfieldLogo } from "@/components/HigsfieldLogo";
import {
  MCP_CLIENTS,
  MCP_FAQS,
  MCP_MODELS,
  MCP_SHOWCASE_PROMPTS,
  MCP_TOOLS,
  type McpClientId,
} from "@/lib/mcp-clients";
import { getMcpBrandAccent, McpClientIcon } from "./McpClientIcon";
import { useMcpEndpoint } from "./useMcpEndpoint";
import styles from "@/app/mcp/mcp.module.css";

interface GuideStep {
  title: string;
  body: string;
  chip?: string;
}

interface CodeVariant {
  id: string;
  label: string;
  filename: string;
  code: string;
  note?: string;
}

interface TabGuide {
  heading: string;
  subtitle: string;
  callout: string;
  steps: GuideStep[];
  variants: CodeVariant[];
  quickPrompt: string;
}

function buildGuides(endpoint: string): Record<McpClientId, TabGuide> {
  return {
    claude: {
      heading: "Connect Higsfield to Claude",
      subtitle:
        "Use Claude's custom connector flow with OAuth for web and desktop, or pass a Bearer key for Claude Desktop local config.",
      callout:
        "Claude OAuth credentials (Client ID & Secret) are shown on /mcp-keys for accounts with MCP access (Professional or Enterprise Pack).",
      steps: [
        {
          title: "Open Connectors settings",
          body: "In claude.ai or Claude Desktop, navigate to Settings → Connectors → Add custom connector.",
          chip: "Settings → Connectors",
        },
        {
          title: "Paste your Higsfield MCP URL",
          body: "Name the connector Higsfield and enter the live endpoint below. For OAuth, copy the Client ID & Secret from /mcp-keys.",
          chip: endpoint,
        },
        {
          title: "Authorize and prompt",
          body: "Approve access with your Higsfield account. Claude discovers all 5 tools automatically and can call list_avatars right away.",
        },
      ],
      variants: [
        {
          id: "oauth",
          label: "OAuth (Recommended)",
          filename: "Claude custom connector",
          code: `Name:        Higsfield
Server URL:  ${endpoint}
Auth mode:   OAuth 2.0 (see /mcp-keys for Client ID & Secret)
Discovery:   ${new URL(endpoint).origin}/.well-known/oauth-protected-resource`,
          note: "Account-specific tokens are issued after sign-in, with zero raw API key pasted into prompts.",
        },
        {
          id: "apikey",
          label: "API Key JSON",
          filename: "claude_desktop_config.json",
          code: `{
  "mcpServers": {
    "higsfield": {
      "url": "${endpoint}",
      "headers": {
        "Authorization": "Bearer YOUR_HIGSFIELD_API_KEY"
      }
    }
  }
}`,
          note: "Create and revoke personal Bearer keys anytime at /mcp-keys.",
        },
      ],
      quickPrompt:
        "List my saved Higsfield avatars, check my credit balance, and generate 2 golden-hour 4:5 portraits of my first avatar.",
    },
    chatgpt: {
      heading: "Connect Higsfield to ChatGPT",
      subtitle:
        "Configure the same Streamable HTTP MCP endpoint as a remote MCP server or custom connector where your ChatGPT plan supports MCP apps.",
      callout:
        "Because ChatGPT connector availability varies by workspace plan, you can also keep the same endpoint ready for any HTTPS MCP host or API action.",
      steps: [
        {
          title: "Open Apps / Connectors",
          body: "In ChatGPT Settings, open Connectors (or Developer Mode → Create MCP Connector) if enabled on your workspace.",
          chip: "Developer Mode → MCP",
        },
        {
          title: "Add the remote HTTP endpoint",
          body: "Paste your current-origin /api/mcp URL and choose OAuth or Bearer token authentication depending on your workspace policy.",
          chip: endpoint,
        },
        {
          title: "Verify discovered tools",
          body: "Confirm ChatGPT lists list_avatars, generate_images, generate_image, generate_video, and get_credit_balance before running generations.",
        },
      ],
      variants: [
        {
          id: "connector",
          label: "Remote MCP",
          filename: "ChatGPT connector fields",
          code: `Name:        Higsfield
MCP URL:     ${endpoint}
Transport:   Streamable HTTP (JSON-RPC 2.0)
Auth Header: Authorization: Bearer YOUR_HIGSFIELD_API_KEY`,
          note: "Localhost URLs are only reachable from local hosts; use your deployed HTTPS origin for cloud ChatGPT sessions.",
        },
        {
          id: "test-body",
          label: "Discovery payload",
          filename: "POST /api/mcp · tools/list",
          code: `{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/list"
}`,
          note: "tools/list is intentionally public so connectors can inspect schemas prior to OAuth/Bearer auth.",
        },
      ],
      quickPrompt:
        "Check my Higsfield credit balance and generate one crisp flux studio image of a ceramic espresso cup in morning shadows.",
    },
    "claude-code": {
      heading: "Connect Higsfield to Claude Code",
      subtitle:
        "Register the Streamable HTTP endpoint directly from your shell or commit a shared .mcp.json entry with an env-var token.",
      callout:
        "Store your key in HIGSFIELD_API_KEY instead of committing raw credentials into git repositories.",
      steps: [
        {
          title: "Generate a Bearer key",
          body: "Create a dedicated key labeled 'Claude Code' on /mcp-keys and export it as HIGSFIELD_API_KEY in your shell.",
          chip: "export HIGSFIELD_API_KEY=emcp_...",
        },
        {
          title: "Register the HTTP MCP server",
          body: "Run the claude mcp add command or add the snippet to your project's .mcp.json file.",
          chip: endpoint,
        },
        {
          title: "Confirm inside your session",
          body: "Run /mcp in Claude Code to verify the server is connected and all 5 tools are loaded.",
        },
      ],
      variants: [
        {
          id: "cli-add",
          label: "CLI command",
          filename: "Terminal",
          code: `export HIGSFIELD_API_KEY="emcp_your_key_here"

claude mcp add --transport http higsfield \\
  "${endpoint}" \\
  --header "Authorization: Bearer \${HIGSFIELD_API_KEY}"`,
          note: "Scopes the connection to your Claude Code setup using the live endpoint above.",
        },
        {
          id: "mcp-json",
          label: ".mcp.json",
          filename: ".mcp.json",
          code: `{
  "mcpServers": {
    "higsfield": {
      "type": "http",
      "url": "${endpoint}",
      "headers": {
        "Authorization": "Bearer \${HIGSFIELD_API_KEY}"
      }
    }
  }
}`,
          note: "Safe for team repos because the secret stays inside each developer's environment.",
        },
        {
          id: "agent-prompt",
          label: "Agent prompt",
          filename: "Paste into Claude Code",
          code: `Add an HTTP MCP server named "higsfield" pointing to ${endpoint} with header "Authorization: Bearer $HIGSFIELD_API_KEY". Then verify tool discovery with /mcp and check my credit balance.`,
        },
      ],
      quickPrompt:
        "Call get_credit_balance, then list_avatars so I know which character IDs are ready for our landing-page asset batch.",
    },
    "claude-duet": {
      heading: "Connect Higsfield to Claude Duet",
      subtitle:
        "Give background Claude Duet workflows safe, pre-flight-checked access to Higsfield generation using credit checks before rendering.",
      callout:
        "Claude Duet workflows are best guarded with explicit credit thresholds—always instruct the agent to run get_credit_balance before batch generation.",
      steps: [
        {
          title: "Attach the connector in Claude",
          body: "Reuse your Higsfield custom connector from Settings → Connectors so Duet inherits the same OAuth session.",
          chip: "Settings → Connectors",
        },
        {
          title: "Set credit & model guardrails",
          body: "Ask Duet to call get_credit_balance (free) and list_avatars (free) before invoking generate_images or generate_video.",
          chip: "get_credit_balance",
        },
        {
          title: "Review outputs asynchronously",
          body: "Generated images mirror to your gallery and return public URLs so Duet can hand back complete campaign bundles.",
        },
      ],
      variants: [
        {
          id: "setup",
          label: "Connector config",
          filename: "Duet MCP connector",
          code: `Server URL:  ${endpoint}
Auth:        OAuth 2.0 or Bearer key from /mcp-keys
Rate limits: Enforced per key inside /api/mcp
Credit rule: Deducted only after a successful render`,
          note: "If a remote cloud runner calls your endpoint, ensure it targets a publicly reachable HTTPS origin.",
        },
        {
          id: "brief",
          label: "Workflow prompt",
          filename: "Multi-step run template",
          code: `Before generating anything:
1. Call get_credit_balance and stop if balance < 25 credits.
2. Call list_avatars to locate the target avatar_id.
3. Generate 2 cohesive 4:5 scenes with generate_images.
4. Optionally animate the hero still via generate_video (5s, 16:9).
5. Summarize exact credits used and return every asset URL.`,
        },
      ],
      quickPrompt:
        "Run a pre-flight credit check first. If balance allows, generate 2 campaign portraits for my saved avatar and summarize the URLs.",
    },
    cli: {
      heading: "Call /api/mcp directly from CLI",
      subtitle:
        "No separate binary required. Hit the Streamable HTTP JSON-RPC 2.0 endpoint from cURL, Node.js, or Python scripts.",
      callout:
        "initialize, ping, and tools/list are public. Every tools/call requires Authorization: Bearer <key> from /mcp-keys.",
      steps: [
        {
          title: "Discover tools (no auth)",
          body: "Verify the endpoint responds cleanly with tools/list to confirm protocol compatibility and available tool schemas.",
          chip: "POST /api/mcp",
        },
        {
          title: "Export your API key",
          body: "Mint a revocable key at /mcp-keys and keep it in an environment variable rather than shell history.",
          chip: "HIGSFIELD_API_KEY",
        },
        {
          title: "Invoke tools/call",
          body: "Call get_credit_balance, list_avatars, generate_image, generate_images, or generate_video via standard JSON-RPC.",
        },
      ],
      variants: [
        {
          id: "curl",
          label: "cURL",
          filename: "bash / zsh",
          code: `# 1. Public discovery
curl -sS "${endpoint}" \\
  -H "Content-Type: application/json" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'

# 2. Authenticated tool call (0 credits)
curl -sS "${endpoint}" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer \${HIGSFIELD_API_KEY}" \\
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"get_credit_balance","arguments":{}}}'`,
        },
        {
          id: "node",
          label: "Node.js",
          filename: "mcp-call.mjs",
          code: `const res = await fetch("${endpoint}", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: \`Bearer \${process.env.HIGSFIELD_API_KEY}\`,
  },
  body: JSON.stringify({
    jsonrpc: "2.0",
    id: 1,
    method: "tools/call",
    params: {
      name: "generate_image",
      arguments: { prompt: "Minimalist studio sneaker on slate", model: "flux", count: 1 },
    },
  }),
});

console.log(await res.json());`,
        },
        {
          id: "python",
          label: "Python",
          filename: "mcp_call.py",
          code: `import os, requests

resp = requests.post(
    "${endpoint}",
    headers={
        "Content-Type": "application/json",
        "Authorization": f"Bearer {os.environ['HIGSFIELD_API_KEY']}",
    },
    json={
        "jsonrpc": "2.0",
        "id": 1,
        "method": "tools/call",
        "params": {"name": "list_avatars", "arguments": {}},
    },
    timeout=30,
)
print(resp.json())`,
        },
      ],
      quickPrompt:
        '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_credit_balance","arguments":{}}}',
    },
    other: {
      heading: "Cursor, Windsurf & other MCP hosts",
      subtitle:
        "Use the standard Streamable HTTP MCP configuration with any editor, desktop host, or custom agent platform.",
      callout:
        "HTTP 401 responses include WWW-Authenticate: Bearer with RFC 9728 resource_metadata so OAuth-aware hosts can auto-discover auth.",
      steps: [
        {
          title: "Open your host's MCP config",
          body: "In Cursor open Settings → MCP, in Windsurf edit mcp_config.json, or open your agent's remote server panel.",
          chip: "mcp.json",
        },
        {
          title: "Paste URL and Bearer header",
          body: "Configure Higsfield using the live /api/mcp URL and a dedicated API key generated at /mcp-keys.",
          chip: endpoint,
        },
        {
          title: "Refresh tools and test",
          body: "Reload your MCP host and invoke get_credit_balance to verify auth and see current credit pricing.",
        },
      ],
      variants: [
        {
          id: "cursor",
          label: "Cursor",
          filename: "~/.cursor/mcp.json",
          code: `{
  "mcpServers": {
    "higsfield": {
      "url": "${endpoint}",
      "headers": {
        "Authorization": "Bearer YOUR_HIGSFIELD_API_KEY"
      }
    }
  }
}`,
        },
        {
          id: "windsurf",
          label: "Windsurf",
          filename: "~/.codeium/windsurf/mcp_config.json",
          code: `{
  "mcpServers": {
    "higsfield": {
      "serverUrl": "${endpoint}",
      "headers": {
        "Authorization": "Bearer YOUR_HIGSFIELD_API_KEY"
      }
    }
  }
}`,
        },
        {
          id: "generic",
          label: "Generic HTTP",
          filename: "Connection specs",
          code: `Protocol:       MCP 2024-11-05 (Streamable HTTP)
Endpoint:       ${endpoint}
Methods:        initialize, ping, notifications/initialized, tools/list, tools/call
Auth:           Authorization: Bearer <emcp_key_or_oauth_token>
CORS:           Enabled (OPTIONS, GET, POST)`,
        },
      ],
      quickPrompt:
        "Check my Higsfield avatars and credit balance, then help plan a 3-shot launch gallery before generating.",
    },
  };
}

function CopyButton({
  value,
  label = "Copy",
  copiedLabel = "Copied",
  className = "",
}: {
  value: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be blocked in restricted contexts.
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-live="polite"
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/12 bg-white/[0.06] px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-[var(--mcp-accent)]/40 hover:bg-white/[0.1] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mcp-accent)] ${className}`}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-[color:var(--mcp-accent)]" />
          <span className="text-[color:var(--mcp-accent)]">{copiedLabel}</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}

export function McpLandingClient({ initialClient = "claude" }: { initialClient?: McpClientId }) {
  const endpoint = useMcpEndpoint();
  const [clientOverride, setClientOverride] = useState<{
    source: McpClientId;
    id: McpClientId;
  } | null>(null);
  const activeClient: McpClientId =
    clientOverride && clientOverride.source === initialClient
      ? clientOverride.id
      : initialClient;
  const [activeVariantByClient, setActiveVariantByClient] = useState<Partial<Record<McpClientId, string>>>({});
  const tabRefs = useRef<Partial<Record<McpClientId, HTMLButtonElement | null>>>({});

  const guides = useMemo(() => buildGuides(endpoint), [endpoint]);
  const selectedSummary = MCP_CLIENTS.find((c) => c.id === activeClient) ?? MCP_CLIENTS[0];
  const selectedGuide = guides[activeClient];
  const selectedVariant =
    selectedGuide.variants.find((v) => v.id === activeVariantByClient[activeClient]) ??
    selectedGuide.variants[0];

  const selectClient = (id: McpClientId, syncUrl = true) => {
    setClientOverride({ source: initialClient, id });
    if (syncUrl && typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("client", id);
      window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
    }
  };

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex = index;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % MCP_CLIENTS.length;
    else if (event.key === "ArrowLeft") nextIndex = (index - 1 + MCP_CLIENTS.length) % MCP_CLIENTS.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = MCP_CLIENTS.length - 1;
    else return;

    event.preventDefault();
    const nextClient = MCP_CLIENTS[nextIndex];
    selectClient(nextClient.id);
    tabRefs.current[nextClient.id]?.focus();
  };

  const scrollToSetup = (client?: McpClientId) => {
    if (client) selectClient(client);
    document.getElementById("setup")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className={styles.page}>
      <div className={styles.ambient} aria-hidden="true" />
      <div className={styles.gridTexture} aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-[1320px] px-4 pb-20 pt-10 sm:px-6 sm:pt-14 lg:px-8 lg:pt-16">
        {/* ── HERO ── */}
        <section className="grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--mcp-accent)]/25 bg-[var(--mcp-accent)]/[0.08] px-3 py-1 text-[11px] font-semibold tracking-[0.12em] text-[color:var(--mcp-accent)] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--mcp-accent)] shadow-[0_0_8px_var(--mcp-accent)]" />
              Model Context Protocol · Streamable HTTP
            </div>

            <h1 className="mt-6 text-[clamp(2.65rem,5.4vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.048em] text-white">
              Your AI studio,
              <br />
              inside <span className="text-[color:var(--mcp-accent)]">every agent.</span>
            </h1>

            <p className="mt-5 max-w-[56ch] text-[15.5px] leading-relaxed text-zinc-400 sm:text-[17px]">
              Connect Higsfield once to Claude, ChatGPT, Claude Code, Claude Duet, CLI scripts, or
              any MCP host. Generate consistent avatars, studio images, and cinematic video using
              your existing credits—no markup.
            </p>

            {/* Live current-origin endpoint bar */}
            <div className="mt-7 max-w-xl rounded-2xl border border-white/12 bg-[#0b0d10]/90 p-2 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-2.5 px-2 py-1">
                  <span className="shrink-0 rounded-md bg-white/[0.07] px-2 py-0.5 text-[10px] font-semibold tracking-[0.1em] text-zinc-300 uppercase">
                    URL
                  </span>
                  <code
                    data-testid="mcp-endpoint-url"
                    className="truncate font-mono text-[13px] text-zinc-100"
                  >
                    {endpoint}
                  </code>
                </div>
                <div className="flex items-center gap-1.5 px-1 sm:px-0">
                  <CopyButton value={endpoint} label="Copy URL" className="h-9 rounded-xl px-3" />
                  <Link
                    href="/mcp-keys"
                    className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/10 bg-white/[0.04] px-3 text-xs font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
                  >
                    <KeyRound className="h-3.5 w-3.5 text-[color:var(--mcp-accent)]" />
                    Keys
                  </Link>
                </div>
              </div>
            </div>

            {/* Hero CTAs */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToSetup("claude")}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-[var(--mcp-accent)] px-5 text-sm font-semibold text-[#19092a] transition-all hover:bg-[var(--mcp-accent-hover)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mcp-accent)]"
              >
                <Zap className="h-4 w-4 stroke-[2.2]" />
                Connect in Claude
              </button>
              <Link
                href="/mcp-keys"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-white/14 bg-white/[0.04] px-5 text-sm font-medium text-white transition-colors hover:border-white/28 hover:bg-white/[0.08]"
              >
                Get API key
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => scrollToSetup()}
                className="px-2 py-2 text-sm font-medium text-zinc-400 transition-colors hover:text-white"
              >
                All 6 setups ↓
              </button>
            </div>

            {/* Compact stats */}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/[0.08] pt-5 text-xs text-zinc-400">
              <span>
                <strong className="font-semibold text-white">5</strong> exposed MCP tools
              </span>
              <span>
                <strong className="font-semibold text-white">OAuth + Bearer</strong> auth
              </span>
              <span>
                <strong className="font-semibold text-white">0%</strong> extra credit markup
              </span>
              <span>
                <strong className="font-semibold text-white">SHA-256</strong> revocable keys
              </span>
            </div>
          </div>

          {/* Right: Live synced client preview card */}
          <div className="relative">
            <div
              className="pointer-events-none absolute -inset-4 rounded-[32px] bg-[radial-gradient(circle_at_50%_40%,rgba(192,138,255,0.12),transparent_65%)] blur-2xl"
              aria-hidden="true"
            />
            <div className="relative overflow-hidden rounded-[24px] border border-white/12 bg-[#0c0e11] shadow-[0_32px_90px_rgba(0,0,0,0.68)]">
              {/* Window chrome */}
              <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] bg-white/[0.025] px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex shrink-0 gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  </div>
                  <span className="truncate font-mono text-[11px] tracking-wide text-zinc-400">
                    {selectedSummary.previewWindowTitle}
                  </span>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--mcp-accent)]/30 bg-[var(--mcp-accent)]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[color:var(--mcp-accent)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--mcp-accent)]" />
                  {selectedSummary.previewBadge}
                </span>
              </div>

              {/* Quick client preview switcher */}
              <div className={`${styles.tabRail} border-b border-white/[0.06] px-3 py-2`}>
                {MCP_CLIENTS.map((client) => {
                  const isSelected = client.id === activeClient;
                  return (
                    <button
                      key={client.id}
                      type="button"
                      onClick={() => selectClient(client.id)}
                      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        isSelected
                          ? "bg-[var(--mcp-accent)]/15 text-[color:var(--mcp-accent)]"
                          : "text-zinc-500 hover:bg-white/[0.05] hover:text-zinc-300"
                      }`}
                    >
                      <McpClientIcon id={client.id} className="h-3 w-3" />
                      {client.shortLabel}
                    </button>
                  );
                })}
              </div>

              {/* Preview body */}
              <div key={activeClient} className={`${styles.panelEnter} space-y-3.5 p-4 sm:p-5`}>
                {selectedSummary.previewMessages.map((msg, idx) => {
                  if (msg.role === "user") {
                    return (
                      <div key={idx} className="flex justify-end">
                        <div className="max-w-[88%] rounded-2xl rounded-tr-sm border border-white/10 bg-[#1a1d22] px-4 py-2.5 text-[13px] leading-relaxed text-zinc-100">
                          {msg.text}
                        </div>
                      </div>
                    );
                  }
                  if (msg.role === "command") {
                    return (
                      <div
                        key={idx}
                        className="overflow-x-auto rounded-xl border border-white/10 bg-[#060709] p-3 font-mono text-[11.5px] leading-relaxed text-[color:var(--mcp-accent)]"
                      >
                        <span className="mr-2 select-none text-zinc-500">$</span>
                        {msg.text.replaceAll("<origin>", new URL(endpoint).origin)}
                      </div>
                    );
                  }
                  if (msg.role === "tool") {
                    return (
                      <div
                        key={idx}
                        className="rounded-xl border border-[var(--mcp-accent)]/20 bg-[var(--mcp-accent)]/[0.05] px-3.5 py-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[color:var(--mcp-accent)]">
                            <Sparkles className="h-3 w-3" />
                            {msg.label}
                          </span>
                          {msg.status && (
                            <span className="shrink-0 text-[10px] font-medium text-zinc-400">
                              {msg.status}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 font-mono text-[11px] leading-relaxed text-zinc-300">
                          {msg.text}
                        </p>
                      </div>
                    );
                  }
                  return (
                    <div
                      key={idx}
                      className="rounded-2xl rounded-tl-sm border border-white/[0.08] bg-white/[0.03] p-3.5"
                    >
                      <p className="text-[13px] leading-relaxed text-zinc-200">{msg.text}</p>
                      {msg.image && (
                        <div className="relative mt-3 aspect-[16/9] overflow-hidden rounded-xl border border-white/10 bg-zinc-900">
                          <Image
                            src={msg.image}
                            alt={msg.imageCaption || selectedSummary.label}
                            fill
                            sizes="(max-width: 1024px) 92vw, 42vw"
                            className="object-cover"
                          />
                          {msg.imageCaption && (
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3 py-2 text-[11px] font-medium text-zinc-100">
                              {msg.imageCaption}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ── INTERACTIVE 6-TAB SETUP ── */}
        <section id="setup" className="mt-20 scroll-mt-24 sm:mt-28">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.14em] text-[color:var(--mcp-accent)] uppercase">
                Setup Guides
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.04em] text-white sm:text-4xl">
                Connect in under a minute
              </h2>
              <p className="mt-2 max-w-xl text-sm text-zinc-400 sm:text-[15px]">
                Pick your client to view exact setup steps, copyable configuration snippets, and
                auth options wired to <code className="font-mono text-zinc-200">{endpoint}</code>.
              </p>
            </div>
            <Link
              href="/mcp-keys"
              className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-[color:var(--mcp-accent)] hover:underline"
            >
              Manage keys &amp; OAuth credentials
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          {/* 6-client tablist */}
          <div
            role="tablist"
            aria-label="MCP client setup guides"
            className={`${styles.tabRail} mt-7 rounded-2xl border border-white/[0.09] bg-[#0b0d10] p-1.5`}
          >
            {MCP_CLIENTS.map((client, idx) => {
              const isSelected = client.id === activeClient;
              return (
                <button
                  key={client.id}
                  ref={(el) => {
                    tabRefs.current[client.id] = el;
                  }}
                  id={`mcp-tab-${client.id}`}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  aria-controls={`mcp-panel-${client.id}`}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => selectClient(client.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, idx)}
                  className={`${styles.tabItem} inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-[13.5px] font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mcp-accent)] ${
                    isSelected
                      ? "bg-[var(--mcp-accent)] font-semibold text-[#19092a] shadow-[0_6px_24px_rgba(192,138,255,0.18)]"
                      : "text-zinc-400 hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  <McpClientIcon id={client.id} className="h-4 w-4" />
                  <span>{client.label}</span>
                  {client.id === "claude" && !isSelected && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--mcp-accent)]" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Active tab panel */}
          <div
            key={activeClient}
            id={`mcp-panel-${activeClient}`}
            role="tabpanel"
            aria-labelledby={`mcp-tab-${activeClient}`}
            className={`${styles.panelEnter} mt-5 grid gap-6 rounded-[24px] border border-white/[0.09] bg-[#0c0e11] p-5 sm:p-7 lg:grid-cols-[1.02fr_0.98fr] lg:gap-8 lg:p-8`}
          >
            {/* Left: Heading + 3 steps */}
            <div className="flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${getMcpBrandAccent(activeClient)}`}
                  >
                    <McpClientIcon id={activeClient} className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-xl font-bold tracking-[-0.03em] text-white sm:text-2xl">
                      {selectedGuide.heading}
                    </h3>
                    <span className="mt-0.5 inline-block rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 text-[11px] font-medium text-zinc-300">
                      {selectedSummary.authBadge}
                    </span>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-zinc-400">
                  {selectedGuide.subtitle}
                </p>

                <ol className="mt-6 space-y-4">
                  {selectedGuide.steps.map((step, i) => (
                    <li
                      key={step.title}
                      className="flex gap-3.5 rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--mcp-accent)]/35 bg-[var(--mcp-accent)]/10 font-mono text-xs font-semibold text-[color:var(--mcp-accent)]">
                        0{i + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-sm font-semibold text-white">{step.title}</h4>
                        <p className="mt-1 text-[13px] leading-relaxed text-zinc-400">
                          {step.body}
                        </p>
                        {step.chip && (
                          <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#07080a] px-2.5 py-1.5">
                            <code className="truncate font-mono text-[11.5px] text-zinc-200">
                              {step.chip}
                            </code>
                            <CopyButton
                              value={step.chip}
                              label="Copy"
                              className="h-6 border-white/10 px-2 py-0 text-[10.5px]"
                            />
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-xs leading-relaxed text-zinc-400">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[color:var(--mcp-accent)]" />
                <span>{selectedGuide.callout}</span>
              </div>
            </div>

            {/* Right: Snippet / Config card */}
            <div className="flex flex-col justify-between gap-4">
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#07080a]">
                {/* Variant tabs */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-white/[0.03] px-3 py-2.5">
                  <div className="flex flex-wrap items-center gap-1">
                    {selectedGuide.variants.map((variant) => {
                      const active = variant.id === selectedVariant.id;
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          onClick={() =>
                            setActiveVariantByClient((prev) => ({
                              ...prev,
                              [activeClient]: variant.id,
                            }))
                          }
                          className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                            active
                              ? "bg-white/[0.12] text-white"
                              : "text-zinc-500 hover:bg-white/[0.05] hover:text-zinc-200"
                          }`}
                        >
                          {variant.label}
                        </button>
                      );
                    })}
                  </div>
                  <CopyButton value={selectedVariant.code} label="Copy snippet" />
                </div>

                <div className="flex items-center justify-between border-b border-white/[0.05] px-4 py-2 font-mono text-[11px] text-zinc-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Terminal className="h-3.5 w-3.5" />
                    {selectedVariant.filename}
                  </span>
                  <span>MCP 2024-11-05</span>
                </div>

                <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-[1.65] text-zinc-100">
                  <code>{selectedVariant.code}</code>
                </pre>

                {selectedVariant.note && (
                  <div className="border-t border-white/[0.06] bg-white/[0.02] px-4 py-2.5 text-[11.5px] leading-relaxed text-zinc-400">
                    {selectedVariant.note}
                  </div>
                )}
              </div>

              {/* Quick prompt card */}
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] font-semibold tracking-[0.12em] text-zinc-400 uppercase">
                    Try this first
                  </span>
                  <CopyButton value={selectedGuide.quickPrompt} label="Copy prompt" />
                </div>
                <p className="mt-2 font-mono text-[12px] leading-relaxed text-zinc-200">
                  {selectedGuide.quickPrompt}
                </p>
              </div>

              {/* Action row */}
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/mcp-keys"
                  className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--mcp-accent)] px-4 text-sm font-semibold text-[#19092a] transition-colors hover:bg-[var(--mcp-accent-hover)]"
                >
                  <KeyRound className="h-4 w-4" />
                  Open /mcp-keys
                </Link>
                <Link
                  href="/pricing"
                  className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-4 text-sm font-medium text-zinc-100 transition-colors hover:border-white/25 hover:bg-white/[0.08]"
                >
                  Check MCP plans
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── TOOLS GRID ── */}
        <section id="tools" className="mt-20 scroll-mt-24 sm:mt-28">
          <p className="text-[11px] font-semibold tracking-[0.14em] text-[color:var(--mcp-accent)] uppercase">
            Exposed Toolkit
          </p>
          <div className="mt-2 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <h2 className="text-3xl font-bold tracking-[-0.04em] text-white sm:text-4xl">
              5 tools your agent can call
            </h2>
            <p className="max-w-md text-sm text-zinc-400">
              Served directly from <code className="font-mono text-zinc-200">/api/mcp</code> using
              your workspace account credits.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MCP_TOOLS.map((tool) => (
              <div
                key={tool.name}
                className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0d0f12] p-5 transition-colors hover:border-white/[0.18]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 text-[10.5px] font-medium text-zinc-300">
                      {tool.category}
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-[color:var(--mcp-accent)]">
                      {tool.cost}
                    </span>
                  </div>
                  <h3 className="mt-4 font-mono text-base font-semibold text-white">
                    {tool.name}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-zinc-400">
                    {tool.summary}
                  </p>
                </div>
                <p className="mt-4 border-t border-white/[0.07] pt-3 font-mono text-[11px] leading-relaxed text-zinc-500">
                  {tool.params}
                </p>
              </div>
            ))}

            {/* 6th bento card: Auth & Guardrails */}
            <div className="flex flex-col justify-between rounded-2xl border border-[var(--mcp-accent)]/30 bg-[linear-gradient(150deg,rgba(192,138,255,0.11)_0%,rgba(13,15,18,0.95)_62%)] p-5">
              <div>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--mcp-accent)] text-[#19092a]">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-lg font-bold tracking-[-0.02em] text-white">
                  Safe &amp; revocable by default
                </h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-zinc-300">
                  API keys are SHA-256 hashed at rest, rate-limited per key, and instantly
                  revocable. Failed generations never deduct credits.
                </p>
              </div>
              <Link
                href="/mcp-keys"
                className="mt-5 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-[color:var(--mcp-accent)] hover:underline"
              >
                Manage API keys
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* ── MODELS STRIP ── */}
        <section className="mt-16 rounded-3xl border border-white/[0.08] bg-[#0b0d10] p-6 sm:mt-20 sm:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.14em] text-zinc-400 uppercase">
                Supported Models
              </p>
              <h2 className="mt-1.5 text-xl font-bold tracking-[-0.03em] text-white sm:text-2xl">
                Consistent avatars, images &amp; video from one endpoint
              </h2>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {MCP_MODELS.map((model) => (
                <div
                  key={model.name}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2"
                >
                  <span className="text-sm font-semibold text-white">{model.name}</span>
                  <span className="text-[10px] font-medium tracking-wider text-zinc-400 uppercase">
                    {model.provider}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── PROMPT EXAMPLES ── */}
        <section className="mt-20 sm:mt-28">
          <p className="text-[11px] font-semibold tracking-[0.14em] text-[color:var(--mcp-accent)] uppercase">
            Example Workflows
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-[-0.04em] text-white sm:text-4xl">
            From one prompt to finished media
          </h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {MCP_SHOWCASE_PROMPTS.map((item) => (
              <article
                key={item.title}
                className="flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0d0f12]"
              >
                <div className="relative aspect-[16/10] bg-zinc-900">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 94vw, 31vw"
                    className="object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/65 px-2.5 py-1 font-mono text-[10.5px] font-medium text-zinc-100 backdrop-blur-md">
                    {item.meta}
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="text-base font-semibold text-white">{item.title}</h3>
                    <p className="mt-2 font-mono text-[12px] leading-relaxed text-zinc-400">
                      “{item.prompt}”
                    </p>
                  </div>
                  <div className="mt-4">
                    <CopyButton value={item.prompt} label="Copy prompt" />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ── PROTOCOL CHOICE ── */}
        <section className="mt-20 grid gap-4 md:grid-cols-3 sm:mt-24">
          <div className="rounded-2xl border border-white/[0.08] bg-[#0d0f12] p-5">
            <span className="text-[11px] font-semibold tracking-[0.12em] text-[color:var(--mcp-accent)] uppercase">
              OAuth Connector
            </span>
            <h3 className="mt-2 text-base font-semibold text-white">Claude &amp; Claude Duet</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
              Sign in through your browser and authorize your workspace once—no raw key pasted into
              chat.
            </p>
          </div>
          <div className="rounded-2xl border border-white/[0.08] bg-[#0d0f12] p-5">
            <span className="text-[11px] font-semibold tracking-[0.12em] text-zinc-300 uppercase">
              Bearer API Key
            </span>
            <h3 className="mt-2 text-base font-semibold text-white">
              Claude Code, Cursor &amp; Windsurf
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
              Generate scoped labels in <code className="font-mono text-zinc-200">/mcp-keys</code>{" "}
              and keep secrets in environment variables.
            </p>
          </div>
          <div className="rounded-2xl border border-white/[0.08] bg-[#0d0f12] p-5">
            <span className="text-[11px] font-semibold tracking-[0.12em] text-zinc-300 uppercase">
              Direct JSON-RPC
            </span>
            <h3 className="mt-2 text-base font-semibold text-white">CLI &amp; automation scripts</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
              Call <code className="font-mono text-zinc-200">POST /api/mcp</code> directly from
              cURL, Node.js, Python, or CI jobs.
            </p>
          </div>
        </section>

        {/* ── FAQ ── */}
        <section id="faq" className="mt-20 grid gap-10 scroll-mt-24 lg:grid-cols-[0.85fr_1.15fr] sm:mt-28">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.14em] text-[color:var(--mcp-accent)] uppercase">
              FAQ
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-[-0.04em] text-white sm:text-4xl">
              Common questions
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-zinc-400">
              Need help setting up OAuth credentials or troubleshooting a key? Visit{" "}
              <Link href="/mcp-keys" className="text-[color:var(--mcp-accent)] hover:underline">
                /mcp-keys
              </Link>{" "}
              or the{" "}
              <Link href="/help" className="text-white underline underline-offset-4 hover:text-[color:var(--mcp-accent)]">
                help center
              </Link>
              .
            </p>
          </div>

          <div className="divide-y divide-white/[0.09] border-y border-white/[0.09]">
            {MCP_FAQS.map((faq) => (
              <details key={faq.question} className={styles.faqItem}>
                <summary className="flex items-center justify-between gap-4 py-5 text-left text-[15.5px] font-medium text-white transition-colors hover:text-[color:var(--mcp-accent)]">
                  <span>{faq.question}</span>
                  <Plus className={`${styles.faqPlus} h-4 w-4 shrink-0 text-zinc-400`} />
                </summary>
                <p className="pb-5 pr-8 text-sm leading-relaxed text-zinc-400">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        {/* ── BOTTOM CTA ── */}
        <section className="mt-20 overflow-hidden rounded-[28px] border border-[var(--mcp-accent)]/25 bg-[radial-gradient(80%_120%_at_50%_0%,rgba(192,138,255,0.14),rgba(12,14,17,0.96)_62%)] px-6 py-14 text-center sm:mt-24 sm:px-10 sm:py-16">
          <h2 className="mx-auto max-w-xl text-3xl font-bold tracking-[-0.04em] text-white sm:text-5xl">
            Bring Higsfield into your workflow.
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-zinc-300 sm:text-base">
            Grab your MCP credentials or jump straight into the creator studio with the same account
            credits.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/mcp-keys"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[var(--mcp-accent)] px-6 text-sm font-semibold text-[#19092a] transition-all hover:bg-[var(--mcp-accent-hover)]"
            >
              <KeyRound className="h-4 w-4" />
              Get MCP API Key
            </Link>
            <Link
              href="/tools/creator"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-6 text-sm font-medium text-white transition-colors hover:bg-white/[0.12]"
            >
              Open Creator Studio
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* ── FOOTER ── */}
        <footer className="mt-16 flex flex-col items-start justify-between gap-6 border-t border-white/[0.09] pt-8 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <Link href="/" className="shrink-0">
            <HigsfieldLogo className="w-[120px] invert" />
          </Link>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2 text-zinc-400">
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <Link href="/tools/creator" className="hover:text-white">
              Studio
            </Link>
            <Link href="/mcp-keys" className="hover:text-white">
              MCP Keys
            </Link>
            <Link href="/pricing" className="hover:text-white">
              Pricing
            </Link>
            <Link href="/guides" className="hover:text-white">
              Guides
            </Link>
            <Link href="/help" className="hover:text-white">
              Help
            </Link>
            <Link href="/privacy" className="hover:text-white">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms
            </Link>
          </nav>
          <span>© {new Date().getFullYear()} Higsfield</span>
        </footer>
      </div>
    </div>
  );
}
