/* ── v39: 자루 각인과 상점 거래 ───────────────────────────────
   v38은 자루마다 품질·벼림·손질·별명까지 붙였지만 각인은 없었고,
   팔기는 대장간에서만 됐다.
   · 각인: 자루 하나에 하나. 무기는 「불꽃 각인」(공격 +3) 또는
     「튼튼 각인」(닳음 절반), 방어구는 「철벽 각인」(방어 +3) 또는 「튼튼 각인」.
     값은 철광석·숯과 금화. 다시 새기면 앞의 각인을 덮어쓴다.
   · 거래: 각인한 자루는 값이 오르고, 상점에서 팔거나 물건과 맞바꾼다. */
(function () {
  'use strict';
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }
  var V39 = window.V39 = window.V39 || {};
  function V37() { return window.V37 || null; }
  function V38() { return window.V38 || null; }
  function S() { try { return V37() && V37().state ? V37().state() : null; } catch (e) { return null; } }

  var ENG = {
    atk: { id: 'atk', n: '불꽃 각인', d: '새긴 자리에서 열이 돈다 · 공격 +3', need: { ore: 3 }, gold: 120, gear: '무기', short: '공격 +3' },
    def: { id: 'def', n: '철벽 각인', d: '맞는 순간 굳는다 · 방어 +3', need: { ore: 3 }, gold: 120, gear: '방어구', short: '방어 +3' },
    dur: { id: 'dur', n: '튼튼 각인', d: '닳는 것이 절반이 된다 · 손상이 느리다', need: { ore: 2, coal: 1 }, gold: 90, gear: '', short: '닳음 절반' }
  };
  V39.engraves = ENG;
  function store() {
    if (!window.G) return {};
    if (!G.v39eng) G.v39eng = {};
    return G.v39eng;
  }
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
    return ['atk', 'def', 'dur'].filter(function (id) { return !ENG[id].gear || ENG[id].gear === k; });
  }
  V39.engOptions = optionsFor;
  function label(p) { try { return V37().pieceLabel(p); } catch (e) { return (ITEMS[p.b] || {}).name || p.b; } }
  function hasForge() { try { return !!(window.REG && REG[G.place] && REG[G.place].forge); } catch (e) { return false; } }
  function hasShop() { try { return !!(window.REG && REG[G.place] && REG[G.place].shop && REG[G.place].shop.length); } catch (e) { return false; } }
  V39.hasForge = hasForge;
  V39.hasShop = hasShop;

  /* ── 각인 ─────────────────────────────────────────── */
  ACT.v39Engrave = function (uid, key) {
    var p = byUid(uid); var e = ENG[key];
    if (!p) { toast('그 자루가 없다'); return false; }
    if (!e) return false;
    if (!hasForge()) { toast('각인은 대장간에서만 새길 수 있다'); return false; }
    if (optionsFor(p).indexOf(key) < 0) { toast('이 자루에는 그 각인이 맞지 않는다'); return false; }
    var cur = store()[uid];
    var mul = cur ? 2 : 1;              /* 다시 새기면 값이 두 배 */
    for (var m in e.need) {
      if ((G.bag[m] || 0) < e.need[m]) { toast((ITEMS[m] ? ITEMS[m].name : m) + ' ' + e.need[m] + '이(가) 필요하다'); return false; }
    }
    if ((G.gold || 0) < e.gold * mul) { toast('금화 ' + (e.gold * mul) + '이(가) 필요하다'); return false; }
    for (var m2 in e.need) takeItem(m2, e.need[m2]);
    gold(-(e.gold * mul));
    store()[uid] = key;
    try { advance(1); } catch (err) { }
    try { if (window.sfx) sfx('anvil', { gain: .5 }); } catch (e2) { }
    try { if (window.deed) deed('good', 1); } catch (e3) { }
    toast(es(label(p)) + '에 「' + e.n + '」을(를) 새겼다 · ' + e.short);
    try { render(); } catch (e4) { }
    return true;
  };
  V39.engOf = function (uid) { var k = store()[uid]; return k ? ENG[k] : null; };

  /* 각인이 실제 힘에 붙는다 */
  try {
    if (window.eff && !window.eff.__v39eng) {
      var _eff = window.eff;
      window.eff = function () {
        var o = _eff.apply(null, arguments);
        try {
          ['weapon', 'armor', 'charm'].forEach(function (slot) {
            var p = V37() && V37().wornOf ? V37().wornOf(slot) : null;
            if (!p) return;
            var e = V39.engOf(p.u);
            if (!e) return;
            if (e.id === 'atk') o.atk = (o.atk || 0) + 3;
            if (e.id === 'def') o.def = (o.def || 0) + 3;
          });
        } catch (e) { }
        return o;
      };
      window.eff.__v39eng = 1;
    }
  } catch (e) { }

  /* 튼튼 각인: 닳는 것이 절반 */
  try {
    if (window.V34 && V34.wearTick && !V34.wearTick.__v39eng) {
      var _wt = V34.wearTick;
      V34.wearTick = function () {
        var watch = [];
        try {
          ['weapon', 'armor'].forEach(function (slot) {
            var p = V37() && V37().wornOf ? V37().wornOf(slot) : null;
            if (!p) return;
            var e = V39.engOf(p.u);
            if (e && e.id === 'dur') watch.push({ p: p, c0: p.cond == null ? 100 : p.cond });
          });
        } catch (e) { }
        var r = _wt.apply(this, arguments);
        watch.forEach(function (o) {
          var lost = o.c0 - (o.p.cond == null ? 100 : o.p.cond);
          if (lost > 0) o.p.cond = cl(Math.round((o.p.cond + lost * .5) * 10) / 10, 0, 100);
        });
        return r;
      };
      V34.wearTick.__v39eng = 1;
    }
  } catch (e) { }

  /* 각인한 자루는 값이 오른다 */
  function engMul(uid) { return store()[uid] ? 1.35 : 1; }
  V39.piecePrice2 = function (p) {
    var base = 1;
    try { base = V38() && V38().piecePrice ? V38().piecePrice(p) : 1; } catch (e) { base = 1; }
    return Math.max(1, Math.round(base * engMul(p.u)));
  };

  /* ── 대장간 카드에 각인 단추를 붙인다 ───────────────── */
  try {
    if (window.VIEWS && VIEWS.forge && !VIEWS.forge.__v39eng) {
      var _forge = VIEWS.forge;
      VIEWS.forge = function (sc) {
        var r = _forge.apply(this, arguments);
        try { forgeEng(sc); } catch (e) { window.__v39engUi = String(e && e.message || e); }
        return r;
      };
      VIEWS.forge.__v39eng = 1;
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
      if (card.querySelector('.v39eng')) return;
      var uid = uidOf(card); if (!uid) return;
      var p = byUid(uid); if (!p) return;
      var cur = store()[uid];
      var d = document.createElement('div');
      d.className = 'v39eng';
      if (cur) {
        var mk = document.createElement('span');
        mk.className = 'v39engmark';
        mk.textContent = ENG[cur].n + ' · ' + ENG[cur].short;
        d.appendChild(mk);
      }
      optionsFor(p).forEach(function (k) {
        var e = ENG[k], mul = cur ? 2 : 1;
        var b = document.createElement('button');
        b.className = 'btn sm ' + (forge ? (cur === k ? 'ghost' : '') : 'ghost');
        b.textContent = e.n + (cur === k ? ' · 새김' : ' · 철' + e.need.ore + ' ' + (e.gold * mul) + '금화');
        b.setAttribute('onclick', "A('v39Engrave','" + uid + "','" + k + "')");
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

  /* ── 상점: 자루 팔기 · 교역 ─────────────────────────── */
  function pieceDrop(uid) {
    var s = S(); if (!s) return false;
    var done = false;
    Object.keys(s.pieces || {}).forEach(function (id) {
      var arr = s.pieces[id] || [];
      for (var i = arr.length - 1; i >= 0; i--) if (arr[i].u === uid) { arr.splice(i, 1); done = true; break; }
    });
    if (done) delete store()[uid];
    return done;
  }
  function worn(uid) {
    var s = S(); if (!s || !s.worn) return false;
    return s.worn.weapon === uid || s.worn.armor === uid || s.worn.charm === uid;
  }
  /* 대장간이 없어도 상점이 있으면 팔 수 있다 */
  try {
    if (window.ACT && ACT.v38SellPiece && !ACT.v38SellPiece.__v39shop) {
      var _sell = ACT.v38SellPiece;
      ACT.v38SellPiece = function (uid) {
        if (hasForge()) return _sell.apply(this, arguments);
        if (!hasShop()) { toast('여기서는 살 사람이 없다 · 상점이나 대장간이 있는 곳으로 가라'); return false; }
        var p = byUid(uid); if (!p) { toast('그 자루가 없다'); return false; }
        if (worn(uid)) { toast('쥐고 있는 자루는 팔 수 없다'); return false; }
        if ((G.bag[p.b] || 0) < 1) { toast('가방에 그 물건이 없다'); return false; }
        var price = V39.piecePrice2(p);
        takeItem(p.b, 1);
        pieceDrop(uid);
        gold(price);
        toast(es(label(p)) + '을 ' + num(price) + '금화에 팔았다' + (store()[uid] ? '' : ''));
        try { render(); } catch (e) { }
        return true;
      };
      ACT.v38SellPiece.__v39shop = 1;
    }
  } catch (e) { }

  /* 교역: 자루를 물건과 맞바꾼다 */
  var GOODS = [
    { id: 'ore', n: '철광석', n2: 4, rate: .30 },
    { id: 'potion1', n: '회복약', n2: 2, rate: .45 },
    { id: 'coal', n: '숯', n2: 3, rate: .35 },
    { id: 'silk', n: '비단', n2: 1, rate: .55 }
  ];
  function tradeOffers(p) {
    var price = V39.piecePrice2(p);
    return GOODS.filter(function (g) { return !!(window.ITEMS && ITEMS[g.id]); }).map(function (g) {
      var n = Math.max(1, Math.floor(price * g.rate / Math.max(1, (ITEMS[g.id].price || 10)) * 2));
      return { id: g.id, name: ITEMS[g.id].name, n: Math.min(n, 9), value: Math.round(price * g.rate) };
    });
  }
  V39.tradeOffers = tradeOffers;
  ACT.v39TradeOpen = function (uid) {
    var p = byUid(uid); if (!p) { toast('그 자루가 없다'); return; }
    if (!hasShop() && !hasForge()) { toast('여기서는 거래할 사람이 없다'); return; }
    if (worn(uid)) { toast('쥐고 있는 자루는 바꿀 수 없다'); return; }
    var offers = tradeOffers(p);
    modal('<h3>자루를 맡기고 물건과 바꾼다</h3>' +
      '<div class="small">' + es(label(p)) + ' · 값 ' + num(V39.piecePrice2(p)) + '금화' + (store()[uid] ? ' · 각인값이 붙었다' : '') + '</div>' +
      offers.map(function (o) {
        return '<button class="btn wide mt6" onclick="A(\'v39Trade\',\'' + uid + '\',\'' + o.id + '\')">' + es(o.name) + ' ' + o.n + '개와 바꾼다</button>';
      }).join('') +
      '<button class="btn ghost wide mt8" onclick="closeModal()">그만둔다</button>');
  };
  ACT.v39Trade = function (uid, good) {
    var p = byUid(uid); if (!p) { closeModal(); return; }
    if (worn(uid)) { toast('쥐고 있는 자루는 바꿀 수 없다'); return; }
    if ((G.bag[p.b] || 0) < 1) { toast('가방에 그 물건이 없다'); return; }
    var offers = tradeOffers(p);
    var o = null;
    offers.forEach(function (x) { if (x.id === good) o = x; });
    if (!o) { closeModal(); return; }
    var nm = label(p);
    takeItem(p.b, 1);
    pieceDrop(uid);
    try { if (window.bagCanAdd && !bagCanAdd(good, o.n)) { addItem(good, o.n); } else addItem(good, o.n); } catch (e) { }
    closeModal();
    toast(es(nm) + '을(를) ' + o.name + ' ' + o.n + '개와 바꿨다');
    try { render(); } catch (e) { }
  };

  /* 상점 화면에 자루 거래 칸을 붙인다 */
  try {
    if (window.VIEWS && VIEWS.shop && !VIEWS.shop.__v39shop) {
      var _shop = VIEWS.shop;
      VIEWS.shop = function (sc) {
        var r = _shop.apply(this, arguments);
        try { shopPieces(sc); } catch (e) { window.__v39shop = String(e && e.message || e); }
        return r;
      };
      VIEWS.shop.__v39shop = 1;
    }
  } catch (e) { }
  function shopPieces(sc) {
    if (!sc || sc.querySelector('.v39shopcard')) return;
    var s = S(); if (!s) return;
    var pad = sc.querySelector('.pad'); if (!pad) return;
    var list = [];
    Object.keys(s.pieces || {}).forEach(function (id) {
      (s.pieces[id] || []).forEach(function (p) { if (ITEMS[id]) list.push(p); });
    });
    if (!list.length) return;
    list.sort(function (a, b) { return V39.piecePrice2(b) - V39.piecePrice2(a); });
    var d = document.createElement('div');
    d.className = 'card v39shopcard';
    d.innerHTML = '<h3>내 자루를 사고판다</h3>' +
      '<div class="small">각인한 자루는 값이 35% 오른다 · 쥐고 있는 자루는 팔 수 없다.</div>' +
      list.slice(0, 6).map(function (p) {
        var price = V39.piecePrice2(p), e = V39.engOf(p.u), w = worn(p.u);
        return '<div class="v37piece' + (w ? ' worn' : '') + '"><div class="v37ptop"><b>' + es(label(p)) + '</b><span>' + (w ? '쥐고 있다' : '가방') + '</span></div>' +
          '<div class="v37pmeta"><span>' + p.q + '</span><span>벼림 ' + (p.lv || 0) + '</span>' +
          (e ? '<span class="v39engmark">' + e.n + ' · ' + e.short + '</span>' : '') +
          '<span>값 ' + num(price) + '금화</span></div>' +
          (w ? '' : '<div class="v37pacts">' +
            '<button class="btn sm ghost" onclick="A(\'v38SellPiece\',\'' + p.u + '\')">판다 · ' + num(price) + '금화</button>' +
            '<button class="btn sm ghost" onclick="A(\'v39TradeOpen\',\'' + p.u + '\')">물건과 바꾼다</button>' +
            '</div>') +
          '</div>';
      }).join('');
    var back = pad.querySelector('button.btn.ghost.wide');
    if (back && back.parentNode === pad) pad.insertBefore(d, back);
    else pad.appendChild(d);
  }

  V39.engFacts = function () {
    var s = S() || { pieces: {} }, out = [];
    Object.keys(s.pieces || {}).forEach(function (id) {
      (s.pieces[id] || []).forEach(function (p) {
        out.push({ u: p.u, id: id, eng: store()[p.u] || '', price: V39.piecePrice2(p), worn: worn(p.u), name: label(p), cond: p.cond });
      });
    });
    return {
      count: out.length, eng: Object.keys(store()).length, pieces: out,
      forge: hasForge(), shop: hasShop(),
      effAtk: (window.eff ? eff().atk : 0), effDef: (window.eff ? eff().def : 0),
      ui: !!document.querySelector('.v39eng'), shopUi: !!document.querySelector('.v39shopcard'),
      trade: (function () { var p = out.filter(function (x) { return !x.worn; })[0]; return p ? tradeOffers(byUid(p.u)) : []; })()
    };
  };
  window.V39 = V39;
})();
