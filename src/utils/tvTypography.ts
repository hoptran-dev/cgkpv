import type { LiturgySlide, SlideLine } from '../types/liturgy';
import { getSpeakerLabel } from './liturgyParser';

export interface ParsedSectionHeader {
  primary: string;
  secondary?: string;
}

export interface TabularRowItem {
  line: SlideLine;
  originalIndex: number;
  label: string;
}

export interface TabularBlock {
  rows: TabularRowItem[];
  hasLabels: boolean;
  maxLabelChars: number;
}

/**
 * Splits liturgical section headers into primary (text chính) and secondary (text phụ)
 * so Ca Vịnh citations, titles, Scripture references, and Gospel Canticles have clear hierarchy.
 */
export function parseSectionHeader(rawSection: string): ParsedSectionHeader {
  const section = rawSection.trim();
  if (!section) return { primary: '' };

  // Ca Vịnh with explicit spaced dash subtitle:
  // e.g. "Ca Vịnh Tc Is 2,2-5 - Núi đền thờ Chúa đứng tận đỉnh các non cao"
  //   -> primary: "Ca Vịnh Tc Is 2,2-5", secondary: "Núi đền thờ Chúa đứng tận đỉnh các non cao"
  const dashSplit = section.match(/^(Ca\s*Vịnh(?:\s+.+?)?)\s+[-–—]\s+(.+)$/i);
  if (dashSplit) {
    return {
      primary: dashSplit[1].trim(),
      secondary: dashSplit[2].trim(),
    };
  }

  // Ca Vịnh without subtitle, e.g. "Ca Vịnh Tv 148"
  //   -> primary: "Ca Vịnh", secondary: "Tv 148"
  const psalmOnlyMatch = section.match(/^(Ca\s*Vịnh)\s+(.+)$/i);
  if (psalmOnlyMatch) {
    return {
      primary: psalmOnlyMatch[1].trim(),
      secondary: psalmOnlyMatch[2].trim(),
    };
  }

  // Middle-dot separator, e.g. "Thánh ca Tin Mừng · Benedictus"
  const dotIdx = section.indexOf('·');
  if (dotIdx > 0) {
    const primary = section.slice(0, dotIdx).trim();
    const secondary = section.slice(dotIdx + 1).trim();
    if (primary && secondary) {
      return { primary, secondary };
    }
  }

  // Parenthesized reference, e.g. "Lời Chúa (Is 11, 1-3a)"
  const parenMatch = section.match(/^([^(]+?)\s*(\(.+\))$/);
  if (parenMatch) {
    return {
      primary: parenMatch[1].trim(),
      secondary: parenMatch[2].trim(),
    };
  }

  return { primary: section };
}

/**
 * Converts intra-word hyphens (e.g. "Ha-lê-lui-a", "Ki-tô", "Giê-su") to non-breaking hyphens
 * so Vietnamese liturgical names never split awkwardly across lines on TV.
 */
export function formatLiturgicalDisplayText(text: string): string {
  return text.replace(/(\p{L})-(\p{L})/gu, '$1\u2011$2');
}

/**
 * Resolves the visible label for a tabular row while respecting showRoleCues
 * and preserving essential liturgical markers (ĐC, XĐ, *, X).
 */
export function resolveTabularRowLabel(line: SlideLine, showRoleCues: boolean): string {
  const explicitLabel = line.label ?? (showRoleCues ? getSpeakerLabel(line.role) : '');
  if (showRoleCues) return explicitLabel;
  if (
    line.label === '*' ||
    line.label === 'XĐ' ||
    line.label === 'X' ||
    line.label === 'ĐC'
  ) {
    return line.label;
  }
  return '';
}

/**
 * Groups tabular rows into contiguous blocks separated by gapBefore.
 * Each block gets its own compact label column width so "ĐC" never inherits
 * the wider column width of "Cộng đoàn".
 */
export function groupTabularRows(
  lines: SlideLine[],
  showRoleCues: boolean,
): TabularBlock[] {
  const blocks: TabularBlock[] = [];

  lines.forEach((line, idx) => {
    const label = resolveTabularRowLabel(line, showRoleCues);
    const shouldStartNewBlock = blocks.length === 0 || Boolean(line.gapBefore);

    if (shouldStartNewBlock) {
      blocks.push({
        rows: [{ line, originalIndex: idx, label }],
        hasLabels: Boolean(label),
        maxLabelChars: label.length,
      });
    } else {
      const current = blocks[blocks.length - 1];
      current.rows.push({ line, originalIndex: idx, label });
      if (label) {
        current.hasLabels = true;
        current.maxLabelChars = Math.max(current.maxLabelChars, label.length);
      }
    }
  });

  return blocks;
}

/**
 * Computes a fitted body font size (in cqw) that prevents unnecessary soft line-wraps
 * caused by oversized text on poetic/verse/antiphon/tabular slides, while also keeping
 * prose slides (Lời Chúa, Lời nguyện, Lời cầu) cleanly within the 16:9 TV viewport.
 */
export function computeFittedBodyFontSizeCqw(options: {
  slide: LiturgySlide | null;
  baseBodyCqw: number;
  isSerif: boolean;
  isTabular: boolean;
  showRoleCues: boolean;
}): number {
  const { slide, baseBodyCqw, isSerif, isTabular, showRoleCues } = options;
  if (!slide || slide.lines.length === 0) return baseBodyCqw;

  const innerWidthCqw = 87; // 100cqw - 2 * 6.5% horizontal padding
  const maxContentHeightCqw = 38; // Safe vertical region inside 16:9 (56.25cqw tall)
  const charWidthFactor = isSerif ? 0.545 : 0.52;
  const minReadableCqw = 2.05;

  const blocks = isTabular ? groupTabularRows(slide.lines, showRoleCues) : null;

  // Inspect every explicit line to determine whether this slide is verse/short-line or prose
  const explicitLines: Array<{ chars: number; labelChars: number; isItalic: boolean }> = [];

  if (blocks) {
    for (const block of blocks) {
      for (const row of block.rows) {
        const parts = row.line.text.split('\n');
        for (const part of parts) {
          explicitLines.push({
            chars: part.trim().length,
            labelChars: block.hasLabels ? block.maxLabelChars : 0,
            isItalic: Boolean(row.line.isItalic),
          });
        }
      }
    }
  } else {
    for (const line of slide.lines) {
      const parts = line.text.split('\n');
      for (const part of parts) {
        explicitLines.push({
          chars: part.trim().length,
          labelChars: 0,
          isItalic: Boolean(line.isItalic),
        });
      }
    }
  }

  const maxLineChars = explicitLines.reduce((max, item) => Math.max(max, item.chars), 0);
  const isProseSlide =
    slide.layout === 'intercession' ||
    maxLineChars > 58 ||
    /^(Lời Chúa|Lời nguyện|Lời cầu)/i.test(slide.section.trim());

  let fittedCqw = baseBodyCqw;

  if (!isProseSlide && maxLineChars > 0) {
    // Prevent soft line-wrapping on poetic/short lines (<= 58 chars) by scaling down gently
    // while preserving a generous church-readable floor.
    const singleLineFloor = Math.min(baseBodyCqw, Math.max(2.65, baseBodyCqw * 0.7));
    for (const item of explicitLines) {
      if (item.chars === 0) continue;
      const italicBoost = item.isItalic ? 1.02 : 1;
      const effectiveCharFactor = charWidthFactor * italicBoost;

      if (item.labelChars > 0) {
        const totalFactor = item.labelChars * 0.55 * 0.78 + item.chars * effectiveCharFactor;
        const maxForRow = (innerWidthCqw - 2.2) / totalFactor;
        fittedCqw = Math.min(fittedCqw, Math.max(singleLineFloor, maxForRow));
      } else {
        const maxForLine = innerWidthCqw / (item.chars * effectiveCharFactor);
        fittedCqw = Math.min(fittedCqw, Math.max(singleLineFloor, maxForLine));
      }
    }
  }

  // Also ensure total vertical height (including wrapped lines for prose slides) fits without clipping
  const lineHeight = slide.layout === 'intercession' ? 1.46 : 1.43;
  const paragraphGapCount = Math.max(0, slide.lines.length - 1);

  const estimateHeightCqw = (candidateCqw: number): number => {
    let visualLines = 0;
    for (const item of explicitLines) {
      if (item.chars === 0) {
        visualLines += 1;
        continue;
      }
      const labelReserved =
        item.labelChars > 0 ? item.labelChars * 0.55 * candidateCqw * 0.78 + 2.2 : 0;
      const availWidth = Math.max(24, innerWidthCqw - labelReserved);
      const lineWidth = item.chars * charWidthFactor * candidateCqw;
      visualLines += Math.max(1, Math.ceil(lineWidth / availWidth));
    }
    const gapHeight = paragraphGapCount * (slide.layout === 'intercession' ? 2.4 : 1.45);
    return visualLines * candidateCqw * lineHeight + gapHeight;
  };

  while (fittedCqw > minReadableCqw && estimateHeightCqw(fittedCqw) > maxContentHeightCqw) {
    fittedCqw = Math.max(minReadableCqw, Number((fittedCqw - 0.12).toFixed(2)));
  }

  return Number(Math.max(minReadableCqw, Math.min(baseBodyCqw, fittedCqw)).toFixed(2));
}
