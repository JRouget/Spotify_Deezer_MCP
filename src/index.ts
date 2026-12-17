import http from "node:http";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";

function createServer() {
    const server = new McpServer({
        name: "Spotify-Deezer",
        version: "1.0.0"
    });
    return server;
}

const httpServer = http.createServer(async (req, res) => {
    if (req.url === "/mcp") {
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
    } else {
        res.writeHead(404, { "Content-type": "text/plain" });
        res.end("Not Found")
    };
});

httpServer.listen(3000, () => {
    console.log("Server listens on http://localhost:3000/mcp");
});