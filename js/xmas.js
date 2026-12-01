/* TV: 크리스마스 마을 배경
 * 눈 덮인 땅, 장식 달린 전나무, 가운데 큰 트리와 선물 상자, 눈사람, 지팡이 사탕 기둥과 꼬마전구,
 * 펑펑 내리는 눈, 가끔 하늘을 가로질러 가는 산타 썰매와 루돌프.
 * TV가 힘들지 않도록 같은 모양은 InstancedMesh 하나로 묶어서 그려요. (옛 문법으로 작성) */
function buildXmas(T, sc) {
  const root = new T.Group(); sc.add(root);
  let seed = 7;
  const rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const L = function (c, o) { const m = new T.MeshLambertMaterial({ color: c }); if (o) for (var k in o) m[k] = o[k]; return m; };
  const B = function (c, o) { const m = new T.MeshBasicMaterial({ color: c }); if (o) for (var k in o) m[k] = o[k]; return m; };
  const M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), S = new T.Vector3(), E = new T.Euler(), C = new T.Color();
  const PI = Math.PI;
  const LITE = (/Web0S|WebOS|SmartTV|NetCast/i.test(navigator.userAgent) && !/[?&]q=high/.test(location.search)) || /[?&]q=lite/.test(location.search);
  function place(mesh, i, x, y, z, sx, sy, sz, rx, ry, rz) {
    P.set(x, y, z); S.set(sx, sy, sz); E.set(rx || 0, ry || 0, rz || 0); Q.setFromEuler(E);
    M.compose(P, Q, S); mesh.setMatrixAt(i, M);
  }
  function dotTex() {
    const d = document.createElement('canvas'); d.width = d.height = 64;
    const x = d.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.4, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(d);
  }
  function starShape(r1, r2) {
    const s = new T.Shape();
    for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? r2 : r1; if (i) s.lineTo(Math.cos(a) * r, -Math.sin(a) * r); else s.moveTo(Math.cos(a) * r, -Math.sin(a) * r); }
    return s;
  }
  function stripeTex(a, b, n) {
    const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d');
    x.fillStyle = a; x.fillRect(0, 0, 64, 256); x.fillStyle = b;
    for (let i = -2; i < n + 2; i++) { x.beginPath(); const y = i * 256 / n; x.moveTo(0, y); x.lineTo(64, y - 40); x.lineTo(64, y - 40 + 256 / n / 2); x.lineTo(0, y + 256 / n / 2); x.closePath(); x.fill(); }
    return new T.CanvasTexture(c);
  }

  /* 하늘: 눈 오는 저녁 */
  const g = document.createElement('canvas'); g.width = 2; g.height = 256;
  const gx = g.getContext('2d'), gr = gx.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#16235a'); gr.addColorStop(.38, '#33489a'); gr.addColorStop(.7, '#7f96d4'); gr.addColorStop(1, '#d9e3f7');
  gx.fillStyle = gr; gx.fillRect(0, 0, 2, 256);
  sc.background = new T.CanvasTexture(g);
  sc.fog = new T.Fog(0xc3d0ee, 32, 80);
  root.add(new T.HemisphereLight(0xf2f6ff, 0x9fb2d8, .85));
  const moonL = new T.DirectionalLight(0xe6edff, .45); moonL.position.set(6, 10, 8); root.add(moonL);
  const moon = new T.Mesh(new T.SphereGeometry(2.4, 24, 16), B(0xfff4cf, { fog: false })); moon.position.set(24, 15, -52); root.add(moon);
  const glowM = new T.SpriteMaterial({ map: dotTex(), color: 0xfff0b8, transparent: true, opacity: .55, depthWrite: false, fog: false });
  const glow = new T.Sprite(glowM); glow.scale.set(13, 13, 1); glow.position.copy(moon.position); root.add(glow);

  /* 별 */
  const SN = LITE ? 120 : 220, sPos = new Float32Array(SN * 3), sCol = new Float32Array(SN * 3), sPh = [];
  for (let i = 0; i < SN; i++) {
    sPos[i * 3] = (rnd() - .5) * 140; sPos[i * 3 + 1] = 12 + rnd() * 30; sPos[i * 3 + 2] = -58 - rnd() * 8; sPh.push(rnd() * 6);
    sCol[i * 3] = sCol[i * 3 + 1] = sCol[i * 3 + 2] = 1;
  }
  const starG = new T.BufferGeometry();
  starG.setAttribute('position', new T.BufferAttribute(sPos, 3)); starG.setAttribute('color', new T.BufferAttribute(sCol, 3));
  const starsP = new T.Points(starG, new T.PointsMaterial({ size: .7, map: dotTex(), vertexColors: true, transparent: true, depthWrite: false, fog: false }));
  root.add(starsP);

  /* 눈 덮인 땅과 언덕 */
  const ground = new T.Mesh(new T.CircleGeometry(60, 64), L(0xf4f8ff)); ground.rotation.x = -PI / 2; root.add(ground);
  [[-32, -42, 17], [0, -50, 23], [31, -40, 16], [-52, -20, 14], [52, -22, 14]].forEach(function (h) {
    const m = new T.Mesh(new T.SphereGeometry(h[2], 32, 16), L(0xe8effc)); m.position.set(h[0], -h[2] * .55, h[1]); root.add(m);
  });
  /* 반짝이는 눈 알갱이 */
  const glints = new T.InstancedMesh(new T.CircleGeometry(.05, 5), B(0xffffff), 300);
  for (let i = 0; i < 300; i++) { const a = rnd() * PI * 2, d = rnd() * 22; place(glints, i, Math.cos(a) * d, .02, Math.sin(a) * d * .85 - 1, 1, 1, 1, -PI / 2, 0, 0); }
  root.add(glints);

  /* 바닥 꾸미기: 눈 둔덕, 포인세티아 꽃밭, 작은 덤불, 꼬마 지팡이 사탕, 얼음 연못과 썰매, 가로등 */
  function merge(list) {
    let n = 0; const parts = list.map(function (q) { const x = q.index ? q.toNonIndexed() : q; n += x.attributes.position.count; return x; });
    const arr = new Float32Array(n * 3); let o = 0;
    parts.forEach(function (x) { arr.set(x.attributes.position.array, o); o += x.attributes.position.array.length; });
    const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(arr, 3)); out.computeVertexNormals(); return out;
  }
  const BN = 260, bump = new T.InstancedMesh(new T.SphereGeometry(1, 10, 6, 0, PI * 2, 0, PI / 2), L(0xffffff), BN);
  for (let i = 0; i < BN; i++) {
    const a = rnd() * PI * 2, d = 2 + rnd() * 22, s = .12 + rnd() * .32;
    place(bump, i, Math.cos(a) * d, 0, Math.sin(a) * d * .85 - 1, s * (1.4 + rnd()), s * .35, s, 0, rnd() * PI, 0);
    bump.setColorAt(i, C.setHex(rnd() < .5 ? 0xffffff : 0xe7eefc));
  }
  root.add(bump);
  /* 포인세티아: 빨강, 하양, 분홍 */
  const pl = [];
  for (let k = 0; k < 6; k++) { const c = new T.CircleGeometry(.1, 8); c.scale(1.9, .62, 1); c.translate(.17, 0, 0); c.rotateZ(k * PI / 3); pl.push(c); }
  for (let k = 0; k < 6; k++) { const c = new T.CircleGeometry(.07, 8); c.scale(1.6, .6, 1); c.translate(.11, 0, .003); c.rotateZ(k * PI / 3 + PI / 6); pl.push(c); }
  const psG = merge(pl), pcG = new T.CircleGeometry(.045, 8); pcG.translate(0, 0, .006);
  const leafG = new T.CircleGeometry(.1, 8); leafG.scale(2.2, .8, 1); leafG.translate(.2, 0, -.004);
  const pspots = [];
  for (let i = 0; i < 12; i++) {
    const a = rnd() * PI * 2, d = 4 + rnd() * 16, cx = Math.cos(a) * d, cz = Math.sin(a) * d * .8 - 1, n = 10 + Math.floor(rnd() * 12), r = .7 + rnd();
    const col = Math.floor(rnd() * 3);
    for (let k = 0; k < n; k++) { const aa = rnd() * PI * 2, rr = Math.sqrt(rnd()) * r; pspots.push([cx + Math.cos(aa) * rr, cz + Math.sin(aa) * rr, rnd() < .8 ? col : Math.floor(rnd() * 3)]); }
  }
  for (let i = 0; i < 70; i++) { const a = rnd() * PI * 2, d = 3 + rnd() * 20; pspots.push([Math.cos(a) * d, Math.sin(a) * d * .85 - 1, rnd() < .7 ? 0 : Math.floor(rnd() * 3)]); }
  const PSN = pspots.length, psCols = [0xe11d2a, 0xfafafa, 0xff7aa8];
  const pHead = new T.InstancedMesh(psG, B(0xffffff, { side: T.DoubleSide }), PSN);
  const pMid = new T.InstancedMesh(pcG, B(0xffd54a, { side: T.DoubleSide }), PSN);
  const pLeaf = new T.InstancedMesh(leafG, B(0x1f7a3f, { side: T.DoubleSide }), PSN * 2);
  pspots.forEach(function (f, i) {
    const s = .9 + rnd() * .7, h = .12 * s, tilt = -PI / 2 + .45 + (rnd() - .5) * .3, spin = rnd() * PI;
    place(pHead, i, f[0], h, f[1], s, s, s, tilt, 0, spin); pHead.setColorAt(i, C.setHex(psCols[f[2]]));
    place(pMid, i, f[0], h + .004, f[1], s, s, s, tilt, 0, spin);
    place(pLeaf, i * 2, f[0], h - .02, f[1], s, s, s, tilt, 0, spin + .5);
    place(pLeaf, i * 2 + 1, f[0], h - .02, f[1], s, s, s, tilt, 0, spin + PI + .3);
  });
  root.add(pLeaf); root.add(pHead); root.add(pMid);
  /* 눈 쌓인 작은 덤불 + 빨간 열매 */
  const SHN = 26, shrub = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshLambertMaterial({ color: 0x2e7d4f, flatShading: true }), SHN);
  const shSnow = new T.InstancedMesh(new T.SphereGeometry(1, 10, 6, 0, PI * 2, 0, PI / 2), L(0xffffff), SHN);
  const berry = new T.InstancedMesh(new T.SphereGeometry(.07, 6, 5), B(0xe0102a), SHN * 4);
  for (let i = 0; i < SHN; i++) {
    const a = rnd() * PI * 2, d = 6 + rnd() * 16, x = Math.cos(a) * d, z = Math.sin(a) * d * .8 - 1, s = .35 + rnd() * .3;
    place(shrub, i, x, s * .55, z, s * 1.2, s * .8, s, 0, rnd() * PI, 0);
    place(shSnow, i, x, s * .95, z, s * .95, s * .4, s * .8, 0, rnd() * PI, 0);
    for (let k = 0; k < 4; k++) { const aa = rnd() * PI * 2; place(berry, i * 4 + k, x + Math.cos(aa) * s * 1.05, s * (.4 + rnd() * .4), z + Math.sin(aa) * s * .9, 1, 1, 1); }
  }
  root.add(shrub); root.add(shSnow); root.add(berry);
  /* 꼬마 지팡이 사탕 */
  const minis = [];
  for (let i = 0; i < 12; i++) { const a = rnd() * PI * 2, d = 5 + rnd() * 15; minis.push([Math.cos(a) * d, Math.sin(a) * d * .8 - 1, .2 + rnd() * .1, rnd() * PI]); }
  /* 얼음 연못과 빨간 썰매 */
  const pond = new T.Mesh(new T.CircleGeometry(2.6, 40), new T.MeshLambertMaterial({ color: 0xa9d8f5, emissive: 0x1d4f73, emissiveIntensity: .25 }));
  pond.rotation.x = -PI / 2; pond.scale.set(1.35, 1, 1); pond.position.set(8.2, .015, 7.6); root.add(pond);
  const shine = new T.Mesh(new T.CircleGeometry(.5, 16), B(0xffffff, { transparent: true, opacity: .55 }));
  shine.rotation.x = -PI / 2; shine.scale.set(2.2, .35, 1); shine.position.set(7.4, .02, 6.9); root.add(shine);
  const rim = new T.InstancedMesh(new T.SphereGeometry(1, 10, 6, 0, PI * 2, 0, PI / 2), L(0xffffff), 18);
  for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; place(rim, i, 8.2 + Math.cos(a) * 2.6 * 1.35, 0, 7.6 + Math.sin(a) * 2.6, .45 + rnd() * .2, .2, .35, 0, -a, 0); }
  root.add(rim);
  const sled = new T.Group(); sled.position.set(-8.4, 0, 7.4); sled.rotation.y = .5; sled.scale.set(1.3, 1.3, 1.3); root.add(sled);
  [[0, .32, 0, 1.4, .1, .7, 0xd32f2f], [-.6, .5, 0, .12, .35, .7, 0xd32f2f], [0, .12, .3, 1.5, .06, .06, 0xffc107], [0, .12, -.3, 1.5, .06, .06, 0xffc107],
    [-.4, .2, .3, .06, .2, .06, 0xffc107], [.4, .2, .3, .06, .2, .06, 0xffc107], [-.4, .2, -.3, .06, .2, .06, 0xffc107], [.4, .2, -.3, .06, .2, .06, 0xffc107]].forEach(function (q) {
    const m = new T.Mesh(new T.BoxGeometry(q[3], q[4], q[5]), L(q[6])); m.position.set(q[0], q[1], q[2]); sled.add(m);
  });
  const sc1 = new T.Mesh(new T.TorusGeometry(.16, .035, 6, 10, PI), L(0xffc107)); sc1.position.set(.75, .28, .3); sc1.rotation.z = -PI / 2; sled.add(sc1);
  const sc2 = sc1.clone(); sc2.position.z = -.3; sled.add(sc2);
  const gbox = new T.Mesh(new T.BoxGeometry(.45, .4, .45), L(0x43a047)); gbox.position.set(.15, .57, 0); gbox.rotation.y = .4; sled.add(gbox);
  /* 앞쪽 양옆 가로등 */
  const lamps = [[-11.2, 3.2], [11.6, 2.4]], lampGlow = [];
  lamps.forEach(function (p) {
    const post = new T.Mesh(new T.CylinderGeometry(.09, .13, 3.4, 8), L(0x263238)); post.position.set(p[0], 1.7, p[1]); root.add(post);
    const head2 = new T.Mesh(new T.BoxGeometry(.5, .6, .5), B(0xfff1b8)); head2.position.set(p[0], 3.6, p[1]); root.add(head2);
    const roof = new T.Mesh(new T.ConeGeometry(.45, .35, 4), L(0x263238)); roof.position.set(p[0], 4.07, p[1]); roof.rotation.y = PI / 4; root.add(roof);
    const capS = new T.Mesh(new T.ConeGeometry(.42, .18, 4), L(0xffffff)); capS.position.set(p[0], 4.2, p[1]); capS.rotation.y = PI / 4; root.add(capS);
    const wr = new T.Mesh(new T.TorusGeometry(.28, .09, 6, 14), L(0x1f7a3f)); wr.position.set(p[0], 2.5, p[1] + .14); root.add(wr);
    const bw = new T.Mesh(new T.SphereGeometry(.09, 6, 5), B(0xe53935)); bw.position.set(p[0], 2.23, p[1] + .2); root.add(bw);
    const gl = new T.Sprite(new T.SpriteMaterial({ map: dotTex(), color: 0xffd98a, transparent: true, opacity: .7, depthWrite: false, blending: T.AdditiveBlending }));
    gl.position.set(p[0], 3.6, p[1]); gl.scale.set(2.6, 2.6, 1); root.add(gl); lampGlow.push(gl);
    const pool = new T.Mesh(new T.CircleGeometry(1.8, 24), B(0xfff3c4, { transparent: true, opacity: .45, depthWrite: false }));
    pool.rotation.x = -PI / 2; pool.position.set(p[0], .02, p[1]); root.add(pool);
  });

  /* 전나무: 원뿔 세 층 + 눈 모자 + 장식 공 + 꼭대기 별 */
  const coneG = new T.ConeGeometry(1, 1, 9); coneG.translate(0, .5, 0);
  const trees = [];
  for (let i = 0; i < 18; i++) {
    const a = PI * .82 + (i / 17) * PI * 1.36 + (rnd() - .5) * .1, d = 13 + rnd() * 7;
    trees.push([Math.cos(a) * d, Math.sin(a) * d - 2, .85 + rnd() * .55]);
  }
  trees.push([0, -15.5, 2.05]); /* 가운데 큰 트리 */
  const layers = [[0.55, 1.55, 1.9], [1.65, 1.15, 1.7], [2.65, .78, 1.5]]; /* 높이, 반지름, 층 높이 */
  const LN = trees.length * 3;
  const cone = new T.InstancedMesh(coneG, L(0xffffff), LN), cap = new T.InstancedMesh(coneG, L(0xffffff), LN);
  const trunk = new T.InstancedMesh(new T.CylinderGeometry(.22, .3, 1, 7), L(0x6d4530), trees.length);
  const greens = [0x1d6b3c, 0x23804a, 0x2c8f55];
  const balls = [], tops = [];
  trees.forEach(function (t, i) {
    const s = t[2];
    place(trunk, i, t[0], .45 * s, t[1], s, s * .9, s);
    layers.forEach(function (l, k) {
      const n = i * 3 + k;
      place(cone, n, t[0], l[0] * s, t[1], l[1] * s, l[2] * s, l[1] * s, 0, rnd() * PI, 0);
      cone.setColorAt(n, C.setHex(greens[(i + k) % 3]));
      place(cap, n, t[0], (l[0] + l[2] * .62) * s, t[1], l[1] * .4 * s, l[2] * .4 * s, l[1] * .4 * s, 0, rnd() * PI, 0);
      cap.setColorAt(n, C.setHex(0xffffff));
      const nb = i === trees.length - 1 ? 11 : 5;
      for (let b = 0; b < nb; b++) {
        const ang = (b / nb) * PI * 2 + rnd() * .5, h = .12 + rnd() * .38, r = l[1] * (1 - h) * .98;
        balls.push([t[0] + Math.cos(ang) * r * s, (l[0] + l[2] * h) * s, t[1] + Math.sin(ang) * r * s, s]);
      }
    });
    tops.push([t[0], (2.65 + 1.5) * s + .1, t[1], s]);
  });
  root.add(trunk); root.add(cone); root.add(cap);
  const ballCols = [0xe53935, 0xffc107, 0x42a5f5, 0xf5f5f5, 0xec4899, 0xa855f7];
  const ball = new T.InstancedMesh(new T.SphereGeometry(.13, 8, 6), new T.MeshLambertMaterial({ color: 0xffffff, emissive: 0x222222 }), balls.length);
  balls.forEach(function (b, i) { place(ball, i, b[0], b[1], b[2], b[3], b[3], b[3]); ball.setColorAt(i, C.setHex(ballCols[i % ballCols.length])); });
  root.add(ball);
  const topStar = new T.InstancedMesh(new T.ShapeGeometry(starShape(.32, .14)), B(0xffd54a, { side: T.DoubleSide }), tops.length);
  tops.forEach(function (p, i) { place(topStar, i, p[0], p[1], p[2], p[3], p[3], p[3]); });
  root.add(topStar);
  /* 큰 트리 꼭대기 별 빛 */
  const big = trees[trees.length - 1];
  const bigGlow = new T.Sprite(new T.SpriteMaterial({ map: dotTex(), color: 0xffe082, transparent: true, opacity: .8, depthWrite: false, blending: T.AdditiveBlending }));
  bigGlow.position.set(big[0], tops[tops.length - 1][1], big[1] + .1); bigGlow.scale.set(2.6, 2.6, 1); root.add(bigGlow);
  /* 큰 트리를 감는 꼬마전구 */
  const spiral = [];
  for (let i = 0; i < 70; i++) {
    const f = i / 70, h = (.6 + f * 3.5) * big[2], turns = f * PI * 2 * 4.2;
    const r = Math.max(.15, (1.5 - f * 1.35)) * big[2] * 1.02;
    spiral.push([big[0] + Math.cos(turns) * r, h, big[1] + Math.sin(turns) * r]);
  }
  const lightCols = [0xff5252, 0xffd54a, 0x69f0ae, 0x40c4ff, 0xffffff, 0xff80ab];
  const sbulb = new T.InstancedMesh(new T.SphereGeometry(.1, 6, 5), B(0xffffff, { fog: false }), spiral.length);
  spiral.forEach(function (p, i) { place(sbulb, i, p[0], p[1], p[2], 1, 1, 1); sbulb.setColorAt(i, C.setHex(lightCols[i % 6])); });
  root.add(sbulb);

  /* 트리 아래 선물 상자 */
  const gifts = [];
  for (let i = 0; i < 9; i++) {
    const a = PI * .25 + (i / 8) * PI * .5 + (rnd() - .5) * .2, d = 3.6 + rnd() * .9, s = .55 + rnd() * .45;
    gifts.push([big[0] + Math.cos(a) * d, big[1] + Math.sin(a) * d * .7, s, rnd() * PI]);
  }
  [[-9.5, -6.5, .7, .4], [9.8, -5.5, .8, 1], [-6, -10.5, .6, 2]].forEach(function (g2) { gifts.push(g2); });
  const giftCols = [0xe53935, 0x43a047, 0x1e88e5, 0x8e24aa, 0xffb300, 0xff7043];
  const box = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), L(0xffffff), gifts.length);
  const rib = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), L(0xfff3c4), gifts.length * 2);
  gifts.forEach(function (g2, i) {
    const s = g2[2];
    place(box, i, g2[0], s / 2, g2[1], s, s, s, 0, g2[3], 0); box.setColorAt(i, C.setHex(giftCols[i % 6]));
    place(rib, i * 2, g2[0], s / 2 + .005, g2[1], s * 1.02, s * 1.02, s * .18, 0, g2[3], 0);
    place(rib, i * 2 + 1, g2[0], s / 2 + .005, g2[1], s * .18, s * 1.02, s * 1.02, 0, g2[3], 0);
  });
  root.add(box); root.add(rib);

  /* 눈사람 */
  const snowmen = [[-11.6, -4.5, 1.1, .5], [11.8, -3.4, 1, -.5], [-5.5, -12.5, .85, .2]];
  const sb = new T.InstancedMesh(new T.SphereGeometry(1, 16, 12), L(0xffffff), snowmen.length * 3);
  const coal = new T.InstancedMesh(new T.SphereGeometry(.06, 6, 5), B(0x222831), snowmen.length * 5);
  const noseG = new T.ConeGeometry(.08, .45, 6); noseG.rotateX(PI / 2); noseG.translate(0, 0, .22);
  const nose = new T.InstancedMesh(noseG, L(0xff8a1e), snowmen.length);
  const hat = new T.InstancedMesh(new T.CylinderGeometry(.3, .3, .5, 12), L(0x263238), snowmen.length);
  const brim = new T.InstancedMesh(new T.CylinderGeometry(.48, .48, .06, 14), L(0x263238), snowmen.length);
  const scarf = new T.InstancedMesh(new T.TorusGeometry(.45, .1, 6, 14), L(0xd32f2f), snowmen.length);
  snowmen.forEach(function (m, i) {
    const x = m[0], z = m[1], s = m[2], ry = m[3], fx = Math.sin(ry), fz = Math.cos(ry);
    place(sb, i * 3, x, .85 * s, z, .9 * s, .85 * s, .9 * s);
    place(sb, i * 3 + 1, x, 2.05 * s, z, .65 * s, .62 * s, .65 * s);
    place(sb, i * 3 + 2, x, 2.95 * s, z, .45 * s, .45 * s, .45 * s);
    place(scarf, i, x, 2.55 * s, z, s, s, s, PI / 2, 0, 0);
    place(nose, i, x + fx * .42 * s, 2.95 * s, z + fz * .42 * s, s, s, s, 0, ry, 0);
    place(hat, i, x, 3.55 * s, z, s, s, s); place(brim, i, x, 3.32 * s, z, s, s, s);
    [[-.15, 3.1], [.15, 3.1], [0, 2.3], [0, 2.05], [0, 1.8]].forEach(function (e, k) {
      const rr = k < 2 ? .4 : .62, sx = Math.cos(ry), sz = -Math.sin(ry);
      place(coal, i * 5 + k, x + fx * rr * s + sx * e[0] * s, e[1] * s, z + fz * rr * s + sz * e[0] * s, s, s, s);
    });
  });
  root.add(sb); root.add(coal); root.add(nose); root.add(hat); root.add(brim); root.add(scarf);

  /* 지팡이 사탕 기둥 + 꼬마전구 줄 (뒤쪽 반원) */
  const caneTex = stripeTex('#ffffff', '#e53935', 6);
  const caneM = new T.MeshLambertMaterial({ map: caneTex });
  const poleN = 9, poles = [];
  for (let i = 0; i < poleN; i++) { const a = PI * .9 + i / (poleN - 1) * PI * 1.2; poles.push([Math.cos(a) * 11, Math.sin(a) * 11 - 1]); }
  const pole = new T.InstancedMesh(new T.CylinderGeometry(.11, .11, 4, 8), caneM, poleN);
  const hookG = new T.TorusGeometry(.32, .11, 6, 12, PI); hookG.translate(-.32, 0, 0); hookG.rotateY(PI);
  const hook = new T.InstancedMesh(hookG, caneM, poleN);
  poles.forEach(function (p, i) { place(pole, i, p[0], 2, p[1], 1, 1, 1); place(hook, i, p[0], 4, p[1], 1, 1, 1, 0, rnd() * PI, 0); });
  root.add(pole); root.add(hook);
  const mpole = new T.InstancedMesh(new T.CylinderGeometry(.11, .11, 4, 8), caneM, minis.length), mhook = new T.InstancedMesh(hookG, caneM, minis.length);
  minis.forEach(function (m, i) { place(mpole, i, m[0], 2 * m[2], m[1], m[2], m[2], m[2]); place(mhook, i, m[0], 4 * m[2], m[1], m[2], m[2], m[2], 0, m[3], 0); });
  root.add(mpole); root.add(mhook);
  const bulbs = [];
  for (let i = 0; i < poleN - 1; i++) {
    const a = poles[i], b = poles[i + 1];
    for (let k = 1; k < 9; k++) { const s = k / 9; bulbs.push([a[0] + (b[0] - a[0]) * s, 3.8 - 4 * s * (1 - s) * .9, a[1] + (b[1] - a[1]) * s]); }
  }
  const bulbCols = [0xff5252, 0x69f0ae, 0xffd54a, 0x40c4ff, 0xffffff];
  const bulb = new T.InstancedMesh(new T.SphereGeometry(.14, 8, 6), B(0xffffff, { fog: false }), bulbs.length);
  bulbs.forEach(function (b2, i) { place(bulb, i, b2[0], b2[1], b2[2], 1, 1, 1); bulb.setColorAt(i, C.setHex(bulbCols[i % 5])); });
  root.add(bulb);

  /* 메리 크리스마스 현수막 (왼쪽 뒤, 지팡이 사탕 두 개 사이) */
  const bc = document.createElement('canvas'); bc.width = 1024; bc.height = 200;
  const bt = new T.CanvasTexture(bc);
  function drawBanner() {
    const x = bc.getContext('2d'); x.clearRect(0, 0, 1024, 200);
    x.fillStyle = '#c62828'; x.beginPath();
    x.moveTo(40, 20); x.lineTo(984, 20); x.lineTo(1004, 100); x.lineTo(984, 180); x.lineTo(40, 180); x.lineTo(20, 100); x.closePath(); x.fill();
    x.strokeStyle = '#ffd54a'; x.lineWidth = 6; x.setLineDash([18, 12]); x.strokeRect(56, 36, 912, 128);
    x.fillStyle = '#fff'; x.font = '88px Jua, "Apple SD Gothic Neo", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('메리 크리스마스!', 512, 104); bt.needsUpdate = true;
  }
  drawBanner();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawBanner);
  const banner = new T.Mesh(new T.PlaneGeometry(6.4, 1.25), new T.MeshBasicMaterial({ map: bt, transparent: true, side: T.DoubleSide }));
  banner.position.set(-8.6, 5.1, -11.6); banner.rotation.y = .45; root.add(banner);
  const bpole = new T.InstancedMesh(new T.CylinderGeometry(.1, .1, 5.6, 8), caneM, 2), bhook = new T.InstancedMesh(hookG, caneM, 2);
  [-1, 1].forEach(function (k, i) {
    const x = -8.6 + Math.cos(.45) * 3.3 * k, z = -11.6 - Math.sin(.45) * 3.3 * k;
    place(bpole, i, x, 2.8, z, 1, 1, 1); place(bhook, i, x, 5.6, z, 1, 1, 1, 0, .45 + (k > 0 ? PI : 0), 0);
  });
  root.add(bpole); root.add(bhook);

  /* 내리는 눈 */
  const FN = LITE ? 220 : 520, fPos = new Float32Array(FN * 3), fd = [];
  for (let i = 0; i < FN; i++) { fd.push({ v: .5 + rnd() * .7, ph: rnd() * 6 }); fPos[i * 3] = (rnd() - .5) * 40; fPos[i * 3 + 1] = rnd() * 14; fPos[i * 3 + 2] = (rnd() - .5) * 30 - 2; }
  const flakeG = new T.BufferGeometry(); flakeG.setAttribute('position', new T.BufferAttribute(fPos, 3));
  const flakes = new T.Points(flakeG, new T.PointsMaterial({ size: .32, map: dotTex(), color: 0xffffff, transparent: true, depthWrite: false }));
  flakes.frustumCulled = false; root.add(flakes);

  /* 산타 썰매와 루돌프 (+x 쪽을 보고 있어요) */
  const santa = new T.Group(); santa.visible = false; root.add(santa);
  const nf = { fog: false };
  const red = L(0xd32f2f, nf), gold = L(0xffc107, nf), white = L(0xffffff, nf), skin = L(0xffcc99, nf), brown = L(0x8d5a3b, nf), dark = L(0x4e342e, nf), blk = L(0x222222, nf);
  function add(geo, mat, x, y, z, sx, sy, sz, rx, ry, rz, parent) {
    const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx || 1, sy || 1, sz || 1); m.rotation.set(rx || 0, ry || 0, rz || 0);
    (parent || santa).add(m); return m;
  }
  const BX = new T.BoxGeometry(1, 1, 1), SP = new T.SphereGeometry(1, 14, 10), CY = new T.CylinderGeometry(1, 1, 1, 8);
  /* 썰매 */
  add(BX, red, 0, .05, 0, 2.2, .6, 1.1);
  add(BX, red, -.95, .45, 0, .45, .7, 1.1);
  add(BX, gold, 0, .37, 0, 2.25, .07, 1.14);
  add(BX, gold, 0, -.5, .45, 2.5, .07, .07); add(BX, gold, 0, -.5, -.45, 2.5, .07, .07);
  const curl = new T.TorusGeometry(.28, .045, 6, 10, PI);
  add(curl, gold, 1.25, -.22, .45, 1, 1, 1, 0, 0, -PI / 2); add(curl, gold, 1.25, -.22, -.45, 1, 1, 1, 0, 0, -PI / 2);
  [-.6, .6].forEach(function (x) { add(BX, gold, x, -.28, .45, .06, .45, .06); add(BX, gold, x, -.28, -.45, .06, .45, .06); });
  /* 선물 자루 */
  add(SP, L(0x8d6e63, nf), -.75, .72, 0, .48, .5, .45);
  add(BX, L(0x43a047, nf), -.55, .95, .2, .25, .25, .25, .3, .2, 0);
  /* 산타 */
  add(SP, red, .05, .78, 0, .42, .48, .42);
  add(CY, blk, .05, .7, 0, .43, .08, .43);
  add(SP, skin, .1, 1.35, 0, .24, .24, .24);
  add(SP, white, .26, 1.24, 0, .14, .19, .2);
  const hatG = new T.ConeGeometry(.24, .5, 10);
  add(hatG, red, .02, 1.66, 0, 1, 1, 1, 0, 0, .5);
  add(CY, white, .08, 1.5, 0, .26, .07, .26);
  add(SP, white, -.2, 1.84, 0, .08, .08, .08);
  add(CY, red, .45, .95, .25, .09, .55, .09, 0, 0, -1.1);
  add(SP, white, .7, .82, .25, .08, .08, .08);
  /* 순록 세 마리 (맨 앞이 루돌프) */
  const deer = [];
  for (let i = 0; i < 3; i++) {
    const g2 = new T.Group(); g2.position.set(2.5 + i * 1.75, .35, 0); santa.add(g2);
    add(SP, brown, 0, 0, 0, .55, .3, .28, 0, 0, 0, g2);
    add(CY, brown, .42, .25, 0, .1, .4, .1, 0, 0, -.6, g2);
    add(SP, brown, .62, .45, 0, .2, .15, .14, 0, 0, -.2, g2);
    add(SP, L(0xf5deb3, nf), -.1, -.05, 0, .35, .18, .2, 0, 0, 0, g2);
    [-1, 1].forEach(function (k) {
      add(CY, dark, .55, .7, .08 * k, .025, .32, .025, .4 * k, 0, -.2, g2);
      add(CY, dark, .6, .78, .17 * k, .02, .18, .02, 1.1 * k, 0, 0, g2);
      add(SP, brown, .55, .55, .1 * k, .05, .08, .03, 0, 0, 0, g2);
    });
    const rud = i === 2;
    add(SP, rud ? B(0xff1744, nf) : blk, .8, .43, 0, rud ? .075 : .045, rud ? .075 : .045, rud ? .075 : .045, 0, 0, 0, g2);
    const legs = [];
    [[.32, .12], [.32, -.12], [-.32, .12], [-.32, -.12]].forEach(function (p) {
      const hip = new T.Group(); hip.position.set(p[0], -.12, p[1]); g2.add(hip);
      add(CY, dark, 0, -.25, 0, .045, .5, .045, 0, 0, 0, hip); legs.push(hip);
    });
    add(SP, L(0xffffff, nf), -.55, .12, 0, .07, .07, .07, 0, 0, 0, g2);
    deer.push({ g: g2, legs: legs, ph: i * 1.3 });
  }
  /* 고삐 */
  const reinG = new T.BufferGeometry(); reinG.setAttribute('position', new T.BufferAttribute(new Float32Array([.7, .85, .25, 2.5, .45, 0, 4.25, .45, 0, 6.0, .45, 0]), 3));
  santa.add(new T.Line(reinG, new T.LineBasicMaterial({ color: 0xffd54a, fog: false })));
  /* 루돌프 코 빛 */
  const noseGlow = new T.Sprite(new T.SpriteMaterial({ map: dotTex(), color: 0xff3d3d, transparent: true, opacity: .9, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
  noseGlow.position.set(2.5 + 2 * 1.75 + .8, .78, 0); noseGlow.scale.set(.9, .9, 1); santa.add(noseGlow);
  santa.scale.set(1.55, 1.55, 1.55);
  /* 반짝이 꼬리 */
  const TN = 90, tPos = new Float32Array(TN * 3), tCol = new Float32Array(TN * 3), tr = [];
  for (let i = 0; i < TN; i++) { tr.push({ life: 0 }); tPos[i * 3 + 1] = -99; }
  const trailG = new T.BufferGeometry(); trailG.setAttribute('position', new T.BufferAttribute(tPos, 3)); trailG.setAttribute('color', new T.BufferAttribute(tCol, 3));
  const trail = new T.Points(trailG, new T.PointsMaterial({ size: .5, map: dotTex(), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
  trail.frustumCulled = false; root.add(trail);
  let ti = 0, flyT = -1, dir = 1, nextFly = 6, lastEmit = 0;
  const FLY = 16, SZ = -28;

  /* 색종이 팡! (크리스마스 색) */
  const CN = 160, conf = new T.InstancedMesh(new T.PlaneGeometry(.12, .2), B(0xffffff, { side: T.DoubleSide }), CN);
  const cd = [], confCols = [0xe53935, 0x43a047, 0xffd54a, 0xffffff, 0x40c4ff, 0xc0c0c0];
  for (let i = 0; i < CN; i++) { cd.push({ life: 0 }); place(conf, i, 0, -10, 0, 0, 0, 0); conf.setColorAt(i, C.setHex(confCols[i % 6])); }
  root.add(conf);
  let ci = 0, wasLive = false, fr = 0, clock = 0;

  [bump, pHead, pMid, pLeaf, shrub, shSnow, berry, rim, mpole, mhook, glints, trunk, cone, cap, ball, topStar, sbulb, box, rib, sb, coal, nose, hat, brim, scarf, pole, hook, bulb, bpole, bhook, conf].forEach(function (m) {
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });

  return {
    dispose: function () { disposeTheme(sc, root); },
    update: function (t, dt) {
      fr++; clock += dt;
      /* 눈 */
      for (let i = 0; i < FN; i++) {
        const f = fd[i], j = i * 3;
        fPos[j + 1] -= f.v * dt; fPos[j] += Math.sin(t * .7 + f.ph) * dt * .35;
        if (fPos[j + 1] < .05) { fPos[j + 1] = 12 + rnd() * 3; fPos[j] = (rnd() - .5) * 40; fPos[j + 2] = (rnd() - .5) * 30 - 2; }
      }
      flakeG.attributes.position.needsUpdate = true;
      /* 반짝이는 별과 전구 */
      if (fr % 4 === 0) {
        for (let i = 0; i < SN; i++) { const k = .55 + .45 * Math.sin(t * 2 + sPh[i] * 3); sCol[i * 3] = sCol[i * 3 + 1] = sCol[i * 3 + 2] = k; }
        starG.attributes.color.needsUpdate = true;
        for (let i = 0; i < bulbs.length; i++) { const k = .7 + .3 * Math.sin(t * 2.4 + i * 1.7); C.setHex(bulbCols[i % 5]).multiplyScalar(k); bulb.setColorAt(i, C); }
        bulb.instanceColor.needsUpdate = true;
        for (let i = 0; i < spiral.length; i++) { const on = Math.sin(t * 3 + i * .9) > -.3; C.setHex(lightCols[i % 6]).multiplyScalar(on ? 1 : .35); sbulb.setColorAt(i, C); }
        sbulb.instanceColor.needsUpdate = true;
      }
      bigGlow.material.opacity = .65 + .25 * Math.sin(t * 2.2);
      for (let i = 0; i < lampGlow.length; i++) lampGlow[i].material.opacity = .6 + .1 * Math.sin(t * 3 + i);
      /* 산타 비행: 가끔 하늘을 가로질러요 */
      if (flyT < 0 && clock > nextFly) { flyT = 0; santa.visible = true; dir = -dir; santa.rotation.y = dir > 0 ? 0 : PI; }
      if (flyT >= 0) {
        flyT += dt; const f = flyT / FLY, x = dir * (-52 + f * 104);
        santa.position.set(x, 9.2 + Math.sin(flyT * 1.6) * .6, SZ);
        santa.rotation.z = Math.cos(flyT * 1.6) * .06 * dir;
        for (let i = 0; i < deer.length; i++) {
          const d = deer[i], ph = t * 11 + d.ph;
          d.g.position.y = .35 + Math.sin(ph) * .08;
          d.legs[0].rotation.z = d.legs[1].rotation.z = Math.sin(ph) * .7;
          d.legs[2].rotation.z = d.legs[3].rotation.z = -Math.sin(ph) * .7;
        }
        noseGlow.material.opacity = .6 + .4 * Math.sin(t * 6);
        if (t - lastEmit > .05) {
          lastEmit = t;
          for (let k = 0; k < 2; k++) {
            const p = tr[ti]; ti = (ti + 1) % TN;
            p.x = x - dir * 1.6 + (rnd() - .5) * .5; p.y = santa.position.y - .3 + (rnd() - .5) * .5; p.z = SZ; p.life = p.max = 1.2 + rnd() * .6;
          }
        }
        if (flyT > FLY) { flyT = -1; santa.visible = false; nextFly = clock + 26 + rnd() * 20; }
      }
      let anyT = false;
      for (let i = 0; i < TN; i++) {
        const p = tr[i], j = i * 3;
        if (p.life > 0) {
          anyT = true; p.life -= dt; p.y -= .4 * dt;
          const k = Math.max(0, p.life / p.max) * (.7 + .3 * Math.sin(t * 30 + i));
          tPos[j] = p.x; tPos[j + 1] = p.life > 0 ? p.y : -99; tPos[j + 2] = p.z;
          tCol[j] = k; tCol[j + 1] = k * .85; tCol[j + 2] = k * .45;
        }
      }
      if (anyT || flyT >= 0) { trailG.attributes.position.needsUpdate = true; trailG.attributes.color.needsUpdate = true; }
      /* 색종이 */
      let live = false;
      for (let i = 0; i < CN; i++) {
        const c = cd[i]; if (c.life <= 0) continue; live = true;
        c.life -= dt; c.vy -= 6 * dt; c.vx *= .985; c.vz *= .985;
        c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt;
        if (c.y < .03) { c.y = .03; c.vy = 0; c.vx = 0; c.vz = 0; }
        const s = c.life > 0 ? Math.min(1, c.life) : 0;
        place(conf, i, c.x, c.y, c.z, s, s, s, t * c.sx, t * c.sy, 0);
      }
      if (live || wasLive) conf.instanceMatrix.needsUpdate = true;
      wasLive = live;
    },
    santaNow: function () { if (flyT < 0) nextFly = clock; },
    fireworks: function () {},
    burst: function (x, y, z) {
      for (let k = 0; k < 90; k++) {
        const c = cd[ci]; ci = (ci + 1) % CN;
        const a = rnd() * PI * 2, sp = 2 + rnd() * 4;
        c.x = x; c.y = y; c.z = z; c.vx = Math.cos(a) * sp; c.vz = Math.sin(a) * sp * .6; c.vy = 5 + rnd() * 5;
        c.life = 2.2 + rnd() * 1.2; c.sx = 3 + rnd() * 6; c.sy = 2 + rnd() * 5;
      }
    }
  };
}
