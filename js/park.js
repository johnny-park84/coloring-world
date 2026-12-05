/* TV: 놀이공원 배경
 * 파스텔 광장 바닥, 빙글빙글 대관람차와 회전목마, 줄무늬 서커스 텐트, 솜사탕 수레, 풍선 가게,
 * 깃발 줄, 하늘로 날아가는 풍선, 가끔 떠가는 열기구와 불꽃놀이. */
function buildPark(T, sc) {
  const k = themeKit(T, sc, {
    seed: 61, sky: [[0, '#9fd8ff'], [.45, '#d9e6ff'], [.8, '#ffe0ef'], [1, '#fff1d6']],
    fog: [0xf3e6f5, 32, 84], hemi: [0xffffff, 0xb8a6c8, .72], sun: [0xfff4e6, .35],
    confetti: [0xf472b6, 0x60a5fa, 0xfacc15, 0x34d399, 0xffffff, 0xa78bfa]
  });
  const PI = k.PI, rnd = k.rnd, L = k.L, B = k.B;
  /* 광장 바닥: 파스텔 타일 */
  const tileTex = k.canvasTex(256, 256, function (x, w, h) {
    const c = ['#f9c8dc', '#ffe6b0', '#c7e6ff', '#cdeec9']; const n = 8, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = c[(i + j * 3) % 4]; x.fillRect(i * s, j * s, s, s); }
    x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 3; for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, h); x.moveTo(0, i * s); x.lineTo(w, i * s); x.stroke(); }
  });
  tileTex.wrapS = tileTex.wrapT = T.RepeatWrapping; tileTex.repeat.set(11, 11);
  const ground = k.mesh(new T.CircleGeometry(60, 64), new T.MeshLambertMaterial({ map: tileTex }), 0, 0, 0); ground.rotation.x = -PI / 2;
  k.hills(0x9fd48e, [[-34, -46, 17], [0, -54, 22], [34, -46, 16], [-54, -24, 13], [54, -26, 13]]);
  /* 둥근 화단 */
  const bed = k.inst(new T.CylinderGeometry(1, 1.05, .35, 18), L(0xf5d0e0), 4), bush = k.inst(new T.SphereGeometry(1, 10, 8), L(0x6cc070), 4), flw = k.inst(new T.SphereGeometry(.1, 6, 5), B(0xffffff), 4 * 18);
  [[-6, 7], [6.5, 7.5], [-11, 1], [11.5, 1.5]].forEach(function (p, i) {
    k.place(bed, i, p[0], .17, p[1], 1.2, 1, 1.2); k.place(bush, i, p[0], .55, p[1], .95, .5, .95);
    for (let j = 0; j < 18; j++) { const a = j / 18 * PI * 2; k.place(flw, i * 18 + j, p[0] + Math.cos(a) * .9, .62 + rnd() * .15, p[1] + Math.sin(a) * .9, 1, 1, 1); k.color(flw, i * 18 + j, [0xff6fa5, 0xffd23f, 0xffffff, 0x9b8cff][j % 4]); }
  });

  /* 대관람차 (오른쪽 뒤) */
  const fw = new T.Group(); fw.position.set(14, 0, -24); fw.rotation.y = -.35; k.root.add(fw);
  const R = 5.6, wheel = new T.Group(); wheel.position.y = R + 1.2; fw.add(wheel);
  const purple = L(0x9b7bea), pink = L(0xff9ccf);
  k.mesh(new T.TorusGeometry(R, .14, 8, 48), purple, 0, 0, .35, wheel); k.mesh(new T.TorusGeometry(R, .14, 8, 48), purple, 0, 0, -.35, wheel);
  k.mesh(new T.TorusGeometry(R * .55, .08, 6, 36), pink, 0, 0, 0, wheel);
  const cabs = [], cabC = [0xff7eb6, 0x6ec1ff, 0xffd84d, 0x6ee7b7, 0xc4a7ff, 0xffa36c];
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * PI * 2, sp = k.mesh(new T.CylinderGeometry(.05, .05, R, 6), L(0xd8ccff), Math.cos(a) * R / 2, Math.sin(a) * R / 2, 0, wheel); sp.rotation.z = a - PI / 2;
    const cab = new T.Group(); wheel.add(cab); cab.userData.a = a;
    k.mesh(new T.CylinderGeometry(.55, .5, .8, 10), L(cabC[i % 6]), 0, -.55, 0, cab);
    k.mesh(new T.SphereGeometry(.55, 10, 6, 0, PI * 2, 0, PI / 2), L(0xffffff), 0, -.15, 0, cab);
    cabs.push(cab);
  }
  const bulbsW = k.inst(new T.SphereGeometry(.1, 6, 5), B(0xffffff, { fog: false }), 48);
  k.mesh(new T.CylinderGeometry(.45, .45, 1, 12), L(0xffd84d), 0, 0, 0, wheel).rotation.x = PI / 2;
  [-1, 1].forEach(function (s) { [-1, 1].forEach(function (z) { const leg = k.mesh(new T.CylinderGeometry(.16, .2, R + 1.6, 8), purple, s * R * .28, (R + 1.2) / 2, z * .7, fw); leg.rotation.z = -s * .3; }); });
  const wheelBulbP = []; for (let i = 0; i < 48; i++) { const a = i / 48 * PI * 2; wheelBulbP.push([Math.cos(a) * R, Math.sin(a) * R]); }
  const fwMat = new T.Matrix4(), tmpV = new T.Vector3();
  /* 회전목마 (왼쪽 뒤) */
  const car = new T.Group(); car.position.set(-11.5, 0, -12); k.root.add(car);
  k.mesh(new T.CylinderGeometry(3.2, 3.3, .4, 24), L(0xffd8ea), 0, .2, 0, car);
  k.mesh(new T.CylinderGeometry(.35, .35, 3.6, 12), L(0xffd84d), 0, 2.1, 0, car);
  const roofTex = k.canvasTex(256, 32, function (x, w, h) { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#ff7eb6'; x.fillRect(i * w / 16, 0, w / 16, h); } });
  k.mesh(new T.ConeGeometry(3.6, 1.6, 24), new T.MeshLambertMaterial({ map: roofTex }), 0, 4.7, 0, car);
  k.mesh(new T.CylinderGeometry(3.6, 3.6, .35, 24), L(0xc4a7ff), 0, 3.85, 0, car);
  k.mesh(new T.SphereGeometry(.3, 10, 8), L(0xffd84d), 0, 5.7, 0, car);
  const spin = new T.Group(); car.add(spin); const ponies = [];
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * PI * 2, g = new T.Group(); g.position.set(Math.cos(a) * 2.3, 0, Math.sin(a) * 2.3); g.rotation.y = -a; spin.add(g);
    k.mesh(new T.CylinderGeometry(.05, .05, 3.5, 6), L(0xffd84d), 0, 2.1, 0, g);
    const pony = new T.Group(); g.add(pony); const pc = L([0xffffff, 0xbfe3ff, 0xffd1e8][i % 3]);
    k.mesh(new T.SphereGeometry(.5, 12, 8), pc, 0, 0, 0, pony).scale.set(.6, .6, 1.3);
    const nk = k.mesh(new T.CylinderGeometry(.16, .2, .7, 8), pc, 0, .35, .5, pony); nk.rotation.x = .6;
    k.mesh(new T.SphereGeometry(.24, 10, 8), pc, 0, .7, .78, pony).scale.set(.8, .9, 1.3);
    k.mesh(new T.BoxGeometry(.08, .35, .5), L([0xff7eb6, 0x9b7bea, 0x6ec1ff][i % 3]), 0, .6, .45, pony);
    [[-.18, .45], [.18, .45], [-.18, -.45], [.18, -.45]].forEach(function (l) { k.mesh(new T.CylinderGeometry(.06, .06, .55, 6), pc, l[0], -.4, l[1], pony); });
    ponies.push({ p: pony, ph: i });
  }
  /* 서커스 텐트 (가운데 뒤) */
  const tent = new T.Group(); tent.position.set(0, 0, -19); k.root.add(tent);
  const stripeTex = k.canvasTex(512, 64, function (x, w, h) { for (let i = 0; i < 24; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#ef4f6c'; x.fillRect(i * w / 24, 0, w / 24, h); } });
  const stM = new T.MeshLambertMaterial({ map: stripeTex });
  k.mesh(new T.CylinderGeometry(4.5, 4.5, 3.4, 24, 1, true), stM, 0, 1.7, 0, tent);
  k.mesh(new T.ConeGeometry(5.2, 3.6, 24), stM, 0, 5.2, 0, tent);
  k.mesh(new T.CylinderGeometry(.06, .06, 1.6, 6), L(0x8b5a2b), 0, 7.6, 0, tent);
  k.mesh(new T.PlaneGeometry(1, .6), B(0xffd84d, { side: T.DoubleSide }), .5, 8.1, 0, tent);
  k.mesh(new T.PlaneGeometry(1.6, 2.4), B(0x7a1f3d), 0, 1.2, 4.52, tent);
  /* 솜사탕 수레, 풍선 가게 */
  function cart(x, z, ry, top) {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; k.root.add(g);
    k.mesh(new T.BoxGeometry(2, 1, 1.1), L(0xffffff), 0, .8, 0, g);
    k.mesh(new T.BoxGeometry(2.04, .3, 1.14), L(top), 0, .45, 0, g);
    [-.7, .7].forEach(function (wx) { const wh = k.mesh(new T.TorusGeometry(.28, .08, 6, 14), L(0x555555), wx, .3, .58, g); });
    [-.9, .9].forEach(function (px) { k.mesh(new T.CylinderGeometry(.04, .04, 1.6, 6), L(0xdddddd), px, 2, 0, g); });
    const canopy = k.mesh(new T.CylinderGeometry(.01, 1.6, .6, 12, 1, true), new T.MeshLambertMaterial({ map: roofTex, side: T.DoubleSide }), 0, 3, 0, g);
    return g;
  }
  const cc = cart(-6.5, -9, .4, 0xff9ccf);
  [[-.5, 0xffc4e1], [0, 0xbfe3ff], [.5, 0xffc4e1]].forEach(function (q) { k.mesh(new T.CylinderGeometry(.02, .02, .6, 4), L(0xffffff), q[0], 1.6, .2, cc); k.mesh(new T.SphereGeometry(.28, 10, 8), L(q[1]), q[0], 2, .2, cc); });
  const bc = cart(6.5, -9.5, -.4, 0x6ec1ff);
  bc.updateMatrixWorld(true);
  const bal = k.inst(new T.SphereGeometry(.32, 10, 8), L(0xffffff), 7);
  for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; const wp = new T.Vector3(Math.cos(a) * .5, 3.9 + (i % 2) * .4, Math.sin(a) * .4); bc.localToWorld(wp); k.place(bal, i, wp.x, wp.y, wp.z, 1, 1.2, 1); k.color(bal, i, cabC[i % 6]); }
  /* 깃발 줄 */
  const flagG = new T.BufferGeometry(); flagG.setAttribute('position', new T.BufferAttribute(new Float32Array([-.2, 0, 0, .2, 0, 0, 0, -.45, 0]), 3)); flagG.computeVertexNormals();
  const fp = [], posts = []; for (let i = 0; i < 9; i++) { const a = PI * .9 + i / 8 * PI * 1.2; posts.push([Math.cos(a) * 11, Math.sin(a) * 11 - 1]); }
  const post = k.inst(new T.CylinderGeometry(.09, .12, 4.2, 8), L(0xffffff), posts.length), postTop = k.inst(new T.SphereGeometry(.2, 8, 6), L(0xffd84d), posts.length);
  posts.forEach(function (p, i) { k.place(post, i, p[0], 2.1, p[1], 1, 1, 1); k.place(postTop, i, p[0], 4.25, p[1], 1, 1, 1); });
  for (let i = 0; i < posts.length - 1; i++) for (let j = 1; j < 10; j++) { const s = j / 10, a = posts[i], b = posts[i + 1]; fp.push([a[0] + (b[0] - a[0]) * s, 4 - 4 * s * (1 - s) * 1.1, a[1] + (b[1] - a[1]) * s, Math.atan2(b[1] - a[1], b[0] - a[0])]); }
  const flags = k.inst(flagG, B(0xffffff, { side: T.DoubleSide }), fp.length);
  fp.forEach(function (f, i) { k.place(flags, i, f[0], f[1], f[2], 1, 1, 1, 0, -f[3], 0); k.color(flags, i, cabC[i % 6]); });
  /* 가로등 */
  const lampsP = [[-9, 4], [9, 4.5], [-4.5, -7.5], [4.5, -7.5]];
  const lpost = k.inst(new T.CylinderGeometry(.08, .1, 3, 8), L(0x7c6aa8), lampsP.length), lball = k.inst(new T.SphereGeometry(.3, 10, 8), B(0xfff3c4), lampsP.length);
  lampsP.forEach(function (p, i) { k.place(lpost, i, p[0], 1.5, p[1], 1, 1, 1); k.place(lball, i, p[0], 3.15, p[1], 1, 1, 1); });

  /* 하늘로 날아가는 풍선 */
  const FBN = 10, fb = k.inst(new T.SphereGeometry(.35, 10, 8), L(0xffffff), FBN), fbd = [];
  for (let i = 0; i < FBN; i++) { fbd.push({ x: (rnd() - .5) * 30, y: rnd() * 16, z: -6 - rnd() * 14, v: .6 + rnd() * .6, ph: rnd() * 6 }); k.color(fb, i, cabC[i % 6]); }

  k.ups.push(function (t, dt) {
    wheel.rotation.z = t * .12;
    for (let i = 0; i < cabs.length; i++) { const a = cabs[i].userData.a; cabs[i].position.set(Math.cos(a) * R, Math.sin(a) * R, 0); cabs[i].rotation.z = -wheel.rotation.z; }
    for (let i = 0; i < 48; i++) { const a = i / 48 * PI * 2 + wheel.rotation.z; tmpV.set(Math.cos(a) * R, Math.sin(a) * R + R + 1.2, .5); tmpV.applyEuler(fw.rotation); k.place(bulbsW, i, fw.position.x + tmpV.x, tmpV.y, fw.position.z + tmpV.z, 1, 1, 1); k.color(bulbsW, i, Math.sin(t * 4 + i * .8) > 0 ? cabC[i % 6] : 0xffffff); }
    bulbsW.instanceMatrix.needsUpdate = true; bulbsW.instanceColor.needsUpdate = true;
    spin.rotation.y = t * .5;
    for (let i = 0; i < ponies.length; i++) ponies[i].p.position.y = 1.6 + Math.sin(t * 2.2 + ponies[i].ph * 1.3) * .35;
    for (let i = 0; i < FBN; i++) { const q = fbd[i]; q.y += q.v * dt; if (q.y > 18) { q.y = 0; q.x = (rnd() - .5) * 30; } k.place(fb, i, q.x + Math.sin(t + q.ph) * .5, q.y, q.z, 1, 1.2, 1); }
    fb.instanceMatrix.needsUpdate = true;
  });

  /* 불꽃놀이: 가끔 하늘에서 팡 */
  const FN = 220, fpos = new Float32Array(FN * 3), fcol = new Float32Array(FN * 3), fv = [];
  for (let i = 0; i < FN; i++) { fv.push({ life: 0 }); fpos[i * 3 + 1] = -99; }
  const fgeo = new T.BufferGeometry(); fgeo.setAttribute('position', new T.BufferAttribute(fpos, 3)); fgeo.setAttribute('color', new T.BufferAttribute(fcol, 3));
  const fpts = new T.Points(fgeo, new T.PointsMaterial({ size: .6, map: k.dotTex(), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
  fpts.frustumCulled = false; k.root.add(fpts);
  let fClock = 0, fNext = 12, fi = 0;
  k.ups.push(function (t, dt) {
    fClock += dt;
    if (fClock > fNext) {
      fNext = fClock + 14 + rnd() * 12;
      for (let b = 0; b < 3; b++) { const cx = (rnd() - .5) * 40, cy = 11 + rnd() * 3, c = k.C.setHex(cabC[Math.floor(rnd() * 6)]); for (let n = 0; n < 70; n++) { const q = fv[fi]; fi = (fi + 1) % FN; const a = rnd() * PI * 2, e = rnd() * PI - PI / 2, sp = 3 + rnd() * 2; q.x = cx; q.y = cy; q.z = -40; q.vx = Math.cos(a) * Math.cos(e) * sp; q.vy = Math.sin(e) * sp; q.vz = 0; q.life = q.max = 1.6 + rnd() * .6; q.r = c.r; q.g = c.g; q.b = c.b; q.delay = b * .5; } }
    }
    for (let i = 0; i < FN; i++) {
      const q = fv[i], j = i * 3; if (q.life <= 0) continue;
      if (q.delay > 0) { q.delay -= dt; fpos[j + 1] = -99; continue; }
      q.life -= dt; q.vy -= 1.5 * dt; q.x += q.vx * dt; q.y += q.vy * dt;
      const f = Math.max(0, q.life / q.max); fpos[j] = q.x; fpos[j + 1] = q.life > 0 ? q.y : -99; fpos[j + 2] = q.z; fcol[j] = q.r * f; fcol[j + 1] = q.g * f; fcol[j + 2] = q.b * f;
    }
    fgeo.attributes.position.needsUpdate = true; fgeo.attributes.color.needsUpdate = true;
  });
  /* 반짝이 가루 */
  k.particles({ n: 80, size: .16, color: 0xfff1a8, dir: -1, v: [.15, .35], y0: .1, y1: 10, sway: .5, add: true, opacity: .8 });

  /* 깜짝 장면: 열기구 */
  const hb = new T.Group();
  const balloonTex = k.canvasTex(256, 64, function (x, w, h) { const c = ['#ff7eb6', '#ffd84d', '#6ec1ff', '#6ee7b7']; for (let i = 0; i < 8; i++) { x.fillStyle = c[i % 4]; x.fillRect(i * w / 8, 0, w / 8, h); } });
  const env = k.mesh(new T.SphereGeometry(2, 24, 16), new T.MeshLambertMaterial({ map: balloonTex, fog: false }), 0, 2.6, 0, hb); env.scale.set(1, 1.2, 1);
  k.mesh(new T.ConeGeometry(1.1, 1.4, 16, 1, true), new T.MeshLambertMaterial({ map: balloonTex, fog: false, side: T.DoubleSide }), 0, .3, 0, hb).rotation.x = PI;
  k.mesh(new T.BoxGeometry(.9, .7, .9), L(0x9a6a3a, { fog: false }), 0, -1.1, 0, hb);
  [[-.4, -.4], [.4, -.4], [-.4, .4], [.4, .4]].forEach(function (c) { k.mesh(new T.CylinderGeometry(.02, .02, 1, 4), L(0x5a3a22, { fog: false }), c[0], -.4, c[1], hb); });
  hb.scale.set(1.2, 1.2, 1.2);
  k.flyer(hb, { y: 9.5, z: -30, dur: 26, gap: [24, 40], first: 7, bob: .8, bobF: .7, anim: function (t) { hb.rotation.z = Math.sin(t * .8) * .05; } });
  return k.finish();
}
