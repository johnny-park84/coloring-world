/* TV 배경음악: 밝고 통통 튀는 오르골 소리를 브라우저가 직접 만들어요 (음악 파일 없음, 직접 만든 곡)
 * 소리는 그래픽과 따로 처리돼서 3D 성능에는 거의 영향이 없어요.
 * TV(옛 브라우저)에서도 돌아가도록 옛 문법으로 썼어요. */
var Music = (function () {
  var ctx = null, master = null, timer = null, step = 0, nextT = 0, on = true, started = false;
  try { on = localStorage.getItem('cw-music') !== '0'; } catch (e) {}
  var BPM = 104, EIGHTH = 60 / BPM / 2, VOL = 0.4, JINGLE = false;
  /* 밝은 코드 진행 C - F - G - C - Am - F - G - C, 통통 튀는 멜로디 8마디 (직접 만든 곡) */
  var CHORDS = [[60, 64, 67], [53, 57, 60], [55, 59, 62], [60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62], [60, 64, 67]];
  var MEL = [
    72, 76, 79, 76, 72, 0, 79, 0,
    77, 0, 81, 0, 77, 76, 74, 0,
    74, 79, 74, 71, 67, 0, 71, 74,
    72, 0, 76, 0, 72, 0, 0, 0,
    76, 0, 81, 0, 79, 76, 72, 0,
    74, 76, 77, 0, 81, 0, 77, 0,
    79, 0, 74, 0, 71, 74, 79, 0,
    84, 0, 79, 0, 72, 0, 0, 0
  ];
  /* 크리스마스: 징글벨 (작자 1857년, 저작권 없는 옛 노래) + 썰매 방울 소리 */
  var G = [55, 59, 62], Cc = [52, 55, 60], A7 = [57, 61, 67], D7 = [54, 57, 60];
  var X_CHORDS = [G, G, G, G, Cc, G, A7, D7, G, G, G, G, Cc, G, D7, G];
  var J1 = [71, 0, 71, 0, 71, 0, 0, 0, 71, 0, 71, 0, 71, 0, 0, 0, 71, 0, 74, 0, 67, 0, 0, 69, 71, 0, 0, 0, 0, 0, 0, 0];
  var X_MEL = [].concat(J1,
    [72, 0, 72, 0, 72, 0, 0, 72, 72, 0, 71, 0, 71, 0, 71, 71, 71, 0, 69, 0, 69, 0, 71, 0, 69, 0, 0, 0, 74, 0, 0, 0],
    J1,
    [72, 0, 72, 0, 72, 0, 0, 72, 72, 0, 71, 0, 71, 0, 71, 71, 74, 0, 74, 0, 72, 0, 69, 0, 67, 0, 0, 0, 0, 0, 0, 0]
  ).map(function (n) { return n ? n + 12 : 0; });
  /* 새 배경들의 곡 (모두 직접 만든 곡) */
  var C3 = [60, 64, 67], Am = [57, 60, 64], F3 = [53, 57, 60], G3 = [55, 59, 62], Dm = [50, 53, 57], E3 = [52, 56, 59], Em = [52, 55, 59], D3 = [50, 54, 57];
  var TUNES = {
    party: { bpm: 104, spb: 8, chords: CHORDS, mel: MEL, perc: 'tick' },
    xmas: { bpm: 118, spb: 8, chords: X_CHORDS, mel: X_MEL, perc: 'jingle' },
    sea: { bpm: 100, spb: 8, perc: 'blip', chords: [C3, Am, F3, G3, C3, Am, Dm, G3],
      mel: [76, 0, 79, 0, 84, 0, 79, 0, 81, 0, 0, 79, 76, 0, 0, 0, 77, 0, 81, 0, 84, 0, 81, 0, 79, 0, 0, 0, 74, 0, 0, 0,
        76, 79, 84, 0, 83, 0, 79, 0, 81, 0, 76, 0, 72, 0, 0, 0, 74, 0, 77, 0, 81, 0, 79, 77, 76, 0, 74, 0, 72, 0, 0, 0] },
    space: { bpm: 84, spb: 8, perc: 'arp', chords: [Am, F3, C3, G3, Am, F3, G3, E3],
      mel: [76, 0, 0, 0, 0, 0, 72, 0, 77, 0, 0, 0, 76, 0, 0, 0, 79, 0, 0, 0, 0, 0, 76, 0, 74, 0, 0, 0, 0, 0, 0, 0,
        81, 0, 0, 0, 79, 0, 76, 0, 77, 0, 0, 0, 72, 0, 0, 0, 74, 0, 0, 0, 79, 0, 0, 0, 80, 0, 0, 0, 0, 0, 0, 0] },
    seol: { bpm: 92, spb: 6, perc: 'janggu', chords: [G3, Em, C3, D3, G3, Em, C3, G3],
      mel: [74, 0, 0, 76, 74, 0, 71, 0, 69, 0, 67, 0, 69, 0, 71, 0, 74, 0, 76, 0, 0, 0, 0, 0,
        79, 0, 76, 0, 74, 0, 71, 0, 74, 0, 76, 0, 74, 0, 71, 69, 67, 0, 67, 0, 0, 0, 0, 0].map(function (n) { return n ? n + 5 : 0; }) },
    dino: { bpm: 112, spb: 8, perc: 'drum', chords: [C3, C3, F3, G3, C3, Am, F3, G3],
      mel: [72, 0, 72, 76, 0, 79, 0, 0, 76, 0, 74, 0, 72, 0, 0, 0, 77, 0, 77, 81, 0, 77, 0, 0, 79, 0, 0, 0, 74, 0, 0, 0,
        72, 0, 76, 0, 79, 0, 84, 0, 81, 0, 79, 0, 76, 0, 0, 0, 77, 0, 76, 0, 74, 0, 72, 0, 74, 0, 79, 0, 72, 0, 0, 0] },
    park: { bpm: 150, spb: 6, perc: 'waltz', chords: [C3, C3, G3, G3, F3, C3, G3, C3],
      mel: [79, 0, 76, 0, 77, 0, 79, 0, 0, 0, 84, 0, 83, 0, 79, 0, 81, 0, 79, 0, 0, 0, 0, 0,
        81, 0, 77, 0, 81, 0, 79, 0, 76, 0, 72, 0, 74, 0, 79, 0, 77, 0, 76, 0, 0, 0, 72, 0] },
    rbow: { bpm: 120, spb: 8, perc: 'arp', chords: [C3, G3, Am, F3, C3, G3, F3, G3],
      mel: [76, 0, 79, 0, 84, 0, 83, 0, 79, 0, 0, 0, 74, 0, 79, 0, 81, 0, 84, 0, 83, 0, 81, 0, 77, 0, 0, 0, 77, 0, 81, 0,
        76, 0, 79, 0, 84, 0, 86, 0, 88, 0, 86, 0, 84, 0, 79, 0, 81, 0, 79, 0, 77, 0, 74, 0, 79, 0, 0, 0, 0, 0, 0, 0] },
    /* 할로윈: 살금살금 깡총거리는 귀여운 단조 곡 */
    hween: { bpm: 112, spb: 8, perc: 'tick', chords: [Am, Am, Dm, E3, Am, F3, Dm, E3],
      mel: [69, 0, 72, 0, 76, 0, 72, 0, 69, 0, 0, 0, 71, 0, 72, 0, 74, 0, 77, 0, 81, 0, 77, 0, 76, 0, 0, 0, 68, 0, 71, 0,
        69, 0, 72, 0, 76, 0, 79, 0, 77, 0, 76, 0, 74, 0, 72, 0, 74, 0, 77, 0, 76, 0, 74, 0, 71, 0, 68, 0, 69, 0, 0, 0] }
  };
  var cur = TUNES.party;
  function setTheme(id) {
    var t = TUNES[id] || TUNES.party; if (t === cur) return;
    cur = t; BPM = t.bpm; EIGHTH = 60 / BPM / 2; CHORDS_NOW = t.chords; MEL_NOW = t.mel; step = 0;
    if (ctx) nextT = Math.max(nextT, ctx.currentTime + 0.25);
  }
  var CHORDS_NOW = CHORDS, MEL_NOW = MEL;
  var noiseBuf = null;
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
    g.gain.linearRampToValueAtTime(0.022, t + 0.3);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    g.connect(master);
    for (var i = 0; i < notes.length; i++) {
      var o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(hz(notes[i] - 12), t); o.connect(g);
      o.start(t); o.stop(t + dur + 0.05);
    }
  }
  /* 가벼운 찰랑 소리 (박자) */
  function tick(t, vol) {
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.06), ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    }
    var src = ctx.createBufferSource(); src.buffer = noiseBuf;
    var f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 6000;
    var g = ctx.createGain(); g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(master); src.start(t);
  }
  /* 뽀글 (바닷속) */
  function blip(t, vol) {
    var g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(0.0001, t + .12); g.connect(master);
    var o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(700 + Math.random() * 300, t); o.frequency.exponentialRampToValueAtTime(1600 + Math.random() * 500, t + .1); o.connect(g); o.start(t); o.stop(t + .15);
  }
  /* 둥 (북) */
  function drum(t, vol, f0) {
    var g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + .3); g.connect(master);
    var o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f0 || 150, t); o.frequency.exponentialRampToValueAtTime((f0 || 150) * .4, t + .25); o.connect(g); o.start(t); o.stop(t + .32);
  }
  function play(s, t) {
    var spb = cur.spb, bar = Math.floor(s / spb), ch = CHORDS_NOW[bar % CHORDS_NOW.length], b = s % spb, p = cur.perc;
    if (b === 0) pad(t, ch, EIGHTH * spb);
    if (spb === 6) {
      if (b === 0) bell(t, ch[0] - 12, 0.07, 0.5);
      if (b === 2 || b === 4) bell(t, ch[1] - 12, 0.04, 0.3);
    } else {
      if (s % 4 === 0) bell(t, ch[0] - 12, 0.07, 0.5);
      if (s % 4 === 2) bell(t, ch[2] - 12, 0.05, 0.35);
    }
    if (p === 'tick' && s % 2 === 1) tick(t, 0.05);
    if (p === 'jingle') { tick(t, 0.07); if (s % 2 === 0) tick(t + EIGHTH * 0.33, 0.05); if (s % 4 === 0) tick(t + EIGHTH * 0.66, 0.04); }
    if (p === 'blip' && (b === 3 || b === 7) && Math.random() < .7) blip(t, 0.035);
    if (p === 'arp' && s % 2 === 1) bell(t, ch[(s >> 1) % 3] + 12, 0.025, 0.9);
    if (p === 'drum') { if (b === 0 || b === 4) drum(t, 0.16, 130); if (b === 6) drum(t, 0.08, 220); if (s % 2 === 1) tick(t, 0.03); }
    if (p === 'janggu') { if (b === 0) drum(t, 0.13, 110); if (b === 3) drum(t, 0.08, 180); if (b === 2 || b === 5) tick(t, 0.05); }
    if (p === 'waltz' && (b === 2 || b === 4)) tick(t, 0.035);
    if (MEL_NOW[s]) bell(t, MEL_NOW[s], 0.09, 0.75);
  }
  function schedule() {
    if (!ctx) return;
    while (nextT < ctx.currentTime + 0.35) {
      play(step, nextT);
      nextT += EIGHTH; step = (step + 1) % MEL_NOW.length;
    }
  }
  /* 아이폰: 웹 소리를 '재생' 소리로 알려 주면 무음 스위치와 상관없이 나와요 (지원하는 브라우저에서만) */
  function playbackSession() {
    try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) {}
  }
  function ensure() {
    playbackSession();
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
    if (ctx.state !== 'running' && ctx.resume) { try { var pr = ctx.resume(); if (pr && pr.then) pr.then(null, function () {}); } catch (e) {} }
    /* 아이폰은 터치 안에서 짧은 무음을 한 번 재생해야 소리가 풀려요 */
    try { var b = ctx.createBuffer(1, 1, 22050), s0 = ctx.createBufferSource(); s0.buffer = b; s0.connect(ctx.destination); s0.start(0); } catch (e) {}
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
  return { setTheme: setTheme, start: start, running: function () { return !!ctx && ctx.state === 'running'; }, toggle: function () { return setOn(!on); }, isOn: function () { return on; }, chime: chime };
})();
