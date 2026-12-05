/* TV 배경 공용 도구: 하늘, 빛, 땅, 색종이 팡, 가끔 지나가는 깜짝 장면.
 * 바닷속, 우주, 설날, 공룡, 놀이공원 배경이 함께 써요. (옛 TV 브라우저용 옛 문법) */
function themeKit(T, sc, o) {
  const root = new T.Group(); sc.add(root);
  let seed = o.seed || 11;
  const PI = Math.PI;
  const k = { T: T, root: root, PI: PI, list: [], ups: [] };
  k.rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  k.LITE = (/Web0S|WebOS|SmartTV|NetCast/i.test(navigator.userAgent) && !/[?&]q=high/.test(location.search)) || /[?&]q=lite/.test(location.search);
  k.L = function (c, opt) { const m = new T.MeshLambertMaterial({ color: c }); if (opt) for (var q in opt) m[q] = opt[q]; return m; };
  k.B = function (c, opt) { const m = new T.MeshBasicMaterial({ color: c }); if (opt) for (var q in opt) m[q] = opt[q]; return m; };
  const M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), S = new T.Vector3(), E = new T.Euler();
  k.C = new T.Color();
  k.place = function (mesh, i, x, y, z, sx, sy, sz, rx, ry, rz) {
    P.set(x, y, z); S.set(sx, sy, sz); E.set(rx || 0, ry || 0, rz || 0); Q.setFromEuler(E);
    M.compose(P, Q, S); mesh.setMatrixAt(i, M);
  };
  k.inst = function (geo, mat, n) { const m = new T.InstancedMesh(geo, mat, Math.max(1, n)); root.add(m); k.list.push(m); return m; };
  k.color = function (mesh, i, hex) { mesh.setColorAt(i, k.C.setHex(hex)); };
  k.mesh = function (geo, mat, x, y, z, parent) { const m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); (parent || root).add(m); return m; };
  k.dotTex = function (ring) {
    const d = document.createElement('canvas'); d.width = d.height = 64; const x = d.getContext('2d');
    if (ring) { x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 6; x.beginPath(); x.arc(32, 32, 24, 0, 7); x.stroke(); x.fillStyle = 'rgba(255,255,255,.25)'; x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(24, 22, 6, 0, 7); x.fill(); }
    else { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.4, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
    return new T.CanvasTexture(d);
  };
  k.canvasTex = function (w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return new T.CanvasTexture(c); };
  k.merge = function (geos) {
    let n = 0; const parts = geos.map(function (g) { const x = g.index ? g.toNonIndexed() : g; n += x.attributes.position.count; return x; });
    const arr = new Float32Array(n * 3); let off = 0;
    parts.forEach(function (x) { arr.set(x.attributes.position.array, off); off += x.attributes.position.array.length; });
    const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(arr, 3)); out.computeVertexNormals(); return out;
  };
  k.starShape = function (r1, r2, n) {
    n = n || 5; const s = new T.Shape();
    for (let i = 0; i < n * 2; i++) { const a = PI / 2 + i * PI / n, r = i % 2 ? r2 : r1; if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    return s;
  };
  /* 뒤쪽 반원 둘레에 흩어 놓을 자리 */
  k.ring = function (n, r0, r1, a0, a1) {
    const out = [];
    for (let i = 0; i < n; i++) { const a = (a0 === undefined ? PI * .82 : a0) + (i / Math.max(1, n - 1)) * (a1 === undefined ? PI * 1.36 : a1) + (k.rnd() - .5) * .12, d = r0 + k.rnd() * (r1 - r0); out.push([Math.cos(a) * d, Math.sin(a) * d - 2, a]); }
    return out;
  };
  /* 바닥 아무 데나 */
  k.scatter = function (n, r0, r1) { const out = []; for (let i = 0; i < n; i++) { const a = k.rnd() * PI * 2, d = r0 + k.rnd() * (r1 - r0); out.push([Math.cos(a) * d, Math.sin(a) * d * .85 - 1]); } return out; };

  /* 하늘, 안개, 빛 */
  const g = document.createElement('canvas'); g.width = 2; g.height = 256;
  const gx = g.getContext('2d'), gr = gx.createLinearGradient(0, 0, 0, 256);
  o.sky.forEach(function (s) { gr.addColorStop(s[0], s[1]); }); gx.fillStyle = gr; gx.fillRect(0, 0, 2, 256);
  sc.background = new T.CanvasTexture(g);
  sc.fog = new T.Fog(o.fog[0], o.fog[1], o.fog[2]);
  root.add(new T.HemisphereLight(o.hemi[0], o.hemi[1], o.hemi[2]));
  const sun = new T.DirectionalLight(o.sun[0], o.sun[1]); sun.position.set(6, 10, 8); root.add(sun);
  if (o.ground !== undefined) {
    k.ground = new T.Mesh(new T.CircleGeometry(60, 64), k.L(o.ground)); k.ground.rotation.x = -PI / 2; root.add(k.ground);
  }
  k.hills = function (col, list) {
    (list || [[-32, -42, 17], [0, -50, 23], [31, -40, 16], [-52, -20, 14], [52, -22, 14]]).forEach(function (h) {
      const m = new T.Mesh(new T.SphereGeometry(h[2], 32, 16), k.L(col)); m.position.set(h[0], -h[2] * .55, h[1]); root.add(m);
    });
  };

  /* 떠다니는 알갱이 (눈, 물방울, 꽃잎, 먼지): dir 1이면 올라가고 -1이면 내려와요 */
  k.particles = function (opt) {
    const N = k.LITE ? Math.floor(opt.n * .45) : opt.n, pos = new Float32Array(N * 3), d = [];
    for (let i = 0; i < N; i++) { d.push({ v: opt.v[0] + k.rnd() * (opt.v[1] - opt.v[0]), ph: k.rnd() * 6 }); pos[i * 3] = (k.rnd() - .5) * 40; pos[i * 3 + 1] = opt.y0 + k.rnd() * (opt.y1 - opt.y0); pos[i * 3 + 2] = (k.rnd() - .5) * 30 - 2; }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    const mat = new T.PointsMaterial({ size: opt.size, map: opt.tex || k.dotTex(), color: opt.color, transparent: true, depthWrite: false, opacity: opt.opacity || 1 });
    if (opt.add) mat.blending = T.AdditiveBlending;
    const pts = new T.Points(geo, mat); pts.frustumCulled = false; root.add(pts);
    k.ups.push(function (t, dt) {
      for (let i = 0; i < N; i++) {
        const q = d[i], j = i * 3;
        pos[j + 1] += opt.dir * q.v * dt; pos[j] += Math.sin(t * .7 + q.ph) * dt * (opt.sway || .35);
        if (opt.dir < 0 ? pos[j + 1] < opt.y0 : pos[j + 1] > opt.y1) { pos[j + 1] = opt.dir < 0 ? opt.y1 : opt.y0; pos[j] = (k.rnd() - .5) * 40; pos[j + 2] = (k.rnd() - .5) * 30 - 2; }
      }
      geo.attributes.position.needsUpdate = true;
    });
    return pts;
  };
  /* 반짝이는 별 */
  k.stars = function (n, y0, size) {
    const N = k.LITE ? Math.floor(n * .55) : n, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), ph = [];
    for (let i = 0; i < N; i++) { pos[i * 3] = (k.rnd() - .5) * 150; pos[i * 3 + 1] = y0 + k.rnd() * 34; pos[i * 3 + 2] = -58 - k.rnd() * 8; ph.push(k.rnd() * 6); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = 1; }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3));
    root.add(new T.Points(geo, new T.PointsMaterial({ size: size || .7, map: k.dotTex(), vertexColors: true, transparent: true, depthWrite: false, fog: false })));
    let fr = 0;
    k.ups.push(function (t) {
      if (++fr % 4) return;
      for (let i = 0; i < N; i++) { const v = .5 + .5 * Math.sin(t * 2 + ph[i] * 3); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = v; }
      geo.attributes.color.needsUpdate = true;
    });
  };
  /* 가끔 하늘을 가로지르는 깜짝 장면: group은 +x 쪽을 보고 있어야 해요 */
  k.flyer = function (grp, opt) {
    grp.visible = false; root.add(grp);
    let ft = -1, dir = -1, next = opt.first || 7, clock = 0;
    const self = {
      now: function () { if (ft < 0) next = clock; },
      update: function (t, dt) {
        clock += dt;
        if (ft < 0 && clock > next) { ft = 0; grp.visible = true; dir = -dir; grp.rotation.y = dir > 0 ? 0 : PI; }
        if (ft < 0) return;
        ft += dt; const f = ft / opt.dur, w = opt.w || 52;
        grp.position.set(dir * (-w + f * w * 2), opt.y + Math.sin(ft * (opt.bobF || 1.4)) * (opt.bob || .5), opt.z);
        if (opt.anim) opt.anim(t, ft, dir);
        if (ft > opt.dur) { ft = -1; grp.visible = false; next = clock + opt.gap[0] + k.rnd() * (opt.gap[1] - opt.gap[0]); }
      }
    };
    k.ups.push(self.update); k.flyers = (k.flyers || []).concat(self);
    return self;
  };

  /* 색종이 팡 (새 친구 등장) */
  const CN = 160, conf = new T.InstancedMesh(new T.PlaneGeometry(.12, .2), k.B(0xffffff, { side: T.DoubleSide }), CN), cd = [];
  for (let i = 0; i < CN; i++) { cd.push({ life: 0 }); k.place(conf, i, 0, -10, 0, 0, 0, 0); k.color(conf, i, o.confetti[i % o.confetti.length]); }
  root.add(conf); k.list.push(conf);
  let ci = 0, wasLive = false;

  k.finish = function () {
    k.list.forEach(function (m) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
    return {
      dispose: function () { disposeTheme(sc, root); },
      santaNow: function () { if (k.flyers) k.flyers.forEach(function (f) { f.now(); }); },
      fireworks: function () {},
      update: function (t, dt) {
        for (let i = 0; i < k.ups.length; i++) k.ups[i](t, dt);
        let live = false;
        for (let i = 0; i < CN; i++) {
          const c = cd[i]; if (c.life <= 0) continue; live = true;
          c.life -= dt; c.vy -= 6 * dt; c.vx *= .985; c.vz *= .985; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt;
          if (c.y < .03) { c.y = .03; c.vy = 0; c.vx = 0; c.vz = 0; }
          const s = c.life > 0 ? Math.min(1, c.life) : 0;
          k.place(conf, i, c.x, c.y, c.z, s, s, s, t * c.sx, t * c.sy, 0);
        }
        if (live || wasLive) conf.instanceMatrix.needsUpdate = true;
        wasLive = live;
      },
      burst: function (x, y, z) {
        for (let n = 0; n < 90; n++) {
          const c = cd[ci]; ci = (ci + 1) % CN; const a = k.rnd() * PI * 2, sp = 2 + k.rnd() * 4;
          c.x = x; c.y = y; c.z = z; c.vx = Math.cos(a) * sp; c.vz = Math.sin(a) * sp * .6; c.vy = 5 + k.rnd() * 5;
          c.life = 2.2 + k.rnd() * 1.2; c.sx = 3 + k.rnd() * 6; c.sy = 2 + k.rnd() * 5;
        }
      }
    };
  };
  return k;
}
