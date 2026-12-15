import { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import type { LiturgyHourDeck, LiturgySlide } from '../types/liturgy';
import { parseSectionHeader } from '../utils/tvTypography';

interface SlideSidebarProps {
  deck: LiturgyHourDeck;
  activeIndex: number;
  onSelectSlide: (index: number) => void;
  onEditSlide: (index: number) => void;
  onDeleteSlide: (index: number) => void;
  onAddSlide: () => void;
}

export function SlideSidebar({
  deck,
  activeIndex,
  onSelectSlide,
  onEditSlide,
  onDeleteSlide,
  onAddSlide,
}: SlideSidebarProps) {
  const [query, setQuery] = useState('');

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return deck.slides
      .map((slide, index) => ({ slide, index }))
      .filter(({ slide }) => {
        if (!q) return true;
        const text = [
          slide.section,
          slide.subtitle ?? '',
          ...slide.lines.map((l) => l.text),
        ]
          .join(' ')
          .toLowerCase();
        return text.includes(q);
      });
  }, [deck.slides, query]);

  return (
    <aside
      aria-label="Mục lục các trang trình chiếu"
      className="flex flex-col rounded-xl border border-[#E5E0D5] bg-white lg:h-[calc(100vh-148px)] lg:min-h-[620px]"
    >
      {/* Sidebar Header */}
      <div className="border-b border-[#ECE7DD] px-4 py-3.5">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-serif text-base font-semibold text-[#1F1C18] truncate">
            {deck.name}
          </h2>
          <span className="shrink-0 font-mono text-xs tabular-nums text-[#6B645A]">
            {deck.slides.length} trang
          </span>
        </div>
        <p className="mt-0.5 truncate text-xs text-[#6B645A]">{deck.feastTitle}</p>

        {/* Quick Search */}
        <div className="relative mt-3">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8C8375]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm nhanh câu kinh, thánh vịnh..."
            aria-label="Tìm nhanh câu kinh trong giờ kinh"
            className="min-h-[40px] w-full rounded-lg border border-[#E2DACB] bg-[#FAF8F4] pr-3 pl-9 text-sm text-[#1F1C18] placeholder:text-[#8C8375] focus:border-[#991B1B] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Slide List */}
      <div className="liturgy-scroll flex-1 divide-y divide-[#F0ECE3] overflow-y-auto">
        {filteredItems.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <p className="text-sm text-[#6B645A]">Không tìm thấy đoạn kinh phù hợp.</p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mt-2 text-sm font-medium text-[#991B1B] hover:underline"
            >
              Xem lại toàn bộ {deck.slides.length} trang
            </button>
          </div>
        ) : (
          filteredItems.map(({ slide, index }) => {
            const isActive = index === activeIndex;
            const previewText = slide.lines
              .slice(0, 2)
              .map((l) => l.text)
              .join(' ');

            return (
              <SlideListItem
                key={slide.id}
                slide={slide}
                index={index}
                isActive={isActive}
                previewText={previewText}
                canDelete={deck.slides.length > 1}
                onSelect={() => onSelectSlide(index)}
                onEdit={() => onEditSlide(index)}
                onDelete={() => onDeleteSlide(index)}
              />
            );
          })
        )}
      </div>

      {/* Bottom quick add */}
      <div className="border-t border-[#ECE7DD] p-3">
        <button
          type="button"
          onClick={onAddSlide}
          className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-[#DDD6C8] bg-[#FAF8F4] px-3 py-2 text-sm font-medium text-[#1F1C18] transition-colors hover:bg-[#EFECE4]"
        >
          <Plus className="h-4 w-4 text-[#991B1B]" aria-hidden="true" />
          <span>Thêm slide từ kpv.vn</span>
        </button>
      </div>
    </aside>
  );
}

interface SlideListItemProps {
  slide: LiturgySlide;
  index: number;
  isActive: boolean;
  previewText: string;
  canDelete: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

function SlideListItem({
  slide,
  index,
  isActive,
  previewText,
  canDelete,
  onSelect,
  onEdit,
  onDelete,
}: SlideListItemProps) {
  const num = String(index + 1).padStart(2, '0');
  const headerParts = parseSectionHeader(slide.section);

  return (
    <div
      className={`group flex items-start gap-2 px-3 py-2.5 transition-colors ${
        isActive ? 'bg-[#F3EDE2]' : 'hover:bg-[#FAF8F4]'
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-current={isActive ? 'step' : undefined}
        className="flex min-w-0 flex-1 items-start gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#991B1B]"
      >
        <span
          className={`mt-0.5 shrink-0 font-mono text-xs font-semibold tabular-nums ${
            isActive ? 'text-[#991B1B]' : 'text-[#8C8375]'
          }`}
        >
          {num}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-baseline gap-1.5">
            <span
              className={`shrink-0 text-sm ${
                isActive ? 'font-semibold text-[#1F1C18]' : 'font-medium text-[#2E2A24]'
              }`}
            >
              {headerParts.primary}
            </span>
            {headerParts.secondary && (
              <span className="min-w-0 truncate text-xs italic text-[#7A7165]">
                {headerParts.secondary}
              </span>
            )}
          </div>
          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[#6B645A]">
            {previewText}
          </p>
        </div>
      </button>

      <div className="flex shrink-0 items-center gap-0.5 opacity-80 transition-opacity group-hover:opacity-100">
        <button
          type="button"
          onClick={onEdit}
          aria-label={`Sửa trang ${num}: ${slide.section}`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#6B645A] hover:bg-white hover:text-[#1F1C18]"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
        {canDelete && (
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Xóa trang ${num}: ${slide.section}`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#6B645A] hover:bg-white hover:text-[#991B1B]"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
