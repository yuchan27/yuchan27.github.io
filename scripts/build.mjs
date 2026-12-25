/* Renders index.html and zh/index.html from src/content.mjs. No dependencies. */
import { writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { en, zh, rooms, links } from '../src/content.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const V = '5.0.0';
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Text with line-break marks, as HTML. */
const t = s => esc(s).replace(/~/g, '&nbsp;').replace(/\|/g, '<wbr>')
  .replace(/[A-Za-z]+(?:-[A-Za-z0-9]+)+/g, '<span class="nb">$&</span>'); // never split R-17 at its hyphen
/** The same text for attributes and scripts. */
const plain = s => esc(s.replace(/~/g, '\u00a0').replace(/\|/g, ''));
const lines = a => a.map(l => `<span class="line">${t(l)}</span>`).join(' ');
const paras = a => a.map(p => `<p>${t(p)}</p>`).join('\n');
const ext = (href, label) => `<a class="link" href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>`;

function page(c) {
  const script = JSON.stringify({
    lights: c.lights, plan: c.plan, cat: c.cat, contact: c.contact, rooms: c.rooms,
  }).replace(/</g, '\\u003c');
  const tools = s => `<p class="tools"><span class="sr">${c.madeWith} </span>${t(s)}</p>`;
  const isEn = c.lang === 'en';
  return `<!DOCTYPE html>
<html lang="${c.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${plain(c.title)}</title>
<meta name="description" content="${plain(c.description)}">
<meta name="theme-color" content="#0a0a0a">
<meta property="og:title" content="${plain(c.title)}">
<meta property="og:description" content="${plain(c.description)}">
<meta property="og:type" content="website">
<meta property="og:url" content="https://yuchan27.github.io${c.path}">
<meta property="og:image" content="https://yuchan27.github.io/assets/img/share-${isEn ? 'en' : 'zh'}.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="https://yuchan27.github.io${c.path}">
<link rel="alternate" hreflang="en" href="https://yuchan27.github.io/">
<link rel="alternate" hreflang="zh-Hant" href="https://yuchan27.github.io/zh/">
<link rel="alternate" hreflang="x-default" href="https://yuchan27.github.io/">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/newsreader.woff2" as="font" type="font/woff2" crossorigin>${isEn ? '' : `
<link rel="preload" href="/assets/fonts/chiron-sung.woff2" as="font" type="font/woff2" crossorigin>`}
<link rel="stylesheet" href="/assets/site.css?v=${V}">
<noscript><style>.stage{display:none}.rooms{position:static;display:flex;flex-wrap:wrap;gap:6px 32px;padding:32vw var(--edge) 60px}.room{position:static;visibility:visible}</style></noscript>
<script src="/assets/language.js?v=${V}"></script>
<script defer src="/assets/site.js?v=${V}"></script>
</head>
<body>
<a class="skip" href="#main">${c.skip}</a>
<main id="main">
<section class="track" id="top" aria-labelledby="hero-title">
<div class="cover">
  <header class="top">
    <nav aria-label="${c.navLabel}">
      <a href="#work">${c.nav.work}</a>
      <a href="#about">${c.nav.about}</a>
      <a href="#contact">${c.nav.contact}</a>
    </nav>
    <div class="switches">
      <button id="lights" type="button" hidden>${c.lights[0]}</button>
      <div class="langs" role="group" aria-label="${c.langLabel}">
        <a href="/?lang=en" data-language="en" hreflang="en" lang="en"${isEn ? ' aria-current="page"' : ''}>EN</a>
        <a href="/zh/?lang=zh" data-language="zh" hreflang="zh-Hant" lang="zh-Hant"${isEn ? '' : ' aria-current="page"'}>中文</a>
      </div>
    </div>
  </header>
  <p class="masthead" aria-hidden="true">yuchan</p>
  <canvas id="model" aria-hidden="true"></canvas>
  <div class="stage" id="stage"></div>
  <nav class="rooms" aria-label="${plain(c.plan.label)}">
    ${rooms.map(([key, to, wide, tall]) => `<a class="room" href="#${to}" data-room="${key}" data-wide="${wide}" data-tall="${tall}">${t(c.rooms[key])}</a>`).join('\n    ')}
  </nav>
  <div class="cover-lines">
    <h1 id="hero-title">${lines(c.hero)}</h1>
    <p class="intro">${t(c.intro)}</p>
    <div class="plan-controls" hidden>
      <p class="help">${t(c.plan.help)}</p>
      <div class="buttons">
        <button type="button" id="burn">${c.plan.burn}</button>
        <button type="button" id="clear">${c.plan.clear}</button>
        <button type="button" id="again">${c.plan.again}</button>
      </div>
      <p id="plan-status" role="status"></p>
    </div>
  </div>
</div>
</section>

<section id="work" aria-labelledby="work-title">
  <h2 class="opener wrap" id="work-title">${t(c.work)}</h2>

  <article class="fire-story" id="fire">
    <figure class="compare-figure">
      <div class="compare" id="compare">
        <img src="/assets/img/hall-model.webp" width="1195" height="747" loading="lazy" alt="${plain(c.fire.right)}">
        <img class="before" src="/assets/img/hall-camera.webp" width="1195" height="747" loading="lazy" alt="${plain(c.fire.left)}">
        <span class="tag left" aria-hidden="true">${c.fire.left}</span>
        <span class="tag right" aria-hidden="true">${c.fire.right}</span>
        <input type="range" min="0" max="100" value="50" aria-label="${plain(c.fire.slider)}">
        <i class="grip" aria-hidden="true"></i>
      </div>
      <figcaption>${t(c.fire.cap)}</figcaption>
    </figure>
    <h3>${lines(c.fire.h)}</h3>
    <div class="copy">
      ${paras(c.fire.p)}
      ${tools(c.fire.tools)}
      ${ext(links.fire, c.source)}
    </div>
  </article>

  <section class="closed" aria-labelledby="closed-title">
    <div class="field" aria-hidden="true"><canvas id="field"></canvas></div>
    <div class="wrap">
    <div class="closed-head">
      <h3 id="closed-title">${lines(c.closed.h)}</h3>
      <p class="note" hidden>${t(c.closed.note)}</p>
    </div>
    <div class="closed-list">
      ${c.closed.items.map(([id, h, p, tl]) => `<article id="${id}">
        <h4>${t(h)}</h4>
        <p>${t(p)}</p>
        ${tools(tl)}${id === 'rag' ? `
        <button type="button" id="ask" hidden>${c.closed.ask}</button>` : ''}
      </article>`).join('\n      ')}
    </div>
    </div>
  </section>

  <article class="game-story" id="game">
    <div class="atlas" data-region="all">
      <canvas id="atlas" aria-hidden="true"></canvas>
      <img src="/assets/img/atlas.webp" width="1412" height="1050" loading="lazy" alt="${plain(c.game.mapAlt)}">
      <h3>${lines(c.game.h)}</h3>
      <div class="regions" role="group" aria-label="${plain(c.game.pick)}" hidden>
        <button type="button" data-region="all" aria-pressed="true">${c.game.whole}</button>
        ${c.game.regions.map(([k, n]) => `<button type="button" data-region="${k}" aria-pressed="false">${n}</button>`).join('\n        ')}
      </div>
    </div>
    <div class="wrap game-row">
      <div class="screen">
        ${c.game.regions.map(([k, n], i) => `<img src="/assets/img/game-${k}.webp" width="1280" height="376" loading="lazy" data-region="${k}" alt="${plain(c.game.alt + n)}"${i ? ' hidden' : ''}>`).join('\n        ')}
      </div>
      <div class="copy">
        ${paras(c.game.p)}
        ${tools(c.game.tools)}
        ${ext(links.game, c.source)}
      </div>
    </div>
  </article>

  <article class="cat-story wrap" id="cat">
    <h3>${lines(c.cat.h)}</h3>
    <div class="copy">
      ${paras(c.cat.p)}
      ${tools(c.cat.tools)}
      ${ext(links.cat, c.source)}
    </div>
    <form class="command" id="command" autocomplete="off" hidden>
      <label for="say">${c.cat.label}</label>
      <div class="say">
        <input id="say" type="text" maxlength="80" placeholder="${plain(c.cat.placeholder)}" enterkeyhint="send">
        <button type="submit">${c.cat.send}</button>
      </div>
      <div class="answer">
        <div class="tries" role="group" aria-label="${c.cat.triesLabel}">
          ${c.cat.tries.map(x => `<button type="button">${x}</button>`).join('\n          ')}
        </div>
        <div>
          <div class="proposal" id="proposal" role="status">
            <code hidden></code>
            <p>${t(c.cat.idle)}</p>
          </div>
          <div class="buttons" id="decide" hidden>
            <button type="button" data-do="accept">${c.cat.accept}</button>
            <button type="button" data-do="reject">${c.cat.reject}</button>
            <button type="button" data-do="undo">${c.cat.undo}</button>
          </div>
        </div>
      </div>
    </form>
  </article>

  <div class="back-pages">
    <article class="food wrap" id="food">
      <h3>${lines(c.food.h)}</h3>
      <div class="copy">
        ${paras(c.food.p)}
        ${tools(c.food.tools)}
        ${ext(links.food, c.source)}
      </div>
    </article>
    <section class="more wrap" aria-labelledby="more-title">
      <h3 id="more-title">${c.more.h}</h3>
      <ul>
        ${c.more.items.map(([k, n, d]) => `<li>${ext(links[k], n)}<p>${t(d)}</p></li>`).join('\n        ')}
      </ul>
    </section>
  </div>
</section>

<section class="about wrap" id="about" aria-labelledby="about-title">
  <h2 id="about-title">${c.about.h}</h2>
  <p class="lead">${t(c.about.lead)}</p>
  <div class="about-copy">
    <p>${t(c.about.p[0])}</p>
    <p>${t(c.about.p[1])}</p>
  </div>
  <dl>
    ${c.about.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${t(v)}</dd></div>`).join('\n    ')}
  </dl>
</section>
</main>

<footer id="contact" class="exit" aria-labelledby="contact-title">
  <div class="door" aria-hidden="true"><i></i></div>
  <div class="wrap">
    <h2 id="contact-title">${t(c.contact.h)}</h2>
    <p>${t(c.contact.p)}</p>
    <a class="email" href="mailto:${links.email}">${links.email.replace('@', '<wbr>@')}</a>
    <div class="exit-links">
      <button type="button" id="copy-email" hidden>${c.contact.copy}</button>
      <a href="${links.github}" target="_blank" rel="noopener noreferrer">GitHub</a>
      <a href="${links.linkedin}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
    </div>
    <div class="colophon">
      <p>${t(c.foot.credit)}</p>
      <a href="#top">${c.foot.top}</a>
    </div>
  </div>
</footer>
<script type="application/json" id="copy">${script}</script>
</body>
</html>
`;
}

export const output = { 'index.html': page(en), 'zh/index.html': page(zh) };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [file, html] of Object.entries(output)) writeFileSync(resolve(root, file), html);
  console.log('Built', Object.keys(output).join(', '));
}
