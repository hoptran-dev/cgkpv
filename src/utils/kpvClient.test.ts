import assert from 'node:assert/strict';
import test from 'node:test';
import {
  inferHourFromKpvUrl,
  resolveSlidesFromStaticCache,
  validateKpvUrlClient,
} from './kpvClient';

test('validateKpvUrlClient allows only official HTTPS kpv.vn / ktcgkpv.org hosts', () => {
  assert.ok(validateKpvUrlClient('https://kpv.vn/liturgy/hours'));
  assert.ok(validateKpvUrlClient('https://www.kpv.vn/liturgy/hours'));
  assert.ok(validateKpvUrlClient('https://ktcgkpv.org/readings/prayer'));
  assert.equal(validateKpvUrlClient('http://kpv.vn/liturgy/hours'), null);
  assert.equal(validateKpvUrlClient('https://evil.example.com/kpv.vn'), null);
  assert.equal(validateKpvUrlClient('javascript:alert(1)'), null);
});

test('inferHourFromKpvUrl maps URL path hints and falls back cleanly', () => {
  const generic = validateKpvUrlClient('https://kpv.vn/liturgy/hours')!;
  assert.equal(inferHourFromKpvUrl(generic, 'kinh-chieu'), 'kinh-chieu');

  const morning = validateKpvUrlClient('https://kpv.vn/liturgy/hours?hour=morning')!;
  assert.equal(inferHourFromKpvUrl(morning, 'kinh-chieu'), 'kinh-sang');
});

test('resolveSlidesFromStaticCache converts cached CGKPV JSON into TV slides for GitHub Pages', () => {
  const result = resolveSlidesFromStaticCache(
    {
      generatedAt: '2026-12-12T00:05:00.000Z',
      entries: {
        'kinh-sang': {
          '1': {
            date_info: {
              daily_title: 'Thứ Bảy Tuần II - Mùa Vọng',
              season: 'ADV',
            },
            prayer: [
              {
                first_invitatory: { antiphon: 'Vua sắp ngự đến là Chúa Tể.' },
                morning: {
                  hymn: '<p>Bình minh đã rạng chiếu muôn nơi.</p>',
                  reading: { INDEXING: 'Is 11, 1-3a', CONTENT: '<p>Từ gốc tổ Gie-sê.</p>' },
                  prayer: '<p>Lạy Thiên Chúa toàn năng. A-men.</p>',
                },
              },
            ],
          },
        },
      },
    },
    'kinh-sang',
    1,
  );

  assert.equal(result.ok, true);
  assert.equal(result.season, 'vong-chay');
  assert.ok((result.slides?.length ?? 0) >= 4);
  assert.equal(result.slides?.[0].section, 'Giáo đầu');
});
