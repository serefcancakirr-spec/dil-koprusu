// Stage G2: the Google Play package (Trusted Web Activity, android/) and the Digital Asset Links file that ties it to the
// site (public/.well-known/assetlinks.json). Package name chosen by the teacher: tr.com.dilkoprusu.app. The signing key is
// never in the repository. Target age 13+ (teacher's choice); the app asks for no Android permissions.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const at = (p: string) => new URL(`../../${p}`, import.meta.url);
const read = (p: string) => readFileSync(at(p), 'utf8');
const PACKAGE = 'tr.com.dilkoprusu.app';

test('assetlinks.json: one statement for the app, valid SHA-256 fingerprints', () => {
  const links = JSON.parse(read('public/.well-known/assetlinks.json'));
  assert.equal(links.length, 1);
  assert.deepEqual(links[0].relation, ['delegate_permission/common.handle_all_urls']);
  assert.equal(links[0].target.namespace, 'android_app');
  assert.equal(links[0].target.package_name, PACKAGE);
  const prints: string[] = links[0].target.sha256_cert_fingerprints;
  assert.ok(prints.length >= 1);
  for (const p of prints) assert.match(p, /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/);
  assert.equal(new Set(prints).size, prints.length, 'no duplicates');
});

test('the Android project opens the real site with the same package name, no extra permissions, current target', () => {
  const gradle = read('android/app/build.gradle');
  assert.match(gradle, new RegExp(`applicationId: '${PACKAGE.replace(/\./g, '\\.')}'`));
  assert.match(gradle, /hostName: 'dil-koprusu\.com\.tr'/);
  assert.match(gradle, /launchUrl: '\/'/);
  assert.match(gradle, /targetSdkVersion 36/);
  const twa = JSON.parse(read('android/twa-manifest.json'));
  assert.equal(twa.packageId, PACKAGE);
  assert.equal(twa.host, 'dil-koprusu.com.tr');
  assert.equal(twa.enableNotifications, false);
  const manifest = read('android/app/src/main/AndroidManifest.xml');
  const perms = [...manifest.matchAll(/uses-permission[^>]*android:name="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(!perms.some((p) => /RECORD_AUDIO|LOCATION|CONTACTS|CAMERA|AD_ID|POST_NOTIFICATIONS/.test(p)), perms.join(', '));
  for (const f of ['android/twa-manifest.json', 'android/app/build.gradle', 'android/app/src/main/res/raw/web_app_manifest.json']) {
    assert.ok(!read(f).includes('127.0.0.1'), `${f}: no local address`);
  }
});

test('no signing key, password or build output in the repository; the key and outputs are ignored', () => {
  const walk = (dir: string): string[] => readdirSync(at(dir), { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (['build', '.gradle'].includes(e.name) ? [] : walk(`${dir}/${e.name}`)) : [`${dir}/${e.name}`]);
  const files = walk('android');
  assert.ok(!files.some((f) => /\.(jks|keystore|aab|apk|p12)$/.test(f)), files.filter((f) => /\.(jks|keystore|aab|apk|p12)$/.test(f)).join());
  const ignore = read('android/.gitignore');
  for (const p of ['*.jks', '*.keystore', '*.aab', '*.apk', 'local.properties']) assert.ok(ignore.includes(p), p);
  assert.ok(!existsSync(at('android/local.properties')) || ignore.includes('local.properties'));
});

test('the offline helper does not keep .well-known (Chrome and Google Play read it from the network)', () => {
  assert.match(read('pwa/vite-plugin.ts'), /rel !== '\.well-known'/);
});
