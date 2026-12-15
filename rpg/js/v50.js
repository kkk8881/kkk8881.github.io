/* ── v50: 군량 유지비의 완만한 곡선 · 군량 비축의 값 · 독과 화상의 전 지역 ·
        병력 상한과 훈련(100)이 함께 찼을 때의 한 줄 안내 ─────────────
   ① v49는 병사 한 명당 0.2로 곧게 유지비를 늘려, 예순 명이면 하루 12가 들어
      비축(20)이 이틀도 못 갔다. 이제 √병력 × 0.65의 완만한 곡선을 쓴다 —
      열다섯 명까지 하루 1~3, 예순 명대에도 하루 5~6.
   ② 군량을 한 번 쌓을 때 얻는 양도 보유 병력과 농업 단계에 따라 조금씩 커진다
      (20 + 병력 × 0.25 + 농업 × 0.15).
   ③ 독·화상을 쓰는 적을 남은 고장(봉우리·항구·왕도·성채·평야·신전…)까지
      고르게 세운다. 이제 어느 고장에서든 버티는 결의 「독·화상 −45%」가 산다.
   ④ 병력 상한과 훈련도(100)가 함께 차면 안내가 둘로 갈라서지 않고 한 줄이 된다.
   (곁지도 바탕 서명에 표식의 빛깔까지 넣는 손질은 isofield.js에 있다.) */
(function () {
  'use strict';
  function D() { return window.V50D || {}; }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  var V50 = window.V50 = window.V50 || {};
  V50.quiet = 0;
  V50.VER = 50;
  /* 이 판이 짐승을 더하기 전의 고장별 목록 — 「여기 짐승은 몇 단계」(v45)가
     달라지지 않았음을 견주는 데 쓰는 기준이다. */
  V50.base = {};
  try {
    if (window.REG) Object.keys(REG).forEach(function (rid) {
      var r = REG[rid];
      V50.base[rid] = { lv: r.lv || 1, mobs: (r.mobs || []).slice() };
    });
  } catch (e) { }

  function target() { try { return (window.V46 && V46.target) ? V46.target() : null; } catch (e) { return null; } }
  function menOf(rec) {
    var t = (rec && rec.troops) || {};
    return (t.foot || 0) + (t.bow || 0) + (t.horse || 0) + (t.mage || 0);
  }

  /* ══ 1. 군량 유지비 — 완만한 곡선 ═════════════════════════════ */
  V50.upkeepOf = function (rec) {
    var men = menOf(rec), c = D().UPKEEP || {};
    if (men <= 0) return 0;
    var min = c.min == null ? 1 : c.min;
    var k = c.k == null ? 0.65 : c.k;
    return Math.max(min, Math.round(Math.sqrt(men) * k));
  };
  /* v49의 「하루가 지나면 병사를 먹인다」가 이 곡선을 쓰게 한다
     (V49.dayFood·영지 창·검사가 모두 V49.upkeepOf를 거친다) */
  try { if (window.V49 && V49.upkeepOf) V49.upkeepOf = V50.upkeepOf; } catch (e) { }
  /* 곡선의 기준점 — 검사와 문구가 함께 읽는다 */
  V50.upkeepTable = function () {
    var out = {}, T = (D().UPKEEP || {}).table || [];
    for (var i = 0; i < T.length; i++) out[T[i][0]] = V50.upkeepOf({ troops: { foot: T[i][0], bow: 0, horse: 0 } });
    return out;
  };

  /* ══ 2. 군량 비축의 값 — 병력과 농업이 클수록 크게 찬다 ═══════ */
  function farmOf(t) {
    if (!t || !t.rec) return 0;
    if (t.kind === 'city') return cl(((t.rec.buildings || {}).farm || 0) * 10, 0, 100);
    return cl(Math.round(t.rec.farm || 0), 0, 100);
  }
  V50.foodGain = function (t) {
    t = t || target();
    var F = D().FOOD || {}, base = F.base == null ? 20 : F.base;
    if (!t || !t.rec) return base;
    var a = F.perMen == null ? 0.25 : F.perMen, b = F.perFarm == null ? 0.15 : F.perFarm;
    return base + Math.round(menOf(t.rec) * a) + Math.round(farmOf(t) * b);
  };
  /* v48이 곳간에 군량을 쌓는 자리(applyOver)가 이 값을 부른다 (v48.js 쪽 한 줄) */
  /* 화면에 서는 「군량 +20」 문구도 지금 값으로 바꾼다 */
  function shapeGainWord() {
    var L = (window.V48D && V48D.OVER) || [], g = V50.foodGain();
    for (var i = 0; i < L.length; i++) {
      var r = L[i]; if (r.id !== 'food') continue;
      var e = '군량 +' + g + ' · 모병 때 곡식 대신 먼저 쓴다';
      var ec = '식량 +' + g + ' · 성의 곳간이 찬다';
      if (r.eff !== e) r.eff = e;
      if (r.effCity !== ec) r.effCity = ec;
    }
  }

  /* ══ 3. 독·화상을 쓰는 적을 남은 고장까지 ═══════════════════ */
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
    /* 그 밖에 다니는 곳 — 어울리는 것을 골라 세운다 */
    var P2 = D().PUTMON2 || {};
    for (var rid2 in P2) {
      var reg2 = window.REG && REG[rid2];
      if (!reg2) continue;
      if (!reg2.mobs) reg2.mobs = [];
      P2[rid2].forEach(function (id) {
        if (MON[id] && reg2.mobs.indexOf(id) < 0) reg2.mobs.push(id);
      });
    }
    coverRest();
  }
  function hasDot(reg, kind) {
    return (reg.mobs || []).some(function (id) {
      var m = window.MON ? MON[id] : null;
      return m && (m.moves || []).some(function (mv) { return mv && mv.t === kind; });
    });
  }
  /* 손수 고르지 않은 고장 — 그 고장의 단계에 가장 가까운 독·화상 짐승을
     빌려 세운다. 이미 있는 가장 센 짐승의 단계를 넘지 않으므로
     「여기 짐승은 몇 단계」 위험도는 어느 고장에서도 달라지지 않는다. */
  function coverRest() {
    if (!window.REG || !window.MON) return;
    var POOL = D().POOL || {}, P = D().PUTMON || {}, P2 = D().PUTMON2 || {};
    Object.keys(REG).forEach(function (rid) {
      var reg = REG[rid];
      if (!reg || !(reg.mobs || []).length) return;    /* 잿불 골짜기는 사냥감만 있는 내 땅 */
      if (P[rid] || P2[rid]) return;                  /* 손수 세운 고장은 그대로 */
      var best = 0;
      reg.mobs.forEach(function (id) { var m = MON[id]; if (m && m.lv && m.lv > best) best = m.lv; });
      /* 단계가 적힌 짐승이 없는 땅(심연·꿈의 나라)은 가장 약한 것을 빌려 세운다 */
      var cap = best > 0 ? Math.min(reg.lv || best, best) : 3;
      ['poison', 'burn'].forEach(function (kind) {
        if (hasDot(reg, kind)) return;
        var pick = null;
        (POOL[kind] || []).forEach(function (id) {
          var m = MON[id];
          if (!m || !m.lv || m.lv > cap) return;
          if (!pick || m.lv > pick.lv) pick = m;
        });
        if (pick && reg.mobs.indexOf(pick.id) < 0) reg.mobs.push(pick.id);
      });
    });
  }
  try { addMonsters(); } catch (e) { }
  function isDot(mv) { return !!(mv && (mv.t === 'poison' || mv.t === 'burn')); }
  /* 고장마다 독과 화상이 서는가 — 검사와 안내가 함께 읽는다 */
  V50.dotRegions = function () {
    var out = {};
    if (!window.REG) return out;
    Object.keys(REG).forEach(function (rid) {
      var r = REG[rid], p = 0, b = 0;
      (r.mobs || []).forEach(function (id) {
        var m = window.MON ? MON[id] : null; if (!m) return;
        (m.moves || []).forEach(function (mv) {
          if (!isDot(mv)) return;
          if (mv.t === 'poison') p++; else b++;
        });
      });
      out[rid] = { poison: p > 0, burn: b > 0, pm: p, bm: b, mobs: (r.mobs || []).length };
    });
    return out;
  };
  /* 독·화상이 없는 고장(짐승이 아예 없는 내 땅은 빼고) */
  V50.dotMissing = function () {
    var g = V50.dotRegions(), out = [];
    Object.keys(g).forEach(function (rid) {
      if (g[rid].mobs && !g[rid].poison && !g[rid].burn) out.push(rid);
    });
    return out;
  };
  /* 그 땅에 서는 가장 센 짐승의 단계 — v45.maxFoeLv와 같은 셈 */
  function foeLv(mobs, regLv) {
    var plv = (window.G && G.level) || 1, best = 0;
    (mobs || []).forEach(function (id) {
      var b = window.MON ? MON[id] : null; if (!b) return;
      var cap = Math.max(regLv, plv + 2);
      cap = Math.min(cap, plv + 5);
      if (regLv <= 5) cap = Math.min(cap, Math.max(4, plv + 1));
      var lv = Math.max(1, Math.min(b.lv || 1, cap));
      if (lv > best) best = lv;
    });
    return best;
  }
  /* 새 짐승을 세워도 위험도가 그대로인가 — 고장마다 견준다 */
  function bandOf(lv) {
    var plv = (window.G && G.level) || 1, gap = lv - plv;
    return gap <= 0 ? 'safe' : gap === 1 ? 'watch' : gap === 2 ? 'danger' : 'dead';
  }
  V50.riskFacts = function () {
    var out = {};
    if (!window.REG) return out;
    Object.keys(REG).forEach(function (rid) {
      var r = REG[rid], b = V50.base[rid];
      if (!b) return;
      var now = foeLv(r.mobs || [], r.lv || 1), was = foeLv(b.mobs, b.lv);
      if (now === was) return;
      /* 단계가 적힌 짐승이 없던 땅은 숫자 대신 띠(안전·지켜봄·위험·죽음)로 견준다 */
      if (was === 0 && bandOf(now) === 'safe') return;
      out[rid] = { was: was, now: now };
    });
    return out;
  };

  /* ══ 4. 병력 상한 + 훈련(100) → 안내는 한 줄 ═════════════════ */
  function headroom() { try { return (window.V47 && V47.headroom) ? V47.headroom() : 5; } catch (e) { return 5; } }
  function armCap() { try { return !!(window.V49 && V49.armCap && V49.armCap()); } catch (e) { return false; } }
  V50.bothFull = function () { return headroom() <= 0 && armCap(); };
  function mergeWord() {
    var M = D().MERGE || {};
    return M.line || '병력 상한과 훈련(100)이 모두 찼다 · 성벽이나 병영을 올린다';
  }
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
  function mergePanel(sc) {
    if (!V50.bothFull()) {
      var old = sc.querySelectorAll('.v46rmain > s.v50both');
      Array.prototype.forEach.call(old, function (x) { if (x.classList) x.classList.remove('v50both'); });
      var hd0 = sc.querySelector('.v48over .v48oh b');
      if (hd0 && hd0.style.display === 'none') hd0.style.display = '';
      return;
    }
    var row = troopRow(sc);
    if (!row) return;
    var line = row.querySelector('.v46rmain > s');
    var word = mergeWord();
    if (line) {
      if ((line.textContent || '').trim() !== word) line.textContent = word;
      if (line.classList && !line.classList.contains('v50both')) line.classList.add('v50both');
    }
    /* v47이 붙인 「상한이 찼다 · 성벽이나 병영을 먼저 올린다」는 이제 위 한 줄이 진다 */
    var cap = row.querySelector('.v47cap');
    if (cap && cap.parentNode) cap.parentNode.removeChild(cap);
    /* 두 길을 여는 머리글도 지금 쓸 수 있는 것만 말한다 —
       「병력이 상한에 찼다」는 위 한 줄이 이미 지고 있으므로 여기서는 걷어 낸다 */
    var box = sc.querySelector('.v48over');
    if (box) {
      var hd = box.querySelector('.v48oh b');
      if (hd && hd.style.display !== 'none') hd.style.display = 'none';
      var sp = box.querySelector('.v48oh span');
      var want = '남는 곡식은 군량으로 쌓는다';
      if (sp && sp.textContent !== want) { sp.textContent = want; if (sp.classList) sp.classList.add('v50only'); }
    }
  }
  /* 띠의 「다음 한 걸음」도 군량 쪽으로 — 무장 강화는 상한이라 막다른 길이다 */
  function mergeNext(L) {
    if (!L || !L.next || !L.next.t) return;
    if (!V50.bothFull()) return;
    if (!/무장|상한/.test(String(L.next.t))) return;
    var M = D().MERGE || {};
    L.next = {
      t: M.next || '병력 상한과 훈련(100)이 모두 찼다 · 남는 곡식으로 군량을 쌓는다',
      btn: '군량 비축', fn: "A('v48OverDlg','food')"
    };
    L.lack = null; L.put = null;
  }
  try {
    if (window.V45 && V45.loop && !V45.loop.__v50) {
      var _loop50 = V45.loop;
      V45.loop = function () {
        var L = _loop50.apply(this, arguments);
        try { mergeNext(L); } catch (e) { }
        return L;
      };
      V45.loop.__v50 = 1;
    }
  } catch (e) { }
  /* 병력 확인 창의 머리 안내도 같은 말로 */
  try {
    if (window.ACT && ACT.v46PutDlg && !ACT.v46PutDlg.__v50) {
      var _pdlg50 = ACT.v46PutDlg;
      ACT.v46PutDlg = function (id) {
        var r = _pdlg50.apply(this, arguments);
        try {
          if (id === 'troops' && V50.bothFull()) {
            var m = document.getElementById('modal');
            var n = m ? (m.querySelector('.v47cap') || m.querySelector('.v46dlack')) : null;
            var M = D().MERGE || {};
            if (n) n.textContent = M.dlg || '병력 상한과 훈련(100)이 모두 찼다 · 남는 곡식은 군량으로 쌓는다';
          }
        } catch (e) { }
        return r;
      };
      ACT.v46PutDlg.__v50 = 1;
    }
  } catch (e) { }
  V50.after = function () {
    var sc = document.getElementById('screen');
    if (!sc || !window.G || !G.name) return;
    try { shapeGainWord(); } catch (e) { }
    try { mergePanel(sc); } catch (e) { }
  };
  try {
    var _r50 = window.render;
    window.render = function () {
      /* 「군량 +N」은 화면을 짓기 전에 지금 값으로 맞춰 둔다 */
      try { shapeGainWord(); } catch (e) { }
      var r = _r50.apply(this, arguments);
      try { V50.after(); } catch (e) { }
      return r;
    };
  } catch (e) { }

  /* ══ 5. 검사에 답한다 ═══════════════════════════════════════ */
  V50.facts = function () {
    var t = target();
    var dot = V50.dotRegions();
    return {
      on: !!(window.V50D && V50D.NEWMON && V50D.UPKEEP && V50D.FOOD),
      ver: V50.VER,
      upkeep: V50.upkeepTable(),
      gain: { now: V50.foodGain(t), base: (D().FOOD || {}).base || 20 },
      dot: { regions: dot, missing: V50.dotMissing(), risk: V50.riskFacts() },
      merge: { head: headroom(), armCap: armCap(), both: V50.bothFull(), line: mergeWord() },
      mon: (D().NEWMON || []).map(function (m) { return { id: m.id, on: !!(window.MON && MON[m.id]) }; })
    };
  };
  V50.tick = function () { if (V50.quiet) return; };
  window.V50 = V50;
})();
