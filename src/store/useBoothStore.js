import { create } from 'zustand';
import { SESSION_CONFIG, LAYOUTS } from '../config';

/**
 * Zustand store managing the global kiosk state.
 * Shared across screens: frame layout, theme choice, camera captures, filters, sticker decorations, and session timer.
 */
export const useBoothStore = create((set, get) => ({
  // Frame Layout: '1' (4-pose strip), '2' (4-pose 2x2 grid), '3' (2-pose split), '4' (2-pose portrait)
  layout: '1',
  setLayout: (layoutId) => {
    const layoutObj = LAYOUTS.find((l) => l.id === layoutId) || LAYOUTS[0];
    const initialPhotos = Array(layoutObj.photoCount).fill(null);
    set({
      layout: layoutId,
      photos: initialPhotos,
      activeSlotIndex: 0,
    });
  },

  // Theme state: defaults to 'ohana'
  theme: 'ohana',
  setTheme: (themeId) => {
    // Also update document root attribute so CSS variables apply immediately
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', themeId);
    }
    set({ theme: themeId });
  },

  // Active filter state: 'none', 'bw', 'vintage', 'cool', 'warm'
  filter: 'none',
  setFilter: (filterId) => set({ filter: filterId }),

  // Captured photos [photo0, photo1, ...] matching layout.photoCount (2 or 4)
  photos: [null, null, null, null],
  activeSlotIndex: 0,
  setActiveSlotIndex: (index) => set({ activeSlotIndex: index }),

  setPhoto: (index, dataUrl) => {
    set((state) => {
      const nextPhotos = [...state.photos];
      nextPhotos[index] = dataUrl;
      // Auto-advance to next empty slot if available
      let nextSlot = nextPhotos.findIndex((p) => p === null);
      if (nextSlot === -1) nextSlot = nextPhotos.length - 1;
      return { photos: nextPhotos, activeSlotIndex: nextSlot };
    });
  },

  clearPhoto: (index) => {
    set((state) => {
      const nextPhotos = [...state.photos];
      nextPhotos[index] = null;
      return { photos: nextPhotos, activeSlotIndex: index };
    });
  },

  resetPhotos: () => {
    const { layout } = get();
    const layoutObj = LAYOUTS.find((l) => l.id === layout) || LAYOUTS[0];
    set({
      photos: Array(layoutObj.photoCount).fill(null),
      activeSlotIndex: 0,
    });
  },

  // Placed stickers / decorations for the decorate stage
  stickers: [],
  addSticker: (stickerData) => {
    set((state) => {
      const newSticker = {
        id: `sticker-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        x: 120,
        y: 150 + state.stickers.length * 20,
        width: 80,
        height: 80,
        rotation: 0,
        zIndex: state.stickers.length + 1,
        ...stickerData,
      };
      return { stickers: [...state.stickers, newSticker] };
    });
  },

  updateSticker: (id, updates) => {
    set((state) => ({
      stickers: state.stickers.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    }));
  },

  removeSticker: (id) => {
    set((state) => ({
      stickers: state.stickers.filter((s) => s.id !== id),
    }));
  },

  bringStickerToFront: (id) => {
    set((state) => {
      const maxZ = Math.max(0, ...state.stickers.map((s) => s.zIndex || 0)) + 1;
      return {
        stickers: state.stickers.map((s) => (s.id === id ? { ...s, zIndex: maxZ } : s)),
      };
    });
  },

  clearStickers: () => set({ stickers: [] }),

  // Session timer state
  sessionSeconds: SESSION_CONFIG.DURATION_SECONDS,
  isSessionModalOpen: false,
  graceSeconds: SESSION_CONFIG.GRACE_PERIOD_SECONDS,

  decrementSessionTimer: () => {
    const { sessionSeconds, isSessionModalOpen, graceSeconds } = get();

    if (!isSessionModalOpen) {
      if (sessionSeconds > 1) {
        set({ sessionSeconds: sessionSeconds - 1 });
      } else {
        // Trigger "Still there?" modal
        set({ sessionSeconds: 0, isSessionModalOpen: true, graceSeconds: SESSION_CONFIG.GRACE_PERIOD_SECONDS });
      }
    } else {
      // Grace period counting down
      if (graceSeconds > 1) {
        set({ graceSeconds: graceSeconds - 1 });
      } else {
        // Expired completely -> hard reset
        get().resetSession();
      }
    }
  },

  keepSessionAlive: () => {
    set({
      sessionSeconds: SESSION_CONFIG.DURATION_SECONDS,
      isSessionModalOpen: false,
      graceSeconds: SESSION_CONFIG.GRACE_PERIOD_SECONDS,
    });
  },

  // Complete reset to clean kiosk state
  resetSession: () => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', 'ohana');
    }
    set({
      layout: '1',
      theme: 'ohana',
      filter: 'none',
      photos: [null, null, null, null],
      activeSlotIndex: 0,
      stickers: [],
      sessionSeconds: SESSION_CONFIG.DURATION_SECONDS,
      isSessionModalOpen: false,
      graceSeconds: SESSION_CONFIG.GRACE_PERIOD_SECONDS,
    });
  },
}));
