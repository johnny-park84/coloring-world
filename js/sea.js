/* TV: 바닷속 나라 배경
 * 모래 바닥, 산호초와 바위, 흔들리는 미역, 위로 올라가는 물방울, 비쳐 드는 햇빛,
 * 빙빙 도는 물고기 떼, 보물 상자와 조개, 가끔 지나가는 고래. */
function buildSea(T, sc) {
  const k = themeKit(T, sc, {
    seed: 21, sky: [[0, '#8fe0fa'], [.35, '#3fb0e3'], [.75, '#1c7fc0'], [1, '#14639e']],
    fog: [0x2c8fc8, 26, 78], hemi: [0xdff6ff, 0x3a7fae, .85], sun: [0xfff6d8, .55], ground: 0xeccf94,
    confetti: [0x7dd3fc, 0xffffff, 0xfde047, 0xf9a8d4, 0x5eead4, 0xc4b5fd]
  });
  const PI = k.PI, rnd = k.rnd, L = k.L, B = k.B;
  k.hills(0xe9c98d);
  /* 모래 물결 무늬 */
  const rip = k.inst(new T.RingGeometry(.9, 1, 24, 1, 0, PI), B(0xe2c88f, { side: T.DoubleSide }), 40);
  k.scatter(40, 3, 24).forEach(function (p, i) { const s = .6 + rnd() * 1.4; k.place(rip, i, p[0], .02, p[1], s * 1.6, s, 1, -PI / 2, 0, rnd() * PI); });
  /* 조약돌 */
  const peb = k.inst(new T.SphereGeometry(1, 8, 6), L(0xffffff), 160), pebC = [0xd6b98a, 0xbfa57a, 0xf5e6c8, 0xe7c9a0, 0xa8b8c8];
  k.scatter(160, 2, 24).forEach(function (p, i) { const s = .08 + rnd() * .16; k.place(peb, i, p[0], s * .3, p[1], s * 1.3, s * .6, s, 0, rnd() * PI, 0); k.color(peb, i, pebC[i % 5]); });

  /* 햇빛 줄기 */
  const rayM = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .07, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false });
  const rays = [];
  for (let i = 0; i < 9; i++) {
    const r = k.mesh(new T.PlaneGeometry(3 + rnd() * 3, 34), rayM, -26 + i * 6.5 + rnd() * 2, 12, -16 - rnd() * 14);
    r.rotation.z = -.28 + rnd() * .1; rays.push(r);
  }
  k.ups.push(function (t) { for (let i = 0; i < rays.length; i++) rays[i].rotation.z = -.26 + Math.sin(t * .3 + i) * .05; rayM.opacity = .06 + .02 * Math.sin(t * .8); });

  /* 산호초 (뒤쪽 반원): 가지 산호, 둥근 뇌산호, 부채 산호, 바위 */
  const spots = k.ring(24, 12.5, 20);
  const branchG = new T.CylinderGeometry(.09, .14, 1, 6); branchG.translate(0, .5, 0);
  const tipG = new T.SphereGeometry(.13, 6, 5);
  let nb = 0; const BR = [];
  spots.forEach(function (p, i) { if (i % 3 !== 2) { const n = 5 + Math.floor(rnd() * 4), s = .9 + rnd() * .9; for (let j = 0; j < n; j++) BR.push([p[0], p[1], s, rnd() * PI * 2, .25 + rnd() * .5, 1 + rnd() * 1.2, i]); } });
  const branch = k.inst(branchG, L(0xffffff), BR.length), tip = k.inst(tipG, L(0xffffff), BR.length);
  const corC = [0xff6f9c, 0xff9f43, 0xb072ff, 0xff5e78, 0xffc94d, 0x4dd6c8];
  BR.forEach(function (b, i) {
    const h = b[5] * b[2], tilt = b[4], ry = b[3];
    k.place(branch, i, b[0], 0, b[1], b[2], h, b[2], 0, ry, tilt);
    const tx = b[0] + Math.sin(tilt) * -h * Math.cos(ry) * 1, tz = b[1] + Math.sin(tilt) * h * Math.sin(ry);
    k.place(tip, i, tx, Math.cos(tilt) * h, tz, b[2], b[2], b[2]);
    const c = corC[b[6] % corC.length]; k.color(branch, i, c); k.color(tip, i, c);
  });
  const brain = k.inst(new T.SphereGeometry(1, 14, 10, 0, PI * 2, 0, PI / 2), L(0xffffff), 10);
  const fan = k.inst(new T.CircleGeometry(1, 18, 0, PI), L(0xffffff, { side: T.DoubleSide }), 10);
  const rock = k.inst(new T.DodecahedronGeometry(1, 0), new T.MeshLambertMaterial({ color: 0x6f8fa8, flatShading: true }), 12);
  let bi = 0, fi = 0, ri = 0;
  spots.forEach(function (p, i) {
    if (i % 3 === 2 && bi < 10) { const s = .8 + rnd() * .8; k.place(brain, bi, p[0], 0, p[1], s * 1.2, s, s); k.color(brain, bi, [0xffb4c8, 0xffd17a, 0xc9a7ff, 0x9be7d8][bi % 4]); bi++; }
    if (i % 4 === 1 && fi < 10) { const s = 1.4 + rnd(); k.place(fan, fi, p[0] + .8, .1, p[1] - .6, s, s * 1.3, s, 0, -p[2] + PI / 2, 0); k.color(fan, fi, [0xe0457b, 0x9b5de5, 0xff8c42][fi % 3]); fi++; }
    if (i % 2 === 0 && ri < 12) { const s = .7 + rnd() * 1.1; k.place(rock, ri, p[0] - .9, s * .4, p[1] + .5, s * 1.3, s * .9, s, rnd(), rnd() * PI, 0); ri++; }
  });

  /* 흔들리는 미역 */
  const kelp = [];
  k.ring(16, 10.5, 17).forEach(function (p) { kelp.push({ x: p[0], z: p[1], h: 4 + rnd() * 4, ph: rnd() * 6 }); });
  const SEG = 7, leaf = k.inst(new T.SphereGeometry(1, 8, 6), L(0xffffff), kelp.length * SEG);
  kelp.forEach(function (q, i) { for (let j = 0; j < SEG; j++) k.color(leaf, i * SEG + j, j % 2 ? 0x2fae5a : 0x24914b); });
  k.ups.push(function (t) {
    for (let i = 0; i < kelp.length; i++) {
      const q = kelp[i]; let x = q.x, y = 0;
      for (let j = 0; j < SEG; j++) {
        const sw = Math.sin(t * 1.2 + q.ph + j * .5) * .12 * (j + 1), seg = q.h / SEG;
        x += sw * .35; y += seg;
        k.place(leaf, i * SEG + j, x, y - seg / 2, q.z, .22, seg * .62, .12, 0, 0, sw * .5);
      }
    }
    leaf.instanceMatrix.needsUpdate = true;
  });

  /* 물고기 떼 */
  const fishG = k.merge([new T.SphereGeometry(.3, 8, 6).scale(1.5, .9, .6), new T.ConeGeometry(.22, .4, 4).rotateZ(PI / 2).translate(-.6, 0, 0)]);
  const FN = 34, fish = k.inst(fishG, L(0xffffff), FN), fd = [];
  const fishC = [0xffd23f, 0xff7b54, 0x7ae7ff, 0xff9ecd, 0xb8f36b];
  for (let i = 0; i < FN; i++) { const sch = i % 4; fd.push({ r: 14 + sch * 2 + rnd() * 1.5, y: 5 + sch * .9 + rnd() * .8, ph: sch * 1.6 + rnd() * .5, sp: (.12 + sch * .02) * (sch % 2 ? 1 : -1), s: .6 + rnd() * .5 }); k.color(fish, i, fishC[sch % 5]); }
  k.ups.push(function (t) {
    for (let i = 0; i < FN; i++) {
      const f = fd[i], a = f.ph + t * f.sp, x = Math.cos(a) * f.r, z = Math.sin(a) * f.r * .32 - 13;
      k.place(fish, i, x, f.y + Math.sin(t * 2 + i) * .2, z, f.s, f.s, f.s, 0, -a + (f.sp > 0 ? -PI / 2 : PI / 2), Math.sin(t * 8 + i) * .1);
    }
    fish.instanceMatrix.needsUpdate = true;
  });

  /* 조개, 불가사리, 소라 */
  const starG = new T.ExtrudeGeometry(k.starShape(.35, .15), { depth: .06, bevelEnabled: false }); starG.rotateX(-PI / 2);
  const sstar = k.inst(starG, L(0xffffff), 14);
  k.scatter(14, 5, 20).forEach(function (p, i) { k.place(sstar, i, p[0], .02, p[1], 1, 1, 1, 0, rnd() * PI, 0); k.color(sstar, i, [0xff8a3d, 0xff5e78, 0xffc94d][i % 3]); });
  const clamG = new T.SphereGeometry(.5, 12, 6, 0, PI * 2, 0, PI / 2);
  const clamTop = k.inst(clamG, L(0xf9c6dc), 6), clamBot = k.inst(clamG, L(0xf3a9c8), 6), pearl = k.inst(new T.SphereGeometry(.14, 10, 8), new T.MeshLambertMaterial({ color: 0xffffff, emissive: 0x555555 }), 6);
  k.scatter(6, 6, 16).forEach(function (p, i) {
    const r = rnd() * PI; k.place(clamBot, i, p[0], .02, p[1], 1, .35, 1, PI, r, 0); k.place(clamTop, i, p[0], .05, p[1], 1, .5, 1, -.7, r, 0);
    k.place(pearl, i, p[0], .14, p[1], 1, 1, 1);
  });
  /* 보물 상자 (오른쪽 뒤) */
  const chest = new T.Group(); chest.position.set(9.5, 0, -8); chest.rotation.y = -.5; k.root.add(chest);
  k.mesh(new T.BoxGeometry(1.8, 1, 1.1), L(0x8b5a2b), 0, .5, 0, chest);
  const lid = k.mesh(new T.CylinderGeometry(.55, .55, 1.8, 12, 1, false, 0, PI), L(0x9b6a35), 0, 1, 0, chest); lid.rotation.z = PI / 2; lid.rotation.y = PI / 2;
  [-.7, .7].forEach(function (x) { k.mesh(new T.BoxGeometry(.12, 1.05, 1.15), L(0xffc94d), x, .52, 0, chest); });
  for (let i = 0; i < 9; i++) k.mesh(new T.CylinderGeometry(.13, .13, .06, 10), B(0xffcf3a), (rnd() - .5) * 2.2, .05, .8 + rnd() * .7, chest);
  const glint = new T.Sprite(new T.SpriteMaterial({ map: k.dotTex(), color: 0xffe28a, transparent: true, opacity: .8, depthWrite: false, blending: T.AdditiveBlending }));
  glint.position.set(0, 1.3, .2); glint.scale.set(1.6, 1.6, 1); chest.add(glint);
  /* 닻 (왼쪽 뒤) */
  const anc = new T.Group(); anc.position.set(-10, 0, -7); anc.rotation.set(0, .4, .35); k.root.add(anc);
  const ironM = L(0x56677a);
  k.mesh(new T.CylinderGeometry(.12, .12, 3, 8), ironM, 0, 1.6, 0, anc);
  k.mesh(new T.TorusGeometry(.3, .08, 6, 12), ironM, 0, 3.3, 0, anc);
  const arm = k.mesh(new T.TorusGeometry(.9, .11, 6, 16, PI), ironM, 0, .5, 0, anc); arm.rotation.z = PI;
  k.mesh(new T.BoxGeometry(1.2, .14, .14), ironM, 0, 2.6, 0, anc);

  /* 물방울 */
  k.particles({ n: 260, size: .32, tex: k.dotTex(true), color: 0xe6fbff, dir: 1, v: [.6, 1.4], y0: 0, y1: 16, sway: .5 });
  k.particles({ n: 160, size: .12, color: 0xffffff, dir: -1, v: [.05, .15], y0: .2, y1: 12, sway: .2, opacity: .7 });

  /* 깜짝 장면: 고래 */
  const whale = new T.Group(), wM = L(0x3b6fa0, { fog: false }), bellyM = L(0xd7e8f5, { fog: false });
  k.mesh(new T.SphereGeometry(1, 20, 14), wM, 0, 0, 0, whale).scale.set(3.4, 1.25, 1.3);
  k.mesh(new T.SphereGeometry(1, 16, 10), bellyM, .3, -.45, 0, whale).scale.set(2.8, .8, 1.05);
  const tail = new T.Group(); tail.position.set(-3.2, .1, 0); whale.add(tail);
  k.mesh(new T.CylinderGeometry(.25, .55, 1.4, 8), wM, -.5, 0, 0, tail).rotation.z = PI / 2;
  const fl = new T.Shape(); fl.moveTo(0, 0); fl.quadraticCurveTo(-.6, 1.2, -1.2, 1.3); fl.quadraticCurveTo(-.7, .4, -.9, 0); fl.quadraticCurveTo(-.7, -.4, -1.2, -1.3); fl.quadraticCurveTo(-.6, -1.2, 0, 0);
  const flk = k.mesh(new T.ShapeGeometry(fl), new T.MeshLambertMaterial({ color: 0x3b6fa0, side: T.DoubleSide, fog: false }), -1.1, 0, 0, tail); flk.rotation.x = PI / 2;
  const fin = k.mesh(new T.SphereGeometry(1, 10, 6), wM, .8, -.7, .9, whale); fin.scale.set(.8, .15, .4); fin.rotation.set(.5, 0, -.4);
  [-1, 1].forEach(function (z) { k.mesh(new T.SphereGeometry(.12, 8, 6), B(0x0f2238, { fog: false }), 2.3, .15, z * 1.02, whale); });
  whale.scale.set(1.3, 1.3, 1.3);
  k.flyer(whale, { y: 9.5, z: -30, dur: 22, gap: [28, 44], first: 8, bob: .6, bobF: .8, anim: function (t) { tail.rotation.y = Math.sin(t * 2.2) * .35; } });
  return k.finish();
}
