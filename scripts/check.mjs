import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { output } from './build.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFileSync(resolve(root, p), 'utf8');
const glyphs = new Set(read('assets/fonts/cjk-glyphs.txt'));

for (const [path, lang] of [['index.html', 'en'], ['zh/index.html', 'zh-Hant']]) {
  const html = read(path);
  assert.equal(html, output[path], `${path} is out of date: run npm run build`);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(ids.length, new Set(ids).size, `${path}: unique IDs`);
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert.equal((html.match(/class="room"/g) || []).length, 9);
  assert.ok(html.includes(`<html lang="${lang}">`));
  assert.ok(html.includes('mailto:wuwu6249@gmail.com'));
  assert.ok(html.includes('data-language="en"') && html.includes('data-language="zh"'));
  assert.ok(!/[\p{Emoji_Presentation}\uFE0F]/u.test(html), `${path}: no emoji`);
  const tight = html.replace(/<(script|style)[^]*?<\/\1>/g, '').replace(/<wbr>|<\/?span[^>]*>/g, '').match(/[\u4e00-\u9fff][A-Za-z0-9]|[A-Za-z0-9][\u4e00-\u9fff]/g) || [];
  assert.deepEqual(tight, [], `${path}: put a space between Chinese and Latin text`);
  const missing = [...new Set(html)].filter(c => c.codePointAt(0) > 0x2E7F && !glyphs.has(c));
  assert.deepEqual(missing, [], `${path}: characters missing from the font, run scripts/fonts.py`);
  for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (url.startsWith('#')) assert.ok(ids.includes(url.slice(1)), `Missing anchor ${url}`);
    else if (!/^(https:|mailto:)/.test(url)) {
      assert.ok(!url.startsWith('http:'), 'No insecure resources');
      let local = url.split('?')[0].replace(/^\//, '');
      if (!local || local.endsWith('/')) local += 'index.html';
      assert.ok(existsSync(resolve(root, local)), `Missing file: ${url}`);
    }
  }
  for (const [, image] of html.matchAll(/content="https:\/\/yuchan27\.github\.io\/(assets\/[^"]+)"/g)) assert.ok(existsSync(resolve(root, image)), `Missing file: ${image}`);
  for (const [img] of html.matchAll(/<img\b[^>]*>/g)) assert.match(img, /alt="/);
  for (const [a] of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) assert.match(a, /noopener/);
}
for (const file of ['assets/site.js', 'assets/language.js', 'src/scene.js', 'src/field.js', 'src/atlas.js']) assert.ok(!/getUserMedia|eval\(|new Function\(|innerHTML/.test(read(file)));
assert.match(read('assets/site.css'), /prefers-reduced-motion/);
for (const [, image] of read('src/scene.js').matchAll(/'((?:cam|cat|pano)-\w+|foodlens|knight)'/g)) assert.ok(existsSync(resolve(root, `assets/img/${image}.webp`)), `Missing file: ${image}`);
assert.ok(existsSync(resolve(root, 'assets/scene.js')), 'Run npm run bundle');
assert.ok(existsSync(resolve(root, '.nojekyll')));
console.log('PASS: both pages are current; links, images, fonts and scripts check out.');
