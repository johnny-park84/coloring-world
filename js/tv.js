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

function receive(m) {
  const t = TPL.find(function (x) { return x.id === m.tpl; });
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
  else if (m.type === 'mode') { toast(cycleMode() + '!'); }
  else if (m.type === 'music') { toast(Music.toggle() ? '음악 켜요 ♪' : '음악 꺼요'); musicLabel(); }
}

link = Link.connect(room, 'tv', onMsg, function () { setStat(); });
setInterval(setStat, 5000);
setStat();

/* 3D 시작 → 유니콘 그림, models 폴더 모델 준비 → 저장된 친구들 불러오기 */
if (startWorld()) {
  coreReady.then(function () { return loadFolderDrawings(); }).then(function () { return loadFolderModels(); }).then(function () {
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
$('#full').onclick = function () {
  const d = document, el = d.documentElement;
  try {
    if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    else (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
  } catch (e) {}
};
$('#mode').onclick = function () { toast(cycleMode() + '!'); };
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
  if (d.fullscreenElement || d.webkitFullscreenElement) return;
  try { (el.requestFullscreen || el.webkitRequestFullscreen).call(el); } catch (e) {}
}
document.addEventListener('click', tvAutoFull);
document.addEventListener('keydown', tvAutoFull);

/* 배경음악: 바로 켜 보고, 막히면 리모컨을 처음 누를 때 켜져요 */
function musicLabel() { $('#music').textContent = Music.isOn() ? '음악 끄기' : '음악 켜기'; }
if (Music.isOn()) Music.start();
function musicKick() { if (Music.isOn()) Music.start(); }
document.addEventListener('click', musicKick);
document.addEventListener('keydown', musicKick);
$('#music').onclick = function () { Music.toggle(); musicLabel(); };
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

/* 새 친구 등장: 리본 현수막 + 양쪽 폭죽 */
var bannerT = 0;
function showBanner() {
  const b = $('#banner'); b.classList.add('show');
  clearTimeout(bannerT); bannerT = setTimeout(function () { b.classList.remove('show'); }, 3600);
  if (!R || !R.env || !R.env.fireworks) return;
  [0, 450, 900, 1400].forEach(function (d, i) {
    setTimeout(function () {
      R.env.fireworks(-7.5 - Math.random() * 2, 6 + Math.random() * 2, -1 + Math.random() * 3);
      R.env.fireworks(7.5 + Math.random() * 2, 6 + Math.random() * 2, -1 + Math.random() * 3);
    }, d);
  });
}
