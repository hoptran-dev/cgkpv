import { MonitorPlay, Plus } from 'lucide-react';

interface HeaderBarProps {
  onOpenAddSlide: () => void;
  onEnterFullscreen: () => void;
}

export function HeaderBar({
  onOpenAddSlide,
  onEnterFullscreen,
}: HeaderBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E0D5] bg-[#FAF8F4]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:px-6 md:gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="./"
          className="font-serif text-base font-semibold tracking-tight text-[#1F1C18] whitespace-nowrap shrink-0 sm:text-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#991B1B]"
        >
          Kinh Phụng Vụ TV
        </a>

        {/* Zone 2: Single clean nav item — Thêm slide (Hình 6) */}
        <nav aria-label="Công cụ trình chiếu" className="flex items-center">
          <button
            type="button"
            onClick={onOpenAddSlide}
            className="inline-flex min-h-[40px] items-center gap-1.5 px-2 py-1 text-sm font-medium text-[#3D3730] whitespace-nowrap shrink-0 transition-colors hover:text-[#991B1B] hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#991B1B]"
          >
            <Plus className="h-4 w-4 text-[#991B1B]" aria-hidden="true" />
            <span>Thêm slide</span>
          </button>
        </nav>

        {/* Zone 3: Single primary CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onEnterFullscreen}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#991B1B] px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#7F1D1D] whitespace-nowrap shrink-0 sm:px-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#991B1B]"
          >
            <MonitorPlay className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Chiếu toàn màn hình</span>
            <span className="sm:hidden">Chiếu TV</span>
          </button>
        </div>
      </div>
    </header>
  );
}
