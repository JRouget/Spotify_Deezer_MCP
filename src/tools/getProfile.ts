import { McpServer } from "@modelcontextprotocol/sdk/server/mcp";
import { getProfile } from "../module/spotify/spotifyApi.js";

export function registerGetProfile(server: McpServer) {
    server.registerTool(
    "getProfile",
        {
            description: "use this to recover user's profile name before permorming action to unsure acting on the right user",
            annotations: {
                readOnlyHint: true,
                destructiveHint: false,
                idempotentHint: false
            }
        },
        async () => {
            try {
                const profile = await getProfile();
                return {
                    content: 
                    [
                        {
                            type: "text",
                            text: JSON.stringify(profile, null, 2)
                        }
                    ]   
                };
            } catch (error) {
                return {
                    isError: true,
                    content: [
                        {
                            type: "text",
                            text: "User is not connected"
                        }
                    ]
                };
            }
        }
    );
};