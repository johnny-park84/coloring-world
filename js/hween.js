/* TV: 할로윈 파티 배경 (무섭지 않고 귀엽게)
 * 보랏빛 저녁 하늘과 웃는 달님, 웃는 호박등과 둥실둥실 꼬마 유령, 막대사탕과 캔디콘,
 * 주황 보라 꼬마전구 줄, 뒤쪽의 작은 보라색 과자집, 꼬마 마녀가 나와 인사하는 마녀의 집, 떠다니는 반짝이,
 * 보글보글 마법 솥, 꼬리를 살랑이는 까만 고양이, 둥실둥실 호박 풍선,
 * 가끔 사탕 바구니를 든 아이들이 걸어 나와 가운데서 인사하고 지나가요. 가끔 웃는 꼬마 박쥐들이 파닥파닥 날아가요. */
function buildHween(T, sc) {
  const OR = 0xff9a3c, PU = 0x9b6dff, LI = 0x9be15d, PK = 0xff8fc7, YE = 0xffd93d;
  const k = themeKit(T, sc, {
    seed: 31, sky: [[0, '#4b3a8f'], [.45, '#8a62c9'], [.8, '#f3a0b8'], [1, '#ffd29a']],
    fog: [0xcaa6e0, 36, 90], hemi: [0xfff1e6, 0x8a74b8, .78], sun: [0xffe2c4, .3],
    confetti: [OR, PU, LI, YE, PK, 0xffffff]
  });
  const PI = k.PI, rnd = k.rnd, L = k.L, B = k.B;
  const dark = B(0x3b2d5c, { fog: false }), blush = B(0xffa3c8, { fog: false });

  /* 바닥: 부드러운 풀밭, 주황과 보라 낙엽 */
  k.mesh(new T.CircleGeometry(60, 64), L(0x8fd18a), 0, 0, 0).rotation.x = -PI / 2;
  k.hills(0x7fbf86, [[-34, -46, 17], [0, -54, 22], [34, -46, 16], [-54, -24, 13], [54, -26, 13]]);
  const LN = 70, leaf = k.inst(new T.CircleGeometry(.28, 6), L(0xffffff, { side: T.DoubleSide }), LN);
  k.scatter(LN, 4, 24).forEach(function (p, i) { k.place(leaf, i, p[0], .03, p[1], 1, 1, 1, -PI / 2, 0, rnd() * 6); k.color(leaf, i, [OR, PU, YE, PK][i % 4]); });

  /* 웃는 달님 */
  const moon = new T.Group(); moon.position.set(-3, 15.5, -50); k.root.add(moon);
  k.mesh(new T.CircleGeometry(5, 32), B(0xfff3b0, { fog: false }), 0, 0, 0, moon);
  k.mesh(new T.CircleGeometry(7, 32), B(0xfff3b0, { fog: false, transparent: true, opacity: .25 }), 0, 0, -.1, moon);
  k.mesh(new T.CircleGeometry(.45, 12), dark, -1.6, .8, .05, moon); k.mesh(new T.CircleGeometry(.45, 12), dark, 1.6, .8, .05, moon);
  k.mesh(new T.TorusGeometry(1.3, .22, 6, 20, PI), dark, 0, -.4, .05, moon).rotation.z = PI;
  k.mesh(new T.CircleGeometry(.7, 12), blush, -2.7, -.6, .04, moon); k.mesh(new T.CircleGeometry(.7, 12), blush, 2.7, -.6, .04, moon);
  /* 작은 별 */
  k.stars(50, 12, .3);

  /* 뒤쪽 보라색 과자집 */
  const house = new T.Group(); house.position.set(-14, 0, -28); k.root.add(house);
  k.mesh(new T.BoxGeometry(6, 5, 4.5), L(0xb18cff), 0, 2.5, 0, house);
  const roof = k.mesh(new T.ConeGeometry(4.8, 3.6, 4), L(0x6c4bc7), 0, 6.8, 0, house); roof.rotation.y = PI / 4;
  const tower = k.mesh(new T.CylinderGeometry(1.1, 1.1, 6.5, 12), L(0xc7a6ff), 2.6, 3.3, 1, house);
  k.mesh(new T.ConeGeometry(1.5, 2.6, 12), L(0x6c4bc7), 2.6, 7.8, 1, house);
  const winM = B(0xffc266);
  [[-1.5, 3, 2.26], [1, 3, 2.26], [2.6, 5, 2.12]].forEach(function (p) { k.mesh(new T.CircleGeometry(.6, 16), winM, p[0], p[1], p[2], house); });
  k.mesh(new T.PlaneGeometry(1.3, 2), B(0x7a4a2a), -.2, 1, 2.26, house);
  [0xff8fc7, 0x9be15d, 0xffd93d, 0xff9a3c].forEach(function (c, i) { k.mesh(new T.SphereGeometry(.3, 10, 8), L(c), -2.7 + i * 1.8, 5.05, 2.3, house); });


  /* 마녀의 집: 오른쪽 뒤. 문이 열리면 꼬마 마녀가 나와서 손을 흔들고 다시 들어가요 */
  const wh = new T.Group(); wh.position.set(9.5, 0, -22); wh.rotation.y = -.22; wh.scale.set(1.15, 1.15, 1.15); k.root.add(wh);
  k.mesh(new T.BoxGeometry(5.2, 4.2, 4), L(0xa8e6c1), 0, 2.1, 0, wh);
  /* 지붕은 커다란 마녀 모자: 넓은 챙, 노란 띠와 별 장식, 끝이 살짝 꺾인 뾰족 모자. 모자 끝에서 알록달록 반짝 연기 */
  const hatRoofM = L(0x5b3fa0);
  k.mesh(new T.CylinderGeometry(4.1, 4.1, .3, 28), hatRoofM, 0, 4.35, 0, wh);
  const crown = new T.Group(); crown.position.set(0, 4.5, 0); crown.rotation.z = -.08; wh.add(crown);
  k.mesh(new T.CylinderGeometry(1.6, 2.6, 2.2, 24), hatRoofM, 0, 1.1, 0, crown);
  k.mesh(new T.CylinderGeometry(2.62, 2.66, .5, 24), L(0xffd93d), 0, .3, 0, crown);
  const buckle = k.mesh(new T.ShapeGeometry(k.starShape(.45, .2, 5)), B(0xff9a3c), 0, .32, 2.68, crown);
  const tipA = new T.Group(); tipA.position.set(0, 2.2, 0); crown.add(tipA);
  k.mesh(new T.CylinderGeometry(.9, 1.6, 1.6, 20), hatRoofM, 0, .8, 0, tipA);
  const tipB = new T.Group(); tipB.position.set(0, 1.6, 0); tipB.rotation.z = -.7; tipA.add(tipB);
  k.mesh(new T.ConeGeometry(.9, 1.9, 20), hatRoofM, 0, .95, 0, tipB);
  const tipBall = k.mesh(new T.SphereGeometry(.32, 10, 8), L(0xffd93d), 0, 1.95, 0, tipB);
  const puffM = [], puffs = [];
  for (let i = 0; i < 4; i++) { const m = new T.MeshLambertMaterial({ color: [0xd9c2ff, 0xbfe9c9, 0xffd0e6, 0xfff3a3][i], transparent: true, opacity: 0 }); puffM.push(m); puffs.push(k.mesh(new T.SphereGeometry(.3, 10, 8), m, 0, -9, 0, wh)); }
  const tipW = new T.Vector3();
  k.mesh(new T.CircleGeometry(.55, 16), B(0xffc266), 1.5, 2.8, 2.02, wh);
  k.mesh(new T.RingGeometry(.55, .7, 16), L(0x5b3fa0), 1.5, 2.8, 2.03, wh);
  /* 문간(어두운 안쪽)과 경첩에 달린 문 */
  k.mesh(new T.PlaneGeometry(1.5, 2.3), B(0x4a2f6b), -.7, 1.15, 2.01, wh);
  const hinge = new T.Group(); hinge.position.set(-1.45, 0, 2.04); wh.add(hinge);
  const doorM = L(0xff9a3c);
  k.mesh(new T.BoxGeometry(1.5, 2.3, .1), doorM, .75, 1.15, 0, hinge);
  k.mesh(new T.SphereGeometry(.09, 8, 6), L(0xffd93d), 1.25, 1.15, .08, hinge);
  k.mesh(new T.CircleGeometry(.22, 5), B(0xffd93d), .75, 1.8, .06, hinge);
  /* 꼬마 마녀 */
  const wi = new T.Group(); wh.add(wi);
  const skin = L(0xffe0c7), dress = L(0x8b5cf6), hatM = L(0x6d28d9);
  k.mesh(new T.ConeGeometry(.55, 1.1, 14), dress, 0, .55, 0, wi);
  k.mesh(new T.SphereGeometry(.38, 14, 10), skin, 0, 1.38, 0, wi);
  [-1, 1].forEach(function (d) { k.mesh(new T.SphereGeometry(.2, 8, 6), L(0xff9a3c), d * .3, 1.3, -.1, wi); });
  k.mesh(new T.CylinderGeometry(.62, .62, .06, 18), hatM, 0, 1.66, 0, wi);
  const wcone = k.mesh(new T.ConeGeometry(.34, .9, 14), hatM, 0, 2.12, 0, wi); wcone.rotation.z = .25;
  k.mesh(new T.CylinderGeometry(.35, .35, .1, 14), L(0xffd93d), 0, 1.74, 0, wi);
  k.mesh(new T.SphereGeometry(.06, 6, 5), dark, -.13, 1.42, .35, wi); k.mesh(new T.SphereGeometry(.06, 6, 5), dark, .13, 1.42, .35, wi);
  k.mesh(new T.SphereGeometry(.07, 6, 5), blush, -.24, 1.3, .3, wi); k.mesh(new T.SphereGeometry(.07, 6, 5), blush, .24, 1.3, .3, wi);
  k.mesh(new T.TorusGeometry(.08, .025, 5, 10, PI), dark, 0, 1.3, .36, wi).rotation.z = PI;
  const armL = new T.Group(); armL.position.set(-.3, 1.0, 0); wi.add(armL); k.mesh(new T.CylinderGeometry(.07, .07, .5, 6), dress, 0, -.22, 0, armL); k.mesh(new T.SphereGeometry(.09, 6, 5), skin, 0, -.48, 0, armL); armL.rotation.z = -.3;
  const armR = new T.Group(); armR.position.set(.3, 1.0, 0); wi.add(armR); k.mesh(new T.CylinderGeometry(.07, .07, .5, 6), dress, 0, -.22, 0, armR); k.mesh(new T.SphereGeometry(.09, 6, 5), skin, 0, -.48, 0, armR);
  k.mesh(new T.CylinderGeometry(.025, .025, .5, 5), L(0x8a5a3c), 0, -.6, .15, armR).rotation.x = 1.2;
  const wstar = k.mesh(new T.SphereGeometry(.09, 6, 5), B(0xffe066, { fog: false }), 0, -.75, .38, armR);
  const DZ0 = 1.3, DZ1 = 4.4, CYC = 17; wi.scale.set(1.3, 1.3, 1.3);
  const ease = function (a) { a = Math.max(0, Math.min(1, a)); return a * a * (3 - 2 * a); };
  k.ups.push(function (t) {
    const p = t % CYC;
    /* 문: 0~1초 열기, 8~9초 닫기 */
    hinge.rotation.y = -1.7 * (p < 1 ? ease(p) : p < 8 ? 1 : p < 9 ? 1 - ease(p - 8) : 0);
    let z = DZ0, face = 0, wave = 0, walk = 0;
    if (p < 1 || p >= 8.6) { wi.visible = false; } else {
      wi.visible = true;
      if (p < 2.4) { z = DZ0 + (DZ1 - DZ0) * ease((p - 1) / 1.4); walk = 1; }
      else if (p < 6.4) { z = DZ1; wave = 1; }
      else if (p < 6.8) { z = DZ1; face = ease((p - 6.4) / .4) * PI; }
      else { z = DZ1 - (DZ1 - DZ0) * ease((p - 6.8) / 1.6); face = PI; walk = 1; }
    }
    wi.position.set(-.7, walk ? Math.abs(Math.sin(t * 9)) * .12 : (wave ? Math.abs(Math.sin(t * 4)) * .08 : 0), z);
    wi.rotation.y = face; wi.rotation.z = walk ? Math.sin(t * 9) * .08 : 0;
    armR.rotation.z = wave ? 2.4 + Math.sin(t * 9) * .45 : .3; armR.rotation.x = 0;
    armL.rotation.z = wave ? -.5 + Math.sin(t * 4) * .1 : -.3;
    wstar.scale.setScalar(wave ? 1 + Math.abs(Math.sin(t * 9)) * .9 : 1);
    /* 모자 끝에서 알록달록 반짝 연기 */
    tipB.rotation.z = -.7 + Math.sin(t * 1.5) * .08;
    tipW.set(0, 0, 0); tipBall.localToWorld(tipW); wh.worldToLocal(tipW);
    for (let i = 0; i < puffs.length; i++) { const f = ((t * .45 + i / puffs.length) % 1); puffs[i].position.set(tipW.x + .3 + f * .8 + Math.sin(f * 6 + i) * .25, tipW.y + .2 + f * 2, tipW.z); puffs[i].scale.setScalar(.5 + f * 1.2); puffM[i].opacity = .8 * (1 - f); }
  });

  /* 웃는 호박등 */
  const pumpM = L(OR), stemM = L(0x5c9e3c), glowM = B(0xffe08a);
  const pumps = [];
  function pumpkin(x, z, s) {
    const g = new T.Group(); g.position.set(x, 0, z); g.scale.set(s, s, s); k.root.add(g);
    [-.42, 0, .42].forEach(function (dx) { const m = k.mesh(new T.SphereGeometry(.62, 16, 12), pumpM, dx, .6, 0, g); m.scale.set(.75, .9, 1); });
    k.mesh(new T.CylinderGeometry(.08, .12, .35, 8), stemM, 0, 1.25, 0, g).rotation.z = .3;
    const leafM = k.mesh(new T.SphereGeometry(.2, 8, 6), stemM, .22, 1.25, 0, g); leafM.scale.set(1.3, .4, .8);
    const face = new T.Group(); face.position.set(0, .62, .6); g.add(face);
    const eyeG = new T.CircleGeometry(.14, 3);
    [-.28, .28].forEach(function (ex) { const e = k.mesh(eyeG, glowM, ex, .15, 0, face); e.rotation.z = PI / 2; });
    k.mesh(new T.TorusGeometry(.3, .07, 6, 14, PI), glowM, 0, -.08, 0, face).rotation.z = PI;
    k.mesh(new T.CircleGeometry(.12, 10), blush, -.5, -.05, -.02, face); k.mesh(new T.CircleGeometry(.12, 10), blush, .5, -.05, -.02, face);
    g.lookAt(0, 0, 30); g.rotation.x = 0;
    pumps.push(g); return g;
  }
  [[-9, -6, 1.4], [9.5, -5.5, 1.3], [-15, -13, 1.6], [15.5, -12, 1.5], [-4.5, -16, 1.1], [5, -17.5, 1.2], [-18.5, -3, 1.2], [19, -2.5, 1.3], [-11.5, 5.5, 1], [12, 6, 1.05]].forEach(function (p) { pumpkin(p[0], p[1], p[2]); });

  /* 둥실둥실 꼬마 유령 */
  const ghostM = L(0xffffff, { transparent: true, opacity: .95 }), ghosts = []; ghostM.emissive.setHex(0x6a6a7a);
  function ghost(x, y, z, s) {
    const g = new T.Group(); g.position.set(x, y, z); g.scale.set(s, s, s); k.root.add(g);
    k.mesh(new T.SphereGeometry(.7, 16, 12), ghostM, 0, .5, 0, g);
    k.mesh(new T.CylinderGeometry(.7, .85, .9, 16, 1, true), ghostM, 0, -.05, 0, g);
    [-.55, -.18, .18, .55].forEach(function (dx) { k.mesh(new T.SphereGeometry(.24, 8, 6), ghostM, dx, -.5, .25, g); });
    k.mesh(new T.SphereGeometry(.11, 8, 6), dark, -.24, .62, .63, g); k.mesh(new T.SphereGeometry(.11, 8, 6), dark, .24, .62, .63, g);
    k.mesh(new T.CircleGeometry(.12, 10), blush, -.42, .42, .62, g).rotation.y = -.4; k.mesh(new T.CircleGeometry(.12, 10), blush, .42, .42, .62, g).rotation.y = .4;
    k.mesh(new T.SphereGeometry(.09, 8, 6), dark, 0, .4, .66, g).scale.set(1, .7, .5);
    ghosts.push({ g: g, y: y, ph: rnd() * 6, x: x, z: z }); return g;
  }
  [[-6, 4.5, -10, 1.2], [2, 6, -9, 1.1], [-17, 6, -20, 1.4], [21, 6, -13, 1.3], [-9, 7.5, -26, 1.2]].forEach(function (p) { ghost(p[0], p[1], p[2], p[3]); });

  /* 막대사탕과 캔디콘 */
  const swirlTex = k.canvasTex(128, 128, function (x, w, h) { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.strokeStyle = '#b37bff'; x.lineWidth = 12; x.beginPath(); for (let a = 0; a < 18; a += .2) { const r = a * 3.4; x.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } x.stroke(); });
  [[-14.5, -4], [15, -4], [-3, -11.5], [3.4, -12]].forEach(function (p, i) {
    k.mesh(new T.CylinderGeometry(.07, .07, 2.4, 6), L(0xffffff), p[0], 1.2, p[1]);
    const d = k.mesh(new T.CylinderGeometry(.75, .75, .18, 24), new T.MeshLambertMaterial({ map: swirlTex }), p[0], 2.7, p[1]); d.rotation.x = PI / 2;
  });
  const CN = 14, cc1 = k.inst(new T.CylinderGeometry(.18, .34, .3, 10), L(0xffd93d), CN), cc2 = k.inst(new T.CylinderGeometry(.08, .18, .28, 10), L(0xff9a3c), CN), cc3 = k.inst(new T.ConeGeometry(.08, .2, 10), L(0xffffff), CN);
  k.scatter(CN, 6, 20).forEach(function (p, i) { k.place(cc1, i, p[0], .15, p[1], 1, 1, 1); k.place(cc2, i, p[0], .44, p[1], 1, 1, 1); k.place(cc3, i, p[0], .68, p[1], 1, 1, 1); });

  /* 주황 보라 꼬마전구 줄 */
  const poleM = L(0x6c4bc7), bulbs = [];
  [[-12, -14, 12, -14], [-20, -8, -12, -14], [20, -8, 12, -14]].forEach(function (s) {
    k.mesh(new T.CylinderGeometry(.12, .12, 6, 8), poleM, s[0], 3, s[1]); k.mesh(new T.CylinderGeometry(.12, .12, 6, 8), poleM, s[2], 3, s[3]);
    const n = 14; for (let i = 1; i < n; i++) { const t = i / n, x = s[0] + (s[2] - s[0]) * t, z = s[1] + (s[3] - s[1]) * t, y = 5.8 - Math.sin(t * PI) * 1.2;
      const m = B(i % 2 ? OR : PU); bulbs.push(m); k.mesh(new T.SphereGeometry(.2, 8, 6), m, x, y, z); }
  });

  /* 떠다니는 반짝이 */
  const PN = k.LITE ? 40 : 90, ppos = new Float32Array(PN * 3), pcol = new Float32Array(PN * 3), pd = [];
  for (let i = 0; i < PN; i++) { ppos[i * 3] = (rnd() - .5) * 40; ppos[i * 3 + 1] = rnd() * 12; ppos[i * 3 + 2] = (rnd() - .5) * 30 - 4; pd.push({ v: .25 + rnd() * .4, ph: rnd() * 6 }); k.C.setHex([OR, PU, LI, YE][i % 4]); pcol[i * 3] = k.C.r; pcol[i * 3 + 1] = k.C.g; pcol[i * 3 + 2] = k.C.b; }
  const pgeo = new T.BufferGeometry(); pgeo.setAttribute('position', new T.BufferAttribute(ppos, 3)); pgeo.setAttribute('color', new T.BufferAttribute(pcol, 3));
  const ppts = new T.Points(pgeo, new T.PointsMaterial({ size: .3, map: k.dotTex(), vertexColors: true, transparent: true, depthWrite: false, opacity: .9 }));
  ppts.frustumCulled = false; k.root.add(ppts);

  k.ups.push(function (t, dt) {
    for (let i = 0; i < ghosts.length; i++) { const q = ghosts[i]; q.g.position.y = q.y + Math.sin(t * 1.4 + q.ph) * .5; q.g.position.x = q.x + Math.sin(t * .5 + q.ph) * 1.5; q.g.rotation.z = Math.sin(t * 1.4 + q.ph) * .08; }
    for (let i = 0; i < pumps.length; i++) { const s = 1 + Math.sin(t * 2 + i) * .02; pumps[i].children[0].scale.y = .9 * s; }
    for (let i = 0; i < bulbs.length; i++) { const on = (Math.floor(t * 2) + i) % 3 !== 0; bulbs[i].color.setHex(i % 2 ? (on ? OR : 0xc06a2a) : (on ? PU : 0x6a4aa8)); }
    winM.color.setHex(Math.sin(t * 3) > -.6 ? 0xffc266 : 0xffe1a8);
    for (let i = 0; i < PN; i++) { const j = i * 3; ppos[j + 1] += pd[i].v * dt; ppos[j] += Math.sin(t * .8 + pd[i].ph) * dt * .4; if (ppos[j + 1] > 13) { ppos[j + 1] = 0; ppos[j] = (rnd() - .5) * 40; } }
    pgeo.attributes.position.needsUpdate = true;
  });


  /* 보글보글 마법 솥: 연두색 물약에서 방울이 퐁퐁 */
  const cau = new T.Group(); cau.position.set(-1.5, 0, -19.5); k.root.add(cau);
  const cauM = L(0x3b2d5c);
  const pot = k.mesh(new T.SphereGeometry(1.3, 20, 14, 0, PI * 2, PI * .3, PI * .7), cauM, 0, 1.25, 0, cau); pot.material.side = T.DoubleSide;
  k.mesh(new T.TorusGeometry(1.15, .14, 8, 24), cauM, 0, 1.8, 0, cau).rotation.x = PI / 2;
  const brew = k.mesh(new T.CircleGeometry(1.1, 24), B(0x9be15d), 0, 1.78, 0, cau); brew.rotation.x = -PI / 2;
  [-1, 1].forEach(function (d) { k.mesh(new T.CylinderGeometry(.12, .12, .5, 6), cauM, d * .8, .2, .5, cau); k.mesh(new T.CylinderGeometry(.12, .12, .5, 6), cauM, d * .8, .2, -.5, cau); });
  const fireM = B(0xffb347); [-.4, 0, .4].forEach(function (d, i) { const f = k.mesh(new T.ConeGeometry(.22, .6, 8), fireM, d, .15, .9, cau); f.userData.i = i; });
  const bub = [], bubM = [0x9be15d, 0xc6f68d, 0xb37bff, 0xff8fc7].map(function (c) { return new T.MeshLambertMaterial({ color: c, transparent: true, opacity: .9 }); });
  for (let i = 0; i < 7; i++) bub.push({ m: k.mesh(new T.SphereGeometry(.18, 10, 8), bubM[i % 4], 0, -9, 0, cau), ph: i / 7, dx: (rnd() - .5) * 1.2, dz: (rnd() - .5) * 1.2 });

  /* 꼬리를 살랑이는 까만 고양이 (과자집 앞에 앉아 있어요) */
  const cat = new T.Group(); cat.position.set(-10.5, 0, -24.5); cat.rotation.y = .5; k.root.add(cat);
  const catM = L(0x3b2d5c);
  const cb = k.mesh(new T.SphereGeometry(.7, 14, 10), catM, 0, .7, 0, cat); cb.scale.set(.9, 1.1, .8);
  k.mesh(new T.SphereGeometry(.5, 14, 10), catM, 0, 1.75, .1, cat);
  [-1, 1].forEach(function (d) { const e = k.mesh(new T.ConeGeometry(.18, .38, 6), catM, d * .28, 2.2, .1, cat); e.rotation.z = -d * .3;
    k.mesh(new T.SphereGeometry(.1, 8, 6), B(0xc6f68d, { fog: false }), d * .18, 1.82, .54, cat); k.mesh(new T.SphereGeometry(.05, 6, 5), dark, d * .18, 1.82, .62, cat);
    k.mesh(new T.SphereGeometry(.08, 6, 5), blush, d * .32, 1.65, .5, cat); });
  k.mesh(new T.TorusGeometry(.42, .07, 6, 20), L(0xff9a3c), 0, 1.35, .05, cat).rotation.x = PI / 2.4;
  const tail = new T.Group(); tail.position.set(0, .35, -.55); cat.add(tail);
  const tailSeg = []; let tp = tail;
  for (let i = 0; i < 6; i++) { const g = new T.Group(); g.position.set(0, i ? .28 : 0, 0); tp.add(g); k.mesh(new T.SphereGeometry(.12 - i * .008, 8, 6), catM, 0, .14, 0, g); tailSeg.push(g); tp = g; }

  /* 둥실둥실 호박 풍선 */
  const balloons = [];
  [[-16.5, -13, OR], [-14, -12.5, PU], [16, -11, PU], [18.5, -10.5, OR], [3, -26, OR]].forEach(function (p, i) {
    const g = new T.Group(); g.position.set(p[0], 0, p[1]); k.root.add(g);
    const bl = k.mesh(new T.SphereGeometry(.75, 16, 12), L(p[2]), 0, 4.6, 0, g); bl.scale.set(1, .9, 1);
    k.mesh(new T.CylinderGeometry(.01, .01, 3.9, 4), L(0xffffff), 0, 1.95, 0, g);
    if (p[2] === OR) { k.mesh(new T.CircleGeometry(.11, 3), dark, -.25, 4.75, .72, g).rotation.z = PI / 2; k.mesh(new T.CircleGeometry(.11, 3), dark, .25, 4.75, .72, g).rotation.z = PI / 2; k.mesh(new T.TorusGeometry(.2, .05, 5, 12, PI), dark, 0, 4.5, .72, g).rotation.z = PI; }
    else { k.mesh(new T.SphereGeometry(.09, 6, 5), B(0xffffff, { fog: false }), -.22, 4.75, .68, g); k.mesh(new T.SphereGeometry(.09, 6, 5), B(0xffffff, { fog: false }), .22, 4.75, .68, g); }
    balloons.push({ g: g, ph: i * 1.3 });
  });

  /* 사탕 바구니를 든 아이들: 화면 밖에서 걸어 들어와 가운데서 인사하고 반대쪽으로 나가요 */
  const kids = [];
  const skinK = L(0xffe0c7);
  function bucket(parent) { const g = new T.Group(); g.position.set(.45, .55, .2); parent.add(g);
    k.mesh(new T.CylinderGeometry(.3, .24, .4, 14), L(OR), 0, 0, 0, g);
    k.mesh(new T.TorusGeometry(.26, .03, 5, 16, PI), L(0x5c9e3c), 0, .2, 0, g);
    k.mesh(new T.CircleGeometry(.05, 3), B(0x3b2d5c), -.1, .05, .31, g); k.mesh(new T.CircleGeometry(.05, 3), B(0x3b2d5c), .1, .05, .31, g);
    [[0xff8fc7, -.1], [0xffd93d, .05], [0x9be15d, .15]].forEach(function (q) { k.mesh(new T.SphereGeometry(.09, 6, 5), L(q[0]), q[1], .23, 0, g); });
    return g; }
  function face(parent, y, z) { k.mesh(new T.SphereGeometry(.05, 6, 5), dark, -.11, y, z, parent); k.mesh(new T.SphereGeometry(.05, 6, 5), dark, .11, y, z, parent);
    k.mesh(new T.SphereGeometry(.06, 6, 5), blush, -.2, y - .1, z - .03, parent); k.mesh(new T.SphereGeometry(.06, 6, 5), blush, .2, y - .1, z - .03, parent);
    k.mesh(new T.TorusGeometry(.06, .02, 5, 10, PI), dark, 0, y - .1, z + .01, parent).rotation.z = PI; }
  function kid(type) {
    const g = new T.Group(); g.visible = false; k.root.add(g); const body = new T.Group(); g.add(body);
    let wave;
    if (type === 0) { /* 유령 옷 */
      const gm = L(0xffffff); gm.emissive.setHex(0x555566);
      k.mesh(new T.SphereGeometry(.5, 14, 10), gm, 0, 1.45, 0, body); k.mesh(new T.CylinderGeometry(.5, .68, 1.2, 14), gm, 0, .75, 0, body);
      face(body, 1.5, .48);
    } else if (type === 1) { /* 호박 옷 */
      const pb = k.mesh(new T.SphereGeometry(.62, 14, 10), L(OR), 0, .75, 0, body); pb.scale.set(1, .85, .9);
      k.mesh(new T.CylinderGeometry(.12, .12, .3, 8), skinK, -.2, .12, 0, body); k.mesh(new T.CylinderGeometry(.12, .12, .3, 8), skinK, .2, .12, 0, body);
      k.mesh(new T.SphereGeometry(.38, 14, 10), skinK, 0, 1.6, 0, body); k.mesh(new T.SphereGeometry(.4, 12, 8, 0, PI * 2, 0, PI * .5), L(0x5c9e3c), 0, 1.68, 0, body);
      k.mesh(new T.ConeGeometry(.06, .3, 6), L(0x5c9e3c), 0, 2.12, 0, body); face(body, 1.62, .37);
    } else { /* 고양이 옷 */
      const cm = L(0x6c4bc7);
      k.mesh(new T.CylinderGeometry(.35, .45, 1.1, 12), cm, 0, .65, 0, body); k.mesh(new T.SphereGeometry(.38, 14, 10), skinK, 0, 1.55, 0, body);
      k.mesh(new T.SphereGeometry(.4, 12, 8, 0, PI * 2, 0, PI * .45), cm, 0, 1.6, 0, body);
      [-1, 1].forEach(function (d) { const e = k.mesh(new T.ConeGeometry(.13, .3, 6), cm, d * .22, 1.98, 0, body); e.rotation.z = -d * .3; k.mesh(new T.ConeGeometry(.07, .16, 6), L(0xff8fc7), d * .22, 1.96, .05, body).rotation.z = -d * .3; });
      const tl = k.mesh(new T.TorusGeometry(.35, .06, 6, 12, PI * 1.2), cm, 0, .55, -.45, body); tl.rotation.y = PI / 2; face(body, 1.55, .37);
    }
    wave = new T.Group(); wave.position.set(type === 0 ? -.62 : type === 1 ? -.6 : -.42, 1.1, 0); body.add(wave);
    k.mesh(new T.CylinderGeometry(.08, .08, .5, 6), type === 0 ? L(0xffffff) : type === 1 ? L(OR) : L(0x6c4bc7), 0, -.22, 0, wave); k.mesh(new T.SphereGeometry(.11, 8, 6), type === 0 ? L(0xffffff) : skinK, 0, -.5, 0, wave);
    bucket(body);
    g.scale.set(1.35, 1.35, 1.35);
    kids.push({ g: g, body: body, arm: wave });
  }
  kid(0); kid(1); kid(2);
  let kidNext = 12, kidT0 = -1;
  const KX = [-2.6, 0, 2.6], KZ = 4.5;

  k.ups.push(function (t, dt) {
    /* 솥 */
    brew.scale.setScalar(1 + Math.sin(t * 3) * .03);
    for (let i = 0; i < bub.length; i++) { const q = bub[i], f = (t * .5 + q.ph) % 1; q.m.position.set(q.dx * (1 - f * .5), 1.8 + f * 1.8, q.dz * (1 - f * .5)); q.m.scale.setScalar(.5 + f); q.m.material.opacity = .9 * (1 - f); }
    cau.children.forEach(function (m) { if (m.userData.i !== undefined) m.scale.y = 1 + Math.sin(t * 12 + m.userData.i * 2) * .25; });
    /* 고양이 꼬리 */
    for (let i = 0; i < tailSeg.length; i++) { tailSeg[i].rotation.x = -.25 - Math.sin(t * 2.2) * .05; tailSeg[i].rotation.z = Math.sin(t * 2.2 - i * .5) * .25; }
    /* 풍선 */
    for (let i = 0; i < balloons.length; i++) { const b = balloons[i]; b.g.rotation.z = Math.sin(t * 1.1 + b.ph) * .06; b.g.position.y = Math.sin(t * 1.3 + b.ph) * .15; }
    /* 아이들 행진: 4초 걸어 들어오기, 4초 인사, 4초 걸어 나가기 */
    if (kidT0 < 0 && t > kidNext) kidT0 = t;
    if (kidT0 >= 0) {
      const e = t - kidT0;
      for (let i = 0; i < kids.length; i++) {
        const q = kids[i], de = e - i * .35; let x, face = PI / 2, walk = 0, wave = 0;
        if (de < 0) { q.g.visible = false; continue; }
        q.g.visible = true;
        if (de < 4) { x = -30 + (KX[i] + 30) * (de / 4); walk = 1; }
        else if (de < 4.4) { x = KX[i]; face = PI / 2 * (1 - (de - 4) / .4); }
        else if (de < 8) { x = KX[i]; face = 0; wave = 1; }
        else if (de < 8.4) { x = KX[i]; face = PI / 2 * ((de - 8) / .4); }
        else { x = KX[i] + (30 - KX[i]) * ((de - 8.4) / 4); walk = 1; }
        q.g.position.set(x, walk ? Math.abs(Math.sin(t * 9 + i)) * .15 : wave ? Math.abs(Math.sin(t * 5 + i)) * .1 : 0, KZ + (i % 2) * .4);
        q.g.rotation.y = face; q.body.rotation.z = walk ? Math.sin(t * 9 + i) * .07 : 0;
        q.arm.rotation.z = wave ? -2.5 - Math.sin(t * 9 + i) * .45 : -.2;
      }
      if (e > 13.5) { kidT0 = -1; kidNext = t + 30 + rnd() * 20; kids.forEach(function (q) { q.g.visible = false; }); }
    }
  });

  /* 깜짝 장면: 웃는 꼬마 박쥐 셋이 파닥파닥 (+x 쪽을 봐요) */
  const fly = new T.Group(), wings = [];
  const batM = L(0x8f6fe8, { side: T.DoubleSide }); batM.emissive.setHex(0x2a1d55); fly.scale.set(2, 2, 2);
  const wS = new T.Shape(); wS.moveTo(0, 0); wS.quadraticCurveTo(.6, .7, 1.4, .5); wS.quadraticCurveTo(1.25, .15, 1.35, -.1); wS.quadraticCurveTo(1, 0, .9, -.25); wS.quadraticCurveTo(.6, -.05, .45, -.3); wS.quadraticCurveTo(.3, -.05, 0, 0);
  const wG = new T.ShapeGeometry(wS);
  [[0, 0, 0], [-2.2, .8, -.6], [-2, -.9, .5]].forEach(function (p) {
    const b = new T.Group(); b.position.set(p[0], p[1], p[2]); fly.add(b);
    k.mesh(new T.SphereGeometry(.42, 12, 10), batM, 0, 0, 0, b);
    [-1, 1].forEach(function (d) { const ear = k.mesh(new T.ConeGeometry(.13, .3, 6), batM, 0, .45, d * .2, b); ear.rotation.x = -d * .25; });
    k.mesh(new T.SphereGeometry(.09, 8, 6), B(0xffffff, { fog: false }), .34, .1, -.15, b); k.mesh(new T.SphereGeometry(.09, 8, 6), B(0xffffff, { fog: false }), .34, .1, .15, b);
    k.mesh(new T.SphereGeometry(.045, 6, 5), dark, .41, .1, -.15, b); k.mesh(new T.SphereGeometry(.045, 6, 5), dark, .41, .1, .15, b);
    k.mesh(new T.SphereGeometry(.07, 6, 5), blush, .36, -.1, -.24, b); k.mesh(new T.SphereGeometry(.07, 6, 5), blush, .36, -.1, .24, b);
    [-1, 1].forEach(function (d) { const w = new T.Mesh(wG, batM); w.position.set(0, .05, d * .3); w.rotation.y = d > 0 ? 0 : PI; w.rotation.x = PI / 2; b.add(w); wings.push({ m: w, d: d }); });
  });
  k.flyer(fly, { y: 8.5, z: -20, dur: 16, gap: [20, 34], first: 7, bob: .9, bobF: 1.6, anim: function (t) { for (let i = 0; i < wings.length; i++) { const w = wings[i]; w.m.rotation.x = PI / 2 + w.d * Math.sin(t * 14) * .7; } } });
  return k.finish();
}
