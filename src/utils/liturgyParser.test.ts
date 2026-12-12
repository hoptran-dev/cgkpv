import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampSlideIndex,
  detectSpeakerRole,
  formatSlideCounter,
  getNextSlideIndex,
  getPrevSlideIndex,
  parseKpvTextToSlides,
  stripHtmlToPlainText,
} from './liturgyParser';
import { convertKpvPrayerDataToSlides } from './kpvConverter';

test('stripHtmlToPlainText removes script/style tags and decodes entities safely', () => {
  const html = `
    <div>
      <script>alert("xss")</script>
      <style>.x { color: red; }</style>
      <h2>Thánh thi</h2>
      <p>Lạy Chúa Trời, xin mở miệng con&nbsp;&ndash; cho con cất tiếng ngợi khen Ngài.</p>
    </div>
  `;
  const plain = stripHtmlToPlainText(html);
  assert.ok(!plain.includes('alert'));
  assert.ok(!plain.includes('color: red'));
  assert.ok(plain.includes('Thánh thi'));
  assert.ok(plain.includes('Lạy Chúa Trời, xin mở miệng con – cho con cất tiếng ngợi khen Ngài.'));
});

test('detectSpeakerRole recognizes Giáo đầu and Xướng đáp prefixes accurately', () => {
  const cs = detectSpeakerRole('Chủ sự: Lạy Chúa Trời, xin mở miệng con,');
  assert.equal(cs.label, 'Chủ sự');
  const cd = detectSpeakerRole('Cộng đoàn: cho con cất tiếng ngợi khen Ngài.');
  assert.equal(cd.label, 'Cộng đoàn');
  const dc = detectSpeakerRole('ĐC Vua sắp ngự đến là Chúa Tể,');
  assert.equal(dc.label, 'ĐC');
  const xd = detectSpeakerRole('XĐ Giê-ru-sa-lem hỡi,');
  assert.equal(xd.label, 'XĐ');
  const star = detectSpeakerRole('* Chúa sẽ chiếu toả ánh sáng trên ngươi.');
  assert.equal(star.label, '*');
  const x = detectSpeakerRole('X Và trên ngươi vinh quang Chúa xuất hiện.');
  assert.equal(x.label, 'X');
});

test('parseKpvTextToSlides follows exact slide grouping rules per section', () => {
  const sample = `
Giáo đầu
Chủ sự Lạy Chúa Trời, xin mở miệng con,
Cộng đoàn cho con cất tiếng ngợi khen Ngài.

ĐC Vua sắp ngự đến là Chúa Tể, ta hãy cùng phủ phục suy tôn.

Thánh thi
Khổ 1 dòng 1
Khổ 1 dòng 2

Khổ 2 dòng 1
Khổ 2 dòng 2

Ca Vịnh Tv 115 (116B) - Tạ ơn Chúa trong đền thánh
Đoạn 1 câu 1
Đoạn 1 câu 2

Đoạn 2 câu 1
Đoạn 2 câu 2

Lời Chúa (Is 11,1-3a)
Từ gốc tổ Gie-sê, sẽ đâm ra một nhánh nhỏ.

Xướng đáp
XĐ Giê-ru-sa-lem hỡi,
* Chúa sẽ chiếu toả ánh sáng trên ngươi.
X Và trên ngươi vinh quang Chúa xuất hiện.

Lời cầu
Đấng cứu chuộc chúng ta sẽ ngự đến. Ta hãy nguyện xin rằng:

Lạy Chúa Giê-su, xin ngự đến.

Xin nhìn đến phận hèn chúng con.

Lạy Chúa Giê-su, xin ngự đến.

Lời nguyện
Lạy Thiên Chúa toàn năng, xin thương nhận lời chúng con cầu nguyện.
  `.trim();

  const slides = parseKpvTextToSlides(sample);
  // 1 Giáo đầu + 2 Thánh thi + 2 Ca vịnh + 1 Lời Chúa + 1 Xướng đáp + 2 Lời cầu (4 đoạn -> 2 slides) + 1 Lời nguyện = 10
  assert.equal(slides.length, 10);
  assert.equal(slides[0].section, 'Giáo đầu');
  assert.equal(slides[0].layout, 'tabular');
  assert.equal(slides[0].lines.length, 3);
  assert.equal(slides[0].lines[2].gapBefore, true);

  assert.equal(slides[1].section, 'Thánh thi');
  assert.equal(slides[2].section, 'Thánh thi');
  assert.equal(slides[3].section, 'Ca Vịnh Tv 115 (116B) - Tạ ơn Chúa trong đền thánh');
  assert.equal(slides[4].section, 'Ca Vịnh Tv 115 (116B) - Tạ ơn Chúa trong đền thánh');

  assert.equal(slides[5].section, 'Lời Chúa (Is 11,1-3a)');
  assert.equal(slides[6].section, 'Xướng đáp');
  assert.equal(slides[6].layout, 'tabular');
  assert.equal(slides[6].lines[0].label, 'XĐ');
  assert.equal(slides[6].lines[1].label, '*');
  assert.equal(slides[6].lines[2].label, 'X');

  assert.equal(slides[7].section, 'Lời cầu');
  assert.equal(slides[7].lines.length, 2);
  assert.equal(slides[7].lines[1].isItalic, true);
  assert.equal(slides[8].section, 'Lời cầu');
  assert.equal(slides[8].lines.length, 2);

  assert.equal(slides[9].section, 'Lời nguyện');
});

test('convertKpvPrayerDataToSlides converts live ktcgkpv JSON accurately', () => {
  const mockKpvJson = {
    date_info: {
      daily_title: 'Thứ Bảy Tuần II - Mùa Vọng',
      season: 'ADV',
    },
    prayer: [
      {
        first_invitatory: {
          antiphon: 'Vua sắp ngự đến là Chúa Tể,<br />ta hãy cùng phủ phục suy tôn.',
        },
        morning: {
          hymn: '<p>Đoạn 1 dòng 1<br />Đoạn 1 dòng 2</p><p>Đoạn 2 dòng 1<br />Đoạn 2 dòng 2</p>',
          antiphon1: 'Điệp ca 1',
          psalm1: {
            INDEXING: 'Tv 115 (116B)',
            TITLE: 'Tạ ơn Chúa trong đền thánh',
            CONTENT: '<p><sup>1</sup><span>Câu một</span></p><p><sup>2</sup><span>Câu hai</span></p>',
          },
          reading: {
            INDEXING: 'Is 11,1-3a',
            CONTENT: '<p>Từ gốc tổ Gie-sê, sẽ đâm ra một nhánh nhỏ.</p>',
          },
          responsory: {
            CONTENT:
              '<p><span class="pre">X</span><span class="body">Giê-ru-sa-lem hỡi,<br />Chúa sẽ chiếu toả ánh sáng trên ngươi.</span></p>' +
              '<p><span class="pre">Đ</span><span class="body">Giê-ru-sa-lem hỡi,<br />Chúa sẽ chiếu toả ánh sáng trên ngươi.</span></p>' +
              '<p><span class="pre">X</span><span class="body">Và trên ngươi vinh quang Chúa xuất hiện.</span></p>',
          },
          antiphon4: 'Chúa sẽ cho chư dân một dấu hiệu.',
          intercession:
            '<p>Đấng cứu chuộc chúng ta sẽ ngự đến.</p>' +
            '<p class="inter-response">Lạy Chúa Giê-su, xin ngự đến.</p>' +
            '<p>Lạy Chúa Ki-tô, xin nhìn đến phận hèn chúng con.</p>' +
            '<p class="inter-response">Lạy Chúa Giê-su, xin ngự đến.</p>',
          prayer: '<p>Lạy Thiên Chúa toàn năng, xin ban ơn cho chúng con.</p>',
        },
      },
    ],
  };

  const result = convertKpvPrayerDataToSlides(mockKpvJson, 'kinh-sang');
  assert.equal(result.season, 'vong-chay');
  assert.equal(result.feastTitle, 'Thứ Bảy Tuần II - Mùa Vọng');

  // Verify Giáo đầu slide (Hình 5)
  assert.equal(result.slides[0].section, 'Giáo đầu');
  assert.equal(result.slides[0].lines[0].label, 'Chủ sự');
  assert.equal(result.slides[0].lines[1].label, 'Cộng đoàn');
  assert.equal(result.slides[0].lines[2].label, 'ĐC');

  // Verify Ca Vịnh heading format
  const caVinhSlides = result.slides.filter((s) => s.section.startsWith('Ca Vịnh'));
  assert.equal(caVinhSlides[0].section, 'Ca Vịnh Tv 115 (116B) - Tạ ơn Chúa trong đền thánh');

  // Verify Lời Chúa 1 slide
  const loiChuaSlides = result.slides.filter((s) => s.section.startsWith('Lời Chúa'));
  assert.equal(loiChuaSlides.length, 1);
  assert.equal(loiChuaSlides[0].section, 'Lời Chúa (Is 11,1-3a)');

  // Verify Xướng đáp 1 slide (Hình 3)
  const xdSlides = result.slides.filter((s) => s.section === 'Xướng đáp');
  assert.equal(xdSlides.length, 1);
  assert.deepEqual(
    xdSlides[0].lines.map((l) => l.label),
    ['XĐ', '*', 'X'],
  );

  // Verify Lời cầu 2 đoạn per slide (Hình 4)
  const loiCauSlides = result.slides.filter((s) => s.section === 'Lời cầu');
  assert.equal(loiCauSlides.length, 2);
  assert.equal(loiCauSlides[0].lines.length, 2);
  assert.equal(loiCauSlides[0].lines[1].isItalic, true);

  // Verify Lời nguyện 1 slide
  const loiNguyenSlides = result.slides.filter((s) => s.section === 'Lời nguyện');
  assert.equal(loiNguyenSlides.length, 1);
});

test('slide navigation helpers clamp cleanly within bounds', () => {
  assert.equal(clampSlideIndex(-3, 10), 0);
  assert.equal(clampSlideIndex(15, 10), 9);
  assert.equal(getNextSlideIndex(8, 10), 9);
  assert.equal(getPrevSlideIndex(4, 10), 3);
  assert.equal(formatSlideCounter(0, 14), '01 / 14');
});
