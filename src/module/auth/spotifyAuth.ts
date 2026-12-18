import { saveTokens, SpotifyToken, isTokenExpired, loadTokens } from "../../tokenStore.js";

export function getAuthUrl(): { url: string; state: string } {
    const state = crypto.randomUUID();
    const params = new URLSearchParams({
        response_type: "code",
        client_id: process.env.SPOTIFY_CLIENT_ID!,
        scope: "user-library-read user-library-modify",
        redirect_uri: "http://127.0.0.1:3000/callback/spotify",
        state
    });
    return {
        url: `https://accounts.spotify.com/authorize?${params.toString()}`, 
        state
    };
};

export async function exchangeCodeForTokens(code: string): Promise<SpotifyToken> {
    const body = new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: "http://127.0.0.1:3000/callback/spotify"
    });
    const credentials = Buffer.from(
        `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
    ).toString("base64");

    const response = await fetch("https://accounts.spotify.com/api/token", {
        method: "POST",
        headers: {
            "Authorization": `Basic ${credentials}`,
            "Content-type": "application/x-www-form-urlencoded",
        },
        body: body
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Spotify refused ${response.status} : ${errorText}`);
    }

    const data = await response.json();

    const tokens: SpotifyToken = {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expire_at: Date.now() + data.expires_in * 1000,
        scope: data.scope
    };

    await saveTokens(tokens);
    return tokens;
};

export async function refreshToken(): Promise<SpotifyToken> {
    const refreshTokens = await loadTokens();

    const credentials = Buffer.from(
        `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
    ).toString("base64");

    if (!refreshTokens?.refresh_token) {
        throw new Error("No refresh token stored, connect before trying to refresh");
    };
    
    const body = new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: refreshTokens.refresh_token,
    });

    const response = await fetch("https://accounts.spotify.com/api/token", {
        method: "POST",
        headers: {
            "Authorization": `Basic ${credentials}`,
            "Content-type": "application/x-www-form-urlencoded"
        },
        body: body
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Request refused ${response.status} : ${errorText}`);
    };

    const data = await response.json();

    const tokens: SpotifyToken = {
        access_token: data.access_token,
        refresh_token: data.refresh_token ?? refreshTokens?.refresh_token,
        expire_at: Date.now() + data.expires_in * 1000,
        scope: data.scope
    }

    await saveTokens(tokens);
    return tokens
};

export async function getRefreshedAccessToken(): Promise<string> {
    const tokens = await loadTokens();

    if (!tokens) {
        throw new Error("No token stored");
    } else if (isTokenExpired(tokens) === true) {
        const refreshedToken = await refreshToken();
        return refreshedToken.access_token;
    } else {
        return tokens.access_token!;
    };
};
