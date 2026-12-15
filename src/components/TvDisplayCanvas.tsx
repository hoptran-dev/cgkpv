import { useEffect, useState } from 'react';
import type { HourId, LiturgySlide, SpeakerRole, TvDisplaySettings } from '../types/liturgy';
import { LITURGICAL_SEASONS } from '../utils/liturgyParser';
import {
  computeFittedBodyFontSizeCqw,
  formatLiturgicalDisplayText,
  groupTabularRows,
  parseSectionHeader,
} from '../utils/tvTypography';

import morningSanctuaryImg from '../assets/images/sanctuary_morning_light_1797062749758.jpg';
import eveningSanctuaryImg from '../assets/images/sanctuary_evening_vespers_1797062749437.jpg';

const MORNING_SANCTUARY_IMG = morningSanctuaryImg;
const EVENING_SANCTUARY_IMG = eveningSanctuaryImg;

interface TvDisplayCanvasProps {
  hourId: HourId;
  hourName: string;
  feastTitle: string;
  slide: LiturgySlide | null;
  slideIndex: number;
  totalSlides: number;
  settings: TvDisplaySettings;
  className?: string;
}

const FONT_SCALE_NUM: Record<TvDisplaySettings['tvFontSize'], { body: number; section: number; hour: number }> = {
  sm: { body: 2.75, section: 1.65, hour: 1.45 },
  md: { body: 3.3, section: 1.8, hour: 1.55 },
  lg: { body: 3.9, section: 1.95, hour: 1.65 },
  xl: { body: 4.55, section: 2.1, hour: 1.75 },
};

function getRoleTextColor(role: SpeakerRole | undefined, isLightTheme: boolean): string {
  if (isLightTheme) {
    switch (role) {
      case 'leader':
      case 'xd':
      case 'x':
      case 'star':
        return 'text-[#991B1B]';
      case 'response':
        return 'text-[#1E3A8A]';
      case 'antiphon':
        return 'text-[#92400E]';
      case 'choir1':
        return 'text-[#7C2D12]';
      case 'choir2':
        return 'text-[#166534]';
      default:
        return 'text-[#575047]';
    }
  }

  switch (role) {
    case 'leader':
    case 'xd':
    case 'x':
    case 'star':
      return 'text-[#FCA5A5]';
    case 'response':
      return 'text-[#93C5FD]';
    case 'antiphon':
      return 'text-[#FCD34D]';
    case 'choir1':
      return 'text-[#FDBA74]';
    case 'choir2':
      return 'text-[#86EFAC]';
    default:
      return 'text-[#D6D3CD]';
  }
}

export function TvDisplayCanvas({
  hourId,
  hourName,
  feastTitle,
  slide,
  settings,
  className = '',
}: TvDisplayCanvasProps) {
  const [nowText, setNowText] = useState(() => formatVietnamClock(new Date()));
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowText(formatVietnamClock(new Date()));
    }, 15000);
    return () => window.clearInterval(timer);
  }, []);

  const isEveningHour = hourId === 'kinh-chieu' || hourId === 'kinh-toi';
  const backdropSrc = isEveningHour ? EVENING_SANCTUARY_IMG : MORNING_SANCTUARY_IMG;
  const seasonInfo = LITURGICAL_SEASONS[settings.season] ?? LITURGICAL_SEASONS['thuong-nien'];

  if (settings.screenState === 'blackout') {
    return (
      <div
        data-testid="tv-display-canvas"
        data-screen-state="blackout"
        className={`tv-stage relative aspect-video w-full overflow-hidden bg-[#07080A] select-none ${className}`}
        aria-label="Màn hình Tivi đang ở chế độ tắt đen"
      />
    );
  }

  if (settings.screenState === 'standby') {
    return (
      <div
        data-testid="tv-display-canvas"
        data-screen-state="standby"
        className={`tv-stage relative aspect-video w-full overflow-hidden bg-[#12100E] text-[#FAF8F5] select-none ${className}`}
      >
        {!imgFailed && (
          <img
            src={backdropSrc}
            alt="Không gian thánh đường trang nghiêm"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover opacity-55"
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0B0A09]/92 via-[#0B0A09]/60 to-[#0B0A09]/72"
          aria-hidden="true"
        />

        <div className="relative z-10 flex h-full w-full flex-col items-center justify-between px-[7%] py-[6%] text-center">
          <div
            className="flex items-center gap-[1.5cqw] font-medium tracking-[0.14em] text-[#E7DFD3]/90 uppercase"
            style={{ fontSize: '1.45cqw' }}
          >
            <span>{settings.parishName || 'Cộng Đoàn Phụng Vụ'}</span>
            <span aria-hidden="true">·</span>
            <span>{seasonInfo.name}</span>
          </div>

          <div className="flex max-w-[84%] flex-col items-center">
            <div
              className="mb-[2.2cqw] h-[1px] w-[10cqw]"
              style={{ backgroundColor: seasonInfo.tvAccentDark }}
              aria-hidden="true"
            />
            <h2
              className="font-serif font-semibold tracking-tight text-[#FFFDF9] [text-wrap:balance]"
              style={{ fontSize: '5.4cqw', lineHeight: 1.18 }}
            >
              {hourName}
            </h2>
            <p
              className="mt-[1.4cqw] text-[#E7E2D8] [text-wrap:balance]"
              style={{ fontSize: '2.1cqw', lineHeight: 1.45 }}
            >
              {feastTitle}
            </p>
            {settings.standbyMessage && (
              <p
                className="mt-[3cqw] max-w-[68cqw] font-serif italic text-[#D6CFC2]"
                style={{ fontSize: '1.85cqw', lineHeight: 1.5 }}
              >
                {settings.standbyMessage}
              </p>
            )}
          </div>

          <div
            className="flex items-center gap-[2cqw] font-mono tabular-nums text-[#E5DDD0]/85"
            style={{ fontSize: '1.65cqw' }}
          >
            <span>{nowText}</span>
            <span aria-hidden="true">·</span>
            <span>Các Giờ Kinh Phụng Vụ</span>
          </div>
        </div>
      </div>
    );
  }

  const isLightTheme = settings.tvTheme === 'parchment-warm';
  const isPhotoTheme = settings.tvTheme === 'photo-sanctuary';
  const baseScale = FONT_SCALE_NUM[settings.tvFontSize];
  const isSerif = settings.tvFontFamily === 'serif';

  const isTabularSlide =
    slide?.layout === 'tabular' ||
    Boolean(slide?.lines.some((l) => Boolean(l.label)));

  const fittedBodyCqw = computeFittedBodyFontSizeCqw({
    slide,
    baseBodyCqw: baseScale.body,
    isSerif,
    isTabular: isTabularSlide,
    showRoleCues: settings.showRoleCues,
  });
  const bodySizeCqw = `${fittedBodyCqw.toFixed(2)}cqw`;

  const containerSurfaceClass = isLightTheme
    ? 'bg-[#FBF6E9] text-[#29221A]'
    : 'bg-[#101215] text-[#FAF8F4]';

  const bodyFontClass = isSerif ? 'font-serif' : 'font-sans';
  const headerParts = parseSectionHeader(slide?.section || hourName);
  const tabularBlocks =
    slide && isTabularSlide ? groupTabularRows(slide.lines, settings.showRoleCues) : [];

  return (
    <div
      data-testid="tv-display-canvas"
      data-screen-state="live"
      data-tv-theme={settings.tvTheme}
      data-tv-font-size={settings.tvFontSize}
      className={`tv-stage relative aspect-video w-full overflow-hidden select-none transition-colors duration-200 ${containerSurfaceClass} ${className}`}
    >
      {isPhotoTheme && !imgFailed && (
        <>
          <img
            src={backdropSrc}
            alt="Nền không gian thánh đường dịu nhẹ"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-[#0B0C0F]/85 via-[#0B0C0F]/72 to-[#0B0C0F]/88"
            aria-hidden="true"
          />
        </>
      )}

      <div className="relative z-10 flex h-full w-full flex-col px-[6.5%] py-[5%]">
        {/* Top liturgical section header — distinct primary (text chính) and secondary (text phụ) hierarchy */}
        <div
          className={`flex items-baseline justify-between gap-[2cqw] border-b pb-[1.5cqw] ${
            isLightTheme ? 'border-[#E2D8C4]' : 'border-white/12'
          }`}
        >
          <div className="flex min-w-0 items-baseline gap-[0.95cqw]">
            <span
              className="shrink-0 font-semibold tracking-wide"
              style={{
                fontSize: `${baseScale.section}cqw`,
                color: isLightTheme ? seasonInfo.tvAccentLight : seasonInfo.tvAccentDark,
              }}
            >
              {headerParts.primary}
            </span>

            {headerParts.secondary && (
              <>
                {!headerParts.secondary.startsWith('(') && (
                  <span
                    aria-hidden="true"
                    className={`shrink-0 ${isLightTheme ? 'text-[#B8AC99]' : 'text-white/30'}`}
                    style={{ fontSize: `${(baseScale.section * 0.82).toFixed(2)}cqw` }}
                  >
                    —
                  </span>
                )}
                <span
                  className={`min-w-0 truncate font-normal italic ${
                    isLightTheme ? 'text-[#6B645A]' : 'text-white/70'
                  }`}
                  style={{ fontSize: `${(baseScale.section * 0.82).toFixed(2)}cqw` }}
                >
                  {headerParts.secondary}
                </span>
              </>
            )}
          </div>

          <span
            className={`shrink-0 font-medium ${isLightTheme ? 'text-[#6B645A]' : 'text-white/60'}`}
            style={{ fontSize: `${baseScale.hour}cqw` }}
          >
            {hourName}
          </span>
        </div>

        {/* Center prayer text */}
        <div className="flex flex-1 flex-col justify-center py-[2.2cqw]">
          {slide && slide.lines.length > 0 ? (
            isTabularSlide ? (
              /* Compact per-block two-column layout so ĐC sits snugly next to its text */
              <div className={`space-y-[2.2cqw] ${bodyFontClass}`}>
                {tabularBlocks.map((block, blockIdx) => {
                  const colGapClass =
                    block.maxLabelChars <= 3 ? 'gap-x-[1.5cqw]' : 'gap-x-[2.1cqw]';
                  return (
                    <div
                      key={`${slide.id}-block-${blockIdx}`}
                      className={`grid items-baseline gap-y-[1.45cqw] ${colGapClass}`}
                      style={{
                        gridTemplateColumns: block.hasLabels ? 'max-content 1fr' : '1fr',
                      }}
                    >
                      {block.rows.map((row) => (
                        <div key={`${slide.id}-row-${row.originalIndex}`} className="contents">
                          {block.hasLabels && (
                            <span
                              className={`font-sans font-semibold not-italic whitespace-nowrap ${getRoleTextColor(
                                row.line.role,
                                isLightTheme,
                              )}`}
                              style={{
                                fontSize: `calc(${bodySizeCqw} * 0.78)`,
                                lineHeight: 1.4,
                              }}
                            >
                              {row.label}
                            </span>
                          )}
                          <p
                            className={`whitespace-pre-line tracking-[0.01em] [text-wrap:balance] ${
                              row.line.isItalic ? 'italic' : ''
                            } ${
                              row.line.isBold
                                ? 'font-bold'
                                : isLightTheme
                                  ? 'font-medium'
                                  : 'font-normal'
                            }`}
                            style={{
                              fontSize: bodySizeCqw,
                              lineHeight: 1.42,
                            }}
                          >
                            {formatLiturgicalDisplayText(row.line.text)}
                          </p>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            ) : slide.layout === 'intercession' ? (
              /* Lời cầu layout — 2 đoạn per slide with italic response (Hình 4) */
              <div className={`space-y-[2.4cqw] ${bodyFontClass}`}>
                {slide.lines.map((line, idx) => (
                  <p
                    key={`${slide.id}-inter-${idx}`}
                    className={`whitespace-pre-line tracking-[0.01em] [text-wrap:pretty] ${
                      line.isItalic ? 'italic' : ''
                    } ${
                      line.isItalic
                        ? isLightTheme
                          ? 'text-[#3D3126]'
                          : 'text-[#FDE68A]'
                        : 'font-normal'
                    }`}
                    style={{
                      fontSize: bodySizeCqw,
                      lineHeight: 1.46,
                    }}
                  >
                    {formatLiturgicalDisplayText(line.text)}
                  </p>
                ))}
              </div>
            ) : (
              /* Standard stanza / Lời Chúa / Lời nguyện layout */
              <div className={`space-y-[1.45cqw] ${bodyFontClass}`}>
                {slide.lines.map((line, idx) => (
                  <p
                    key={`${slide.id}-line-${idx}`}
                    className={`whitespace-pre-line tracking-[0.01em] [text-wrap:pretty] ${
                      line.gapBefore ? 'pt-[1.8cqw]' : ''
                    } ${line.isItalic ? 'italic' : ''} ${
                      line.isBold ? 'font-bold' : isLightTheme ? 'font-medium' : 'font-normal'
                    }`}
                    style={{
                      fontSize: bodySizeCqw,
                      lineHeight: 1.44,
                    }}
                  >
                    {formatLiturgicalDisplayText(line.text)}
                  </p>
                ))}
              </div>
            )
          ) : (
            <p
              className={`text-center ${isLightTheme ? 'text-[#6B645A]' : 'text-white/60'}`}
              style={{ fontSize: '2.4cqw' }}
            >
              Chưa có nội dung cho trang trình chiếu này.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function formatVietnamClock(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}
