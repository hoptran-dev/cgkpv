import { useEffect, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { BUILTIN_LITURGY_HOURS, DEFAULT_TV_SETTINGS } from '../data/liturgyLibrary';
import type { PresentationSyncPayload } from '../types/liturgy';
import { loadLastLiveState, subscribeLiveState } from '../utils/tvSync';
import { TvDisplayCanvas } from './TvDisplayCanvas';

export function TvWindowView() {
  const [payload, setPayload] = useState<PresentationSyncPayload>(() => {
    const saved = loadLastLiveState();
    if (saved) return saved;
    const defaultDeck = BUILTIN_LITURGY_HOURS['kinh-sang'];
    return {
      hourId: defaultDeck.id,
      hourName: defaultDeck.name,
      feastTitle: defaultDeck.feastTitle,
      slideIndex: 0,
      totalSlides: defaultDeck.slides.length,
      slide: defaultDeck.slides[0] ?? null,
      settings: DEFAULT_TV_SETTINGS,
      timestamp: Date.now(),
    };
  });

  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    document.title = `${payload.hourName} — Màn hình Tivi`;
  }, [payload.hourName]);

  useEffect(() => {
    const unsubscribe = subscribeLiveState((next) => {
      setPayload(next);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be restricted in iframe environments
    }
  };

  useEffect(() => {
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, []);

  return (
    <main className="relative flex h-screen w-screen items-center justify-center overflow-hidden bg-[#07080A]">
      <div className="w-full max-w-[177.78vh]">
        <TvDisplayCanvas
          hourId={payload.hourId}
          hourName={payload.hourName}
          feastTitle={payload.feastTitle}
          slide={payload.slide}
          slideIndex={payload.slideIndex}
          totalSlides={payload.totalSlides}
          settings={payload.settings}
        />
      </div>

      {/* Completely hidden until mouse moves into the bottom-right corner */}
      <div className="group/tv-corner fixed right-0 bottom-0 z-20 p-5">
        <button
          type="button"
          onClick={toggleFullscreen}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/20 bg-[#111215]/85 px-4 py-2 text-xs font-medium text-white opacity-0 backdrop-blur-sm transition-opacity duration-200 hover:bg-[#1E2025] group-hover/tv-corner:opacity-100 focus-visible:opacity-100"
        >
          {isFullscreen ? (
            <>
              <Minimize2 className="h-4 w-4" aria-hidden="true" />
              <span>Thu nhỏ (Esc)</span>
            </>
          ) : (
            <>
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
              <span>Phóng toàn màn hình TV (F11)</span>
            </>
          )}
        </button>
      </div>
    </main>
  );
}
