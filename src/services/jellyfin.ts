// Fetch lyrics for a song via REST endpoint
export async function fetchLyrics(songId: string, token: string) {
  const url = `${JELLYFIN_URL}/Audio/${songId}/Lyrics?api_key=${token}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch lyrics');
  const text = await res.text();
  try {
    // Try to parse as JSON (structured lyrics)
    return JSON.parse(text);
  } catch {
    // Fallback: treat as plain text
    return text;
  }
}
import { Jellyfin } from '@jellyfin/sdk';
import { getUserApi, getItemsApi } from '@jellyfin/sdk/lib/utils/api';
import { UserLibraryApi } from '@jellyfin/sdk/lib/generated-client/api/user-library-api';

const JELLYFIN_URL = import.meta.env.VITE_JELLYFIN_URL || 'http://localhost:8096';

export interface JellyfinAuth {
  accessToken: string;
  userId: string;
}

const jellyfin = new Jellyfin({
  clientInfo: { name: 'Karaoke', version: '1.0.0' },
  deviceInfo: { name: 'Web', id: 'karaoke-web' },
});
const api = jellyfin.createApi(JELLYFIN_URL);

// Favoriten (API: markFavoriteItem, unmarkFavoriteItem, getItems mit isFavorite)
export async function getFavoriteSongs(token: string, userId: string) {
  api.accessToken = token;
  const res = await getItemsApi(api).getItems({
    userId,
    includeItemTypes: ['Audio'],
    isFavorite: true,
    recursive: true,
    enableUserData: true,
    limit: 60,
  });
  return res.data.Items;
}

export async function markSongFavorite(token: string, userId: string, itemId: string) {
  api.accessToken = token;
  const userLibApi = new UserLibraryApi(api.configuration, undefined, api.axiosInstance);
  return userLibApi.markFavoriteItem({ itemId, userId });
}

export async function unmarkSongFavorite(token: string, userId: string, itemId: string) {
  api.accessToken = token;
  const userLibApi = new UserLibraryApi(api.configuration, undefined, api.axiosInstance);
  return userLibApi.unmarkFavoriteItem({ itemId, userId });
}

// Zuletzt gespielt (API: getItems mit sortBy: DatePlayed)
export async function getRecentlyPlayedSongs(token: string, userId: string) {
  api.accessToken = token;
  const res = await getItemsApi(api).getItems({
    userId,
    includeItemTypes: ['Audio'],
    sortBy: ['DatePlayed'],
    sortOrder: ['Descending'],
    recursive: true,
    enableUserData: true,
    limit: 60,
  });
  return res.data.Items;
}
// Schnelle Suche für Songs und Playlists
export async function searchItems(token: string, searchTerm: string) {
  api.accessToken = token;
  // Suche nur Songs (Audio) mit searchTerm
  const songsRes = await getItemsApi(api).getItems({
    searchTerm,
    includeItemTypes: ['Audio'],
    recursive: true,
    limit: 12,
  });
  return (songsRes.data.Items || []).map((s: any) => ({ ...s, _type: 'song' }));
}
export async function getPlaylistSongs(playlistId: string, token: string) {
  api.accessToken = token;
  const res = await getItemsApi(api).getItems({ parentId: playlistId });
  return res.data.Items;
}
export async function getPlaylists(token: string) {
  api.accessToken = token;
  // Hole alle Playlists (Type: Playlist)
  const res = await getItemsApi(api).getItems({
    includeItemTypes: ['Playlist'],
    recursive: true,
  });
  return res.data.Items;
}


export async function jellyfinLogin(username: string, password: string): Promise<JellyfinAuth> {
  const res = await getUserApi(api).authenticateUserByName({
    authenticateUserByName: { Username: username, Pw: password },
  });
  api.accessToken = res.data.AccessToken ?? '';
  return {
    accessToken: res.data.AccessToken ?? '',
    userId: res.data.User?.Id ?? '',
  };
}

export async function getSongs(token: string) {
  api.accessToken = token;
  const res = await getItemsApi(api).getItems({
    includeItemTypes: ['Audio'],
    recursive: true,
  });
  return res.data.Items;
}

export async function getSongDetails(id: string, token: string) {
  api.accessToken = token;
  // getItems mit id-Filter, da getItem nicht existiert
  const res = await getItemsApi(api).getItems({ ids: [id] });
  return res.data.Items?.[0] ?? null;
}
export function getSongStreamUrl(id: string, token: string) {
  api.accessToken = token;
  return `${JELLYFIN_URL}/Items/${id}/Download?api_key=${token}`;
}
