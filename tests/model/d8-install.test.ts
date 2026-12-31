// Stage D8 logic tests: the install guide's address, the first tab by device (iPadOS counts as iPhone / iPad), the steps,
// the site address for the printed sheet, and that the QR code holds exactly that address.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import QRCode from 'qrcode';
import { hashOf, viewOf } from '../../src/routing/routes.ts';
import { DEVICES, STORAGE_NOTE, guessDevice, shortAddress, siteAddress, stepsFor } from '../../src/install/install-model.ts';
import { APP_STORAGE_KEYS } from '../../src/storage-keys.ts';

const UA = {
  android: 'Mozilla/5.0 (Linux; Android 14; SM-X200) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
  iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
  ipados: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
  windows: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
};

test('install guide address', () => {
  assert.equal(hashOf({ name: 'install' }), '#/kurulum');
  assert.deepEqual(viewOf('#/kurulum'), { name: 'install' });
  assert.equal(viewOf('#/kurulum/x').name, 'not-found');
});

test('first tab by device; a Mac without touch is a computer', () => {
  assert.equal(guessDevice(UA.android, 5), 'android');
  assert.equal(guessDevice(UA.iphone, 5), 'ios');
  assert.equal(guessDevice(UA.ipados, 5), 'ios');
  assert.equal(guessDevice(UA.ipados, 0), 'computer');
  assert.equal(guessDevice(UA.windows, 0), 'computer');
});

test('steps: Android 4, iPhone / iPad 4, computer 3; the address is the first step; storage notes are the true ones', () => {
  assert.deepEqual(DEVICES.map((d) => stepsFor(d, 'x').length), [4, 4, 3]);
  for (const d of DEVICES) assert.ok(stepsFor(d, 'site.example/dil-koprusu').some((s) => s.text.includes('site.example/dil-koprusu')), d);
  assert.ok(stepsFor('ios', 'x').some((s) => s.title === '“Ana Ekrana Ekle”yi seç'));
  assert.ok(STORAGE_NOTE.android.includes('kurduğun uygulamada da durur'));
  assert.ok(STORAGE_NOTE.ios.includes('Safari’deki kayıtlarını görmez') && STORAGE_NOTE.ios.includes('yedek al'));
});

test('site address at the github.io sub-folder and at a custom domain', () => {
  assert.equal(siteAddress('https://serefcancakirr-spec.github.io', '/dil-koprusu/'), 'https://serefcancakirr-spec.github.io/dil-koprusu/');
  assert.equal(siteAddress('https://dil.example.com.tr', '/'), 'https://dil.example.com.tr/');
  assert.equal(shortAddress('https://serefcancakirr-spec.github.io/dil-koprusu/'), 'serefcancakirr-spec.github.io/dil-koprusu');
  assert.equal(shortAddress('https://dil.example.com.tr/'), 'dil.example.com.tr');
});

test('the QR code holds exactly the site address (byte mode, error correction M)', () => {
  const address = 'https://serefcancakirr-spec.github.io/dil-koprusu/';
  const qr = QRCode.create(address, { errorCorrectionLevel: 'M' });
  const text = qr.segments.map((s) => Buffer.from((s as unknown as { data: Uint8Array }).data).toString('utf8')).join('');
  assert.equal(text, address);
  assert.equal(APP_STORAGE_KEYS.length, 7, 'no new storage key since H4 (writing:v1)');
});
