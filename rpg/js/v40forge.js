/* ── v40: 자루 각인에 등급(하급·숙련·명장)과 새 각인 셋 ─────────────
   v39는 각인 하나에 효과 하나(불꽃·철벽·튼튼)뿐이었다. v40은
   · 등급: 새길 때 대장장이 숙련과 자루 품질로 하급·숙련·명장이 갈리고,
     등급이 높을수록 효과가 세고 값도 오른다.
   · 새 효과: 흡혈(준 피해의 일부를 되찾는다) · 방패 관통(적의 방어를 덜어낸다)
     · 사기 회복(싸울 때마다 사기가 오른다).
   옛 저장(각인 이름만 적힌 값)은 숙련 등급으로 읽는다. */
(function () {
  'use strict';
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var V40 = window.V40 = window.V40 || {};
  function V37() { return window.V37 || null; }
  function V39() { return window.V39 || null; }
  function S() { try { return V37() && V37().state ? V37().state() : null; } catch (e) { return null; } }

  /* 등급: mult(효과 배율) · gold(값 배율) · n(이름) */
  var GRADE = {
    low: { id: 'low', n: '하급', mult: 1.0, gold: .8, d: '손이 아직 익지 않았다' },
    mid: { id: 'mid', n: '숙련', mult: 1.4, gold: 1.3, d: '자루에 새김이 곱다' },
    high: { id: 'high', n: '명장', mult: 2.0, gold: 2.2, d: '명장의 새김 · 자루가 빛난다' }
  };
  V40.engGrades = GRADE;

  var ENG = {
    atk: { id: 'atk', n: '불꽃 각인', d: '새긴 자리에서 열이 돈다', need: { ore: 3 }, gold: 120, gear: '무기', val: 3, short: '공격 +{v}' },
    def: { id: 'def', n: '철벽 각인', d: '맞는 순간 굳는다', need: { ore: 3 }, gold: 120, gear: '방어구', val: 3, short: '방어 +{v}' },
    dur: { id: 'dur', n: '튼튼 각인', d: '닳는 것이 절반이 된다', need: { ore: 2, coal: 1 }, gold: 90, gear: '', val: 0, short: '닳음 절반' },
    leech: { id: 'leech', n: '흡혈 각인', d: '벤 만큼 목숨이 돌아온다 · 준 피해의 일부를 되찾는다', need: { ore: 2, crystal: 1 }, gold: 150, gear: '무기', val: .18, short: '준 피해의 {v}% 회복' },
    pierce: { id: 'pierce', n: '관통 각인', d: '방패를 꿰뚫는다 · 적의 방어를 덜어낸다', need: { ore: 3, ironbar: 1 }, gold: 160, gear: '무기', val: .5, short: '방어 {v}% 무시' },
    rouse: { id: 'rouse', n: '고무 각인', d: '자루를 쥐면 가슴이 뜨거워진다 · 싸울 때마다 사기가 오른다', need: { ore: 2, silk: 1 }, gold: 140, gear: '', val: 2, short: '한 수마다 사기 +{v}' }
  };
  V39().engraves = ENG;

  function store() {
    if (!window.G) return {};
    if (!G.v40eng) G.v40eng = {};
    return G.v40eng;
  }
  function read(uid) {
    var raw = store()[uid];
    if (!raw) return null;
    if (typeof raw === 'string') return { k: raw, g: 'mid' };     /* v39 저장 */
    return raw;
  }
  V40.engOf = function (uid) {
    var r = read(uid);
    if (!r) return null;
    var e = ENG[r.k]; if (!e) return null;
    var g = GRADE[r.g] || GRADE.mid;
    var v = e.val ? Math.round(e.val * g.mult * 100) / 100 : 0;
    return {
      id: e.id, key: r.k, name: e.n, grade: g.id, gn: g.n, gd: g.d, val: v,
      short: e.short.replace('{v}', v), d: e.d, w: (e.gold * (1 + (g.gold - 1)))
    };
  };
  /* v39가 보던 자리(이름·설명)도 같은 값으로 */
  V39().engOf = function (uid) {
    var e = V40.engOf(uid);
    if (!e) return null;
    return { id: e.key, n: e.name + ' · ' + e.gn, d: e.d, short: e.short, gear: '', need: {}, gold: e.w };
  };

  function byUid(uid) {
    var s = S(); if (!s) return null;
    var out = null;
    Object.keys(s.pieces || {}).forEach(function (id) {
      (s.pieces[id] || []).forEach(function (p) { if (p.u === uid) out = p; });
    });
    return out;
  }
  function kindOf(p) { try { return (window.ITEMS && ITEMS[p.b] && ITEMS[p.b].kind) || ''; } catch (e) { return ''; } }
  function optionsFor(p) {
    var k = kindOf(p);
    return ['atk', 'def', 'dur', 'leech', 'pierce', 'rouse'].filter(function (id) { return !ENG[id].gear || ENG[id].gear === k; });
  }
  V40.engOptions = optionsFor;
  V39().engOptions = optionsFor;
  function label(p) { try { return V37().pieceLabel(p); } catch (e) { return (ITEMS[p.b] || {}).name || p.b; } }
  function hasForge() { try { return !!(window.REG && REG[G.place] && REG[G.place].forge); } catch (e) { return false; } }
  /* 대장장이 숙련: V37이 굴리는 숙련 값을 그대로 본다 */
  function smithLv() {
    try {
      if (window.V37 && V37.smithLv) return V37.smithLv();
    } catch (e) { }
    try { return (G.v37smith && G.v37smith.lv) || 1; } catch (e) { return 1; }
  }
  /* 등급 굴림: 숙련이 높고 자루 품질이 좋을수록 명장이 나온다 */
  function rollGrade(p) {
    var lv = smithLv();
    var qk = { '하급': -.08, '일반': 0, '예리': .10, '명품': .22 }[p && p.q] || 0;
    var hi = cl(.04 + lv * .022 + qk, .01, .42);
    var mid = cl(.42 + lv * .03 + qk, .2, .86);
    var r = Math.random();
    if (r < hi) return 'high';
    if (r < hi + mid) return 'mid';
    return 'low';
  }
  V40.rollGrade = rollGrade;

  /* ── 각인 새기기 ─────────────────────────────────── */
  ACT.v40Engrave = function (uid, key) {
    var p = byUid(uid), e = ENG[key];
    if (!p) { toast('그 자루가 없다'); return false; }
    if (!e) return false;
    if (!hasForge()) { toast('각인은 대장간에서만 새길 수 있다'); return false; }
    if (optionsFor(p).indexOf(key) < 0) { toast('이 자루에는 그 각인이 맞지 않는다'); return false; }
    var cur = read(uid);
    var mul = cur ? 2 : 1;
    var grade = rollGrade(p);
    var gmul = GRADE[grade].gold;
    for (var m in e.need) {
      if ((G.bag[m] || 0) < e.need[m]) { toast((ITEMS[m] ? ITEMS[m].name : m) + ' ' + e.need[m] + '이(가) 필요하다'); return false; }
    }
    var cost = Math.round(e.gold * gmul * mul);
    if ((G.gold || 0) < cost) { toast('금화 ' + cost + '이(가) 필요하다'); return false; }
    for (var m2 in e.need) takeItem(m2, e.need[m2]);
    gold(-cost);
    store()[uid] = { k: key, g: grade };
    try { advance(1); } catch (err) { }
    try { if (window.sfx) sfx('anvil', { gain: .5 }); } catch (e2) { }
    try { if (window.deed) deed('good', 1); } catch (e3) { }
    var en = V40.engOf(uid);
    toast(es(label(p)) + '에 「' + e.n + ' · ' + GRADE[grade].n + '」을(를) 새겼다 · ' + en.short);
    try { render(); } catch (e4) { }
    return true;
  };
  /* v39 단추도 새 길로 (등급이 붙는다) */
  ACT.v39Engrave = function (uid, key) { return ACT.v40Engrave(uid, key); };

  /* ── 각인이 실제 힘에 붙는다 ─────────────────────── */
  function wornEng(slot) {
    try {
      var p = V37() && V37().wornOf ? V37().wornOf(slot) : null;
      if (!p) return null;
      return V40.engOf(p.u);
    } catch (e) { return null; }
  }
  V40.wornEng = wornEng;
  try {
    if (window.eff && !window.eff.__v40eng) {
      var _eff = window.eff;
      window.eff = function () {
        var o = _eff.apply(null, arguments);
        try {
          ['weapon', 'armor', 'charm'].forEach(function (slot) {
            var e = wornEng(slot);
            if (!e) return;
            if (e.key === 'atk') o.atk = (o.atk || 0) + e.val;
            if (e.key === 'def') o.def = (o.def || 0) + e.val;
          });
        } catch (e) { }
        return o;
      };
      window.eff.__v40eng = 1;
    }
  } catch (e) { }
  /* 튼튼: 닳음 절반 (v39 규칙 유지) */
  try {
    if (window.V34 && V34.wearTick && !V34.wearTick.__v40eng) {
      var _wt = V34.wearTick;
      V34.wearTick = function () {
        var watch = [];
        try {
          ['weapon', 'armor'].forEach(function (slot) {
            var e = wornEng(slot);
            if (!e || e.key !== 'dur') return;
            var p = V37() && V37().wornOf ? V37().wornOf(slot) : null;
            if (p) watch.push({ p: p, c0: p.cond == null ? 100 : p.cond });
          });
        } catch (e) { }
        var r = _wt.apply(this, arguments);
        watch.forEach(function (o) {
          var lost = o.c0 - (o.p.cond == null ? 100 : o.p.cond);
          if (lost > 0) o.p.cond = cl(Math.round((o.p.cond + lost * .5) * 10) / 10, 0, 100);
        });
        return r;
      };
      V34.wearTick.__v40eng = 1;
    }
  } catch (e) { }
  /* 흡혈·관통: 내가 준 피해에 붙는다 */
  try {
    if (window.hurtFoe && !window.hurtFoe.__v40eng) {
      var _hf = window.hurtFoe;
      window.hurtFoe = function (d) {
        var e = wornEng('weapon'), extra = 0;
        if (e && e.key === 'pierce') { extra = Math.max(1, Math.round((d || 0) * e.val * .35)); d = (d || 0) + extra; }
        var hp0 = window.G ? G.hp : 0;
        var r = _hf.call(this, d);
        try {
          var e2 = wornEng('weapon');
          if (e2 && e2.key === 'leech' && G.hp > hp0) G.hp = Math.min(hpMax(), G.hp);
          if (e2 && e2.key === 'leech') {
            var heal = Math.max(1, Math.round((d || 0) * e2.val * .5));
            if (G.hp < hpMax()) { G.hp = Math.min(hpMax(), G.hp + heal); }
          }
          if (e2 && e2.key === 'pierce' && extra && window.pushLog && UI.battle) pushLog('관통 각인이 방패를 꿰뚫었다 · ' + extra + ' 더 들어간다', 'me');
        } catch (e3) { }
        return r;
      };
      window.hurtFoe.__v40eng = 1;
    }
  } catch (e) { }
  /* 고무: 한 수마다 사기 + */
  try {
    if (window.turnEnd && !window.turnEnd.__v40eng) {
      var _te = window.turnEnd;
      window.turnEnd = function () {
        try {
          var e = wornEng('weapon') || wornEng('armor');
          var B = UI.battle;
          if (e && e.key === 'rouse' && B && !B.done) {
            B.morale = cl((B.morale == null ? 62 : B.morale) + e.val, 0, 100);
            if (!B._v40rouse) { B._v40rouse = 1; try { pushLog('고무 각인이 사기를 북돋운다', 'me'); } catch (e2) { } }
          }
        } catch (e3) { }
        return _te.apply(this, arguments);
      };
      window.turnEnd.__v40eng = 1;
    }
  } catch (e) { }
  /* 각인한 자루는 값이 오른다 (등급이 높을수록 더) */
  function engMul(uid) {
    var e = V40.engOf(uid);
    if (!e) return 1;
    return 1.30 + (GRADE[e.grade] ? GRADE[e.grade].gold * .14 : .14);
  }
  V40.piecePrice2 = function (p) {
    var base = 1;
    try { base = window.V38 && V38.piecePrice ? V38.piecePrice(p) : 1; } catch (e) { base = 1; }
    return Math.max(1, Math.round(base * engMul(p.u)));
  };
  V39().piecePrice2 = V40.piecePrice2;

  /* ── 대장간 카드: 등급·새 각인 단추 ───────────────── */
  try {
    if (window.VIEWS && VIEWS.forge && !VIEWS.forge.__v40eng) {
      var _forge = VIEWS.forge;
      VIEWS.forge = function (sc) {
        var r = _forge.apply(this, arguments);
        try { forgeEng(sc); } catch (e) { window.__v40engUi = String(e && e.message || e); }
        return r;
      };
      VIEWS.forge.__v40eng = 1;
    }
  } catch (e) { }
  function uidOf(card) {
    var btns = card.querySelectorAll('[onclick]');
    for (var i = 0; i < btns.length; i++) {
      var m = String(btns[i].getAttribute('onclick')).match(/'([gw][0-9]+)'/);
      if (m) return m[1];
    }
    return '';
  }
  function forgeEng(sc) {
    if (!sc) return;
    var cards = sc.querySelectorAll('.v37piece');
    if (!cards.length) return;
    var forge = hasForge();
    Array.prototype.forEach.call(cards, function (card) {
      var uid = uidOf(card); if (!uid) return;
      var p = byUid(uid); if (!p) return;
      var cur = read(uid);
      var old = card.querySelector('.v40eng');
      if (old) old.parentNode.removeChild(old);
      var d = document.createElement('div');
      d.className = 'v40eng';
      if (cur) {
        var en = V40.engOf(uid);
        var mk = document.createElement('span');
        mk.className = 'v39engmark v40engmark ' + (en ? en.grade : '');
        mk.textContent = (en ? en.name + ' · ' + en.gn + ' · ' + en.short : '');
        d.appendChild(mk);
      }
      optionsFor(p).forEach(function (k) {
        var e = ENG[k], mul = cur ? 2 : 1;
        var b = document.createElement('button');
        b.className = 'btn sm ' + (forge ? (cur && cur.k === k ? 'ghost' : '') : 'ghost');
        b.textContent = e.n + (cur && cur.k === k ? ' · 새김' : ' · ' + (ITEMS[Object.keys(e.need)[0]] ? ITEMS[Object.keys(e.need)[0]].name : '') + ' ' + e.need[Object.keys(e.need)[0]] + ' ' + Math.round(e.gold * mul) + '금화');
        b.setAttribute('onclick', "A('v40Engrave','" + uid + "','" + k + "')");
        d.appendChild(b);
      });
      if (!forge) {
        var tip = document.createElement('span');
        tip.className = 'small';
        tip.textContent = '각인은 대장간에서';
        d.appendChild(tip);
      }
      card.appendChild(d);
    });
  }
  V40.engFacts = function () {
    var s = S() || { pieces: {} }, out = [];
    Object.keys(s.pieces || {}).forEach(function (id) {
      (s.pieces[id] || []).forEach(function (p) {
        var e = V40.engOf(p.u);
        out.push({ u: p.u, id: id, eng: e ? e.key : '', grade: e ? e.grade : '', gn: e ? e.gn : '', name: label(p), price: V40.piecePrice2(p), cond: p.cond });
      });
    });
    return {
      count: out.length, pieces: out, smith: smithLv(), forge: hasForge(),
      grades: Object.keys(GRADE).map(function (k) { return GRADE[k].n; }),
      options: (function () { var p = out[0] ? byUid(out[0].u) : null; return p ? optionsFor(p) : []; })(),
      effAtk: window.eff ? eff().atk : 0, effDef: window.eff ? eff().def : 0,
      ui: !!document.querySelector('.v40eng'), shopUi: !!document.querySelector('.v39shopcard')
    };
  };
  window.V40 = V40;
})();
