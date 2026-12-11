/* 태블릿: 직접 그려서 내 도안 만들기
 * 흰 판에 같은 굵기의 검은 선으로 그려요 (지우개, 되돌리기, 다 지우기, 칸 보기).
 * 그릴 때는 그린 그대로 두고, 다 그린 뒤 '다음'을 누르면 가장 바깥 테두리의 끊긴 곳만 이어요.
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
  const RAD = 7, GAP = 32; /* GAP: 바깥선에서 이만큼(양쪽 합쳐 두 배)까지 벌어진 곳을 이어요 */
  let hist = [], showRegions = false, ends = [], fixed = null;
  function blank() { ex.fillStyle = '#fff'; ex.fillRect(0, 0, W, H); }
  blank();
  q('#makeCard').addEventListener('click', e => {
    e.stopPropagation(); dlg.classList.remove('hidden'); go('mkDraw');
    blank(); hist = []; ends = []; showRegions = false; q('#mkRegions').classList.remove('on'); setTool('pen'); paintEdit();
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
    clearArm = 0; pushHist(); blank(); ends = []; paintEdit();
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
    if (tool === 'pen') { ends.push(pts[0], last); }
    pts = null; before = null; paintEdit();
  }
  ev.addEventListener('pointerup', endStroke);
  ev.addEventListener('pointercancel', endStroke);
  function line(a, b) { ex.beginPath(); ex.moveTo(a[0], a[1]); ex.lineTo(b[0], b[1]); ex.stroke(); }
  /* ---------- 다 그린 뒤: 가장 바깥 테두리에서 끊긴 곳만 이어요 ----------
   * 선을 GAP만큼 부풀려 바깥을 찾고, 그 바깥을 다시 GAP만큼 넓히면 끊긴 틈 자리에 '닫힌 바깥선'이 생겨요.
   * 그 선 가운데 원래 선이 없는 부분만 그려 넣어요. 다리 사이처럼 좁고 작은 빈 곳은 건드리지 않고,
   * 선 끝이 그 근처에 있을 때만 끊긴 곳으로 봐요. 안쪽 선은 그대로예요. */
  function distTo(src, w, h) { /* src[i]가 1인 곳까지의 거리 (두 번 훑기) */
    const D = new Float32Array(w * h), INF = 1e6, d2 = 1.4142;
    for (let i = 0; i < w * h; i++) D[i] = src[i] ? 0 : INF;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; let v = D[i]; if (!v) continue;
      if (x > 0) v = Math.min(v, D[i - 1] + 1); if (y > 0) { v = Math.min(v, D[i - w] + 1); if (x > 0) v = Math.min(v, D[i - w - 1] + d2); if (x < w - 1) v = Math.min(v, D[i - w + 1] + d2); } D[i] = v; }
    for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; let v = D[i]; if (!v) continue;
      if (x < w - 1) v = Math.min(v, D[i + 1] + 1); if (y < h - 1) { v = Math.min(v, D[i + w] + 1); if (x < w - 1) v = Math.min(v, D[i + w + 1] + d2); if (x > 0) v = Math.min(v, D[i + w - 1] + d2); } D[i] = v; }
    return D;
  }
  function flood(ok, w, h) { /* 테두리에서 시작해 ok인 곳으로 퍼지기 */
    const out = new Uint8Array(w * h), st = [];
    const push = i => { if (ok[i] && !out[i]) { out[i] = 1; st.push(i); } };
    for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); } for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
    while (st.length) { const j = st.pop(), X = j % w; if (X > 0) push(j - 1); if (X < w - 1) push(j + 1); if (j >= w) push(j - w); if (j < (h - 1) * w) push(j + w); }
    return out;
  }
  function fixOutline() {
    const w = W, h = H, N = w * h, d = ex.getImageData(0, 0, w, h).data, line = new Uint8Array(N);
    for (let i = 0; i < N; i++) line[i] = d[i * 4] < 128 ? 1 : 0;
    const D1 = distTo(line, w, h), free = new Uint8Array(N), open0 = new Uint8Array(N);
    for (let i = 0; i < N; i++) { free[i] = D1[i] > GAP ? 1 : 0; open0[i] = line[i] ? 0 : 1; }
    const outA = flood(free, w, h);               /* 틈이 막혔다고 칠 때의 바깥 (부푼 선 기준) */
    const D2 = distTo(outA, w, h), outC = new Uint8Array(N);
    for (let i = 0; i < N; i++) outC[i] = !line[i] && D2[i] <= GAP ? 1 : 0;   /* 닫힌 바깥 */
    const out0 = flood(open0, w, h);              /* 지금 실제 바깥 */
    /* 새는 곳: 지금은 바깥인데 닫힌 바깥은 아닌 곳. 덩어리로 나눠 크기와 선 끝을 봐요 */
    const lab = new Int32Array(N), sizes = [0], st = [];
    for (let i = 0; i < N; i++) {
      if (!out0[i] || outC[i] || lab[i]) continue; const n = sizes.length; let c = 0; lab[i] = n; st.push(i);
      while (st.length) { const j = st.pop(), X = j % w; c++; const nb = [X > 0 ? j - 1 : -1, X < w - 1 ? j + 1 : -1, j - w, j + w];
        for (const k of nb) if (k >= 0 && k < N && out0[k] && !outC[k] && !lab[k]) { lab[k] = n; st.push(k); } }
      sizes.push(c);
    }
    const keep = new Uint8Array(sizes.length), near = new Uint8Array(sizes.length);
    ends.forEach(p => { const cx = Math.round(p[0]), cy = Math.round(p[1]), R = RAD + 6;
      for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const x = cx + dx, y = cy + dy; if (x >= 0 && y >= 0 && x < w && y < h && lab[y * w + x]) near[lab[y * w + x]] = 1; } });
    for (let n = 1; n < sizes.length; n++) keep[n] = sizes[n] >= 2500 && near[n] ? 1 : 0;
    /* 닫힌 바깥선 가운데, 원래 선에서 떨어진 부분만 그려 넣어요 */
    const pts2 = [];
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x; if (!lab[i] || !keep[lab[i]] || D1[i] <= 3) continue;
      if (outC[i - 1] || outC[i + 1] || outC[i - w] || outC[i + w]) pts2.push([x, y]);
    }
    const img = document.createElement('canvas'); img.width = w; img.height = h; const ix = img.getContext('2d'); ix.drawImage(ec, 0, 0);
    const mark = document.createElement('canvas'); mark.width = w; mark.height = h; const mx = mark.getContext('2d'); mx.drawImage(ec, 0, 0);
    ix.fillStyle = '#000'; mx.fillStyle = '#ff4f8b';
    [ix, mx].forEach(c => { c.beginPath(); pts2.forEach(p => { c.moveTo(p[0] + RAD, p[1]); c.arc(p[0], p[1], RAD, 0, 6.29); }); c.fill(); });
    let spots = 0; for (let n = 1; n < sizes.length; n++) spots += keep[n];
    return { img: img, mark: mark, count: pts2.length ? spots : 0 };
  }
  q('#mkToSave').onclick = () => {
    if (!trimmed(ec)) { toast('먼저 그림을 그려 주세요'); return; }
    fixed = fixOutline();
    useFix = true; q('#mkFixT').classList.toggle('hidden', !fixed.count); fixLabel();
    if (fixed.count) toast('바깥선 끊긴 곳을 이어 줬어요');
    go('mkSave'); q('#mkName').value = q('#mkName').value || ('내 그림 ' + (mine.length + 1)); drawSavePrev();
  };

  /* ---------- 이름, 움직임, 저장 ---------- */
  let move = ['walk', 'hop'], flip = false;
  document.querySelectorAll('#mkMoves button').forEach(b => b.onclick = () => {
    document.querySelectorAll('#mkMoves button').forEach(z => z.classList.remove('on')); b.classList.add('on'); move = b.dataset.m.split(',');
  });
  q('#mkFlip').onclick = () => { flip = !flip; drawSavePrev(); };
  /* 이어 준 곳이 마음에 안 들면 빼고 저장할 수 있어요 */
  let useFix = true;
  function fixLabel() { q('#mkFixT').textContent = useFix ? '🩹 이어 준 곳 빼기' : '🩹 바깥선 이어 주기'; }
  q('#mkFixT').onclick = () => { useFix = !useFix; fixLabel(); drawSavePrev(); };
  function trimmed(src) {
    src = src || (fixed && useFix ? fixed.img : ec);
    const w = src.width, h = src.height, D = src.getContext('2d').getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (D[(y * w + x) * 4] < 128) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 <= x0) return null; const m = 12; x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(w - 1, x1 + m); y1 = Math.min(h - 1, y1 + m);
    const c = document.createElement('canvas'); c.width = x1 - x0 + 1; c.height = y1 - y0 + 1; c.getContext('2d').drawImage(src, x0, y0, c.width, c.height, 0, 0, c.width, c.height); return c;
  }
  /* 미리 보기: 이어 준 곳을 분홍색으로 보여 줘요 (저장은 검은 선) */
  function trimmedLike(src) {
    const t = trimmed(); if (!t) return null; const box = trimBox(fixed.img);
    const c = document.createElement('canvas'); c.width = t.width; c.height = t.height; c.getContext('2d').drawImage(src, box[0], box[1], t.width, t.height, 0, 0, t.width, t.height); return c;
  }
  function trimBox(src) {
    const w = src.width, h = src.height, D = src.getContext('2d').getImageData(0, 0, w, h).data; let x0 = w, y0 = h;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (D[(y * w + x) * 4] < 128) { if (x < x0) x0 = x; if (y < y0) y0 = y; }
    return [Math.max(0, x0 - 12), Math.max(0, y0 - 12)];
  }
  function drawSavePrev() {
    const t = fixed && fixed.count && useFix ? trimmedLike(fixed.mark) : trimmed(), c = q('#mkPrev'), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); if (!t) return;
    const s = Math.min((c.width - 20) / t.width, (c.height - 20) / t.height); x.save(); x.translate(c.width / 2, c.height / 2); if (flip) x.scale(-1, 1); x.drawImage(t, -t.width * s / 2, -t.height * s / 2, t.width * s, t.height * s); x.restore();
  }
  q('#mkBack2').onclick = () => { fixed = null; go('mkDraw'); };
  q('#mkSaveBtn').onclick = () => {
    const t = trimmed(); if (!t) { toast('선이 없어요'); return; }
    const name = (q('#mkName').value || '').trim() || ('내 그림 ' + (mine.length + 1));
    const m = { file: 'u' + Date.now(), name: name.slice(0, 20), move: move, flip: flip, png: t.toDataURL('image/png') };
    mine.push(m);
    if (!saveAll()) { mine.pop(); toast('저장할 공간이 부족해요. 안 쓰는 내 도안을 지워 주세요'); return; }
    toTpl(m).then(tp => { if (!tp) { toast('도안을 만들지 못했어요'); return; } addMineCard(tp); carM.scrollLeft = 0; fixed = null; dlg.classList.add('hidden'); q('#mkName').value = ''; toast('내 도안이 생겼어요!'); });
  };
})();
