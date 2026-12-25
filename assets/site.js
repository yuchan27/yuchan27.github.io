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

  /* ---------- The building on the cover ---------- */
  const status = $('#plan-status');
  function showStatus(state, left, quietly) {
    // The step count is for the eye; only the start and the end are announced.
    if (quietly) status.setAttribute('aria-live', 'off'); else status.removeAttribute('aria-live');
    write(status, copy.plan[state].replace('{n}', left));
  }
  let model = null;
  const cover = $('.cover');
  let field = null;
  let atlas = null;
  /** Starts a scene when its section comes near, and leaves the plain page alone if it cannot. */
  function whenNear(el, start) {
    new IntersectionObserver((entries, watcher) => {
      if (!entries.some(e => e.isIntersecting)) return;
      watcher.disconnect();
      try { start(); } catch (error) { console.warn(error); }
    }, { rootMargin: '900px' }).observe(el);
  }
  const closed = $('.closed');
  import('/assets/scene.js').then(({ createScene, createField, createAtlas }) => {
    root.classList.add('model-ready');
    const track = $('.track');
    const before = track.offsetHeight;
    model = createScene({
      track, cover, stage: $('#stage'), canvas: $('#model'), rooms: $$('.room'), still, onStatus: showStatus,
      onReady: () => $('#model').classList.add('ready'),
    });
    // These two change the page's height, so keep a reader who is already further down in place.
    closed.classList.add('live');
    const linked = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (linked) {
      const jump = () => linked.scrollIntoView({ behavior: 'instant' });
      jump();
      if (document.readyState !== 'complete') addEventListener('load', () => setTimeout(jump), { once: true });
    } else if (scrollY > before) scrollBy({ top: track.offsetHeight - before, behavior: 'instant' });
    $('.plan-controls').hidden = false;
    model.setDay(lightsOn());
    $('#burn').addEventListener('click', model.burn);
    $('#clear').addEventListener('click', model.clear);
    $('#again').addEventListener('click', model.again);

    whenNear(closed, () => {
      try {
        field = createField({ canvas: $('#field'), section: closed, articles: $$('.closed-list article'), still });
      } catch (error) { closed.classList.remove('live'); throw error; }
      field.setDay(lightsOn());
      $('.note').hidden = $('#ask').hidden = false;
      $('#ask').addEventListener('click', field.ask);
    });
    whenNear($('.atlas'), () => {
      atlas = createAtlas({ canvas: $('#atlas'), holder: $('.atlas'), image: $('.atlas img'), still });
    });
  }).catch(error => {
    // No WebGL or no module: the rooms become a plain list of links.
    console.warn(error);
    root.classList.remove('model-ready');
    cover.classList.add('no-model');
    $('#model').remove();
  });

  /* ---------- Lights ---------- */
  const lights = $('#lights');
  const lightsOn = () => root.dataset.lights === 'on';
  function setLights(on) {
    if (on) root.dataset.lights = 'on'; else delete root.dataset.lights;
    lights.textContent = copy.lights[on ? 1 : 0];
    $('meta[name=theme-color]').content = on ? '#edebe6' : '#0a0a0a';
    try { localStorage.setItem('yuchan-lights', on ? 'on' : 'off'); } catch { /* optional */ }
    model?.setDay(on);
    field?.setDay(on);
  }
  lights.hidden = false;
  lights.addEventListener('click', () => setLights(!lightsOn()));
  if (lightsOn()) setLights(true);

  /* ---------- Camera and model ---------- */
  const compare = $('#compare');
  $('input', compare).addEventListener('input', e => compare.style.setProperty('--at', `${e.target.value}%`));

  /* ---------- Game: move across the map ---------- */
  const regions = $('.regions');
  regions.hidden = false;
  regions.addEventListener('click', e => {
    const key = e.target.closest('button')?.dataset.region;
    if (!key) return;
    $('.atlas').dataset.region = key;
    atlas?.go(key);
    $$('button', regions).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.region === key)));
    if (key !== 'all') $$('.screen img').forEach(img => { img.hidden = img.dataset.region !== key; });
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
    lights_off: () => { const was = lightsOn(); setLights(false); return () => setLights(was); },
    lights_on: () => { const was = lightsOn(); setLights(true); return () => setLights(was); },
    fire: () => { const old = model?.snapshot(); const back = goTo('top'); model?.burn(); return () => { model?.restore(old); back(); }; },
    clear: () => { const old = model?.snapshot(); model?.clear(); return () => model?.restore(old); },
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
  const say = $('#say');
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
    const text = say.value.trim() || say.placeholder;
    say.value = text;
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
    say.value = b.textContent;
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
      say.focus({ preventScroll: true });
    } else if (what === 'undo' && undo) {
      undo();
      undo = null;
      write(answer, copy.cat.undone);
      offer();
      say.focus({ preventScroll: true });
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
