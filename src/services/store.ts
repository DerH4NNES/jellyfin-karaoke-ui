import { create } from 'zustand';
import { jellyfinLogin, getSongs } from '../services/jellyfin';
import type { JellyfinAuth } from '../services/jellyfin';

interface AuthState {
  user: JellyfinAuth | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

function loadUser(): JellyfinAuth | null {
  const token = localStorage.getItem('jellyfin_token');
  const userId = localStorage.getItem('jellyfin_userId');
  if (token && userId) return { accessToken: token, userId };
  return null;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: loadUser(),
  login: async (username, password) => {
    const user = await jellyfinLogin(username, password);
    localStorage.setItem('jellyfin_token', user.accessToken);
    localStorage.setItem('jellyfin_userId', user.userId);
    set({ user });
  },
  logout: () => {
    localStorage.removeItem('jellyfin_token');
    localStorage.removeItem('jellyfin_userId');
    set({ user: null });
  },
}));

interface SongState {
  songs: any[];
  fetchSongs: (token: string) => Promise<void>;
}

export const useSongStore = create<SongState>((set) => ({
  songs: [],
  fetchSongs: async (token) => {
    const songs = await getSongs(token);
    set({ songs });
  },
}));
