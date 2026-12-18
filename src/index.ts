import http from "node:http";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { getAuthUrl, exchangeCodeForTokens } from "./module/auth/spotifyAuth.js";
import { registerGetProfile } from "./tools/getProfile.js";
import { registerGetLovedTracks } from "./tools/getPlaylistsD.js";

try {
    process.loadEnvFile();
} catch (error) {
    console.log(`.env hasn't load properly (or there is no .env): ${error}`);
}

export function createServer() {
    const server = new McpServer({
        name: "Spotify-Deezer",
        version: "1.0.0"
    });
    registerGetProfile(server);
    registerGetLovedTracks(server);
    return server;
}

let pendingState: string | null = null;

const httpServer = http.createServer(async (req, res) => {
    const requestUrl = new URL(req.url ?? "/", "http://127.0.0.1:3000");
    if (requestUrl.pathname === "/mcp") {
        try{
            const server = createServer();
            const transport = new StreamableHTTPServerTransport({
                sessionIdGenerator: undefined
            });

            res.on("close", () => {
                transport.close();
                server.close();
            });

            await server.connect(transport);
            await transport.handleRequest(req, res);
        } catch (error) {
            if (!res.headersSent) {
                res.writeHead(500, { "Content-type": "text/plain" });
                res.end("Internal server error");
            };
        }
    } else if (requestUrl.pathname === "/auth/spotify") {
        const { url, state } = getAuthUrl();
        pendingState = state;
        res.writeHead(302, { Location: url });
        res.end();
    } else if (requestUrl.pathname === "/callback/spotify") {
        const code = requestUrl.searchParams.get("code");
        const state = requestUrl.searchParams.get("state");
        if (!code || state !== pendingState) {
            res.writeHead(400, { "Content-type": "text/plain" });
            res.end("Missing code or invalid state");
        } else {
            try {
                pendingState = null;
                await exchangeCodeForTokens(code);
                res.writeHead(200, { "Content-type": "text/plain" });
                res.end("Connected to Spotify");
            } catch (error) {
                res.writeHead(500, { "Content-type": "text/plain" });
                res.end(`Internal server error: ${error}`);
            };
        };
    } else {
        res.writeHead(404, { "Content-type": "text/plain" });
        res.end("Not Found")
    };
});

httpServer.listen(3000, "127.0.0.1", () => {
    console.log("Server listens on http://127.0.0.1:3000/auth/spotify");
});