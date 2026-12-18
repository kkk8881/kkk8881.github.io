/* ── 가방 무게 · 여러 가방 · 수레 적재 ────────────────────────────
   물건마다 무게가 있고, 가방에는 들 수 있는 한도가 있다. 한도를 넘으면
   더 담지 못하고, 무거운 채로 걸으면 느려지며 기력이 빨리 준다.
   · 배낭(천·가죽·행상인·드워프)을 갖추면 한도가 는다.
   · 동료·짐승·노예가 함께하면 나눠 들 수 있다.
   · 손수레를 개조해(튼튼한 바퀴·넓은 짐칸·쌍두 마차) 실을 수 있는
     무게를 단계별로 늘린다. 창고에 맡기거나 팔아 줄인다. */
(function () {
  'use strict';
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }
  /* ?v=67: 무게 표시는 일행·가방·토스트 모두 소수점 한 자리로 통일한다 (8.2 / 40) */
  window.wtText = function (w) { return (Math.round((w || 0) * 10) / 10).toFixed(1); };
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /* ── 물건 무게 ─────────────────────────────── */
  var HEAVY = { ore: 3.2, silver: 3.4, stone: 4.0, coal: 2.6, obsidian: 3.6, saltrock: 3.0, stariron: 4.5, ironbar: 4.0, steelbar: 4.2, crystal: 2.0, jade: 1.8, moonstone: 1.6, wood: 2.2, hardwood: 2.6, oak: 2.8, pine: 2.2, log: 4.0 };
  var KINDW = { '재료': 0.8, '먹을 것': 0.35, '요리': 0.55, '도구': 1.8, '무기': 4.0, '방어구': 5.0, '장신구': 0.2, '가방': 0.8, '수레': 3.0 };
  window.itemWeight = function (id) {
    var it = ITEMS[id];
    if (!it) return .5;
    if (it.weight != null) return it.weight;
    if (HEAVY[id]) return HEAVY[id];
    return KINDW[it.kind] != null ? KINDW[it.kind] : .7;
  };
  window.bagWeight = function () {
    var w = 0;
    for (var id in (G.bag || {})) { var n = G.bag[id]; if (!n) continue; w += itemWeight(id) * n; }
    return Math.round(w * 10) / 10;
  };

  /* ── 가방(배낭) ─────────────────────────────── */
  var BAGS = {
    bagcloth: { name: '천 배낭', cap: 15, price: 60, desc: '무명 천으로 지은 가벼운 배낭. 조금 더 든다.', w: .8 },
    bagleather: { name: '가죽 등짐 가방', cap: 30, price: 180, desc: '두꺼운 가죽 등짐. 어깨에 멜 수 있다.', w: 1.6 },
    bagmerchant: { name: '큰 행상인 배낭', cap: 50, price: 460, desc: '행상인이 쓰는 큰 배낭. 칸이 여럿이다.', w: 2.4 },
    bagdwarf: { name: '드워프 튼튼 배낭', cap: 75, price: 980, desc: '드워프가 짠 쇠테 두른 배낭. 무거운 짐도 견딘다.', w: 3.2 }
  };
  Object.keys(BAGS).forEach(function (id) {
    var b = BAGS[id];
    if (ITEMS[id]) return;
    ITEMS[id] = { id: id, name: b.name, kind: '가방', desc: b.desc + ' · 최대 무게 +' + b.cap, price: b.price, sell: Math.round(b.price * .45), weight: b.w, bagCap: b.cap };
  });
  window.bagTypes = BAGS;

  /* ── 수레 개조 ─────────────────────────────── */
  var CART = [
    { n: '맨손', cap: 0, gold: 0, need: {} },
    { n: '손수레', cap: 60, gold: 30, need: { wood: 4 } },
    { n: '튼튼한 바퀴', cap: 140, gold: 90, need: { wood: 6, ironbar: 3 } },
    { n: '넓은 짐칸', cap: 260, gold: 200, need: { wood: 10, ironbar: 6 } },
    { n: '쌍두 마차', cap: 400, gold: 420, need: { wood: 14, ironbar: 10, leather: 6 } }
  ];
  window.cartLevels = CART;
  window.cartLv = function () { return cl(G.cartLv | 0, 0, 4); };
  window.cartCap = function () { return CART[cartLv()].cap; };

  /* ── 들 수 있는 한도 ───────────────────────── */
  window.bagCapBase = 40;
  window.bagBonus = function () {
    var id = G.bagType, it = BAGS[id];
    return it ? it.cap : 0;
  };
  window.companionCap = function () {
    var n = 0;
    try { n += (G.party || []).length * 8; } catch (e) { }
    try { n += (G.activeBeasts || []).length * 6; } catch (e) { }
    try { n += (G.activeSlaves || []).length * 3; } catch (e) { }
    return n;
  };
  window.bagCapMax = function () {
    return Math.round(bagCapBase + bagBonus() + companionCap() + cartCap());
  };
  window.bagOver = function () { return bagWeight() - bagCapMax(); };
  window.bagSpeedMul = function () {
    var cap = bagCapMax(), w = bagWeight();
    if (w <= cap * .8) return 1;
    var over = (w - cap * .8) / Math.max(1, cap * .2);
    return cl(1 - over * .35, .45, 1);
  };
  window.weightSpeedMul = function () { return bagSpeedMul(); };

  /* ── 담기: 한도를 넘으면 담지 않는다 ─────────── */
  window.bagCanAdd = function (id, n) {
    var it = ITEMS[id];
    if (!it) return false;
    if (it.quest || it.kind === '가방') return true;
    return bagWeight() + itemWeight(id) * (n || 1) <= bagCapMax() + 0.001;
  };
  window.bagAddChecked = function (id, n) {
    if (bagCanAdd(id, n)) { addItem(id, n); return true; }
    toast('가방이 무겁다 · ' + itemName(id) + '을(를) 담지 못했다 (무게 ' + wtText(bagWeight()) + ' / ' + bagCapMax() + ')');
    return false;
  };
  var _addItem = window.addItem;
  window.addItem = function (id, n) {
    n = n || 1;
    var it = ITEMS[id];
    if (!it) return;
    if (!it.quest && it.kind !== '가방' && bagWeight() + itemWeight(id) * n > bagCapMax() + 0.001) {
      toast('가방이 무겁다 · ' + it.name + '을(를) 담지 못했다');
      return;
    }
    return _addItem(id, n);
  };

  /* ── 무거우면 기력이 빨리 준다 ───────────────── */
  var _advance = window.advance;
  if (_advance && !_advance.__wt) {
    window.advance = function (h) {
      var r = _advance.apply(null, arguments);
      try {
        var m = bagSpeedMul();
        if (m < .999) G.fatigue = cl((G.fatigue || 0) + (1 - m) * 6 * (h || 1), 0, 100);
      } catch (e) { }
      return r;
    };
    window.advance.__wt = 1;
  }

  /* ── 가방 화면 ─────────────────────────────── */
  function bagBar() {
    var w = bagWeight(), cap = bagCapMax(), p = cl(w / Math.max(1, cap) * 100, 0, 100);
    var cls = w > cap ? 'over' : (w > cap * .8 ? 'near' : '');
    var bag = BAGS[G.bagType];
    return '<div class="card wtcard ' + cls + '" data-v65wt="bag">' +
      '<div class="row between"><b>무게 ' + wtText(w) + ' / ' + num(cap) + '</b><span class="pill ' + (cls === 'over' ? 'hot' : cls === 'near' ? 'gold' : '') + '">' +
      (cls === 'over' ? '너무 무겁다' : cls === 'near' ? '꽤 무겁다' : '가볍다') + '</span></div>' +
      '<div class="wtbar"><i style="width:' + Math.min(100, p) + '%"></i></div>' +
      '<div class="small mt4">기본 40 · 배낭 +' + bagBonus() + (bag ? ' (' + es(bag.name) + ')' : '') +
      ' · 동료 +' + companionCap() + ' · 수레 +' + cartCap() + '</div>' +
      (cls === 'over' ? '<div class="small hot mt4">가방이 한도를 넘었다. 물건을 버리거나 창고에 맡기세요. 걷는 속도가 느려지고 기력이 빨리 줍니다.</div>' : '') +
      '</div>';
  }
  function bagSlotHtml() {
    var cur = BAGS[G.bagType];
    var rows = Object.keys(BAGS).filter(function (id) { return (G.bag[id] || 0) > 0 || G.bagType === id; }).map(function (id) {
      var b = BAGS[id];
      var on = G.bagType === id;
      return '<div class="item"><span class="ic">▤</span><span class="grow"><span class="nm">' + b.name + ' <span class="small">최대 +' + b.cap + '</span></span><span class="ds">' + b.desc + '</span></span>' +
        (on ? '<span class="pill gold">메고 있다</span>' : '<button class="btn sm" onclick="ACT.bagWear(\'' + id + '\')">멘다</button>') + '</div>';
    }).join('');
    return '<div class="card"><div class="row between"><h3>배낭</h3><span class="pill">' + (cur ? cur.name + ' · +' + cur.cap : '없음') + '</span></div>' +
      (rows || '<div class="small">상점에서 배낭을 사면 더 많이 들 수 있다. 천 배낭 · 가죽 등짐 가방 · 큰 행상인 배낭 · 드워프 튼튼 배낭.</div>') +
      (G.bagType ? '<button class="btn ghost wide sm mt6" onclick="ACT.bagWear(\'\')">배낭을 벗는다</button>' : '') + '</div>';
  }
  function cartHtml() {
    var lv = cartLv(), nx = CART[lv + 1], here = (window.REG && REG[G.place]) || {};
    var canShop = !!(here.forge || (here.shop && here.shop.length));
    var h = '<div class="card"><div class="row between"><h3>수레</h3><span class="pill ' + (lv ? 'gold' : '') + '">' + CART[lv].n + ' · +' + CART[lv].cap + '</span></div>';
    if (nx) {
      var lack = Object.keys(nx.need).filter(function (k) { return !hasItem(k, nx.need[k]); });
      var afford = G.gold >= nx.gold;
      h += '<div class="small mt4">다음 개조 · <b>' + nx.n + '</b> (+' + nx.cap + ') · ' + nx.gold + '금화' +
        Object.keys(nx.need).map(function (k) { return ' · ' + itemName(k) + ' ' + nx.need[k] + '(가진 ' + itemCount(k) + ')'; }).join('') + '</div>';
      h += '<button class="btn ' + (canShop && afford && !lack.length ? 'gold' : 'ghost') + ' wide sm mt6" onclick="ACT.cartUp()">' +
        (!canShop ? '대장간·목공·상점이 있는 마을에서 개조한다' : (!afford ? '금화가 모자란다' : lack.length ? '재료가 모자란다' : nx.n + '으로 개조한다')) + '</button>';
    } else {
      h += '<div class="small mt4">쌍두 마차까지 갖췄다. 실을 수 있는 무게 +' + CART[4].cap + '.</div>';
    }
    h += '<div class="small mt4">수레는 마을 밖을 걸을 때 함께 따라온다. 무거운 짐은 수레에 실어 두면 몸이 가볍다.</div></div>';
    return h;
  }

  ACT.bagWear = function (id) {
    if (id && !hasItem(id, 1)) { toast('그 배낭이 없다'); return; }
    G.bagType = id || '';
    var b = BAGS[id];
    toast(b ? b.name + '을(를) 멨다 · 최대 무게 +' + b.cap : '배낭을 벗었다');
    render();
  };
  ACT.cartUp = function () {
    var lv = cartLv(), nx = CART[lv + 1];
    if (!nx) { toast('이미 쌍두 마차다'); return; }
    var here = (window.REG && REG[G.place]) || {};
    if (!(here.forge || (here.shop && here.shop.length))) { toast('대장간·목공·상점이 있는 마을에서 개조할 수 있다'); return; }
    if (G.gold < nx.gold) { toast('금화가 모자란다 · ' + nx.gold + '금화'); return; }
    var lack = Object.keys(nx.need).filter(function (k) { return !hasItem(k, nx.need[k]); });
    if (lack.length) { toast('재료가 모자란다 · ' + lack.map(itemName).join(' · ')); return; }
    gold(-nx.gold);
    Object.keys(nx.need).forEach(function (k) { takeItem(k, nx.need[k]); });
    G.cartLv = lv + 1;
    G.flags.cart = 1;
    toast('수레를 개조했다 · ' + nx.n + ' (+' + nx.cap + ')');
    autoSave(); render();
  };

  ACT.bagDrop = function (id) {
    var n = itemCount(id);
    if (!n) return;
    takeItem(id, 1);
    toast(itemName(id) + '을(를) 버렸다');
    render();
  };
  ACT.bagDropAll = function (id) {
    var n = itemCount(id);
    if (!n) return;
    takeItem(id, n);
    toast(itemName(id) + ' ×' + n + '을(를) 버렸다');
    render();
  };

  var oldBag = VIEWS.bag;
  VIEWS.bag = function (sc) {
    if (!oldBag) return;
    oldBag(sc);
    try {
      var pad = sc.querySelector('.pad') || sc;
      /* 가방 맨 위에 무게를 또렷이 */
      var head = pad.querySelector('.sechead');
      var box = document.createElement('div');
      box.innerHTML = bagBar();
      if (head && head.nextSibling) pad.insertBefore(box, head.nextSibling);
      else pad.insertBefore(box, pad.firstChild);
      /* 아래에 배낭·수레 */
      var add = document.createElement('div');
      add.innerHTML = bagSlotHtml() + cartHtml();
      var btn = pad.querySelector('button.btn.ghost.wide.mt10');
      if (btn) pad.insertBefore(add, btn); else pad.appendChild(add);
      /* 물건마다 무게·버리기를 붙인다 */
      var items = pad.querySelectorAll('.item');
      for (var i = 0; i < items.length; i++) {
        var el = items[i];
        var nm = el.querySelector('.nm');
        if (!nm || el.querySelector('.wtnum')) continue;
        var btn2 = el.querySelector('button');
        var id = btn2 ? (btn2.getAttribute('onclick') || '').split("'")[1] : null;
        if (!id) {
          var m = /A\('(?:eat|equip|useTool)','([^']+)'\)/.exec(el.innerHTML);
          id = m ? m[1] : null;
        }
        if (!id) continue;
        var w = itemWeight(id);
        var tag = document.createElement('span');
        tag.className = 'wtnum small';
        tag.textContent = ' · 무게 ' + wtText(w);
        nm.appendChild(tag);
        var drop = document.createElement('button');
        drop.className = 'btn sm ghost';
        drop.textContent = '버리기';
        drop.onclick = function (idd) { return function () { ACT.bagDrop(idd); }; }(id);
        el.appendChild(drop);
      }
    } catch (e) { if (window.console) console.warn('bag weight ui', e); }
  };

  /* ── 상점에 배낭 들이기 ─────────────────────── */
  function ensureBagStock() {
    var r = (window.REG && REG[G.place]) || null;
    if (!r || !r.shop || !r.shop.length) return;
    ['bagcloth', 'bagleather'].forEach(function (b) { if (r.shop.indexOf(b) < 0) r.shop.push(b); });
    if ((r.lv || 1) >= 6 && r.shop.indexOf('bagmerchant') < 0) r.shop.push('bagmerchant');
    if ((r.lv || 1) >= 10 && r.shop.indexOf('bagdwarf') < 0) r.shop.push('bagdwarf');
  }
  var oldShopView = VIEWS.shop;
  if (oldShopView) VIEWS.shop = function (sc) { try { ensureBagStock(); } catch (e) { } return oldShopView(sc); };
  try {
    Object.keys(window.REG || {}).forEach(function (id) {
      var r = REG[id];
      if (!r || !r.shop || !r.shop.length) return;
      ['bagcloth', 'bagleather'].forEach(function (b) { if (r.shop.indexOf(b) < 0) r.shop.push(b); });
      if ((r.lv || 1) >= 6) { if (r.shop.indexOf('bagmerchant') < 0) r.shop.push('bagmerchant'); }
      if ((r.lv || 1) >= 10) { if (r.shop.indexOf('bagdwarf') < 0) r.shop.push('bagdwarf'); }
    });
  } catch (e) { }
  /* 살 때도 무게를 본다 (돈부터 내지 않는다) */
  var oldBuy = ACT.buy;
  if (oldBuy) ACT.buy = function (id) {
    var it = ITEMS[id];
    if (it && !it.quest && it.kind !== '가방' && !bagCanAdd(id, 1)) {
      toast('가방이 무겁다 · ' + it.name + '을(를) 담을 곳이 없다');
      return;
    }
    return oldBuy.apply(this, arguments);
  };

  window.WEIGHT_READY = 1;
})();
