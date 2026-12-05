/* TV: 설날 한옥 마을 배경
 * 기와지붕 한옥, 돌담, 소나무, 장독대, 청사초롱, 매화나무, 윷놀이 멍석과 복주머니,
 * 하늘에 떠 있는 연, 가끔 날아가는 까치 두 마리. */
function buildSeol(T, sc) {
  const k = themeKit(T, sc, {
    seed: 41, sky: [[0, '#5aa7e6'], [.5, '#9fcdf2'], [.85, '#e4f1fb'], [1, '#fdfaf2']],
    fog: [0xdfeaf3, 32, 82], hemi: [0xfffaf0, 0x9a9488, .95], sun: [0xfff2d8, .55], ground: 0xeee4d0,
    confetti: [0xe11d48, 0xfbbf24, 0x2563eb, 0x16a34a, 0xffffff, 0xf472b6]
  });
  const PI = k.PI, rnd = k.rnd, L = k.L, B = k.B;
  k.hills(0xa9c4a0, [[-34, -46, 18], [0, -54, 24], [34, -44, 17], [-54, -24, 14], [54, -26, 14]]);
  /* 마당의 눈 */
  const snow = k.inst(new T.CircleGeometry(1, 16), L(0xffffff), 30);
  k.scatter(30, 3, 22).forEach(function (p, i) { const s = .8 + rnd() * 2; k.place(snow, i, p[0], .015, p[1], s * 1.5, s, 1, -PI / 2, 0, rnd() * PI); });

  /* 한옥 */
  const wallTex = k.canvasTex(256, 128, function (x, w, h) {
    x.fillStyle = '#f7ecd5'; x.fillRect(0, 0, w, h); x.strokeStyle = '#7a4a26'; x.lineWidth = 8; x.strokeRect(4, 4, w - 8, h - 8);
    [w / 3, 2 * w / 3].forEach(function (px) { x.beginPath(); x.moveTo(px, 0); x.lineTo(px, h); x.stroke(); });
    x.lineWidth = 2; x.strokeStyle = '#a0693c';
    for (let i = 0; i < 3; i++) { const x0 = i * w / 3 + 14, x1 = (i + 1) * w / 3 - 14; for (let gx = x0; gx <= x1; gx += (x1 - x0) / 4) { x.beginPath(); x.moveTo(gx, 18); x.lineTo(gx, h - 18); x.stroke(); } for (let gy = 18; gy <= h - 18; gy += (h - 36) / 5) { x.beginPath(); x.moveTo(x0, gy); x.lineTo(x1, gy); x.stroke(); } }
  });
  const wallM = new T.MeshLambertMaterial({ map: wallTex }), woodM = L(0x7a4a26), roofM = L(0x3f4651), ridgeM = L(0xf5f5f5), stoneM = L(0xb7aea0);
  function roofGeo(w, len, h) {
    const s = new T.Shape(), e = w / 2 + .9;
    s.moveTo(-e, .25); s.quadraticCurveTo(-e * .45, .05, 0, h); s.quadraticCurveTo(e * .45, .05, e, .25);
    s.lineTo(e, .05); s.quadraticCurveTo(e * .45, -.2, 0, h - .35); s.quadraticCurveTo(-e * .45, -.2, -e, .05); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: len + 1.4, bevelEnabled: false }); g.translate(0, 0, -(len + 1.4) / 2); return g;
  }
  function hanok(x, z, ry, sz) {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.set(sz, sz, sz); k.root.add(g);
    const W = 3.2, D = 5.4, H = 1.9;
    k.mesh(new T.BoxGeometry(W + .8, .5, D + .8), stoneM, 0, .25, 0, g);
    const wall = k.mesh(new T.BoxGeometry(W, H, D), [woodM, woodM, woodM, woodM, wallM, wallM], 0, .5 + H / 2, 0, g);
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (c) { k.mesh(new T.CylinderGeometry(.13, .13, H + .1, 8), woodM, c[0] * (W / 2 + .05), .5 + H / 2, c[1] * (D / 2 + .05), g); });
    const roof = k.mesh(roofGeo(W, D, 1.7), roofM, 0, .5 + H, 0, g);
    const ridge = k.mesh(new T.CylinderGeometry(.16, .16, D + 1.6, 8), ridgeM, 0, .5 + H + 1.62, 0, g); ridge.rotation.x = PI / 2;
    [-1, 1].forEach(function (s) { const cap = k.mesh(new T.SphereGeometry(.22, 8, 6), ridgeM, 0, .5 + H + 1.7, s * (D / 2 + .85), g); cap.scale.set(1, 1.4, 1); });
    /* 지붕 위 눈 */
    const sr = k.mesh(new T.BoxGeometry(.9, .12, D + 1.2), L(0xffffff), 0, .5 + H + 1.5, 0, g);
    g.rotation.y = ry; return g;
  }
  hanok(-11.5, -10.5, .9, 1); hanok(0, -16, PI / 2, 1.25); hanok(11.5, -10, -.9, 1); hanok(-17, -2, 1.4, .85); hanok(17.5, -3, -1.4, .85);
  /* 돌담 */
  const wallStones = [];
  for (let i = 0; i < 120; i++) { const a = PI * .9 + (i / 119) * PI * 1.2, r = 13.2; for (let row = 0; row < 2; row++) wallStones.push([Math.cos(a + (row ? .008 : 0)) * r, .28 + row * .42, Math.sin(a) * r - 2, row]); }
  const st = k.inst(new T.SphereGeometry(1, 8, 6), L(0xffffff), wallStones.length), stC = [0xbfb6a8, 0xa79e90, 0xd2cabd, 0x9a9286];
  wallStones.forEach(function (w, i) { const s = .32 + rnd() * .1; k.place(st, i, w[0], w[1], w[2], s * 1.15, s * .75, s, 0, rnd() * PI, 0); k.color(st, i, stC[i % 4]); });
  const wallCap = k.inst(new T.CylinderGeometry(.35, .35, 1, 6), L(0x4b5360), 60);
  for (let i = 0; i < 60; i++) { const a = PI * .9 + (i / 59) * PI * 1.2; k.place(wallCap, i, Math.cos(a) * 13.2, 1.08, Math.sin(a) * 13.2 - 2, 1, .35, 1.4, PI / 2, -a, 0); }

  /* 소나무 */
  const pines = k.ring(7, 15, 20).concat([[-7, -15.5], [8, -15]]);
  const trunkG = new T.CylinderGeometry(.18, .3, 1, 7); trunkG.translate(0, .5, 0);
  const ptr = k.inst(trunkG, L(0x8a5a3c), pines.length * 2), pfol = k.inst(new T.SphereGeometry(1, 10, 6), L(0xffffff), pines.length * 4), psnow = k.inst(new T.SphereGeometry(1, 10, 5, 0, PI * 2, 0, PI / 2), L(0xffffff), pines.length * 4);
  pines.forEach(function (p, i) {
    const s = 1 + rnd() * .5, lean = (rnd() - .5) * .5;
    k.place(ptr, i * 2, p[0], 0, p[1], s, 2.4 * s, s, 0, 0, lean); const tx = p[0] - Math.sin(lean) * 2.4 * s, ty = Math.cos(lean) * 2.4 * s;
    k.place(ptr, i * 2 + 1, tx, ty, p[1], s * .8, 1.8 * s, s * .8, 0, 0, -lean * 1.4);
    [[0, 4.2, 0, 1.6], [-1.1, 3.6, .3, 1.1], [1.1, 3.4, -.2, 1.15], [.2, 5, .1, 1]].forEach(function (f, j) {
      const n = i * 4 + j; k.place(pfol, n, tx + f[0] * s, f[1] * s, p[1] + f[2], f[3] * s * 1.3, f[3] * s * .45, f[3] * s); k.color(pfol, n, j % 2 ? 0x2f6b3a : 0x285e33);
      k.place(psnow, n, tx + f[0] * s, f[1] * s + f[3] * s * .25, p[1] + f[2], f[3] * s * 1.1, f[3] * s * .25, f[3] * s * .85);
    });
  });

  /* 장독대 (왼쪽) */
  const jarPts = []; for (let i = 0; i <= 12; i++) { const y = i / 12; jarPts.push(new T.Vector2(.25 + Math.sin(y * PI) * .45 + (y > .9 ? -.08 : 0), y * 1.1)); }
  const jarG = new T.LatheGeometry(jarPts, 14);
  const jars = [[-8.5, -5.5, 1.1], [-7.4, -6.2, .9], [-9.5, -6.6, 1.25], [-8.3, -7.4, 1], [-7, -5, .7], [-9.8, -5.2, .75]];
  k.mesh(new T.BoxGeometry(4.6, .35, 3.6), stoneM, -8.4, .17, -6.1).rotation.y = .5;
  const jar = k.inst(jarG, L(0x6b3d24), jars.length), lid = k.inst(new T.SphereGeometry(.42, 12, 6, 0, PI * 2, 0, PI / 2), L(0x5a3220), jars.length), jsnow = k.inst(new T.SphereGeometry(.38, 12, 6, 0, PI * 2, 0, PI / 2), L(0xffffff), jars.length);
  jars.forEach(function (j, i) { k.place(jar, i, j[0], .35, j[1], j[2], j[2], j[2]); k.place(lid, i, j[0], .35 + 1.1 * j[2], j[1], j[2], j[2] * .5, j[2]); k.place(jsnow, i, j[0], .35 + 1.1 * j[2] + .1 * j[2], j[1], j[2], j[2] * .4, j[2]); });

  /* 청사초롱 줄 */
  const lp = []; for (let i = 0; i < 9; i++) { const a = PI * .92 + i / 8 * PI * 1.16; lp.push([Math.cos(a) * 11.2, Math.sin(a) * 11.2 - 1.5]); }
  const pole = k.inst(new T.CylinderGeometry(.08, .1, 3.6, 7), woodM, lp.length);
  lp.forEach(function (p, i) { k.place(pole, i, p[0], 1.8, p[1], 1, 1, 1); });
  const lanterns = [];
  for (let i = 0; i < lp.length - 1; i++) for (let j = 1; j < 4; j++) { const s = j / 4, a = lp[i], b = lp[i + 1]; lanterns.push([a[0] + (b[0] - a[0]) * s, 3.35 - 4 * s * (1 - s) * .9, a[1] + (b[1] - a[1]) * s]); }
  const lbody = k.inst(new T.CylinderGeometry(.2, .2, .42, 10), B(0xe0313f), lanterns.length), lcap = k.inst(new T.CylinderGeometry(.22, .22, .09, 10), B(0x2d5fd0), lanterns.length * 2);
  lanterns.forEach(function (q, i) { k.place(lbody, i, q[0], q[1] - .3, q[2], 1, 1, 1); k.place(lcap, i * 2, q[0], q[1] - .06, q[2], 1, 1, 1); k.place(lcap, i * 2 + 1, q[0], q[1] - .54, q[2], 1, 1, 1); });
  const ropeP = []; lanterns.forEach(function (q) { ropeP.push(q[0], q[1], q[2]); });
  const rope = new T.BufferGeometry(); rope.setAttribute('position', new T.BufferAttribute(new Float32Array(ropeP), 3));
  k.root.add(new T.Line(rope, new T.LineBasicMaterial({ color: 0x5a3a22 })));

  /* 매화나무 */
  const plums = k.scatter(16, 7, 18).filter(function (p) { return (Math.abs(p[0]) > 4 || p[1] < -6) && Math.hypot(p[0] + 6.5, p[1] - 6.5) > 3 && Math.hypot(p[0] - 8, p[1] - 6.5) > 2.5 && p[1] < 6; }).slice(0, 7);
  const pTr = k.inst(trunkG, L(0x5b3a29), plums.length * 3), blossom = k.inst(new T.SphereGeometry(.13, 6, 5), B(0xffffff), plums.length * 40);
  plums.forEach(function (p, i) {
    const s = .9 + rnd() * .4; k.place(pTr, i * 3, p[0], 0, p[1], s * .7, 1.4 * s, s * .7);
    k.place(pTr, i * 3 + 1, p[0], 1.3 * s, p[1], s * .45, 1.1 * s, s * .45, 0, 0, .7); k.place(pTr, i * 3 + 2, p[0], 1.3 * s, p[1], s * .45, 1.1 * s, s * .45, 0, 0, -.6);
    for (let j = 0; j < 40; j++) { const a = rnd() * PI * 2, r = rnd() * 1.1 * s; k.place(blossom, i * 40 + j, p[0] + Math.cos(a) * r, (1.6 + rnd() * 1.1) * s, p[1] + Math.sin(a) * r * .7, 1, 1, 1); k.color(blossom, i * 40 + j, rnd() < .7 ? 0xff9ec4 : 0xffffff); }
  });
  /* 윷놀이 멍석과 윷 (앞 왼쪽) */
  const mat = k.mesh(new T.CircleGeometry(1.8, 24), L(0xc49a5c), -6.5, .02, 6.5); mat.rotation.x = -PI / 2;
  const matRing = k.mesh(new T.RingGeometry(1.6, 1.8, 24), L(0x9c7440), -6.5, .025, 6.5); matRing.rotation.x = -PI / 2;
  const yut = k.inst(new T.CylinderGeometry(.11, .11, 1.1, 8, 1, false, 0, PI), L(0xf1e2c2, { side: T.DoubleSide }), 4);
  for (let i = 0; i < 4; i++) k.place(yut, i, -6.9 + i * .3, .08, 6.3 + (i % 2) * .4, 1, 1, 1, PI / 2, 0, rnd() * PI);
  /* 복주머니 */
  const pPts = [[.02, 0], [.3, .03], [.5, .15], [.56, .32], [.5, .5], [.32, .66], [.16, .74], [.15, .8], [.3, .9], [.34, 1], [.02, 1.02]].map(function (q) { return new T.Vector2(q[0], q[1] * 1.15); });
  const pouchG = new T.LatheGeometry(pPts, 14), pouches = [[7.5, 6.8, 0xe0313f], [8.6, 6.2, 0xec4899], [-3, 9.5, 0x2d5fd0], [3.5, 9.2, 0xe0313f]];
  const pouch = k.inst(pouchG, L(0xffffff), pouches.length), tie = k.inst(new T.TorusGeometry(.2, .05, 6, 12), L(0xfbbf24), pouches.length);
  pouches.forEach(function (p, i) { k.place(pouch, i, p[0], 0, p[1], 1.1, 1.1, 1.1); k.color(pouch, i, p[2]); k.place(tie, i, p[0], .9 * 1.1, p[1], .9, .9, .9, PI / 2, 0, 0); });

  /* 하늘의 연 */
  const kiteTex = function (c1, c2, bang) {
    return k.canvasTex(128, 160, function (x, w, h) {
      if (bang) { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = c1; x.fillRect(0, 0, w, 24); x.beginPath(); x.arc(w / 2, h / 2, 26, 0, 7); x.fill(); x.strokeStyle = '#333'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, h); x.moveTo(w, 0); x.lineTo(0, h); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.stroke(); x.fillStyle = c2; x.fillRect(0, h - 14, w, 14); }
      else { x.fillStyle = c1; x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w, h * .45); x.lineTo(w / 2, h); x.lineTo(0, h * .45); x.closePath(); x.fill(); x.fillStyle = c2; x.beginPath(); x.arc(w / 2, h * .42, 18, 0, 7); x.fill(); }
    });
  };
  const kites = [];
  [[-14, 12, -30, '#e0313f', '#2d5fd0', true], [-3, 13.5, -36, '#2d5fd0', '#fbbf24', false], [9, 11.5, -28, '#16a34a', '#e0313f', true], [18, 13, -34, '#f59e0b', '#e0313f', false]].forEach(function (q, i) {
    const g = new T.Group(); g.position.set(q[0], q[1], q[2]); k.root.add(g);
    k.mesh(new T.PlaneGeometry(1.6, 2), new T.MeshBasicMaterial({ map: kiteTex(q[3], q[4], q[5]), side: T.DoubleSide, transparent: true }), 0, 0, 0, g);
    const tl = new T.BufferGeometry(); const tp = []; for (let j = 0; j < 8; j++) tp.push(Math.sin(j * .9) * .3, -1 - j * .45, 0);
    tl.setAttribute('position', new T.BufferAttribute(new Float32Array(tp), 3));
    g.add(new T.Line(tl, new T.LineBasicMaterial({ color: q[3] })));
    const str = new T.BufferGeometry(); str.setAttribute('position', new T.BufferAttribute(new Float32Array([0, -1, 0, -q[0] * .6, -q[1] - 2, 18]), 3));
    g.add(new T.Line(str, new T.LineBasicMaterial({ color: 0x888888, transparent: true, opacity: .5 })));
    kites.push({ g: g, ph: i * 1.7, y: q[1] });
  });
  k.ups.push(function (t) { for (let i = 0; i < kites.length; i++) { const q = kites[i]; q.g.rotation.z = Math.sin(t * .9 + q.ph) * .18; q.g.position.y = q.y + Math.sin(t * .6 + q.ph) * .5; } });
  /* 꽃잎이 살랑살랑 */
  k.particles({ n: 90, size: .22, color: 0xffb6d3, dir: -1, v: [.25, .5], y0: .05, y1: 10, sway: .6 });

  /* 깜짝 장면: 까치 두 마리 */
  const birds = new T.Group(), wings = [];
  [[0, 0, 0], [-1.6, -.6, .9]].forEach(function (o) {
    const b = new T.Group(); b.position.set(o[0], o[1], o[2]); birds.add(b);
    const blk = L(0x111827, { fog: false }), wht = L(0xffffff, { fog: false });
    k.mesh(new T.SphereGeometry(.5, 12, 8), blk, 0, 0, 0, b).scale.set(1.5, .8, .8);
    k.mesh(new T.SphereGeometry(.42, 10, 8), wht, .1, -.15, 0, b).scale.set(1.2, .6, .75);
    k.mesh(new T.SphereGeometry(.3, 10, 8), blk, .75, .2, 0, b);
    const beak = k.mesh(new T.ConeGeometry(.08, .3, 6), blk, 1.08, .2, 0, b); beak.rotation.z = -PI / 2;
    const tailB = k.mesh(new T.BoxGeometry(1.4, .06, .3), blk, -1.2, .1, 0, b); tailB.rotation.z = .15;
    [-1, 1].forEach(function (s) {
      const w = new T.Group(); w.position.set(0, .2, s * .25); b.add(w);
      const wm = k.mesh(new T.BoxGeometry(.8, .05, 1.3), blk, 0, 0, s * .65, w);
      k.mesh(new T.BoxGeometry(.5, .06, .5), wht, 0, .01, s * .4, w);
      wings.push({ w: w, s: s });
    });
  });
  birds.scale.set(1.3, 1.3, 1.3);
  k.flyer(birds, { y: 10.5, z: -26, dur: 13, gap: [22, 36], first: 7, bob: .7, bobF: 2, anim: function (t) { for (let i = 0; i < wings.length; i++) wings[i].w.rotation.x = wings[i].s * Math.sin(t * 9 + (i > 1 ? 1 : 0)) * .7; } });
  return k.finish();
}
