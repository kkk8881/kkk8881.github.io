/* ── v43 · 3: 야영 불가의 밤 이야기와 동료 교류 ─────────────────
   《워테일즈》·《삼국지》처럼 모닥불 곁에서 동료가 저마다의 사연을 꺼내고,
   서로 부딪히고, 화해하며 신뢰와 사기가 오르내린다.
   · 이야기를 들으면 그 동료의 친함(사기·손끝)이 오른다
   · 두 사람이 부딪히면 중재·편들기·모른 척 가운데 고른다 (둘의 신뢰가 갈린다)
   · 신뢰가 다시 올라 두 사람이 화해하면 불가가 하나로 굳는다 */
(function () {
  'use strict';
  var V43 = window.V43 = window.V43 || {};
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function J(n, k) { return V43.josa(n, k); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }

  function S() {
    if (!window.G) return null;
    if (!G.v43camp) G.v43camp = { tales: {}, regard: {}, waterDay: {}, clashDay: -99, lastClash: null, reconcile: {}, logs: [] };
    var s = G.v43camp;
    if (!s.tales) s.tales = {};
    if (!s.regard) s.regard = {};
    if (!s.waterDay) s.waterDay = {};
    if (!s.reconcile) s.reconcile = {};
    if (!s.logs) s.logs = [];
    return s;
  }
  function day() { return (window.G && G.day) || 1; }
  function party() {
    var out = [];
    try {
      (G.party || []).forEach(function (cid) {
        if (typeof cid !== 'string') return;
        var m = window.COMPS && COMPS[cid];
        if (!m) return;
        out.push({ id: cid, name: m.name, role: m.role || '' });
      });
    } catch (e) { }
    return out;
  }
  function roleOf(cid) {
    var m = window.COMPS && COMPS[cid];
    var r = String((m && m.role) || '');
    var map = (window.V43D && V43D.ROLE_MAP) || {};
    var keys = Object.keys(map);
    for (var i = 0; i < keys.length; i++) if (r.indexOf(keys[i]) >= 0) return map[keys[i]];
    var list = Object.keys((window.V43D && V43D.TALES) || { villager: 1 });
    var h = 0; for (var k = 0; k < cid.length; k++) h = (h * 131 + cid.charCodeAt(k)) % 99991;
    return list[h % list.length];
  }
  function talesOf(cid) { return ((window.V43D && V43D.TALES) || {})[roleOf(cid)] || []; }
  function regardOf(cid) { var s = S(); if (!s) return 30; if (s.regard[cid] == null) s.regard[cid] = 30; return s.regard[cid]; }
  function addRegard(cid, d) { var s = S(); if (!s) return; s.regard[cid] = cl(regardOf(cid) + d, 0, 100); }
  function bondUp(cid, n) {
    try {
      if (!G.bond) G.bond = {};
      if (!G.bond[cid]) G.bond[cid] = { n: 0, since: day(), asked: 0, told: 0 };
      G.bond[cid].n = Math.max(0, (G.bond[cid].n || 0) + n);
    } catch (e) { }
  }
  function log(t) {
    var s = S(); if (!s) return;
    s.logs.push(day() + '일째 밤 · ' + t);
    if (s.logs.length > 40) s.logs = s.logs.slice(-40);
    try { if (window.G && G.camp2) { if (!G.camp2.log) G.camp2.log = []; G.camp2.log.push(t); } } catch (e) { }
    try { if (window.V41) V41.log('야영 · ' + t); } catch (e) { }
  }

  /* ══ 1. 한 사람의 이야기 ═════════════════════════════════ */
  V43.taleOf = function (cid) {
    var s = S(); if (!s) return null;
    var list = talesOf(cid);
    var d = s.tales[cid] || 0;
    return { depth: d, max: list.length, tale: list[d] || null };
  };
  ACT.v43Tale = function (cid) {
    var s = S(); if (!s) return;
    var m = window.COMPS && COMPS[cid];
    if (!m) return;
    var list = talesOf(cid);
    var d = s.tales[cid] || 0;
    if (d >= list.length) {
      addRegard(cid, 2);
      toast(J(m.name, '과') + ' 불을 마주하고 앉았다 · 할 이야기는 다 들었다');
      try { render(); } catch (e) { }
      return;
    }
    var t = list[d];
    s.tales[cid] = d + 1;
    addRegard(cid, 9);
    bondUp(cid, 1);
    var got = t.give || null, g = 0;
    if (got) Object.keys(got).forEach(function (k) { try { addItem(k, got[k]); } catch (e) { } });
    if (t.gold) { g = t.gold; try { gold(t.gold); } catch (e) { } }
    log(J(m.name, '이') + ' 이야기를 꺼냈다 · 「' + t.t + '」');
    var h = '<h3>불가의 이야기 · ' + es(t.t) + '</h3>' +
      '<div class="small">' + es(m.name) + ' · ' + es((window.V43D.ROLE_N && V43D.ROLE_N[roleOf(cid)]) || m.role || '동료') + ' · 이야기 ' + (d + 1) + '/' + list.length + '</div>' +
      '<p class="lead mt6">' + es(t.line) + '</p>' +
      '<div class="v41rrow"><span>친함</span><b>+' + 1 + ' · 다음 싸움 사기 +3</b></div>' +
      (got ? '<div class="v41rrow"><span>받은 것</span><b>' + Object.keys(got).map(function (k) { return es(window.ITEMS && ITEMS[k] ? ITEMS[k].name : k) + ' ' + got[k]; }).join(' · ') + '</b></div>' : '') +
      (g ? '<div class="v41rrow"><span>받은 것</span><b>' + g + '금</b></div>' : '') +
      (d + 1 >= list.length ? '<div class="small mt6">이 사람의 사연은 여기까지다. 이제 불가에서 가장 조용한 자리에 앉는다.</div>' : '<div class="small mt6">아직 하지 못한 말이 남아 있다. 다음 야영에 이어 들을 수 있다.</div>') +
      '<button class="btn gold wide mt10" onclick="closeModal();V43.campRefresh()">불가로 돌아간다</button>';
    try { modal(h); } catch (e) { }
  };
  /* 작은 교류: 물을 건넨다 (하루 한 번) */
  ACT.v43Water = function (cid) {
    var s = S(); if (!s) return;
    var m = window.COMPS && COMPS[cid];
    if (!m) return;
    if (s.waterDay[cid] === day()) { toast('오늘은 이미 물을 건넸다'); return; }
    s.waterDay[cid] = day();
    addRegard(cid, 3);
    log(m.name + '에게 물을 건넸다');
    toast(J(m.name, '이') + ' 물그릇을 비웠다 · 신뢰 +3');
    try { render(); } catch (e) { }
  };

  /* ══ 2. 부딪힘 — 두 사람이 틀어지는 자리 ══════════════════ */
  function pairOf() {
    var p = party(); if (p.length < 2) return null;
    var n = p.length;
    var h = (day() * 37 + n * 11) % 99991;
    var i = h % n, j = (h + 1 + (h % (n - 1))) % n;
    if (j === i) j = (i + 1) % n;
    return [p[i], p[j]];
  }
  V43.clashReady = function () {
    var s = S(); if (!s) return false;
    var pr = pairOf(); if (!pr) return false;
    if (!s.clashDay || s.clashDay < 0) return true;
    return day() - s.clashDay >= 2;
  };
  V43.reconcileReady = function () {
    var s = S(); if (!s) return false;
    var lc = s.lastClash; if (!lc || !lc.clash || lc.done === 2) return false;
    if (day() - (lc.day || 0) > 8) return false;
    var pr = pairOf(); if (!pr) return false;
    if (regardOf(pr[0].id) < 35 || regardOf(pr[1].id) < 35) return false;
    return !s.reconcile[lc.day + '|' + pr[0].id + '|' + pr[1].id];
  };
  ACT.v43Clash = function () {
    var s = S(); if (!s) return;
    var pr = pairOf(); if (!pr) { toast('동료가 둘은 있어야 불가가 갈린다'); return; }
    if (!V43.clashReady()) { toast('요즘은 불가가 조용하다'); return; }
    var list = (window.V43D && V43D.CLASHES) || [];
    var h = 0, key = pr[0].id + '|' + pr[1].id + '|' + day();
    for (var k = 0; k < key.length; k++) h = (h * 131 + key.charCodeAt(k)) % 99991;
    var c = list[h % list.length];
    var A = pr[0].name, B = pr[1].name;
    var lead = String(c.lead).replace(/\{A\}/g, A).replace(/\{B\}/g, B);
    var html = '<h3>불가의 부딪힘 · ' + es(c.t) + '</h3>' +
      '<div class="small">' + es(A) + ' · ' + es(B) + ' — 불가의 두 사람이 틀어졌다</div>' +
      '<p class="lead mt6">' + es(lead) + '</p>';
    html += '<div class="v43clash"><div class="v43clashbtns">';
    c.pick.forEach(function (label, i) {
      var lb = String(label).replace(/\{A\}/g, A).replace(/\{B\}/g, B);
      var hn = (c.hint && c.hint[i]) ? String(c.hint[i]).replace(/\{A\}/g, A).replace(/\{B\}/g, B) : '';
      html += '<button class="v43pick wide mb6" onclick="closeModal();ACT.v43ClashPick(' + i + ')">' +
        '<b>' + es(lb) + '</b>' + (hn ? '<s>' + es(hn) + '</s>' : '') + '</button>';
    });
    html += '</div><div class="small">중재하면 둘 다 조금씩 풀리고, 한쪽 편을 들면 그쪽은 가까워지고 다른 쪽은 멀어진다. 모른 척하면 다음 싸움에서 사기가 가라앉는다.</div></div>';
    V43._clash = { c: c, pr: pr };
    s.clashDay = day();
    try { modal(html); } catch (e) { }
  };
  ACT.v43ClashPick = function (i) {
    var s = S(); if (!s) return;
    var st = V43._clash || {}; var c = st.c, pr = st.pr;
    if (!c || !pr) { try { render(); } catch (e) { } return; }
    var A = pr[0], B = pr[1];
    var out = '', mood = 0;
    if (i === 0) { addRegard(A.id, 10); addRegard(B.id, 10); bondUp(A.id, 1); bondUp(B.id, 1); mood = 4; out = '중재'; }
    else if (i === 1) { addRegard(A.id, 14); addRegard(B.id, -8); bondUp(A.id, 1); mood = -1; out = A.name + '의 편'; }
    else if (i === 2) { addRegard(B.id, 14); addRegard(A.id, -8); bondUp(B.id, 1); mood = -1; out = B.name + '의 편'; }
    else { addRegard(A.id, -7); addRegard(B.id, -7); s.chill = (s.chill || 0) + 1; mood = -6; out = '모른 척'; }
    s.lastClash = { day: day(), clash: 1, done: 1, pick: i, a: A.id, b: B.id, mood: mood };
    log('불가의 부딪힘 · ' + c.t + ' · ' + out);
    var okLine = String(i <= 2 ? c.ok : c.bad).replace(/\{A\}/g, A.name).replace(/\{B\}/g, B.name);
    try {
      modal('<h3>' + (i <= 2 ? '불가가 풀렸다' : '불가가 식었다') + '</h3>' +
        '<p class="lead">' + es(okLine) + '</p>' +
        '<div class="v41rrow"><span>고른 길</span><b>' + es(out) + '</b></div>' +
        '<div class="v41rrow"><span>' + es(A.name) + '</span><b>신뢰 ' + Math.round(regardOf(A.id)) + '</b></div>' +
        '<div class="v41rrow"><span>' + es(B.name) + '</span><b>신뢰 ' + Math.round(regardOf(B.id)) + '</b></div>' +
        (mood < 0 ? '<div class="small mt6">다음 싸움에서 동료의 사기가 조금 낮게 시작한다. 불가에서 다시 풀어 볼 수 있다.</div>'
          : '<div class="small mt6">신뢰가 오르면 다음 싸움에서 사기와 손끝이 함께 올라간다.</div>') +
        '<button class="btn gold wide mt10" onclick="closeModal();V43.campRefresh()">불가로 돌아간다</button>');
    } catch (e) { }
    V43._clash = null;
  };
  ACT.v43Reconcile = function () {
    var s = S(); if (!s) return;
    var pr = pairOf(); if (!pr || !V43.reconcileReady()) { toast('아직 화해할 때가 아니다'); return; }
    var A = pr[0], B = pr[1];
    addRegard(A.id, 12); addRegard(B.id, 12);
    bondUp(A.id, 1); bondUp(B.id, 1);
    s.reconcile[s.lastClash.day + '|' + A.id + '|' + B.id] = 1;
    s.lastClash.done = 2;
    s.chill = Math.max(0, (s.chill || 0) - 1);
    log('불가의 화해 · ' + A.name + ' · ' + B.name);
    var R = (window.V43D && V43D.RECONCILE) || {};
    try {
      modal('<h3>' + es(R.t || '화해의 자리') + '</h3>' +
        '<p class="lead">' + es(String(R.lead || '').replace(/\{A\}/g, A.name).replace(/\{B\}/g, B.name)) + '</p>' +
        '<p class="lead">' + es(String(R.line || '').replace(/\{A\}/g, A.name).replace(/\{B\}/g, B.name)) + '</p>' +
        '<div class="v41rrow"><span>두 사람의 신뢰</span><b>+' + 12 + ' · 친함 +1</b></div>' +
        '<div class="small mt6">불가가 하나로 굳었다. 다음 싸움에서 둘의 사기가 함께 올라간다.</div>' +
        '<button class="btn gold wide mt10" onclick="closeModal();V43.campRefresh()">불가로 돌아간다</button>');
    } catch (e) { }
  };

  /* ══ 3. 화면: 야영지의 불가 ═══════════════════════════════ */
  V43.campRefresh = function () {
    try { closeModal(); } catch (e) { }
    try { if (UI.view === 'tent') { VIEWS.tent(document.getElementById('screen')); return; } } catch (e) { }
    try { render(); } catch (e) { }
  };
  function campHtml() {
    var s = S(); if (!s) return '';
    var p = party();
    var h = '<div class="sechead"><span>불가의 동료</span></div>';
    if (!p.length) {
      return h + '<div class="card v43campnone"><div class="small">아직 불가를 함께할 동료가 없다. 길에서 사람을 얻으면 이 자리에 앉는다.</div></div>' +
        '<div class="small mt6">혼자여도 불가는 피울 수 있다. 이야기는 사람이 늘면 시작된다.</div>';
    }
    h += '<div class="v43camp">';
    p.forEach(function (m) {
      var r = Math.round(regardOf(m.id));
      var d = s.tales[m.id] || 0, max = talesOf(m.id).length;
      h += '<div class="v43ccard">' +
        '<div class="row between"><b>' + es(m.name) + '</b><span class="pill">' + es(m.role || '동료') + '</span></div>' +
        '<div class="v43cbar"><i style="width:' + r + '%"></i><s>신뢰 ' + r + ' · 이야기 ' + d + '/' + max + '</s></div>' +
        '<div class="grid2 mt4">' +
        '<button class="btn sm gold" onclick="ACT.v43Tale(\'' + m.id + '\')">이야기를 듣는다</button>' +
        '<button class="btn sm" onclick="ACT.v43Water(\'' + m.id + '\')">물을 건넨다</button>' +
        '</div></div>';
    });
    h += '</div>';
    if (V43.clashReady()) {
      var pr = pairOf();
      h += '<div class="card v43clashcard"><b>불가의 부딪힘</b>' +
        '<div class="small">' + es(pr[0].name) + ' · ' + es(pr[1].name) + ' — 두 사람이 틀어졌다. 자리를 만들어야 한다.</div>' +
        '<button class="btn ember wide mt6" onclick="ACT.v43Clash()">자리를 만든다</button></div>';
    } else if (V43.reconcileReady()) {
      h += '<div class="card v43clashcard"><b>화해의 자리</b>' +
        '<div class="small">두 사람의 신뢰가 다시 올랐다. 불가에 나란히 앉힐 수 있다.</div>' +
        '<button class="btn gold wide mt6" onclick="ACT.v43Reconcile()">나란히 앉힌다</button></div>';
    }
    h += '<div class="small mt6">이야기를 들으면 그 사람의 친함이 올라 다음 싸움의 사기와 손끝에 붙는다.</div>';
    return h;
  }
  try {
    if (window.VIEWS && VIEWS.tent && !VIEWS.tent.__v43) {
      var _tent = VIEWS.tent;
      VIEWS.tent = function (sc) {
        var r = _tent.apply(this, arguments);
        try {
          var grid = sc.querySelector('.grid2');
          var pad = (grid && grid.parentNode && grid.parentNode.classList && grid.parentNode.classList.contains('pad')) ? grid.parentNode : null;
          if (!pad) { var pads = sc.querySelectorAll('.pad'); pad = pads.length ? pads[pads.length - 1] : null; }
          if (pad && !pad.querySelector('.v43campsec')) {
            var d = document.createElement('div');
            d.className = 'v43campsec';
            d.innerHTML = campHtml();
            pad.appendChild(d);
          }
        } catch (e) { }
        return r;
      };
      VIEWS.tent.__v43 = 1;
    }
  } catch (e) { }

  /* ══ 4. 신뢰가 싸움에 실제로 붙는다 ═══════════════════════ */
  V43.moraleOf = function (cid) {
    var s = S(); if (!s) return 0;
    var m = Math.round((regardOf(cid) - 30) / 6);
    return cl(m + (s.chill ? -8 : 0), -18, 12);
  };
  try {
    if (window.startBattle && !window.startBattle.__v43camp) {
      var _sb = window.startBattle;
      window.startBattle = function () {
        var r = _sb.apply(this, arguments);
        try {
          var B = UI.battle;
          if (B && B.allies) B.allies.forEach(function (a) {
            if (a.kind !== 'comp') return;
            var m = V43.moraleOf(a.id);
            if (m) a.morale = cl((a.morale == null ? 70 : a.morale) + m, 0, 100);
          });
        } catch (e) { }
        return r;
      };
      window.startBattle.__v43camp = 1;
    }
  } catch (e) { }

  /* ══ 5. 칭호 — 불가의 이야기꾼 ═══════════════════════════ */
  V43.taleCount = function () { var s = S(); if (!s) return 0; var n = 0; Object.keys(s.tales).forEach(function (k) { n += s.tales[k] || 0; }); return n; };
  function fireTitle() { return (window.V43D && V43D.FIRE_TITLE) || null; }
  V43.titles = function () {
    var t = fireTitle(); if (!t || !window.G || !G.titles) return;
    if (G.titles[t.id]) return;
    if (V43.taleCount() >= 6) {
      G.titles[t.id] = 1;
      try { toast('새 칭호 · ' + t.name); } catch (e) { }
      try { if (window.V41) V41.log('칭호 · ' + t.name); } catch (e) { }
    }
  };
  try {
    if (window.TITLES && !V43._title) {
      V43._title = 1;
      var t = fireTitle();
      if (t && !TITLES.some(function (x) { return x.id === t.id; })) {
        TITLES.push({
          id: t.id, name: t.name,
          need: function () { return V43.taleCount() >= 6; },
          desc: t.desc, eff: t.eff, line: ''
        });
        window.TITLE_MAP[t.id] = TITLES[TITLES.length - 1];
      }
    }
  } catch (e) { }

  V43.campFacts = function () {
    var s = S();
    return {
      on: !!document.querySelector('.v43campsec'),
      cards: document.querySelectorAll('.v43ccard').length,
      party: party().length,
      tales: s ? JSON.parse(JSON.stringify(s.tales)) : {},
      taleCount: V43.taleCount(),
      regard: s ? JSON.parse(JSON.stringify(s.regard)) : {},
      clashReady: V43.clashReady(),
      clashBtn: !!document.querySelector('.v43clashcard'),
      reconcileReady: V43.reconcileReady(),
      chill: s ? (s.chill || 0) : 0,
      logs: s ? s.logs.slice(-3) : []
    };
  };
  V43.tick = function () {
    if (!window.G || !G.name) return;
    if (V43._quiet) return;
    try { V43.titles(); } catch (e) { }
  };
  try { setInterval(V43.tick, 2400); } catch (e) { }
  window.V43 = V43;
})();
