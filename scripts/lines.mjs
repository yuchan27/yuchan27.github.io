/* Line-break audit. Opens both pages at many widths, measures every rendered
 * line and reports short last lines, lines that start with punctuation,
 * Chinese phrases cut in the wrong place, and anything that overflows.
 * Needs Playwright and a server: `npm start`, then `npm run lines`. */
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:8080';
const widths = [320, 360, 375, 390, 430, 600, 768, 900, 1024, 1280, 1440, 1920];
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
let bad = 0;
async function audit(path, width) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(base + path);
  await page.waitForSelector('.plan-controls:not([hidden])', { timeout: 20000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  const issues = await page.evaluate(() => {
    const out = [];
    if (document.documentElement.scrollWidth > innerWidth) out.push(`page is ${document.documentElement.scrollWidth}px wide`);
    for (const el of document.querySelectorAll('h1 .line,h2,h3,h4,p,dd,dt,figcaption,.lead,button,nav a:not(.room),.email,label,.tag')) {
      if (!el.offsetParent || el.matches('.sr')) continue;
      const lines = [];
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      while (walk.nextNode()) {
        const node = walk.currentNode;
        if (node.parentElement.closest('.sr')) continue;
        for (let i = 0; i < node.length; i++) {
          range.setStart(node, i); range.setEnd(node, i + 1);
          const r = range.getClientRects()[0];
          if (!r || !r.width) continue;
          const last = lines.at(-1);
          if (last && Math.abs(last.y - (r.top + r.bottom) / 2) < r.height / 2) { last.text += node.data[i]; last.right = r.right; }
          else lines.push({ y: (r.top + r.bottom) / 2, left: r.left, right: r.right, text: node.data[i], wbr: i === 0 });
        }
      }
      if (!lines.length) continue;
      if (lines.at(-1).right > innerWidth) out.push(`off screen: ${lines.at(-1).text}`);
      if (lines.length < 2) continue;
      const one = el.matches('.line,button,nav a,.tag,dt');
      const text = lines.map(l => l.text.trim());
      if (one && !el.matches('dt')) { out.push(`should be one line: ${text.join(' / ')}`); continue; }
      const w = lines.map(l => l.right - l.left);
      const max = Math.max(...w);
      if (w.at(-1) < max * .3) out.push(`short last line: ${text.slice(-2).join(' / ')}`);
      lines.forEach((l, i) => {
        if (/^[，。、；：？！」）,.;:!?)]/.test(text[i])) out.push(`starts with punctuation: ${text[i]}`);
        if (i < lines.length - 1 && /-$/.test(text[i])) out.push(`split at a hyphen: ${text[i]} / ${text[i + 1]}`);
        if (i && !l.wbr && /[\u4e00-\u9fff]$/.test(text[i - 1]) && /^[\u4e00-\u9fff]/.test(text[i])) out.push(`phrase cut: ${text[i - 1].slice(-6)} / ${text[i].slice(0, 6)}`);
        if (i < lines.length - 1 && w[i] < max * .55) out.push(`ragged: ${text[i]} / ${text[i + 1]}`);
      });
    }
    // Text blocks that must never touch each other.
    const boxes = q => {
      const list = [], walk = document.createTreeWalker(document.querySelector(q), NodeFilter.SHOW_TEXT), range = document.createRange();
      while (walk.nextNode()) if (walk.currentNode.data.trim()) { range.selectNodeContents(walk.currentNode); list.push(...range.getClientRects()); }
      return list;
    };
    for (const [p, q] of [['h1', '.intro'], ['.fire-story h3', 'figcaption'], ['.fire-story h3', '.fire-story .copy'], ['.atlas h3', '.regions'], ['.top nav', '.switches']]) {
      if (boxes(p).some(a => boxes(q).some(b => a.right > b.left && a.left < b.right && a.bottom > b.top + 1 && a.top < b.bottom - 1))) out.push(`overlap: ${p} and ${q}`);
    }
    return out;
  });
  bad += issues.length;
  for (const i of issues) console.log(`${path} ${width}  ${i}`);
  await page.close();
}
await Promise.all(['/', '/zh/'].map(async path => { for (const width of widths) await audit(path, width); }));
await browser.close();
console.log(bad ? `${bad} to look at` : 'Every line is fine.');
process.exitCode = bad ? 1 : 0;
