import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import type { HourId } from './src/types/liturgy';
import { convertKpvPrayerDataToSlides, type KpvPrayerResponseData } from './src/utils/kpvConverter';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_KPV_HOSTS = new Set([
  'kpv.vn',
  'www.kpv.vn',
  'ktcgkpv.org',
  'www.ktcgkpv.org',
]);

const HOUR_TO_KTCG_PRAYER: Record<HourId, { activePrayer: string; daytimeHour?: string }> = {
  'kinh-sang': { activePrayer: 'morningPrayer' },
  'kinh-trua': { activePrayer: 'daytimePrayer', daytimeHour: 'h6' },
  'kinh-chieu': { activePrayer: 'eveningPrayer' },
  'kinh-toi': { activePrayer: 'nightPrayer' },
  'kinh-sach': { activePrayer: 'officeReading' },
};

const VALID_HOUR_IDS = new Set<HourId>([
  'kinh-sang',
  'kinh-trua',
  'kinh-chieu',
  'kinh-toi',
  'kinh-sach',
]);

function validateKpvUrl(rawUrl: unknown): URL | null {
  if (typeof rawUrl !== 'string') return null;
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

function inferHourFromUrl(url: URL, fallback: HourId): HourId {
  const full = `${url.pathname} ${url.search} ${url.hash}`.toLowerCase();
  if (/morning|lauds|kinh-sang|sang/.test(full)) return 'kinh-sang';
  if (/evening|vespers|kinh-chieu|chieu/.test(full)) return 'kinh-chieu';
  if (/daytime|terce|sext|none|midday|kinh-trua|trua/.test(full)) return 'kinh-trua';
  if (/night|compline|kinh-toi|toi/.test(full)) return 'kinh-toi';
  if (/office|readings|matins|kinh-sach|sach/.test(full)) return 'kinh-sach';
  return fallback;
}

function extractDateParams(url: URL, dateOffset: unknown): URLSearchParams {
  const params = new URLSearchParams();

  // Check if URL contains explicit YYYY-MM-DD date parameter or path segment
  const dateParam = url.searchParams.get('date') || url.pathname;
  const isoMatch = dateParam.match(/\b(20\d{2})-(\d{1,2})-(\d{1,2})\b/);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]);
    const day = Number(isoMatch[3]);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      params.set('day', String(day));
      params.set('month', String(month));
      params.set('year', String(year));
      return params;
    }
  }

  // Otherwise use seldate: 0 = yesterday, 1 = today, 2 = tomorrow
  const selDate = dateOffset === 0 || dateOffset === 2 ? String(dateOffset) : '1';
  params.set('seldate', selDate);
  return params;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.post('/api/fetch-kpv', async (req, res) => {
    const parsedUrl = validateKpvUrl(req.body?.url);
    if (!parsedUrl) {
      res.status(400).json({
        ok: false,
        reason: 'invalid_url',
        message: 'Vui lòng dán đường dẫn HTTPS hợp lệ từ kpv.vn hoặc ktcgkpv.org (VD: https://kpv.vn/liturgy/hours).',
      });
      return;
    }

    const requestedHour: HourId = VALID_HOUR_IDS.has(req.body?.hourId)
      ? (req.body.hourId as HourId)
      : 'kinh-sang';
    const resolvedHour = inferHourFromUrl(parsedUrl, requestedHour);
    const mapping = HOUR_TO_KTCG_PRAYER[resolvedHour];

    const formBody = extractDateParams(parsedUrl, req.body?.dateOffset);
    formBody.set('active_prayer', mapping.activePrayer);
    if (mapping.daytimeHour) {
      formBody.set('daytime_hour', mapping.daytimeHour);
    }

    try {
      const response = await fetch('https://ktcgkpv.org/readings/prayer', {
        method: 'POST',
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
          Accept: 'application/json, text/javascript, */*; q=0.01',
          'User-Agent': 'Mozilla/5.0 (compatible; KinhPhungVuTV/1.0)',
        },
        body: formBody.toString(),
        signal: AbortSignal.timeout(10000),
      });

      if (!response.ok) {
        res.status(200).json({
          ok: false,
          reason: 'upstream_error',
          message: `Không thể tải giờ kinh từ máy chủ Nhóm Phiên Dịch CGKPV (mã ${response.status}). Bạn có thể thử lại hoặc dán trực tiếp văn bản.`,
        });
        return;
      }

      const json = (await response.json()) as {
        success?: boolean;
        msg?: string;
        data?: KpvPrayerResponseData;
      };

      if (!json.success || !json.data) {
        res.status(200).json({
          ok: false,
          reason: 'no_data',
          message: json.msg || 'Không có dữ liệu giờ kinh cho ngày đã chọn.',
        });
        return;
      }

      const converted = convertKpvPrayerDataToSlides(json.data, resolvedHour);
      if (converted.slides.length <= 1) {
        res.status(200).json({
          ok: false,
          reason: 'limited_hour',
          message:
            'Giờ kinh này trên kpv.vn dùng bản kinh chung theo ngày trong tuần. Bạn có thể chọn Kinh Sáng / Kinh Trưa / Kinh Chiều / Kinh Sách hoặc dán nội dung trực tiếp.',
        });
        return;
      }

      res.json({
        ok: true,
        hourId: resolvedHour,
        feastTitle: converted.feastTitle,
        season: converted.season,
        slides: converted.slides,
        sourceLabel: 'Nguồn chính thức kpv.vn (CGKPV)',
      });
    } catch {
      res.status(200).json({
        ok: false,
        reason: 'network_error',
        message:
          'Không thể kết nối tới nguồn dữ liệu kpv.vn lúc này. Vui lòng thử lại sau vài giây hoặc dùng mục Dán văn bản.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
