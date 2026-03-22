import { create } from 'zustand';

interface QueueState {
  queue: string[];
  addToQueue: (id: string) => void;
  removeFromQueue: (id: string) => void;
  nextSong: () => void;
  current: string | null;
}

export const useQueueStore = create<QueueState>((set, get) => ({
  queue: [],
  current: null,
  addToQueue: (id) => set((s) => ({ queue: [...s.queue, id] })),
  removeFromQueue: (id) => set((s) => ({ queue: s.queue.filter((q) => q !== id) })),
  nextSong: () => {
    const [next, ...rest] = get().queue;
    set({ current: next || null, queue: rest });
  },
}));
