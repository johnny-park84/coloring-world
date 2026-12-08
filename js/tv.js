/* TV: 놀이 나라 화면 + 태블릿에서 온 그림 받기
 * webOS 4.x(Chromium 53)에서도 돌아가도록 최신 문법을 피했어요. */
let room = '';
try { room = localStorage.getItem('cw-room') || ''; } catch (e) {}
if (room.length !== 5) { room = Link.newCode(); try { localStorage.setItem('cw-room', room); } catch (e) {} }
if (Link.urlRoom()) room = Link.urlRoom(); /* 시험 페이지에서 코드를 정해 줄 때 */
$('#code').textContent = room;

let link = null, tabletSeen = 0;
/* 코드 안내 상자: 누르면 접히고 다시 누르면 펼쳐져요 (null = 연결되면 저절로 접기) */
let codeFold = null;
try { const f = localStorage.getItem('cw-codefold'); if (f === '1') codeFold = true; } catch (e) {}
$('#codeBox').onclick = function () {
  codeFold = !$('#codeBox').classList.contains('small');
  try { localStorage.setItem('cw-codefold', codeFold ? '1' : '0'); } catch (e) {}
  setStat();
};
const queue = [];
let worldReady = false;

function setStat() {
  const live = Date.now() - tabletSeen < 20000;
  $('#stat').textContent = !link ? '연결 준비 중' : live ? '태블릿 연결됨' : '태블릿을 기다리는 중';
  $('#codeBox').className = (codeFold === null ? live : codeFold) ? 'small' : '';
}

let toastT = 0;
function toast(t) {
  const to = $('#toast'); to.textContent = t; to.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(function () { to.classList.remove('show'); }, 2200);
}

/* 태블릿에서 만든 '내 도안'은 그림을 함께 받아서 TV에도 기억해 둬요 */
const MINE_KEY = 'cw-tv-mine';
function mineStore() { try { return JSON.parse(localStorage.getItem(MINE_KEY) || '{}'); } catch (e) { return {}; } }
function mineSave(id, img, meta) {
  const s = mineStore(); s[id] = { img: img, meta: meta || {} };
  const keep = {}; (typeof saved !== 'undefined' ? saved : []).forEach(function (e) { keep[e.t] = 1; }); keep[id] = 1;
  Object.keys(s).forEach(function (k) { if (!keep[k]) delete s[k]; });
  try { localStorage.setItem(MINE_KEY, JSON.stringify(s)); } catch (e) {}
}
function buildMine(id, img, meta) {
  return new Promise(function (ok) {
    const im = new Image();
    im.onload = function () {
      try { const m = { file: id.replace(/^d-/, ''), name: meta && meta.name || '내 그림', move: meta && meta.move || 'walk', flip: !!(meta && meta.flip) }; const t = buildDrawing(im, m); t.custom = true; TPL.push(t); ok(t); }
      catch (e) { ok(null); }
    };
    im.onerror = function () { ok(null); }; im.src = img;
  });
}
function loadMine() {
  const s = mineStore(), ids = Object.keys(s); let p = Promise.resolve();
  ids.forEach(function (id) { p = p.then(function () { if (!TPL.some(function (x) { return x.id === id; })) return buildMine(id, s[id].img, s[id].meta); }); });
  return p;
}
function receive(m) {
  const t = TPL.find(function (x) { return x.id === m.tpl; });
  if (!t && m.tplImg) { buildMine(m.tpl, m.tplImg, m.tplMeta).then(function (nt) { if (nt) { const mm = Object.assign({}, m); delete mm.tplImg; receive(mm); mineSave(m.tpl, m.tplImg, m.tplMeta); } }); return; }
  if (!t) { console.warn('모르는 도안', m.tpl); return; }
  const im = new Image();
  im.onload = function () {
    const c = toCanvas(im);
    const comp = composeCanvas(t, c);
    function addStickers(stk) {
      /* 도안 밖에 붙인 스티커도 보이게: 스티커 자리(흰색)만큼 그림을 더해요 */
      const m2 = toCanvas(stk), mx = m2.getContext('2d'), d = mx.getImageData(0, 0, W, H), p = d.data;
      for (let i = 0; i < p.length; i += 4) { p[i + 3] = p[i] > 110 ? 255 : 0; }
      mx.putImageData(d, 0, 0);
      const e = document.createElement('canvas'); e.width = W; e.height = H; const ex = e.getContext('2d');
      ex.drawImage(c, 0, 0); ex.globalCompositeOperation = 'destination-in'; ex.drawImage(m2, 0, 0);
      const cx2 = comp.getContext('2d'); cx2.globalCompositeOperation = 'source-over'; cx2.drawImage(e, 0, 0);
    }
    function done(glit) {
      endDemo();
      addCreature(t, comp, true, glit, m.av);
      rememberCrew(t, comp, glit, m.av);
      showBanner();
      Music.chime();
      if (link) link.send({ type: 'ack', id: m.id });
    }
    function withGlit() {
      if (!m.glit) { done(null); return; }
    const gi = new Image();
    gi.onload = function () { done(toCanvas(gi)); };
    gi.onerror = function () { done(null); };
    gi.src = m.glit;
    }
    if (m.stk && (!t.raster || t.drawn)) {
      const si = new Image();
      si.onload = function () { addStickers(si); withGlit(); };
      si.onerror = withGlit;
      si.src = m.stk;
    } else withGlit();
  };
  im.src = m.img;
}

function onMsg(m) {
  if (m.role !== 'tablet') return;
  tabletSeen = Date.now(); setStat();
  /* 최대 친구 수는 누군가 설정에서 직접 바꿨을 때만 적용 (여러 태블릿이 붙어도 값이 왔다 갔다 하지 않게) */
  if (m.type === 'config' && m.max) setMaxC(m.max);
  if (m.type === 'hello') link.send({ type: 'here' });
  else if (m.type === 'config') { toast('친구 ' + MAXC + '마리까지 함께 놀아요'); }
  else if (m.type === 'draw') { if (worldReady) receive(m); else queue.push(m); }
  else if (m.type === 'clear') { clearCrew(); toast('친구들이 집에 갔어요'); }
  else if (m.type === 'theme') { const n = setThemeById(m.theme); if (n) toast(n + '!'); link.send({ type: 'themeAck', theme: themeId() }); }
  else if (m.type === 'music') { toast(Music.toggle() ? '음악 켜요 ♪' : '음악 꺼요'); musicLabel(); }
}

link = Link.connect(room, 'tv', onMsg, function () { setStat(); });
setInterval(setStat, 5000);
setStat();

/* 3D 세상 시작 → 그림 도안 준비 → 저장된 친구들 불러오기 */
if (startWorld()) {
  coreReady.then(function () { return loadFolderDrawings(); }).then(loadMine).then(function () {
    restoreCrew();
    worldReady = true;
    queue.splice(0).forEach(receive);
  });
}

/* 리모컨/마우스 조작: 움직이면 버튼이 잠깐 보여요 */
let hideT = 0;
function showUi() {
  document.body.classList.add('ui');
  clearTimeout(hideT); hideT = setTimeout(function () { document.body.classList.remove('ui'); }, 4000);
}
document.addEventListener('mousemove', showUi);
document.addEventListener('keydown', showUi);
/* 아이폰은 브라우저 전체 화면을 지원하지 않아서, 홈 화면에 추가하는 방법을 안내해요 */
function fsSupported() { const d = document, el = d.documentElement;
  return !!(el.requestFullscreen || el.webkitRequestFullscreen); }
function standalone() { try { return navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches); } catch (e) { return false; } }
if (standalone()) $('#full').classList.add('hidden');
$('#full').onclick = function () {
  if (!fsSupported()) { $('#fsGuide').classList.remove('hidden'); return; }
  const d = document, el = d.documentElement;
  try {
    if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    else (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
  } catch (e) {}
};
$('#fsClose').onclick = function (e) { e.stopPropagation(); $('#fsGuide').classList.add('hidden'); };
$('#mode').onclick = function () { toast(cycleTheme() + '!'); };
function avLabel() { $('#avBtn').textContent = avOn() ? '프로필 끄기' : '프로필 켜기'; }
avLabel();
$('#avBtn').onclick = function () { toast(toggleAv() ? '프로필 사진 보여요' : '프로필 사진 숨겨요'); avLabel(); };
$('#reset').onclick = function () { clearCrew(); toast('친구들이 집에 갔어요'); };
$('#newCode').onclick = function () {
  room = Link.newCode(); try { localStorage.setItem('cw-room', room); } catch (e) {}
  location.reload();
};

/* 리모컨으로 처음 누르면 저절로 전체 화면 */
let tvFullTried = false;
function tvAutoFull() {
  if (tvFullTried) return; tvFullTried = true;
  const d = document, el = d.documentElement;
  if (d.fullscreenElement || d.webkitFullscreenElement || !fsSupported()) return;
  try { (el.requestFullscreen || el.webkitRequestFullscreen).call(el); } catch (e) {}
}
document.addEventListener('click', tvAutoFull);
document.addEventListener('keydown', tvAutoFull);

/* 배경음악: 바로 켜 보고, 막히면 리모컨을 처음 누를 때 켜져요 */
function musicLabel() { $('#music').textContent = Music.isOn() ? '음악 끄기' : '음악 켜기'; }
Music.setTheme(themeId());
if (Music.isOn()) Music.start();
function musicKick() { Music.setTheme(themeId());
if (Music.isOn()) Music.start(); setTimeout(soundTapCheck, 300); }
/* 소리가 막혀 있으면 "눌러서 소리 켜기"를 보여 줘요. 아이폰은 touchstart가 아니라 touchend에서 소리가 풀려요 */
function soundTapCheck() { $('#soundTap').classList.toggle('hidden', !Music.isOn() || Music.running()); }
document.addEventListener('click', musicKick);
document.addEventListener('keydown', musicKick);
document.addEventListener('touchend', musicKick);
$('#soundTap').onclick = function (e) { e.stopPropagation(); musicKick(); };
setTimeout(soundTapCheck, 1500);
$('#music').onclick = function () { Music.toggle(); musicLabel(); setTimeout(soundTapCheck, 300); };
musicLabel();

/* 오래 켜 두어도 느려지지 않게 2시간마다 조용히 새로고침해요 (친구들은 TV에 저장돼 있어서 그대로예요) */
setTimeout(function () { location.reload(); }, 2 * 60 * 60 * 1000);

/* 화면 켜짐 유지: 휴대폰·맥 브라우저에서 이 화면이 열려 있는 동안 화면이 꺼지지 않게 해요 (지원하는 브라우저에서만) */
var wakeLockObj = null;
function keepScreenOn() {
  if (!navigator.wakeLock || !navigator.wakeLock.request || wakeLockObj) return;
  navigator.wakeLock.request('screen').then(function (l) {
    wakeLockObj = l; l.addEventListener('release', function () { wakeLockObj = null; });
  }).catch(function () {});
}
keepScreenOn();
document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') keepScreenOn(); });
document.addEventListener('click', keepScreenOn);

/* 새 친구 등장: 흰 리본 현수막 + 양쪽 꼬깔 폭죽 (줄을 당겼다가 펑!) */
var bannerT = 0, popBusy = false;
function showBanner() {
  const b = $('#banner'); b.classList.add('show');
  clearTimeout(bannerT); bannerT = setTimeout(function () { b.classList.remove('show'); }, 3600);
  popPoppers();
}
function popPoppers() {
  if (popBusy) return; popBusy = true;
  const ps = [].slice.call(document.querySelectorAll('.popper'));
  ps.forEach(function (p) { p.classList.add('show'); });
  setTimeout(function () { ps.forEach(function (p) { p.classList.add('pull'); }); }, 650);
  setTimeout(function () {
    ps.forEach(function (p) { p.classList.remove('pull'); p.classList.add('pop'); shootFrom(p); });
    setTimeout(function () { ps.forEach(function (p) { p.classList.remove('pop'); }); }, 180);
  }, 1150);
  setTimeout(function () { ps.forEach(function (p) { p.classList.remove('show'); }); popBusy = false; }, 3300);
}
var parts = [], popRaf = 0;
const POPC = ['#ff5c8a', '#ffd84a', '#5cc8ff', '#7ee08a', '#b48cff', '#ff9f43', '#ffffff'];
function shootFrom(p) {
  const left = p.classList.contains('L'), ang = (left ? 38 : -38) * Math.PI / 180;
  /* 꼬깔 입구(위쪽 가운데)를 회전한 위치 */
  const ox = p.offsetLeft + 80, oy = p.offsetTop + 214;
  const mx = ox + Math.sin(ang) * 190, my = oy - Math.cos(ang) * 190;
  const dir = -Math.PI / 2 + ang, cv = $('#popC');
  fitPopC(cv);const k = cv.width / window.innerWidth;
  for (let i = 0; i < 90; i++) {
    const a = dir + (Math.random() - .5) * .8, sp = (12 + Math.random() * 16) * k;
    const streamer = i % 6 === 0;
    parts.push({ x: mx * k, y: my * k, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, rot: Math.random() * 6, vr: (Math.random() - .5) * .4,
      w: (streamer ? 6 : 10 + Math.random() * 8) * k, h: (streamer ? 70 + Math.random() * 50 : 6 + Math.random() * 6) * k,
      c: POPC[(Math.random() * POPC.length) | 0], life: 3.2 + Math.random(), s: streamer, ph: Math.random() * 6 });
  }
  if (!popRaf) popRaf = requestAnimationFrame(popLoop);
}
var popLast = 0;
function fitPopC(cv) {
  const d = Math.min(2, window.devicePixelRatio || 1), W2 = Math.round(window.innerWidth * d), H2 = Math.round(window.innerHeight * d);
  if (cv.width !== W2 || cv.height !== H2) { cv.width = W2; cv.height = H2; }
}
function popLoop(ts) {
  const cv = $('#popC'), x = cv.getContext('2d');
  fitPopC(cv);
  const dt = Math.min(.05, popLast ? (ts - popLast) / 1000 : .016); popLast = ts;
  x.clearRect(0, 0, cv.width, cv.height);
  const g = cv.height * .55;
  parts = parts.filter(function (q) { return (q.life -= dt) > 0 && q.y < cv.height + 200; });
  parts.forEach(function (q) {
    q.vx *= .985; q.vy = q.vy * .985 + g * dt * .06; q.x += q.vx * dt * 60; q.y += q.vy * dt * 60; q.rot += q.vr; q.ph += dt * 8;
    x.save(); x.globalAlpha = Math.min(1, q.life); x.translate(q.x, q.y); x.rotate(q.rot);
    x.fillStyle = q.c; x.strokeStyle = q.c;
    if (q.s) { x.lineWidth = q.w; x.lineCap = 'round'; x.beginPath();
      for (let j = 0; j <= 10; j++) { const yy = -q.h / 2 + q.h * j / 10, xx = Math.sin(q.ph + j * .9) * q.w * 1.6; if (j) x.lineTo(xx, yy); else x.moveTo(xx, yy); }
      x.stroke(); }
    else { x.scale(1, Math.abs(Math.cos(q.ph))); x.fillRect(-q.w / 2, -q.h / 2, q.w, q.h); }
    x.restore();
  });
  if (parts.length) popRaf = requestAnimationFrame(popLoop); else { popRaf = 0; popLast = 0; x.clearRect(0, 0, cv.width, cv.height); }
}
