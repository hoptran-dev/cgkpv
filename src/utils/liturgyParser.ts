import type { LiturgicalSeason, LiturgySlide, SlideLayout, SlideLine, SpeakerRole } from '../types/liturgy';

export interface ParseOptions {
  defaultSection?: string;
}

type SectionKind =
  | 'giao-dau'
  | 'thanh-thi'
  | 'ca-vinh'
  | 'loi-chua'
  | 'xuong-dap'
  | 'thanh-ca-tin-mung'
  | 'loi-cau'
  | 'loi-nguyen'
  | 'other';

const SECTION_RULES: Array<{ pattern: RegExp; kind: SectionKind; fallbackTitle: string }> = [
  { pattern: /^(?:giáo đầu|mở đầu|kinh mở đầu)\b/i, kind: 'giao-dau', fallbackTitle: 'Giáo đầu' },
  { pattern: /^thánh thi\b/i, kind: 'thanh-thi', fallbackTitle: 'Thánh thi' },
  { pattern: /^(?:ca vịnh|thánh vịnh|tv\s*\d+|tc\s)/i, kind: 'ca-vinh', fallbackTitle: 'Ca vịnh' },
  { pattern: /^(?:lời chúa|bài đọc ngắn|bài đọc)\b/i, kind: 'loi-chua', fallbackTitle: 'Lời Chúa' },
  { pattern: /^xướng đáp\b/i, kind: 'xuong-dap', fallbackTitle: 'Xướng đáp' },
  {
    pattern: /^(?:thánh ca tin mừng|benedictus|magnificat|nunc dimittis|thánh ca da-ca-ri-a|thánh ca đức ma-ri-a|thánh ca si-mê-ôn)\b/i,
    kind: 'thanh-ca-tin-mung',
    fallbackTitle: 'Thánh ca Tin Mừng',
  },
  { pattern: /^lời cầu\b/i, kind: 'loi-cau', fallbackTitle: 'Lời cầu' },
  { pattern: /^lời nguyện\b/i, kind: 'loi-nguyen', fallbackTitle: 'Lời nguyện' },
];

const ROLE_PREFIXES: Array<{ regex: RegExp; role: SpeakerRole; label: string }> = [
  { regex: /^(?:xđ)\s*[:.\-–]?\s+/i, role: 'xd', label: 'XĐ' },
  { regex: /^\*\s+/, role: 'star', label: '*' },
  { regex: /^(?:chủ sự|cs)\s*[:.\-–]?\s+/i, role: 'leader', label: 'Chủ sự' },
  { regex: /^(?:cộng đoàn|cđ)\s*[:.\-–]?\s+/i, role: 'response', label: 'Cộng đoàn' },
  { regex: /^(?:đc|điệp ca)\s*[:.\-–]?\s+/i, role: 'antiphon', label: 'ĐC' },
  { regex: /^(?:xướng|x)\s*[:.\-–]\s*/i, role: 'x', label: 'X' },
  { regex: /^X\s+(?=\p{Lu})/u, role: 'x', label: 'X' },
  { regex: /^(?:đáp|đ|thưa)\s*[:.\-–]\s*/i, role: 'response', label: 'Đ' },
  { regex: /^(?:bè\s*1|bên\s*1|b1)\s*[:.\-–]\s*/i, role: 'choir1', label: 'Bè 1' },
  { regex: /^(?:bè\s*2|bên\s*2|b2)\s*[:.\-–]\s*/i, role: 'choir2', label: 'Bè 2' },
];

export function stripHtmlToPlainText(input: string): string {
  if (!input) return '';

  const withoutBlocks = input
    .replace(/<script[\s\S]*?<\/script>/gi, '\n')
    .replace(/<style[\s\S]*?<\/style>/gi, '\n')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, '\n')
    .replace(/<(?:br|\/p|\/div|\/h[1-6]|\/li|\/tr|\/blockquote)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, '');

  const decoded = withoutBlocks
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&#(\d+);/g, (_, code) => {
      const num = Number(code);
      return Number.isFinite(num) && num > 0 && num < 0x10ffff
        ? String.fromCodePoint(num)
        : '';
    });

  return decoded
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function detectSpeakerRole(rawLine: string): SlideLine {
  const trimmed = rawLine.trim();
  if (!trimmed) {
    return { text: '' };
  }

  for (const { regex, role, label } of ROLE_PREFIXES) {
    if (regex.test(trimmed)) {
      const cleaned = trimmed.replace(regex, '').trim();
      return {
        text: cleaned || trimmed,
        role,
        label,
        isItalic: role === 'antiphon' || role === 'rubric',
      };
    }
  }

  return {
    text: trimmed,
    role: 'all',
  };
}

function normalizeSectionHeading(line: string): { isHeading: boolean; kind: SectionKind; title: string } {
  const clean = line.trim();
  if (!clean || clean.length > 110) {
    return { isHeading: false, kind: 'other', title: '' };
  }

  for (const rule of SECTION_RULES) {
    if (rule.pattern.test(clean)) {
      if (rule.kind === 'giao-dau') {
        return { isHeading: true, kind: 'giao-dau', title: 'Giáo đầu' };
      }
      if (rule.kind === 'thanh-thi') {
        return { isHeading: true, kind: 'thanh-thi', title: 'Thánh thi' };
      }
      if (rule.kind === 'xuong-dap') {
        return { isHeading: true, kind: 'xuong-dap', title: 'Xướng đáp' };
      }
      if (rule.kind === 'loi-cau') {
        return { isHeading: true, kind: 'loi-cau', title: 'Lời cầu' };
      }
      if (rule.kind === 'loi-nguyen') {
        return { isHeading: true, kind: 'loi-nguyen', title: 'Lời nguyện' };
      }
      if (rule.kind === 'ca-vinh') {
        const formatted = /^ca vịnh/i.test(clean)
          ? clean.replace(/^ca vịnh/i, 'Ca Vịnh')
          : /^thánh vịnh/i.test(clean)
            ? clean.replace(/^thánh vịnh/i, 'Ca Vịnh Tv')
            : `Ca Vịnh ${clean}`;
        return { isHeading: true, kind: 'ca-vinh', title: formatted };
      }
      return {
        isHeading: true,
        kind: rule.kind,
        title: normalizeCase(clean),
      };
    }
  }

  return { isHeading: false, kind: 'other', title: '' };
}

function normalizeCase(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return trimmed;
  if (trimmed === trimmed.toUpperCase()) {
    const lower = trimmed.toLowerCase();
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  }
  return trimmed;
}

export function parseKpvTextToSlides(
  rawInput: string,
  options: ParseOptions = {},
): LiturgySlide[] {
  const plain =
    rawInput.includes('<') && rawInput.includes('>')
      ? stripHtmlToPlainText(rawInput)
      : rawInput.replace(/\r\n?/g, '\n').trim();

  if (!plain) return [];

  // Group paragraphs under detected liturgical sections
  interface SectionBucket {
    kind: SectionKind;
    title: string;
    paragraphs: string[][];
  }

  const buckets: SectionBucket[] = [];
  let current: SectionBucket = {
    kind: 'other',
    title: options.defaultSection ?? 'Giờ Kinh Phụng Vụ',
    paragraphs: [],
  };

  const blocks = plain
    .split(/\n{2,}/)
    .map((b) =>
      b
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
    )
    .filter((lines) => lines.length > 0);

  for (const blockLines of blocks) {
    const head = normalizeSectionHeading(blockLines[0]);
    if (head.isHeading) {
      if (current.paragraphs.length > 0) {
        buckets.push(current);
      }
      current = { kind: head.kind, title: head.title, paragraphs: [] };
      if (blockLines.length > 1) {
        current.paragraphs.push(blockLines.slice(1));
      }
      continue;
    }
    current.paragraphs.push(blockLines);
  }

  if (current.paragraphs.length > 0) {
    buckets.push(current);
  }

  const slides: LiturgySlide[] = [];
  let counter = 1;
  const nextId = () => `imported-slide-${counter++}`;

  for (const bucket of buckets) {
    if (bucket.kind === 'giao-dau') {
      // Giáo đầu -> strictly 1 slide (tabular layout like Hình 5)
      const lines: SlideLine[] = [];
      bucket.paragraphs.forEach((para, pIdx) => {
        para.forEach((raw, lIdx) => {
          const parsed = detectSpeakerRole(raw);
          if (parsed.text) {
            lines.push({
              ...parsed,
              gapBefore: pIdx > 0 && lIdx === 0,
            });
          }
        });
      });
      if (lines.length > 0) {
        slides.push({
          id: nextId(),
          section: bucket.title,
          layout: 'tabular',
          lines,
        });
      }
    } else if (bucket.kind === 'xuong-dap') {
      // Xướng đáp -> strictly 1 slide (tabular layout like Hình 3)
      const lines: SlideLine[] = bucket.paragraphs
        .flat()
        .map((raw) => detectSpeakerRole(raw))
        .filter((l) => l.text);
      if (lines.length > 0) {
        slides.push({
          id: nextId(),
          section: bucket.title,
          layout: 'tabular',
          lines,
        });
      }
    } else if (bucket.kind === 'loi-chua' || bucket.kind === 'loi-nguyen') {
      // Lời Chúa / Lời nguyện -> strictly 1 slide
      const lines: SlideLine[] = bucket.paragraphs.map((para, idx) => ({
        role: 'all',
        text: para.join(' '),
        gapBefore: idx > 0,
      }));
      slides.push({
        id: nextId(),
        section: bucket.title,
        layout: 'standard',
        lines,
      });
    } else if (bucket.kind === 'loi-cau') {
      // Lời cầu -> cứ 2 đoạn 1 slide (like Hình 4)
      for (let i = 0; i < bucket.paragraphs.length; i += 2) {
        const pair = bucket.paragraphs.slice(i, i + 2);
        const lines: SlideLine[] = pair.map((para, idx) => {
          const text = para.join(' ');
          const isItalicResponse = idx === 1;
          return {
            role: isItalicResponse ? 'response' : 'all',
            text,
            isItalic: isItalicResponse,
            gapBefore: idx > 0,
          };
        });
        slides.push({
          id: nextId(),
          section: bucket.title,
          layout: 'intercession',
          lines,
        });
      }
    } else {
      // Thánh thi, Ca vịnh, Thánh ca Tin Mừng, other -> mỗi đoạn 1 slide
      for (const para of bucket.paragraphs) {
        const lines = para.map((raw) => detectSpeakerRole(raw)).filter((l) => l.text);
        if (lines.length === 0) continue;
        const hasLabels = lines.some((l) => Boolean(l.label));
        const layout: SlideLayout = hasLabels ? 'tabular' : 'standard';
        slides.push({
          id: nextId(),
          section: bucket.title,
          layout,
          lines,
        });
      }
    }
  }

  return slides;
}

export function clampSlideIndex(index: number, totalSlides: number): number {
  if (totalSlides <= 0) return 0;
  return Math.max(0, Math.min(totalSlides - 1, Math.floor(index)));
}

export function getNextSlideIndex(current: number, totalSlides: number): number {
  if (totalSlides <= 0) return 0;
  return Math.min(totalSlides - 1, current + 1);
}

export function getPrevSlideIndex(current: number, totalSlides: number): number {
  if (totalSlides <= 0) return 0;
  return Math.max(0, current - 1);
}

export function formatSlideCounter(currentIndex: number, totalSlides: number): string {
  if (totalSlides <= 0) return '00 / 00';
  const cur = String(clampSlideIndex(currentIndex, totalSlides) + 1).padStart(2, '0');
  const tot = String(totalSlides).padStart(2, '0');
  return `${cur} / ${tot}`;
}

export interface SeasonStyle {
  id: LiturgicalSeason;
  name: string;
  accentHex: string;
  tvAccentDark: string;
  tvAccentLight: string;
}

export const LITURGICAL_SEASONS: Record<LiturgicalSeason, SeasonStyle> = {
  'thuong-nien': {
    id: 'thuong-nien',
    name: 'Mùa Thường Niên',
    accentHex: '#166534',
    tvAccentDark: '#86EFAC',
    tvAccentLight: '#166534',
  },
  'vong-chay': {
    id: 'vong-chay',
    name: 'Mùa Vọng / Mùa Chay',
    accentHex: '#6B21A8',
    tvAccentDark: '#D8B4FE',
    tvAccentLight: '#6B21A8',
  },
  'giang-sinh-phuc-sinh': {
    id: 'giang-sinh-phuc-sinh',
    name: 'Mùa Giáng Sinh / Phục Sinh',
    accentHex: '#A16207',
    tvAccentDark: '#FDE047',
    tvAccentLight: '#92400E',
  },
  'tu-dao': {
    id: 'tu-dao',
    name: 'Lễ Trọng / Tử Đạo',
    accentHex: '#991B1B',
    tvAccentDark: '#FCA5A5',
    tvAccentLight: '#991B1B',
  },
};

export function getSpeakerLabel(role?: SpeakerRole): string {
  switch (role) {
    case 'leader':
      return 'Chủ sự';
    case 'response':
      return 'Cộng đoàn';
    case 'choir1':
      return 'Bè 1';
    case 'choir2':
      return 'Bè 2';
    case 'antiphon':
      return 'ĐC';
    case 'xd':
      return 'XĐ';
    case 'star':
      return '*';
    case 'x':
      return 'X';
    default:
      return '';
  }
}
