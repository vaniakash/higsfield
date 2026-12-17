/**
 * index.ts — MCP tool registry
 *
 * Single import point for all MCP tools.
 * Exports the full tools/list array and tool executors.
 */

export { listAvatarsDefinition,      executeListAvatars      } from "./list-avatars";
export { generateImagesDefinition,   executeGenerateImages   } from "./generate-images";
export { generateImageDefinition,    executeGenerateImage    } from "./generate-image";
export { generateVideoDefinition,    executeGenerateVideo    } from "./generate-video";
export { getCreditBalanceDefinition, executeGetCreditBalance } from "./get-credit-balance";
export { executeGenerateAvatarPost                           } from "./generate-avatar-post";

import { listAvatarsDefinition }      from "./list-avatars";
import { generateImagesDefinition }   from "./generate-images";
import { generateImageDefinition }    from "./generate-image";
import { generateVideoDefinition }    from "./generate-video";
import { getCreditBalanceDefinition } from "./get-credit-balance";
import type { McpToolDefinition }     from "./types";

/** All tool definitions returned by tools/list */
export const ALL_TOOL_DEFINITIONS: McpToolDefinition[] = [
  listAvatarsDefinition,
  generateImagesDefinition,
  generateImageDefinition,
  generateVideoDefinition,
  getCreditBalanceDefinition,
];

/** Tool names as a union type for exhaustive dispatch */
export type MCP_TOOL_NAME =
  | "list_avatars"
  | "generate_images"
  | "generate_avatar_post"
  | "generate_image"
  | "generate_video"
  | "get_credit_balance";

export type { McpToolDefinition, McpCallToolResult, McpUserContext } from "./types";
