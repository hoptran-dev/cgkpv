import type { RgbColor } from '../types/liturgy';

export const DEFAULT_CUSTOM_BG_RGB: RgbColor = { r: 22, g: 34, b: 56 };

export const CUSTOM_TV_COLOR_SWATCHES: Array<{ name: string; rgb: RgbColor }> = [
  { name: 'Xanh đêm thánh', rgb: { r: 22, g: 34, b: 56 } },
  { name: 'Tím Mùa Vọng', rgb: { r: 46, g: 24, b: 64 } },
  { name: 'Đỏ phụng vụ', rgb: { r: 74, g: 20, b: 24 } },
  { name: 'Xanh lá dịu', rgb: { r: 20, g: 48, b: 36 } },
  { name: 'Nâu gỗ trầm', rgb: { r: 44, g: 33, b: 25 } },
  { name: 'Kem giấy ấm', rgb: { r: 247, g: 241, b: 225 } },
  { name: 'Xanh phấn sáng', rgb: { r: 235, g: 243, b: 252 } },
];

export function clampRgbChannel(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(255, Math.round(value)));
}

export function normalizeRgb(input?: Partial<RgbColor> | null): RgbColor {
  if (!input) return { ...DEFAULT_CUSTOM_BG_RGB };
  return {
    r: clampRgbChannel(typeof input.r === 'number' ? input.r : DEFAULT_CUSTOM_BG_RGB.r),
    g: clampRgbChannel(typeof input.g === 'number' ? input.g : DEFAULT_CUSTOM_BG_RGB.g),
    b: clampRgbChannel(typeof input.b === 'number' ? input.b : DEFAULT_CUSTOM_BG_RGB.b),
  };
}

export function rgbToHex(rgb: RgbColor): string {
  const safe = normalizeRgb(rgb);
  const toHex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${toHex(safe.r)}${toHex(safe.g)}${toHex(safe.b)}`;
}

export function hexToRgb(hex: string): RgbColor | null {
  const cleaned = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return {
      r: parseInt(cleaned[0] + cleaned[0], 16),
      g: parseInt(cleaned[1] + cleaned[1], 16),
      b: parseInt(cleaned[2] + cleaned[2], 16),
    };
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return {
      r: parseInt(cleaned.slice(0, 2), 16),
      g: parseInt(cleaned.slice(2, 4), 16),
      b: parseInt(cleaned.slice(4, 6), 16),
    };
  }
  return null;
}

export function rgbToCss(rgb: RgbColor): string {
  const safe = normalizeRgb(rgb);
  return `rgb(${safe.r}, ${safe.g}, ${safe.b})`;
}

/**
 * Computes WCAG 2.1 relative luminance (0..1) and returns true when dark ink
 * provides stronger contrast on this custom TV background.
 */
export function isLightRgb(rgb: RgbColor): boolean {
  const safe = normalizeRgb(rgb);
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const luminance =
    0.2126 * toLinear(safe.r) +
    0.7152 * toLinear(safe.g) +
    0.0722 * toLinear(safe.b);
  return luminance > 0.36;
}
