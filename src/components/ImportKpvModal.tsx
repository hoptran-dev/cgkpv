import { useEffect, useMemo, useState } from 'react';
import { FileText, Link2, Loader2, X } from 'lucide-react';
import type { HourId, LiturgicalSeason, LiturgySlide } from '../types/liturgy';
import { parseKpvTextToSlides } from '../utils/liturgyParser';

interface ImportKpvModalProps {
  isOpen: boolean;
  activeHourId: HourId;
  onClose: () => void;
  onImportSlides: (payload: {
    targetHourId: HourId;
    title: string;
    season?: LiturgicalSeason;
    slides: LiturgySlide[];
    sourceLabel: string;
  }) => void;
}

export function ImportKpvModal({
  isOpen,
  activeHourId,
  onClose,
  onImportSlides,
}: ImportKpvModalProps) {
  const [mode, setMode] = useState<'link' | 'paste'>('link');
  const [kpvUrl, setKpvUrl] = useState('https://kpv.vn/liturgy/hours');
  const [targetHour, setTargetHour] = useState<HourId>(activeHourId);
  const [dateOffset, setDateOffset] = useState<0 | 1 | 2>(1);
  const [rawText, setRawText] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setMode('link');
    setTargetHour(activeHourId);
    setDateOffset(1);
    setErrorMsg(null);
  }, [isOpen, activeHourId]);

  const pastedPreviewCount = useMemo(
    () => (mode === 'paste' ? parseKpvTextToSlides(rawText).length : 0),
    [mode, rawText],
  );

  if (!isOpen) return null;

  const handleLoadFromLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmed = kpvUrl.trim();
    if (!trimmed) {
      setErrorMsg('Vui lòng dán đường dẫn từ trang kpv.vn (VD: https://kpv.vn/liturgy/hours).');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/fetch-kpv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: trimmed,
          hourId: targetHour,
          dateOffset,
        }),
      });

      const data = (await response.json()) as {
        ok: boolean;
        hourId?: HourId;
        feastTitle?: string;
        season?: LiturgicalSeason;
        slides?: LiturgySlide[];
        sourceLabel?: string;
        message?: string;
      };

      if (!data.ok || !data.slides || data.slides.length === 0) {
        setErrorMsg(data.message || 'Không thể tải giờ kinh từ đường dẫn này. Vui lòng kiểm tra lại link kpv.vn.');
        return;
      }

      onImportSlides({
        targetHourId: data.hourId || targetHour,
        title: data.feastTitle || 'Các Giờ Kinh Phụng Vụ',
        season: data.season,
        slides: data.slides,
        sourceLabel: data.sourceLabel || 'Nguồn kpv.vn (CGKPV)',
      });
      onClose();
    } catch {
      setErrorMsg('Không thể kết nối máy chủ tải giờ kinh. Vui lòng thử lại hoặc chuyển sang tab Dán văn bản.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!rawText.trim()) {
      setErrorMsg('Vui lòng dán nội dung bài kinh trước khi tạo slide.');
      return;
    }

    const slides = parseKpvTextToSlides(rawText);
    if (slides.length === 0) {
      setErrorMsg('Không nhận diện được đoạn kinh hợp lệ từ văn bản đã dán.');
      return;
    }

    onImportSlides({
      targetHourId: targetHour,
      title: customTitle.trim() || 'Giờ Kinh Phụng Vụ hôm nay',
      slides,
      sourceLabel: 'Nhập từ văn bản kpv.vn',
    });
    setRawText('');
    setCustomTitle('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14120F]/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-slide-modal-heading"
    >
      <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-[#DDD6C8] bg-[#FAF8F4] shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5E0D5] px-6 py-4">
          <div>
            <h2 id="add-slide-modal-heading" className="font-serif text-xl font-semibold text-[#1F1C18]">
              Thêm slide từ link kpv.vn
            </h2>
            <p className="mt-0.5 text-sm text-[#6B645A]">
              Dán link kpv.vn để tự động tạo trọn bộ slide trình chiếu đúng chuẩn phụng vụ
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại thêm slide"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#6B645A] transition-colors hover:bg-[#EFECE4] hover:text-[#1F1C18]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Switch */}
        <div className="border-b border-[#E5E0D5] bg-white px-6 py-3">
          <div className="inline-flex rounded-lg bg-[#EFECE4] p-1">
            <button
              type="button"
              onClick={() => {
                setMode('link');
                setErrorMsg(null);
              }}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap ${
                mode === 'link'
                  ? 'bg-white text-[#1F1C18] shadow-xs'
                  : 'text-[#6B645A] hover:text-[#1F1C18]'
              }`}
            >
              <Link2 className="h-4 w-4" aria-hidden="true" />
              <span>Dán link kpv.vn</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('paste');
                setErrorMsg(null);
              }}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap ${
                mode === 'paste'
                  ? 'bg-white text-[#1F1C18] shadow-xs'
                  : 'text-[#6B645A] hover:text-[#1F1C18]'
              }`}
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>Dán văn bản</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="liturgy-scroll flex-1 overflow-y-auto px-6 py-5">
          {errorMsg && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-[#F5C2C2] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
            >
              {errorMsg}
            </div>
          )}

          {mode === 'link' ? (
            <form id="kpv-link-form" onSubmit={handleLoadFromLink} className="space-y-4">
              <div>
                <label htmlFor="kpv-link-input" className="block text-sm font-medium text-[#1F1C18]">
                  Đường dẫn trang Kinh Phụng Vụ (kpv.vn)
                </label>
                <input
                  id="kpv-link-input"
                  type="url"
                  value={kpvUrl}
                  onChange={(e) => {
                    setKpvUrl(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="https://kpv.vn/liturgy/hours"
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D8D1C4] bg-white px-3.5 text-sm text-[#1F1C18] focus:border-[#991B1B] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="kpv-hour-select" className="block text-sm font-medium text-[#1F1C18]">
                    Giờ kinh muốn nạp
                  </label>
                  <select
                    id="kpv-hour-select"
                    value={targetHour}
                    onChange={(e) => setTargetHour(e.target.value as HourId)}
                    className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#D8D1C4] bg-white px-3 text-sm text-[#1F1C18] focus:border-[#991B1B] focus:outline-none"
                  >
                    <option value="kinh-sang">Kinh Sáng</option>
                    <option value="kinh-trua">Kinh Trưa</option>
                    <option value="kinh-chieu">Kinh Chiều</option>
                    <option value="kinh-toi">Kinh Tối</option>
                    <option value="kinh-sach">Kinh Sách</option>
                  </select>
                </div>

                <div>
                  <span className="block text-sm font-medium text-[#1F1C18]">Ngày phụng vụ</span>
                  <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg bg-[#EFECE4] p-1">
                    {(
                      [
                        { val: 0, label: 'Hôm qua' },
                        { val: 1, label: 'Hôm nay' },
                        { val: 2, label: 'Ngày mai' },
                      ] as Array<{ val: 0 | 1 | 2; label: string }>
                    ).map((d) => (
                      <button
                        key={d.val}
                        type="button"
                        onClick={() => setDateOffset(d.val)}
                        className={`min-h-[34px] rounded-md text-xs font-medium transition-colors ${
                          dateOffset === d.val
                            ? 'bg-white text-[#1F1C18] shadow-xs'
                            : 'text-[#5C554B] hover:text-[#1F1C18]'
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[#6B645A]">
                Hệ thống tự chia chuẩn: Giáo đầu (1 slide) · Thánh thi & Ca vịnh (mỗi đoạn 1 slide) · Lời Chúa (1 slide) · Xướng đáp (1 slide) · Thánh ca Tin Mừng · Lời cầu (2 đoạn/slide) · Lời nguyện (1 slide).
              </p>
            </form>
          ) : (
            <form id="kpv-paste-form" onSubmit={handlePasteSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="paste-hour-select" className="block text-sm font-medium text-[#1F1C18]">
                    Nạp vào Giờ Kinh
                  </label>
                  <select
                    id="paste-hour-select"
                    value={targetHour}
                    onChange={(e) => setTargetHour(e.target.value as HourId)}
                    className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#D8D1C4] bg-white px-3 text-sm text-[#1F1C18] focus:border-[#991B1B] focus:outline-none"
                  >
                    <option value="kinh-sang">Kinh Sáng</option>
                    <option value="kinh-trua">Kinh Trưa</option>
                    <option value="kinh-chieu">Kinh Chiều</option>
                    <option value="kinh-toi">Kinh Tối</option>
                    <option value="kinh-sach">Kinh Sách</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="paste-title-input" className="block text-sm font-medium text-[#1F1C18]">
                    Tên ngày lễ (không bắt buộc)
                  </label>
                  <input
                    id="paste-title-input"
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="VD: Thứ Bảy Tuần II Mùa Vọng"
                    className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#D8D1C4] bg-white px-3 text-sm text-[#1F1C18] focus:border-[#991B1B] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="kpv-paste-textarea" className="block text-sm font-medium text-[#1F1C18]">
                  Dán nội dung giờ kinh (tách đoạn bằng 1 dòng trống)
                </label>
                <textarea
                  id="kpv-paste-textarea"
                  rows={7}
                  value={rawText}
                  onChange={(e) => {
                    setRawText(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder={`Giáo đầu\nChủ sự Lạy Chúa Trời, xin mở miệng con,\nCộng đoàn cho con cất tiếng ngợi khen Ngài.\n\nĐC Vua sắp ngự đến là Chúa Tể...`}
                  className="liturgy-scroll mt-1.5 w-full rounded-lg border border-[#D8D1C4] bg-white p-3.5 text-sm leading-relaxed text-[#1F1C18] focus:border-[#991B1B] focus:outline-none"
                />
                <div className="mt-1.5 text-right font-mono text-xs tabular-nums text-[#575047]">
                  Dự kiến {pastedPreviewCount} slide
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-[#E5E0D5] bg-white px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] rounded-lg border border-[#DCD5C7] bg-white px-4 py-2 text-sm font-medium text-[#575047] transition-colors hover:bg-[#F7F5F0]"
          >
            Hủy bỏ
          </button>
          {mode === 'link' ? (
            <button
              type="submit"
              form="kpv-link-form"
              disabled={isLoading}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#991B1B] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#7F1D1D] disabled:opacity-60"
            >
              {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>{isLoading ? 'Đang tải từ kpv.vn...' : 'Tải & Tạo slide'}</span>
            </button>
          ) : (
            <button
              type="submit"
              form="kpv-paste-form"
              className="min-h-[42px] rounded-lg bg-[#991B1B] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#7F1D1D]"
            >
              Tạo slide tự động
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
