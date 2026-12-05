/* 태블릿: 그림 사진으로 내 도안 만들기
 * 사진 고르기 → 그림 부분 고르기 → 자동으로 선 뽑기(그림자 없애기, 세선화, 두께 맞추기, 틈 잇기)
 * → 고치기(선 긋기, 지우개, 되돌리기, 칸 보기) → 이름과 움직임 정하고 저장.
 * 만든 도안은 이 기기에만 저장돼요 (localStorage 'cw-mydraw'). TV로 보낼 때는 도안 그림도 함께 보내요. */
(function () {
  const KEY = 'cw-mydraw';
  let mine = [];
  try { mine = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { mine = []; }
  const saveAll = () => { try { localStorage.setItem(KEY, JSON.stringify(mine)); return true; } catch (e) { return false; } };
  const q = s => document.querySelector(s);
  const carM = q('#carMine');

  /* ---------- 저장된 내 도안을 카드로 ---------- */
  function toTpl(m) {
    return new Promise(ok => {
      const im = new Image();
      im.onload = () => { try { const t = buildDrawing(im, m); t.mine = true; t.src = m.png; t.meta = { name: m.name, move: m.move, flip: !!m.flip }; ok(t); } catch (e) { ok(null); } };
      im.onerror = () => ok(null); im.src = m.png;
    });
  }
  function addMineCard(t) {
    const old = TPL.findIndex(x => x.id === t.id); if (old >= 0) TPL.splice(old, 1);
    TPL.push(t);
    const b = document.createElement('button'); b.className = 'tcard mine'; b.dataset.id = t.id;
    b.innerHTML = '<canvas width="500" height="375"></canvas><span></span><i class="delMine" aria-label="지우기">×</i>';
    b.querySelector('span').textContent = t.name;
    const plus = q('#makeCard'); carM.insertBefore(b, plus.nextSibling);
    drawCard(b, t);
  }
  let p = Promise.resolve();
  mine.forEach(m => { p = p.then(() => toTpl(m)).then(t => { if (t) addMineCard(t); }); });

  /* 지우기: × 를 두 번 눌러요 */
  let delArm = null;
  carM.addEventListener('click', e => {
    const d = e.target.closest('.delMine'); if (!d) return;
    e.stopPropagation(); e.preventDefault();
    const card = d.closest('.tcard'), id = card.dataset.id;
    if (delArm !== id) { delArm = id; toast('한 번 더 누르면 지워져요'); setTimeout(() => { if (delArm === id) delArm = null; }, 2500); return; }
    delArm = null; mine = mine.filter(m => 'd-' + m.file !== id); saveAll();
    const i = TPL.findIndex(x => x.id === id); if (i >= 0) TPL.splice(i, 1); card.remove(); toast('지웠어요');
  }, true);

  /* ---------- 만들기 창 ---------- */
  const dlg = q('#makeDlg'), steps = ['mkPick', 'mkCrop', 'mkEdit', 'mkSave'];
  const go = s => { steps.forEach(x => q('#' + x).classList.toggle('hidden', x !== s)); };
  q('#makeCard').addEventListener('click', e => { e.stopPropagation(); dlg.classList.remove('hidden'); go('mkPick'); }, true);
  q('#mkClose').onclick = () => dlg.classList.add('hidden');
  q('#mkCam').onclick = () => q('#mkFileCam').click();
  q('#mkAlbum').onclick = () => q('#mkFile').click();
  ['#mkFile', '#mkFileCam'].forEach(s => q(s).onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) loadPhoto(f); });

  let photo = null;
  function loadPhoto(f) {
    const url = URL.createObjectURL(f), im = new Image();
    im.onload = () => {
      /* 너무 큰 사진은 줄여서 써요 */
      const s = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight));
      photo = document.createElement('canvas'); photo.width = Math.round(im.naturalWidth * s); photo.height = Math.round(im.naturalHeight * s);
      photo.getContext('2d').drawImage(im, 0, 0, photo.width, photo.height); URL.revokeObjectURL(url);
      startCrop();
    };
    im.onerror = () => toast('사진을 못 읽었어요');
    im.src = url;
  }

  /* ---------- 그림 부분 고르기 ---------- */
  const cc = q('#mkCropC'); let crop = null, view = null, drag = null;
  function startCrop() {
    go('mkCrop');
    const box = q('#mkCropWrap'), bw = box.clientWidth, bh = box.clientHeight, s = Math.min(bw / photo.width, bh / photo.height);
    cc.width = Math.round(photo.width * s); cc.height = Math.round(photo.height * s); view = s;
    crop = { x: photo.width * .08, y: photo.height * .08, w: photo.width * .84, h: photo.height * .84 };
    drawCrop();
  }
  function drawCrop() {
    const x = cc.getContext('2d'); x.drawImage(photo, 0, 0, cc.width, cc.height);
    x.fillStyle = 'rgba(0,0,0,.45)'; const r = { x: crop.x * view, y: crop.y * view, w: crop.w * view, h: crop.h * view };
    x.fillRect(0, 0, cc.width, r.y); x.fillRect(0, r.y + r.h, cc.width, cc.height - r.y - r.h); x.fillRect(0, r.y, r.x, r.h); x.fillRect(r.x + r.w, r.y, cc.width - r.x - r.w, r.h);
    x.strokeStyle = '#ffd54a'; x.lineWidth = 4; x.setLineDash([12, 8]); x.strokeRect(r.x, r.y, r.w, r.h); x.setLineDash([]);
  }
  const ptC = e => { const b = cc.getBoundingClientRect(); return { x: (e.clientX - b.left) * (cc.width / b.width) / view, y: (e.clientY - b.top) * (cc.height / b.height) / view }; };
  cc.addEventListener('pointerdown', e => { cc.setPointerCapture(e.pointerId); const p0 = ptC(e); drag = p0; });
  cc.addEventListener('pointermove', e => {
    if (!drag) return; const p1 = ptC(e);
    const x0 = Math.max(0, Math.min(drag.x, p1.x)), y0 = Math.max(0, Math.min(drag.y, p1.y)), x1 = Math.min(photo.width, Math.max(drag.x, p1.x)), y1 = Math.min(photo.height, Math.max(drag.y, p1.y));
    if (x1 - x0 > 20 && y1 - y0 > 20) { crop = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; drawCrop(); }
  });
  cc.addEventListener('pointerup', () => { drag = null; });
  q('#mkRepick').onclick = () => go('mkPick');
  q('#mkToEdit').onclick = () => { go('mkEdit'); setTimeout(() => process(false), 30); };

  /* ---------- 자동으로 선 뽑기 ---------- */
  const ec = q('#mkEditC'); let RAD = 5, hist = [], light = false, showRegions = false;
  q('#mkLight').onclick = () => { light = !light; q('#mkLight').classList.toggle('on', light); process(light); };
  function process(lightLines) {
    q('#mkBusy').classList.remove('hidden');
    setTimeout(() => {
      const res = extract(photo, crop, lightLines ? .9 : .82);
      ec.width = res.width; ec.height = res.height; ec.getContext('2d').drawImage(res, 0, 0);
      RAD = res.rad; hist = []; showRegions = false; q('#mkRegions').classList.remove('on'); paintEdit();
      q('#mkBusy').classList.add('hidden');
    }, 30);
  }
  function extract(src, r, thr) {
    const S = Math.min(900 / r.w, 900 / r.h, 2), w = Math.round(r.w * S), h = Math.round(r.h * S), N = w * h;
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
    x.imageSmoothingQuality = 'high'; x.filter = 'blur(' + Math.max(.6, r.w / w * .5).toFixed(2) + 'px)'; x.drawImage(src, r.x, r.y, r.w, r.h, 0, 0, w, h); x.filter = 'none';
    const D = x.getImageData(0, 0, w, h).data;
    /* 종이 밝기(배경)를 크게 흐려서 구해요 */
    const sm = document.createElement('canvas'), sw = Math.max(8, w >> 3), sh = Math.max(8, h >> 3); sm.width = sw; sm.height = sh;
    const smx = sm.getContext('2d'); smx.drawImage(c, 0, 0, sw, sh);
    const bgC = document.createElement('canvas'); bgC.width = w; bgC.height = h; const bx = bgC.getContext('2d');
    bx.filter = 'blur(4px)'; bx.drawImage(sm, 0, 0, w, h); bx.filter = 'none';
    const BG = bx.getImageData(0, 0, w, h).data;
    let m = new Uint8Array(N);
    for (let i = 0; i < N; i++) {
      const R = D[i * 4], G = D[i * 4 + 1], Bv = D[i * 4 + 2], L = (R + G + Bv) / 3, mx = Math.max(R, G, Bv), mn = Math.min(R, G, Bv), sat = (mx - mn) / (mx + 1);
      const bg = (BG[i * 4] + BG[i * 4 + 1] + BG[i * 4 + 2]) / 3 + 1;
      m[i] = (L / bg < thr && sat < .32) ? 1 : 0;
    }
    /* 연필 결을 메워 굵은 선으로, 그다음 작은 얼룩 지우기 */
    m = blurThr(m, w, h, 3, .24);
    m = dropSmall(m, w, h, 1, 80);
    m = fillSmallHoles(m, w, h, 150);
    let sk = thin(m, w, h);
    sk = prune(sk, w, h, 14);
    const ends = endpoints(sk, w, h), bridges = findBridges(sk, ends, w, h);
    /* 같은 두께로 다시 그리기 */
    const rad = Math.max(3.5, Math.min(w, h) / 120 + 2);
    const out = document.createElement('canvas'); out.width = w; out.height = h; const ox = out.getContext('2d');
    ox.fillStyle = '#fff'; ox.fillRect(0, 0, w, h); ox.fillStyle = '#000'; ox.strokeStyle = '#000'; ox.lineCap = 'round'; ox.lineWidth = rad * 2;
    ox.beginPath();
    for (let i = 0; i < N; i++) if (sk[i]) { const X = i % w, Y = (i / w) | 0; ox.moveTo(X + rad, Y); ox.arc(X, Y, rad, 0, 6.29); }
    ox.fill();
    bridges.forEach(b => { ox.beginPath(); ox.moveTo(b[0], b[1]); ox.lineTo(b[2], b[3]); ox.stroke(); });
    /* 살짝 부드럽게 */
    const fin = document.createElement('canvas'); fin.width = w; fin.height = h; const fx = fin.getContext('2d');
    fx.filter = 'blur(1.4px)'; fx.drawImage(out, 0, 0); fx.filter = 'none';
    const F = fx.getImageData(0, 0, w, h); for (let i = 0; i < N; i++) { const v = F.data[i * 4] < 128 ? 0 : 255; F.data[i * 4] = F.data[i * 4 + 1] = F.data[i * 4 + 2] = v; F.data[i * 4 + 3] = 255; }
    fx.putImageData(F, 0, 0); fin.rad = rad; return fin;
  }
  function dropSmall(m, w, h, val, minSize) {
    const N = w * h, seen = new Uint8Array(N), st = [], comp = [];
    for (let i = 0; i < N; i++) {
      if (m[i] !== val || seen[i]) continue; comp.length = 0; st.push(i); seen[i] = 1;
      while (st.length) { const j = st.pop(); comp.push(j); const X = j % w; const nb = [X > 0 ? j - 1 : -1, X < w - 1 ? j + 1 : -1, j - w, j + w]; for (const k of nb) if (k >= 0 && k < N && !seen[k] && m[k] === val) { seen[k] = 1; st.push(k); } }
      if (comp.length < minSize) for (const j of comp) m[j] = 1 - val;
    }
    return m;
  }
  function fillSmallHoles(m, w, h, minSize) {
    /* 테두리에 닿지 않는 작은 흰 칸은 메워요 */
    const N = w * h, seen = new Uint8Array(N), st = [], comp = [];
    for (let i = 0; i < N; i++) {
      if (m[i] || seen[i]) continue; comp.length = 0; st.push(i); seen[i] = 1; let edge = false;
      while (st.length) { const j = st.pop(); comp.push(j); const X = j % w, Y = (j / w) | 0; if (X === 0 || Y === 0 || X === w - 1 || Y === h - 1) edge = true; const nb = [X > 0 ? j - 1 : -1, X < w - 1 ? j + 1 : -1, j - w, j + w]; for (const k of nb) if (k >= 0 && k < N && !seen[k] && !m[k]) { seen[k] = 1; st.push(k); } }
      if (!edge && comp.length < minSize) for (const j of comp) m[j] = 1;
    }
    return m;
  }
  function blurThr(m, w, h, r, t) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), d = x.createImageData(w, h);
    for (let i = 0; i < w * h; i++) { const v = m[i] ? 255 : 0; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; }
    x.putImageData(d, 0, 0); const c2 = document.createElement('canvas'); c2.width = w; c2.height = h; const x2 = c2.getContext('2d');
    x2.filter = 'blur(' + r + 'px)'; x2.drawImage(c, 0, 0); const D = x2.getImageData(0, 0, w, h).data, out = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) out[i] = D[i * 4] > 255 * t ? 1 : 0; return out;
  }
  /* 세선화 (Zhang-Suen) */
  function thin(m, w, h) {
    const a = m.slice(); let changed = true; const del = [];
    while (changed) {
      changed = false;
      for (let pass = 0; pass < 2; pass++) {
        del.length = 0;
        for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
          const i = y * w + x; if (!a[i]) continue;
          const p2 = a[i - w], p3 = a[i - w + 1], p4 = a[i + 1], p5 = a[i + w + 1], p6 = a[i + w], p7 = a[i + w - 1], p8 = a[i - 1], p9 = a[i - w - 1];
          const B = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9; if (B < 2 || B > 6) continue;
          const A = (!p2 && p3) + (!p3 && p4) + (!p4 && p5) + (!p5 && p6) + (!p6 && p7) + (!p7 && p8) + (!p8 && p9) + (!p9 && p2); if (A !== 1) continue;
          if (pass === 0 ? (p2 * p4 * p6 || p4 * p6 * p8) : (p2 * p4 * p8 || p2 * p6 * p8)) continue;
          del.push(i);
        }
        if (del.length) { changed = true; for (const i of del) a[i] = 0; }
      }
    }
    return a;
  }
  const NB = w => [-w - 1, -w, -w + 1, -1, 1, w - 1, w, w + 1];
  const deg = (a, i, w) => { let n = 0; for (const o of NB(w)) n += a[i + o] ? 1 : 0; return n; };
  function endpoints(a, w, h) { const out = []; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (a[i] && deg(a, i, w) === 1) out.push(i); } return out; }
  /* 갈래에서 짧게 삐져나온 가지 자르기 */
  function prune(a, w, h, L) {
    for (let it = 0; it < 2; it++) {
      endpoints(a, w, h).forEach(e => {
        const path = [e]; let cur = e, prev = -1, hit = false;
        for (let s = 0; s < L; s++) {
          const nx = NB(w).map(o => cur + o).filter(j => a[j] && j !== prev && path.indexOf(j) < 0);
          if (nx.length !== 1) { hit = nx.length > 1; break; }
          prev = cur; cur = nx[0]; if (deg(a, cur, w) > 2) { hit = true; break; } path.push(cur);
        }
        if (hit) path.forEach(j => { a[j] = 0; });
      });
    }
    return a;
  }
  /* 끊긴 곳 잇기: 선 끝끼리 가까우면, 또는 선 끝이 다른 선에 거의 닿으면 */
  function findBridges(a, ends, w, h) {
    const out = [], used = new Set();
    const own = e => { const s = new Set([e]); let fr = [e]; for (let d = 0; d < 30; d++) { const nf = []; fr.forEach(c => NB(w).forEach(o => { const j = c + o; if (a[j] && !s.has(j)) { s.add(j); nf.push(j); } })); fr = nf; } return s; };
    const ex = i => i % w, ey = i => (i / w) | 0;
    ends.forEach(e => {
      if (used.has(e)) return;
      const mine = own(e); let best = null, bd = 1e9;
      ends.forEach(f => { if (f === e || used.has(f) || mine.has(f)) return; const d = Math.hypot(ex(e) - ex(f), ey(e) - ey(f)); if (d < 34 && d < bd) { bd = d; best = f; } });
      if (best !== null) { used.add(e); used.add(best); out.push([ex(e), ey(e), ex(best), ey(best)]); return; }
      const R = 18, X = ex(e), Y = ey(e);
      for (let r2 = 2; r2 <= R && best === null; r2++) for (let dy = -r2; dy <= r2 && best === null; dy++) for (let dx = -r2; dx <= r2; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r2) continue; const xx = X + dx, yy = Y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        const j = yy * w + xx; if (a[j] && !mine.has(j)) { best = j; break; }
      }
      if (best !== null) { used.add(e); out.push([X, Y, ex(best), ey(best)]); }
    });
    return out;
  }

  /* ---------- 고치기 ---------- */
  let tool = 'pen', drawing = null;
  const tools = { pen: '#mkPen', eraser: '#mkEraser' };
  Object.keys(tools).forEach(k => q(tools[k]).onclick = () => { tool = k; Object.keys(tools).forEach(z => q(tools[z]).classList.toggle('on', z === k)); });
  q('#mkUndo').onclick = () => { if (!hist.length) return; ec.getContext('2d').putImageData(hist.pop(), 0, 0); paintEdit(); };
  q('#mkRegions').onclick = () => { showRegions = !showRegions; q('#mkRegions').classList.toggle('on', showRegions); paintEdit(); };
  const ev = q('#mkView');
  function paintEdit() {
    ev.width = ec.width; ev.height = ec.height; const x = ev.getContext('2d'); x.drawImage(ec, 0, 0);
    if (!showRegions) return;
    const w = ec.width, h = ec.height, N = w * h, D = x.getImageData(0, 0, w, h), d = D.data, line = new Uint8Array(N);
    for (let i = 0; i < N; i++) line[i] = d[i * 4] < 128 ? 1 : 0;
    const id = new Int32Array(N), st = []; let n = 0; const pal = [[255, 179, 186], [255, 223, 186], [255, 255, 186], [186, 255, 201], [186, 225, 255], [221, 196, 255], [255, 196, 234]];
    for (let i = 0; i < N; i++) {
      if (line[i] || id[i]) continue; n++; let edge = false; const comp = []; st.push(i); id[i] = n;
      while (st.length) { const j = st.pop(); comp.push(j); const X = j % w, Y = (j / w) | 0; if (X === 0 || Y === 0 || X === w - 1 || Y === h - 1) edge = true; const nb = [X > 0 ? j - 1 : -1, X < w - 1 ? j + 1 : -1, j - w, j + w]; for (const k of nb) if (k >= 0 && k < N && !line[k] && !id[k]) { id[k] = n; st.push(k); } }
      if (edge) continue; const c = pal[n % pal.length];
      for (const j of comp) { d[j * 4] = c[0]; d[j * 4 + 1] = c[1]; d[j * 4 + 2] = c[2]; }
    }
    x.putImageData(D, 0, 0);
  }
  const ptE = e => { const b = ev.getBoundingClientRect(); return [(e.clientX - b.left) * (ev.width / b.width), (e.clientY - b.top) * (ev.height / b.height)]; };
  ev.addEventListener('pointerdown', e => {
    ev.setPointerCapture(e.pointerId); const x = ec.getContext('2d'); hist.push(x.getImageData(0, 0, ec.width, ec.height)); if (hist.length > 20) hist.shift();
    drawing = ptE(e); x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = tool === 'pen' ? '#000' : '#fff'; x.lineWidth = tool === 'pen' ? RAD * 2 : RAD * 4;
    x.beginPath(); x.moveTo(drawing[0], drawing[1]); x.lineTo(drawing[0] + .1, drawing[1]); x.stroke(); paintEdit();
  });
  ev.addEventListener('pointermove', e => { if (!drawing) return; const p1 = ptE(e), x = ec.getContext('2d'); x.beginPath(); x.moveTo(drawing[0], drawing[1]); x.lineTo(p1[0], p1[1]); x.stroke(); drawing = p1; paintEdit(); });
  ev.addEventListener('pointerup', () => { drawing = null; });
  q('#mkBack').onclick = () => go('mkCrop');
  q('#mkToSave').onclick = () => { go('mkSave'); q('#mkName').value = q('#mkName').value || ('내 그림 ' + (mine.length + 1)); drawSavePrev(); };

  /* ---------- 이름, 움직임, 저장 ---------- */
  let move = ['walk', 'hop'], flip = false;
  document.querySelectorAll('#mkMoves button').forEach(b => b.onclick = () => {
    document.querySelectorAll('#mkMoves button').forEach(z => z.classList.remove('on')); b.classList.add('on'); move = b.dataset.m.split(',');
  });
  q('#mkFlip').onclick = () => { flip = !flip; drawSavePrev(); };
  function trimmed() {
    const w = ec.width, h = ec.height, D = ec.getContext('2d').getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (D[(y * w + x) * 4] < 128) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 <= x0) return null; const m = 12; x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(w - 1, x1 + m); y1 = Math.min(h - 1, y1 + m);
    const c = document.createElement('canvas'); c.width = x1 - x0 + 1; c.height = y1 - y0 + 1; c.getContext('2d').drawImage(ec, x0, y0, c.width, c.height, 0, 0, c.width, c.height); return c;
  }
  function drawSavePrev() {
    const t = trimmed(), c = q('#mkPrev'), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); if (!t) return;
    const s = Math.min((c.width - 20) / t.width, (c.height - 20) / t.height); x.save(); x.translate(c.width / 2, c.height / 2); if (flip) x.scale(-1, 1); x.drawImage(t, -t.width * s / 2, -t.height * s / 2, t.width * s, t.height * s); x.restore();
  }
  q('#mkBack2').onclick = () => go('mkEdit');
  q('#mkSaveBtn').onclick = () => {
    const t = trimmed(); if (!t) { toast('선이 없어요'); return; }
    const name = (q('#mkName').value || '').trim() || ('내 그림 ' + (mine.length + 1));
    const m = { file: 'u' + Date.now(), name: name.slice(0, 20), move: move, flip: flip, png: t.toDataURL('image/png') };
    mine.push(m);
    if (!saveAll()) { mine.pop(); toast('저장할 공간이 부족해요. 안 쓰는 내 도안을 지워 주세요'); return; }
    toTpl(m).then(tp => { if (!tp) { toast('도안을 만들지 못했어요'); return; } addMineCard(tp); carM.scrollLeft = 0; dlg.classList.add('hidden'); q('#mkName').value = ''; toast('내 도안이 생겼어요!'); });
  };
})();
