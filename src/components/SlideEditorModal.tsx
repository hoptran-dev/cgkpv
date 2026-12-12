import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { LiturgySlide } from '../types/liturgy';
import { detectSpeakerRole, getSpeakerLabel } from '../utils/liturgyParser';

interface SlideEditorModalProps {
  isOpen: boolean;
  initialSlide: LiturgySlide | null;
  mode: 'edit' | 'create';
  onClose: () => void;
  onSave: (slide: LiturgySlide) => void;
}

function slideToEditableText(slide: LiturgySlide | null): string {
  if (!slide) return '';
  return slide.lines
    .map((line) => {
      const label = line.label ?? getSpeakerLabel(line.role);
      return label ? `${label}: ${line.text}` : line.text;
    })
    .join('\n');
}

export function SlideEditorModal({
  isOpen,
  initialSlide,
  mode,
  onClose,
  onSave,
}: SlideEditorModalProps) {
  const [section, setSection] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (mode === 'edit' && initialSlide) {
      setSection(initialSlide.section);
      setSubtitle(initialSlide.subtitle || '');
      setBodyText(slideToEditableText(initialSlide));
      setNote(initialSlide.note || '');
    } else {
      setSection('Lời nguyện');
      setSubtitle('');
      setBodyText('');
      setNote('');
    }
    setErrorMsg(null);
  }, [isOpen, initialSlide, mode]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedSection = section.trim();
    const rawLines = bodyText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    if (!trimmedSection) {
      setErrorMsg('Vui lòng nhập tiêu đề phần kinh (ví dụ: Giáo đầu, Ca Vịnh Tv 115, Lời nguyện).');
      return;
    }

    if (rawLines.length === 0) {
      setErrorMsg('Vui lòng nhập ít nhất một dòng nội dung hiển thị lên Tivi.');
      return;
    }

    const lines = rawLines.map((raw) => detectSpeakerRole(raw));
    const hasLabels = lines.some((l) => Boolean(l.label));

    onSave({
      id: mode === 'edit' && initialSlide ? initialSlide.id : `custom-${Date.now()}`,
      section: trimmedSection,
      subtitle: subtitle.trim() || undefined,
      layout: initialSlide?.layout ?? (hasLabels ? 'tabular' : 'standard'),
      lines,
      note: note.trim() || undefined,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14120F]/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="slide-editor-heading"
    >
      <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-[#DDD6C8] bg-[#FAF8F4] shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E5E0D5] px-6 py-4">
          <h2 id="slide-editor-heading" className="font-serif text-xl font-semibold text-[#1F1C18]">
            {mode === 'edit' ? 'Chỉnh sửa trang trình chiếu' : 'Thêm trang trình chiếu mới'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại chỉnh sửa slide"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#6B645A] hover:bg-[#EFECE4] hover:text-[#1F1C18]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form id="slide-editor-form" onSubmit={handleSubmit} className="liturgy-scroll flex-1 space-y-4 overflow-y-auto px-6 py-5">
          {errorMsg && (
            <div role="alert" className="rounded-lg border border-[#F5C2C2] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="slide-section-input" className="block text-sm font-medium text-[#1F1C18]">
                Tên phần kinh
              </label>
              <input
                id="slide-section-input"
                type="text"
                value={section}
                onChange={(e) => setSection(e.target.value)}
                placeholder="VD: Thánh vịnh 62"
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#D8D1C4] bg-white px-3 text-sm text-[#1F1C18] focus:border-[#991B1B] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="slide-subtitle-input" className="block text-sm font-medium text-[#1F1C18]">
                Phụ đề ngắn (không bắt buộc)
              </label>
              <input
                id="slide-subtitle-input"
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="VD: Cộng đoàn đứng"
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#D8D1C4] bg-white px-3 text-sm text-[#1F1C18] focus:border-[#991B1B] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="slide-body-textarea" className="block text-sm font-medium text-[#1F1C18]">
              Nội dung hiển thị trên Tivi (mỗi dòng một câu)
            </label>
            <textarea
              id="slide-body-textarea"
              rows={6}
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
              placeholder={`Xướng: Lạy Chúa Trời, xin tới giúp con.\nĐáp: Muôn lạy Chúa, xin mau phù trợ.`}
              className="liturgy-scroll mt-1.5 w-full rounded-lg border border-[#D8D1C4] bg-white p-3.5 text-sm leading-relaxed text-[#1F1C18] focus:border-[#991B1B] focus:outline-none"
            />
            <p className="mt-1.5 text-xs text-[#6B645A]">
              Mẹo: Bắt đầu dòng bằng <strong>Xướng:</strong>, <strong>Đáp:</strong>, <strong>ĐC:</strong>, <strong>Bè 1:</strong>, <strong>Bè 2:</strong> để hiện màu phân biệt trên Tivi.
            </p>
          </div>

          <div>
            <label htmlFor="slide-note-input" className="block text-sm font-medium text-[#1F1C18]">
              Ghi chú riêng cho người điều khiển (không hiện lên Tivi)
            </label>
            <input
              id="slide-note-input"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="VD: Chờ ca đoàn dạo đàn xong rồi bấm chuyển trang"
              className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#D8D1C4] bg-white px-3 text-sm text-[#1F1C18] focus:border-[#991B1B] focus:outline-none"
            />
          </div>
        </form>

        <div className="flex items-center justify-end gap-3 border-t border-[#E5E0D5] bg-white px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] rounded-lg border border-[#DCD5C7] bg-white px-4 py-2 text-sm font-medium text-[#575047] hover:bg-[#F7F5F0]"
          >
            Hủy bỏ
          </button>
          <button
            type="submit"
            form="slide-editor-form"
            className="min-h-[42px] rounded-lg bg-[#991B1B] px-5 py-2 text-sm font-semibold text-white hover:bg-[#7F1D1D]"
          >
            {mode === 'edit' ? 'Lưu thay đổi' : 'Thêm vào giờ kinh'}
          </button>
        </div>
      </div>
    </div>
  );
}
