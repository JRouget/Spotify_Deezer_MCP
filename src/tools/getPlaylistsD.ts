import { z } from "zod";
import { getDeezerLovedTracks } from "../module/deezer/deezerApi.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp";

export function registerGetLovedTracks(server: McpServer) {
    server.registerTool(
        "getLovedTracks",
        {
            description: "use this to recover user's loved tracks playlist",
            inputSchema: {
                userId: z.string().describe("UserId provided to be able to check the user's playlist"),
                limit: z.number().default(10).describe("Use this to limit the number of tracks you'll receive")
            },
            annotations: {
                readOnlyHint: true,
                destructiveHint: false,
                idempotentHint: true
            }
        },
        async ({ userId, limit }) => {
            try {
                const result = await getDeezerLovedTracks(userId, limit);
                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify(result, null, 2)
                        }
                    ]
                };
            } catch (error) {
                return {
                    isError: true,
                    content: [
                        {
                            type: "text",
                            text: `Erreur lors de la récupération des playlists: ${error}`
                        }
                    ]
                }
            };
        }
    );
}