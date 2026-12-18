import { getRefreshedAccessToken } from "../auth/spotifyAuth.js"

export async function getProfile() {
    const token = await getRefreshedAccessToken();

    const response = await fetch("https://api.spotify.com/v1/me", {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Erreur lors de l'Authentification ${response.status}:${errorText}`);
    };

    const data = await response.json();

    return data;
};