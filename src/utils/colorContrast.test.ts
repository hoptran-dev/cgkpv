import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clampRgbChannel,
  hexToRgb,
  isLightRgb,
  rgbToCss,
  rgbToHex,
} from './colorContrast';

test('clampRgbChannel clamps out-of-range and non-finite values safely', () => {
  assert.equal(clampRgbChannel(-15), 0);
  assert.equal(clampRgbChannel(310), 255);
  assert.equal(clampRgbChannel(127.6), 128);
  assert.equal(clampRgbChannel(Number.NaN), 0);
});

test('rgbToHex and hexToRgb convert accurately in both directions', () => {
  assert.equal(rgbToHex({ r: 22, g: 34, b: 56 }), '#162238');
  assert.deepEqual(hexToRgb('#162238'), { r: 22, g: 34, b: 56 });
  assert.deepEqual(hexToRgb('#fff'), { r: 255, g: 255, b: 255 });
  assert.equal(hexToRgb('not-a-color'), null);
  assert.equal(rgbToCss({ r: 247, g: 241, b: 225 }), 'rgb(247, 241, 225)');
});

test('isLightRgb automatically selects dark ink for light backgrounds and light ink for dark backgrounds', () => {
  assert.equal(isLightRgb({ r: 16, g: 18, b: 21 }), false);
  assert.equal(isLightRgb({ r: 46, g: 24, b: 64 }), false);
  assert.equal(isLightRgb({ r: 251, g: 246, b: 233 }), true);
  assert.equal(isLightRgb({ r: 255, g: 255, b: 255 }), true);
});
