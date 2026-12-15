import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeFittedBodyFontSizeCqw,
  formatLiturgicalDisplayText,
  groupTabularRows,
  parseSectionHeader,
} from './tvTypography';

test('parseSectionHeader distinguishes primary and secondary text for Ca Vịnh and other sections', () => {
  assert.deepEqual(
    parseSectionHeader('Ca Vịnh Tc Is 2,2-5 - Núi đền thờ Chúa đứng tận đỉnh các non cao'),
    {
      primary: 'Ca Vịnh Tc Is 2,2-5',
      secondary: 'Núi đền thờ Chúa đứng tận đỉnh các non cao',
    },
  );

  assert.deepEqual(
    parseSectionHeader('Ca Vịnh Tv 115 (116B) - Tạ ơn Chúa trong đền thánh'),
    {
      primary: 'Ca Vịnh Tv 115 (116B)',
      secondary: 'Tạ ơn Chúa trong đền thánh',
    },
  );

  assert.deepEqual(parseSectionHeader('Ca Vịnh Tv 148'), {
    primary: 'Ca Vịnh',
    secondary: 'Tv 148',
  });

  assert.deepEqual(parseSectionHeader('Lời Chúa (Is 11, 1-3a)'), {
    primary: 'Lời Chúa',
    secondary: '(Is 11, 1-3a)',
  });

  assert.deepEqual(parseSectionHeader('Thánh ca Tin Mừng · Benedictus'), {
    primary: 'Thánh ca Tin Mừng',
    secondary: 'Benedictus',
  });

  assert.deepEqual(parseSectionHeader('Giáo đầu'), {
    primary: 'Giáo đầu',
  });
});

test('formatLiturgicalDisplayText keeps hyphenated Vietnamese words together without breaking spaced dashes', () => {
  assert.equal(
    formatLiturgicalDisplayText('nào ta hãy đến bái thờ Người. Ha-lê-lui-a.'),
    'nào ta hãy đến bái thờ Người. Ha\u2011lê\u2011lui\u2011a.',
  );
  assert.equal(
    formatLiturgicalDisplayText('Tv 115 - Tạ ơn Đức Ki-tô'),
    'Tv 115 - Tạ ơn Đức Ki\u2011tô',
  );
});

test('groupTabularRows isolates ĐC into its own compact block separate from Chủ sự / Cộng đoàn', () => {
  const blocks = groupTabularRows(
    [
      { role: 'leader', label: 'Chủ sự', text: 'Lạy Chúa Trời, xin mở miệng con,' },
      { role: 'response', label: 'Cộng đoàn', text: 'cho con cất tiếng ngợi khen Ngài.' },
      {
        role: 'antiphon',
        label: 'ĐC',
        text: 'Đức Ki-tô là nguồn mạch khôn ngoan,\nnào ta hãy đến bái thờ Người. Ha-lê-lui-a.',
        isItalic: true,
        gapBefore: true,
      },
    ],
    true,
  );

  assert.equal(blocks.length, 2);
  assert.equal(blocks[0].rows.length, 2);
  assert.equal(blocks[0].maxLabelChars, 9); // "Cộng đoàn"
  assert.equal(blocks[1].rows.length, 1);
  assert.equal(blocks[1].maxLabelChars, 2); // "ĐC"
});

test('computeFittedBodyFontSizeCqw shrinks oversized font so poetic/antiphon lines avoid awkward wrapping', () => {
  const antiphonSlide = {
    id: 'test-antiphon',
    section: 'Ca Vịnh Tc Is 2,2-5 - Núi đền thờ Chúa đứng tận đỉnh các non cao',
    layout: 'tabular' as const,
    lines: [
      {
        role: 'antiphon' as const,
        label: 'ĐC',
        text: 'Đức Ki-tô là nguồn mạch khôn ngoan,\nnào ta hãy đến bái thờ Người. Ha-lê-lui-a.',
        isItalic: true,
      },
    ],
  };

  // At base XL (4.55cqw) serif, 42-char line would wrap; auto-fit scales it down smoothly
  const fittedXl = computeFittedBodyFontSizeCqw({
    slide: antiphonSlide,
    baseBodyCqw: 4.55,
    isSerif: true,
    isTabular: true,
    showRoleCues: true,
  });
  assert.ok(fittedXl < 4.55, `Expected XL to shrink below 4.55, got ${fittedXl}`);
  assert.ok(fittedXl >= 3.2, `Expected readable size >= 3.2, got ${fittedXl}`);

  // Short slide should keep full requested base size
  const shortSlide = {
    id: 'test-short',
    section: 'Xướng đáp',
    layout: 'tabular' as const,
    lines: [
      { role: 'xd' as const, label: 'XĐ', text: 'Giê-ru-sa-lem hỡi,' },
      { role: 'star' as const, label: '*', text: 'Chúa sẽ chiếu toả ánh sáng.' },
    ],
  };
  const fittedShort = computeFittedBodyFontSizeCqw({
    slide: shortSlide,
    baseBodyCqw: 3.9,
    isSerif: false,
    isTabular: true,
    showRoleCues: true,
  });
  assert.equal(fittedShort, 3.9);
});
