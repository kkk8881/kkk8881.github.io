/* ── v49: 군량의 하루 · 무장 강화의 상한(100) · 독과 화상의 빈도 ─────
   ① 쌓아 둔 군량이 하루가 지나며 조금씩 줄어든다. 병사가 있는 땅에만 들고,
      다 떨어지면 그날부터 사기(민심)가 내리고 전력이 조금 줄어든다 —
      그래서 군량을 쌓아 두는 일이 값을 한다.
   ② 무장 강화로 훈련도가 상한(100)에 닿으면 재료를 받지 않는다.
      「훈련 상한(100)에 닿았다」를 영지 창·확인 창·알림 세 곳에서 말한다.
   ③ 버티는 결의 독·화상 경감이 실제로 체감되도록, 독과 화상을 쓰는 적을
      들판에 세우고 그 기술을 더 자주 쓰게 한다.
   (바닥 구역 캐시·곁지도 바탕 캐시는 isofield.js에 있다.) */
(function () {
  'use strict';
  function D() { return window.V49D || {}; }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function J(n, k) { try { if (window.V43 && V43.josa) return V43.josa(n, k); } catch (e) { } try { if (window.josa) return josa(n, k); } catch (e) { } return n; }
  var V49 = window.V49 = window.V49 || {};
  V49.quiet = 0;
  V49.VER = 49;

  /* ══ 1. 독과 화상을 쓰는 적을 세운다 ═════════════════════════ */
  function addMonsters() {
    var L = D().NEWMON || [];
    for (var i = 0; i < L.length; i++) {
      var m = L[i];
      if (!window.MON) return;
      if (!MON[m.id]) {
        var o = { id: m.id, name: m.name, lv: m.lv, hp: m.hp, atk: m.atk, def: m.def, agi: m.agi,
          exp: m.exp, gold: m.gold, moves: [], drops: [], capturable: true, rank: '일반' };
        for (var k in m) if (k !== 'moves' && k !== 'drops') o[k] = m[k];
        o.moves = m.moves; o.drops = m.drops;
        MON[m.id] = o;
      }
    }
    var P = D().PUTMON || {};
    for (var rid in P) {
      var reg = window.REG && REG[rid];
      if (!reg) continue;
      if (!reg.mobs) reg.mobs = [];
      P[rid].forEach(function (id) {
        if (MON[id] && reg.mobs.indexOf(id) < 0) reg.mobs.push(id);
      });
    }
  }
  try { addMonsters(); } catch (e) { }

  /* ══ 2. 군량의 하루 ═════════════════════════════════════════ */
  function towns() {
    try { return (window.V35R && V35R.mine) ? (V35R.mine() || []) : []; } catch (e) { return []; }
  }
  function recOf(t) { return t && t.rec ? t.rec : null; }
  function menOf(rec) {
    var t = (rec && rec.troops) || {};
    return (t.foot || 0) + (t.bow || 0) + (t.horse || 0);
  }
  V49.upkeepOf = function (rec) {
    var men = menOf(rec), u = D().UPKEEP || {};
    if (men <= 0) return 0;
    return Math.max(u.min == null ? 1 : u.min, Math.round(men * (u.per == null ? 0.2 : u.per)));
  };
  V49.foodOf = function (rec) { return Math.max(0, Math.round((rec && rec.food) || 0)); };
  function box() {
    if (!G.v49) G.v49 = {};
    if (!G.v49.hungry) G.v49.hungry = {};
    if (!G.v49.log) G.v49.log = [];
    return G.v49;
  }
  V49.hungry = function (id) { return !!box().hungry[id]; };
  /* 하루가 지나면 병사를 먹인다 */
  V49.dayFood = function () {
    var u = D().UPKEEP || {}, out = [];
    towns().forEach(function (t) {
      var rec = recOf(t); if (!rec) return;
      var men = menOf(rec), need = V49.upkeepOf(rec);
      if (men <= 0 || need <= 0) { box().hungry[t.id] = 0; return; }
      var have = V49.foodOf(rec), was = !!box().hungry[t.id];
      if (have >= need) {
        rec.food = have - need;
        box().hungry[t.id] = 0;
        out.push({ id: t.id, name: (t.city && t.city.name) || '내 땅', men: men, need: need, food: rec.food, hungry: 0 });
      } else {
        rec.food = 0;
        box().hungry[t.id] = 1;
        rec.mood = cl((rec.mood || 0) - (u.moodDrop == null ? 1 : u.moodDrop), 0, 100);
        out.push({ id: t.id, name: (t.city && t.city.name) || '내 땅', men: men, need: need, food: 0, hungry: 1, was: was });
        var nm = (t.city && t.city.name) || '내 땅';
        if (rec.log) {
          rec.log.unshift({ day: G.day, text: '군량이 떨어져 병사들의 사기가 내렸다' });
          if (rec.log.length > 12) rec.log.length = 12;
        }
        if (!was) { try { toast(nm + ' 군량이 떨어졌다 · 병사들의 사기와 전력이 조금 내렸다'); } catch (e) { } }
        try { if (window.V41 && V41.log) V41.log('영지 · ' + nm + ' 군량이 떨어졌다'); } catch (e) { }
      }
      try {
        var b = box();
        b.log.unshift({ d: G.day, id: t.id, need: need, food: rec.food, hungry: box().hungry[t.id] ? 1 : 0 });
        if (b.log.length > 20) b.log.length = 20;
      } catch (e) { }
    });
    return out;
  };
  /* v35의 하루가 끝난 뒤에 먹인다 */
  try {
    if (window.v35Day && !window.v35Day.__v49) {
      var _vd49 = window.v35Day;
      window.v35Day = function () {
        var r = _vd49.apply(this, arguments);
        try { V49.dayFood(); } catch (e) { }
        return r;
      };
      window.v35Day.__v49 = 1;
    }
  } catch (e) { }
  /* 굶는 동안은 전력이 조금 줄어든다 */
  try {
    if (window.V35R && V35R.townPower && !V35R.townPower.__v49) {
      var _tp49 = V35R.townPower;
      V35R.townPower = function (rec) {
        var v = _tp49.apply(this, arguments) || 0;
        try {
          if (rec && rec.id && V49.hungry(rec.id) && menOf(rec) > 0) {
            var k = (D().UPKEEP || {}).powerK || 1;
            v = Math.round(v * k);
          }
        } catch (e) { }
        return v;
      };
      V35R.townPower.__v49 = 1;
    }
  } catch (e) { }

  /* ══ 3. 무장 강화의 상한(100) ══════════════════════════════ */
  function target() { try { return (window.V46 && V46.target) ? V46.target() : null; } catch (e) { return null; } }
  V49.trainOf = function (t) {
    t = t || target();
    if (!t || !t.rec) return 0;
    return Math.round(t.kind === 'city' ? (t.rec.tech || 0) : (t.rec.train || 0));
  };
  V49.armCap = function (t) {
    t = t || target();
    if (!t || !t.rec || t.kind === 'city') return false;
    return V49.trainOf(t) >= (D().TRAIN_CAP || 100);
  };
  V49.capWord = function () { return '훈련 상한(' + (D().TRAIN_CAP || 100) + ')'; };
  /* 재료를 받기 전에 막는다 */
  try {
    if (window.ACT && ACT.v48Over && !ACT.v48Over.__v49) {
      var _ov49 = ACT.v48Over;
      ACT.v48Over = function (id) {
        if (id === 'arm' && V49.armCap()) {
          try { toast(V49.capWord() + '에 닿았다 · 더 넣어도 훈련도가 오르지 않아 재료는 그대로 두었다'); } catch (e) { }
          try { render(); } catch (e) { }
          return;
        }
        return _ov49.apply(this, arguments);
      };
      ACT.v48Over.__v49 = 1;
    }
  } catch (e) { }

  /* ══ 4. 화면 다듬기 — 군량 줄과 상한 안내 ══════════════════ */
  function troopRow(sc) {
    var p = sc ? sc.querySelector('.v46put') : null;
    if (!p) return null;
    var rows = p.querySelectorAll('.v46row'), found = null;
    Array.prototype.forEach.call(rows, function (x) {
      var b = x.querySelector('.v46rmain > b');
      if (b && /^병력/.test(b.textContent || '')) found = x;
    });
    return found;
  }
  function shapeFoodNote(sc) {
    var row = troopRow(sc);
    if (!row) return;
    var t = target(), rec = t ? t.rec : null;
    var men = rec ? menOf(rec) : 0;
    var need = rec ? V49.upkeepOf(rec) : 0;
    var food = rec ? V49.foodOf(rec) : 0;
    var hungry = !!(rec && t && V49.hungry(t.key));
    var main = row.querySelector('.v46rmain');
    if (!main) return;
    var em = row.querySelector('.v49food');
    var old = row.querySelector('.v48food');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    if (men > 0 && need > 0) {
      if (!em) { em = document.createElement('em'); em.className = 'v49food'; main.appendChild(em); }
      em.textContent = hungry
        ? '군량이 떨어졌다 · 하루 ' + need + '씩 든다 · 사기와 전력이 조금 내렸다'
        : '군량 ' + food + ' · 하루 ' + need + '씩 든다 · 모병 때 곡식 대신 먼저 난다';
      if (hungry) em.classList.add('v49hungry'); else em.classList.remove('v49hungry');
      return;
    }
    if (em && em.parentNode) em.parentNode.removeChild(em);
    /* 병사가 없으면 v48의 안내(쌓아 둔 군량)를 그대로 둔다 */
    if (food > 0 && !row.querySelector('.v48food')) {
      var e2 = document.createElement('em');
      e2.className = 'v48food';
      e2.textContent = '군량 ' + food + ' · 모병 때 곡식 대신 먼저 나간다';
      main.appendChild(e2);
    }
  }
  function capRows(sc) {
    if (!sc || !V49.armCap()) return;
    var word = V49.capWord() + '에 닿았다 · 더 넣지 않는다';
    var list = sc.querySelectorAll('.v48over .v48orow');
    Array.prototype.forEach.call(list, function (row) {
      if (row.innerHTML.indexOf("'arm'") < 0) return;
      row.classList.add('v49capped');
      var s = row.querySelector('s');
      if (s) s.textContent = word;
      Array.prototype.forEach.call(row.querySelectorAll('button'), function (b) { b.style.display = 'none'; });
      if (!row.querySelector('.v49capbadge')) {
        var bb = document.createElement('em');
        bb.className = 'v49capbadge';
        bb.textContent = '상한';
        row.appendChild(bb);
      }
    });
    var alts = sc.querySelectorAll('.v48odlg .v48oalt');
    Array.prototype.forEach.call(alts, function (b) {
      if ((b.getAttribute('onclick') || '').indexOf("'arm'") < 0) return;
      b.classList.add('v49capped');
      b.removeAttribute('onclick');
      var s = b.querySelector('s');
      if (s) s.textContent = word;
    });
  }
  V49.after = function () {
    var sc = document.getElementById('screen');
    if (!sc || !window.G || !G.name) return;
    try { shapeFoodNote(sc); } catch (e) { }
    try { capRows(sc); } catch (e) { }
  };
  try {
    var _r49 = window.render;
    window.render = function () {
      var r = _r49.apply(this, arguments);
      try { V49.after(); } catch (e) { }
      return r;
    };
  } catch (e) { }
  /* 확인 창 안의 두 갈래(무장 강화·군량 비축)에도 같은 안내를 세운다 */
  function capModal() {
    if (!V49.armCap()) return;
    var m = document.getElementById('modal');
    if (!m || !m.classList.contains('on')) return;
    var word = V49.capWord() + '에 닿았다 · 더 넣지 않는다';
    var alts = m.querySelectorAll('.v48oalt');
    Array.prototype.forEach.call(alts, function (b) {
      if ((b.getAttribute('onclick') || b.innerHTML || '').indexOf("'arm'") < 0) return;
      b.classList.add('v49capped');
      b.removeAttribute('onclick');
      var s = b.querySelector('s');
      if (s) s.textContent = word;
    });
  }
  try {
    if (window.ACT && ACT.v48OverDlg && !ACT.v48OverDlg.__v49) {
      var _dlg49 = ACT.v48OverDlg;
      ACT.v48OverDlg = function (id) {
        var r = _dlg49.apply(this, arguments);
        try { capRows(document.getElementById('screen')); } catch (e) { }
        try { capModal(); } catch (e) { }
        return r;
      };
      ACT.v48OverDlg.__v49 = 1;
    }
  } catch (e) { }
  /* 병력 확인 창은 v48이 ACT.v46PutDlg를 감싸 두었다 — 그 바깥에서 한 번 더 */
  try {
    if (window.ACT && ACT.v46PutDlg && !ACT.v46PutDlg.__v49) {
      var _pdlg49 = ACT.v46PutDlg;
      ACT.v46PutDlg = function (id) {
        var r = _pdlg49.apply(this, arguments);
        try { if (id === 'troops') capModal(); } catch (e) { }
        return r;
      };
      ACT.v46PutDlg.__v49 = 1;
    }
  } catch (e) { }

  /* ══ 5. 독·화상 기술은 더 자주 나온다 ═════════════════════ */
  function isDot(mv) { return !!(mv && (mv.t === 'poison' || mv.t === 'burn')); }
  try {
    if (window.chooseMove && !window.chooseMove.__v49) {
      var _cm49 = window.chooseMove;
      window.chooseMove = function (foe) {
        var pool = (foe && foe.moves && foe.moves.length) ? foe.moves : null;
        if (!pool) return _cm49.apply(this, arguments);
        var w = (D().DOT_W || 1), tot = 0, i, any = 0;
        for (i = 0; i < pool.length; i++) { if (isDot(pool[i])) any = 1; tot += isDot(pool[i]) ? w : 1; }
        if (!any) return _cm49.apply(this, arguments);
        var r = Math.random() * tot, acc = 0;
        for (i = 0; i < pool.length; i++) {
          acc += isDot(pool[i]) ? w : 1;
          if (r <= acc) return pool[i];
        }
        return pool[pool.length - 1];
      };
      window.chooseMove.__v49 = 1;
    }
  } catch (e) { }
  /* 검사에 답한다: 그 적이 독·화상을 고르는 몫 */
  V49.dotShare = function (monId, n) {
    n = n || 400;
    var base = window.MON && MON[monId];
    if (!base) return null;
    var foe = { moves: base.moves || [] };
    var hit = 0;
    for (var i = 0; i < n; i++) { var mv = chooseMove(foe); if (isDot(mv)) hit++; }
    return Math.round(hit / n * 1000) / 1000;
  };
  V49.dotMonsters = function () {
    var out = [];
    if (!window.MON) return out;
    Object.keys(MON).forEach(function (id) {
      var m = MON[id];
      if ((m.moves || []).some(isDot)) out.push(id);
    });
    return out;
  };

  /* ══ 6. 검사에 답한다 ═══════════════════════════════════════ */
  V49.facts = function () {
    var t = target();
    var out = {
      on: !!(window.V49D && V49D.NEWMON && V49D.UPKEEP),
      ver: V49.VER,
      cap: D().TRAIN_CAP || 100,
      train: V49.trainOf(t),
      armCap: V49.armCap(t),
      towns: [], dot: {}, mon: {}
    };
    towns().forEach(function (x) {
      var rec = x.rec;
      out.towns.push({
        id: x.id, name: (x.city && x.city.name) || '', men: menOf(rec),
        food: V49.foodOf(rec), upkeep: V49.upkeepOf(rec), hungry: V49.hungry(x.id) ? 1 : 0,
        mood: Math.round(rec.mood || 0), power: (window.V35R && V35R.townPower) ? V35R.townPower(rec) : 0
      });
    });
    (D().NEWMON || []).forEach(function (m) {
      out.mon[m.id] = !!(window.MON && MON[m.id]);
    });
    var P = D().PUTMON || {};
    out.dot.regions = {};
    for (var rid in P) {
      var reg = window.REG && REG[rid];
      if (!reg) continue;
      out.dot.regions[rid] = P[rid].every(function (id) { return (reg.mobs || []).indexOf(id) >= 0; });
    }
    out.dot.spider = V49.dotShare('poisonspider', 400);
    out.dot.shaman = V49.dotShare('flameshaman', 400);
    out.dot.count = V49.dotMonsters().length;
    return out;
  };
  V49.tick = function () { if (V49.quiet) return; };
  window.V49 = V49;
})();
