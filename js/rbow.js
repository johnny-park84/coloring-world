/* TV: 무지개 나라 배경
 * 연보라와 분홍 하늘, 뒤쪽에 크게 걸린 무지개와 양끝의 뭉게구름, 무지개 줄무늬 길,
 * 무지개 길을 도는 꼬마 기차, 알록달록 사탕나무와 반짝이는 보석, 떠다니는 구름, 올라가는 무지개 반짝이,
 * 가끔 무지개 꼬리를 달고 날아가는 웃는 구름. */
function buildRbow(T, sc) {
  const RB = [0xff5a5f, 0xff9f43, 0xffd93d, 0x6bcb77, 0x4dabf7, 0x6c63ff, 0xb37bff];
  const k = themeKit(T, sc, {
    seed: 77, sky: [[0, '#b9a8ff'], [.4, '#e3c8ff'], [.75, '#ffd3ea'], [1, '#fff0d9']],
    fog: [0xf6e3f6, 34, 86], hemi: [0xffffff, 0xc7b3e6, .74], sun: [0xfff4e6, .32],
    confetti: RB.concat([0xffffff])
  });
  const PI = k.PI, rnd = k.rnd, L = k.L, B = k.B;

  /* 바닥: 연한 민트 잔디, 가운데 무지개 줄무늬 둥근 길 */
  k.mesh(new T.CircleGeometry(60, 64), L(0xc9f2d8), 0, 0, 0).rotation.x = -PI / 2;
  RB.forEach(function (c, i) {
    const r0 = 13.2 + i * .42, ring = k.mesh(new T.RingGeometry(r0, r0 + .42, 72), L(c), 0, .02 + i * .001, -2);
    ring.rotation.x = -PI / 2;
  });
  k.hills(0xb5e8c8, [[-34, -46, 17], [0, -54, 22], [34, -46, 16], [-54, -24, 13], [54, -26, 13]]);

  /* 큰 무지개 (뒤쪽 하늘) */
  const bow = new T.Group(); bow.position.set(0, -2, -46); k.root.add(bow);
  const bowM = RB.map(function (c) { return B(c, { fog: false, transparent: true, opacity: .9 }); });
  RB.forEach(function (c, i) { k.mesh(new T.TorusGeometry(30 - i * 1.6, .8, 8, 64, PI), bowM[i], 0, 0, -i * .05, bow); });
  /* 무지개 양끝 뭉게구름 */
  const cloudM = L(0xffffff, { fog: false });
  function cloud(parent, x, y, z, s) {
    const g = new T.Group(); g.position.set(x, y, z); g.scale.set(s, s, s); parent.add(g);
    [[0, 0, 1.6], [-1.6, -.3, 1.15], [1.6, -.3, 1.2], [-.7, .8, 1.1], [.8, .7, 1.05], [-2.8, -.6, .8], [2.8, -.6, .8]].forEach(function (p) { k.mesh(new T.SphereGeometry(p[2], 14, 10), cloudM, p[0], p[1], 0, g); });
    return g;
  }
  cloud(bow, -26, 1.5, 1, 2.1); cloud(bow, 26, 1.5, 1, 2.1);
  /* 떠다니는 구름 */
  const drift = [];
  [[-22, 10, -34, 1.1], [6, 12.5, -40, 1.3], [24, 9, -30, .9], [-8, 13.5, -44, 1]].forEach(function (p) { drift.push({ g: cloud(k.root, p[0], p[1], p[2], p[3]), x: p[0], v: .25 + rnd() * .3 }); });

  /* 사탕나무: 줄무늬 막대 위에 알록달록 동그라미 */
  const trees = [[-9, -6], [9.5, -5.5], [-15, -14], [15.5, -13], [-4.5, -17], [5, -18.5], [-19, -4], [19.5, -3.5], [-10, 4.5], [10.5, 4.5]];
  const stickTex = k.canvasTex(32, 128, function (x, w, h) { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#ff8fc7'; x.fillRect(0, i * h / 8, w, h / 8); } });
  const stick = k.inst(new T.CylinderGeometry(.16, .2, 2.6, 8), new T.MeshLambertMaterial({ map: stickTex }), trees.length);
  const ball = k.inst(new T.SphereGeometry(1, 16, 12), L(0xffffff), trees.length * 3);
  trees.forEach(function (p, i) {
    k.place(stick, i, p[0], 1.3, p[1], 1, 1, 1);
    for (let j = 0; j < 3; j++) { const s = 1.05 - j * .25; k.place(ball, i * 3 + j, p[0], 2.9 + j * .95, p[1], s, s * .9, s); k.color(ball, i * 3 + j, RB[(i + j * 2) % RB.length]); }
  });
  /* 보석: 반짝반짝 돌면서 빛나요 */
  const gemsP = [[-6.5, 4], [7, 3.5], [-17, -9], [17, -8.5], [0, -11], [-11, -1.5], [11.5, -1]];
  const gem = k.inst(new T.OctahedronGeometry(.55, 0), (function () { const m = L(0xffffff); m.emissive.setHex(0x2a1f3d); return m; })(), gemsP.length);
  gemsP.forEach(function (p, i) { k.color(gem, i, RB[i % RB.length]); });
  /* 무지개 꽃 */
  const FN = 46, stem = k.inst(new T.CylinderGeometry(.04, .04, .6, 5), L(0x5cb85c), FN), petal = k.inst(new T.SphereGeometry(.22, 8, 6), L(0xffffff), FN), fc = k.inst(new T.SphereGeometry(.1, 6, 5), L(0xfff3a3), FN);
  k.scatter(FN, 5, 22).forEach(function (p, i) { k.place(stem, i, p[0], .3, p[1], 1, 1, 1); k.place(petal, i, p[0], .65, p[1], 1, .5, 1); k.color(petal, i, RB[i % RB.length]); k.place(fc, i, p[0], .72, p[1], 1, 1, 1); });

  /* 올라가는 무지개 반짝이 */
  const PN = k.LITE ? 50 : 110, ppos = new Float32Array(PN * 3), pcol = new Float32Array(PN * 3), pd = [];
  for (let i = 0; i < PN; i++) { ppos[i * 3] = (rnd() - .5) * 40; ppos[i * 3 + 1] = rnd() * 12; ppos[i * 3 + 2] = (rnd() - .5) * 30 - 4; pd.push({ v: .3 + rnd() * .5, ph: rnd() * 6 }); k.C.setHex(RB[i % RB.length]); pcol[i * 3] = k.C.r; pcol[i * 3 + 1] = k.C.g; pcol[i * 3 + 2] = k.C.b; }
  const pgeo = new T.BufferGeometry(); pgeo.setAttribute('position', new T.BufferAttribute(ppos, 3)); pgeo.setAttribute('color', new T.BufferAttribute(pcol, 3));
  const ppts = new T.Points(pgeo, new T.PointsMaterial({ size: .32, map: k.dotTex(), vertexColors: true, transparent: true, depthWrite: false, opacity: .9 }));
  ppts.frustumCulled = false; k.root.add(ppts);

  k.ups.push(function (t, dt) {
    /* 무지개가 천천히 반짝여요 */
    for (let i = 0; i < bowM.length; i++) bowM[i].opacity = .78 + .17 * Math.sin(t * 1.3 - i * .6);
    for (let i = 0; i < drift.length; i++) { const d = drift[i]; d.x += d.v * dt; if (d.x > 40) d.x = -40; d.g.position.x = d.x; }
    for (let i = 0; i < gemsP.length; i++) { const p = gemsP[i]; k.place(gem, i, p[0], .9 + Math.sin(t * 1.6 + i) * .18, p[1], 1, 1.4, 1, 0, t * .9 + i, 0); k.color(gem, i, RB[(i + Math.floor(t * 1.5)) % RB.length]); }
    gem.instanceMatrix.needsUpdate = true; gem.instanceColor.needsUpdate = true;
    for (let i = 0; i < PN; i++) { const j = i * 3; ppos[j + 1] += pd[i].v * dt; ppos[j] += Math.sin(t * .8 + pd[i].ph) * dt * .4; if (ppos[j + 1] > 13) { ppos[j + 1] = 0; ppos[j] = (rnd() - .5) * 40; } }
    pgeo.attributes.position.needsUpdate = true;
  });


  /* 무지개 길을 도는 꼬마 기차: 기관차 하나와 알록달록 객차 셋 */
  const TR = 14.6, TCZ = -2, cars = [];
  const wheelG = new T.CylinderGeometry(.32, .32, .16, 14), wheelM = L(0x5b4b8a), hubM = L(0xffd93d);
  function wheels(g, xs) { xs.forEach(function (x) { [-.55, .55].forEach(function (z) { const w = k.mesh(wheelG, wheelM, x, .32, z, g); w.rotation.x = PI / 2; const h = k.mesh(new T.CylinderGeometry(.12, .12, .18, 8), hubM, x, .32, z * 1.02, g); h.rotation.x = PI / 2; }); }); }
  const eng = new T.Group(); k.root.add(eng); cars.push(eng);
  k.mesh(new T.BoxGeometry(1.9, .5, 1.05), L(0xff7eb6), 0, .62, 0, eng);
  const boiler = k.mesh(new T.CylinderGeometry(.45, .45, 1.3, 16), L(0xff9fd0), .3, 1.15, 0, eng); boiler.rotation.z = PI / 2;
  k.mesh(new T.SphereGeometry(.45, 16, 10), L(0xffd93d), .95, 1.15, 0, eng).scale.set(.35, 1, 1);
  k.mesh(new T.CylinderGeometry(.16, .22, .55, 10), L(0x6c63ff), .7, 1.75, 0, eng);
  k.mesh(new T.CylinderGeometry(.3, .18, .2, 10), L(0x6c63ff), .7, 2.08, 0, eng);
  k.mesh(new T.BoxGeometry(.85, 1.05, 1.05), L(0x4dabf7), -.55, 1.35, 0, eng);
  k.mesh(new T.BoxGeometry(1.05, .14, 1.25), L(0xffffff), -.55, 1.94, 0, eng);
  [-.53, .53].forEach(function (z) { k.mesh(new T.BoxGeometry(.45, .4, .02), L(0xfff6c4), -.55, 1.45, z, eng); });
  const hrtS = new T.Shape(); hrtS.moveTo(0, -.18); hrtS.bezierCurveTo(-.3, .02, -.15, .25, 0, .1); hrtS.bezierCurveTo(.15, .25, .3, .02, 0, -.18);
  [-.46, .46].forEach(function (z) { const h = k.mesh(new T.ShapeGeometry(hrtS), B(0xffffff, { side: T.DoubleSide }), .35, 1.15, z, eng); if (z < 0) h.rotation.y = PI; });
  wheels(eng, [-.55, .55]);
  [0xffd93d, 0x6bcb77, 0xb37bff].forEach(function (c, i) {
    const g = new T.Group(); k.root.add(g); cars.push(g);
    k.mesh(new T.BoxGeometry(1.6, .9, 1.05), L(c), 0, .85, 0, g);
    k.mesh(new T.BoxGeometry(1.7, .12, 1.15), L(0xffffff), 0, 1.36, 0, g);
    [-.53, .53].forEach(function (z) { [-.4, .4].forEach(function (x) { k.mesh(new T.BoxGeometry(.4, .34, .02), L(0xffffff), x, .95, z, g); }); });
    k.mesh(new T.SphereGeometry(.3, 10, 8), L(RB[(i * 2 + 1) % RB.length]), 0, 1.6, 0, g);
    wheels(g, [-.45, .45]);
  });
  /* 굴뚝 연기: 작은 구름 방울이 올라가며 커지고 사라져요 */
  const SN = 8, smoke = [], smokeM = [];
  for (let i = 0; i < SN; i++) { const m = new T.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0 }); smokeM.push(m); smoke.push({ m: k.mesh(new T.SphereGeometry(.22, 10, 8), m, 0, -9, 0), age: i / SN * 1.6 }); }
  const tv3 = new T.Vector3();
  k.ups.push(function (t, dt) {
    const a0 = t * .16;
    for (let i = 0; i < cars.length; i++) {
      const a = a0 - i * (i ? 1.95 : 2.05) / TR - (i ? .02 : 0), g = cars[i];
      g.position.set(Math.cos(a) * TR, Math.abs(Math.sin(t * 9 + i)) * .03, TCZ + Math.sin(a) * TR); g.rotation.y = -a - PI / 2;
    }
    tv3.set(.7, 2.2, 0); eng.localToWorld(tv3);
    for (let i = 0; i < SN; i++) {
      const q = smoke[i]; q.age += dt;
      if (q.age > 1.6) { q.age = 0; q.x = tv3.x; q.y = tv3.y; q.z = tv3.z; }
      if (q.x === undefined) continue;
      const f = q.age / 1.6, sc2 = .6 + f * 1.6; q.m.position.set(q.x, q.y + f * 1.6, q.z); q.m.scale.set(sc2, sc2, sc2); smokeM[i].opacity = .85 * (1 - f);
    }
  });

  /* 깜짝 장면: 무지개 꼬리를 단 웃는 구름 (+x 쪽을 봐요) */
  const fly = new T.Group();
  const fc2 = cloud(fly, 0, 0, 0, .9);
  const face = new T.Group(); face.position.set(.4, -.1, 1.45); fc2.add(face);
  k.mesh(new T.SphereGeometry(.14, 8, 6), B(0x3b2d5c, { fog: false }), -.45, .25, 0, face); k.mesh(new T.SphereGeometry(.14, 8, 6), B(0x3b2d5c, { fog: false }), .45, .25, 0, face);
  k.mesh(new T.TorusGeometry(.32, .07, 6, 16, PI), B(0x3b2d5c, { fog: false }), 0, -.05, 0, face).rotation.z = PI;
  k.mesh(new T.SphereGeometry(.18, 8, 6), B(0xffa3c8, { fog: false }), -.85, -.1, -.05, face); k.mesh(new T.SphereGeometry(.18, 8, 6), B(0xffa3c8, { fog: false }), .85, -.1, -.05, face);
  const tail = [];
  RB.forEach(function (c, i) { const m = k.mesh(new T.BoxGeometry(9, .32, .1), B(c, { fog: false, side: T.DoubleSide }), -6.2, .95 - i * .32, 0, fly); tail.push(m); });
  k.flyer(fly, { y: 9, z: -28, dur: 22, gap: [22, 36], first: 8, bob: .7, bobF: 1.1, anim: function (t) { for (let i = 0; i < tail.length; i++) tail[i].position.y = .95 - i * .32 + Math.sin(t * 3 + i * .3) * .12; } });
  return k.finish();
}
