export type McpClientId =
  | "claude"
  | "chatgpt"
  | "claude-code"
  | "claude-duet"
  | "cli"
  | "other";

export interface McpClientSummary {
  id: McpClientId;
  label: string;
  shortLabel: string;
  badge?: string;
  cardDescription: string;
  tagline: string;
  href: string;
  authBadge: string;
  previewWindowTitle: string;
  previewBadge: string;
  previewKind: "chat" | "terminal";
  previewMessages: Array<{
    role: "user" | "assistant" | "tool" | "command";
    label?: string;
    text: string;
    image?: string;
    imageCaption?: string;
    status?: string;
  }>;
}

export const DEFAULT_MCP_BASE_URL = "https://higsfield.in";

export const MCP_CLIENTS: McpClientSummary[] = [
  {
    id: "claude",
    label: "Claude",
    shortLabel: "Claude",
    badge: "Recommended",
    cardDescription: "Web & desktop custom connector with OAuth",
    tagline: "Connect Higsfield directly inside claude.ai and Claude Desktop.",
    href: "/mcp?client=claude",
    authBadge: "OAuth · Bearer optional",
    previewWindowTitle: "Claude · Higsfield MCP",
    previewBadge: "Connected",
    previewKind: "chat",
    previewMessages: [
      {
        role: "user",
        text: "List my saved avatars and create 2 golden-hour rooftop portraits of Maya in 4:5.",
      },
      {
        role: "tool",
        label: "list_avatars → generate_images",
        text: "Resolved avatar Maya · running flux-2-pro/edit in parallel (2 × 5 credits)",
        status: "Done · 10 credits",
      },
      {
        role: "assistant",
        text: "Generated 2 identity-consistent portraits of Maya and saved them to your gallery.",
        image: "/home/influencer.webp",
        imageCaption: "Maya · Golden hour rooftop · 4:5",
      },
    ],
  },
  {
    id: "chatgpt",
    label: "ChatGPT",
    shortLabel: "ChatGPT",
    badge: "Connector",
    cardDescription: "Remote MCP connector & custom tool setup",
    tagline: "Bring Higsfield image, avatar, and video tools into ChatGPT workflows.",
    href: "/mcp?client=chatgpt",
    authBadge: "HTTPS · OAuth / Bearer",
    previewWindowTitle: "ChatGPT · Higsfield MCP",
    previewBadge: "Remote MCP",
    previewKind: "chat",
    previewMessages: [
      {
        role: "user",
        text: "Draft an editorial launch visual for a matte black skincare bottle on wet slate.",
      },
      {
        role: "tool",
        label: "generate_image",
        text: "model: flux · count: 1 · prompt enhanced for studio lighting",
        status: "Done · 1 credit",
      },
      {
        role: "assistant",
        text: "Here is your studio key visual. Ask me to animate it with Kling or Wan when ready.",
        image: "/home/image.webp",
        imageCaption: "Editorial studio still · 1024×1024",
      },
    ],
  },
  {
    id: "claude-code",
    label: "Claude Code",
    shortLabel: "Claude Code",
    badge: "Agent",
    cardDescription: "Project .mcp.json and terminal agent config",
    tagline: "Wire Higsfield into coding agents and creative asset pipelines.",
    href: "/mcp?client=claude-code",
    authBadge: "Bearer API Key",
    previewWindowTitle: "claude-code — ~/campaign",
    previewBadge: "stdio / HTTP",
    previewKind: "terminal",
    previewMessages: [
      {
        role: "command",
        text: 'claude mcp add --transport http higsfield <origin>/api/mcp --header "Authorization: Bearer $HIGSFIELD_API_KEY"',
      },
      {
        role: "tool",
        label: "✓ Added HTTP MCP server 'higsfield'",
        text: "Discovered 5 tools: list_avatars, generate_images, generate_image, generate_video, get_credit_balance",
        status: "Ready",
      },
      {
        role: "assistant",
        text: "Use /mcp in session to inspect connection status, then ask Claude Code to generate hero visuals right into your workflow.",
        image: "/home/video.webp",
        imageCaption: "Asset pipeline · Ready for prompt",
      },
    ],
  },
  {
    id: "claude-duet",
    label: "Claude Duet",
    shortLabel: "Claude Duet",
    badge: "Workflow",
    cardDescription: "Autonomous multi-step background media runs",
    tagline: "Attach Higsfield MCP to proactive, multi-step Claude Duet runs.",
    href: "/mcp?client=claude-duet",
    authBadge: "OAuth · Guarded",
    previewWindowTitle: "Claude Duet · Background Run",
    previewBadge: "Queued",
    previewKind: "chat",
    previewMessages: [
      {
        role: "user",
        text: "Check my credit balance first. If I have over 25 credits, produce a product still and a 5s hero motion clip.",
      },
      {
        role: "tool",
        label: "get_credit_balance → generate_video",
        text: "Balance verified · video access enabled · rendering 5s 16:9 shot via seedance-2.0",
        status: "15 credits",
      },
      {
        role: "assistant",
        text: "Pre-flight check passed and your 5-second motion clip is ready for review.",
        image: "/home/video.webp",
        imageCaption: "5s motion preview · 16:9",
      },
    ],
  },
  {
    id: "cli",
    label: "CLI",
    shortLabel: "CLI",
    badge: "HTTP / RPC",
    cardDescription: "cURL, Node.js, and Python JSON-RPC calls",
    tagline: "Call the Streamable HTTP MCP endpoint directly from scripts and CI.",
    href: "/mcp?client=cli",
    authBadge: "Bearer API Key",
    previewWindowTitle: "zsh — json-rpc 2.0",
    previewBadge: "POST /api/mcp",
    previewKind: "terminal",
    previewMessages: [
      {
        role: "command",
        text: 'curl -sS <origin>/api/mcp -H "Content-Type: application/json" -d \'{"jsonrpc":"2.0","id":1,"method":"tools/list"}\'',
      },
      {
        role: "tool",
        label: "HTTP 200 OK · jsonrpc 2.0",
        text: '{ "tools": ["list_avatars", "generate_images", "generate_image", "generate_video", "get_credit_balance"] }',
        status: "Public discovery",
      },
      {
        role: "assistant",
        text: "Attach Authorization: Bearer $HIGSFIELD_API_KEY only when invoking tools/call.",
      },
    ],
  },
  {
    id: "other",
    label: "Other",
    shortLabel: "Other",
    badge: "Universal",
    cardDescription: "Cursor, Windsurf, and any MCP client",
    tagline: "Works with any Streamable HTTP MCP host supporting Bearer auth.",
    href: "/mcp?client=other",
    authBadge: "Cursor · Windsurf · Custom",
    previewWindowTitle: "mcp.json · Universal Host",
    previewBadge: "2024-11-05",
    previewKind: "terminal",
    previewMessages: [
      {
        role: "command",
        text: '{ "mcpServers": { "higsfield": { "url": "<origin>/api/mcp" } } }',
      },
      {
        role: "tool",
        label: "Protocol 2024-11-05",
        text: "Supports initialize, ping, notifications/initialized, tools/list, and authenticated tools/call.",
        status: "CORS enabled",
      },
      {
        role: "assistant",
        text: "Generate revocable keys in /mcp-keys and paste them as a Bearer token in any editor or agent.",
      },
    ],
  },
];

export const MCP_DROPDOWN_PLUGINS = [
  {
    title: "MCP API Keys",
    description: "Create & revoke Bearer keys",
    href: "/mcp-keys",
    tag: "Auth",
  },
  {
    title: "Tool Reference",
    description: "Avatars, images, video & credits",
    href: "/mcp#tools",
    tag: "5 tools",
  },
  {
    title: "Video Studio",
    description: "Animate frames with camera moves",
    href: "/tools/creator/kling-video",
    tag: "Video",
  },
  {
    title: "Plans & Credits",
    description: "Check MCP-enabled packs",
    href: "/pricing",
    tag: "Access",
  },
] as const;

export const MCP_TOOLS = [
  {
    name: "list_avatars",
    cost: "0 credits",
    category: "Read-only",
    summary:
      "Returns your saved avatars with exact IDs, usernames, thumbnails, and reference-image status so agents never guess names.",
    params: "No parameters required",
  },
  {
    name: "generate_images",
    cost: "5 credits / img",
    category: "Avatars",
    summary:
      "Generates 1–6 identity-consistent photos of a saved avatar in parallel using fal-ai/flux-2-pro/edit with its reference attached server-side.",
    params: "avatar_id · scenes[] · aspect_ratio (4:5 | 1:1 | 9:16) · count",
  },
  {
    name: "generate_image",
    cost: "1 credit / img",
    category: "Images",
    summary:
      "Creates 1–4 non-avatar text-to-image visuals from a prompt and mirrors every output to your gallery automatically.",
    params: "prompt · negativePrompt · model (flux | turbo) · count (1–4)",
  },
  {
    name: "generate_video",
    cost: "15 credits / vid",
    category: "Video",
    summary:
      "Generates a 3–8 second AI video or animates an existing public image URL on video-enabled accounts.",
    params: "prompt · model (wan | wan-fast | ltx-2 | seedance-2.0 | veo) · duration · aspectRatio",
  },
  {
    name: "get_credit_balance",
    cost: "0 credits",
    category: "Read-only",
    summary:
      "Reports your current credit balance, plan status, video access flag, and per-tool credit cost table before spending.",
    params: "No parameters required",
  },
] as const;

export const MCP_MODELS = [
  { name: "FLUX 2 Pro", provider: "Avatar Edit" },
  { name: "Seedance 2.0", provider: "Video" },
  { name: "Veo", provider: "Video" },
  { name: "Wan / Wan Fast", provider: "Video" },
  { name: "LTX-2", provider: "Video" },
  { name: "FLUX / Turbo", provider: "Image" },
] as const;

export const MCP_SHOWCASE_PROMPTS = [
  {
    title: "Consistent character shoot",
    meta: "list_avatars → generate_images · 4:5",
    image: "/home/influencer.webp",
    prompt:
      "List my avatars, then generate 4 consistent 4:5 portraits of Maya across a sunlit terrace, espresso bar, city crosswalk, and rooftop at sunset.",
  },
  {
    title: "Editorial concept still",
    meta: "generate_image · flux",
    image: "/home/image.webp",
    prompt:
      "Generate 2 photorealistic studio stills of a sculpted glass perfume bottle resting on wet obsidian stone with warm rim lighting, no text.",
  },
  {
    title: "Still-to-motion clip",
    meta: "get_credit_balance → generate_video · 16:9",
    image: "/home/video.webp",
    prompt:
      "Check my credit balance first. If video access is active, render a 5-second slow dolly-in 16:9 clip using seedance-2.0 of neon rain over wet Tokyo asphalt.",
  },
] as const;

export const MCP_FAQS = [
  {
    question: "What MCP server URL should I paste into my client?",
    answer:
      "Use your current site origin followed by /api/mcp (displayed live at the top of this page and on /mcp-keys). In local development that resolves to http://localhost:<port>/api/mcp; in production it resolves to your active domain.",
  },
  {
    question: "Do I need an API key or OAuth?",
    answer:
      "Claude supports OAuth sign-in from Settings → Connectors (with your OAuth client ID and secret shown on /mcp-keys). Cursor, Claude Code, scripts, and direct HTTP callers can use a personal Bearer API key generated on /mcp-keys.",
  },
  {
    question: "Does generating through MCP cost extra credits?",
    answer:
      "No. MCP calls use the exact same credit balance as the Higsfield web app: 1 credit per generic image (generate_image), 5 credits per consistent avatar photo (generate_images), and 15 credits per video (generate_video). Discovery calls like list_avatars and get_credit_balance are free.",
  },
  {
    question: "Which plans can call MCP tools?",
    answer:
      "Active MCP tool execution requires a plan with MCP access (Professional Pack or Enterprise Pack), and video generation requires video access. Credits are only deducted after a generation succeeds.",
  },
  {
    question: "Why does tools/list succeed without authentication?",
    answer:
      "The MCP server intentionally leaves initialize, ping, notifications/initialized, and tools/list public so connectors can discover schemas before prompting you to authenticate. Every tools/call request requires a valid OAuth token or Bearer API key.",
  },
  {
    question: "How is Claude Code or CLI different from the Claude connector?",
    answer:
      "The web and desktop Claude apps manage connections through Settings → Connectors with OAuth. Claude Code, Cursor, Windsurf, and CLI scripts connect directly to the same /api/mcp Streamable HTTP endpoint using a revocable Bearer token from /mcp-keys.",
  },
  {
    question: "Can I revoke access immediately?",
    answer:
      "Yes. Raw API keys are never stored—only their SHA-256 hashes. Revoking a key on /mcp-keys blocks subsequent requests immediately with no propagation delay.",
  },
] as const;

export function isMcpClientId(value: string | null): value is McpClientId {
  return MCP_CLIENTS.some((client) => client.id === value);
}
