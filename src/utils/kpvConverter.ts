import type { HourId, LiturgicalSeason, LiturgySlide, SlideLine } from '../types/liturgy';
import { stripHtmlToPlainText } from './liturgyParser';

export interface KpvPsalmBlock {
  NUMBER?: string | null;
  INDEXING?: string | null;
  SECTION?: string | null;
  TITLE?: string | null;
  CONTENT?: string | null;
}

export interface KpvReadingBlock {
  BOOK?: string | null;
  INDEXING?: string | null;
  TITLE?: string | null;
  CONTENT?: string | null;
}

export interface KpvResponsoryBlock {
  INDEXING?: string | null;
  CONTENT?: string | null;
}

export interface KpvPrayerResponseData {
  date_info?: {
    daily_title?: string;
    season?: string;
    today?: { date?: string; month?: string; year?: string };
  };
  prayer?: unknown;
}

const BENEDICTUS_STANZAS: string[][] = [
  [
    'Chúc tụng Đức Chúa là Thiên Chúa Ít-ra-en,',
    'đã viếng thăm cứu chuộc dân Người.',
    'Từ dòng dõi trung thần Đa-vít,',
    'Người đã cho xuất hiện Vị Cứu Tinh quyền thế giúp ta.',
  ],
  [
    'Như Người đã dùng miệng các vị thánh ngôn sứ',
    'mà phán hứa tự ngàn xưa:',
    'sẽ cứu ta thoát khỏi địch thù,',
    'thoát tay mọi kẻ hằng ghen ghét;',
  ],
  [
    'sẽ trọn bề nhân nghĩa với tổ tiên',
    'và nhớ lại lời xưa giao ước;',
    'Chúa đã thề với tổ phụ Áp-ra-ham',
    'rằng sẽ giải phóng ta khỏi tay địch thù,',
  ],
  [
    'và cho ta chẳng còn sợ hãi,',
    'để ta sống thánh thiện công chính trước nhan Người,',
    'mà phụng thờ Người suốt cả đời ta.',
  ],
  [
    'Hài Nhi hỡi, con sẽ mang tước hiệu',
    'là ngôn sứ của Đấng Tối Cao:',
    'con sẽ đi trước Chúa mở lối cho Người,',
    'bảo cho dân Chúa biết Người sẽ cứu độ là tha hết mọi tội khiên.',
  ],
  [
    'Thiên Chúa ta đầy lòng trắc ẩn,',
    'cho Vầng Đông tự chốn cao vời viếng thăm ta,',
    'soi sáng những ai ngồi nơi tối tăm và trong bóng tử thần,',
    'dẫn ta bước vào đường nẻo bình an.',
  ],
];

const MAGNIFICAT_STANZAS: string[][] = [
  [
    'Linh hồn tôi ngợi khen Đức Chúa,',
    'thần trí tôi hớn hở vui mừng',
    'vì Thiên Chúa, Đấng cứu độ tôi.',
    'Phận nữ tỳ hèn mọn, Người đoái thương nhìn tới;',
  ],
  [
    'từ nay, hết mọi đời sẽ khen tôi diễm phúc.',
    'Đấng Toàn Năng đã làm cho tôi biết bao điều cao cả,',
    'danh Người thật chí thánh chí tôn!',
  ],
  [
    'Đời nọ tới đời kia, Chúa hằng thương xót',
    'những ai kính sợ Người.',
    'Chúa giơ tay biểu dương sức mạnh,',
    'dẹp tan phường lòng trí kiêu căng.',
  ],
  [
    'Chúa hạ bệ những ai quyền thế,',
    'Người nâng cao mọi kẻ khiêm nhường.',
    'Kẻ đói nghèo, Chúa ban của đầy dư,',
    'người giàu có, lại đuổi về tay trắng.',
  ],
  [
    'Chúa độ trì Ít-ra-en, tôi tớ của Người,',
    'như đã hứa cùng cha ông chúng ta,',
    'vì Người nhớ lại lòng thương xót',
    'dành cho tổ phụ Áp-ra-ham và cho con cháu đến muôn đời.',
  ],
];

function cleanHtmlInline(html: string): string {
  return html
    .replace(/<sup[^>]*>[\s\S]*?<\/sup>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .trim();
}

function extractParagraphsFromHtml(html: string | null | undefined): Array<{ text: string; isResponse: boolean }> {
  if (!html) return [];
  const results: Array<{ text: string; isResponse: boolean }> = [];
  const pRegex = /<p([^>]*)>([\s\S]*?)<\/p>/gi;
  let match: RegExpExecArray | null;

  while ((match = pRegex.exec(html)) !== null) {
    const attrs = match[1] || '';
    const inner = match[2] || '';
    const isResponse = /inter-response|antiphon/i.test(attrs);
    const cleaned = cleanHtmlInline(inner);
    if (cleaned) {
      results.push({ text: cleaned, isResponse });
    }
  }

  if (results.length === 0) {
    const fallback = stripHtmlToPlainText(html);
    if (fallback) {
      for (const block of fallback.split(/\n{2,}/)) {
        const t = block.trim();
        if (t) results.push({ text: t, isResponse: false });
      }
    }
  }

  return results;
}

export function mapKpvSeasonCode(code?: string | null): LiturgicalSeason {
  const upper = (code || '').toUpperCase();
  if (upper.includes('ADV') || upper.includes('LEN') || upper.includes('LENT')) {
    return 'vong-chay';
  }
  if (upper.includes('CHR') || upper.includes('EAS') || upper.includes('XMAS')) {
    return 'giang-sinh-phuc-sinh';
  }
  if (upper.includes('RED') || upper.includes('MAR')) {
    return 'tu-dao';
  }
  return 'thuong-nien';
}

function buildPsalmHeading(block: KpvPsalmBlock): string {
  const indexing = (block.INDEXING || '').trim();
  const title = (block.TITLE || '').trim();
  if (indexing && title) {
    return `Ca Vịnh ${indexing} - ${title}`;
  }
  if (indexing) {
    return `Ca Vịnh ${indexing}`;
  }
  if (title) {
    return `Ca Vịnh - ${title}`;
  }
  return 'Ca vịnh';
}

function parseResponsoryToSingleSlide(html: string | null | undefined, id: string): LiturgySlide | null {
  if (!html) return null;

  const pRegex = /<p[^>]*>([\s\S]*?)<\/p>/gi;
  const rows: Array<{ pre: string; bodyLines: string[] }> = [];
  let match: RegExpExecArray | null;

  while ((match = pRegex.exec(html)) !== null) {
    const inner = match[1] || '';
    const preMatch = inner.match(/<span[^>]*class=["'][^"']*pre[^"']*["'][^>]*>([\s\S]*?)<\/span>/i);
    const bodyMatch = inner.match(/<span[^>]*class=["'][^"']*body[^"']*["'][^>]*>([\s\S]*?)<\/span>/i);
    const pre = preMatch ? cleanHtmlInline(preMatch[1]) : '';
    const bodyRaw = bodyMatch ? cleanHtmlInline(bodyMatch[1]) : cleanHtmlInline(inner);
    const bodyLines = bodyRaw
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (bodyLines.length > 0) {
      rows.push({ pre, bodyLines });
    }
  }

  if (rows.length === 0) return null;

  // Format strictly like Hình 3:
  // XĐ   First line of refrain
  // *    Second line of refrain
  // X    Verse line
  const lines: SlideLine[] = [];
  const first = rows[0];
  if (first.bodyLines.length >= 2) {
    lines.push({ label: 'XĐ', role: 'xd', text: first.bodyLines[0] });
    lines.push({ label: '*', role: 'star', text: first.bodyLines.slice(1).join(' ') });
  } else {
    const parts = first.bodyLines[0].split(/\s*\*\s*/);
    if (parts.length >= 2) {
      lines.push({ label: 'XĐ', role: 'xd', text: parts[0].trim() });
      lines.push({ label: '*', role: 'star', text: parts.slice(1).join(' ').trim() });
    } else {
      lines.push({ label: 'XĐ', role: 'xd', text: first.bodyLines[0] });
    }
  }

  // Find the verse line (usually row index 2 starting with X and not "Vinh danh")
  const verseRow = rows.find(
    (r, idx) => idx > 0 && /^x/i.test(r.pre) && !/^vinh danh|^sáng danh/i.test(r.bodyLines[0] || ''),
  );
  if (verseRow) {
    lines.push({ label: 'X', role: 'x', text: verseRow.bodyLines.join(' ') });
  } else if (rows.length >= 2 && rows[1].bodyLines.join(' ') !== first.bodyLines.join(' ')) {
    lines.push({ label: 'X', role: 'x', text: rows[1].bodyLines.join(' ') });
  }

  return {
    id,
    section: 'Xướng đáp',
    layout: 'tabular',
    lines,
  };
}

export function convertKpvPrayerDataToSlides(
  data: KpvPrayerResponseData,
  hourId: HourId,
): {
  feastTitle: string;
  season: LiturgicalSeason;
  slides: LiturgySlide[];
} {
  const rawPrayer = Array.isArray(data.prayer) ? data.prayer[0] : data.prayer;
  const prayerObj = (rawPrayer && typeof rawPrayer === 'object' ? rawPrayer : {}) as Record<string, any>;
  const feastTitle = data.date_info?.daily_title?.trim() || 'Các Giờ Kinh Phụng Vụ';
  const season = mapKpvSeasonCode(data.date_info?.season);

  const slides: LiturgySlide[] = [];
  let seq = 1;
  const nextId = (prefix: string) => `kpv-${prefix}-${seq++}`;

  // 1. Giáo đầu — strictly 1 slide formatted like Hình 5
  const isFirstInvitatory = hourId === 'kinh-sang' || hourId === 'kinh-sach';
  const invitatoryAntiphon = prayerObj?.first_invitatory?.antiphon
    ? cleanHtmlInline(prayerObj.first_invitatory.antiphon)
    : '';

  const giaoDauLines: SlideLine[] = isFirstInvitatory
    ? [
        { label: 'Chủ sự', role: 'leader', text: 'Lạy Chúa Trời, xin mở miệng con,' },
        { label: 'Cộng đoàn', role: 'response', text: 'cho con cất tiếng ngợi khen Ngài.' },
      ]
    : [
        { label: 'Chủ sự', role: 'leader', text: 'Lạy Chúa Trời, xin tới giúp con.' },
        { label: 'Cộng đoàn', role: 'response', text: 'Muôn lạy Chúa, xin mau phù trợ.' },
      ];

  if (invitatoryAntiphon) {
    giaoDauLines.push({
      label: 'ĐC',
      role: 'antiphon',
      text: invitatoryAntiphon,
      isItalic: true,
      gapBefore: true,
    });
  }

  slides.push({
    id: nextId('giaodau'),
    section: 'Giáo đầu',
    layout: 'tabular',
    lines: giaoDauLines,
  });

  // Resolve hour branch object
  const branch =
    hourId === 'kinh-sang'
      ? prayerObj.morning
      : hourId === 'kinh-chieu'
        ? prayerObj.evening
        : hourId === 'kinh-trua'
          ? prayerObj.daytime
          : hourId === 'kinh-sach'
            ? prayerObj.office
            : prayerObj.night;

  if (!branch || typeof branch !== 'object') {
    return { feastTitle, season, slides };
  }

  // 2. Thánh thi — mỗi đoạn 1 slide
  if (typeof branch.hymn === 'string' && branch.hymn.trim()) {
    const hymnParas = extractParagraphsFromHtml(branch.hymn);
    for (const para of hymnParas) {
      const verseLines = para.text
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      if (verseLines.length === 0) continue;
      slides.push({
        id: nextId('thanhthi'),
        section: 'Thánh thi',
        layout: 'standard',
        lines: verseLines.map((text) => ({ role: 'all', text })),
      });
    }
  }

  // Helper: add Ca Vịnh (1 stanza per slide) + optional Antiphon slide
  const addPsalmOrCanticle = (block?: KpvPsalmBlock | null, antiphonHtml?: string | null) => {
    if (!block || !block.CONTENT) return;
    const heading = buildPsalmHeading(block);
    const antiphon = antiphonHtml ? cleanHtmlInline(antiphonHtml) : '';

    if (antiphon) {
      slides.push({
        id: nextId('dc'),
        section: heading,
        layout: 'tabular',
        lines: [{ label: 'ĐC', role: 'antiphon', text: antiphon, isItalic: true }],
      });
    }

    const stanzas = extractParagraphsFromHtml(block.CONTENT);
    for (const stanza of stanzas) {
      const stanzaLines = stanza.text
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      if (stanzaLines.length === 0) continue;
      slides.push({
        id: nextId('cavinh'),
        section: heading,
        layout: 'standard',
        lines: stanzaLines.map((text) => ({ role: 'all', text })),
      });
    }
  };

  // 3. Ca vịnh sequence (preserving official order per hour)
  if (hourId === 'kinh-sang') {
    addPsalmOrCanticle(branch.psalm1, branch.antiphon1);
    addPsalmOrCanticle(branch.canticle, branch.antiphon2);
    addPsalmOrCanticle(branch.psalm2, branch.antiphon3);
  } else if (hourId === 'kinh-chieu') {
    addPsalmOrCanticle(branch.psalm1, branch.antiphon1);
    addPsalmOrCanticle(branch.psalm2, branch.antiphon2);
    addPsalmOrCanticle(branch.canticle, branch.antiphon3);
  } else {
    addPsalmOrCanticle(branch.psalm1, branch.antiphon1);
    addPsalmOrCanticle(branch.psalm2, branch.antiphon2);
    addPsalmOrCanticle(branch.psalm3, branch.antiphon3);
  }

  // 4. Lời Chúa — strictly 1 slide
  const reading: KpvReadingBlock | undefined = branch.reading || branch.reading1;
  if (reading && reading.CONTENT) {
    const ref = (reading.INDEXING || '').trim();
    const readingText = extractParagraphsFromHtml(reading.CONTENT)
      .map((p) => p.text.replace(/\n+/g, ' '))
      .join('\n');

    if (readingText) {
      slides.push({
        id: nextId('loichua'),
        section: ref ? `Lời Chúa (${ref})` : 'Lời Chúa',
        layout: 'standard',
        lines: readingText.split('\n').map((text) => ({ role: 'all', text })),
      });
    }
  }

  // 5. Xướng đáp — strictly 1 slide formatted like Hình 3
  const resp: KpvResponsoryBlock | undefined = branch.responsory || branch.responsory1;
  if (resp && resp.CONTENT) {
    const respSlide = parseResponsoryToSingleSlide(resp.CONTENT, nextId('xuongdap'));
    if (respSlide) {
      slides.push(respSlide);
    }
  }

  // 6. Thánh ca Tin Mừng · Benedictus (Kinh Sáng) / Magnificat (Kinh Chiều)
  if (hourId === 'kinh-sang' || hourId === 'kinh-chieu') {
    const gospelTitle =
      hourId === 'kinh-sang'
        ? 'Thánh ca Tin Mừng · Benedictus'
        : 'Thánh ca Tin Mừng · Magnificat';

    const gospelAntiphon = typeof branch.antiphon4 === 'string' ? cleanHtmlInline(branch.antiphon4) : '';
    if (gospelAntiphon) {
      slides.push({
        id: nextId('tctm-dc'),
        section: gospelTitle,
        layout: 'tabular',
        lines: [{ label: 'ĐC', role: 'antiphon', text: gospelAntiphon, isItalic: true }],
      });
    }

    const gospelStanzas = hourId === 'kinh-sang' ? BENEDICTUS_STANZAS : MAGNIFICAT_STANZAS;
    for (const stanza of gospelStanzas) {
      slides.push({
        id: nextId('tctm'),
        section: gospelTitle,
        layout: 'standard',
        lines: stanza.map((text) => ({ role: 'all', text })),
      });
    }
  }

  // 7. Lời cầu — strictly 2 đoạn (2 paragraphs) per slide like Hình 4
  if (typeof branch.intercession === 'string' && branch.intercession.trim()) {
    const interParas = extractParagraphsFromHtml(branch.intercession);
    for (let i = 0; i < interParas.length; i += 2) {
      const pair = interParas.slice(i, i + 2);
      const pairLines: SlideLine[] = pair.map((para, idx) => ({
        role: para.isResponse ? 'response' : 'all',
        text: para.text.replace(/\n+/g, ' '),
        isItalic: para.isResponse,
        gapBefore: idx > 0,
      }));

      slides.push({
        id: nextId('loicau'),
        section: 'Lời cầu',
        layout: 'intercession',
        lines: pairLines,
      });
    }
  }

  // 8. Lời nguyện — strictly 1 slide
  if (typeof branch.prayer === 'string' && branch.prayer.trim()) {
    const prayerText = extractParagraphsFromHtml(branch.prayer)
      .map((p) => p.text.replace(/\n+/g, ' '))
      .join(' ');
    if (prayerText) {
      slides.push({
        id: nextId('loinguyen'),
        section: 'Lời nguyện',
        layout: 'standard',
        lines: [{ role: 'all', text: prayerText }],
      });
    }
  }

  return { feastTitle, season, slides };
}
