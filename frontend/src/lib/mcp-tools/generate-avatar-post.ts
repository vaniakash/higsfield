/**
 * generate-avatar-post.ts — Legacy MCP tool alias: generate_avatar_post
 *
 * Kept for backwards compatibility if an existing Claude session invokes
 * `generate_avatar_post`. Resolves `avatarName` for the authenticated user and
 * delegates directly to `executeGenerateImages` (fal-ai/flux-2-pro/edit) so
 * there is only a single avatar-generation pipeline.
 */

import { connectDB } from "@/lib/db";
import { UserAvatar } from "@/models/UserAvatar";
import { getUserAvatarSummaries } from "./list-avatars";
import { executeGenerateImages } from "./generate-images";
import type { McpCallToolResult, McpUserContext } from "./types";

interface GenerateAvatarPostInput {
  avatarName: string;
  prompt: string;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function executeGenerateAvatarPost(
  input: GenerateAvatarPostInput,
  user: McpUserContext
): Promise<McpCallToolResult> {
  await connectDB();

  const rawName = typeof input.avatarName === "string" ? input.avatarName.trim() : "";
  const searchName = rawName.replace(/^@/, "").trim();

  if (!searchName) {
    const availableAvatars = await getUserAvatarSummaries(user.email);
    return {
      isError: true,
      content: [{
        type: "text",
        text: JSON.stringify(
          {
            error: "avatarName is required. Call list_avatars first.",
            available_avatars: availableAvatars,
          },
          null,
          2
        ),
      }],
    };
  }

  const escaped = escapeRegExp(searchName);
  const avatar = await UserAvatar.findOne({
    userEmail: user.email,
    $or: [
      { name: { $regex: new RegExp(`^${escaped}$`, "i") } },
      { username: { $regex: new RegExp(`^@?${escaped}$`, "i") } },
    ],
  })
    .select("_id")
    .lean();

  if (!avatar) {
    const availableAvatars = await getUserAvatarSummaries(user.email);
    return {
      isError: true,
      content: [{
        type: "text",
        text: JSON.stringify(
          {
            error: `Avatar "${input.avatarName}" not found in your saved avatars.`,
            available_avatars: availableAvatars,
          },
          null,
          2
        ),
      }],
    };
  }

  return executeGenerateImages(
    {
      avatar_id: avatar._id.toString(),
      scenes: [input.prompt],
      aspect_ratio: "4:5",
      count: 1,
    },
    user
  );
}
