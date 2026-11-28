/* 태블릿 ↔ TV 연결
 * - 인터넷의 공개 MQTT 중계 서버를 통해 메시지를 주고받아요.
 * - 같은 "TV 코드"를 쓰는 기기끼리만 메시지가 오가요.
 * - 주소 끝에 ?local=1 을 붙이면 같은 컴퓨터의 브라우저 탭끼리만 연결돼요(시험용).
 * TV(옛 브라우저)에서도 돌아가도록 옛 문법으로 썼어요. */
var Link = (function () {
  /* 태블릿과 TV가 반드시 같은 중계 서버를 써야 해요. 바꾸려면 이 줄만 고치세요.
     다른 공개 서버 예: 'wss://broker.hivemq.com:8884/mqtt' */
  var BROKER = 'wss://broker.emqx.io:8084/mqtt';
  var PREFIX = 'coloring-world-k7q2/';
  var CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  function newCode() {
    var s = '';
    for (var i = 0; i < 5; i++) s += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    return s;
  }
  function cleanCode(c) { return String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5); }
  function isLocal() { return /[?&]local=1/.test(location.search); }
  function urlRoom() { var m = /[?&]room=([A-Za-z0-9]{5})/.exec(location.search); return m ? m[1].toUpperCase() : ''; }

  /* room: TV 코드, role: 'tablet' | 'tv', onMsg(msg), onStatus('connecting'|'connected'|'offline') */
  function connect(room, role, onMsg, onStatus) {
    var me = role + '-' + Math.random().toString(36).slice(2, 8), seq = 0, seen = {};
    var api = { send: function () {}, close: function () {} };
    function handle(msg) {
      if (!msg || msg.from === me || seen[msg.mid]) return;
      seen[msg.mid] = 1;
      onMsg(msg);
    }
    function wrap(obj) { obj.from = me; obj.role = role; obj.mid = me + ':' + (seq++); return obj; }

    if (isLocal()) {
      /* 시험용: 같은 브라우저 안에서만 주고받기 (탭끼리, 또는 시험 페이지 안의 두 화면끼리) */
      var bc = null;
      try { bc = new BroadcastChannel('cw-' + room); bc.onmessage = function (e) { handle(e.data); }; } catch (e) {}
      var framed = window.parent && window.parent !== window;
      function onRelay(e) { if (e.data && e.data.cwRelay === room) handle(e.data.msg); }
      if (framed) window.addEventListener('message', onRelay);
      api.send = function (obj) {
        var m = wrap(obj);
        if (bc) bc.postMessage(m);
        if (framed) window.parent.postMessage({ cwRelay: room, msg: m }, '*');
      };
      api.close = function () { if (bc) bc.close(); window.removeEventListener('message', onRelay); };
      setTimeout(function () { onStatus('connected'); }, 0);
      return api;
    }
    if (!window.mqtt) { onStatus('offline'); return api; }

    var topic = PREFIX + room, client = null, closed = false;
    function start() {
      onStatus('connecting');
      var done = false;
      var c = client = mqtt.connect(BROKER, {
        clientId: 'cw_' + me, clean: true, connectTimeout: 8000, reconnectPeriod: 0, keepalive: 30
      });
      c.on('connect', function () {
        c.subscribe(topic, { qos: 0 });
        onStatus('connected');
      });
      c.on('message', function (t, payload) {
        try { handle(JSON.parse(payload.toString())); } catch (e) {}
      });
      function retry() {
        if (closed || done) return;
        done = true;
        onStatus('offline');
        try { c.end(true); } catch (e) {}
        setTimeout(start, 3000);
      }
      c.on('close', retry);
      c.on('error', function () {});
    }
    start();
    api.send = function (obj) {
      if (client && client.connected) client.publish(topic, JSON.stringify(wrap(obj)), { qos: 0 });
    };
    api.close = function () { closed = true; if (client) client.end(true); };
    return api;
  }

  return { connect: connect, newCode: newCode, cleanCode: cleanCode, isLocal: isLocal, urlRoom: urlRoom };
})();
