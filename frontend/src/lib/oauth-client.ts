import { createHash } from "crypto";
import { connectDB } from "@/lib/db";
import { OAUTH_CONFIG, isAllowedRedirectUri } from "@/lib/oauth-config";
import { OAuthClient } from "@/models/OAuthClient";

export interface ResolvedOAuthClient {
  clientId: string;
  isStatic: boolean;
  tokenEndpointAuthMethod: "none" | "client_secret_post" | "client_secret_basic";
  clientSecretHash?: string;
  redirectUris?: string[];
}

export function hashOAuthSecret(secret: string): string {
  return createHash("sha256").update(secret).digest("hex");
}

/**
 * Resolves either the built-in static OAuth client (from env vars) or a
 * dynamically registered client created via /api/oauth/register (RFC 7591).
 */
export async function resolveOAuthClient(
  clientId: string
): Promise<ResolvedOAuthClient | null> {
  if (!clientId) return null;

  if (clientId === OAUTH_CONFIG.clientId) {
    return {
      clientId,
      isStatic: true,
      tokenEndpointAuthMethod: "client_secret_post",
    };
  }

  await connectDB();
  const doc = await OAuthClient.findOne({ clientId }).lean();
  if (!doc) return null;

  return {
    clientId: doc.clientId,
    isStatic: false,
    tokenEndpointAuthMethod: doc.tokenEndpointAuthMethod,
    clientSecretHash: doc.clientSecretHash,
    redirectUris: doc.redirectUris,
  };
}

/**
 * Validates that a redirect_uri is allowed globally AND matches the client's
 * registered redirect_uris (when dynamically registered).
 */
export function isRedirectUriValidForClient(
  client: ResolvedOAuthClient,
  redirectUri: string
): boolean {
  if (!isAllowedRedirectUri(redirectUri)) return false;
  if (client.isStatic) return true;
  return (client.redirectUris ?? []).includes(redirectUri);
}
