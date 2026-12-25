/* One cloud of points that becomes each private project in turn:
 * a search, a phone call, and a map put in order. Illustration only, no real data. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Points, BufferGeometry, Float32BufferAttribute, ShaderMaterial,
  Vector2, Color, CustomBlending, OneFactor, OneMinusSrcAlphaFactor,
} from 'three';
import { createPace } from './pace.js';
import coast from './taiwan.js';

/** A small seeded generator, so the picture is the same on every visit. */
function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const inside = (ring, x, y) => {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
};

export function createField({ canvas, section, articles, still }) {
  const narrow = matchMedia('(max-width: 1100px)');
  const N = narrow.matches ? 4200 : 9000;
  const random = seeded(17);
  const normal = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(6.2832 * random());

  /* ---------- The three pictures ---------- */
  const search = [], role = [], call = [], island = [], rand = [];
  const topics = Array.from({ length: 34 }, () => {
    const a = random() * 6.2832, z = random() * 2 - 1, r = .55 + random() * .75, s = Math.sqrt(1 - z * z);
    return [Math.cos(a) * s * r * 1.25, z * r * .95, Math.sin(a) * s * r];
  });
  const near = topics.reduce((best, p, i) => (p[2] + p[0] * .3 > topics[best][2] + topics[best][0] * .3 ? i : best), 0);
  let rank = 0;
  for (let i = 0; i < N; i++) {
    rand.push(random());
    const k = Math.floor(random() * topics.length), c = topics[k], spread = .07 + random() * .16;
    search.push(c[0] + normal() * spread, c[1] + normal() * spread, c[2] + normal() * spread);
    // 1: found by keyword, 2: found by meaning. The first few also get a rank after reranking.
    const byWord = random() < .012, byMeaning = k === near && random() < .55;
    const kind = byMeaning ? 2 : byWord ? 1 : 0;
    role.push(kind, kind && rank < 9 && random() < .2 ? ++rank : 0);
    // Two bundles of lines, one for each voice.
    const voice = i % 2, strand = Math.floor(random() * 15) / 14 * 2 - 1;
    call.push((random() * 2 - 1) * 2.1, strand, voice);
  }
  const box = [-1150, 1150, -1950, 1750];
  for (let i = 0; i < N; i++) {
    const ring = i % 40 === 0 ? coast[1 + (i / 40) % (coast.length - 1)] : coast[0];
    let x, y, tries = 0;
    if (ring === coast[0]) {
      do { x = box[0] + random() * (box[1] - box[0]); y = box[2] + random() * (box[3] - box[2]); } while (!inside(ring, x, y) && ++tries < 60);
    }
    if (ring !== coast[0] || i % 6 === 0) { // some points draw the coast itself
      const j = Math.floor(random() * ring.length), a = ring[j], b = ring[(j + 1) % ring.length], f = random();
      x = a[0] + (b[0] - a[0]) * f; y = a[1] + (b[1] - a[1]) * f;
    }
    // Points without coordinates are set aside, not placed by guesswork.
    const lost = random() < .012;
    if (lost) { x = 1500 + (random() - .5) * 260; y = -900 + (random() - .5) * 700; }
    island.push(x / 1230, (y + 100) / 1230, lost ? 1 : 0);
  }
  const g = new BufferGeometry();
  const set = (name, list, size) => g.setAttribute(name, new Float32BufferAttribute(list, size));
  set('position', search, 3); set('call', call, 3); set('island', island, 3); set('role', role, 2); set('rnd', rand, 1);

  const uniforms = {
    t: { value: 0 }, stage: { value: 0 }, query: { value: 1 }, dpr: { value: 1 }, day: { value: 0 }, shift: { value: new Vector2() },
    size: { value: 1 }, pointer: { value: new Vector2(9, 9) }, res: { value: new Vector2(1, 1) }, wide: { value: 1 },
    ink: { value: new Color('#edeae3') }, green: { value: new Color('#74e6a5') }, fire: { value: new Color('#ff9152') },
  };
  const material = new ShaderMaterial({
    uniforms, transparent: true, depthTest: false, depthWrite: false,
    blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
    vertexShader: `
      attribute vec3 call, island; attribute vec2 role; attribute float rnd;
      uniform float t,stage,query,dpr,size,wide; uniform vec2 shift,pointer,res; uniform vec3 ink,green,fire;
      varying vec3 tint; varying float glow;
      float ease(float a,float b,float x){ return smoothstep(a,b,x); }
      mat3 turn(float a){ float c=cos(a),s=sin(a); return mat3(c,0.,-s,0.,1.,0.,s,0.,c); }
      vec3 dust(float k){ return vec3(sin(rnd*913.1+k)*3.6,cos(rnd*517.7+k*1.7)*2.3,sin(rnd*271.3+k*2.3)*1.6); }
      void main(){
        // Where this point stands in each picture.
        float found=step(.5,role.x), hit=found*ease(.08,.3,query), gather=found*ease(.42,.74,query);
        vec3 a=turn(t*.09)*position;
        // Everything found falls in behind one of the nine that rank highest.
        float place=role.y>.5?role.y:1.+floor(fract(rnd*97.)*9.);
        vec3 list=vec3(mix(1.36,1.62,wide),.42+(5.-place)*.165,.3);
        a=mix(a,list,gather);

        float dir=call.z*2.-1.;
        float says=ease(-.25,.35,sin(t*.75+call.z*3.1416));
        float env=exp(-call.x*call.x*.55);
        float w=sin(call.x*5.5-dir*t*2.6+call.y*1.4)*.55+sin(call.x*11.+dir*t*3.7+call.y*2.6)*.28+sin(call.x*21.-dir*t*6.)*.12;
        vec3 b=vec3(call.x,dir*-.42+call.y*.13+w*env*(.1+.52*says)*(1.-.35*abs(call.y)),call.y*.75);
        b=turn(-.22)*b;

        vec3 c=vec3(island.xy,(sin(island.y*7.+rnd*3.)*.5+.5)*.06);
        c.y+=island.z*sin(t*.7+rnd*20.)*.05;
        c=turn(sin(t*.16)*.3)*c*.8;
        c+=vec3(.12,.24,0.);

        // Leave one picture and arrive in the next, each point in its own time.
        float k=floor(stage), f=ease(rnd*.4,rnd*.4+.6,fract(stage));
        vec3 from=k<.5?dust(0.):k<1.5?a:k<2.5?b:c, to=k<.5?a:k<1.5?b:k<2.5?c:dust(2.);
        vec3 p=mix(from,to,f);
        float mid=sin(f*3.1416);
        p+=mid*vec3(sin(p.y*3.+rnd*9.),cos(p.x*3.+rnd*7.),sin(rnd*31.))*.28;

        float isSearch=clamp(1.-abs(stage-1.),0.,1.), isCall=clamp(1.-abs(stage-2.),0.,1.), isMap=clamp(1.-abs(stage-3.),0.,1.);
        tint=ink;
        glow=.42;
        tint=mix(tint,role.x>1.5?green:fire,hit*isSearch*(1.-gather*(1.-step(.5,role.y))*.4));
        glow+=hit*isSearch*.6*(1.-gather*(1.-step(.5,role.y)));
        glow*=1.-gather*isSearch*(1.-step(.5,role.y));
        glow*=1.-.45*isSearch*ease(.1,.3,query)*(1.-found);
        tint=mix(tint,call.z>.5?green:ink,isCall); glow+=isCall*says*.25;
        tint=mix(tint,fire,isMap*island.z); glow+=isMap*(.12+island.z*.4);
        float calm=smoothstep(0.,.8,stage)*(1.-smoothstep(3.25,4.,stage));
        glow*=mix(.35,1.,calm);

        vec4 v=modelViewMatrix*vec4(p,1.);
        v.xy+=shift;
        vec4 q=projectionMatrix*v;
        vec2 away=(q.xy/q.w-pointer)*vec2(res.x/res.y,1.);
        float push=exp(-dot(away,away)*16.);
        v.xy+=normalize(away+.0001)*push*.2;
        gl_Position=projectionMatrix*v;
        float big=1.+hit*isSearch*1.1+(role.y>.5?gather*isSearch*(4.6-role.y*.34):0.)+isMap*island.z*1.4;
        gl_PointSize=max(1.,size*dpr*big*(.75+rnd*.6)*(6./-v.z));
      }`,
    fragmentShader: `
      uniform float day,wide; uniform vec2 res; varying vec3 tint; varying float glow;
      void main(){
        float d=length(gl_PointCoord-.5)*2.; float a=(1.-smoothstep(.55,1.,d))*glow;
        // Keep the text column quiet.
        a*=mix(1.,1.-smoothstep(.7,.78,gl_FragCoord.x/res.x)*.72,wide);
        if(a<.01) discard;
        gl_FragColor=vec4(tint*a,a*mix(.25,1.,day));
        #include <colorspace_fragment>
      }`,
  });
  const cloud = new Points(g, material);
  cloud.frustumCulled = false;
  const scene = new Scene();
  scene.add(cloud);
  const camera = new PerspectiveCamera(35, 1, .1, 50);
  camera.position.z = 6;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' });

  const pace = createPace(renderer, resize);

  function setDay(on) {
    uniforms.day.value = on ? 1 : 0;
    uniforms.ink.value.set(on ? '#171614' : '#edeae3');
    uniforms.green.value.set(on ? '#00734a' : '#74e6a5');
    uniforms.fire.value.set(on ? '#c43d0c' : '#ff9152');
    wake();
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = pace.ratio(1.75);
    if (!w || !h) return;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    uniforms.dpr.value = dpr;
    uniforms.res.value.set(w * dpr, h * dpr);
    uniforms.wide.value = narrow.matches ? 0 : 1;
    const fit = narrow.matches ? Math.min(1, w / h * 1.32) : Math.min(1, w / h / 1.45);
    cloud.scale.setScalar(narrow.matches ? fit * .82 : fit);
    uniforms.shift.value.set(narrow.matches ? 0 : -.18 * fit, narrow.matches ? .82 : .12);
    uniforms.size.value = (narrow.matches ? 2.1 : 2.3) * Math.min(1.35, h / 800);
    wake();
  }

  /** Which picture the page is on: 1 search, 2 call, 3 map, with a pause at each. */
  function readStage() {
    const eye = innerHeight * .5;
    const centres = articles.map(a => { const r = a.getBoundingClientRect(); return (r.top + r.bottom) / 2 - eye; });
    if (centres[0] > 0) return Math.max(0, 1 - centres[0] / innerHeight);
    for (let i = 0; i < centres.length - 1; i++) {
      if (centres[i + 1] > 0) {
        const f = -centres[i] / (centres[i + 1] - centres[i]);
        return i + 1 + Math.min(1, Math.max(0, (f - .22) / .56));
      }
    }
    return Math.min(3.999, 3 - centres.at(-1) / innerHeight);
  }

  let raf = 0, last = 0, visible = false, searched = false;
  function ask() { uniforms.query.value = still.matches ? 1 : 0; searched = true; wake(); }
  function frame(now) {
    raf = 0;
    const dt = Math.min((now - last) / 1000, .06);
    last = now;
    const u = uniforms, target = readStage();
    if (still.matches) u.stage.value = Math.min(3, Math.max(1, Math.round(target)));
    else {
      u.t.value += dt;
      u.stage.value += (target - u.stage.value) * Math.min(1, dt * 5);
      u.query.value = Math.min(1, u.query.value + dt / 5.2);
    }
    if (u.stage.value > .85 && !searched) ask();
    renderer.render(scene, camera);
    pace.tick(dt);
    if (visible && !still.matches) wake();
  }
  function wake() {
    if (raf || !visible) return;
    raf = requestAnimationFrame(t => { if (t - last > 200) last = t - 16; frame(t); });
  }
  section.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || still.matches) return;
    const r = canvas.getBoundingClientRect();
    uniforms.pointer.value.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
  });
  section.addEventListener('pointerleave', () => uniforms.pointer.value.set(9, 9));
  if (still.matches) addEventListener('scroll', wake, { passive: true });
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }).observe(canvas);
  resize();
  return { setDay, ask };
}
