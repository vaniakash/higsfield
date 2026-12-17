/**
 * list-avatars.ts — MCP tool: list_avatars
 *
 * Returns the authenticated user's OWN saved avatars from MongoDB:
 *   [{ id, name, thumbnail_url, username, has_reference_image }]
 * No credits consumed.
 */

import { connectDB } from "@/lib/db";
import { UserAvatar } from "@/models/UserAvatar";
import type { McpToolDefinition, McpCallToolResult, McpUserContext } from "./types";

export interface McpAvatarSummary {
  id: string;
  name: string;
  username: string;
  thumbnail_url: string | null;
  has_reference_image: boolean;
}

export async function getUserAvatarSummaries(userEmail: string): Promise<McpAvatarSummary[]> {
  await connectDB();

  const avatars = await UserAvatar.find({ userEmail })
    .sort({ createdAt: 1 })
    .select("_id clientId name username baseImage")
    .lean();

  return avatars.map((a) => {
    const thumb = a.baseImage?.trim() || null;
    return {
      id: a._id.toString(),
      name: a.name,
      username: a.username,
      thumbnail_url: thumb,
      has_reference_image: Boolean(thumb),
    };
  });
}

// ── Tool definition ────────────────────────────────────────────────────────────

export const listAvatarsDefinition: McpToolDefinition = {
  name: "list_avatars",
  description:
    "Always call list_avatars first before calling generate_images. " +
    "Returns the authenticated user's saved avatars as [{ id, name, thumbnail_url }]. " +
    "Use this to map a requested name (e.g. 'Maya', 'Ava') to a real avatar_id instead of guessing. " +
    "If the requested avatar is not in this list, tell the user to create one at https://www.fanique.in/avatar. " +
    "No credits required.",
  inputSchema: {
    type: "object",
    properties: {},
    required: [],
    additionalProperties: false,
  },
};

// ── Tool handler ──────────────────────────────────────────────────────────────

export async function executeListAvatars(
  _input: Record<string, never>,
  user: McpUserContext
): Promise<McpCallToolResult> {
  const avatars = await getUserAvatarSummaries(user.email);

  if (avatars.length === 0) {
    return {
      content: [{
        type: "text",
        text: JSON.stringify(
          {
            avatars: [],
            message:
              "You have no saved avatars yet. Create one with a reference photo at https://www.fanique.in/avatar first, then call list_avatars again.",
          },
          null,
          2
        ),
      }],
    };
  }

  return {
    content: [{
      type: "text",
      text: JSON.stringify(
        {
          avatars,
          instructions:
            "Pass the avatar's 'id' as avatar_id when calling generate_images. Never call generate_images without a valid avatar_id.",
        },
        null,
        2
      ),
    }],
  };
}
