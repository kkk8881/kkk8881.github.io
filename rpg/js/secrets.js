/* ── 숨은 것: 비밀 통로와 숨겨진 보물 ─────────────────────
   덤불 뒤·바위 틈·성벽 배수로·책장 뒤에 숨은 것이 있다. 가까이 가면
   반짝이고, 손재주·은신이 높으면 더 멀리서도 보인다. 열면 금화·보석·
   비법서가 나오거나, 검문을 피하는 비밀 통로가 열린다. */
(function () {
  'use strict';
  function hash(s) { var x = 2166136261; s = String(s || ''); for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = (x * 16777619) >>> 0; } return x >>> 0; }
  function rngOf(seed) { var x = (seed || 1) % 2147483647; if (x <= 0) x += 2147483646; return function () { x = x * 16807 % 2147483647; return (x - 1) / 2147483646; }; }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function num(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }
  function mOf(k) { return (G.mastery && G.mastery[k]) || 0; }
  function sight() { return 3.2 + Math.min(4, (mOf('sneak') + mOf('thief')) * 0.05); }

  function seen(key) { G.secretsFound = G.secretsFound || {}; return !!G.secretsFound[key]; }

  /* 숨은 자리 만들기: 들판·마을·실내마다 몇 곳 */
  window.secretSpots = function (kind, place, W, H, extra) {
    var R = rngOf(hash('sec|' + kind + '|' + place));
    var out = [];
    function add(o) { o.key = 'sec|' + place + '|' + kind + '|' + out.length; out.push(o); }
    if (kind === 'field') {
      var n = 2 + (R() < .4 ? 1 : 0);
      for (var i = 0; i < n; i++) {
        var side = R() < .5 ? -1 : 1;
        var x = Math.max(5, Math.min(W - 5, W * 0.5 + side * (8 + R() * 10)));
        var y = 10 + R() * (H - 18);
        add({ x: x, y: y, kind: 'secret', stand: 1.2, label: '수상한 자리', sub: '무언가 숨겨져 있다', tone: '#f0e0b0', mini: false, what: R() < .45 ? 'passage' : 'cache' });
      }
    } else if (kind === 'town') {
      add({ x: 5.2, y: 37.0, kind: 'secret', stand: 1.2, label: '성벽 배수로', sub: '철창이 헐거워 보인다', tone: '#d8d0b4', mini: false, what: 'passage' });
      add({ x: 12.0, y: 21.0, kind: 'secret', stand: 1.2, label: '낡은 나무통 뒤', sub: '바닥이 들린다', tone: '#e8d8b0', mini: false, what: 'cache' });
      if (R() < .6) add({ x: 30.6, y: 12.4, kind: 'secret', stand: 1.2, label: '담장 아래', sub: '흙이 새로 덮였다', tone: '#e0d4b0', mini: false, what: 'cache' });
    } else if (kind === 'inside') {
      add({ x: (W || 16) * 0.62, y: (H || 11) * 0.72, kind: 'secret', stand: 1.1, label: '책장 뒤', sub: '벽이 살짝 열린다', tone: '#e6dcc0', mini: false, what: 'passage' });
      if (R() < .5) add({ x: (W || 16) * 0.28, y: (H || 11) * 0.36, kind: 'secret', stand: 1.1, label: '바닥 밑', sub: '널이 들린다', tone: '#e6dcc0', mini: false, what: 'cache' });
    }
    return out;
  };
  /* 그리는 함수: 가까이 가면 반짝인다 */
  window.secretPaint = function (g, sc, it, pos) {
    var p = sc.party;
    var d = Math.hypot(it.x - p.x, it.y - p.y);
    var lim = sight();
    if (d > lim) return;
    var a = Math.max(0, 1 - d / lim);
    var S = window.ISO ? ISO.scale() : 22;
    var tw = 0.55 + 0.45 * Math.sin(sc.t * 3 + it.x);
    var gr = g.createRadialGradient(pos.x, pos.y - S * 0.1, 0, pos.x, pos.y - S * 0.1, S * 0.7);
    gr.addColorStop(0, 'rgba(255,236,170,' + (a * 0.34 * tw) + ')');
    gr.addColorStop(1, 'rgba(255,236,170,0)');
    g.fillStyle = gr;
    g.beginPath(); g.ellipse(pos.x, pos.y - S * .1, S * .7, S * .4, 0, 0, 6.2832); g.fill();
    g.fillStyle = 'rgba(255,246,206,' + (a * 0.9) + ')';
    for (var i = 0; i < 3; i++) {
      var an = sc.t * 1.6 + i * 2.1;
      var rx = pos.x + Math.cos(an) * S * .28, ry = pos.y - S * .35 + Math.sin(an * 1.3) * S * .18;
      var r = S * (0.05 + 0.03 * Math.sin(sc.t * 5 + i));
      g.beginPath(); g.moveTo(rx, ry - r * 2); g.lineTo(rx + r, ry); g.lineTo(rx, ry + r * 2); g.lineTo(rx - r, ry); g.closePath(); g.fill();
    }
  };

  /* ── 열기 ───────────────────────────────────── */
  window.ACT = window.ACT || {};
  ACT.secretOpen = function (it) {
    if (!it) return;
    G.secretsFound = G.secretsFound || {};
    var again = seen(it.key);
    var isPassage = it.what === 'passage';
    if (isPassage) {
      modal('<h3>' + es(it.label) + '</h3><p class="lead">벽이 낮게 울린다. 손을 밀자 돌이 돌아가고, 사람 하나 지날 만한 어두운 길이 열린다.</p>' +
        '<p class="small">성문 검문을 피해 드나들 수 있다. 드나들 때마다 손재주가 조금씩 는다.</p>' +
        '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();ACT.secretPass(\'' + it.key + '\')">통로로 지나간다</button>' +
        '<button class="btn ghost" onclick="closeModal()">닫아 둔다</button></div>');
      return;
    }
    if (again) {
      modal('<h3>' + es(it.label) + '</h3><p class="lead">이미 뒤져 본 자리다. 먼지와 빈 상자만 남아 있다.</p>' +
        '<button class="btn ghost wide mt10" onclick="closeModal()">닫는다</button>');
      return;
    }
    G.secretsFound[it.key] = 1;
    var lvl = G.level || 1;
    var goldN = 25 + Math.round(Math.random() * 55) + lvl * 4;
    gold(goldN);
    var loot = null;
    var pool = ['potion2', 'mana', 'silver', 'jade', 'crystal', 'moonstone', 'w5', 'a3', 'c4'];
    if (Math.random() < .55) {
      var id = pool[Math.floor(Math.random() * pool.length)];
      if (window.ITEMS && ITEMS[id]) { try { addItem(id, 1); } catch (e) { } loot = ITEMS[id].name; }
    }
    if (window.skillUp) skillUp('sneak', 2);
    G.stats = G.stats || {};
    G.stats.secrets = (G.stats.secrets || 0) + 1;
    modal('<h3>' + es(it.label) + '</h3>' +
      '<p class="lead">널빤지를 들자 작은 궤가 나온다. 안에 기름종이에 싼 것들이 들어 있다.</p>' +
      '<div class="card tight mt8"><div class="row between"><span>찾은 것</span><b>' + num(goldN) + '금화' + (loot ? ' · ' + esc2(loot) : '') + '</b></div>' +
      '<div class="small mt4">숨은 것을 ' + (G.stats.secrets) + '곳째 찾았다. 손재주가 늘었다.</div></div>' +
      '<button class="btn gold wide mt10" onclick="closeModal();render()">챙긴다</button>');
  };
  function esc2(s) { return es(s); }
  ACT.secretPass = function (key) {
    if (window.skillUp) skillUp('sneak', 3);
    var place = G.place;
    if (UI.view === 'inside') {
      /* 실내 통로: 숨은 창고로 */
      UI.insideKind = 'store';
      UI.insideName = '숨은 창고';
      closeModal();
      go('inside');
      toast('책장 뒤 통로로 숨은 창고에 들었다');
      return;
    }
    /* 마을 성벽 통로: 검문을 피해 바깥으로 */
    closeModal();
    if (UI.view === 'region') {
      UI.tmEntry = 0;
      toast('성벽 배수로로 검문을 피해 빠져나왔다');
      go('hunt');
      return;
    }
    toast('통로가 열렸다');
  };

  /* ── 각 화면에 숨은 자리 붙이기 ─────────────── */
  window.attachSecrets = function (list, kind, place, W, H) {
    try {
      var spots = secretSpots(kind, place, W, H);
      spots.forEach(function (s) {
        s.paint = window.secretPaint;
        list.push(s);
      });
    } catch (e) { }
  };
})();
