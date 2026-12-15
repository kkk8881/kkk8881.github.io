/* ── v41: 생활의 길 — 농부·어부·요리사·광부·대장장이·상인 ──────
   전투 직업이 칼로 이름을 남기는 동안, 생활 직업은 저마다의 손으로
   대륙을 움직인다. 하루의 일손을 쪼개 밭을 돌보고, 물때를 읽어
   줄다리기를 하고, 불을 다스려 비전을 찾고, 지층을 캐고, 쇠를 벼리고,
   시세를 흔든다. 계급은 첫걸음에서 대가까지 다섯 단. */
(function () {
  'use strict';
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }
  var V41 = window.V41 = window.V41 || {};
  V41.renderers = V41.renderers || {};

  /* ══ 상태 ═══════════════════════════════════════════════════ */
  V41.S = function () {
    if (!window.G) return null;
    if (!G.v41) {
      G.v41 = {
        hands: 6, day: G.day || 1, rep: 0, xp: {}, titles: {}, log: [],
        farm: null, fish: null, cook: null, mine: null, smith: null, trade: null
      };
    }
    var s = G.v41;
    if (!s.xp) s.xp = {};
    if (!s.log) s.log = [];
    if (!s.titles) s.titles = {};
    ['farmer', 'fisher', 'cook', 'miner', 'smith', 'merchant'].forEach(function (j) { if (!s.xp[j]) s.xp[j] = 0; });
    if (s.hands == null) s.hands = 6;
    if (s.rep == null) s.rep = 0;
    if (!s.farm) s.farm = V41.farmInit();
    if (!s.fish) s.fish = V41.fishInit();
    if (!s.cook) s.cook = V41.cookInit();
    if (!s.mine) s.mine = V41.mineInit();
    if (!s.smith) s.smith = V41.smithInit();
    if (!s.trade) s.trade = V41.tradeInit();
    return s;
  };
  V41.jobs = ['farmer', 'fisher', 'cook', 'miner', 'smith', 'merchant'];
  V41.jobInfo = function (id) {
    var l = window.V41D ? V41D.JOBS : [];
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
    return { id: id, n: id, mark: '◆', line: '', where: '' };
  };
  V41.rankOf = function (id) {
    var s = V41.S(); if (!s) return { i: 0, n: '첫걸음', xp: 0, next: 40, frac: 0 };
    var xp = s.xp[id] || 0, R = V41D.RANKS, i = 0;
    for (var k = 0; k < R.length; k++) if (xp >= R[k].xp) i = k;
    var next = i + 1 < R.length ? R[i + 1].xp : 0;
    var from = R[i].xp;
    var frac = next ? Math.max(0, Math.min(1, (xp - from) / (next - from))) : 1;
    return { i: i, n: R[i].n, xp: xp, next: next, from: from, frac: frac };
  };
  V41.addXp = function (job, n) {
    var s = V41.S(); if (!s || !n) return;
    s.xp[job] = (s.xp[job] || 0) + n;
    var r = V41.rankOf(job);
    if (r.i > (V41._rank[job] == null ? 0 : V41._rank[job])) {
      V41.log(V41.jobInfo(job).n + '의 계급이 올랐다 · ' + r.n);
    }
    V41._rank = V41._rank || {};
    V41._rank[job] = r.i;
    V41.titles();
  };
  V41._rank = {};
  V41.log = function (line) {
    var s = V41.S(); if (!s || !line) return;
    s.log.push({ d: G.day, t: line });
    if (s.log.length > 30) s.log.shift();
  };
  V41.rep = function (n, line) {
    var s = V41.S(); if (!s) return;
    s.rep = Math.max(0, (s.rep || 0) + n);
    if (line) V41.log(line + (n > 0 ? ' · 명성 +' + n : ''));
  };
  /* 일손: 하루 여섯. 무거운 일은 둘을 쓴다. */
  V41.hand = function (n) {
    var s = V41.S(); if (!s) return false;
    if (s.hands > 6) s.hands = 6;
    n = n || 1;
    if ((s.hands || 0) < n) { toast('오늘 일손이 다했다 · 잠자리에 들면 다시 생긴다'); return false; }
    s.hands -= n;
    return true;
  };
  V41.handsLeft = function () { var s = V41.S(); return s ? Math.max(0, Math.min(6, s.hands || 0)) : 0; };

  /* ══ 칭호 ═══════════════════════════════════════════════════ */
  V41.defTitles = function () {
    if (!window.TITLES || V41._titles) return;
    V41._titles = 1;
    var T = [
      ['t_v41farm', '대륙의 곡창', function () { return (G.v41 && G.v41.farm && G.v41.farm.delivered >= 250); }, '군량을 250 담어 대륙의 판도를 바꿨다.', { shop: 4, rep: 3 }],
      ['t_v41sea', '바다의 눈', function () { return (G.v41 && G.v41.fish && G.v41.fish.legends >= 1); }, '전설의 대어를 낚았다.', { rep: 3 }],
      ['t_v41cook', '불의 대가', function () { return (G.v41 && G.v41.cook && G.v41.cook.wins >= 1); }, '영주 성의 연회 경연에서 이겼다.', { rep: 3, shop: 2 }],
      ['t_v41mine', '땅의 눈', function () {
        var g = (G.v41 && G.v41.mine && G.v41.mine.gems) || {};
        return Object.keys(g).length >= 4;
      }, '광맥 네 가지 보석을 모두 캤다.', { shop: 3 }],
      ['t_v41smith', '명장', function () { return (G.v41 && G.v41.smith && G.v41.smith.best >= 88); }, '주문 제작에서 88점을 넘겼다.', { shop: 3 }],
      ['t_v41trade', '상권의 왕', function () { return (G.v41 && G.v41.trade && G.v41.trade.corners >= 1); }, '한 품목의 시세를 두 배로 흔들었다.', { shop: 5 }]
    ];
    T.forEach(function (x) {
      if (TITLES.some(function (y) { return y.id === x[0]; })) return;
      TITLES.push({ id: x[0], name: x[1], need: x[2], desc: x[3], eff: x[4], line: '' });
      window.TITLE_MAP[x[0]] = TITLES[TITLES.length - 1];
    });
  };
  V41.titles = function () {
    var s = V41.S(); if (!s || !window.TITLES) return;
    V41.defTitles();
    if (!G.titles) G.titles = {};
    V41.defTitles.__list = V41.defTitles.__list || [];
    ['t_v41farm', 't_v41sea', 't_v41cook', 't_v41mine', 't_v41smith', 't_v41trade'].forEach(function (id) {
      if (G.titles[id]) return;
      var t = null; for (var i = 0; i < TITLES.length; i++) if (TITLES[i].id === id) t = TITLES[i];
      if (!t) return;
      var ok = false; try { ok = !!t.need(); } catch (e) { ok = false; }
      if (ok) { G.titles[id] = 1; toast('새 칭호 · ' + t.name); }
    });
  };

  /* ══ 공통 조각 ══════════════════════════════════════════════ */
  V41.handRow = function () {
    var s = V41.S(), n = s ? Math.max(0, Math.min(6, s.hands || 0)) : 0, h = '';
    for (var i = 0; i < 6; i++) h += '<i class="' + (i < n ? 'on' : '') + '"></i>';
    return '<span class="v41hands" title="오늘 남은 일손"><b>일손</b>' + h + '<s>' + n + '/6</s></span>';
  };
  V41.rankBox = function (job) {
    var r = V41.rankOf(job);
    return '<div class="v41rank"><div class="row between"><b>' + es(V41.jobInfo(job).n) + ' · ' + r.n + '</b>' +
      '<span class="small">' + (r.next ? '다음 계급까지 ' + (r.next - r.xp) : '끝까지 왔다') + '</span></div>' +
      '<div class="v41bar"><i style="width:' + Math.round(r.frac * 100) + '%"></i></div></div>';
  };
  V41.bar = function (v, cls) {
    v = Math.max(0, Math.min(100, Math.round(v)));
    return '<div class="v41gauge ' + (cls || '') + '"><i style="width:' + v + '%"></i><s>' + v + '</s></div>';
  };
  V41.tabs = function (job, list, cur) {
    return '<div class="v41tabs">' + list.map(function (t) {
      return '<button class="v41tab' + (t === cur ? ' on' : '') + '" onclick="A(\'v41Tab\',\'' + job + '\',\'' + t + '\')">' + es(t) + '</button>';
    }).join('') + '</div>';
  };
  V41.shell = function (job, tab, body, tabs) {
    var s = V41.S();
    var html = '<h3>' + es(V41.jobInfo(job).n) + '의 길</h3>' +
      '<div class="v41head">' + V41.rankBox(job) + V41.handRow() + '</div>' +
      '<div class="small v41now">' + es(V41.jobInfo(job).line) + ' · ' + G.day + '일째 ' + es(G.season) + ' · ' + es(G.weather) + ' · 명성 ' + num(s.rep) + '</div>' +
      V41.tabs(job, tabs, tab) + '<div class="v41body">' + body + '</div>' +
      '<div class="row between mt10 v41foot"><button class="btn ghost" onclick="A(\'v41Open\',\'' + job + '\')">처음으로</button>' +
      '<button class="btn ghost" onclick="closeModal();go(\'livingpath\')">길로 나간다</button></div>';
    modal(html);
  };
  V41.say = function (line) { if (line) V41.log(line); };
  function need(items) {
    for (var id in items) if ((G.bag[id] || 0) < items[id]) return id;
    return null;
  }
  V41.need = need;

  /* ══ 생활의 길 화면 ═════════════════════════════════════════ */
  VIEWS.livingpath = function (sc) {
    var s = V41.S();
    if (!s) { sc.innerHTML = '<div class="pad"><div class="warnbox">아직 살아갈 길이 없다. 새 모험을 시작해야 한다.</div></div>'; return; }
    V41.titles();
    var jobs = V41D.JOBS;
    var m = s.farm.market;
    var h = '<div class="pad v41page"><div class="actline">생활의 길</div>' +
      '<h2 style="font-size:22px;color:var(--gold3);margin-top:2px">손으로 대륙을 움직인다</h2>' +
      '<div class="small">농부·어부·요리사·광부·대장장이·상인은 저마다의 계단을 오른다. 하루 일손 여섯으로 밭을 돌보고, 물때를 읽고, 불을 다스린다.</div>' +
      '<div class="card v41top"><div class="row between"><span class="v41repline">생활 명성 <b>' + num(s.rep) + '</b></span>' + V41.handRow() + '</div>' +
      '<div class="small mt4">' + G.day + '일째 ' + es(G.season) + ' · ' + es(G.weather) + ' · 오늘 남은 일손 ' + s.hands + '</div>' +
      '<div class="v41prices"><span>곡식 <b>' + m.price + '</b>금</span><span>곡식 창고 <b>' + num(m.stock) + '</b></span>' +
      '<span>군량 납품 <b>' + num(s.farm.delivered) + '</b></span><span>칭호 <b>' + Object.keys(G.titles || {}).filter(function (k) { return k.indexOf('t_v41') === 0; }).length + '</b></span></div></div>' +
      '<div class="v41guide"><b>처음이라면</b><div>일손은 하루 여섯이다. 잠자리에 들면 돌아온다. 손을 대면 계급이 오르고, 계급이 오르면 대륙을 움직이는 큰일이 열린다.</div></div>' +
      (s.farm.raid ? '<div class="v41warn" onclick="A(\'v41Tab\',\'farmer\',\'수비\')">밭을 노리는 ' + es(V41D.RAIDS.filter(function (r) { return r.id === s.farm.raid.kind; })[0].n) + ' · 지금 막아야 한다</div>' : '') +
      '<div class="v41jobs">' + jobs.map(function (j) {
        var r = V41.rankOf(j.id);
        return '<button class="v41jobcard ' + j.id + '" onclick="A(\'v41Open\',\'' + j.id + '\')">' +
          '<span class="mk">' + j.mark + '</span><span class="tx"><b>' + es(j.n) + ' · ' + r.n + (window.G && G.job && G.job.main === j.id ? ' <i class="mine">내 직업</i>' : '') + '</b><s>' + es(j.line) + '</s>' +
          '<span class="v41bar sm"><i style="width:' + Math.round(r.frac * 100) + '%"></i></span></span>' +
          '<span class="go">' + es(j.where) + '</span></button>';
      }).join('') + '</div>' +
      '<div class="sechead"><span>오늘의 기록</span></div>' +
      '<div class="card"><div class="v41log">' + (s.log.length ? s.log.slice(-6).reverse().map(function (x) {
        return '<div><i>' + x.d + '일</i> ' + es(x.t) + '</div>';
      }).join('') : '<div class="small">아직 아무 일도 없다. 손을 대면 기록이 쌓인다.</div>') + '</div></div>' +
      '<button class="btn ghost wide mt6" onclick="A(\'v41Sleep\')">잠자리에 든다 (하루를 보낸다)</button>' +
      '<button class="btn ghost wide mt6" onclick="go(\'hub\')">기록으로</button></div>';
    sc.innerHTML = h;
  };
  VIEWS.livingpath.__v41 = 1;

  /* ══ 열기 ═══════════════════════════════════════════════════ */
  ACT.v41Open = function (job, tab) {
    var f = V41.renderers[job];
    var s = V41.S();
    if (!s) { toast('아직 살아갈 길이 없다'); return; }
    /* 내가 고른 직업의 길은 첫걸음부터 조금 앞서 있다 */
    if (window.G && G.job && G.job.main === job) {
      if (!s.jobBonus) s.jobBonus = {};
      if (!s.jobBonus[job]) {
        s.jobBonus[job] = 1;
        s.xp[job] = (s.xp[job] || 0) + 12;
        V41.log(V41.jobInfo(job).n + '으로 살아온 날이 손에 익어 있다 · 숙련 +12');
      }
    }
    if (!f) { toast('아직 그 길은 열리지 않았다'); return; }
    f(tab || V41.firstTab(job));
  };
  V41.firstTab = function (job) {
    return ({ farmer: '밭', fisher: '낚시', cook: '조리', miner: '광맥', smith: '의뢰', merchant: '시장' })[job] || '';
  };
  ACT.v41Sleep = function () {
    var s = V41.S();
    try { closeModal(); } catch (e) { }
    try { if (window.sleepNight) sleepNight(); } catch (e) { }
    toast('하루가 지났다 · 일손이 돌아왔다');
    if (UI.view === 'livingpath') render(); else go('livingpath');
  };
  ACT.v41Tab = function (job, tab) {
    var f = V41.renderers[job];
    if (f) f(tab); else toast('그 자리는 비어 있다');
  };

  /* ══ 하루가 지날 때 ═════════════════════════════════════════ */
  V41.dayTick = function () {
    var s = V41.S(); if (!s) return;
    s.hands = 6; s.day = G.day;
    try { if (V41.farmDay) V41.farmDay(); } catch (e) { }
    try { if (V41.fishDay) V41.fishDay(); } catch (e) { }
    try { if (V41.tradeDay) V41.tradeDay(); } catch (e) { }
    try { if (V41.cookDay) V41.cookDay(); } catch (e) { }
    V41.titles();
  };
  try {
    var _nd = window.newDay;
    if (_nd && !_nd.__v41) {
      window.newDay = function () {
        var r = _nd.apply(this, arguments);
        try { V41.dayTick(); } catch (e) { console.error(e); }
        return r;
      };
      window.newDay.__v41 = 1;
    }
  } catch (e) { }

  /* ══ 사실 확인(검사용) ══════════════════════════════════════ */
  V41.facts = function () {
    var s = V41.S();
    return {
      on: !!(window.V41D && V41.renderers && V41.renderers.farmer),
      hands: s ? s.hands : -1, rep: s ? s.rep : -1,
      jobs: V41.jobs.map(function (j) { return { id: j, xp: s.xp[j] || 0, rank: V41.rankOf(j).i }; }),
      titles: Object.keys(G.titles || {}).filter(function (k) { return k.indexOf('t_v41') === 0; }),
      screen: !!document.querySelector('.v41jobs')
    };
  };

  /* ══ 들어가는 문 — 기록·마을 화면 ═══════════════════════════ */
  try {
    if (window.VIEWS && VIEWS.hub && !VIEWS.hub.__v41) {
      var _hub = VIEWS.hub;
      VIEWS.hub = function (sc) {
        var r = _hub.apply(this, arguments);
        try {
          var s = V41.S();
          if (!document.querySelector('.v41hubcard')) {
            var d = document.createElement('div');
            d.className = 'card v41hubcard';
            d.innerHTML = '<div class="row between"><h3>생활의 길</h3><span class="pill gold">명성 ' + num(s.rep) + '</span></div>' +
              '<div class="small">농부·어부·요리사·광부·대장장이·상인 · 오늘 남은 일손 ' + s.hands + '/6</div>' +
              '<button class="btn gold wide mt6" onclick="go(\'livingpath\')">생활의 길로 간다</button>';
            var pad = sc.firstChild;
            if (pad && pad.firstChild) pad.insertBefore(d, pad.firstChild.nextSibling);
            else sc.insertBefore(d, sc.firstChild);
          }
        } catch (e) { }
        return r;
      };
      VIEWS.hub.__v41 = 1;
    }
  } catch (e) { }
  try {
    if (window.VIEWS && VIEWS.region && !VIEWS.region.__v41) {
      var _rg = VIEWS.region;
      VIEWS.region = function (sc) {
        var r = _rg.apply(this, arguments);
        try {
          var btn = '<button class="btn" onclick="go(\'livingpath\')">생활의 길</button>';
          if (sc.innerHTML.indexOf('생활의 길') < 0) {
            sc.innerHTML = sc.innerHTML.replace(/<button class="btn ghost wide" onclick="go\('map'\)">지도로<\/button>/,
              '<div class="pad"><div class="grid2">' + btn + '</div></div><button class="btn ghost wide" onclick="go(\'map\')">지도로</button>');
          }
        } catch (e) { }
        return r;
      };
      VIEWS.region.__v41 = 1;
    }
  } catch (e) { }
  V41.defTitles();
  window.V41 = V41;
})();
