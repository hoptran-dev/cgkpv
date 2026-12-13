import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_PATH = path.join(ROOT_DIR, 'public', 'kpv-cache', 'daily.json');

const HOUR_MAP = [
  { id: 'kinh-sang', activePrayer: 'morningPrayer' },
  { id: 'kinh-trua', activePrayer: 'daytimePrayer', daytimeHour: 'h6' },
  { id: 'kinh-chieu', activePrayer: 'eveningPrayer' },
  { id: 'kinh-toi', activePrayer: 'nightPrayer' },
  { id: 'kinh-sach', activePrayer: 'officeReading' },
];

const DATE_OFFSETS = [0, 1, 2]; // 0: yesterday, 1: today, 2: tomorrow

async function fetchOne(hour, dateOffset) {
  const formBody = new URLSearchParams();
  formBody.set('seldate', String(dateOffset));
  formBody.set('active_prayer', hour.activePrayer);
  if (hour.daytimeHour) {
    formBody.set('daytime_hour', hour.daytimeHour);
  }

  const response = await fetch('https://ktcgkpv.org/readings/prayer', {
    method: 'POST',
    headers: {
      'X-Requested-With': 'XMLHttpRequest',
      'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
      Accept: 'application/json, text/javascript, */*; q=0.01',
      'User-Agent': 'Mozilla/5.0 (compatible; KinhPhungVuTV/1.0)',
    },
    body: formBody.toString(),
    signal: AbortSignal.timeout(12000),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const json = await response.json();
  if (!json?.success || !json?.data) {
    return null;
  }
  return json.data;
}

async function main() {
  const entries = {};
  let successCount = 0;

  for (const hour of HOUR_MAP) {
    entries[hour.id] = {};
    for (const offset of DATE_OFFSETS) {
      try {
        const data = await fetchOne(hour, offset);
        if (data) {
          entries[hour.id][String(offset)] = data;
          successCount += 1;
        }
      } catch (err) {
        console.warn(`[sync-kpv] Skipped ${hour.id} (offset ${offset}): ${err.message}`);
      }
    }
  }

  if (successCount === 0) {
    console.warn('[sync-kpv] Could not fetch any entries; keeping existing cache if present.');
    return;
  }

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  const payload = {
    generatedAt: new Date().toISOString(),
    source: 'https://ktcgkpv.org/readings/prayer',
    entries,
  };
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(payload), 'utf-8');
  console.log(`[sync-kpv] Saved ${successCount} liturgy entries to public/kpv-cache/daily.json`);
}

main().catch((err) => {
  console.error('[sync-kpv] Unexpected error:', err);
  process.exitCode = 1;
});
