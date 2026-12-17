import fs from "node:fs/promises"
import path from "node:path"

export interface SpotifyToken {
    access_token: string;
    refresh_token: string;
    expire_at: number;
    scope?: string;
};

export async function saveTokens(tokens: SpotifyToken) {
    const path = "tokens.json";
    const token = JSON.stringify(tokens, null, 2);
    await fs.writeFile(path, token);
};

export async function loadTokens(): Promise<SpotifyToken | null> {
    try {
        const path = "tokens.json";
        const content = await fs.readFile(path, "utf-8")
        return JSON.parse(content);
    } catch (error) {
        return null;
    };
};

export function isTokenExpired(tokens: SpotifyToken): boolean {
    return Date.now() >= tokens.expire_at - 60_000;
};