/* ── v45: 저장 판본 — 판이 올라가도 기록이 깨지지 않게 ─────────────
   저장마다 판본 번호(sv)를 적고, 옛 기록을 열 때는 번호를 보고
   차례로 손질한 뒤 새 칸을 채운다. 새 판으로 덮어쓰기 전에는
   옛 기록을 한 벌 남겨 둔다. 깨진 파일은 따로 보관하고 알린다. */
(function () {
  'use strict';
  var V45S = window.V45S = window.V45S || {};
  V45S.SCHEMA = 45;
  V45S.last = null;

  function P() { return (window.SAVE_PREFIX || 'rpg3:'); }
  function raw(slot) {
    try { var t = localStorage.getItem(P() + slot); return t ? { txt: t, obj: JSON.parse(t) } : null; }
    catch (e) { return { txt: null, obj: null, broken: true }; }
  }
  V45S.raw = raw;
  V45S.svOf = function (s) {
    if (!s || typeof s !== 'object') return 0;
    var v = s.sv != null ? s.sv : (s.schema != null ? s.schema : s.v);
    v = +v;
    return isFinite(v) && v > 0 ? v : 1;
  };

  /* ══ 1. 판마다 늘어난 칸 ════════════════════════════════════ */
  var STEPS = [
    { to: 2, n: '기록에 판본 번호를 붙였다', fn: function (s) { s.v = s.v || 3; } },
    {
      to: 3, n: '지도·영지·가방의 빈 칸을 채웠다', fn: function (s) {
        if (!s.flags) s.flags = {};
        if (!s.stats) s.stats = {};
        if (!s.rep) s.rep = { 마을: 0, 항구: 0, 왕도: 0, 골짜기: 0 };
      }
    },
    {
      to: 4, n: '생활의 길 칸을 만들었다', fn: function (s) {
        if (!s.v41) s.v41 = { hands: 6, day: s.day || 1, rep: 0, xp: {}, titles: {}, log: [] };
        if (!s.v41.xp) s.v41.xp = {};
        ['farmer', 'fisher', 'cook', 'miner', 'smith', 'merchant'].forEach(function (j) { if (!(j in s.v41.xp)) s.v41.xp[j] = 0; });
      }
    },
    {
      to: 5, n: '야영과 벼림의 기록 칸을 만들었다', fn: function (s) {
        if (!s.v43camp) s.v43camp = { tales: {}, regard: {}, clashDay: 0 };
        if (!s.v44forge) s.v44forge = { spec: {}, made: {}, best: {}, logs: [] };
        if (!s.v44forge.spec) s.v44forge.spec = {};
      }
    },
    { to: 45, n: '이번 판의 칸을 만들었다', fn: function (s) { if (!s.v45) s.v45 = { risk: {} }; } }
  ];

  /* ══ 2. 값이 무너진 자리를 손본다 ═══════════════════════════ */
  function int(v, lo, hi, def) {
    v = +v;
    if (!isFinite(v)) return { v: def, fixed: true };
    var w = Math.round(v);
    if (w < lo) return { v: lo, fixed: true };
    if (hi != null && w > hi) return { v: hi, fixed: true };
    return { v: w, fixed: false };
  }
  function repair(s) {
    var fixed = [];
    [['level', 1, 99, 1], ['exp', 0, null, 0], ['gold', 0, null, 0], ['hp', 0, null, 1],
    ['mp', 0, null, 0], ['hunger', 0, 100, 80], ['fatigue', 0, 100, 0],
    ['day', 1, null, 1], ['hour', 0, 23, 7], ['playSec', 0, null, 0], ['guide', 0, null, 0]].forEach(function (f) {
      var r = int(s[f[0]], f[1], f[2], f[3]);
      s[f[0]] = r.v; if (r.fixed) fixed.push(f[0]);
    });
    if (!s.bag || typeof s.bag !== 'object') { s.bag = {}; fixed.push('bag'); }
    else {
      for (var k in s.bag) {
        var n = int(s.bag[k], 0, null, 0);
        if (n.fixed) { if (n.v > 0) s.bag[k] = n.v; else delete s.bag[k]; fixed.push('bag.' + k); }
      }
    }
    ['equip', 'qual', 'enh', 'flags', 'stats', 'settings'].forEach(function (f) {
      if (!s[f] || typeof s[f] !== 'object' || Array.isArray(s[f])) { s[f] = {}; fixed.push(f); }
    });
    if (!s.equip.weapon) s.equip.weapon = 'w0';
    if (!s.equip.armor) s.equip.armor = 'a0';
    ['party', 'skills', 'board'].forEach(function (f) {
      if (!Array.isArray(s[f])) { s[f] = []; fixed.push(f); }
    });
    if (s.party.length && window.COMPS) s.party = s.party.filter(function (id) { return typeof id === 'string' && (COMPS[id] || !Object.keys(COMPS).length); });
    if (!s.name || typeof s.name !== 'string') { s.name = '한결'; fixed.push('name'); }
    if (!s.city || typeof s.city !== 'object') { s.city = window.newCity ? newCity() : {}; fixed.push('city'); }
    if (!s.codex || typeof s.codex !== 'object') { s.codex = {}; fixed.push('codex'); }
    if (!s.v45) s.v45 = { risk: {} };
    return fixed;
  }

  /* ══ 3. 옛 기록을 새 판으로 ═════════════════════════════════ */
  V45S.finish = function (s, from) {
    if (!s || typeof s !== 'object') return s;
    var steps = [];
    STEPS.forEach(function (st) {
      if (from < st.to) { try { st.fn(s); steps.push(st.n); } catch (e) { } }
    });
    var fixed = [];
    try { fixed = repair(s); } catch (e) { }
    s.sv = V45S.SCHEMA;
    V45S.last = { from: from, to: V45S.SCHEMA, steps: steps, fixed: fixed.slice(0, 12) };
    return s;
  };

  try {
    if (window.migrate && !migrate.__v45) {
      var _mig = window.migrate;
      window.migrate = function (s) {
        var from = V45S.svOf(s);
        var out = _mig.apply(this, arguments);
        return V45S.finish(out, from);
      };
      window.migrate.__v45 = 1;
    }
  } catch (e) { }

  /* ══ 4. 적어 둘 때 — 판본을 적고 옛 기록을 한 벌 남긴다 ════ */
  function keepBackup(slot, prev) {
    try {
      if (!prev || !prev.obj) return;
      if (V45S.svOf(prev.obj) >= V45S.SCHEMA) return;
      var had = localStorage.getItem(P() + 'backup');
      /* 가장 처음 남긴 옛 기록 하나만 지킨다 */
      if (!had) localStorage.setItem(P() + 'backup', prev.txt);
    } catch (e) { }
  }
  try {
    ['save', 'autoSave'].forEach(function (fn) {
      var o = window[fn];
      if (!o || o.__v45) return;
      window[fn] = function (slot) {
        var s = slot || 'auto';
        var prev = null;
        try { prev = raw(s); } catch (e) { }
        try { if (G && G.name) G.sv = V45S.SCHEMA; } catch (e) { }
        var r = o.apply(this, arguments);
        try { keepBackup(s, prev); } catch (e) { }
        return r;
      };
      window[fn].__v45 = 1;
    });
  } catch (e) { }

  /* ══ 5. 깨진 기록을 만났을 때 ═══════════════════════════════ */
  V45S.rescue = function (slot) {
    var r = null;
    try { r = raw(slot); } catch (e) { }
    try {
      if (r && r.broken) {
        var t = localStorage.getItem(P() + slot);
        if (t) localStorage.setItem(P() + 'broken', t);
      }
    } catch (e) { }
    var bk = null;
    try { bk = localStorage.getItem(P() + 'backup'); } catch (e) { }
    if (bk) {
      try {
        localStorage.setItem(P() + slot, bk);
        toast('기록이 깨져 있어 마지막으로 남긴 옛 기록을 연다');
        return true;
      } catch (e) { }
    }
    toast('기록을 읽지 못했다 · 남겨 둔 사본도 없다');
    return false;
  };
  try {
    if (window.load && !load.__v45) {
      var _load = window.load;
      window.load = function (slot) {
        var r = null;
        try { r = raw(slot); } catch (e) { }
        if (r && r.broken) {
          if (!V45S.rescue(slot)) return false;
        }
        return _load.apply(this, arguments);
      };
      window.load.__v45 = 1;
    }
  } catch (e) { }

  /* ══ 6. 검사에 답한다 ═══════════════════════════════════════ */
  V45S.facts = function () {
    var out = { schema: V45S.SCHEMA, sv: null, backup: false, slots: {}, last: V45S.last, broken: false };
    try { out.sv = G ? G.sv : null; } catch (e) { }
    try { out.backup = !!localStorage.getItem(P() + 'backup'); out.broken = !!localStorage.getItem(P() + 'broken'); } catch (e) { }
    ['auto', 'slot1', 'slot2', 'slot3'].forEach(function (sl) {
      var r = null; try { r = raw(sl); } catch (e) { }
      out.slots[sl] = r && r.obj ? { sv: V45S.svOf(r.obj), name: r.obj.name, lv: r.obj.level, at: r.obj.savedAt } : null;
    });
    return out;
  };
  /* 옛 기록 한 벌을 되돌린다 (검사·복구용) */
  V45S.restore = function (slot) {
    slot = slot || 'auto';
    try {
      var bk = localStorage.getItem(P() + 'backup'); if (!bk) return false;
      localStorage.setItem(P() + slot, bk);
      return true;
    } catch (e) { return false; }
  };
  window.V45S = V45S;
})();
