/* TV: 벚꽃나무 파티장 배경
 * 벚꽃나무, 꼬마전구, 가랜드, 풍선, 환영 현수막, 흩날리는 꽃잎, 새 친구가 오면 색종이 팡!
 * TV가 힘들지 않도록 같은 모양은 InstancedMesh 하나로 묶어서 그려요. (옛 문법으로 작성) */
function buildParty(T, sc) {
  const root = new T.Group(); sc.add(root);
  let seed = 11;
  const rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const L = function (c) { return new T.MeshLambertMaterial({ color: c }); };
  const M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), S = new T.Vector3(), E = new T.Euler(), C = new T.Color();
  const PI = Math.PI;
  function place(mesh, i, x, y, z, sx, sy, sz, rx, ry, rz) {
    P.set(x, y, z); S.set(sx, sy, sz); E.set(rx || 0, ry || 0, rz || 0); Q.setFromEuler(E);
    M.compose(P, Q, S); mesh.setMatrixAt(i, M);
  }

  /* 하늘: 저녁노을 분홍빛 */
  const g = document.createElement('canvas'); g.width = 2; g.height = 256;
  const gx = g.getContext('2d'), gr = gx.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#8a7ae0'); gr.addColorStop(.42, '#f6a9cb'); gr.addColorStop(.72, '#ffd5b8'); gr.addColorStop(1, '#fff1e3');
  gx.fillStyle = gr; gx.fillRect(0, 0, 2, 256);
  sc.background = new T.CanvasTexture(g);
  sc.fog = new T.Fog(0xf9d6df, 30, 75);
  root.add(new T.HemisphereLight(0xfff4f8, 0x7fa86e, .72));
  const sun = new T.DirectionalLight(0xffe9d6, .5); sun.position.set(-6, 10, 8); root.add(sun);
  const sunB = new T.Mesh(new T.SphereGeometry(3, 24, 16), new T.MeshBasicMaterial({ color: 0xffe6a8, fog: false }));
  sunB.position.set(-20, 5, -48); root.add(sunB);

  /* 땅, 퍼레이드 길, 먼 언덕 */
  const ground = new T.Mesh(new T.CircleGeometry(60, 64), L(0x7fc96a)); ground.rotation.x = -PI / 2; root.add(ground);
  [[-32, -42, 17], [0, -50, 23], [31, -40, 16]].forEach(function (h) {
    const m = new T.Mesh(new T.SphereGeometry(h[2], 32, 16), L(0x8cc47e)); m.position.set(h[0], -h[2] * .55, h[1]); root.add(m);
  });

  /* 벚꽃나무 */
  const trunks = [], blobs = [];
  for (let i = 0; i < 20; i++) {
    const a = PI * .82 + (i / 19) * PI * 1.36 + (rnd() - .5) * .12, d = 12.5 + rnd() * 7;
    const x = Math.cos(a) * d, z = Math.sin(a) * d - 2, s = .85 + rnd() * .5, lean = (rnd() - .5) * .25;
    trunks.push([x, z, s, lean]);
    const n = 6 + Math.floor(rnd() * 3);
    for (let k = 0; k < n; k++) {
      const ang = rnd() * PI * 2, r = (.6 + rnd() * .9) * s;
      blobs.push([x + Math.cos(ang) * r + lean * 2 * s, (2.5 + rnd() * 1.1) * s, z + Math.sin(ang) * r * .8, (.9 + rnd() * .6) * s, k % 3]);
    }
  }
  const trunkG = new T.CylinderGeometry(.18, .32, 2.6, 7); trunkG.translate(0, 1.3, 0);
  const trunk = new T.InstancedMesh(trunkG, L(0x7a4a3a), trunks.length);
  trunks.forEach(function (t, i) { place(trunk, i, t[0], 0, t[1], t[2], t[2], t[2], 0, 0, t[3]); });
  root.add(trunk);
  const blobM = new T.MeshLambertMaterial({ color: 0xffffff, flatShading: true });
  const blob = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), blobM, blobs.length);
  const pinks = [0xff9cc5, 0xffb3d1, 0xffcde2];
  blobs.forEach(function (b, i) { place(blob, i, b[0], b[1], b[2], b[3], b[3] * .85, b[3], rnd(), rnd(), 0); blob.setColorAt(i, C.setHex(pinks[b[4]])); });
  root.add(blob);

  /* 잔디밭 꽃: 여러 군데 꽃밭 + 여기저기 흩어진 꽃 */
  function merge(list) {
    let n = 0; const parts = list.map(function (g) { const x = g.index ? g.toNonIndexed() : g; n += x.attributes.position.count; return x; });
    const arr = new Float32Array(n * 3); let o = 0;
    parts.forEach(function (x) { arr.set(x.attributes.position.array, o); o += x.attributes.position.array.length; });
    const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(arr, 3)); out.computeVertexNormals(); return out;
  }
  const petalsG = [];
  for (let k = 0; k < 5; k++) { const c = new T.CircleGeometry(.1, 10); c.scale(1.45, .85, 1); c.translate(.13, 0, 0); c.rotateZ(k * PI * 2 / 5); petalsG.push(c); }
  const headG = merge(petalsG), midG = new T.CircleGeometry(.075, 10); midG.translate(0, 0, .004);
  const stemG = new T.CylinderGeometry(.012, .016, .3, 4); stemG.translate(0, .15, 0);
  const spots = [];
  for (let i = 0; i < 16; i++) {
    const a = rnd() * PI * 2, d = 3 + rnd() * 17, cx = Math.cos(a) * d, cz = Math.sin(a) * d * .8 - 1, n = 18 + Math.floor(rnd() * 18), r = .8 + rnd() * 1.2;
    const col = Math.floor(rnd() * 6);
    for (let k = 0; k < n; k++) { const aa = rnd() * PI * 2, rr = Math.sqrt(rnd()) * r; spots.push([cx + Math.cos(aa) * rr, cz + Math.sin(aa) * rr, rnd() < .75 ? col : Math.floor(rnd() * 6)]); }
  }
  for (let i = 0; i < 160; i++) { const a = rnd() * PI * 2, d = rnd() * 22; spots.push([Math.cos(a) * d, Math.sin(a) * d * .85 - 1, Math.floor(rnd() * 6)]); }
  const headCols = [0xffffff, 0xffe066, 0xff8fbf, 0xc4a5ff, 0xff6b6b, 0xffa94d], midCols = [0xffd43b, 0xff922b, 0xffd43b, 0xffffff, 0xffe066, 0xffffff];
  const FN = spots.length;
  const stem = new T.InstancedMesh(stemG, L(0x3f9a3a), FN);
  const head = new T.InstancedMesh(headG, new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide }), FN);
  const mid = new T.InstancedMesh(midG, new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide }), FN);
  spots.forEach(function (f, i) {
    const s = .8 + rnd() * .6, h = .3 * s, tilt = -PI / 2 + .55 + (rnd() - .5) * .3, spin = rnd() * PI;
    place(stem, i, f[0], 0, f[1], s, s, s);
    place(head, i, f[0], h, f[1], s, s, s, tilt, 0, spin); head.setColorAt(i, C.setHex(headCols[f[2]]));
    place(mid, i, f[0], h + .003, f[1], s, s, s, tilt, 0, spin); mid.setColorAt(i, C.setHex(midCols[f[2]]));
  });
  root.add(stem); root.add(head); root.add(mid);
  /* 풀 포기 */
  const tuft = new T.InstancedMesh(new T.ConeGeometry(.06, .26, 4), L(0x5fb04f), 520);
  for (let i = 0; i < 520; i++) { const a = rnd() * PI * 2, d = rnd() * 24; place(tuft, i, Math.cos(a) * d, .12, Math.sin(a) * d * .85 - 1, 1, .7 + rnd() * .8, 1, (rnd() - .5) * .3, 0, (rnd() - .5) * .3); }
  root.add(tuft);

  /* 땅에 떨어진 꽃잎 */
  const fallen = new T.InstancedMesh(new T.CircleGeometry(.09, 6), new T.MeshBasicMaterial({ color: 0xffa8c9 }), 420);
  for (let i = 0; i < 420; i++) {
    const a = rnd() * PI * 2, d = rnd() * 22;
    place(fallen, i, Math.cos(a) * d, .03 + rnd() * .01, Math.sin(a) * d, 1 + rnd(), 1, 1, -PI / 2, 0, rnd() * PI);
  }
  root.add(fallen);

  /* 기둥 + 꼬마전구 + 가랜드 (뒤쪽 반원) */
  const poleN = 9, poles = [];
  for (let i = 0; i < poleN; i++) { const a = PI * .9 + i / (poleN - 1) * PI * 1.2; poles.push([Math.cos(a) * 11, Math.sin(a) * 11 - 1]); }
  const pole = new T.InstancedMesh(new T.CylinderGeometry(.07, .09, 4, 6), L(0xffffff), poleN);
  poles.forEach(function (p, i) { place(pole, i, p[0], 2, p[1], 1, 1, 1); }); root.add(pole);
  const bulbs = [], flags = [];
  for (let i = 0; i < poleN - 1; i++) {
    const a = poles[i], b = poles[i + 1];
    for (let k = 1; k < 9; k++) { const s = k / 9; bulbs.push([a[0] + (b[0] - a[0]) * s, 3.9 - 4 * s * (1 - s) * .9, a[1] + (b[1] - a[1]) * s]); }
    for (let k = 1; k < 7; k++) {
      const s = k / 7; flags.push([a[0] + (b[0] - a[0]) * s, 3.25 - 4 * s * (1 - s) * .7, a[1] + (b[1] - a[1]) * s, Math.atan2(-(b[1] - a[1]), b[0] - a[0])]);
    }
  }
  const bulbCols = [0xfff07a, 0xff5fa2, 0x5fd8ff, 0xffb02e, 0xb98bff];
  const bulb = new T.InstancedMesh(new T.SphereGeometry(.14, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff, fog: false }), bulbs.length);
  bulbs.forEach(function (b, i) { place(bulb, i, b[0], b[1], b[2], 1, 1, 1); bulb.setColorAt(i, C.setHex(bulbCols[i % 5])); });
  root.add(bulb);
  const flagG = new T.BufferGeometry();
  flagG.setAttribute('position', new T.BufferAttribute(new Float32Array([-.22, 0, 0, .22, 0, 0, 0, -.5, 0]), 3));
  flagG.computeVertexNormals();
  const flagCols = [0xff6b9a, 0xffc93c, 0x7dd3fc, 0xa78bfa, 0x86efac, 0xffffff];
  const flag = new T.InstancedMesh(flagG, new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide }), flags.length);
  flags.forEach(function (f, i) { place(flag, i, f[0], f[1], f[2], 1, 1, 1, 0, f[3], 0); flag.setColorAt(i, C.setHex(flagCols[i % 6])); });
  root.add(flag);

  /* 환영 현수막 */
  const bc = document.createElement('canvas'); bc.width = 1024; bc.height = 200;
  const bt = new T.CanvasTexture(bc);
  function drawBanner() {
    const x = bc.getContext('2d'); x.clearRect(0, 0, 1024, 200);
    x.fillStyle = '#ff7fae'; x.beginPath();
    x.moveTo(40, 20); x.lineTo(984, 20); x.lineTo(1004, 100); x.lineTo(984, 180); x.lineTo(40, 180); x.lineTo(20, 100); x.closePath(); x.fill();
    x.strokeStyle = '#fff'; x.lineWidth = 6; x.setLineDash([18, 12]); x.strokeRect(56, 36, 912, 128);
    x.fillStyle = '#fff'; x.font = '84px Jua, "Apple SD Gothic Neo", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('벚꽃 파티에 온 걸 환영해!', 512, 104); bt.needsUpdate = true;
  }
  drawBanner();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawBanner);
  const banner = new T.Mesh(new T.PlaneGeometry(9, 1.76), new T.MeshBasicMaterial({ map: bt, transparent: true, side: T.DoubleSide }));
  banner.position.set(0, 5.3, -14); root.add(banner);
  [-4.6, 4.6].forEach(function (x) { const p = new T.Mesh(new T.CylinderGeometry(.1, .12, 6, 6), L(0xffffff)); p.position.set(x, 3, -14); root.add(p); });

  /* 풍선 */
  const balloons = [], balCols = [0xff6b9a, 0xffc93c, 0x7dd3fc, 0xa78bfa, 0xff9f68, 0x86efac];
  const balG = new T.SphereGeometry(.42, 16, 12), strG = new T.CylinderGeometry(.008, .008, 1.4, 3);
  for (let i = 0; i < 10; i++) {
    const a = PI * .85 + (i / 9) * PI * 1.3, d = 10 + rnd() * 3.5, grp = new T.Group();
    const b = new T.Mesh(balG, new T.MeshLambertMaterial({ color: balCols[i % 6], emissive: balCols[i % 6], emissiveIntensity: .25 }));
    b.scale.set(1, 1.2, 1); b.position.y = .9; grp.add(b);
    const s = new T.Mesh(strG, L(0xffffff)); grp.add(s);
    grp.position.set(Math.cos(a) * d, 3.4 + rnd() * 1.8, Math.sin(a) * d - 1); root.add(grp);
    balloons.push({ g: grp, y: grp.position.y, ph: rnd() * 6 });
  }

  /* 흩날리는 꽃잎 */
  const LITE = (/Web0S|WebOS|SmartTV|NetCast/i.test(navigator.userAgent) && !/[?&]q=high/.test(location.search)) || /[?&]q=lite/.test(location.search);
  const PN = LITE ? 90 : 240, petalG = new T.PlaneGeometry(.16, .11);
  const petal = new T.InstancedMesh(petalG, new T.MeshBasicMaterial({ color: 0xffc6dc, side: T.DoubleSide }), PN);
  const pd = [];
  for (let i = 0; i < PN; i++) pd.push({ x: (rnd() - .5) * 34, y: rnd() * 11, z: (rnd() - .5) * 26 - 3, v: .45 + rnd() * .5, ph: rnd() * 6, r: rnd() * 6 });
  root.add(petal);

  /* 색종이 팡! */
  const CN = 160, conf = new T.InstancedMesh(new T.PlaneGeometry(.12, .2), new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide }), CN);
  const cd = [], confCols = [0xff3b30, 0xffc93c, 0x22c55e, 0x38bdf8, 0xa855f7, 0xff6b9a, 0xffffff];
  for (let i = 0; i < CN; i++) { cd.push({ life: 0 }); place(conf, i, 0, -10, 0, 0, 0, 0); conf.setColorAt(i, C.setHex(confCols[i % 7])); }
  root.add(conf);
  let ci = 0;

  [trunk, blob, fallen, pole, bulb, flag, petal, conf, stem, head, mid, tuft].forEach(function (m) {
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });

  /* 폭죽: 빛나는 점들이 둥글게 퍼졌다가 떨어지며 사라져요 */
  const FWN = LITE ? 360 : 900, fwPos = new Float32Array(FWN * 3), fwCol = new Float32Array(FWN * 3), fw = [];
  for (let i = 0; i < FWN; i++) { fw.push({ life: 0, max: 1, x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, r: 1, g: 1, b: 1 }); fwPos[i * 3 + 1] = -99; }
  const fwG = new T.BufferGeometry();
  fwG.setAttribute('position', new T.BufferAttribute(fwPos, 3)); fwG.setAttribute('color', new T.BufferAttribute(fwCol, 3));
  const dot = document.createElement('canvas'); dot.width = dot.height = 64;
  { const x = dot.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
  const fwM = new T.PointsMaterial({ size: .55, map: new T.CanvasTexture(dot), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
  const fwP = new T.Points(fwG, fwM); fwP.frustumCulled = false; root.add(fwP);
  let fi = 0, fwLive = false;
  const FWC = [[1, .35, .5], [1, .85, .2], [.4, .9, 1], [.7, .5, 1], [.5, 1, .55], [1, .55, .2]];
  return {
    dispose: function () { disposeTheme(sc, root); },
    update: function (t, dt) {
      for (let i = 0; i < PN; i++) {
        const p = pd[i];
        p.y -= p.v * dt; p.x += Math.sin(t * .8 + p.ph) * dt * .5; p.z += Math.cos(t * .6 + p.ph) * dt * .2;
        if (p.y < .05) { p.y = 9 + rnd() * 3; p.x = (rnd() - .5) * 34; p.z = (rnd() - .5) * 26 - 3; }
        place(petal, i, p.x, p.y, p.z, 1, 1, 1, t * 1.7 + p.r, t * 1.1 + p.ph, p.r);
      }
      petal.instanceMatrix.needsUpdate = true;
      this.fr = (this.fr || 0) + 1;
      if (this.fr % 4 === 0) for (let i = 0; i < bulbs.length; i++) {
        const k = .78 + .22 * Math.sin(t * 2.4 + i * 1.7);
        C.setHex(bulbCols[i % 5]).multiplyScalar(k); bulb.setColorAt(i, C);
      }
      if (this.fr % 4 === 0) bulb.instanceColor.needsUpdate = true;
      for (let i = 0; i < balloons.length; i++) {
        const b = balloons[i]; b.g.position.y = b.y + Math.sin(t * .9 + b.ph) * .25; b.g.rotation.z = Math.sin(t * .7 + b.ph) * .08;
      }
      let live = false;
      for (let i = 0; i < CN; i++) {
        const c = cd[i]; if (c.life <= 0) continue; live = true;
        c.life -= dt; c.vy -= 6 * dt; c.vx *= .985; c.vz *= .985;
        c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt;
        if (c.y < .03) { c.y = .03; c.vy = 0; c.vx = 0; c.vz = 0; }
        const s = c.life > 0 ? Math.min(1, c.life) : 0;
        place(conf, i, c.x, c.y, c.z, s, s, s, t * c.sx, t * c.sy, 0);
      }
      if (live || this.wasLive) conf.instanceMatrix.needsUpdate = true;
      if (fwLive) {
        let any = false;
        for (let i = 0; i < FWN; i++) {
          const p = fw[i]; if (p.life <= 0) continue; any = true;
          p.life -= dt; p.vy -= 2.2 * dt; p.vx *= .97; p.vy *= .97; p.vz *= .97;
          p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
          const k = Math.max(0, p.life / p.max), f = k * (.75 + .25 * Math.sin(t * 40 + i));
          fwPos[i * 3] = p.x; fwPos[i * 3 + 1] = p.life > 0 ? p.y : -99; fwPos[i * 3 + 2] = p.z;
          fwCol[i * 3] = p.r * f; fwCol[i * 3 + 1] = p.g * f; fwCol[i * 3 + 2] = p.b * f;
        }
        fwG.attributes.position.needsUpdate = true; fwG.attributes.color.needsUpdate = true; fwLive = any;
      }
      this.wasLive = live;
    },
    fireworks: function (x, y, z) {
      const c1 = FWC[(rnd() * FWC.length) | 0], c2 = FWC[(rnd() * FWC.length) | 0], n = LITE ? 60 : 110;
      for (let k = 0; k < n; k++) {
        const p = fw[fi]; fi = (fi + 1) % FWN;
        const u = rnd() * 2 - 1, a = rnd() * PI * 2, s = Math.sqrt(1 - u * u), sp = 3.2 + rnd() * 1.6, c = k % 3 ? c1 : c2;
        p.x = x; p.y = y; p.z = z; p.vx = s * Math.cos(a) * sp; p.vy = u * sp + .6; p.vz = s * Math.sin(a) * sp;
        p.max = p.life = 1.3 + rnd() * .7; p.r = c[0]; p.g = c[1]; p.b = c[2];
      }
      fwLive = true;
    },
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

/* 배경 바꿀 때 쓰던 배경을 깨끗이 치워요 (TV 메모리 아끼기) */
function disposeTheme(sc, root) {
  sc.remove(root);
  root.traverse(function (o) {
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      ms.forEach(function (m) { if (m.map) m.map.dispose(); m.dispose(); });
    }
  });
  if (sc.background && sc.background.dispose) sc.background.dispose();
  sc.background = null; sc.fog = null;
}
