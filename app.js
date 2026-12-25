(() => {
'use strict';
const B = window.SITE_BASE || '';
const A = B + 'assets/img/';

// ------------------------------------------------------------ language
const LANGS = ['en', 'pt', 'es', 'zh', 'de', 'fr', 'ja', 'hi'];
// Each language has its own folder (/pt/, /es/ ...); the root is always English.
// The browser language is never used to pick one.
function pickLang(){ return LANGS.includes(window.FIXED_LANG) ? window.FIXED_LANG : 'en'; }
let lang = pickLang();
const t = (k, vars) => { let s = (I18N[lang] && I18N[lang][k]) ?? I18N.en[k] ?? k; if (vars) for (const [a, b] of Object.entries(vars)) s = s.replace('{' + a + '}', b); return s; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// wraps config keys / tags written in the text in <code>
const codeify = s => esc(s).replace(/\b(activationCooldownTicks|durationMultiplier|allowModdedPotionsFromTag|beltStyle = LOOP|potionbelt:belt_potions|PotionBeltCurioRenderer)\b/g, '<code>$1</code>');

// ------------------------------------------------------------ data
const TIERS = [
  {id:'alchemist', name:'Alchemist', item:'alchemists', slots:3, per:2, cls:'tier-alchemist'},
  {id:'master', name:'Master', item:'master_alchemists', slots:4, per:4, cls:'tier-master'},
  {id:'grandmaster', name:'Grandmaster', item:'grandmaster_alchemists', slots:5, per:8, cls:'tier-grandmaster'}];
const POT = [
  {c:'#f82423', k:'potion', n:'Potion of Healing'}, {c:'#3f7fe0', k:'potion', n:'Potion of Swiftness'},
  {c:'#4caf2a', k:'splash_potion', n:'Splash Potion of Leaping'}, {c:'#8932b8', k:'lingering_potion', n:'Lingering Potion of Poison'},
  {c:'#ff9a3c', k:'potion', n:'Potion of Fire Resistance'}];
const PORTS = 'fabric-1.16.5 fabric-1.17 fabric-1.17.1 fabric-1.18 fabric-1.18.1 fabric-1.18.2 fabric-1.19 fabric-1.19.1 fabric-1.19.2 fabric-1.19.3 fabric-1.19.4 fabric-1.20 fabric-1.20.1 fabric-1.20.2 fabric-1.20.3 fabric-1.20.4 fabric-1.20.5 fabric-1.20.6 fabric-1.21 fabric-1.21.1 fabric-1.21.2 fabric-1.21.3 fabric-1.21.4 fabric-1.21.5 fabric-1.21.6 fabric-1.21.7 fabric-1.21.8 fabric-1.21.9 fabric-1.21.10 fabric-1.21.11 fabric-26.1 fabric-26.1.1 fabric-26.1.2 fabric-26.2 fabric-26.3 fabric-26.4 forge-1.12.2 forge-1.16.5 forge-1.17.1 forge-1.18 forge-1.18.1 forge-1.18.2 forge-1.19 forge-1.19.1 forge-1.19.2 forge-1.19.3 forge-1.19.4 forge-1.20 forge-1.20.1 forge-1.20.2 forge-1.20.3 forge-1.20.4 forge-1.20.6 forge-1.21 forge-1.21.1 forge-1.21.3 forge-1.21.4 forge-1.21.5 forge-1.21.6 forge-1.21.7 forge-1.21.8 forge-1.21.9 forge-1.21.10 forge-1.21.11 forge-26.1 forge-26.1.1 forge-26.1.2 forge-26.2 forge-26.3 forge-26.4 neoforge-1.20.1 neoforge-1.20.2 neoforge-1.20.3 neoforge-1.20.4 neoforge-1.20.5 neoforge-1.20.6 neoforge-1.21 neoforge-1.21.1 neoforge-1.21.2 neoforge-1.21.3 neoforge-1.21.4 neoforge-1.21.5 neoforge-1.21.6 neoforge-1.21.7 neoforge-1.21.8 neoforge-1.21.9 neoforge-1.21.10 neoforge-1.21.11 neoforge-26.1 neoforge-26.1.1 neoforge-26.1.2 neoforge-26.2 neoforge-26.3 neoforge-26.4'.split(' ');

// ------------------------------------------------------------ images
const IMG = {};
const names = ['alchemist_skin','potion_belt_alchemist','potion_belt_master','potion_belt_grandmaster','bench','bench_gui','v_potion','v_potion_overlay','v_splash_potion','v_lingering_potion','v_milk_bucket',
  'v_hotbar','v_hotbar_selection','v_offhand','v_gm_slot','v_gm_selection','v_ascii','v_heart','v_heart_bg','v_food','v_diamond_sword','v_iron_pickaxe','v_bread','v_iron_layer_1'];
const load = n => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(i); i.src = A + n + '.png'; IMG[n] = i; });
const hex = h => [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)];

const spriteCache = {};
function potionSprite(col, kind){
  const key = col + kind; if (spriteCache[key]) return spriteCache[key];
  const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d', {willReadFrequently: true});
  if (kind === 'milk_bucket') { x.drawImage(IMG.v_milk_bucket, 0, 0); return spriteCache[key] = c; }
  x.drawImage(IMG.v_potion_overlay, 0, 0);
  const d = x.getImageData(0,0,16,16), [r,g,b] = hex(col);
  for (let i = 0; i < d.data.length; i += 4){ d.data[i] = d.data[i]*r/255; d.data[i+1] = d.data[i+1]*g/255; d.data[i+2] = d.data[i+2]*b/255; }
  x.putImageData(d,0,0); x.drawImage(IMG['v_' + kind], 0, 0);
  return spriteCache[key] = c;
}

// ------------------------------------------------------------ vanilla bitmap font (in-game text stays English, as in the game)
const glyphW = [];
function initFont(){
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(IMG.v_ascii, 0, 0);
  const d = x.getImageData(0,0,128,128).data;
  for (let ch = 0; ch < 256; ch++){ const gx = (ch%16)*8, gy = Math.floor(ch/16)*8; let w = 0;
    for (let px = 0; px < 8; px++) for (let py = 0; py < 8; py++) if (d[((gy+py)*128 + gx+px)*4+3]) w = Math.max(w, px+1);
    glyphW[ch] = ch === 32 ? 3 : w; }
}
const fontCache = {};
function fontTinted(col){
  if (fontCache[col]) return fontCache[col];
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.drawImage(IMG.v_ascii, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0,0,128,128);
  return fontCache[col] = c;
}
const textW = s => [...s].reduce((a,ch) => a + glyphW[ch.charCodeAt(0)] + 1, 0) - 1;
function text(ctx, s, x, y, col = '#ffffff', shadow = true){
  const draw = (xx, yy, c) => { const f = fontTinted(c); for (const ch of s){ const n = ch.charCodeAt(0); ctx.drawImage(f, (n%16)*8, Math.floor(n/16)*8, 8, 8, xx, yy, 8, 8); xx += glyphW[n] + 1; } };
  if (shadow){ const [r,g,b] = hex(col); draw(x+1, y+1, `rgb(${r>>2},${g>>2},${b>>2})`); }
  draw(x, y, col);
}

// ------------------------------------------------------------ three.js helpers (entity space -> three: x, -y, -z)
const texCache = {};
function tex(img){ if (texCache[img.src]) return texCache[img.src];
  const tx = new THREE.Texture(img); tx.magFilter = THREE.NearestFilter; tx.minFilter = THREE.NearestFilter; tx.needsUpdate = true; return texCache[img.src] = tx; }
function mcBox(img, u, v, x0, y0, z0, w, h, d, inf = 0){
  const TW = img.width, TH = img.height;
  const X0 = x0 - inf, X1 = x0 + w + inf, Y0 = -(y0 + h + inf), Y1 = -(y0 - inf), Z0 = -(z0 + d + inf), Z1 = -(z0 - inf);
  const R = {front:[u+d, v+d, w, h], back:[u+2*d+w, v+d, w, h], right:[u, v+d, d, h], left:[u+d+w, v+d, d, h], top:[u+d, v, w, d], bottom:[u+d+w, v, w, d]};
  const faces = [
    ['front', [X0,Y1,Z1],[X1,Y1,Z1],[X1,Y0,Z1],[X0,Y0,Z1]], ['back', [X1,Y1,Z0],[X0,Y1,Z0],[X0,Y0,Z0],[X1,Y0,Z0]],
    ['left', [X1,Y1,Z1],[X1,Y1,Z0],[X1,Y0,Z0],[X1,Y0,Z1]], ['right', [X0,Y1,Z0],[X0,Y1,Z1],[X0,Y0,Z1],[X0,Y0,Z0]],
    ['top', [X0,Y1,Z0],[X1,Y1,Z0],[X1,Y1,Z1],[X0,Y1,Z1]], ['bottom',[X0,Y0,Z1],[X1,Y0,Z1],[X1,Y0,Z0],[X0,Y0,Z0]]];
  const pos = [], uv = [], nor = [];
  for (const [k, a, b, c, e] of faces){
    const [ru, rv, rw, rh] = R[k];
    const u0 = ru/TW, u1 = (ru+rw)/TW, v0 = 1 - rv/TH, v1 = 1 - (rv+rh)/TH;
    const n = new THREE.Vector3().crossVectors(new THREE.Vector3(...b).sub(new THREE.Vector3(...a)), new THREE.Vector3(...e).sub(new THREE.Vector3(...a))).normalize().negate();
    for (const [p, q] of [[a,[u0,v0]],[e,[u0,v1]],[c,[u1,v1]],[a,[u0,v0]],[c,[u1,v1]],[b,[u1,v0]]]){ pos.push(...p); uv.push(...q); nor.push(n.x, n.y, n.z); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return new THREE.Mesh(g, new THREE.MeshLambertMaterial({map: tex(img), transparent: true, alphaTest: 0.1, side: THREE.DoubleSide}));
}
const DEPTH = 2.5;
const itemGeoCache = {};
function itemMesh(sprite, key, size){
  key += size;
  if (!itemGeoCache[key]){
    const p = size/16, th = p*DEPTH, d = sprite.getContext('2d').getImageData(0,0,16,16).data;
    const pos = [], col = [], nor = [];
    const quad = (pts, n, c) => { for (const i of [0,3,2,0,2,1]) { pos.push(...pts[i]); nor.push(...n); col.push(...c); } };
    const opaque = (u,v) => u>=0 && v>=0 && u<16 && v<16 && d[(v*16+u)*4+3] > 128;
    for (let v = 0; v < 16; v++) for (let u = 0; u < 16; u++){
      if (!opaque(u,v)) continue;
      const i = (v*16+u)*4, c = [d[i]/255, d[i+1]/255, d[i+2]/255], s = c.map(q => q*0.8);
      const x0 = (u-8)*p, x1 = x0+p, y1 = (8-v)*p, y0 = y1-p, z0 = -th/2, z1 = th/2;
      quad([[x0,y1,z1],[x1,y1,z1],[x1,y0,z1],[x0,y0,z1]], [0,0,1], c);
      quad([[x1,y1,z0],[x0,y1,z0],[x0,y0,z0],[x1,y0,z0]], [0,0,-1], c);
      if (!opaque(u,v-1)) quad([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]], [0,1,0], c);
      if (!opaque(u,v+1)) quad([[x0,y0,z1],[x1,y0,z1],[x1,y0,z0],[x0,y0,z0]], [0,-1,0], s);
      if (!opaque(u-1,v)) quad([[x0,y1,z0],[x0,y1,z1],[x0,y0,z1],[x0,y0,z0]], [-1,0,0], s);
      if (!opaque(u+1,v)) quad([[x1,y1,z1],[x1,y1,z0],[x1,y0,z0],[x1,y0,z1]], [1,0,0], s);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor,3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col,3));
    itemGeoCache[key] = g;
  }
  return new THREE.Mesh(itemGeoCache[key], new THREE.MeshLambertMaterial({vertexColors: true, side: THREE.DoubleSide}));
}
function makeView(canvas, opts = {}){
  const W0 = canvas.width, H0 = canvas.height;
  const r = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true});
  r.setPixelRatio(1); r.setSize(W0, H0, false);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(32, W0/H0, 0.5, 500);
  scene.add(new THREE.AmbientLight(0xffffff, 0.62));
  const sun = new THREE.DirectionalLight(0xffffff, 0.55); sun.position.set(-0.6, 1, 0.8); scene.add(sun);
  const v = {r, scene, cam, yaw: opts.yaw ?? 0.5, pitch: opts.pitch ?? 0.15, dist: opts.dist || 60, target: opts.target || new THREE.Vector3(0,-11,0), drag: null, visible: false};
  if (!opts.static){
    canvas.addEventListener('pointerdown', e => { v.drag = [e.clientX, e.clientY, v.yaw, v.pitch]; canvas.setPointerCapture(e.pointerId); v.userMoved = true; });
    canvas.addEventListener('pointermove', e => { if (!v.drag) return; v.yaw = v.drag[2] - (e.clientX - v.drag[0]) * 0.01; v.pitch = Math.max(-0.6, Math.min(1.2, v.drag[3] + (e.clientY - v.drag[1]) * 0.01)); });
    canvas.addEventListener('pointerup', () => v.drag = null);
    canvas.addEventListener('wheel', e => { e.preventDefault(); v.dist = Math.max(18, Math.min(140, v.dist * (1 + Math.sign(e.deltaY) * 0.08))); }, {passive: false});
  }
  new IntersectionObserver(es => es.forEach(en => v.visible = en.isIntersecting)).observe(canvas);
  v.render = () => {
    cam.position.set(v.target.x + Math.sin(v.yaw) * Math.cos(v.pitch) * v.dist, v.target.y + Math.sin(v.pitch) * v.dist, v.target.z + Math.cos(v.yaw) * Math.cos(v.pitch) * v.dist);
    cam.lookAt(v.target); r.render(scene, cam);
  };
  return v;
}

// ------------------------------------------------------------ player + belt rig (same numbers as PotionBeltCurioRenderer)
const BAND_ROT = 0.6, ITEM_SIZE = 5.2, ITEM_TOP = 6 * ITEM_SIZE / 16;
function waistAnchor(slot, inf){
  const front = -2 - inf - 0.35, back = 2 + inf + 0.35, side = 4 + inf + 0.35, y = 12 + inf;
  return [[-2.9, y, front, 0], [2.9, y, front, 0], [-side, y, 0, -90], [side, y, 0, 90], [0, y, back, 180]][slot];
}
function sashAnchor(slot, cap, inf){
  const spacing = cap >= 4 ? 2.6 : 3, tt = (slot - (cap - 1) / 2) * spacing, s = Math.sin(BAND_ROT), c = Math.cos(BAND_ROT);
  return [-tt * s, 6 + tt * c + (1 + inf) / c, -2 - inf - 0.35, 0];
}
function buildPlayer(state){
  const g = new THREE.Group(), S = IMG.alchemist_skin;
  const part = (px, py, pz) => { const p = new THREE.Group(); p.position.set(px, -py, -pz); g.add(p); return p; };
  const P = {head: part(0,0,0), body: part(0,0,0), rarm: part(-5,2,0), larm: part(5,2,0), rleg: part(-1.9,12,0), lleg: part(1.9,12,0)};
  P.head.add(mcBox(S, 0,0, -4,-8,-4, 8,8,8));
  P.body.add(mcBox(S, 16,16, -4,0,-2, 8,12,4));
  P.rarm.add(mcBox(S, 40,16, -3,-2,-2, 4,12,4));
  P.larm.add(mcBox(S, 32,48, -1,-2,-2, 4,12,4));
  P.rleg.add(mcBox(S, 0,16, -2,0,-2, 4,12,4));
  P.lleg.add(mcBox(S, 16,48, -2,0,-2, 4,12,4));
  if (state.armor){
    const AR = IMG.v_iron_layer_1;
    P.body.add(mcBox(AR, 16,16, -4,0,-2, 8,12,4, 1.0));
    P.rarm.add(mcBox(AR, 40,16, -3,-2,-2, 4,12,4, 1.0));
    const la = mcBox(AR, 40,16, -1,-2,-2, 4,12,4, 1.0); la.scale.x = -1; la.position.x = 2; P.larm.add(la);
    P.head.add(mcBox(AR, 0,0, -4,-8,-4, 8,8,8, 1.0));
  }
  const T = IMG['potion_belt_' + state.tier], inf = state.armor ? 1.15 : 0.5, frontZ = -2 - inf;
  const cap = TIERS.find(x => x.id === state.tier).slots;
  const gear = new THREE.Group(); P.body.add(gear);
  if (state.kind === 'belt'){
    gear.add(mcBox(T, 0,0, -4,10,-2, 8,2,4, inf));
    const b = mcBox(T, 24,0, -1.5,-1.5,-0.5, 3,3,1); b.position.set(0, -11, -(frontZ - 0.1)); gear.add(b);
  } else {
    const sash = new THREE.Group(); sash.position.set(0, -6, 0); sash.rotation.z = -BAND_ROT; gear.add(sash);
    sash.add(mcBox(T, 0,8, -1,-7,-2, 2,14,4, inf));
    const b = mcBox(T, 24,0, -1.5,-1.5,-0.5, 3,3,1); b.position.set(0, 5.2, -(frontZ - 0.1)); sash.add(b);
  }
  const potions = [];
  for (let i = 0; i < cap; i++){
    const a = state.kind === 'belt' ? waistAnchor(i, inf) : sashAnchor(i, cap, inf);
    if (state.anchors){
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.8,0.8,0.8), new THREE.MeshBasicMaterial({color: 0xff3df0})); m.position.set(a[0], -a[1], -a[2]); gear.add(m);
    }
    if (i >= state.filled) continue;
    const ring = mcBox(T, 36,0, -0.5,-0.4,-0.5, 1,1,1, -0.2); ring.position.set(a[0], -a[1], -a[2]); gear.add(ring);
    const hang = new THREE.Group(); hang.position.set(a[0], -(a[1] + 0.5), -a[2]); gear.add(hang);
    const turn = new THREE.Group(); turn.rotation.y = -THREE.MathUtils.degToRad(a[3] + (i % 2 === 0 ? 14 : -14)); hang.add(turn);
    const pt = POT[i % POT.length], m = itemMesh(potionSprite(pt.c, pt.k), pt.c + pt.k, ITEM_SIZE); m.position.y = -ITEM_TOP; turn.add(m);
    potions.push({hang, i});
  }
  return {g, P, potions};
}
function animate(rig, time, state){
  const P = rig.P, amt = state.anim === 'idle' ? 0 : state.anim === 'sprint' ? 1 : 0.6, sp = state.anim === 'sprint' ? 1.6 : 1;
  const ls = time * 6 * sp, c = Math.cos(ls * 0.6662);
  P.rleg.rotation.x = c * 1.4 * amt; P.lleg.rotation.x = -c * 1.4 * amt;
  P.rarm.rotation.x = -c * amt; P.larm.rotation.x = c * amt;
  P.rarm.rotation.z = -(Math.cos(time * 1.2) * 0.05 + 0.05); P.larm.rotation.z = Math.cos(time * 1.2) * 0.05 + 0.05;
  if (state.sneak){
    P.body.rotation.x = 0.5; P.body.position.y = -3.2; P.head.position.y = -4.2;
    P.rarm.position.y = -5.2; P.larm.position.y = -5.2; P.rarm.rotation.x += 0.4; P.larm.rotation.x += 0.4;
    P.rleg.position.set(-1.9, -12.2, -4); P.lleg.position.set(1.9, -12.2, -4);
  } else {
    P.body.rotation.x = 0; P.body.position.y = 0; P.head.position.y = 0;
    P.rarm.position.y = -2; P.larm.position.y = -2; P.rleg.position.set(-1.9, -12, 0); P.lleg.position.set(1.9, -12, 0);
  }
  const swing = Math.cos(ls * 0.6662) * amt * 0.35;
  for (const p of rig.potions) p.hang.rotation.x = (p.i % 2 === 0 ? swing : -swing);
}

// ------------------------------------------------------------ views
const $ = id => document.getElementById(id);
let ovView, ovRig, wornView, wornRig, wornState, benchView;
function ovInit(){
  ovView = makeView($('ovCanvas'), {dist: 74, target: new THREE.Vector3(0,-12,0), pitch: 0.1, static: true});
  ovRig = buildPlayer({kind:'belt', tier:'grandmaster', filled:5}); ovView.scene.add(ovRig.g);
}
function wornInit(){
  wornView = makeView($('wornCanvas'), {dist: 92, target: new THREE.Vector3(0,-12,0), yaw: 0.55, pitch: 0.12});
  const read = () => {
    const tier = $('wTier').value || 'grandmaster', cap = TIERS.find(x => x.id === tier).slots, f = $('wFilled');
    f.max = cap; if (+f.value > cap) f.value = cap; $('wFilledV').textContent = f.value;
    wornState = {kind: $('wKind').value, tier, filled: +f.value, anim: $('wAnim').value, sneak: $('wSneak').checked, armor: $('wArmor').checked, anchors: $('wAnchors').checked, spin: $('wSpin').checked};
    if (wornRig) wornView.scene.remove(wornRig.g);
    wornRig = buildPlayer(wornState); wornView.scene.add(wornRig.g);
  };
  ['wKind','wTier','wFilled','wAnim','wSneak','wArmor','wAnchors','wSpin'].forEach(i => $(i).addEventListener('input', read));
  $('wDrink').onclick = () => { const f = $('wFilled'); if (+f.value > 0){ f.value = +f.value - 1; read(); } };
  wornView.read = read; read();
}
async function benchInit(){
  benchView = makeView($('benchCanvas'), {dist: 70, target: new THREE.Vector3(0,6,0), yaw: 0.7, pitch: 0.42});
  const model = await (await fetch(A + 'bench.json')).json();
  const mat = new THREE.MeshLambertMaterial({map: tex(IMG.bench), transparent: true, alphaTest: 0.1, side: THREE.DoubleSide});
  const grp = new THREE.Group();
  const N = {north:[0,0,-1], south:[0,0,1], east:[1,0,0], west:[-1,0,0], up:[0,1,0], down:[0,-1,0]};
  for (const el of model.elements){
    const [x0,y0,z0] = el.from, [x1,y1,z1] = el.to, pos = [], uv = [], nor = [];
    const F = {north: [[x1,y1,z0],[x0,y1,z0],[x0,y0,z0],[x1,y0,z0]], south: [[x0,y1,z1],[x1,y1,z1],[x1,y0,z1],[x0,y0,z1]],
      east: [[x1,y1,z1],[x1,y1,z0],[x1,y0,z0],[x1,y0,z1]], west: [[x0,y1,z0],[x0,y1,z1],[x0,y0,z1],[x0,y0,z0]],
      up: [[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]], down: [[x0,y0,z1],[x1,y0,z1],[x1,y0,z0],[x0,y0,z0]]};
    for (const [k, f] of Object.entries(el.faces || {})){
      const [a,b,c,e] = F[k], [u0,v0,u1,v1] = f.uv.map(q => q/16);
      for (const [p,q] of [[a,[u0,1-v0]],[e,[u0,1-v1]],[c,[u1,1-v1]],[a,[u0,1-v0]],[c,[u1,1-v1]],[b,[u1,1-v0]]]){ pos.push(...p); uv.push(...q); nor.push(...N[k]); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv,2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor,3));
    let m = new THREE.Mesh(g, mat);
    if (el.rotation){
      const o = el.rotation.origin, pivot = new THREE.Group(); pivot.position.set(...o); m.position.set(-o[0], -o[1], -o[2]); pivot.add(m);
      pivot.rotation[el.rotation.axis] = THREE.MathUtils.degToRad(el.rotation.angle); m = pivot;
    }
    grp.add(m);
  }
  const box = new THREE.Box3().setFromObject(grp), ctr = box.getCenter(new THREE.Vector3());
  grp.position.set(-ctr.x, -box.min.y, -ctr.z);
  benchView.scene.add(grp);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 50), new THREE.MeshLambertMaterial({color: 0x5f9b45})); floor.rotation.x = -Math.PI/2; floor.position.y = -0.01; benchView.scene.add(floor);
}
const beltImgs = TIERS.map(tr => { const i = new Image(); i.src = `${A}${tr.item}_belt.png`; return i; });
function guiDraw(){
  const c = $('guiCanvas'), x = c.getContext('2d'), S = 3, tier = +($('gTier').value || 2), cap = TIERS[tier].slots;
  x.imageSmoothingEnabled = false; x.clearRect(0,0,c.width,c.height);
  x.drawImage(IMG.bench_gui, 0,0,176,166, 0,0,176*S,166*S);
  const put = (img, sx, sy) => x.drawImage(img, sx*S, sy*S, 16*S, 16*S);
  if (beltImgs[tier].complete) put(beltImgs[tier], 35, 35); else beltImgs[tier].onload = guiDraw;
  const counts = [TIERS[tier].per, 3, Math.min(4, TIERS[tier].per), 1, 2];
  for (let i = 0; i < 5; i++){
    const sx = 78 + i*18, sy = 35;
    if (i < cap){ const p = POT[i]; put(potionSprite(p.c, p.k), sx, sy);
      x.save(); x.scale(S, S); text(x, String(counts[i]), sx + 17 - textW(String(counts[i])), sy + 9); x.restore();
    } else { x.drawImage(IMG.bench_gui, 192,0,16,16, sx*S, sy*S, 16*S, 16*S); x.drawImage(IMG.bench_gui, 176,0,16,16, sx*S, sy*S, 16*S, 16*S); }
  }
}

// ------------------------------------------------------------ HUD + wheel (GUI pixels, scaled)
function scene2d(ctx, W, H, horizon = 0.55){
  const g = ctx.createLinearGradient(0,0,0,H); g.addColorStop(0, '#78a7e6'); g.addColorStop(horizon, '#b9d6f5'); g.addColorStop(horizon + 0.001, '#6aa24a'); g.addColorStop(1, '#4f8a36');
  ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
  ctx.fillStyle = 'rgba(70,110,50,.6)'; for (let i = 0; i < W; i += 24) ctx.fillRect(i, H*horizon, 12, 3);
}
function vanillaHud(ctx, W, H){
  const cx = Math.floor(W/2), y = H - 22;
  ctx.drawImage(IMG.v_hotbar, cx - 91, y);
  [IMG.v_diamond_sword, IMG.v_iron_pickaxe, IMG.v_bread, potionSprite('#f82423','potion')].forEach((it, i) => ctx.drawImage(it, cx - 91 + 3 + i*20, y + 3));
  ctx.drawImage(IMG.v_hotbar_selection, cx - 92, y - 1);
  ctx.drawImage(IMG.v_offhand, cx - 91 - 29, H - 23); ctx.drawImage(IMG.v_milk_bucket, cx - 91 - 26, H - 19);
  for (let i = 0; i < 10; i++){ ctx.drawImage(IMG.v_heart_bg, cx - 91 + i*8, H - 39); ctx.drawImage(IMG.v_heart, cx - 91 + i*8, H - 39); ctx.drawImage(IMG.v_food, cx + 91 - 9 - i*8, H - 39); }
}
const hudState = {counts: [2,1,4,1,3], cd: 0};
function beltHud(ctx, W, H, o){
  const shown = []; for (let i = 0; i < o.cap; i++) if (o.empty || hudState.counts[i] > 0) shown.push(i);
  if (!shown.length) return;
  const sc = o.scale, n = shown.length, width = n*20 + 2, cx = W/2;
  const px = o.side === 'LEFT' ? cx - 91 - 33 - width*sc : cx + 91 + 4, py = H - 22*sc;
  ctx.save(); ctx.scale(sc, sc); const x = Math.round(px/sc), y = Math.round(py/sc);
  ctx.drawImage(IMG.v_hotbar, 0,0,21,22, x,y,21,22);
  for (let k = 1; k < n; k++) ctx.drawImage(IMG.v_hotbar, 21,0,20,22, x+1+k*20, y, 20, 22);
  ctx.drawImage(IMG.v_hotbar, 181,0,1,22, x+1+n*20, y, 1, 22);
  shown.forEach((s, k) => {
    const ix = x + 3 + k*20, iy = y + 3, cnt = hudState.counts[s];
    if (cnt > 0){ const p = POT[s]; ctx.drawImage(potionSprite(p.c, p.k), ix, iy);
      if (cnt > 1) text(ctx, String(cnt), ix + 17 - textW(String(cnt)), iy + 9);
      if (hudState.cd > 0){ const h = Math.ceil(16 * hudState.cd); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(ix, iy + 16 - h, 16, h); } }
    if (o.keys){ const key = 'ZXCVB'[s]; text(ctx, key, ix + 8 - Math.floor(textW(key)/2), y - 10, cnt > 0 ? '#aaaaaa' : '#707070'); }
  });
  ctx.restore();
}
function hudDraw(){
  const c = $('hudCanvas'), W = 480, H = 180, x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  x.setTransform(c.width / W, 0, 0, c.height / H, 0, 0); scene2d(x, W, H, 0.3); vanillaHud(x, W, H);
  beltHud(x, W, H, {cap: +$('hTier').value, side: $('hSide').value, scale: +$('hScale').value, empty: $('hEmpty').checked, keys: $('hKeys').checked});
}
const wheelState = {counts: [2,1,4,1,3], hovered: -1, mouse: null};
function wheelLayout(W, H){
  const cx = W/2, cy = H/2, lh = 9, gap = 6, hudTop = H - 72;
  const outer = Math.max(0, Math.min(78, Math.min(cx - gap, Math.min(cy - 2*lh - 3*gap, hudTop - cy - gap))));
  const inner = 22 * outer / 78, icon = Math.min((inner + outer)/2 + 2, outer - 10);
  const titleY = Math.floor(cy - outer) - lh - gap, below = Math.ceil(cy + outer) + gap;
  return {cx, cy, outer, inner, icon, titleY, hintY: below + lh <= hudTop - gap ? below : titleY - lh - gap};
}
function drawWheel(x, L, n, counts, hovered){
  const per = Math.PI * 2 / n;
  for (let i = 0; i < n; i++){
    const a0 = -Math.PI/2 + i*per - per/2, a1 = a0 + per, lit = i === hovered && counts[i] > 0;
    x.beginPath(); x.arc(L.cx, L.cy, L.outer, a0, a1); x.arc(L.cx, L.cy, L.inner, a1, a0, true); x.closePath();
    x.fillStyle = lit ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.59)'; x.fill();
  }
  x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1;
  for (let i = 0; i < n; i++){ const a = -Math.PI/2 + i*per - per/2; x.beginPath(); x.moveTo(L.cx + Math.cos(a)*L.inner, L.cy + Math.sin(a)*L.inner); x.lineTo(L.cx + Math.cos(a)*L.outer, L.cy + Math.sin(a)*L.outer); x.stroke(); }
  x.beginPath(); x.arc(L.cx, L.cy, L.inner - 0.5, 0, Math.PI*2); x.stroke();
  x.strokeStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.arc(L.cx, L.cy, L.outer - 0.5, 0, Math.PI*2); x.stroke();
  for (let i = 0; i < n; i++){
    const a = i*per, sx = Math.round(L.cx + Math.sin(a)*L.icon) - 13, sy = Math.round(L.cy - Math.cos(a)*L.icon) - 13;
    x.drawImage(IMG.v_gm_slot, sx, sy);
    if (counts[i] > 0){ const p = POT[i]; x.drawImage(potionSprite(p.c, p.k), sx + 5, sy + 5);
      if (counts[i] > 1) text(x, String(counts[i]), sx + 22 - textW(String(counts[i])), sy + 14);
      if (i === hovered) x.drawImage(IMG.v_gm_selection, sx, sy); }
  }
}
function wheelDraw(){
  const c = $('wheelCanvas'), [W, H] = $('rSize').value.split('x').map(Number), x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  x.setTransform(c.width / W, 0, 0, c.height / H, 0, 0); scene2d(x, W, H); vanillaHud(x, W, H);
  const n = +$('rTier').value, L = wheelLayout(W, H), per = Math.PI * 2 / n;
  wheelState.hovered = -1;
  if (wheelState.mouse){ const mx = wheelState.mouse[0] * W, my = wheelState.mouse[1] * H, dx = mx - L.cx, dy = my - L.cy;
    if (Math.hypot(dx, dy) > L.inner){ let a = Math.atan2(dx, -dy); if (a < 0) a += Math.PI*2; wheelState.hovered = Math.floor((a + per/2) / per) % n; } }
  drawWheel(x, L, n, wheelState.counts, wheelState.hovered);
  const h = wheelState.hovered, title = h >= 0 && wheelState.counts[h] > 0 ? POT[h].n : 'Potion Belt';
  text(x, title, Math.round(L.cx - textW(title)/2), L.titleY);
  const hint = h >= 0 ? '[ G ] Release to drink' : 'Release in the centre to cancel';
  text(x, hint, Math.round(L.cx - textW(hint)/2), L.hintY, '#aaaaaa');
}
function miniWheel(time){
  const c = $('miniWheel'), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0,0,96,96);
  x.setTransform(96/96, 0, 0, 1, 0, 0);
  const L = {cx: 48, cy: 48, outer: 46, inner: 13, icon: 31};
  drawWheel(x, L, 5, [1,1,1,1,1], Math.floor(time / 0.9) % 5);
}
const vis = {}; // which 2D canvases are on screen
['hudCanvas','wheelCanvas','miniWheel'].forEach(id => new IntersectionObserver(es => es.forEach(en => vis[id] = en.isIntersecting)).observe($(id)));

// ------------------------------------------------------------ text rendering
function rows(id, heads, data){
  const el = $(id);
  el.innerHTML = (heads ? `<thead><tr>${heads.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>` : '') +
    '<tbody>' + data.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(heads ? heads[i] : '')}">${c}</td>`).join('')}</tr>`).join('') + '</tbody>';
}
const fx = v => { const s = v.toFixed(2).replace(/\.?0+$/,''); return ['pt','es','de','fr'].includes(lang) ? s.replace('.', ',') : s; };
function renderTexts(){
  const L = I18N[lang];
  document.documentElement.lang = L._html; document.title = t('title');
  stopSound(); renderSounds();
  document.querySelector('meta[name=description]').setAttribute('content', t('meta_desc'));
  document.querySelectorAll('[data-i18n]').forEach(el => { el.innerHTML = codeify(t(el.dataset.i18n)); });
  document.querySelectorAll('#rSize option').forEach(o => o.textContent = t('gui_scale', {n: o.dataset.scale}) + ` (${o.value.replace('x', '×')})`);
  document.querySelectorAll('.tierSel').forEach(sel => {
    const keep = sel.value;
    sel.innerHTML = TIERS.map((tr, i) => `<option value="${sel.dataset.mode === 'id' ? tr.id : i}">${tr.name} (${t('slots_n', {n: tr.slots})})</option>`).join('');
    sel.value = keep || (sel.dataset.mode === 'id' ? 'grandmaster' : '2');
  });
  // items
  const kinds = [['belt', t('kind_belt')], ['bandolier', t('kind_band')], ['belt_loop', t('kind_loop')]];
  const bg = $('itemBg').value;
  const style = bg === 'slot' ? '' : `background:${bg === 'dark' ? '#1d1726' : '#f4f1ea'};border-color:transparent`;
  $('itemGrid').innerHTML = TIERS.flatMap(tr => kinds.map(([k, label]) => `
    <div class="item gui reveal in"><div class="slot" style="${style}"><img src="${A}${tr.item}_${k}.png" alt="${esc(tr.name + ' ' + label)}" loading="lazy"></div>
    <b class="${tr.cls}">${tr.name}</b><div>${esc(label)}</div><div class="note">${esc(t('per_slot', {n: tr.per}))}</div></div>`)).join('');
  // recipes
  const R = [
    ['Alchemist\'s Belt', ['LSL','LGL',' L '], {L:'v_leather',S:'v_string',G:'v_glass_bottle'}, 'alchemists_belt'],
    ['Alchemist\'s Bandolier', [' SL','LGL','L  '], {L:'v_leather',S:'v_string',G:'v_glass_bottle'}, 'alchemists_bandolier'],
    ['Master Alchemist\'s Belt', ['IBI','PAP','IGI'], {I:'v_iron_ingot',B:'v_blaze_powder',P:'v_copper_ingot',A:'alchemists_belt',G:'v_glass_bottle'}, 'master_alchemists_belt'],
    ['Master Alchemist\'s Bandolier', ['IBI','PAP','IGI'], {I:'v_iron_ingot',B:'v_blaze_powder',P:'v_copper_ingot',A:'alchemists_bandolier',G:'v_glass_bottle'}, 'master_alchemists_bandolier'],
    ['Grandmaster Alchemist\'s Belt', ['GSG','RMR','GBG'], {G:'v_gold_ingot',S:'v_netherite_scrap',R:'v_blaze_rod',M:'master_alchemists_belt',B:'v_glass_bottle'}, 'grandmaster_alchemists_belt'],
    ['Grandmaster Alchemist\'s Bandolier', ['GSG','RMR','GBG'], {G:'v_gold_ingot',S:'v_netherite_scrap',R:'v_blaze_rod',M:'master_alchemists_bandolier',B:'v_glass_bottle'}, 'grandmaster_alchemists_bandolier'],
    ['Advanced Alchemy Bench', ['CBC','PTP','PPP'], {C:'v_copper_ingot',B:'v_brewing_stand',P:'v_dark_oak_planks',T:'v_crafting_table'}, null]];
  const nm = k => k.replace(/^v_/, '').replace(/_/g, ' ');
  $('recipeGrid').innerHTML = R.map(([title, pat, key, out]) => `
    <div class="gui recipe reveal in"><h3>${title}</h3>
      <div class="craft"><div class="grid9">${pat.join('').split('').map(ch => `<div class="cell">${ch.trim() ? `<img src="${A}${key[ch]}.png" alt="${nm(key[ch])}" title="${nm(key[ch])}" loading="lazy">` : ''}</div>`).join('')}</div>
        <div class="arrow">→</div><div class="out">${out ? `<img src="${A}${out}.png" alt="${title}">` : esc(t('bench_out'))}</div></div>
      <p class="note">${Object.entries(key).map(([k, v]) => `<b>${k}</b> ${nm(v)}`).join(' · ')}</p></div>`).join('');
  // mechanics
  rows('tierT', [t('th_tier'), t('th_slots'), t('th_per'), t('th_total')], TIERS.map(tr => [`<b class="${tr.cls}">${tr.name}</b>`, tr.slots, tr.per, tr.slots * tr.per]));
  $('accepted').innerHTML = [['#f82423','potion','acc_potion','how_drink'],['#3f7fe0','splash_potion','acc_splash','how_throw'],['#4caf2a','lingering_potion','acc_lingering','how_throw'],['#ffffff','milk_bucket','acc_milk','how_milk']]
    .map(([c,k,n,how]) => `<div><div class="slot sm"><img src="${potionSprite(c,k).toDataURL()}" alt=""></div><b>${esc(t(n))}</b><div class="note">${esc(t(how))}</div></div>`).join('');
  $('gulpLv').innerHTML = [['I','20%'],['II','40%']].map(([l, p]) => `<div><b>Magic Gulp ${l}</b><strong>${p}</strong><div class="note">${esc(t('faster'))}</div></div>`).join('');
  const dash = '—';
  rows('lootT', [t('th_struct'), 'I', 'II', t('th_any')], [['s_cleric', 6, 0.75], ['s_library', 7, 2], ['s_trial', 5, 1.5], ['s_mansion', 4, 1], ['s_ancient', 3, 1]]
    .map(([k, a, b]) => [esc(t(k)), `${fx(a)}%`, `${fx(b)}%`, `<b>${fx(a + b)}%</b><div class="note">${esc(t('in_chests').replace('{n}', Math.round(100 / (a + b))))}</div>`]));
  // config
  rows('keysT', [t('th_action'), t('th_key')], [[esc(t('k1')), '<kbd>Z</kbd> <kbd>X</kbd> <kbd>C</kbd> <kbd>V</kbd> <kbd>B</kbd>'], [esc(t('k2')), '<kbd>G</kbd>'], [esc(t('k3')), esc(t('k3v'))], [esc(t('k4')), esc(t('k4v'))], [esc(t('k5')), esc(t('k5v'))]]);
  const H4 = [t('th_opt'), t('th_def'), t('th_range'), t('th_what')], code = s => `<code>${s}</code>`;
  rows('cfgClient', H4, [
    [code('showHud'), 'true', '', esc(t('c_showHud'))], [code('hudSide'), 'LEFT', 'LEFT, RIGHT', esc(t('c_hudSide'))],
    [code('hudScale'), fx(1.0) === '1' ? '1.0' : '1,0', `${fx(0.5)} – ${fx(2)}`, esc(t('c_hudScale'))], [code('showKeyNames'), 'true', '', esc(t('c_showKeyNames'))],
    [code('showEmptySlots'), 'true', '', esc(t('c_showEmpty'))], [code('localParticles'), '3', '0 – 20', esc(t('c_localParticles'))],
    [code('selectionMode'), 'HOTKEYS', 'HOTKEYS, WHEEL, BOTH', esc(t('c_mode'))], [code('beltStyle'), 'STRAIGHT', 'STRAIGHT, LOOP', esc(t('c_style'))]]);
  rows('cfgCommon', H4, [
    [code('particles'), 'true', '', esc(t('c_particles'))], [code('durationMultiplier'), fx(1.0) === '1' ? '1.0' : '1,0', `${fx(0.25)} – ${fx(4)}`, esc(t('c_duration'))],
    [code('allowModdedPotionsFromTag'), 'true', '', codeify(t('c_modded'))], [code('activationCooldownTicks'), '100', '1 – 1200', esc(t('c_cooldown'))],
    [code('allowWhileSprinting'), 'true', '', esc(t('c_sprint'))], [code('allowWhileInCombat'), 'true', '', esc(t('c_combat'))],
    [code('magicGulpLoot.*'), esc(t('see_mech')), '0 – 100 %', esc(t('c_loot'))]]);
  rows('partsT', [t('th_part'), t('th_box'), t('th_uv'), t('th_note')], [
    [esc(t('kind_belt')), `(-4, 10, -2), 8×2×4`, '(0, 0)', esc(t('p_belt'))],
    [esc(t('kind_band')), `(-1, -7, -2), 2×14×4`, '(0, 8)', esc(t('p_band'))],
    [esc(t('part_buckle')), `(-1.5, -1.5, -0.5), 3×3×1`, '(24, 0)', esc(t('p_buckle'))],
    [esc(t('part_ring')), `(-0.5, -0.4, -0.5), 1×1×1`, '(36, 0)', esc(t('p_ring'))],
    [esc(t('part_potion')), esc(t('real_item')), dash, esc(t('p_potion'))]]);
  const places = ['pl_fl','pl_fr','pl_hr','pl_hl','pl_back'];
  const pt3 = a => `${fx(a[0])}; ${fx(a[1])}; ${fx(a[2])}`;
  rows('waistT', ['#', t('th_place'), t('th_noarmor'), t('th_armor'), t('th_facing')], [0,1,2,3,4].map(s => [s + 1, esc(t(places[s])), pt3(waistAnchor(s, 0.5)), pt3(waistAnchor(s, 1.15)), waistAnchor(s, 0.5)[3] + '°']));
  rows('sashT', [t('th_slots'), t('th_along')], [1,2,3,4,5].map(c => [c, [...Array(c).keys()].map(s => { const a = sashAnchor(s, c, 0.5); return `(${fx(a[0])}; ${fx(a[1])})`; }).join(' ')]));
  // versions
  const groups = {};
  PORTS.forEach(p => { const [loader, ...v] = p.split('-'); (groups[loader] = groups[loader] || []).push(v.join('-')); });
  const order = {neoforge: 'NeoForge', forge: 'Forge', fabric: 'Fabric'};
  const vkey = v => v.split('.').map(Number).reduce((a, n, i) => a + n * Math.pow(1000, 3 - i), 0);
  $('versList').innerHTML = Object.entries(order).map(([k, label]) => {
    const vs = [...new Set(groups[k])].sort((a, b) => vkey(b) - vkey(a));
    return `<div class="card"><h4>${label} <span class="note">(${vs.length})</span></h4><div class="chips">${vs.map(v => `<span class="chip${k === 'neoforge' && v === '1.21.1' ? ' main' : ''}">${v}</span>`).join('')}</div></div>`;
  }).join('');
  guiDraw();
}

// ------------------------------------------------------------ sounds
const SOUNDS = {
  sndBelt: {belt_draw: 3, belt_finish: 2, belt_magic_gulp: 2, belt_equip: 2, belt_unequip: 2, belt_craft: 1, belt_slot_empty: 2, belt_cooldown_ready: 1},
  sndWheel: {wheel_open: 1, wheel_hover: 3, wheel_select: 2, wheel_cancel: 1},
  sndBench: {bench_open: 2, bench_fill: 3, bench_take: 2}};
const nextTake = {};
let audio = null, playing = null;
function stopSound(){ if (audio) audio.pause(); if (playing) playing.classList.remove('on'); audio = playing = null; }
function playSound(btn){
  const k = btn.dataset.snd, takes = +btn.dataset.takes, n = nextTake[k] || 0;
  nextTake[k] = (n + 1) % takes;
  stopSound();
  const a = audio = new Audio(`${B}assets/sounds/${k}${takes > 1 ? n + 1 : ''}.mp3`);
  playing = btn; btn.classList.add('on');
  a.onended = a.onerror = () => { if (audio === a) stopSound(); };
  a.play().catch(() => { if (audio === a) stopSound(); });
}
function renderSounds(){
  for (const [id, list] of Object.entries(SOUNDS)) $(id).innerHTML = Object.entries(list).map(([k, takes]) =>
    `<button type="button" class="snd" data-snd="${k}" data-takes="${takes}"><i aria-hidden="true"></i><span><b><span class="sr">${esc(t('snd_play'))}: </span>${esc(t('s_' + k))}</b><small>${esc(t('s_' + k + '_d'))}</small></span></button>`).join('');
}
document.addEventListener('click', e => { const b = e.target.closest('.snd'); if (b) playSound(b); });

// ------------------------------------------------------------ links + language picker
function links(){
  document.querySelectorAll('.cf-link').forEach(a => a.href = SITE.curseforge);
  document.querySelectorAll('.cf-files').forEach(a => a.href = SITE.curseforgeFiles);
  document.querySelectorAll('.donate-link').forEach(a => { a.href = SITE.donate || SITE.patreon; });
  document.querySelector('footer .ver').textContent = 'Potion Belt v' + SITE.version;
  const sel = $('langSel');
  sel.innerHTML = LANGS.map(l => `<option value="${l}">${I18N[l]._name}</option>`).join('');
  sel.value = lang;
  sel.onchange = () => { location.href = B + (sel.value === 'en' ? '' : sel.value + '/') + location.hash; };
}
function navSpy(){
  const navLinks = [...document.querySelectorAll('.menu a')];
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting){ navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id)); } }), {rootMargin: '-45% 0px -50% 0px'});
  document.querySelectorAll('main section[id]').forEach(s => io.observe(s));
  const rv = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting){ en.target.classList.add('in'); rv.unobserve(en.target); } }), {threshold: 0.15});
  document.querySelectorAll('.reveal').forEach(el => rv.observe(el));
}

// ------------------------------------------------------------ boot
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let last = performance.now(), T0 = 0;
function loop(now){
  const dt = Math.min(0.05, (now - last) / 1000); last = now; T0 += dt;
  if (ovView && ovView.visible){ animate(ovRig, T0, {anim: reduce ? 'idle' : 'walk'}); if (!reduce) ovView.yaw += dt * 0.5; ovView.render(); }
  if (wornView && wornView.visible){ animate(wornRig, T0, wornState); if (wornState.spin && !wornView.drag) wornView.yaw += dt * 0.4; wornView.render(); }
  if (benchView && benchView.visible){ if (!benchView.drag && !benchView.userMoved && !reduce) benchView.yaw += dt * 0.3; benchView.render(); }
  if (hudState.cd > 0) hudState.cd = Math.max(0, hudState.cd - dt / 5);
  if (vis.hudCanvas) hudDraw();
  if (vis.wheelCanvas) wheelDraw();
  if (vis.miniWheel) miniWheel(T0);
  requestAnimationFrame(loop);
}
links(); navSpy();
Promise.all(names.map(load)).then(async () => {
  initFont(); renderTexts();
  $('itemBg').onchange = renderTexts; $('gTier').onchange = guiDraw;
  $('hDrink').onclick = () => { if (hudState.cd > 0) return; const i = hudState.counts.findIndex((c, k) => c > 0 && k < +$('hTier').value); if (i >= 0){ hudState.counts[i]--; hudState.cd = 1; } };
  const wc = $('wheelCanvas');
  wc.addEventListener('pointermove', e => { const r = wc.getBoundingClientRect(); wheelState.mouse = [(e.clientX - r.left)/r.width, (e.clientY - r.top)/r.height]; });
  wc.addEventListener('pointerleave', () => wheelState.mouse = null);
  wc.addEventListener('click', () => { const h = wheelState.hovered; if (h >= 0 && wheelState.counts[h] > 0) wheelState.counts[h]--; });
  $('rRefill').onclick = () => wheelState.counts = [2,1,4,1,3];
  if (window.THREE){ ovInit(); wornInit(); benchInit(); }
  requestAnimationFrame(loop);
});
})();
