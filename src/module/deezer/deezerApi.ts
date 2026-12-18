export async function getDeezerLovedTracks(userId: string, limit: number) {
    const response = await fetch(`https://api.deezer.com/user/${userId}/playlists/`, {
        method: "GET",
        headers: {},
    });

    if(!response.ok) {
        throw new Error(`Error: ${response.status}:${response.text}`)
    }

    const data = await response.json();

    if (data.error) {
        throw new Error(data.error.message);
    };

    interface DeezerPlaylist {
            id: number;
            title: string;
            is_loved_track: boolean;
        };

    const playlists = data.data as DeezerPlaylist[];
    const lovedTrack = playlists.find((p) => p.is_loved_track === true);

    if (!lovedTrack) {
        throw new Error("Loved Track playlist not found (or private)");
    };

    const tracksResponse = await fetch(`https://api.deezer.com/playlist/${lovedTrack.id}/tracks?limit=${limit}`, {
        method: "GET",
        headers: {}
    });

    if(!tracksResponse.ok) {
        throw new Error(`Error: ${tracksResponse.status}:${tracksResponse.text}`)
    }

    const tracksData = await tracksResponse.json();

    if (tracksData.error) {
        throw new Error(tracksData.error.message);
    };

    interface DeezerTrack {
        title: string;
        artist: {
            name: string;
        }
    };

    const rawTracks = tracksData.data as DeezerTrack[];
    return rawTracks.map((track) => ({ title: track.title, artist: track.artist.name }));

};

