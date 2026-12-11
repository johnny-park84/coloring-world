/* 태블릿: 직접 그려서 내 도안 만들기
 * 흰 판에 같은 굵기의 검은 선으로 그려요 (지우개, 되돌리기, 다 지우기, 칸 보기).
 * 선 끝이 다른 선이나 자기 시작점에 가까우면 저절로 이어서, 칠할 칸이 잘 닫히게 해요.
 * 그다음 이름과 움직임을 정하고 저장.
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
  const dlg = q('#makeDlg'), steps = ['mkDraw', 'mkSave'];
  const go = s => { steps.forEach(x => q('#' + x).classList.toggle('hidden', x !== s)); };
  const ev = q('#mkView'), W = ev.width, H = ev.height;
  const ec = document.createElement('canvas'); ec.width = W; ec.height = H;
  const ex = ec.getContext('2d');
  const RAD = 7, SNAP = 34;
  let hist = [], showRegions = false;
  function blank() { ex.fillStyle = '#fff'; ex.fillRect(0, 0, W, H); }
  blank();
  q('#makeCard').addEventListener('click', e => {
    e.stopPropagation(); dlg.classList.remove('hidden'); go('mkDraw');
    blank(); hist = []; showRegions = false; q('#mkRegions').classList.remove('on'); setTool('pen'); paintEdit();
  }, true);
  q('#mkClose').onclick = () => dlg.classList.add('hidden');

  /* ---------- 도구 ---------- */
  let tool = 'pen';
  const tools = { pen: '#mkPen', eraser: '#mkEraser' };
  function setTool(k) { tool = k; Object.keys(tools).forEach(z => q(tools[z]).classList.toggle('on', z === k)); }
  Object.keys(tools).forEach(k => q(tools[k]).onclick = () => setTool(k));
  const pushHist = () => { hist.push(ex.getImageData(0, 0, W, H)); if (hist.length > 30) hist.shift(); };
  q('#mkUndo').onclick = () => { if (!hist.length) return; ex.putImageData(hist.pop(), 0, 0); paintEdit(); };
  let clearArm = 0;
  q('#mkClear').onclick = () => {
    if (Date.now() - clearArm > 2500) { clearArm = Date.now(); toast('한 번 더 누르면 다 지워져요'); return; }
    clearArm = 0; pushHist(); blank(); paintEdit();
  };
  q('#mkRegions').onclick = () => { showRegions = !showRegions; q('#mkRegions').classList.toggle('on', showRegions); paintEdit(); };

  /* 칸 보기: 닫힌 칸마다 다른 색으로 보여 줘요 */
  function paintEdit() {
    const x = ev.getContext('2d'); x.drawImage(ec, 0, 0);
    if (!showRegions) return;
    const w = W, h = H, N = w * h, D = x.getImageData(0, 0, w, h), d = D.data, line = new Uint8Array(N);
    for (let i = 0; i < N; i++) line[i] = d[i * 4] < 128 ? 1 : 0;
    const id = new Int32Array(N), st = []; let n = 0; const pal = [[255, 179, 186], [255, 223, 186], [255, 255, 186], [186, 255, 201], [186, 225, 255], [221, 196, 255], [255, 196, 234]];
    for (let i = 0; i < N; i++) {
      if (line[i] || id[i]) continue; n++; let edge = false; const comp = []; st.push(i); id[i] = n;
      while (st.length) { const j = st.pop(); comp.push(j); const X = j % w, Y = (j / w) | 0; if (X === 0 || Y === 0 || X === w - 1 || Y === h - 1) edge = true; const nb = [X > 0 ? j - 1 : -1, X < w - 1 ? j + 1 : -1, j - w, j + w]; for (const k of nb) if (k >= 0 && k < N && !line[k] && !id[k]) { id[k] = n; st.push(k); } }
      if (edge || comp.length < 40) continue; const c = pal[n % pal.length];
      for (const j of comp) { d[j * 4] = c[0]; d[j * 4 + 1] = c[1]; d[j * 4 + 2] = c[2]; }
    }
    x.putImageData(D, 0, 0);
  }

  /* ---------- 그리기: 부드러운 선, 끝 이어 주기 ---------- */
  let pts = null, before = null;
  const ptE = e => { const b = ev.getBoundingClientRect(); return [(e.clientX - b.left) * (W / b.width), (e.clientY - b.top) * (H / b.height)]; };
  function style() { ex.lineCap = 'round'; ex.lineJoin = 'round'; ex.strokeStyle = tool === 'pen' ? '#000' : '#fff'; ex.lineWidth = tool === 'pen' ? RAD * 2 : RAD * 6; }
  function seg(a, b, c) { /* a에서 b를 지나 c 쪽으로: 가운데 점끼리 곡선으로 이어요 */
    ex.beginPath(); ex.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); ex.quadraticCurveTo(b[0], b[1], (b[0] + c[0]) / 2, (b[1] + c[1]) / 2); ex.stroke();
  }
  let raf = 0; const repaint = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paintEdit(); }); };
  ev.addEventListener('pointerdown', e => {
    if (pts) return; ev.setPointerCapture(e.pointerId); pushHist(); before = hist[hist.length - 1];
    const p0 = ptE(e); pts = [p0]; style();
    ex.beginPath(); ex.moveTo(p0[0], p0[1]); ex.lineTo(p0[0] + .1, p0[1]); ex.stroke(); repaint();
  });
  ev.addEventListener('pointermove', e => {
    if (!pts) return; const list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    (list.length ? list : [e]).forEach(ce => {
      const p1 = ptE(ce), last = pts[pts.length - 1]; if (Math.hypot(p1[0] - last[0], p1[1] - last[1]) < 2) return;
      pts.push(p1); style();
      if (pts.length === 2) { ex.beginPath(); ex.moveTo(pts[0][0], pts[0][1]); ex.lineTo((pts[0][0] + p1[0]) / 2, (pts[0][1] + p1[1]) / 2); ex.stroke(); }
      else seg(pts[pts.length - 3], pts[pts.length - 2], p1);
    });
    repaint();
  });
  function endStroke() {
    if (!pts) return; style();
    const n = pts.length, last = pts[n - 1];
    if (n > 1) { const pv = pts[n - 2]; ex.beginPath(); ex.moveTo((pv[0] + last[0]) / 2, (pv[1] + last[1]) / 2); ex.lineTo(last[0], last[1]); ex.stroke(); }
    if (tool === 'pen' && n > 1) {
      const first = pts[0], len = pts.reduce((s, p, i) => i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0, 0);
      /* 자기 시작점 가까이에서 끝나면 닫아 줘요 */
      if (len > SNAP * 3 && Math.hypot(last[0] - first[0], last[1] - first[1]) < Math.max(SNAP * 1.4, Math.min(len * .12, 90))) line(last, first);
      else { const t = nearest(last, before) || ownNear(pts); if (t) line(last, t); }
      const t0 = nearest(first, before); if (t0) line(first, t0);
    }
    pts = null; before = null; paintEdit();
  }
  ev.addEventListener('pointerup', endStroke);
  ev.addEventListener('pointercancel', endStroke);
  /* 자기 선의 앞부분 가까이에서 끝나면 (6, 숫자 9 모양처럼) 그쪽으로 이어 줘요 */
  function ownNear(p) {
    const last = p[p.length - 1]; let walked = 0, best = null, bd = SNAP;
    for (let i = p.length - 2; i >= 0; i--) {
      walked += Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); if (walked < SNAP * 3) continue;
      const d = Math.hypot(p[i][0] - last[0], p[i][1] - last[1]); if (d < bd) { bd = d; best = p[i]; }
    }
    return bd > RAD + 2 ? best : null;
  }
  function line(a, b) { ex.beginPath(); ex.moveTo(a[0], a[1]); ex.lineTo(b[0], b[1]); ex.stroke(); }
  /* 그리기 전 그림에서 가장 가까운 선 (이미 닿아 있으면 그대로 둬요) */
  function nearest(p, img) {
    if (!img) return null; const d = img.data, cx = Math.round(p[0]), cy = Math.round(p[1]);
    const dark = (x, y) => x >= 0 && y >= 0 && x < W && y < H && d[(y * W + x) * 4] < 128;
    const R0 = RAD + 2; /* 이 안에 선이 있으면 이미 닿아 있어요 */
    for (let dy = -R0; dy <= R0; dy++) for (let dx = -R0; dx <= R0; dx++) if (dx * dx + dy * dy <= R0 * R0 && dark(cx + dx, cy + dy)) return null;
    let best = null, bd = 1e9;
    for (let dy = -SNAP; dy <= SNAP; dy++) for (let dx = -SNAP; dx <= SNAP; dx++) {
      const dd = dx * dx + dy * dy; if (dd >= bd || dd > SNAP * SNAP) continue;
      if (dark(cx + dx, cy + dy)) { bd = dd; best = [cx + dx, cy + dy]; }
    }
    return best;
  }
  q('#mkToSave').onclick = () => {
    if (!trimmed()) { toast('먼저 그림을 그려 주세요'); return; }
    go('mkSave'); q('#mkName').value = q('#mkName').value || ('내 그림 ' + (mine.length + 1)); drawSavePrev();
  };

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
  q('#mkBack2').onclick = () => go('mkDraw');
  q('#mkSaveBtn').onclick = () => {
    const t = trimmed(); if (!t) { toast('선이 없어요'); return; }
    const name = (q('#mkName').value || '').trim() || ('내 그림 ' + (mine.length + 1));
    const m = { file: 'u' + Date.now(), name: name.slice(0, 20), move: move, flip: flip, png: t.toDataURL('image/png') };
    mine.push(m);
    if (!saveAll()) { mine.pop(); toast('저장할 공간이 부족해요. 안 쓰는 내 도안을 지워 주세요'); return; }
    toTpl(m).then(tp => { if (!tp) { toast('도안을 만들지 못했어요'); return; } addMineCard(tp); carM.scrollLeft = 0; dlg.classList.add('hidden'); q('#mkName').value = ''; toast('내 도안이 생겼어요!'); });
  };
})();
