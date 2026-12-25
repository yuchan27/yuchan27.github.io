/* The cover: an architectural model of the work, at night.
 * Bundled into assets/scene.js by `npm run bundle`. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, BoxGeometry, PlaneGeometry, BufferGeometry,
  Float32BufferAttribute, MeshStandardMaterial, MeshBasicMaterial, ShaderMaterial, HemisphereLight,
  DirectionalLight, PointLight, TextureLoader, SRGBColorSpace, ACESFilmicToneMapping, PCFShadowMap,
  Vector3, Vector2, Raycaster, CatmullRomCurve3, FogExp2, Plane, Color, DoubleSide, MaxEquation, AddEquation, CustomBlending, OneFactor,
  OneMinusSrcAlphaFactor, MeshDepthMaterial, RGBADepthPacking, ShadowMaterial, RepeatWrapping,
} from 'three';
import { createPace } from './pace.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const IMG = '/assets/img/';
const PICTURES = {
  fire: { files: ['cam-1', 'cam-2', 'cam-3', 'cam-4'], ratio: 4 / 3, glow: '#ff9a5c' },
  game: { files: ['pano-room'], ratio: 3.4, glow: '#b9c08a' },
  cat: { files: ['cat-1', 'cat-2', 'cat-3'], ratio: 1.6, glow: '#7fb6d8' },
  food: { files: ['foodlens'], ratio: 1, glow: '#6fd0a4' },
};
const WALL = .52;
const SPEED = 6.5; // tiles a second

export function createScene({ track, cover, stage, canvas, rooms: roomEls, still, onStatus, onReady }) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const pace = createPace(renderer, () => frameUp());
  const scene = new Scene();
  const LENS = 20;
  const camera = new PerspectiveCamera(LENS, 1, 1, 400);
  const roomy = matchMedia('(min-width: 1101px) and (min-height: 640px)');
  const narrow = matchMedia('(max-width: 720px)');
  const loader = new TextureLoader();
  const time = { value: 0 };

  /* ---------- Plan and search ---------- */
  let cols, rows, start, exit, open, rects, fires = new Set(), path, at = 0, state, where;
  const id = (x, y) => y * cols + x;
  const xy = n => [n % cols, Math.floor(n / cols)];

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

  function readPlan() {
    [cols, rows] = narrow.matches ? [12, 18] : [32, 11];
    start = id(0, 3);
    exit = narrow.matches ? id(11, 15) : id(31, 7);
    open = new Array(cols * rows).fill(true);
    rects = roomEls.map(el => {
      const [r1, c1, r2, c2] = el.dataset[narrow.matches ? 'tall' : 'wide'].split('/').map(Number);
      for (let y = r1 - 1; y < r2 - 1; y++) for (let x = c1 - 1; x < c2 - 1; x++) open[id(x, y)] = false;
      return { el, key: el.dataset.room, x0: c1 - 1, z0: r1 - 1, x1: c2 - 1, z1: r2 - 1 };
    });
    fires = new Set();
  }
  const here = () => path ? path[Math.min(Math.round(at), path.length - 1)] : where;

  /* ---------- Lights ---------- */
  const sky = new HemisphereLight('#c9d2dd', '#1a1613', .5);
  const moon = new DirectionalLight('#dfe6f0', .9);
  moon.castShadow = true;
  moon.shadow.mapSize.set(2048, 1024);
  moon.shadow.bias = -.0006;
  moon.shadow.normalBias = .03;
  moon.shadow.radius = 3;
  scene.fog = new FogExp2('#0a0a0a', 0);
  scene.add(sky, moon, moon.target);
  const lamp = new PointLight('#ffe2bd', 9, 6, 1.8);
  const exitLight = new PointLight('#58e897', 16, 9, 1.7);
  const routeLights = [0, 1, 2].map(() => new PointLight('#4fe08e', 5, 5, 1.8));
  const fireLights = [0, 1, 2, 3].map(() => new PointLight('#ff7a2a', 0, 9, 1.7));
  scene.add(lamp, exitLight, ...routeLights, ...fireLights);

  const wallMat = new MeshStandardMaterial({ color: '#cbc8c0', roughness: .82 });
  const floorMat = new MeshStandardMaterial({ color: '#4a4a48', roughness: .5, metalness: .1 });
  const roomMat = new MeshStandardMaterial({ color: '#2c2c2b', roughness: .75 });
  const signMat = new MeshBasicMaterial({ color: '#7dffb4' });

  /* ---------- Building ---------- */
  let building = new Group();
  scene.add(building);
  const roomLights = [];
  function build() {
    scene.remove(building);
    building.traverse(o => { o.geometry?.dispose(); });
    roomLights.splice(0).forEach(l => l.light.removeFromParent());
    building = new Group();
    const ox = -cols / 2, oz = -rows / 2;
    building.position.set(ox, 0, oz);
    const box = (x0, z0, x1, z1, y0 = 0, y1 = WALL) => {
      const g = new BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
      g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
      return g;
    };
    const add = (g, mat, cast = false) => {
      const m = new Mesh(g, mat);
      m.castShadow = cast; m.receiveShadow = true;
      building.add(m);
      return m;
    };
    add(box(-.22, -.22, cols + .22, rows + .22, -.5, 0), floorMat);

    const t = .07;
    const walls = [];
    const run = (x0, z0, x1, z1, gap) => { // a wall along x or z, with an optional doorway
      const alongX = z0 === z1;
      const parts = gap ? [[alongX ? x0 : z0, gap[0]], [gap[1], alongX ? x1 : z1]] : [[alongX ? x0 : z0, alongX ? x1 : z1]];
      for (const [a, b] of parts) if (b - a > .05) walls.push(alongX ? box(a - t, z0 - t, b + t, z0 + t) : box(x0 - t, a - t, x0 + t, b + t));
    };
    const free = (x, z) => x >= 0 && z >= 0 && x < cols && z < rows && open[id(x, z)];
    for (const r of rects) {
      const { x0, z0, x1, z1 } = r;
      const mid = Math.floor(x0 + (x1 - x0) * .7);
      const sides = { s: free(mid, z1), n: free(mid, z0 - 1) };
      const door = sides.s ? 's' : 'n';
      const gap = [mid, mid + 1];
      run(x0, z0, x1, z0, door === 'n' && gap);
      run(x0, z1, x1, z1, door === 's' && gap);
      run(x0, z0, x0, z1);
      run(x1, z0, x1, z1);
      add(box(x0, z0, x1, z1, 0, .02), roomMat);

      const pic = PICTURES[r.key];
      if (pic) {
        const deep = 1.6, wide = deep * pic.ratio, space = x1 - x0 - .7;
        const n = Math.max(1, Math.min(pic.files.length, Math.floor((space + .14) / (wide + .14))));
        for (let i = 0; i < n; i++) {
          const w = Math.min(wide, space);
          const m = new Mesh(new PlaneGeometry(w, deep), pictureMaterial(pic.files[i], w / deep / pic.ratio));
          m.rotation.x = -Math.PI / 2;
          m.position.set(x0 + .35 + w / 2 + i * (w + .14), .05, z0 + .3 + deep / 2);
          building.add(m);
        }
        const light = new PointLight(pic.glow, 4.2, 5, 1.8);
        light.position.set(x0 + .35 + n * wide / 2, 1, z0 + 1.2);
        building.add(light);
        roomLights.push({ light, base: 4.2, key: r.key });
      }
    }
    run(0, 0, cols, 0); run(0, rows, cols, rows); run(0, 0, 0, rows);
    const ez = xy(exit)[1];
    run(cols, 0, cols, rows, [ez + .04, ez + .96]);
    add(mergeGeometries(walls), wallMat, true);

    const sign = new Mesh(box(cols - .06, ez + .05, cols + .06, ez + .95, WALL + .05, WALL + .38), signMat);
    building.add(sign);
    const spill = new Mesh(new PlaneGeometry(4, 4), spillMat);
    spill.rotation.x = -Math.PI / 2;
    spill.position.set(cols + 2.05, -.2, ez + .5);
    building.add(spill);
    const ground = new Mesh(new PlaneGeometry(160, 160), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -.51;
    ground.receiveShadow = true;
    building.add(ground);

    building.add(routeMesh, flames, knight);
    building.add(lamp, exitLight, ...routeLights, ...fireLights);
    exitLight.position.set(cols - .5, 1.3, ez + .5);
    scene.add(building);

    moon.position.set(-cols * .45, 17, -rows * 1.1);
    moon.target.position.set(0, 0, 0);
    const s = moon.shadow.camera;
    const reach = Math.hypot(cols, rows) / 2 + 2;
    s.left = -reach; s.right = reach; s.top = reach; s.bottom = -reach; s.near = 1; s.far = 70;
    s.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate = true;
  }

  const textures = new Map();
  const pictures = [];
  function pictureMaterial(file, squeeze) {
    if (!textures.has(file)) {
      const map = loader.load(`${IMG}${file}.webp`, () => { wake(); });
      map.colorSpace = SRGBColorSpace;
      map.anisotropy = 8;
      textures.set(file, map);
    }
    let map = textures.get(file);
    if (squeeze < .98) { map = map.clone(); map.repeat.set(squeeze, 1); map.offset.set((1 - squeeze) / 2, 0); }
    const m = new MeshBasicMaterial({ map, toneMapped: false });
    pictures.push(m);
    return m;
  }

  /* ---------- Route: a strip of light set into the floor ---------- */
  const routeMat = new ShaderMaterial({
    uniforms: { t: time, from: { value: 0 }, day: { value: 0 }, reveal: { value: 0 } },
    vertexShader: `attribute vec4 seg; varying vec2 p; varying vec2 s;
      void main(){ p=seg.xy; s=seg.zw; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float t,from,day,reveal; varying vec2 p; varying vec2 s;
      void main(){
        float along=clamp(p.x,0.,s.y), dist=s.x+along;
        float d=length(vec2(p.x-clamp(p.x,max(0.,min(from-s.x,s.y)),max(0.,min(reveal-s.x,s.y))),p.y));
        if(s.x+s.y<from||s.x>reveal) discard;
        float core=1.-smoothstep(.045,.085,d);
        float pulse=smoothstep(.75,1.,fract(dist/7.-t*.55));
        if(day>.5){ float a=1.-smoothstep(.09,.13,d); if(a<.01) discard; gl_FragColor=vec4(vec3(.0,.33,.2)*a,a); return; }
        float glow=exp(-d*5.)*.42*(.7+.7*pulse);
        vec3 c=vec3(.18,.92,.5)*glow+mix(vec3(.45,1.,.68),vec3(1.),pulse*.7)*core;
        gl_FragColor=vec4(c,max(max(c.r,c.g),c.b));
      }`,
    transparent: true, depthWrite: false, blending: CustomBlending, blendEquation: MaxEquation,
    blendSrc: OneFactor, blendDst: OneFactor, side: DoubleSide,
  });
  const routeMesh = new Mesh(new BufferGeometry(), routeMat);
  routeMesh.frustumCulled = false;
  function drawRoute() {
    routeMesh.geometry.dispose();
    const g = new BufferGeometry(), pos = [], seg = [], index = [];
    if (path) {
      const pts = path.map(n => { const [x, y] = xy(n); return [x + .5, y + .5]; });
      const R = .95;
      for (let i = 0; i < pts.length - 1;) {
        const [x, z] = pts[i];
        const dx = pts[i + 1][0] - x, dz = pts[i + 1][1] - z;
        let j = i + 1;
        while (j < pts.length - 1 && pts[j + 1][0] - pts[j][0] === dx && pts[j + 1][1] - pts[j][1] === dz) j++;
        const len = j - i, base = pos.length / 3;
        for (const [a, b] of [[-R, -R], [len + R, -R], [len + R, R], [-R, R]]) {
          pos.push(x + dx * a - dz * b, .035, z + dz * a + dx * b);
          seg.push(a, b, i, len);
        }
        index.push(base, base + 1, base + 2, base, base + 2, base + 3);
        i = j;
      }
    }
    g.setAttribute('position', new Float32BufferAttribute(pos, 3));
    g.setAttribute('seg', new Float32BufferAttribute(seg, 4));
    g.setIndex(index);
    routeMesh.geometry = g;
    routeMesh.visible = pos.length > 0;
  }

  /* ---------- Fire ---------- */
  const flameMat = new ShaderMaterial({
    uniforms: { t: time, day: { value: 0 } },
    vertexShader: `attribute float seed; varying vec2 v; varying float k;
      void main(){ v=uv; k=seed; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float t,day; varying vec2 v; varying float k;
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){
        float x=v.x*2.-1., y=v.y;
        float a=n(vec2(x*2.2+k,y*2.4-t*2.2+k))*.62+n(vec2(x*5.+k,y*5.-t*3.6))*.38;
        x+=(a-.5)*1.05*y;
        float w=.62*pow(1.-y,.72)*smoothstep(0.,.12,y+.05);
        float f=1.-smoothstep(w*.25,w,abs(x));
        f*=1.-smoothstep(.35,.95,y+(a-.5)*.7);
        if(f<.01) discard;
        vec3 c=mix(vec3(.75,.1,.02),vec3(1.,.42,.08),smoothstep(.05,.45,f));
        c=mix(c,vec3(1.,.86,.5),smoothstep(.55,1.,f*(1.15-y)));
        gl_FragColor=vec4(c*f*mix(1.35,1.,day),f*mix(.45,1.,day));
      }`,
    transparent: true, depthWrite: false, depthTest: false, blending: CustomBlending, blendEquation: AddEquation,
    blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
  });
  const flames = new Mesh(new BufferGeometry(), flameMat);
  flames.frustumCulled = false;
  flames.renderOrder = 3;
  let flameYaw = 0;
  function drawFires() {
    const pos = [], uv = [], seed = [], index = [];
    const yaw = Math.atan2(-facing.x, -facing.z);
    const up = new Vector3(0, 1, 0).applyAxisAngle(new Vector3(1, 0, 0), -.45 * (1 - flight.down));
    const side = new Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    up.applyAxisAngle(new Vector3(0, 1, 0), yaw);
    for (const n of [...fires].sort((a, b) => a - b)) {
      const [x, z] = xy(n), b = pos.length / 3;
      for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
        const s = (u - .5) * 1.7, h = v * 2.3 - .12;
        pos.push(x + .5 + side.x * s + up.x * h, .04 + up.y * h, z + .68 + side.z * s + up.z * h);
        uv.push(u, v); seed.push(n * 1.37 % 17);
      }
      index.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
    flames.geometry.dispose();
    const g = flames.geometry = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
    g.setAttribute('seed', new Float32BufferAttribute(seed, 1));
    g.setIndex(index);
    flames.visible = fires.size > 0;
  }

  /* ---------- R-17 ---------- */
  const sprite = loader.load(`${IMG}knight.webp`, () => { knight.visible = true; renderer.shadowMap.needsUpdate = true; wake(); });
  sprite.colorSpace = SRGBColorSpace;
  sprite.wrapS = sprite.wrapT = RepeatWrapping;
  sprite.repeat.set(.25, .25);
  const SIZE = 2.75;
  const body = new PlaneGeometry(SIZE, SIZE);
  body.translate(0, SIZE / 2 - SIZE * 8 / 168, 0);
  const knight = new Mesh(body, new MeshStandardMaterial({
    map: sprite, alphaTest: .3, roughness: .7, emissive: '#ffffff', emissiveMap: sprite, emissiveIntensity: .3, depthTest: false, transparent: true,
  }));
  knight.customDepthMaterial = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, map: sprite, alphaTest: .5 });
  knight.castShadow = true;
  knight.visible = false;
  knight.renderOrder = 2;

  /* ---------- Light through the exit, and the ground in daylight ---------- */
  const spillMat = new ShaderMaterial({
    uniforms: { day: { value: 0 } },
    vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float day; varying vec2 v; void main(){
      if(day>.5) discard;
      float w=.12+v.x*.34; float a=(1.-smoothstep(w*.45,w,abs(v.y-.5)))*pow(1.-v.x,1.7)*.55;
      gl_FragColor=vec4(vec3(.24,.95,.55)*a,a*.6); }`,
    transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
  });
  const groundMat = new ShadowMaterial({ opacity: 0 });

  /* ---------- Camera ---------- */
  const view = { az: 0, el: 0, dx: 0, dy: 0, tx: 0, ty: 0 };
  const corner = new Vector3();
  let W = 0, H = 0, dist = 60;
  const eye = new Vector3(), look = new Vector3(), ahead = new Vector3(), facing = new Vector3(), from = new Vector3(), to = new Vector3();
  const shift = { x: 0, y: 0 };
  const mix = (a, b, f) => a + (b - a) * f;
  const smooth = (a, b, x) => { const f = Math.max(0, Math.min(1, (x - a) / (b - a))); return f * f * (3 - 2 * f); };

  /* Scrolling off the cover flies the camera down into the building, behind R-17 and out of the exit. */
  const flight = { on: false, p: 0, curve: null, length: 0, route: null, walked: 0, down: 0 };
  function flyTarget() {
    if (!flight.on) return 0;
    return Math.max(0, Math.min(1, -track.getBoundingClientRect().top / (track.offsetHeight - innerHeight)));
  }
  function allowFlight() {
    flight.on = roomy.matches && !still.matches;
    track.classList.toggle('fly', flight.on);
  }
  function takeOff() {
    flight.route = findEscapePath(start) || [start];
    const points = flight.route.map(n => { const [x, y] = xy(n); return new Vector3(x + .5 - cols / 2, 0, y + .5 - rows / 2); });
    const end = points.at(-1);
    for (const d of [1, 3, 6, 10]) points.push(new Vector3(end.x + d, 0, end.z));
    const first = points[0];
    points.unshift(new Vector3(first.x - 7, 0, first.z), new Vector3(first.x - 3, 0, first.z));
    flight.curve = new CatmullRomCurve3(points, false, 'centripetal');
    flight.length = flight.curve.getLength();
    path = flight.route; at = 0; state = 'flying';
    newPath();
    routeMat.uniforms.reveal.value = 999;
    hover(null);
    fade = 0;
  }
  function land() {
    flight.route = null;
    reset(); say();
    if (state === 'ready') go();
  }

  function aim() {
    const az = view.az + view.dx, el = view.el + view.dy;
    eye.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    look.set(0, 0, 0);
    const e = flight.route ? smooth(.03, .46, flight.p) : 0;
    flight.down = e;
    let far = dist, lens = LENS;
    if (e > 0) {
      const steps = flight.length;
      const lead = 7 + flight.walked; // the curve starts seven tiles before the first one
      flight.curve.getPointAt(Math.min(1, Math.max(0, lead - 5.6) / steps), from);
      flight.curve.getPointAt(Math.min(1, (lead + 2.6) / steps), to);
      from.y = 2.5; to.y = .1;
      ahead.subVectors(from, to);
      const near = ahead.length();
      ahead.normalize();
      eye.lerp(ahead, e).normalize();
      look.lerp(to, e);
      lens = mix(LENS, 46, e);
      // Keep the apparent size changing evenly while the lens widens.
      far = Math.exp(mix(Math.log(dist * Math.tan(LENS * Math.PI / 360)), Math.log(near * Math.tan(46 * Math.PI / 360)), e)) / Math.tan(lens * Math.PI / 360);
    }
    camera.position.copy(eye).multiplyScalar(far).add(look);
    camera.lookAt(look);
    camera.fov = lens;
    camera.near = Math.max(.05, far * .12);
    if (W) camera.setViewOffset(W, H, shift.x * (1 - e), shift.y * (1 - e), W, H); else camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    camera.getWorldDirection(facing);
    scene.fog.density = e * (day ? .02 : .055);
    const yaw = Math.atan2(-facing.x, -facing.z);
    knight.rotation.set(-.5 * (1 - e) - .18 * e, yaw, 0, 'YXZ');
    knight.scale.setScalar(1 - .36 * e);
    if (fires.size && Math.abs(yaw - flameYaw) > .03) { flameYaw = yaw; drawFires(); }
  }
  function frameUp() {
    view.az = narrow.matches ? -.2 : -.17;
    view.el = narrow.matches ? 1.04 : .97;
    W = cover.clientWidth; H = canvas.clientHeight;
    const c = canvas.getBoundingClientRect(), s = stage.getBoundingClientRect();
    renderer.setPixelRatio(pace.ratio(narrow.matches ? 2 : 1.75));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    const p = flight.p;
    flight.p = 0;
    shift.x = shift.y = 0;
    // Move back until the model fits the stage, then slide it onto the stage's centre.
    let box;
    dist = 30;
    for (let i = 0; i < 12; i++) {
      aim();
      box = [1e9, 1e9, -1e9, -1e9];
      for (const x of [-cols / 2 - .3, cols / 2 + .3]) for (const z of [-rows / 2 - .3, rows / 2 + .3]) for (const y of [-.5, WALL]) {
        corner.set(x, y, z).project(camera);
        const px = (corner.x + 1) / 2 * W, py = (1 - corner.y) / 2 * H;
        box = [Math.min(box[0], px), Math.min(box[1], py), Math.max(box[2], px), Math.max(box[3], py)];
      }
      dist *= Math.max((box[2] - box[0]) / s.width, (box[3] - box[1]) / s.height);
    }
    const cx = (box[0] + box[2]) / 2, cy = (box[1] + box[3]) / 2;
    shift.x = cx - (s.left - c.left + s.width / 2);
    shift.y = cy - (s.top - c.top + s.height / 2);
    aim();
    placeLabels();
    flight.p = p;
    aim();
    drawFires();
  }
  function placeLabels() {
    for (const r of rects) {
      // Under the pictures, or in the middle of a room that has none, clear of the corridor.
      const z = (PICTURES[r.key] ? r.z1 - .26 : r.z0 + 1.55) - rows / 2;
      corner.set(r.x0 + .42 - cols / 2, .04, z).project(camera);
      const right = new Vector3(r.x1 - .3 - cols / 2, .04, z).project(camera);
      const x = (corner.x + 1) / 2 * W, y = (1 - corner.y) / 2 * H;
      const x2 = (right.x + 1) / 2 * W, y2 = (1 - right.y) / 2 * H;
      r.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${Math.atan2(y2 - y, x2 - x).toFixed(4)}rad) translateY(-100%)`;
    }
  }

  /* ---------- Walking ---------- */
  function say() { onStatus(state, path ? path.length - 1 - Math.floor(at) : 0); }
  function newPath() {
    drawRoute();
    routeMat.uniforms.reveal.value = still.matches ? 999 : 0;
  }
  function reset() {
    where = start;
    path = findEscapePath(start);
    at = 0;
    state = path ? 'ready' : 'blocked';
    newPath();
  }
  function go() {
    if (state === 'blocked' || state === 'flying') return;
    if (state === 'out') reset();
    if (still.matches) { at = path.length - 1; state = 'out'; } else state = 'walking';
    say(); wake();
  }
  function reroute() {
    where = state === 'out' ? start : here();
    if (fires.has(where)) where = start;
    path = findEscapePath(where);
    at = 0;
    state = path ? 'ready' : 'blocked';
    newPath();
    routeMat.uniforms.reveal.value = 3;
    drawFires();
    say();
    if (path && !still.matches) go(); else wake();
  }
  function toggle(n, on = !fires.has(n)) {
    if (state === 'flying' || n < 0 || !open[n] || n === start || n === exit || n === here() || fires.has(n) === on) return false;
    if (on) fires.add(n); else fires.delete(n);
    return true;
  }
  function burn() {
    if (state === 'flying') return;
    if (state === 'out') reset();
    const ahead = (path || []).slice(Math.floor(at) + 3, -1);
    if (!ahead.length) return;
    const kind = ahead.filter(n => { // prefer a spot that still leaves another way out
      fires.add(n);
      const ok = findEscapePath(here());
      fires.delete(n);
      return ok;
    });
    const from = kind.length ? kind : ahead;
    if (toggle(from[Math.floor(Math.random() * from.length)], true)) reroute();
  }
  function clear() { if (fires.size && state !== 'flying') { fires.clear(); reroute(); } }

  let fade = 1;
  function pose() {
    let x, z, dir = 1;
    if (path) {
      const i = Math.min(Math.floor(at), path.length - 1);
      const [ax, az] = xy(path[i]), [bx, bz] = xy(path[Math.min(i + 1, path.length - 1)]);
      const f = at - i;
      x = ax + (bx - ax) * f + .5; z = az + (bz - az) * f + .5;
      dir = state === 'out' ? 0 : bz > az ? 1 : bz < az ? 3 : bx < ax ? 2 : 0;
    } else { [x, z] = xy(where ?? start); x += .5; z += .5; }
    if (state === 'flying') {
      x += Math.max(0, flight.walked - (path.length - 1));
      const i = Math.min(Math.floor(at), Math.max(0, path.length - 2));
      const [ax, az] = xy(path[i]), [bx, bz] = xy(path[Math.min(i + 1, path.length - 1)]);
      const mx = bx - ax || (path.length < 2 ? 1 : 0), mz = bz - az;
      const right = mx * -facing.z + mz * facing.x, deep = mx * facing.x + mz * facing.z;
      dir = Math.abs(deep) > Math.abs(right) * .8 ? (deep > 0 ? 3 : 1) : right > 0 ? 0 : 2;
    }
    knight.material.opacity = fade;
    knight.position.set(x, .03, z + .12 * (1 - flight.down));
    lamp.position.set(x + .2, 1.5, z + .35);
    const f = state === 'walking' || (state === 'flying' && flight.walked > .05) ? [1, 2, 3, 2][Math.floor((state === 'flying' ? flight.walked : at) * 1.6) % 4] : 0;
    sprite.offset.set(f / 4, .75 - dir / 4);
    const left = path ? path.length - 1 - at : 0;
    routeLights.forEach((l, i) => {
      if (!path || left < 1) { l.intensity = 0; return; }
      const [lx, lz] = xy(path[Math.min(path.length - 1, Math.round(at + left * (i + .6) / 3.2))]);
      l.position.set(lx + .5, .7, lz + .5);
      l.intensity = day ? 0 : 4.5 * Math.min(1, routeMat.uniforms.reveal.value / 8);
    });
    const near = [...fires].map(xy).sort((a, b) => Math.hypot(a[0] - x, a[1] - z) - Math.hypot(b[0] - x, b[1] - z));
    fireLights.forEach((l, i) => {
      if (!near[i]) { l.intensity = 0; return; }
      l.position.set(near[i][0] + .5, 1.15, near[i][1] + .5);
      const flick = still.matches ? 1 : .82 + .18 * Math.sin(time.value * 11 + i * 9) * Math.sin(time.value * 7.3 + i * 4);
      l.intensity = (day ? 8 : 22) * flick;
    });
  }

  /* ---------- Night and day ---------- */
  let day = false, dawn = 1;
  function setDay(on) {
    day = on;
    scene.fog.color.set(on ? '#edebe6' : '#0a0a0a');
    sky.intensity = on ? 1.5 : .5;
    sky.groundColor.set(on ? '#cfcabf' : '#1a1613');
    moon.intensity = on ? 2.6 : .9;
    moon.color.set(on ? '#fff4e2' : '#dfe6f0');
    wallMat.color.set(on ? '#f4f1ea' : '#cbc8c0');
    floorMat.color.set(on ? '#dcd8ce' : '#4a4a48');
    roomMat.color.set(on ? '#ebe7de' : '#2c2c2b');
    signMat.color.set(on ? '#00794a' : '#7dffb4');
    exitLight.intensity = on ? 0 : 16;
    lamp.intensity = on ? 0 : 9;
    groundMat.opacity = on ? .16 : 0;
    routeMat.uniforms.day.value = flameMat.uniforms.day.value = spillMat.uniforms.day.value = on ? 1 : 0;
    routeMat.blendEquation = on ? AddEquation : MaxEquation;
    routeMat.blendDst = on ? OneMinusSrcAlphaFactor : OneFactor;
    routeMat.needsUpdate = true;
    renderer.shadowMap.needsUpdate = true;
    glowRooms();
    wake();
  }
  let hovered = null;
  function glowRooms() {
    // On first load the rooms light up one after another.
    roomLights.forEach((r, i) => {
      const k = Math.max(0, Math.min(1, dawn * 2.4 - i * .35));
      r.light.intensity = day ? 0 : r.base * k * (hovered === r.key ? 2.2 : 1);
    });
    const k = Math.min(1, dawn * 1.6);
    pictures.forEach(m => m.color.setScalar(day ? 1 : .92 * k));
  }

  /* ---------- Loop: runs only while something moves ---------- */
  let raf = 0, last = 0, visible = true, begun = false;
  renderer.shadowMap.autoUpdate = false;
  function frame(now) {
    raf = 0;
    const dt = Math.min((now - last) / 1000, .08);
    last = now;
    if (!still.matches) time.value += dt;
    let busy = false;
    const goal = flyTarget();
    if (goal > .012 && !flight.route) takeOff();
    if (flight.route) {
      flight.p += (goal - flight.p) * Math.min(1, dt * 6);
      if (Math.abs(goal - flight.p) < .0004) flight.p = goal; else busy = true;
      flight.walked = Math.max(0, Math.min(1, (flight.p - .22) / .68)) * (flight.route.length + 2.5);
      at = Math.min(flight.walked, flight.route.length - 1);
      if (goal <= .012 && flight.p < .014) { flight.p = 0; land(); }
      aim();
      exitLight.intensity = day ? 0 : 16 + 26 * smooth(.6, .95, flight.p);
      cover.style.setProperty('--fly', flight.p.toFixed(4));
      cover.classList.toggle('flying', flight.p > .02);
      renderer.shadowMap.needsUpdate = true;
    }
    if (fade < 1) { fade = Math.min(1, fade + dt * 3); busy = true; }
    if (dawn < 1) { dawn = Math.min(1, dawn + dt / 1.5); glowRooms(); busy = true; }
    const reveal = routeMat.uniforms.reveal;
    if (path && reveal.value < path.length + 1) { reveal.value += dt * 34; busy = true; }
    if (state === 'walking') {
      const before = Math.floor(at);
      if (dawn >= 1) at += dt * SPEED;
      if (at >= path.length - 1) { at = path.length - 1; state = 'out'; say(); } else if (Math.floor(at) !== before) onStatus(state, path.length - 1 - Math.floor(at), true);
      renderer.shadowMap.needsUpdate = true;
      busy = true;
    }
    if (!flight.route && Math.abs(view.tx - view.dx) + Math.abs(view.ty - view.dy) > .0004) {
      view.dx += (view.tx - view.dx) * Math.min(1, dt * 4);
      view.dy += (view.ty - view.dy) * Math.min(1, dt * 4);
      aim();
      placeLabels();
      busy = true;
    }
    routeMat.uniforms.from.value = at;
    pose();
    renderer.render(scene, camera);
    pace.tick(dt);
    if (visible && !still.matches && (busy || fires.size || (path && state !== 'out' && state !== 'flying') || (state === 'flying' && !day))) wake();
  }
  function wake() {
    if (raf || !W) return;
    raf = requestAnimationFrame(t => { if (t - last > 200) last = t - 16; frame(t); });
  }

  /* ---------- Pointer ---------- */
  const ray = new Raycaster(), ndc = new Vector2(), floor = new Plane(new Vector3(0, 1, 0), 0), hit = new Vector3();
  function tileAt(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
    ray.setFromCamera(ndc, camera);
    if (!ray.ray.intersectPlane(floor, hit)) return -1;
    const x = Math.floor(hit.x + cols / 2), y = Math.floor(hit.z + rows / 2);
    return x < 0 || y < 0 || x >= cols || y >= rows ? -1 : id(x, y);
  }
  const roomAt = n => { if (n < 0) return null; const [x, y] = xy(n); return rects.find(r => x >= r.x0 && x < r.x1 && y >= r.z0 && y < r.z1); };
  function hover(key) {
    if (key === hovered) return;
    hovered = key;
    rects.forEach(r => r.el.classList.toggle('lit', r.key === key));
    glowRooms();
    wake();
  }
  let painting = null;
  canvas.addEventListener('click', e => {
    if (painting === 'done') { painting = null; return; }
    if (flight.route) return;
    const n = tileAt(e), room = roomAt(n);
    if (room) room.el.click(); else if (toggle(n)) reroute();
  });
  canvas.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button) return;
    const n = tileAt(e);
    if (n < 0 || !open[n]) return;
    painting = !fires.has(n);
    if (toggle(n, painting)) reroute();
  });
  cover.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    if (!still.matches && !flight.route) {
      view.tx = -(e.clientX / innerWidth - .5) * .16;
      view.ty = -(e.clientY / innerHeight - .5) * .07;
      wake();
    }
    if (e.target !== canvas) return;
    if (flight.route) { canvas.style.cursor = ''; return; }
    const n = tileAt(e), room = roomAt(n);
    canvas.style.cursor = room ? 'pointer' : n >= 0 ? 'crosshair' : '';
    hover(room?.key ?? null);
    if (typeof painting === 'boolean' && toggle(n, painting)) reroute();
  });
  addEventListener('pointerup', e => { if (typeof painting === 'boolean') painting = e.target === canvas ? 'done' : null; });
  addEventListener('pointercancel', () => { painting = null; });
  roomEls.forEach(el => {
    el.addEventListener('pointerenter', () => hover(el.dataset.room));
    el.addEventListener('focus', () => hover(el.dataset.room));
    el.addEventListener('blur', () => hover(null));
  });

  /* ---------- Start ---------- */
  function rebuild() { flight.route = null; flight.p = 0; allowFlight(); readPlan(); build(); reset(); setDay(day); frameUp(); say(); wake(); }
  if (!still.matches) dawn = 0;
  rebuild();
  narrow.addEventListener('change', rebuild);
  roomy.addEventListener('change', rebuild);
  addEventListener('scroll', wake, { passive: true });
  new ResizeObserver(() => { frameUp(); wake(); }).observe(cover);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (!visible) return;
    wake();
    if (!begun) { begun = true; if (!still.matches) setTimeout(() => { if (state === 'ready') go(); }, 900); }
  }).observe(canvas);
  onReady?.();

  return {
    burn, clear, setDay,
    again() { if (state === 'flying') return; reset(); say(); if (state === 'ready') go(); else wake(); },
    snapshot: () => [...fires],
    restore(list) { fires = new Set(list); if (state === 'flying') drawFires(); else reroute(); },
  };
}
