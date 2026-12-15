/* ── v44 · 3: 벼림의 손맛 — 화로 온도 · 두드림 장단 · 담금질 ──────
   v43의 명작 다섯 갈래는 그대로 두고, 그 안의 벼림을 세 손놀림으로 나눈다.
     ① 화로 온도: 풀무를 치고 숯을 덜어 쇠를 적정한 불에 앉힌다
     ② 두드림 장단: 망치를 쿵 · 탓 · 탓으로 몰아친다 (장단이 맞으면 품이 크게 오른다)
     ③ 담금질: 물 · 기름 · 소금물 가운데 고른다 — 품이 88을 넘으면 명품이 되고,
        담금질이 그 물건의 특성(날카로움·방어 관통·기력 절감)을 정한다
   그 특성은 전투 수치에 실제로 붙는다 (v44battle.js가 읽는다). */
(function () {
  'use strict';
  var V44 = window.V44 = window.V44 || {};
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function D() { return window.V44D || {}; }
  function C() {
    if (!window.G) return null;
    if (!G.v43craft) G.v43craft = { made: {}, best: {}, cur: null, log: [], orders: 0 };
    var c = G.v43craft;
    if (!c.made) c.made = {};
    if (!c.best) c.best = {};
    if (!c.log) c.log = [];
    return c;
  }
  function F() {
    if (!window.G) return null;
    if (!G.v44forge) G.v44forge = { spec: {}, made: {}, best: {}, logs: [] };
    var f = G.v44forge;
    if (!f.spec) f.spec = {};
    if (!f.made) f.made = {};
    if (!f.best) f.best = {};
    if (!f.logs) f.logs = [];
    return f;
  }
  function WORK() { return (window.V43D && V43D.WORK) || (window.V44D && V44D.WORK) || []; }
  function RING() { return (window.V43D && V43D.RING) || [['쇠가 가늘게 떨린다', 'even']]; }
  function workById(id) { var L = WORK(); for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; }
  function TEMP() { return D().TEMP || { lo: 48, hi: 74, start: 28, cool: 6 }; }

  /* ══ 1. 벼리기 시작 ═════════════════════════════════════ */
  ACT.v43WorkStart = function (id) {
    var g = workById(id); if (!g) return;
    var w = null;
    try { w = (G.v41 && G.v41.smith) || null; } catch (e) { }
    if (!w) { toast('아직 대장간이 없다'); return; }
    if ((window.V43 && V43.rankOfSmith ? V43.rankOfSmith() : 0) < g.rank) { toast('아직 그 벼림을 맡지 못한다 · 대장장이 계급이 모자란다'); return; }
    var lack = window.V43 && V43.needOf ? V43.needOf(g) : null;
    if (lack) { toast((window.ITEMS && ITEMS[lack] ? ITEMS[lack].name : '재료') + J(lack, '이') + ' 모자란다'); return; }
    if (!V41.hand(1)) return;
    Object.keys(g.need).forEach(function (k) { takeItem(k, g.need[k]); });
    var ring = RING();
    var steps = [];
    for (var i = 0; i < g.steps; i++) {
      var s = ring[rnd(ring.length)];
      steps.push({ line: s[0], force: s[1] });
    }
    var T = TEMP();
    var c = C();
    c.cur = {
      id: id, step: 0, q: 0, steps: steps, temp: T.start, quench: 'water',
      rhythm: { id: 'cue', n: '쇠의 울림을 세 번 따라 두드린다' }, hist: [], streak: 0, blows: 0, hits: 0,
      log: ['재료를 화로에 넣었다 · ' + g.n]
    };
    V44.workView();
  };
  function J(n, k) { try { return window.josa ? josa(n, k) : (n + k); } catch (e) { return n + k; } }

  /* ══ 2. 벼림 창 ═════════════════════════════════════════ */
  function tempBar(t) {
    var T = TEMP();
    var lo = T.lo, hi = T.hi;
    var band = '<i class="v44band" style="left:' + lo + '%;width:' + (hi - lo) + '%"></i>';
    return '<div class="v44temp"><div class="v44tbar">' + band +
      '<i class="v44tn" style="left:' + cl(t, 0, 100) + '%"></i></div>' +
      '<div class="v44tscale"><span>식었다</span><span>적정 ' + lo + '~' + hi + '도</span><span>지나치게 뜨겁다</span></div></div>';
  }
  function rhythmLine(cur) {
    var hist = (cur.hist || []).slice(-3);
    var out = [];
    for (var i = 0; i < 3; i++) {
      var h = hist[i];
      out.push(h ? '<i class="v44beat' + (h.ok ? ' ok' : '') + '">' + beatName(h.f) + '</i>' : '<i class="v44beat">·</i>');
    }
    var streak = cur.streak || 0;
    return '<div class="v44rhy"><span>두드림 장단</span>' + out.join('<u>·</u>') +
      '<s>' + (streak >= 3 ? '장단이 살아 있다 · 세 번을 맞췄다' : '쇠의 울림에 맞춰 두드리면 장단이 산다 (' + streak + '/3)') + '</s></div>';
  }
  function beatName(b) { return b === 'hard' ? '쿵' : b === 'light' ? '탓' : '보통'; }
  V43.workView = V44.workView = function () {
    var c = C(), cur = c && c.cur; if (!cur) return;
    var g = workById(cur.id); if (!g) return;
    var st = cur.steps[cur.step] || { line: '', force: 'even' };
    var T = TEMP();
    var inBand = cur.temp >= T.lo && cur.temp <= T.hi;
    var Q = D().QUENCH || [];
    try {
      modal('<h3>' + es(g.n) + ' · ' + (cur.step + 1) + '/' + g.steps + '</h3>' +
        '<div class="v44forgebox">' +
        '<div class="v44frow"><span>쇠의 울림</span><b>' + es(st.line) + '</b></div>' +
        tempBar(cur.temp) +
        '<div class="v44frow"><span>화로</span><b class="' + (inBand ? 'ok' : 'off') + '">' + (inBand ? '적정한 불이다' : (cur.temp < T.lo ? '불이 약하다' : '불이 너무 세다')) + '</b></div>' +
        '<div class="v41gline"><span class="small">품</span>' + V41.bar(cur.q, 'blue') + '</div>' +
        rhythmLine(cur) +
        '<div class="grid3 mt6">' +
        '<button class="btn" onclick="A(\'v43Work\',\'hard\')">힘껏 두드린다</button>' +
        '<button class="btn" onclick="A(\'v43Work\',\'even\')">고르게 두드린다</button>' +
        '<button class="btn" onclick="A(\'v43Work\',\'light\')">가볍게 다듬는다</button></div>' +
        '<div class="grid2 mt6">' +
        '<button class="btn sm ghost" onclick="A(\'v44Fire\',1)">풀무를 친다 · 불 +14</button>' +
        '<button class="btn sm ghost" onclick="A(\'v44Fire\',-1)">숯을 덜어 낸다 · 불 −12</button></div>' +
        '<div class="v44qrow">' + Q.map(function (q) {
          return '<button class="v44q' + (cur.quench === q.id ? ' on' : '') + '" onclick="A(\'v44Quench\',\'' + q.id + '\')">' + es(q.n) + '</button>';
        }).join('') + '</div>' +
        '<div class="small">' + es((Q.filter(function (q) { return q.id === cur.quench; })[0] || {}).d || '') + '</div>' +
        '<div class="v41smallog">' + cur.log.slice(-3).map(function (x) { return '<div>' + es(x) + '</div>'; }).join('') + '</div>' +
        '</div>' +
        '<div class="small mt6">쇠는 제 울림에 맞는 두드림을 원한다. 불이 적정할 때 두드리면 품이 크게 오르고, 장단을 끝까지 맞추면 더 오른다. 목표 ' + g.target + '점.</div>');
    } catch (e) { }
  };
  ACT.v44Fire = function (dir) {
    var c = C(), cur = c && c.cur; if (!cur) return;
    var T = TEMP();
    if (dir > 0) { cur.temp = cl(cur.temp + 14, 0, 100); cur.log.push('풀무를 쳤다 · 불이 살아난다 (' + cur.temp + '도)'); }
    else { cur.temp = cl(cur.temp - 12, 0, 100); cur.log.push('숯을 덜어 냈다 · 불이 가라앉는다 (' + cur.temp + '도)'); }
    cur.blows = (cur.blows || 0) + 1;
    V44.workView();
  };
  ACT.v44Quench = function (q) {
    var c = C(), cur = c && c.cur; if (!cur) return;
    var L = D().QUENCH || [];
    if (!L.some(function (x) { return x.id === q; })) return;
    cur.quench = q;
    var d = L.filter(function (x) { return x.id === q; })[0];
    cur.log.push('담금질을 ' + d.n + '(으)로 정했다');
    V44.workView();
  };
  ACT.v43Work = function (force) {
    var c = C(), cur = c && c.cur; if (!cur) return;
    var g = workById(cur.id); if (!g) return;
    var st = cur.steps[cur.step] || { force: 'even' };
    var T = TEMP();
    var inBand = cur.temp >= T.lo && cur.temp <= T.hi;
    var gain = 6, ok = (force === st.force);
    if (ok) gain += 10;
    if (inBand) gain += 12;
    if (cur.temp > T.hi + 16) gain -= 6;
    cur.q = cl(cur.q + gain, 0, 100);
    cur.hist = (cur.hist || []).concat([{ f: force, ok: ok }]);
    cur.streak = ok ? (cur.streak || 0) + 1 : 0;
    cur.log.push(
      (ok ? '쇠가 소리에 맞춰 늘어난다' : '쇠가 삐걱인다 · 두드림이 어긋났다') +
      (inBand ? ' · 불이 알맞다 (+' + gain + ')' : ' · 불이 알맞지 않다 (+' + gain + ')'));
    cur.temp = cl(cur.temp + (force === 'hard' ? 10 : force === 'light' ? 2 : 6) - T.cool, 0, 100);
    cur.step++;
    if (cur.step >= g.steps) { V44.finish(cur, g); return; }
    V44.workView();
  };

  /* ══ 3. 마무리 — 품과 담금질이 등급과 특성을 가른다 ═══════ */
  V44.finish = function (cur, g) {
    var c = C(), f = F();
    var T = TEMP();
    var rhythmOk = (cur.streak || 0) >= 3;
    var q = cur.q;
    if (rhythmOk) q += 12;
    var inBand = cur.temp >= T.lo && cur.temp <= T.hi;
    if (inBand) q += 4;
    var Q = (D().QUENCH || []).filter(function (x) { return x.id === cur.quench; })[0] || { id: 'water', n: '물에 담근다', spec: 'guard' };
    q += cur.quench === 'oil' ? 3 : cur.quench === 'brine' ? 1 : 2;
    q = cl(Math.round(q), 0, 100);
    var pass = q >= g.target;
    var grade = q >= 88 ? '명품' : pass ? '상급' : '보통';
    var spec = grade === '명품' ? Q.spec : '';
    addItem(g.id, 1);
    c.made[g.id] = (c.made[g.id] || 0) + 1;
    c.orders = (c.orders || 0) + 1;
    if (!c.best[g.id] || q > c.best[g.id]) c.best[g.id] = q;
    try { G.qual[g.id] = grade; } catch (e) { }
    f.made[g.id] = (f.made[g.id] || 0) + 1;
    if (!f.best[g.id] || q > f.best[g.id]) f.best[g.id] = q;
    if (spec) f.spec[g.id] = spec;
    else if (f.spec[g.id] && grade !== '명품') f.spec[g.id] = f.spec[g.id];
    try {
      f.logs.push({ d: (G.day || 1), t: g.n + ' · ' + q + '점 · ' + grade + (spec ? ' · ' + ((D().SPECS || {})[spec] || {}).n : '') });
      if (f.logs.length > 60) f.logs = f.logs.slice(-60);
    } catch (e) { }
    try {
      V41.addXp('smith', 8 + Math.round(q / 8) + (q >= 88 ? 18 : 0) + (rhythmOk ? 4 : 0));
      if (pass) V41.rep(3 + Math.round(q / 20), g.n + '을(를) 벼렸다');
      V41.log('명작 · ' + g.n + ' · ' + q + '점 · ' + grade + (spec ? ' · ' + ((D().SPECS || {})[spec] || {}).n : '') + ' · ' + (c.made[g.id]) + '번째');
      V41.titles();
    } catch (e) { }
    try { sfx('forge'); } catch (e) { }
    var SP = (D().SPECS || {})[spec] || null;
    c.cur = null;
    try {
      modal('<h3>' + (q >= 88 ? '명장의 솜씨' : pass ? '벼려 냈다' : '품이 모자랐다') + '</h3>' +
        '<p class="lead">' + es(g.n) + ' · ' + q + '점 · ' + grade + '</p>' +
        '<div class="v41rrow"><span>목표</span><b>' + g.target + '점</b></div>' +
        '<div class="v41rrow"><span>두드림 장단</span><b>' + (rhythmOk ? '살아 있었다 · 세 번을 맞췄다' : '끊겼다 · ' + (cur.streak || 0) + '/3') + '</b></div>' +
        '<div class="v41rrow"><span>담금질</span><b>' + es(Q.n) + '</b></div>' +
        (SP ? '<div class="v44spec"><b>명품의 특성 · ' + es(SP.n) + '</b><s>' + es(SP.d) + '</s></div>' : '<div class="small mt6">품이 88을 넘고 담금질이 맞으면 명품이 되어 특성이 붙는다.</div>') +
        '<div class="v41rrow"><span>가방</span><b>' + es(g.n) + ' ×' + (c.made[g.id]) + '</b></div>' +
        '<div class="v41rrow"><span>내 최고 품</span><b>' + f.best[g.id] + '점</b></div>' +
        '<div class="small mt6">' + (spec ? '이 물건을 쥐면 ' + es(SP.d) + '.' : '재료가 있으면 다시 벼릴 수 있다.') + '</div>' +
        '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();ACT.v43Wear(\'' + g.id + '\')">지금 쥔다</button>' +
        '<button class="btn" onclick="closeModal();A(\'v41Tab\',\'smith\',\'명작\')">한 번 더</button></div>');
    } catch (e) { }
  };

  /* ══ 4. 검사용 ═══════════════════════════════════════════ */
  V44.forgeFacts = function () {
    var c = C() || {}, f = F() || {};
    var cur = c.cur || null;
    return {
      on: !!document.querySelector('.v44temp'),
      cur: cur ? { id: cur.id, step: cur.step, steps: cur.steps.length, q: cur.q, temp: cur.temp, quench: cur.quench, streak: cur.streak || 0, hist: cur.hist } : null,
      made: f.made || {}, best: f.best || {}, spec: f.spec || {},
      temp: document.querySelector('.v44temp') ? true : false,
      beats: document.querySelectorAll('.v44beat').length,
      quenchBtns: document.querySelectorAll('.v44q').length,
      logs: (f.logs || []).slice(-3)
    };
  };
  /* 담금질 특성이 붙은 물건을 쥐었을 때 전투에 어떻게 닿는지 (검사용) */
  V44.specFacts = function () {
    var f = F();
    var out = { specs: f ? f.spec : {}, eq: {}, atk: null, def: null, crit0: 0 };
    try { out.eq = { weapon: G.equip.weapon, armor: G.equip.armor }; } catch (e) { }
    try { out.atk = Math.round(eff().atk); out.def = Math.round(pDef()); } catch (e) { }
    out.hasCrit = V44.hasSpec('crit'); out.hasPen = V44.hasSpec('pen'); out.hasGuard = V44.hasSpec('guard');
    return out;
  };
  window.V44 = V44;
})();
