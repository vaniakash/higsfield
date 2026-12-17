/**
 * POST /api/oauth/register
 *
 * RFC 7591 — OAuth 2.0 Dynamic Client Registration.
 * Allows MCP clients like Claude.ai to register a PKCE client automatically
 * when connecting via custom connector URL without manually entering a client_id.
 *
 * Security:
 *   - Every redirect_uri MUST match allowedRedirectUriPrefixes (Claude / Anthropic / localhost)
 *   - PKCE (S256) is still enforced on /oauth/authorize and /api/oauth/token
 */

import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { connectDB } from "@/lib/db";
import { isAllowedRedirectUri } from "@/lib/oauth-config";
import { hashOAuthSecret } from "@/lib/oauth-client";
import { OAuthClient } from "@/models/OAuthClient";

const CORS_HEADERS = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Cache-Control": "no-store",
};

function dcrError(error: string, description: string, status = 400) {
  return NextResponse.json(
    { error, error_description: description },
    { status, headers: CORS_HEADERS }
  );
}

export async function POST(request: NextRequest) {
  let body: {
    client_name?: string;
    redirect_uris?: unknown;
    grant_types?: unknown;
    response_types?: unknown;
    token_endpoint_auth_method?: string;
    scope?: string;
  };

  try {
    body = await request.json();
  } catch {
    return dcrError("invalid_client_metadata", "Request body must be valid JSON.");
  }

  const rawRedirectUris = body.redirect_uris;
  if (!Array.isArray(rawRedirectUris) || rawRedirectUris.length === 0) {
    return dcrError("invalid_redirect_uri", "redirect_uris must be a non-empty array.");
  }

  const redirectUris = rawRedirectUris
    .filter((u): u is string => typeof u === "string")
    .map((u) => u.trim())
    .filter(Boolean);

  if (redirectUris.length !== rawRedirectUris.length || redirectUris.some((u) => !isAllowedRedirectUri(u))) {
    return dcrError(
      "invalid_redirect_uri",
      "One or more redirect_uris are not permitted."
    );
  }

  const requestedAuthMethod = body.token_endpoint_auth_method;
  const authMethod: "none" | "client_secret_post" | "client_secret_basic" =
    requestedAuthMethod === "client_secret_post" || requestedAuthMethod === "client_secret_basic"
      ? requestedAuthMethod
      : "none";

  const clientId = "dcr_" + randomBytes(16).toString("hex");
  const rawSecret = authMethod === "none" ? undefined : "dcrs_" + randomBytes(24).toString("hex");
  const clientName =
    typeof body.client_name === "string" ? body.client_name.trim().slice(0, 100) : "MCP Client";

  await connectDB();
  await OAuthClient.create({
    clientId,
    clientSecretHash: rawSecret ? hashOAuthSecret(rawSecret) : undefined,
    tokenEndpointAuthMethod: authMethod,
    redirectUris,
    clientName,
  });

  console.log(`[oauth/register] Registered DCR client ${clientId} (${clientName}, auth=${authMethod})`);

  return NextResponse.json(
    {
      client_id: clientId,
      ...(rawSecret ? { client_secret: rawSecret, client_secret_expires_at: 0 } : {}),
      client_id_issued_at: Math.floor(Date.now() / 1000),
      client_name: clientName,
      redirect_uris: redirectUris,
      grant_types: ["authorization_code", "refresh_token"],
      response_types: ["code"],
      token_endpoint_auth_method: authMethod,
      scope: "mcp",
    },
    { status: 201, headers: CORS_HEADERS }
  );
}

export async function OPTIONS(request: NextRequest) {
  const reqHeaders = request.headers.get("access-control-request-headers") || "*";
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": reqHeaders,
    },
  });
}
