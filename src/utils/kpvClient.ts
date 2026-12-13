import type { HourId, LiturgicalSeason, LiturgySlide } from '../types/liturgy';
import { convertKpvPrayerDataToSlides, type KpvPrayerResponseData } from './kpvConverter';

const ALLOWED_KPV_HOSTS = new Set([
  'kpv.vn',
  'www.kpv.vn',
  'ktcgkpv.org',
  'www.ktcgkpv.org',
]);

export interface KpvClientResult {
  ok: boolean;
  hourId?: HourId;
  feastTitle?: string;
  season?: LiturgicalSeason;
  slides?: LiturgySlide[];
  sourceLabel?: string;
  message?: string;
}

export interface StaticKpvCachePayload {
  generatedAt?: string;
  entries?: Partial<Record<HourId, Record<string, KpvPrayerResponseData>>>;
}

export function validateKpvUrlClient(rawUrl: string): URL | null {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 500) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    if (!ALLOWED_KPV_HOSTS.has(parsed.hostname.toLowerCase())) return null;
    if (parsed.username || parsed.password) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function inferHourFromKpvUrl(url: URL, fallback: HourId): HourId {
  const full = `${url.pathname} ${url.search} ${url.hash}`.toLowerCase();
  if (/morning|lauds|kinh-sang|sang/.test(full)) return 'kinh-sang';
  if (/evening|vespers|kinh-chieu|chieu/.test(full)) return 'kinh-chieu';
  if (/daytime|terce|sext|none|midday|kinh-trua|trua/.test(full)) return 'kinh-trua';
  if (/night|compline|kinh-toi|toi/.test(full)) return 'kinh-toi';
  if (/office|readings|matins|kinh-sach|sach/.test(full)) return 'kinh-sach';
  return fallback;
}

export function resolveSlidesFromStaticCache(
  cache: StaticKpvCachePayload,
  resolvedHour: HourId,
  dateOffset: 0 | 1 | 2,
): KpvClientResult {
  const entry = cache.entries?.[resolvedHour]?.[String(dateOffset)];
  if (!entry) {
    return {
      ok: false,
      message:
        'Chưa có dữ liệu tĩnh cho giờ kinh hoặc ngày này trên bản GitHub Pages. Bạn có thể chọn Kinh Sáng / Kinh Trưa / Kinh Chiều / Kinh Sách (Hôm nay) hoặc dùng tab Dán văn bản.',
    };
  }

  const converted = convertKpvPrayerDataToSlides(entry, resolvedHour);
  if (converted.slides.length <= 1) {
    return {
      ok: false,
      message:
        'Giờ kinh này trên kpv.vn dùng bản kinh chung theo ngày trong tuần. Bạn có thể chọn Kinh Sáng / Kinh Trưa / Kinh Chiều / Kinh Sách hoặc dán nội dung trực tiếp.',
    };
  }

  return {
    ok: true,
    hourId: resolvedHour,
    feastTitle: converted.feastTitle,
    season: converted.season,
    slides: converted.slides,
    sourceLabel: 'Nguồn chính thức kpv.vn (CGKPV)',
  };
}

export async function fetchKpvSlidesClient(params: {
  url: string;
  hourId: HourId;
  dateOffset: 0 | 1 | 2;
}): Promise<KpvClientResult> {
  const parsedUrl = validateKpvUrlClient(params.url);
  if (!parsedUrl) {
    return {
      ok: false,
      message:
        'Vui lòng dán đường dẫn HTTPS hợp lệ từ kpv.vn hoặc ktcgkpv.org (VD: https://kpv.vn/liturgy/hours).',
    };
  }

  const resolvedHour = inferHourFromKpvUrl(parsedUrl, params.hourId);

  const isStaticGithubPages =
    typeof window !== 'undefined' &&
    window.location.hostname.toLowerCase().endsWith('.github.io');

  // 1) Try full-stack Express proxy when running locally or on AI Studio
  if (!isStaticGithubPages) {
    try {
      const apiResponse = await fetch('./api/fetch-kpv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: parsedUrl.toString(),
          hourId: resolvedHour,
          dateOffset: params.dateOffset,
        }),
      });

      const contentType = apiResponse.headers.get('content-type') || '';
      if (apiResponse.ok && contentType.includes('application/json')) {
        const json = (await apiResponse.json()) as KpvClientResult;
        if (typeof json.ok === 'boolean') {
          return json;
        }
      }
    } catch {
      // Fall through to static GitHub Pages cache
    }
  }

  // 2) Fallback to daily pre-synced CGKPV cache bundled for GitHub Pages static hosting
  try {
    const cacheResponse = await fetch('./kpv-cache/daily.json', {
      cache: 'no-cache',
    });
    if (cacheResponse.ok) {
      const cache = (await cacheResponse.json()) as StaticKpvCachePayload;
      return resolveSlidesFromStaticCache(cache, resolvedHour, params.dateOffset);
    }
  } catch {
    // Fall through to helpful error message
  }

  return {
    ok: false,
    message:
      'Không thể tải dữ liệu từ kpv.vn lúc này. Vui lòng thử lại hoặc chuyển sang tab Dán văn bản.',
  };
}
