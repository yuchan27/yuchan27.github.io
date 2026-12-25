/* The game's own world map, brought to life: fog drifts, water moves, fires flicker. */
import { createPace } from './pace.js';
import { WebGLRenderer, Scene, OrthographicCamera, Mesh, PlaneGeometry, ShaderMaterial, TextureLoader, Vector2, LinearFilter } from 'three';

// Centre of each view on the picture (0 to 1 from the top left) and how close to get.
const VIEWS = {
  all: [.5, .42, 1], highway: [.16, .27, 2.1], marsh: [.53, .72, 2], crystal: [.45, .13, 2.2],
  factory: [.65, .29, 2.2], city: [.87, .2, 2.1], vault: [.9, .58, 2.2],
};

export function createAtlas({ canvas, holder, image, still }) {
  const uniforms = {
    map: { value: null }, t: { value: 0 }, centre: { value: new Vector2(.5, .42) }, span: { value: new Vector2(1, 1) }, look: { value: new Vector2() },
  };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `
      uniform sampler2D map; uniform float t; uniform vec2 centre,span,look; varying vec2 v;
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      float fbm(vec2 p){ return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15; }
      vec3 at(vec2 p){ return texture2D(map,vec2(p.x,1.-p.y)).rgb; }
      float warm(vec3 c){ return smoothstep(.22,.5,c.r-c.b)*smoothstep(.45,.8,c.r); }
      float teal(vec3 c){ return smoothstep(.12,.35,min(c.g,c.b)-c.r)*smoothstep(.35,.7,c.g); }
      void main(){
        vec2 p=centre+(vec2(v.x,1.-v.y)-.5)*span;
        // Nearer ground, lower on the map, shifts more than the mountains.
        p+=look*(p.y-.35)*.035;
        vec3 c=at(p);
        // Water: bluish and smooth.
        float wet=smoothstep(.0,.1,min(c.g,c.b)-c.r)*smoothstep(.12,.26,c.b)*(1.-smoothstep(.62,.8,c.g));
        vec2 flow=vec2(n(p*vec2(70.,130.)+vec2(0.,-t*1.6)),n(p*vec2(90.,110.)+vec2(5.,-t*1.9)))-.5;
        vec3 w=at(p+flow*.0055*wet);
        c=mix(c,w*(1.+flow.x*.5),wet);
        // Fire and lamps glow past their own edges.
        vec3 halo=vec3(0.); float turnBy=h(floor(gl_FragCoord.xy))*6.28;
        for(int i=0;i<10;i++){
          float a=float(i)*2.4+turnBy, r=.0035+float(i)*.0021;
          vec3 s=at(p+vec2(cos(a),sin(a)*1.34)*r);
          halo+=s*(warm(s)*vec3(1.25,.72,.35)+teal(s)*vec3(.3,1.,.85));
        }
        float flick=.72+.5*n(vec2(t*5.,floor(p.x*14.)+floor(p.y*11.)*17.));
        c+=halo*.1*flick;
        c*=1.+(warm(c)*.35+teal(c)*.25)*(flick-.8);
        // Fog lies among the mountains and thins towards the village.
        float fog=fbm(p*vec2(3.2,5.)+vec2(t*.022,t*.006))*fbm(p*vec2(6.,9.)-vec2(t*.035,0.)+4.);
        float where=smoothstep(.75,.05,p.y)*.9+.12;
        c=mix(c,vec3(.36,.4,.48),smoothstep(.2,.52,fog)*where*.55);
        // Embers rise from the factory.
        vec2 e=(p-vec2(.645,.36))*vec2(1.34,1.);
        for(int i=0;i<9;i++){
          float k=float(i), life=fract(t*.09+h(vec2(k,3.)));
          vec2 q=vec2((h(vec2(k,1.))-.5)*.16+sin(life*7.+k)*.015,-life*.2);
          c+=vec3(1.,.48,.16)*smoothstep(.0018,.0004,length(e-q))*sin(life*3.14);
        }
        gl_FragColor=vec4(c,1.);
      }`,
  });
  const scene = new Scene();
  scene.add(new Mesh(new PlaneGeometry(2, 2), material));
  const camera = new OrthographicCamera();
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  const pace = createPace(renderer, resize);
  const size = { w: 1, h: 1 };
  const now = { x: .5, y: .42, z: 1 }, start = { ...now }, goal = { ...now };
  let move = 1, raf = 0, last = 0, visible = false, ready = false;
  const point = new Vector2();

  function place() {
    // The part of the picture that covers the frame, as object-fit: cover does.
    const frame = size.w / size.h, picture = image.naturalWidth / image.naturalHeight || 1.345;
    const sx = Math.min(1, frame / picture) / now.z, sy = Math.min(1, picture / frame) / now.z;
    const keep = (c, s) => Math.min(1 - s / 2 - .008, Math.max(s / 2 + .008, c));
    uniforms.span.value.set(sx * .985, sy * .985);
    uniforms.centre.value.set(keep(now.x, sx), keep(now.y, sy));
  }
  function resize() {
    size.w = canvas.clientWidth; size.h = canvas.clientHeight;
    if (!size.w) return;
    renderer.setPixelRatio(pace.ratio(1.5));
    renderer.setSize(size.w, size.h, false);
    place(); wake();
  }
  function go(key) {
    Object.assign(start, now);
    [goal.x, goal.y, goal.z] = VIEWS[key] || VIEWS.all;
    if (still.matches) { Object.assign(now, goal); place(); } else move = 0;
    wake();
  }
  function frame(time) {
    raf = 0;
    const dt = Math.min((time - last) / 1000, .06);
    last = time;
    if (!still.matches) uniforms.t.value += dt;
    if (move < 1) {
      move = Math.min(1, move + dt / 2.4);
      const e = move < .5 ? 4 * move ** 3 : 1 - (-2 * move + 2) ** 3 / 2;
      // Between two close views, pull back a little so the journey is visible.
      const lift = start.z > 1.2 && goal.z > 1.2 ? Math.sin(move * Math.PI) * .55 : 0;
      for (const k of ['x', 'y', 'z']) now[k] = start[k] + (goal[k] - start[k]) * e;
      now.z = Math.max(1, now.z - lift);
      const z = now.z;
      place();
      now.z = start.z + (goal.z - start.z) * e;
      if (move === 1) { Object.assign(now, goal); place(); } else now.z = z;
    }
    uniforms.look.value.lerp(point, Math.min(1, dt * 3));
    renderer.render(scene, camera);
    pace.tick(dt);
    if (!ready) { ready = true; holder.classList.add('alive'); }
    if (visible && !still.matches) wake();
  }
  function wake() {
    if (raf || !visible || !uniforms.map.value) return;
    raf = requestAnimationFrame(t => { if (t - last > 200) last = t - 16; frame(t); });
  }
  holder.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || still.matches) return;
    const r = holder.getBoundingClientRect();
    point.set((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1);
  });
  holder.addEventListener('pointerleave', () => point.set(0, 0));
  new TextureLoader().load(image.currentSrc || image.src, texture => {
    texture.minFilter = LinearFilter;
    texture.generateMipmaps = false;
    uniforms.map.value = texture;
    place(); wake();
  });
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }).observe(canvas);
  resize();
  return { go };
}
