/* TV: 공룡 정글 배경
 * 풀밭과 흙길, 야자수와 큰 고사리, 연기 나는 화산, 바위, 알 둥지, 뼈다귀, 공룡 발자국, 작은 연못,
 * 가끔 날아가는 익룡, 화산이 퐁 하고 작은 불덩이를 뿜어요. */
function buildDino(T, sc) {
  const k = themeKit(T, sc, {
    seed: 51, sky: [[0, '#6ec3ee'], [.45, '#b8e2f2'], [.8, '#ffe6b5'], [1, '#ffd08a']],
    fog: [0xf3e2b8, 30, 80], hemi: [0xfff8e6, 0x5a7f30, .82], sun: [0xfff0c8, .55], ground: 0x6aa83c,
    confetti: [0xfacc15, 0x84cc16, 0xf97316, 0xffffff, 0x22d3ee, 0xa78bfa]
  });
  const PI = k.PI, rnd = k.rnd, L = k.L, B = k.B;
  k.hills(0x5f9b3a, [[-34, -44, 16], [-2, -54, 21], [36, -46, 15], [-54, -22, 13], [54, -26, 13]]);
  /* 흙길과 풀 무늬 */
  const dirt = k.inst(new T.CircleGeometry(1, 18), L(0xc9a46a), 16);
  k.scatter(16, 4, 20).forEach(function (p, i) { const s = .8 + rnd() * 1.6; k.place(dirt, i, p[0], .012, p[1], s * 1.6, s, 1, -PI / 2, 0, rnd() * PI); });
  const tuftG = k.merge([new T.ConeGeometry(.05, .5, 3).translate(0, .25, 0), new T.ConeGeometry(.05, .4, 3).rotateZ(.4).translate(-.08, .18, 0), new T.ConeGeometry(.05, .4, 3).rotateZ(-.4).translate(.08, .18, 0)]);
  const tuft = k.inst(tuftG, L(0xffffff), 260);
  k.scatter(260, 2, 24).forEach(function (p, i) { const s = .7 + rnd() * .8; k.place(tuft, i, p[0], 0, p[1], s, s, s, 0, rnd() * PI, 0); k.color(tuft, i, [0x5aa832, 0x6fbf3c, 0x4a9a2c][i % 3]); });
  /* 꽃 */
  const fl = k.inst(new T.SphereGeometry(.09, 6, 5), B(0xffffff), 120);
  k.scatter(120, 3, 22).forEach(function (p, i) { k.place(fl, i, p[0], .12, p[1], 1, 1, 1); k.color(fl, i, [0xffe066, 0xff8fab, 0xffffff, 0xff9f43][i % 4]); });

  /* 화산 (오른쪽 뒤) */
  const vol = new T.Group(); vol.position.set(20, 0, -40); vol.scale.set(.82, .78, .82); k.root.add(vol);
  k.mesh(new T.CylinderGeometry(3, 11, 13, 16, 1, true), new T.MeshLambertMaterial({ color: 0x7b5a46, flatShading: true }), 0, 6.5, 0, vol);
  k.mesh(new T.CircleGeometry(3, 16), B(0xff6a2a), 0, 12.9, 0, vol).rotation.x = -PI / 2;
  [[-1.4, 10, 2.2], [1.2, 8.5, 2.6], [.2, 11.5, 2.4]].forEach(function (s) { const lv = k.mesh(new T.BoxGeometry(.5, 3, .1), B(0xff7a1a), s[0] * 1.2, s[1], s[2] + 1.2, vol); lv.rotation.z = s[0] * .12; lv.lookAt(vol.position.x * 0, s[1], 50); });
  const vglow = new T.Sprite(new T.SpriteMaterial({ map: k.dotTex(), color: 0xff8a3d, transparent: true, opacity: .6, depthWrite: false, blending: T.AdditiveBlending }));
  vglow.position.set(0, 13.5, 0); vglow.scale.set(9, 6, 1); vol.add(vglow);
  /* 화산 연기 */
  const SN = 14, smokeM = new T.SpriteMaterial({ map: k.dotTex(), color: 0xa8a29e, transparent: true, opacity: .55, depthWrite: false }), smoke = [];
  for (let i = 0; i < SN; i++) { const s = new T.Sprite(smokeM.clone()); vol.add(s); smoke.push({ s: s, t: i / SN * 6 }); }
  /* 퐁! 불덩이 */
  const LN = 18, lava = k.inst(new T.SphereGeometry(.45, 8, 6), B(0xff7a1a), LN), ld = [];
  for (let i = 0; i < LN; i++) { ld.push({ life: 0 }); k.place(lava, i, 0, -20, 0, 0, 0, 0); }
  let popNext = 9, clock = 0;
  k.ups.push(function (t, dt) {
    clock += dt;
    for (let i = 0; i < SN; i++) { const q = smoke[i]; q.t += dt; if (q.t > 6) q.t -= 6; const f = q.t / 6; q.s.position.set(Math.sin(f * 3 + i) * 1.2 + f * 3, 13 + f * 9, 0); const sz = 2.5 + f * 6; q.s.scale.set(sz, sz, 1); q.s.material.opacity = .5 * (1 - f); }
    vglow.material.opacity = .5 + .15 * Math.sin(t * 2);
    if (clock > popNext) { popNext = clock + 18 + rnd() * 16; for (let i = 0; i < LN; i++) { const a = rnd() * PI * 2, sp = 2 + rnd() * 3; ld[i] = { life: 3, x: 20, y: 10, z: -40, vx: Math.cos(a) * sp, vz: Math.sin(a) * sp, vy: 7 + rnd() * 5 }; } vglow.material.opacity = 1; }
    let any = false;
    for (let i = 0; i < LN; i++) { const q = ld[i]; if (q.life <= 0) continue; any = true; q.life -= dt; q.vy -= 9 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; const s = q.y > 0 && q.life > 0 ? 1 : 0; k.place(lava, i, q.x, q.y, q.z, s, s, s); }
    if (any) lava.instanceMatrix.needsUpdate = true;
  });

  /* 야자수 + 큰 고사리 + 소철 (뒤쪽 반원) */
  const palms = k.ring(13, 13, 20).concat([[-8, -14], [6, -16]]);
  const segG = new T.CylinderGeometry(.24, .3, 1, 7); segG.translate(0, .5, 0);
  const seg = k.inst(segG, L(0x8b5a2b), palms.length * 6);
  const leafG = new T.PlaneGeometry(3, .7, 4, 1); { const p = leafG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 1.5; p.setY(i, p.getY(i) * (1 - x / 3.2)); p.setZ(i, -x * x * .12); p.setX(i, x); } leafG.computeVertexNormals(); }
  const leaf = k.inst(leafG, new T.MeshLambertMaterial({ color: 0xffffff, side: T.DoubleSide }), palms.length * 7);
  const coco = k.inst(new T.SphereGeometry(.22, 8, 6), L(0x6b4423), palms.length * 3);
  palms.forEach(function (p, i) {
    const h = 5 + rnd() * 2.5, lean = (rnd() - .5) * .4, sh = h / 6; let x = p[0], y = 0, a = 0;
    for (let j = 0; j < 6; j++) { a = lean * j / 5; k.place(seg, i * 6 + j, x, y, p[1], 1 - j * .06, sh * 1.02, 1 - j * .06, 0, 0, a); x -= Math.sin(a) * sh; y += Math.cos(a) * sh; }
    for (let j = 0; j < 7; j++) { const ry = j / 7 * PI * 2 + rnd() * .3; k.place(leaf, i * 7 + j, x, y, p[1], 1.1, 1, 1, 0, ry, .15); k.color(leaf, i * 7 + j, j % 2 ? 0x2f9a3e : 0x3fb34a); }
    for (let j = 0; j < 3; j++) k.place(coco, i * 3 + j, x + Math.cos(j * 2.1) * .3, y - .25, p[1] + Math.sin(j * 2.1) * .3, 1, 1, 1);
  });
  const ferns = k.ring(16, 11, 15).concat(k.scatter(8, 9, 12));
  const frondG = new T.PlaneGeometry(2, .5, 4, 1); { const p = frondG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 1; p.setY(i, p.getY(i) * (1 - x / 2.2)); p.setZ(i, -x * x * .25); p.setX(i, x); } frondG.computeVertexNormals(); }
  const frond = k.inst(frondG, new T.MeshLambertMaterial({ color: 0xffffff, side: T.DoubleSide }), ferns.length * 8);
  ferns.forEach(function (p, i) { const s = .8 + rnd() * .7; for (let j = 0; j < 8; j++) { k.place(frond, i * 8 + j, p[0], .1, p[1], s, s, s, 0, j / 8 * PI * 2 + rnd() * .3, -.7); k.color(frond, i * 8 + j, [0x2e8b3d, 0x3aa34a, 0x277a34][j % 3]); } });
  /* 바위 */
  const rock = k.inst(new T.DodecahedronGeometry(1, 0), new T.MeshLambertMaterial({ color: 0x9c9488, flatShading: true }), 16);
  k.ring(10, 11.5, 18).concat(k.scatter(6, 8, 18)).forEach(function (p, i) { if (i < 16) { const s = .5 + rnd() * 1.3; k.place(rock, i, p[0], s * .4, p[1], s * 1.3, s * .9, s, rnd(), rnd() * PI, 0); } });
  /* 알 둥지 (왼쪽 앞) */
  const nest = k.mesh(new T.TorusGeometry(1.1, .35, 8, 18), L(0xa47a45), -8, .25, 5.5); nest.rotation.x = PI / 2;
  const eggs = k.inst(new T.SphereGeometry(.42, 12, 10), L(0xfff3d1), 4), spot = k.inst(new T.SphereGeometry(.09, 6, 5), L(0x9ad26a), 12);
  [[-8.3, 5.3], [-7.7, 5.7], [-8.1, 6], [-7.8, 5]].forEach(function (e, i) { k.place(eggs, i, e[0], .5, e[1], 1, 1.3, 1, (rnd() - .5) * .3, 0, (rnd() - .5) * .3); for (let j = 0; j < 3; j++) k.place(spot, i * 3 + j, e[0] + Math.cos(j * 2 + i) * .38, .5 + (j - 1) * .2, e[1] + Math.sin(j * 2 + i) * .38, 1, 1, 1); });
  /* 뼈다귀 (오른쪽 앞) */
  const bone = new T.Group(); bone.position.set(7.5, .15, 6.5); bone.rotation.y = .6; k.root.add(bone);
  const boneM = L(0xf5efe0);
  k.mesh(new T.CylinderGeometry(.13, .13, 1.6, 8), boneM, 0, 0, 0, bone).rotation.z = PI / 2;
  [-.85, .85].forEach(function (x) { [-.14, .14].forEach(function (z) { k.mesh(new T.SphereGeometry(.2, 8, 6), boneM, x, 0, z, bone); }); });
  /* 공룡 발자국 */
  const footG = k.merge([new T.CircleGeometry(.28, 10).scale(1, 1.2, 1), new T.CircleGeometry(.1, 6).translate(-.22, .4, 0), new T.CircleGeometry(.1, 6).translate(0, .48, 0), new T.CircleGeometry(.1, 6).translate(.22, .4, 0)]);
  const foot = k.inst(footG, B(0x5d8f2e, { side: T.DoubleSide }), 14);
  for (let i = 0; i < 14; i++) { const t = i / 13, x = -12 + t * 24, z = 3 + Math.sin(t * 4) * 2 + (i % 2 ? .5 : -.5); k.place(foot, i, x, .02, z, 1, 1, 1, -PI / 2, 0, -PI / 2 + Math.cos(t * 4) * .4); }
  /* 작은 연못 */
  const pond = k.mesh(new T.CircleGeometry(2.4, 32), new T.MeshLambertMaterial({ color: 0x5ec8e8, emissive: 0x1a5f7a, emissiveIntensity: .3 }), -10, .02, -4); pond.rotation.x = -PI / 2; pond.scale.set(1.4, 1, 1);
  const lily = k.inst(new T.CircleGeometry(.3, 10, .3, PI * 1.8), B(0x3aa34a, { side: T.DoubleSide }), 5);
  for (let i = 0; i < 5; i++) k.place(lily, i, -10 + (rnd() - .5) * 4, .04, -4 + (rnd() - .5) * 2.4, 1, 1, 1, -PI / 2, 0, rnd() * PI);
  /* 날리는 꽃가루, 나뭇잎 */
  k.particles({ n: 120, size: .18, color: 0xfff6b0, dir: 1, v: [.05, .2], y0: .3, y1: 8, sway: .4, add: true, opacity: .8 });

  /* 깜짝 장면: 익룡 */
  const pt = new T.Group(), skin = L(0x9b6bd6, { fog: false }), skin2 = L(0xc9a6f0, { fog: false }), wingsP = [];
  k.mesh(new T.SphereGeometry(.45, 12, 8), skin, 0, 0, 0, pt).scale.set(1.6, .7, .7);
  const head = k.mesh(new T.SphereGeometry(.3, 10, 8), skin, .85, .25, 0, pt); head.scale.set(1.2, .9, .8);
  const beak = k.mesh(new T.ConeGeometry(.14, 1, 6), L(0xffc04d, { fog: false }), 1.55, .2, 0, pt); beak.rotation.z = -PI / 2;
  const crest = k.mesh(new T.ConeGeometry(.1, .8, 6), skin, .55, .5, 0, pt); crest.rotation.z = PI / 2.4;
  k.mesh(new T.SphereGeometry(.06, 6, 5), B(0x111111, { fog: false }), .98, .35, .2, pt);
  [-1, 1].forEach(function (s) {
    const w = new T.Group(); w.position.set(.1, .1, s * .25); pt.add(w);
    const ws = new T.Shape(); ws.moveTo(0, 0); ws.lineTo(.9, -.1); ws.lineTo(.3, -2.6); ws.quadraticCurveTo(-.2, -1.3, -.8, -.2); ws.closePath();
    const wm = k.mesh(new T.ShapeGeometry(ws), new T.MeshLambertMaterial({ color: 0xb48ae6, side: T.DoubleSide, fog: false }), 0, 0, 0, w); wm.rotation.x = s * PI / 2;
    wingsP.push({ w: w, s: s });
  });
  k.mesh(new T.ConeGeometry(.12, .9, 6), skin2, -.9, 0, 0, pt).rotation.z = PI / 2;
  pt.scale.set(1.6, 1.6, 1.6);
  k.flyer(pt, { y: 10.5, z: -26, dur: 12, gap: [22, 36], first: 6, bob: 1, bobF: 1.6, anim: function (t) { for (let i = 0; i < wingsP.length; i++) wingsP[i].w.rotation.x = wingsP[i].s * Math.sin(t * 5) * .6; } });
  return k.finish();
}
