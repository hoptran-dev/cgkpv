import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  Moon,
  Palette,
  Pencil,
} from 'lucide-react';
import {
  BUILTIN_LITURGY_HOURS,
  DEFAULT_TV_SETTINGS,
  HOUR_ORDER,
} from './data/liturgyLibrary';
import type {
  HourId,
  LiturgicalSeason,
  LiturgyHourDeck,
  LiturgySlide,
  PresentationSyncPayload,
  RgbColor,
  TvDisplaySettings,
  TvFontFamily,
  TvFontSize,
  TvScreenState,
  TvTheme,
} from './types/liturgy';
import {
  clampRgbChannel,
  CUSTOM_TV_COLOR_SWATCHES,
  hexToRgb,
  normalizeRgb,
  rgbToCss,
  rgbToHex,
} from './utils/colorContrast';
import {
  clampSlideIndex,
  formatSlideCounter,
  getNextSlideIndex,
  getPrevSlideIndex,
} from './utils/liturgyParser';
import {
  broadcastLiveState,
  loadCustomDecks,
  loadTvSettings,
  saveCustomDecks,
  saveTvSettings,
} from './utils/tvSync';
import { HeaderBar } from './components/HeaderBar';
import { ImportKpvModal } from './components/ImportKpvModal';
import { SlideEditorModal } from './components/SlideEditorModal';
import { SlideSidebar } from './components/SlideSidebar';
import { TvDisplayCanvas } from './components/TvDisplayCanvas';
import { TvWindowView } from './components/TvWindowView';

export default function App() {
  const isTvWindowMode = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('mode') === 'tv';
  }, []);

  if (isTvWindowMode) {
    return <TvWindowView />;
  }

  return <PresenterWorkspace />;
}

function PresenterWorkspace() {
  const [customDecks, setCustomDecks] = useState<Partial<Record<HourId, LiturgyHourDeck>>>(() =>
    loadCustomDecks(),
  );
  const [activeHourId, setActiveHourId] = useState<HourId>('kinh-sang');
  const [slideIndex, setSlideIndex] = useState<number>(0);
  const [settings, setSettings] = useState<TvDisplaySettings>(() =>
    loadTvSettings(DEFAULT_TV_SETTINGS),
  );

  // Modals & Overlays
  const [addSlideModalOpen, setAddSlideModalOpen] = useState(false);
  const [editorState, setEditorState] = useState<{
    open: boolean;
    mode: 'edit' | 'create';
    targetIndex: number;
  }>({ open: false, mode: 'create', targetIndex: 0 });
  const [isDirectFullscreen, setIsDirectFullscreen] = useState(false);

  const decks = useMemo(() => {
    const merged: Record<HourId, LiturgyHourDeck> = { ...BUILTIN_LITURGY_HOURS };
    for (const id of HOUR_ORDER) {
      if (customDecks[id]) {
        merged[id] = customDecks[id]!;
      }
    }
    return merged;
  }, [customDecks]);

  const activeDeck = decks[activeHourId] ?? decks['kinh-sang'];
  const safeSlideIndex = clampSlideIndex(slideIndex, activeDeck.slides.length);
  const currentSlide = activeDeck.slides[safeSlideIndex] ?? null;
  const nextSlide = activeDeck.slides[safeSlideIndex + 1] ?? null;

  // Broadcast live state to dedicated TV window whenever active slide or TV settings change
  useEffect(() => {
    const payload: PresentationSyncPayload = {
      hourId: activeDeck.id,
      hourName: activeDeck.name,
      feastTitle: activeDeck.feastTitle,
      slideIndex: safeSlideIndex,
      totalSlides: activeDeck.slides.length,
      slide: currentSlide,
      settings,
      timestamp: Date.now(),
    };
    broadcastLiveState(payload);
  }, [activeDeck, safeSlideIndex, currentSlide, settings]);

  useEffect(() => {
    saveTvSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveCustomDecks(customDecks);
  }, [customDecks]);

  const updateSettings = useCallback((patch: Partial<TvDisplaySettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleSelectHour = useCallback((hourId: HourId) => {
    setActiveHourId(hourId);
    setSlideIndex(0);
    setSettings((prev) => ({ ...prev, screenState: 'live' }));
  }, []);

  const handlePrevSlide = useCallback(() => {
    setSlideIndex((prev) => getPrevSlideIndex(prev, activeDeck.slides.length));
    setSettings((prev) => (prev.screenState !== 'live' ? { ...prev, screenState: 'live' } : prev));
  }, [activeDeck.slides.length]);

  const handleNextSlide = useCallback(() => {
    setSlideIndex((prev) => getNextSlideIndex(prev, activeDeck.slides.length));
    setSettings((prev) => (prev.screenState !== 'live' ? { ...prev, screenState: 'live' } : prev));
  }, [activeDeck.slides.length]);

  const enterDirectFullscreen = useCallback(async () => {
    setIsDirectFullscreen(true);
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Fallback gracefully to in-viewport fullscreen overlay when OS fullscreen is blocked
    }
  }, []);

  const exitDirectFullscreen = useCallback(async () => {
    setIsDirectFullscreen(false);
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen exit errors
    }
  }, []);

  // Lock page scrolling during fullscreen presentation so no browser scrollbar appears (Hình 3)
  useEffect(() => {
    if (!isDirectFullscreen) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [isDirectFullscreen]);

  // Keyboard shortcuts for effortless projection during liturgy
  useEffect(() => {
    const anyModalOpen = addSlideModalOpen || editorState.open;

    const onKeyDown = (e: KeyboardEvent) => {
      if (anyModalOpen) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        handleNextSlide();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        handlePrevSlide();
      } else if (e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        setSettings((prev) => ({
          ...prev,
          screenState: prev.screenState === 'standby' ? 'live' : 'standby',
        }));
      } else if (e.key === 'b' || e.key === 'B') {
        e.preventDefault();
        setSettings((prev) => ({
          ...prev,
          screenState: prev.screenState === 'blackout' ? 'live' : 'blackout',
        }));
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        if (isDirectFullscreen) {
          void exitDirectFullscreen();
        } else {
          void enterDirectFullscreen();
        }
      } else if (e.key === 'Escape' && isDirectFullscreen) {
        e.preventDefault();
        void exitDirectFullscreen();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    addSlideModalOpen,
    editorState.open,
    handleNextSlide,
    handlePrevSlide,
    isDirectFullscreen,
    enterDirectFullscreen,
    exitDirectFullscreen,
  ]);

  const handleImportSlides = ({
    targetHourId,
    title,
    season,
    slides,
    sourceLabel,
  }: {
    targetHourId: HourId;
    title: string;
    season?: LiturgicalSeason;
    slides: LiturgySlide[];
    sourceLabel: string;
  }) => {
    const baseDeck = decks[targetHourId];
    const updatedDeck: LiturgyHourDeck = {
      ...baseDeck,
      feastTitle: title,
      season: season ?? baseDeck.season,
      slides,
      sourceLabel,
      updatedAt: new Date().toISOString(),
    };
    setCustomDecks((prev) => ({ ...prev, [targetHourId]: updatedDeck }));
    setActiveHourId(targetHourId);
    setSlideIndex(0);
    setSettings((prev) => ({
      ...prev,
      screenState: 'live',
      ...(season ? { season } : {}),
    }));
  };

  const handleSaveSlide = (savedSlide: LiturgySlide) => {
    const slidesCopy = [...activeDeck.slides];
    if (editorState.mode === 'edit') {
      slidesCopy[editorState.targetIndex] = savedSlide;
    } else {
      const insertAt = Math.min(safeSlideIndex + 1, slidesCopy.length);
      slidesCopy.splice(insertAt, 0, savedSlide);
      setSlideIndex(insertAt);
    }

    setCustomDecks((prev) => ({
      ...prev,
      [activeHourId]: {
        ...activeDeck,
        slides: slidesCopy,
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  const handleDeleteSlide = (indexToDelete: number) => {
    if (activeDeck.slides.length <= 1) return;
    const slidesCopy = activeDeck.slides.filter((_, idx) => idx !== indexToDelete);
    setCustomDecks((prev) => ({
      ...prev,
      [activeHourId]: {
        ...activeDeck,
        slides: slidesCopy,
        updatedAt: new Date().toISOString(),
      },
    }));
    setSlideIndex((prev) => clampSlideIndex(prev >= indexToDelete ? prev - 1 : prev, slidesCopy.length));
  };

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1F1C18]">
      <HeaderBar
        onOpenAddSlide={() => setAddSlideModalOpen(true)}
        onEnterFullscreen={() => void enterDirectFullscreen()}
      />

      <main className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6">
        {/* Hours Selector Bar + Clean Unboxed Metadata */}
        <div className="mb-4 flex flex-col gap-2.5 border-b border-[#E5E0D5] pb-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Chọn Giờ Kinh Phụng Vụ"
            className="liturgy-scroll flex items-center gap-1 overflow-x-auto rounded-lg bg-[#EBE6DC] p-1"
          >
            {HOUR_ORDER.map((id) => {
              const hour = decks[id];
              const isSelected = activeHourId === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectHour(id)}
                  className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#991B1B] ${
                    isSelected
                      ? 'bg-white text-[#1F1C18] shadow-xs'
                      : 'text-[#5C554B] hover:text-[#1F1C18]'
                  }`}
                >
                  {hour.name}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B645A]">
            <span>{activeDeck.sourceLabel || 'Bản dịch CGKPV'}</span>
            <span aria-hidden="true">·</span>
            <span>{activeDeck.timeHint}</span>
          </div>
        </div>

        {/* Main 2-Column Workspace (Mobile: TV Controls First; Desktop: Sidebar Left + Monitor Right) */}
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[330px_1fr]">
          {/* Left on Desktop / Second on Mobile: Slide Outline */}
          <div className="order-2 lg:order-1">
            <SlideSidebar
              deck={activeDeck}
              activeIndex={safeSlideIndex}
              onSelectSlide={(idx) => {
                setSlideIndex(idx);
                if (settings.screenState !== 'live') {
                  updateSettings({ screenState: 'live' });
                }
              }}
              onEditSlide={(idx) =>
                setEditorState({ open: true, mode: 'edit', targetIndex: idx })
              }
              onDeleteSlide={handleDeleteSlide}
              onAddSlide={() => setAddSlideModalOpen(true)}
            />
          </div>

          {/* Right on Desktop / First on Mobile: Live TV Monitor + Ergonomic Controls */}
          <section
            aria-label="Bàn điều khiển màn hình Tivi"
            className="order-1 space-y-4 lg:order-2"
          >
            {/* Live Monitor Header */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2 text-sm text-[#575047]">
                <h1 className="font-serif text-lg font-semibold text-[#1F1C18]">
                  Màn hình Tivi đang chiếu
                </h1>
                <span aria-hidden="true" className="text-[#B5ADA0]">
                  ·
                </span>
                <span className="font-mono text-sm font-medium tabular-nums text-[#991B1B]">
                  {formatSlideCounter(safeSlideIndex, activeDeck.slides.length)}
                </span>
                <span aria-hidden="true" className="text-[#B5ADA0]">
                  ·
                </span>
                <span className="truncate text-[#6B645A]">
                  {settings.screenState === 'live'
                    ? currentSlide?.section || activeDeck.name
                    : settings.screenState === 'standby'
                      ? 'Đang ở Màn hình chờ'
                      : 'Đang tắt màn hình đen'}
                </span>
              </div>
            </div>

            {/* Focal Anchor: 16:9 Pixel-Proportional Live TV Preview */}
            <div className="rounded-xl border border-[#E2DACB] bg-[#141518] p-2 sm:p-2.5">
              <div className="mx-auto w-full max-w-[800px] overflow-hidden rounded-lg">
                <TvDisplayCanvas
                  hourId={activeDeck.id}
                  hourName={activeDeck.name}
                  feastTitle={activeDeck.feastTitle}
                  slide={currentSlide}
                  slideIndex={safeSlideIndex}
                  totalSlides={activeDeck.slides.length}
                  settings={settings}
                />
              </div>
            </div>

            {/* Primary Navigation & Screen State Bar */}
            <div className="flex flex-col gap-3 rounded-xl border border-[#E5E0D5] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="grid flex-1 grid-cols-2 gap-3 sm:max-w-md">
                <button
                  type="button"
                  onClick={handlePrevSlide}
                  disabled={safeSlideIndex === 0}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-lg border border-[#D8D1C4] bg-[#FAF8F4] px-4 py-3 text-base font-semibold text-[#1F1C18] transition-colors hover:bg-[#EFECE4] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
                >
                  <ChevronLeft className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>Trang trước</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextSlide}
                  disabled={safeSlideIndex >= activeDeck.slides.length - 1}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-lg bg-[#991B1B] px-5 py-3 text-base font-semibold text-white transition-colors hover:bg-[#7F1D1D] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
                >
                  <span>Trang tiếp</span>
                  <ChevronRight className="h-5 w-5 shrink-0" aria-hidden="true" />
                </button>
              </div>

              <div
                role="group"
                aria-label="Trạng thái màn hình Tivi"
                className="grid grid-cols-3 gap-1 rounded-lg bg-[#EFECE4] p-1 sm:inline-flex"
              >
                {(
                  [
                    { id: 'live', label: 'Đang chiếu', icon: Eye },
                    { id: 'standby', label: 'Màn hình chờ', icon: Moon },
                    { id: 'blackout', label: 'Tắt đen', icon: EyeOff },
                  ] as Array<{ id: TvScreenState; label: string; icon: typeof Eye }>
                ).map(({ id, label, icon: Icon }) => {
                  const active = settings.screenState === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => updateSettings({ screenState: id })}
                      aria-pressed={active}
                      className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-white text-[#1F1C18] shadow-xs'
                          : 'text-[#5C554B] hover:text-[#1F1C18]'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Readability Toolbar */}
            <div className="space-y-4 rounded-xl border border-[#E5E0D5] bg-white p-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-[0.95fr_1.65fr_0.8fr_0.8fr]">
                <div>
                  <span className="block text-xs font-medium text-[#6B645A]">Cỡ chữ trên Tivi</span>
                  <div className="mt-2 grid grid-cols-4 gap-1 rounded-lg bg-[#F3EFE8] p-1">
                    {(
                      [
                        { id: 'sm', label: 'Nhỏ' },
                        { id: 'md', label: 'Vừa' },
                        { id: 'lg', label: 'Lớn' },
                        { id: 'xl', label: 'Rất lớn' },
                      ] as Array<{ id: TvFontSize; label: string }>
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateSettings({ tvFontSize: opt.id })}
                        aria-pressed={settings.tvFontSize === opt.id}
                        className={`min-h-[36px] rounded-md px-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                          settings.tvFontSize === opt.id
                            ? 'bg-white text-[#1F1C18] shadow-xs'
                            : 'text-[#5C554B] hover:text-[#1F1C18]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-[#6B645A]">Nền màn hình Tivi</span>
                  <div className="mt-2 flex items-center gap-1 rounded-lg bg-[#F3EFE8] p-1">
                    {(
                      [
                        { id: 'sanctuary-dark', label: 'Tối êm' },
                        { id: 'parchment-warm', label: 'Giấy kem' },
                        { id: 'photo-sanctuary', label: 'Thánh đường' },
                        { id: 'custom-color', label: 'Tùy màu' },
                      ] as Array<{ id: TvTheme; label: string }>
                    ).map((opt) => {
                      const active = settings.tvTheme === opt.id;
                      const customRgb = normalizeRgb(settings.customBgRgb);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => updateSettings({ tvTheme: opt.id })}
                          aria-pressed={active}
                          className={`inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-md px-2 text-xs font-medium transition-colors whitespace-nowrap ${
                            active
                              ? 'bg-white text-[#1F1C18] shadow-xs'
                              : 'text-[#5C554B] hover:text-[#1F1C18]'
                          }`}
                        >
                          {opt.id === 'custom-color' && (
                            <span
                              className="h-3 w-3 shrink-0 rounded-full border border-black/20"
                              style={{ backgroundColor: rgbToCss(customRgb) }}
                              aria-hidden="true"
                            />
                          )}
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-[#6B645A]">Kiểu chữ dễ đọc</span>
                  <div className="mt-2 grid grid-cols-2 gap-1 rounded-lg bg-[#F3EFE8] p-1">
                    {(
                      [
                        { id: 'sans', label: 'Không chân' },
                        { id: 'serif', label: 'Có chân' },
                      ] as Array<{ id: TvFontFamily; label: string }>
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateSettings({ tvFontFamily: opt.id })}
                        aria-pressed={settings.tvFontFamily === opt.id}
                        className={`min-h-[36px] rounded-md px-2 text-xs font-medium transition-colors whitespace-nowrap ${
                          settings.tvFontFamily === opt.id
                            ? 'bg-white text-[#1F1C18] shadow-xs'
                            : 'text-[#5C554B] hover:text-[#1F1C18]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-[#6B645A]">Nhãn Chủ sự / Cộng đoàn</span>
                  <div className="mt-2 grid grid-cols-2 gap-1 rounded-lg bg-[#F3EFE8] p-1">
                    <button
                      type="button"
                      onClick={() => updateSettings({ showRoleCues: true })}
                      aria-pressed={settings.showRoleCues}
                      className={`min-h-[36px] rounded-md px-2 text-xs font-medium transition-colors whitespace-nowrap ${
                        settings.showRoleCues
                          ? 'bg-white text-[#1F1C18] shadow-xs'
                          : 'text-[#5C554B] hover:text-[#1F1C18]'
                      }`}
                    >
                      Hiện nhãn
                    </button>
                    <button
                      type="button"
                      onClick={() => updateSettings({ showRoleCues: false })}
                      aria-pressed={!settings.showRoleCues}
                      className={`min-h-[36px] rounded-md px-2 text-xs font-medium transition-colors whitespace-nowrap ${
                        !settings.showRoleCues
                          ? 'bg-white text-[#1F1C18] shadow-xs'
                          : 'text-[#5C554B] hover:text-[#1F1C18]'
                      }`}
                    >
                      Ẩn nhãn
                    </button>
                  </div>
                </div>
              </div>

              {/* Custom RGB & Color Palette Picker Panel */}
              {settings.tvTheme === 'custom-color' && (() => {
                const rgb = normalizeRgb(settings.customBgRgb);
                const hex = rgbToHex(rgb);
                const updateChannel = (channel: keyof RgbColor, raw: string) => {
                  const num = raw === '' ? 0 : Number(raw);
                  updateSettings({
                    tvTheme: 'custom-color',
                    customBgRgb: { ...rgb, [channel]: clampRgbChannel(num) },
                  });
                };

                return (
                  <div
                    data-testid="custom-color-panel"
                    className="flex flex-col gap-3 border-t border-[#ECE7DD] pt-3.5 lg:flex-row lg:items-center lg:justify-between"
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#DCD5C7] bg-[#FAF8F4] px-3 py-1.5 text-xs font-medium text-[#1F1C18] transition-colors hover:border-[#991B1B]/40">
                        <Palette className="h-3.5 w-3.5 text-[#991B1B]" aria-hidden="true" />
                        <span>Bảng màu</span>
                        <input
                          type="color"
                          aria-label="Chọn màu nền Tivi từ bảng màu"
                          value={hex}
                          onChange={(e) => {
                            const next = hexToRgb(e.target.value);
                            if (next) {
                              updateSettings({ tvTheme: 'custom-color', customBgRgb: next });
                            }
                          }}
                          className="h-6 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                        />
                      </label>

                      <div className="flex items-center gap-2">
                        {(['r', 'g', 'b'] as Array<keyof RgbColor>).map((channel) => (
                          <label
                            key={channel}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCD5C7] bg-[#FAF8F4] px-2.5 py-1 text-xs font-medium text-[#575047]"
                          >
                            <span className="font-mono font-semibold uppercase text-[#1F1C18]">
                              {channel}
                            </span>
                            <input
                              type="number"
                              min={0}
                              max={255}
                              inputMode="numeric"
                              aria-label={`Giá trị màu ${channel.toUpperCase()} (0 đến 255)`}
                              value={rgb[channel]}
                              onChange={(e) => updateChannel(channel, e.target.value)}
                              className="w-12 rounded bg-white px-1.5 py-0.5 text-center font-mono text-xs tabular-nums text-[#1F1C18] focus:outline-1 focus:outline-[#991B1B]"
                            />
                          </label>
                        ))}
                        <span className="font-mono text-xs uppercase text-[#6B645A]">
                          {hex}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs text-[#6B645A]">Gợi ý:</span>
                      {CUSTOM_TV_COLOR_SWATCHES.map((swatch) => {
                        const isSelected =
                          rgb.r === swatch.rgb.r &&
                          rgb.g === swatch.rgb.g &&
                          rgb.b === swatch.rgb.b;
                        return (
                          <button
                            key={swatch.name}
                            type="button"
                            title={`${swatch.name} (RGB ${swatch.rgb.r}, ${swatch.rgb.g}, ${swatch.rgb.b})`}
                            aria-label={`Chọn màu ${swatch.name}`}
                            onClick={() =>
                              updateSettings({
                                tvTheme: 'custom-color',
                                customBgRgb: { ...swatch.rgb },
                              })
                            }
                            className={`h-6 w-6 rounded-full border transition-transform hover:scale-110 ${
                              isSelected
                                ? 'ring-2 ring-[#991B1B] ring-offset-2 border-black/25'
                                : 'border-black/20'
                            }`}
                            style={{ backgroundColor: rgbToCss(swatch.rgb) }}
                          />
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Bottom Split: Next Slide Preview & Liturgical Note / Shortcuts */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="flex flex-col justify-between rounded-xl border border-[#E5E0D5] bg-white p-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#6B645A]">
                      Trang kế tiếp (Chuẩn bị đọc)
                    </span>
                    {currentSlide && (
                      <button
                        type="button"
                        onClick={() =>
                          setEditorState({ open: true, mode: 'edit', targetIndex: safeSlideIndex })
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#991B1B] hover:underline"
                      >
                        <Pencil className="h-3 w-3" aria-hidden="true" />
                        <span>Sửa trang đang chiếu</span>
                      </button>
                    )}
                  </div>

                  {nextSlide ? (
                    <div className="mt-2.5">
                      <div className="text-sm font-semibold text-[#1F1C18]">
                        {String(safeSlideIndex + 2).padStart(2, '0')}. {nextSlide.section}
                      </div>
                      <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-[#575047]">
                        {nextSlide.lines.map((l) => l.text).join(' ')}
                      </p>
                    </div>
                  ) : (
                    <p className="mt-2.5 text-sm text-[#6B645A]">
                      Đây là trang cuối cùng của giờ kinh {activeDeck.name}.
                    </p>
                  )}
                </div>

                {nextSlide && (
                  <div className="mt-3 border-t border-[#F0ECE3] pt-3">
                    <button
                      type="button"
                      onClick={handleNextSlide}
                      className="text-sm font-medium text-[#991B1B] hover:underline"
                    >
                      Chuyển ngay sang trang {String(safeSlideIndex + 2).padStart(2, '0')} →
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-[#E5E0D5] bg-white p-4">
                <div>
                  <span className="text-xs font-semibold text-[#6B645A]">
                    Ghi chú phụng vụ & Phím tắt laptop
                  </span>
                  {currentSlide?.note ? (
                    <p className="mt-2.5 font-serif text-sm italic leading-relaxed text-[#7F1D1D]">
                      {currentSlide.note}
                    </p>
                  ) : (
                    <p className="mt-2.5 text-sm leading-relaxed text-[#575047]">
                      Cộng đoàn đọc chậm rãi, dừng nhẹ ở dấu phẩy để người lớn tuổi dễ theo dõi.
                    </p>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#F0ECE3] pt-3 text-xs text-[#6B645A]">
                  <span>
                    <strong className="font-mono text-[#1F1C18]">← / →</strong> Chuyển trang
                  </span>
                  <span>
                    <strong className="font-mono text-[#1F1C18]">Space</strong> Tiếp theo
                  </span>
                  <span>
                    <strong className="font-mono text-[#1F1C18]">W</strong> Màn hình chờ
                  </span>
                  <span>
                    <strong className="font-mono text-[#1F1C18]">B</strong> Tắt đen
                  </span>
                  <span>
                    <strong className="font-mono text-[#1F1C18]">F</strong> Toàn màn hình
                  </span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Direct Fullscreen Projection Overlay */}
      {isDirectFullscreen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#07080A]"
          role="dialog"
          aria-modal="true"
          aria-label="Chế độ trình chiếu toàn màn hình Tivi"
        >
          <div className="w-full max-w-[177.78vh]">
            <TvDisplayCanvas
              hourId={activeDeck.id}
              hourName={activeDeck.name}
              feastTitle={activeDeck.feastTitle}
              slide={currentSlide}
              slideIndex={safeSlideIndex}
              totalSlides={activeDeck.slides.length}
              settings={settings}
            />
          </div>

          {/* Hình 3: Hidden completely until mouse hovers near the bottom bar */}
          <div className="group/bottom-bar fixed inset-x-0 bottom-0 z-50 flex justify-center pt-10 pb-5">
            <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-[#111215]/90 px-3 py-2 text-white opacity-0 shadow-2xl backdrop-blur-md transition-opacity duration-200 group-hover/bottom-bar:opacity-100 focus-within:opacity-100">
              <button
                type="button"
                onClick={handlePrevSlide}
                disabled={safeSlideIndex === 0}
                aria-label="Trang trước"
                className="inline-flex min-h-[40px] items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium hover:bg-white/10 disabled:opacity-35 whitespace-nowrap"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Trước</span>
              </button>

              <span className="px-2 font-mono text-xs tabular-nums text-white/75">
                {formatSlideCounter(safeSlideIndex, activeDeck.slides.length)}
              </span>

              <button
                type="button"
                onClick={handleNextSlide}
                disabled={safeSlideIndex >= activeDeck.slides.length - 1}
                aria-label="Trang tiếp theo"
                className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-[#991B1B] px-3.5 py-1.5 text-sm font-semibold hover:bg-[#B91C1C] disabled:opacity-35 whitespace-nowrap"
              >
                <span>Tiếp</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="mx-1 h-5 w-[1px] bg-white/15" aria-hidden="true" />

              <button
                type="button"
                onClick={() =>
                  updateSettings({
                    screenState: settings.screenState === 'standby' ? 'live' : 'standby',
                  })
                }
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-white/85 hover:bg-white/10 whitespace-nowrap"
              >
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{settings.screenState === 'standby' ? 'Hiện kinh' : 'Màn hình chờ'}</span>
              </button>

              <button
                type="button"
                onClick={() => void exitDirectFullscreen()}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/20 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10 whitespace-nowrap"
              >
                <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Thoát (Esc)</span>
              </button>
            </div>
          </div>

          {/* Hình 2: Hidden completely until mouse hovers near the top-right corner */}
          <div className="group/top-right fixed top-0 right-0 z-50 p-4">
            <button
              type="button"
              onClick={() => void exitDirectFullscreen()}
              aria-label="Thu nhỏ khỏi toàn màn hình"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#111215]/80 text-white/80 opacity-0 transition-opacity duration-200 hover:bg-[#111215] hover:text-white group-hover/top-right:opacity-100 focus-visible:opacity-100"
            >
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      <ImportKpvModal
        isOpen={addSlideModalOpen}
        activeHourId={activeHourId}
        onClose={() => setAddSlideModalOpen(false)}
        onImportSlides={handleImportSlides}
      />

      <SlideEditorModal
        isOpen={editorState.open}
        mode={editorState.mode}
        initialSlide={
          editorState.mode === 'edit' ? activeDeck.slides[editorState.targetIndex] ?? null : null
        }
        onClose={() => setEditorState((prev) => ({ ...prev, open: false }))}
        onSave={handleSaveSlide}
      />
    </div>
  );
}
