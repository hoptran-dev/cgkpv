import type { HourId, LiturgyHourDeck, PresentationSyncPayload, TvDisplaySettings } from '../types/liturgy';

const CHANNEL_NAME = 'kpv-tv-presenter-sync-v1';
const STORAGE_LIVE_KEY = 'kpv-tv-live-state-v1';
const STORAGE_DECKS_KEY = 'kpv-tv-custom-decks-v1';
const STORAGE_SETTINGS_KEY = 'kpv-tv-settings-v1';

export function broadcastLiveState(payload: PresentationSyncPayload): void {
  try {
    localStorage.setItem(STORAGE_LIVE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota/private-mode storage errors
  }

  if (typeof BroadcastChannel !== 'undefined') {
    try {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      ch.postMessage(payload);
      ch.close();
    } catch {
      // BroadcastChannel unavailable in some sandbox contexts
    }
  }
}

export function loadLastLiveState(): PresentationSyncPayload | null {
  try {
    const raw = localStorage.getItem(STORAGE_LIVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PresentationSyncPayload;
    if (parsed && typeof parsed.slideIndex === 'number' && parsed.settings) {
      return parsed;
    }
  } catch {
    return null;
  }
  return null;
}

export function subscribeLiveState(
  onUpdate: (payload: PresentationSyncPayload) => void,
): () => void {
  let channel: BroadcastChannel | null = null;

  if (typeof BroadcastChannel !== 'undefined') {
    try {
      channel = new BroadcastChannel(CHANNEL_NAME);
      channel.onmessage = (event: MessageEvent<PresentationSyncPayload>) => {
        if (event.data && typeof event.data.slideIndex === 'number') {
          onUpdate(event.data);
        }
      };
    } catch {
      channel = null;
    }
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_LIVE_KEY || !event.newValue) return;
    try {
      const parsed = JSON.parse(event.newValue) as PresentationSyncPayload;
      if (parsed && typeof parsed.slideIndex === 'number') {
        onUpdate(parsed);
      }
    } catch {
      // Ignore malformed JSON
    }
  };

  window.addEventListener('storage', handleStorage);

  return () => {
    window.removeEventListener('storage', handleStorage);
    if (channel) {
      try {
        channel.close();
      } catch {
        // Ignore close errors
      }
    }
  };
}

export function saveCustomDecks(decks: Partial<Record<HourId, LiturgyHourDeck>>): void {
  try {
    localStorage.setItem(STORAGE_DECKS_KEY, JSON.stringify(decks));
  } catch {
    // Ignore storage errors
  }
}

export function loadCustomDecks(): Partial<Record<HourId, LiturgyHourDeck>> {
  try {
    const raw = localStorage.getItem(STORAGE_DECKS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<Record<HourId, LiturgyHourDeck>>;
  } catch {
    return {};
  }
}

export function saveTvSettings(settings: TvDisplaySettings): void {
  try {
    localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}

export function loadTvSettings(fallback: TvDisplaySettings): TvDisplaySettings {
  try {
    const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<TvDisplaySettings>;
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}
