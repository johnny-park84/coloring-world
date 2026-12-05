/* TV: 우주 여행 배경
 * 분화구가 있는 달 표면, 반짝이는 별과 성운, 고리 달린 행성과 지구, 빛나는 수정,
 * 달 기지 돔과 안테나, 떠다니는 소행성, 가끔 날아가는 로켓과 별똥별. */
function buildSpace(T, sc) {
  const k = themeKit(T, sc, {
    seed: 31, sky: [[0, '#05051a'], [.45, '#1a1446'], [.8, '#3d2a78'], [1, '#6a4aa8']],
    fog: [0x3a2a6e, 34, 85], hemi: [0xe8e4ff, 0x4a4470, .72], sun: [0xfff4e0, .5], ground: 0xaab0c0,
    confetti: [0xfde047, 0x93c5fd, 0xf0abfc, 0xffffff, 0x86efac, 0xfdba74]
  });
  const PI = k.PI, rnd = k.rnd, L = k.L, B = k.B;
  k.hills(0x9ea4b4, [[-34, -44, 16], [2, -52, 22], [33, -42, 15], [-54, -22, 13], [54, -24, 13]]);
  k.stars(320, 6, .75);
  /* 성운 */
  [[-30, 22, -60, 0xb06bff, 30], [26, 26, -62, 0x4fc3ff, 26], [4, 30, -64, 0xff7ac8, 22]].forEach(function (n) {
    const s = new T.Sprite(new T.SpriteMaterial({ map: k.dotTex(), color: n[3], transparent: true, opacity: .28, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
    s.position.set(n[0], n[1], n[2]); s.scale.set(n[4] * 1.6, n[4], 1); k.root.add(s);
  });
  /* 고리 달린 행성 */
  const sat = new T.Group(); sat.position.set(-25, 12.5, -52); k.root.add(sat);
  k.mesh(new T.SphereGeometry(4, 32, 20), B(0xf5a742, { fog: false }), 0, 0, 0, sat);
  k.mesh(new T.SphereGeometry(4.02, 32, 20, 0, PI * 2, PI * .42, PI * .1), B(0xd9822b, { fog: false }), 0, 0, 0, sat);
  const ringM = k.mesh(new T.RingGeometry(5.2, 7.4, 48), B(0xfde68a, { side: T.DoubleSide, transparent: true, opacity: .85, fog: false }), 0, 0, 0, sat);
  ringM.rotation.x = PI / 2.3; sat.rotation.z = -.35;
  /* 지구 */
  const earthTex = k.canvasTex(256, 128, function (x, w, h) {
    x.fillStyle = '#2f7de1'; x.fillRect(0, 0, w, h); x.fillStyle = '#4ade80';
    [[40, 40, 26, 18], [90, 70, 20, 30], [160, 45, 34, 20], [200, 85, 24, 16], [120, 25, 14, 10]].forEach(function (c) { x.beginPath(); x.ellipse(c[0], c[1], c[2], c[3], .4, 0, 7); x.fill(); });
    x.fillStyle = 'rgba(255,255,255,.75)'; [[30, 70, 40, 6], [140, 90, 50, 5], [190, 30, 30, 5]].forEach(function (c) { x.beginPath(); x.ellipse(c[0], c[1], c[2], c[3], 0, 0, 7); x.fill(); });
  });
  const earth = k.mesh(new T.SphereGeometry(3.2, 32, 20), new T.MeshBasicMaterial({ map: earthTex, fog: false }), 23, 12, -50);
  const eglow = new T.Sprite(new T.SpriteMaterial({ map: k.dotTex(), color: 0x7cc4ff, transparent: true, opacity: .5, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
  eglow.position.copy(earth.position); eglow.scale.set(11, 11, 1); k.root.add(eglow);
  k.mesh(new T.SphereGeometry(1.1, 16, 12), B(0xff9ad5, { fog: false }), 9, 15, -58);
  k.mesh(new T.SphereGeometry(.7, 12, 10), B(0x9ae6b4, { fog: false }), -9, 16.5, -60);
  k.ups.push(function (t) { earth.rotation.y = t * .1; sat.rotation.y = t * .04; });

  /* 분화구 */
  const crG = new T.TorusGeometry(1, .22, 6, 24); crG.rotateX(PI / 2); crG.scale(1, .5, 1);
  const crater = k.inst(crG, L(0xb5bbc8), 22), crIn = k.inst(new T.CircleGeometry(1, 24), L(0x9fa6b5), 22);
  k.scatter(22, 3, 24).forEach(function (p, i) { const s = .5 + rnd() * 1.4; k.place(crater, i, p[0], .05, p[1], s, s, s * .8); k.place(crIn, i, p[0], .02, p[1], s * .9, s * .72, 1, -PI / 2, 0, 0); });
  const rock = k.inst(new T.DodecahedronGeometry(1, 0), new T.MeshLambertMaterial({ color: 0x9aa1b0, flatShading: true }), 60);
  k.scatter(60, 3, 24).forEach(function (p, i) { const s = .1 + rnd() * .35; k.place(rock, i, p[0], s * .4, p[1], s * 1.3, s * .8, s, rnd(), rnd() * PI, rnd()); });

  /* 뒤쪽: 빛나는 수정, 달 기지 돔, 안테나, 큰 바위 */
  const spots = k.ring(22, 12.5, 20);
  const crys = k.inst(new T.OctahedronGeometry(1, 0), new T.MeshLambertMaterial({ color: 0xffffff, emissive: 0x332266, flatShading: true }), spots.length * 3);
  const crysC = [0xb794ff, 0x6ee7f9, 0xf9a8d4, 0x93c5fd];
  let ci2 = 0;
  spots.forEach(function (p, i) {
    if (i % 3 === 1) return;
    for (let j = 0; j < 3; j++) { const s = .5 + rnd() * .9; k.place(crys, ci2, p[0] + (rnd() - .5) * 1.4, s * 1.2, p[1] + (rnd() - .5) * 1.2, s * .5, s * 1.6, s * .5, (rnd() - .5) * .5, rnd() * PI, (rnd() - .5) * .5); k.color(crys, ci2, crysC[(i + j) % 4]); ci2++; }
  });
  crys.count = ci2;
  const boulder = k.inst(new T.DodecahedronGeometry(1, 1), new T.MeshLambertMaterial({ color: 0x8a90a0, flatShading: true }), 8);
  spots.filter(function (p, i) { return i % 3 === 1; }).forEach(function (p, i) { if (i < 8) { const s = 1 + rnd() * 1.2; k.place(boulder, i, p[0], s * .5, p[1], s * 1.4, s, s, rnd(), rnd() * PI, 0); } });
  /* 달 기지 */
  const base = new T.Group(); base.position.set(-9.5, 0, -10); base.rotation.y = .5; k.root.add(base);
  const domeM = new T.MeshLambertMaterial({ color: 0xf1f5f9 });
  k.mesh(new T.SphereGeometry(1.8, 20, 12, 0, PI * 2, 0, PI / 2), domeM, 0, 0, 0, base);
  k.mesh(new T.SphereGeometry(1.1, 16, 10, 0, PI * 2, 0, PI / 2), domeM, 2.6, 0, .4, base);
  k.mesh(new T.CylinderGeometry(.45, .45, 1.6, 10), domeM, 1.4, .45, .2, base).rotation.z = PI / 2;
  [[-.6, .9, 1.55], [.5, 1.1, 1.45], [2.6, .6, 1.35]].forEach(function (w) { k.mesh(new T.CircleGeometry(.22, 12), B(0x60a5fa), w[0], w[1], w[2], base); });
  const dish = new T.Group(); dish.position.set(-.4, 1.7, -.3); base.add(dish);
  k.mesh(new T.CylinderGeometry(.06, .06, 1, 6), L(0x94a3b8), 0, .5, 0, dish);
  const dsh = k.mesh(new T.SphereGeometry(.7, 16, 8, 0, PI * 2, 0, PI / 3), new T.MeshLambertMaterial({ color: 0xe2e8f0, side: T.DoubleSide }), 0, 1.2, 0, dish); dsh.rotation.x = PI * .8;
  const blink = k.mesh(new T.SphereGeometry(.1, 8, 6), B(0xff4d4d), 0, 1.6, 0, dish);
  /* 발사대 위 작은 로켓 (오른쪽 뒤) */
  const pad = new T.Group(); pad.position.set(10, 0, -9); k.root.add(pad);
  k.mesh(new T.CylinderGeometry(1.4, 1.6, .3, 16), L(0x64748b), 0, .15, 0, pad);
  buildRocket(pad, 1.1).position.set(0, .3, 0);
  k.mesh(new T.BoxGeometry(.25, 4, .25), L(0xef4444), 1.3, 2, 0, pad);
  /* 깃발 */
  k.mesh(new T.CylinderGeometry(.04, .04, 2.2, 6), L(0xcbd5e1), 6.5, 1.1, -11);
  const flag = k.mesh(new T.PlaneGeometry(1.2, .7), B(0xfde047, { side: T.DoubleSide }), 7.1, 1.85, -11);
  k.mesh(new T.CircleGeometry(.2, 5), B(0xef4444, { side: T.DoubleSide }), 7.1, 1.85, -10.99);
  /* 떠다니는 소행성 */
  const AN = 8, ast = k.inst(new T.DodecahedronGeometry(1, 0), new T.MeshLambertMaterial({ color: 0xa8a29e, flatShading: true }), AN), ad = [];
  for (let i = 0; i < AN; i++) ad.push({ x: (rnd() - .5) * 60, y: 10 + rnd() * 3.5, z: -26 - rnd() * 12, s: .25 + rnd() * .45, v: (rnd() - .5) * .8, r: rnd() * 6 });
  k.ups.push(function (t, dt) {
    for (let i = 0; i < AN; i++) { const a = ad[i]; a.x += a.v * dt; if (a.x > 34) a.x = -34; if (a.x < -34) a.x = 34; k.place(ast, i, a.x, a.y + Math.sin(t * .5 + a.r) * .4, a.z, a.s, a.s * .8, a.s, t * .3 + a.r, t * .2, 0); }
    ast.instanceMatrix.needsUpdate = true;
    blink.visible = Math.sin(t * 4) > 0; flag.rotation.y = Math.sin(t * 1.5) * .15;
    dish.rotation.y = t * .4;
  });
  /* 반짝이는 우주 먼지 */
  k.particles({ n: 120, size: .2, color: 0xe9d5ff, dir: 1, v: [.05, .2], y0: .3, y1: 10, sway: .3, add: true, opacity: .8 });

  /* 로켓 모양 (위가 +y) */
  function buildRocket(parent, s) {
    const g = new T.Group(); parent.add(g);
    const pts = []; for (let i = 0; i <= 10; i++) { const y = i / 10; pts.push(new T.Vector2(.55 * Math.sin(Math.min(1, (1 - y) * 1.6) * PI / 2) * (y < .15 ? .8 + y : 1), y * 3)); }
    k.mesh(new T.LatheGeometry(pts, 16), L(0xf8fafc), 0, .6, 0, g);
    k.mesh(new T.ConeGeometry(.42, .7, 16), L(0xef4444), 0, 3.85, 0, g);
    k.mesh(new T.CircleGeometry(.22, 16), B(0x60a5fa), 0, 2.4, .54, g);
    k.mesh(new T.TorusGeometry(.24, .05, 6, 16), L(0x94a3b8), 0, 2.4, .54, g);
    [0, 1, 2].forEach(function (i) { const f = k.mesh(new T.BoxGeometry(.08, .9, .6), L(0xef4444), 0, .9, 0, g); f.rotation.y = i * PI * 2 / 3; f.position.set(Math.sin(i * PI * 2 / 3) * .55, .9, Math.cos(i * PI * 2 / 3) * .55); });
    g.scale.set(s, s, s); return g;
  }
  /* 깜짝 장면: 로켓이 불꽃을 뿜으며 날아가요 */
  const fly = new T.Group(), rk = buildRocket(fly, 1);
  rk.rotation.z = -PI / 2; rk.position.set(1.8, 0, 0);
  rk.traverse(function (m) { if (m.material) m.material.fog = false; });
  const flame = new T.Sprite(new T.SpriteMaterial({ map: k.dotTex(), color: 0xff9a3c, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
  flame.position.set(-.6, 0, 0); flame.scale.set(2.2, 1.2, 1); fly.add(flame);
  const flame2 = new T.Sprite(new T.SpriteMaterial({ map: k.dotTex(), color: 0xfff1a8, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
  flame2.position.set(-.3, 0, 0); flame2.scale.set(1.1, .7, 1); fly.add(flame2);
  fly.scale.set(1.4, 1.4, 1.4);
  k.flyer(fly, { y: 10, z: -28, dur: 12, gap: [24, 38], first: 6, bob: .8, bobF: 1.1, anim: function (t) { flame.scale.set(2 + Math.sin(t * 30) * .4, 1.1, 1); fly.rotation.z = .12 * Math.sin(t); } });
  /* 별똥별: 자주 슝 */
  const shoot = new T.Mesh(new T.PlaneGeometry(5, .12), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
  k.root.add(shoot); let st = -1, sNext = 3, clock = 0, sx = 0, sy = 0;
  k.ups.push(function (t, dt) {
    clock += dt;
    if (st < 0 && clock > sNext) { st = 0; sx = -30 + rnd() * 60; sy = 18 + rnd() * 8; shoot.rotation.z = -.35; }
    if (st >= 0) { st += dt; shoot.position.set(sx + st * 22, sy - st * 8, -50); shoot.material.opacity = Math.max(0, 1 - st / .9); if (st > .9) { st = -1; sNext = clock + 3 + rnd() * 6; } }
  });
  return k.finish();
}
