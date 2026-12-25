/* The page works without this file. No tracking, no network calls, no model. */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const copy = JSON.parse($('#copy').textContent);
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  /** Writes text that uses the line-break marks from src/content.mjs. */
  function write(el, text) {
    el.replaceChildren();
    text.replace(/~/g, '\u00a0').split('|').forEach((part, i) => {
      if (i) el.append(document.createElement('wbr'));
      part.split(/([A-Za-z]+(?:-[A-Za-z0-9]+)+)/).forEach((bit, j) => {
        if (j % 2) {
          const span = document.createElement('span');
          span.className = 'nb';
          span.textContent = bit;
          el.append(span);
        } else el.append(bit);
      });
    });
  }

  /* ---------- Lights ---------- */
  const lights = $('#lights');
  const lightsOff = () => root.dataset.lights === 'off';
  function setLights(off) {
    if (off) root.dataset.lights = 'off'; else delete root.dataset.lights;
    $('span', lights).textContent = copy.lights[off ? 1 : 0];
    $('meta[name=theme-color]').content = off ? '#0a2a1f' : '#ffffff';
    try { localStorage.setItem('yuchan-lights', off ? 'off' : 'on'); } catch { /* optional */ }
    plan.recolor();
  }

  /* ---------- Floor plan ---------- */
  const plan = (() => {
    const box = $('#plan');
    const canvas = $('#floor');
    const ctx = canvas.getContext('2d');
    const knight = $('#knight');
    const status = $('#plan-status');
    const roomEls = $$('.room', box);
    const narrow = matchMedia('(max-width: 720px)');
    const SPEED = 7; // tiles a second
    let cols, rows, start, exit, open, fires, path, at, state, tile, w, h, colors;
    let raf = 0, last = 0, flick = 0, visible = false, begun = false;

    const id = (x, y) => y * cols + x;
    const xy = n => [n % cols, Math.floor(n / cols)];

    function layout() {
      [cols, rows] = narrow.matches ? [12, 18] : [32, 11];
      start = id(0, 3);
      exit = narrow.matches ? id(11, 15) : id(31, 7);
      open = new Array(cols * rows).fill(true);
      for (const el of roomEls) {
        const value = getComputedStyle(el).getPropertyValue(narrow.matches ? '--tall' : '--wide');
        const [r1, c1, r2, c2] = value.split('/').map(Number);
        for (let y = r1 - 1; y < r2 - 1; y++) for (let x = c1 - 1; x < c2 - 1; x++) open[id(x, y)] = false;
      }
      fires = new Set();
      reset();
    }

    /** Breadth-first search: the shortest way out that avoids every fire. */
    function findEscapePath(from) {
      const cameFrom = new Map([[from, null]]);
      const queue = [from];
      for (const here of queue) {
        if (here === exit) {
          const route = [];
          for (let n = here; n !== null; n = cameFrom.get(n)) route.unshift(n);
          return route;
        }
        const [x, y] = xy(here);
        for (const [nx, ny] of [[x + 1, y], [x, y + 1], [x - 1, y], [x, y - 1]]) {
          if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
          const next = id(nx, ny);
          if (!open[next] || fires.has(next) || cameFrom.has(next)) continue;
          cameFrom.set(next, here);
          queue.push(next);
        }
      }
      return null;
    }

    function reset() {
      path = findEscapePath(start);
      at = 0;
      state = path ? 'ready' : 'blocked';
    }
    const here = () => path ? path[Math.min(Math.round(at), path.length - 1)] : where;
    let where; // the tile R-17 is stuck on when no route is left

    function say() {
      const p = copy.plan;
      const left = path ? path.length - 1 - Math.floor(at) : 0;
      write(status, p[state].replace('{n}', left));
    }

    function go() {
      if (state === 'blocked') return;
      if (state === 'out') reset();
      if (still.matches) { at = path.length - 1; state = 'out'; } else state = 'walking';
      say(); wake();
    }

    function reroute() {
      if (state === 'out') { at = 0; where = start; } else where = here();
      if (fires.has(where)) where = start;
      path = findEscapePath(where);
      at = 0;
      state = path ? 'ready' : 'blocked';
      say();
      if (path && !still.matches) go(); else wake();
    }

    function toggle(n, on = !fires.has(n)) {
      if (!open[n] || n === start || n === exit || n === here() || fires.has(n) === on) return false;
      if (on) fires.add(n); else fires.delete(n);
      return true;
    }

    function burn() {
      if (state === 'out') reset();
      const ahead = (path || []).slice(Math.floor(at) + 3, -1);
      if (!ahead.length) return;
      // Prefer a spot that still leaves another way out.
      const kind = ahead.filter(n => {
        fires.add(n);
        const ok = findEscapePath(here());
        fires.delete(n);
        return ok;
      });
      const from = kind.length ? kind : ahead;
      if (toggle(from[Math.floor(Math.random() * from.length)], true)) reroute();
    }

    function clear() {
      if (!fires.size) return [];
      const old = [...fires];
      fires.clear();
      reroute();
      return old;
    }

    /* Drawing */
    const FLAMES = [
      ['...r....', '..rr..r.', '..rrr.r.', '.rrorrr.', '.rooorr.', 'rrooyorr', 'roayyaor', '.rayyar.'],
      ['....r...', '.r..rr..', '.r.rrr..', '.rrrorr.', '.rroooor', 'rroyoorr', 'roayyaor', '.rayyar.'],
    ];
    function readColors() {
      const s = getComputedStyle(root);
      const v = n => s.getPropertyValue(n).trim();
      colors = { green: v('--green'), paper: v('--paper'), fire: v('--fire'), flame: v('--flame'), line: v('--line') };
    }
    function draw() {
      if (!w) return;
      ctx.clearRect(0, 0, w, h);
      const mid = n => { const [x, y] = xy(n); return [(x + .5) * tile, (y + .5) * tile]; };
      const [sx, sy] = mid(start);
      ctx.strokeStyle = colors.green;
      ctx.lineWidth = tile * .08;
      ctx.beginPath(); ctx.arc(sx, sy, tile * .3, 0, 7); ctx.stroke();

      const pos = spot();
      if (path && state !== 'out') {
        const rest = path.slice(Math.floor(at) + 1).map(mid);
        ctx.lineWidth = tile * .24;
        ctx.lineCap = ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
        rest.forEach(p => ctx.lineTo(...p));
        ctx.stroke();
      }
      const px = tile / 9;
      ctx.lineCap = 'butt';
      for (const n of fires) {
        const [x, y] = xy(n);
        const art = FLAMES[(flick + n) % 2];
        art.forEach((row, j) => [...row].forEach((c, i) => {
          if (c === '.') return;
          ctx.fillStyle = c === 'r' ? colors.fire : c === 'o' ? '#f4681d' : c === 'a' ? colors.flame : '#ffe28a';
          ctx.fillRect(x * tile + (i + .5) * px, y * tile + (j + .5) * px, px + .5, px + .5);
        }));
      }
      // The knight is an element so that he can walk in front of the rooms.
      const size = knight.offsetWidth;
      const step = state === 'walking' ? 1 + Math.floor(at * 1.7) % 4 : 0;
      const frame = [0, 1, 2, 3, 2][step];
      knight.style.transform = `translate(${pos.x - size / 2}px,${pos.y + tile * .34 - size}px)`;
      knight.style.backgroundPosition = `${frame * 100 / 3}% ${pos.dir * 100 / 3}%`;
    }
    /** Position and facing: 0 right, 1 towards you, 2 left, 3 away. */
    function spot() {
      if (!path) { const [x, y] = xy(where ?? start); return { x: (x + .5) * tile, y: (y + .5) * tile, dir: 1 }; }
      const i = Math.min(Math.floor(at), path.length - 1);
      const [ax, ay] = xy(path[i]);
      const [bx, by] = xy(path[Math.min(i + 1, path.length - 1)]);
      const f = at - i;
      const dir = state === 'out' ? 1 : by > ay ? 1 : by < ay ? 3 : bx < ax ? 2 : 0;
      return { x: (ax + (bx - ax) * f + .5) * tile, y: (ay + (by - ay) * f + .5) * tile, dir };
    }

    function frame(now) {
      raf = 0;
      const dt = Math.min((now - last) / 1000, .1);
      last = now;
      if (state === 'walking') {
        const before = Math.floor(at);
        at += dt * SPEED;
        if (at >= path.length - 1) { at = path.length - 1; state = 'out'; say(); }
        // Announce only the start and the end; update the number quietly.
        else if (Math.floor(at) !== before) quiet();
      }
      if (!still.matches) flick = Math.floor(now / 190);
      draw();
      if (visible && !still.matches && (state === 'walking' || fires.size)) wake();
    }
    function quiet() {
      status.setAttribute('aria-live', 'off');
      say();
      requestAnimationFrame(() => status.removeAttribute('aria-live'));
    }
    function wake() {
      if (raf) return;
      if (!visible) { draw(); return; }
      raf = requestAnimationFrame(t => { if (t - last > 200) last = t - 16; frame(t); });
    }

    function resize() {
      w = box.clientWidth; h = box.clientHeight; tile = w / cols;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    /* Input: click or tap to light a tile, drag with a mouse to paint. */
    let painting = null;
    const tileAt = e => {
      const r = canvas.getBoundingClientRect();
      const x = Math.floor((e.clientX - r.left) / r.width * cols);
      const y = Math.floor((e.clientY - r.top) / r.height * rows);
      return x < 0 || y < 0 || x >= cols || y >= rows ? -1 : id(x, y);
    };
    canvas.addEventListener('click', e => {
      if (painting === 'done') { painting = null; return; }
      const n = tileAt(e);
      if (n >= 0 && toggle(n)) reroute();
    });
    canvas.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button) return;
      const n = tileAt(e);
      if (n < 0) return;
      painting = !fires.has(n);
      if (toggle(n, painting)) reroute();
    });
    canvas.addEventListener('pointermove', e => {
      if (typeof painting !== 'boolean') return;
      const n = tileAt(e);
      if (n >= 0 && toggle(n, painting)) reroute();
    });
    addEventListener('pointerup', e => {
      if (typeof painting !== 'boolean') return;
      painting = e.target === canvas ? 'done' : null;
    });
    addEventListener('pointercancel', () => { painting = null; });

    $('#burn').addEventListener('click', burn);
    $('#clear').addEventListener('click', clear);
    $('#again').addEventListener('click', () => {
      reset();
      where = start;
      say();
      if (state === 'ready') go(); else wake();
    });

    readColors();
    layout();
    knight.style.display = 'block';
    $('.plan-controls').hidden = false;
    say();
    new ResizeObserver(resize).observe(box);
    narrow.addEventListener('change', () => { layout(); say(); resize(); });
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) wake();
      if (e.intersectionRatio > .45 && !begun) {
        begun = true;
        if (!still.matches) setTimeout(() => { if (state === 'ready') go(); }, 700);
      }
    }, { threshold: [0, .5] }).observe(box);

    return {
      burn, clear,
      recolor() { readColors(); draw(); },
      snapshot: () => [...fires],
      restore(list) { fires = new Set(list); reroute(); },
    };
  })();

  lights.hidden = false;
  lights.addEventListener('click', () => setLights(!lightsOff()));
  if (lightsOff()) setLights(true);

  /* ---------- Camera and model ---------- */
  const compare = $('#compare');
  $('input', compare).addEventListener('input', e => compare.style.setProperty('--at', `${e.target.value}%`));

  /* ---------- Game regions ---------- */
  const regions = $('.regions');
  regions.hidden = false;
  regions.addEventListener('click', e => {
    const key = e.target.closest('button')?.dataset.region;
    if (!key) return;
    $$('button', regions).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.region === key)));
    $$('.screen img').forEach(img => { img.hidden = img.dataset.region !== key; });
  });

  /* ---------- Typed commands: propose, check, then accept ---------- */
  const goTo = target => {
    const old = scrollY;
    document.getElementById(target).scrollIntoView();
    return () => scrollTo(0, old);
  };
  const setScale = v => {
    const old = root.style.getPropertyValue('--scale');
    root.style.setProperty('--scale', v);
    return () => root.style.setProperty('--scale', old);
  };
  // The only things a proposal may do. Each one returns its own undo.
  const ACTIONS = {
    lights_off: () => { const was = lightsOff(); setLights(true); return () => setLights(was); },
    lights_on: () => { const was = lightsOff(); setLights(false); return () => setLights(was); },
    fire: () => { const old = plan.snapshot(); const back = goTo('plan'); plan.burn(); return () => { plan.restore(old); back(); }; },
    clear: () => { const old = plan.snapshot(); plan.clear(); return () => plan.restore(old); },
    bigger: () => setScale('1.18'),
    smaller: () => setScale('1'),
    go: ({ target }) => goTo(target),
  };
  const PLACES = [
    ['rag', /\brag\b|hybrid|search|檢索|搜尋/i], ['voice', /voice|phone|call|語音|電話/i], ['health', /health|健康|據點/i],
    ['game', /game|knight|godot|wasteland|遊戲|騎士|廢土/i], ['food', /food|食伴|飲食/i], ['cat', /\bcat\b|貓/i],
    ['about', /about|who are you|關於|你是誰/i], ['contact', /contact|e-?mail|write|exit|聯絡|信箱|寫信|出口/i],
    ['fire', /camera|vision|yolo|火災|攝影機/i],
  ];
  function propose(text) {
    if (/light|dark|燈|暗|亮/i.test(text)) {
      return { action: /\bon\b|bright|開|亮/i.test(text) ? 'lights_on' : 'lights_off' };
    }
    if (/put.*out|extinguish|滅火|滅掉/i.test(text)) return { action: 'clear' };
    if (/fire vision|火災/i.test(text)) return { action: 'go', target: 'fire' };
    if (/fire|burn|放火|點火|把火|起火/i.test(text)) return { action: 'fire' };
    if (/big|larg|放大|大一點|大字/i.test(text)) return { action: 'bigger' };
    if (/small|normal size|縮小|小一點|原本大小/i.test(text)) return { action: 'smaller' };
    const place = PLACES.find(([, words]) => words.test(text));
    return place ? { action: 'go', target: place[0] } : { action: 'unknown' };
  }

  const form = $('#command');
  const field = $('#say');
  const code = $('#proposal code');
  const answer = $('#proposal p');
  const decide = $('#decide');
  const choice = Object.fromEntries($$('button', decide).map(b => [b.dataset.do, b]));
  let pending = null;
  let undo = null;
  form.hidden = false;
  function offer(...names) {
    decide.hidden = !names.length;
    for (const [name, b] of Object.entries(choice)) b.hidden = !names.includes(name);
  }
  form.addEventListener('submit', e => {
    e.preventDefault();
    const text = field.value.trim() || field.placeholder;
    field.value = text;
    const proposal = propose(text);
    code.hidden = false;
    code.textContent = JSON.stringify(proposal);
    undo = null;
    if (!Object.hasOwn(ACTIONS, proposal.action)) {
      pending = null;
      write(answer, copy.cat.unknown);
      offer();
      return;
    }
    pending = proposal;
    write(answer, copy.cat.say[proposal.action].replace('{t}', copy.rooms[proposal.target] || ''));
    offer('accept', 'reject');
  });
  $('.tries').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    field.value = b.textContent;
    form.requestSubmit();
  });
  decide.addEventListener('click', e => {
    const what = e.target.closest('button')?.dataset.do;
    if (what === 'accept' && pending) {
      undo = ACTIONS[pending.action](pending);
      write(answer, copy.cat.done);
      offer('undo');
      choice.undo.focus({ preventScroll: true });
    } else if (what === 'reject') {
      write(answer, copy.cat.rejected);
      offer();
      field.focus({ preventScroll: true });
    } else if (what === 'undo' && undo) {
      undo();
      undo = null;
      write(answer, copy.cat.undone);
      offer();
      field.focus({ preventScroll: true });
    }
    pending = null;
  });

  /* ---------- Copy email ---------- */
  const copyButton = $('#copy-email');
  copyButton.hidden = false;
  copyButton.addEventListener('click', async () => {
    let message = copy.contact.copied;
    try { await navigator.clipboard.writeText($('.email').textContent); }
    catch { message = copy.contact.failed; getSelection().selectAllChildren($('.email')); }
    copyButton.textContent = message.replace(/~/g, '\u00a0');
    setTimeout(() => { copyButton.textContent = copy.contact.copy; }, 2600);
  });
})();
