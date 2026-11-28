/* TV 배경음악: 잔잔한 오르골 소리를 브라우저가 직접 만들어요 (음악 파일 없음, 직접 만든 곡)
 * 소리는 그래픽과 따로 처리돼서 3D 성능에는 거의 영향이 없어요.
 * TV(옛 브라우저)에서도 돌아가도록 옛 문법으로 썼어요. */
var Music = (function () {
  var ctx = null, master = null, timer = null, step = 0, nextT = 0, on = true, started = false;
  try { on = localStorage.getItem('cw-music') !== '0'; } catch (e) {}
  var BPM = 72, EIGHTH = 60 / BPM / 2, VOL = 0.42;
  /* 코드 진행 C - Am - F - G (두 번), 멜로디 8마디 */
  var CHORDS = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]];
  var MEL = [
    67, 0, 64, 0, 67, 0, 72, 0,
    69, 0, 67, 0, 64, 0, 0, 0,
    65, 0, 69, 0, 72, 0, 69, 0,
    67, 0, 0, 0, 62, 0, 0, 0,
    64, 0, 67, 0, 72, 0, 76, 0,
    74, 0, 72, 0, 69, 0, 0, 0,
    72, 0, 69, 0, 65, 0, 67, 0,
    67, 0, 62, 0, 60, 0, 0, 0
  ];
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  /* 오르골 같은 맑은 소리 */
  function bell(t, m, vol, dur) {
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(master);
    var o1 = ctx.createOscillator(); o1.type = 'sine'; o1.frequency.setValueAtTime(hz(m), t); o1.connect(g);
    var g2 = ctx.createGain(); g2.gain.value = 0.25; g2.connect(g);
    var o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.setValueAtTime(hz(m) * 3, t); o2.connect(g2);
    o1.start(t); o2.start(t); o1.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  }
  /* 은은한 바탕 화음 */
  function pad(t, notes, dur) {
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.035, t + 0.6);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    g.connect(master);
    for (var i = 0; i < notes.length; i++) {
      var o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(hz(notes[i] - 12), t); o.connect(g);
      o.start(t); o.stop(t + dur + 0.05);
    }
  }
  function play(s, t) {
    var bar = Math.floor(s / 8), ch = CHORDS[bar % 4];
    if (s % 8 === 0) pad(t, ch, EIGHTH * 8);
    if (s % 2 === 0) bell(t, ch[(s / 2) % 3] - 12, 0.045, 1.3);
    if (MEL[s]) bell(t, MEL[s] + 12, 0.085, 1.8);
  }
  function schedule() {
    if (!ctx) return;
    while (nextT < ctx.currentTime + 0.35) {
      play(step, nextT);
      nextT += EIGHTH; step = (step + 1) % MEL.length;
    }
  }
  function ensure() {
    if (ctx) return true;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = on ? VOL : 0;
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200;
    master.connect(lp); lp.connect(ctx.destination);
    return true;
  }
  /* 시작: 브라우저가 소리를 막으면, 리모컨을 처음 누를 때 다시 시도해요 */
  function start() {
    if (!ensure()) return;
    if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
    if (started) return;
    started = true; nextT = ctx.currentTime + 0.2; step = 0;
    timer = setInterval(schedule, 100);
  }
  function setOn(v) {
    on = v; try { localStorage.setItem('cw-music', v ? '1' : '0'); } catch (e) {}
    if (master) master.gain.setTargetAtTime(v ? VOL : 0, ctx.currentTime, 0.2);
    if (v) start();
    return on;
  }
  /* 새 친구가 오면 반짝 소리 */
  function chime() {
    if (!ctx || !on) return;
    var t = ctx.currentTime + 0.02, notes = [84, 88, 91, 96, 100];
    for (var i = 0; i < notes.length; i++) bell(t + i * 0.07, notes[i], 0.07, 0.9);
  }
  return { start: start, toggle: function () { return setOn(!on); }, isOn: function () { return on; }, chime: chime };
})();
