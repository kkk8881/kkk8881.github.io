/* ── v45: 한 줄기 순환 · 처음 삼십 분 · 지역 경계 · 명품 갑옷 ──────
   이 판은 새 기능을 더하지 않는다. 이미 있는 것들이 서로 이어지게 잇고,
   처음 앉은 사람 앞에 놓이는 것을 줄이고, 갑옷에 붙은 결이 몸에서
   값으로 바뀌게 한다. 저장 판본은 v45save.js, 직업 시뮬레이션은 v45balance.js. */
(function () {
  'use strict';
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function D() { return window.V45D || {}; }
  var V45 = window.V45 = window.V45 || {};
  V45.quiet = 0;

  /* ══ 1. 가방의 재료를 세 갈래로 센다 ═══════════════════════ */
  V45.bagMats = function () {
    var out = { forge: 0, cook: 0, trade: 0, n: 0, total: 0, list: [] };
    try {
      var T = D().TO || {};
      for (var id in (G.bag || {})) {
        var c = G.bag[id] || 0; if (c <= 0) continue;
        var it = window.ITEMS ? ITEMS[id] : null;
        if (!it) continue;
        var to = T.forge.indexOf(id) >= 0 ? 'forge' : T.cook.indexOf(id) >= 0 ? 'cook' : T.trade.indexOf(id) >= 0 ? 'trade' : '';
        if (!to) continue;
        out[to] += c; out.n++; out.total += c;
        out.list.push({ id: id, n: c, to: to, name: it.name });
      }
      out.list.sort(function (a, b) { return b.n - a.n; });
    } catch (e) { }
    return out;
  };

  function goodsText(list, max) {
    return list.slice(0, max || 3).map(function (x) {
      return es(x.name) + ' ' + x.n;
    }).join(' · ');
  }

  /* ══ 2. 순환의 지금 자리 ═════════════════════════════════════ */
  V45.loop = function () {
    var mats = V45.bagMats();
    var s = { loot: false, craft: false, estate: false, body: false, war: false };
    var wins = (G && G.stats && G.stats.wins) || 0;
    s.loot = wins > 0 || mats.n >= 4;
    var xp = 0;
    try { for (var k in (G.v41 && G.v41.xp) || {}) xp += (G.v41.xp[k] || 0); } catch (e) { }
    s.craft = xp > 0 || ((G.stats && (G.stats.crafted + G.stats.cooked)) > 0);
    s.estate = !!(G.city && G.city.founded) || !!(G.flags && (G.flags.taesu || G.flags.fief));
    var eq = 0;
    try { ['weapon', 'armor', 'charm'].forEach(function (kk) { if (G.equip[kk] && G.equip[kk] !== 'w0' && G.equip[kk] !== 'a0' && G.equip[kk] !== '') eq++; }); } catch (e) { }
    s.body = eq > 0 || ((G.party || []).length > 0) || ((G.city && G.city.troops && (G.city.troops.foot + G.city.troops.bow + G.city.troops.horse + G.city.troops.mage)) > 0);
    s.war = ((G.stats && G.stats.conquests) || 0) > 0 || (G.level || 1) >= 8;
    var order = ['loot', 'craft', 'estate', 'body', 'war'], i = 0;
    for (var n = 0; n < order.length; n++) { if (!s[order[n]]) { i = n; break; } i = n + 1; }
    var done = order.map(function (k) { return !!s[k]; });
    if (i > 4) i = 4;

    /* 다음 한 걸음 — 지금 손에 있는 것으로 할 수 있는 일 하나만 말한다 */
    var next = { t: '', btn: '', fn: '' };
    var gold = (G && G.gold) || 0;
    var rk = V45.riskOf();
    if (rk && rk.k >= 2) {
      /* 서 있는 땅이 나보다 너무 높다 — 순환을 권하기 전에 몸부터 */
      next.t = '여기 짐승은 ' + rk.lv + '단계 · 나는 ' + rk.mine + '단계 → 마을로 돌아가 몸을 키운다';
      next.btn = '마을로'; next.fn = "A('travel','village')";
    } else if (mats.total >= 4) {
      var heap = mats.forge >= mats.cook && mats.forge >= mats.trade ? 'forge' : mats.cook >= mats.trade ? 'cook' : 'trade';
      var got = goodsText(mats.list, 3);
      if (heap === 'forge') { next.t = got + ' → 대장간에서 벼리면 장비가 된다'; next.btn = '대장간으로'; next.fn = "A('v41Open','smith')"; }
      else if (heap === 'cook') { next.t = got + ' → 불 앞에 서면 전투 사기가 오른다'; next.btn = '요리사로'; next.fn = "A('v41Open','cook')"; }
      else { next.t = got + ' → 상인을 거치면 금화가 되어 영지로 간다'; next.btn = '상인으로'; next.fn = "A('v41Open','merchant')"; }
    } else if (!s.loot) {
      next.t = '들판에서 한 판 → 전리품과 금화가 다음 마디의 밑천이 된다';
      next.btn = '길을 떠난다'; next.fn = "go('map')";
    } else if (!s.estate && gold >= 200) {
      next.t = '금화 ' + gold + ' → 영지를 세우면 곡식과 쇠와 병력이 저절로 는다';
      next.btn = '영지로'; next.fn = "go('city')";
    } else if (!(G.party || []).length && (G.stats.wins || 0) >= 1) {
      next.t = '혼자보다 둘 → 불가에서 손을 청하면 다음 싸움이 가벼워진다';
      next.btn = '불가로'; next.fn = "go('tent')";
    } else if (!s.war && (G.level || 1) >= 6) {
      next.t = '성이 열린다 → 병력을 모아 성문을 두드린다';
      next.btn = '성을 본다'; next.fn = "go('city')";
    } else {
      next.t = '한 단계 더 센 적 → 전리품이 다시 첫 마디로 돌아온다';
      next.btn = '더 센 적에게'; next.fn = "go('hunt')";
    }
    return { i: i, done: done, s: s, mats: mats, next: next, all: i >= 4 };
  };

  /* ══ 3. 순환의 띠 — 화면 위에 얇게 얹는다 ═══════════════════ */
  V45.ribbon = function (opt) {
    opt = opt || {};
    var L = V45.loop(), D0 = D().LOOP || [];
    var chain = D0.map(function (x, i) {
      var cls = i < L.i ? 'done' : i === L.i ? 'now' : 'later';
      return '<i class="' + cls + '">' + es(x.n) + '</i>' + (i < D0.length - 1 ? '<s>›</s>' : '');
    }).join('');
    var head = opt.head == null ? '' : opt.head;
    var h = '<div class="v45loop' + (opt.slim ? ' slim' : '') + '">' +
      '<div class="v45chain" title="' + es(D0.map(function (x) { return x.n; }).join(' → ')) + '">' +
      (head ? '<b class="v45h">' + es(head) + '</b>' : '') + chain + '</div>' +
      '<div class="v45next"><s>다음 한 걸음</s><span>' + es(L.next.t) + '</span></div>' +
      (L.next.btn ? '<div class="v45act"><button class="btn sm gold" onclick="' + L.next.fn + '">' + es(L.next.btn) + '</button></div>' : '') +
      '</div>';
    return h;
  };

  /* ══ 4. 여섯 생활의 길이 어디로 이어지는가 (생활의 길 화면) ══ */
  V45.bridge = function () {
    var B = D().BRIDGE || [];
    return '<div class="v45bridge"><div class="v45bh">여기서 만든 것이 어디로 가는가</div>' +
      B.map(function (x) {
        return '<div class="v45brow"><b>' + es(x.n) + '</b><i>' + es(x.out) + '</i><s>' + es(x.to) + '</s></div>';
      }).join('') + '</div>';
  };

  /* ══ 5. 싸움 뒤 — 이 전리품이 어디로 가는가 ═════════════════ */
  V45.lootBridge = function (reward) {
    var mats = V45.bagMats();
    var got = (reward && reward.items) || [];
    var agg = {}, order = [];
    got.forEach(function (x) { if (!(x[0] in agg)) { agg[x[0]] = 0; order.push(x[0]); } agg[x[0]] += (x[1] || 1); });
    var names = order.slice(0, 3).map(function (id) { return (window.itemName ? itemName(id) : id) + ' ' + agg[id]; }).join(' · ');
    var h = '<div class="v45lootb"><div class="v45lbh">이 전리품이 어디로 가는가</div>';
    h += '<div class="v45lbrow">' + (names ? '방금 얻은 것 · ' + es(names) : '이번엔 짐이 적다') + (mats.n ? ' · 가방의 재료 ' + mats.n + '가지' : '') + '</div>';
    h += '<div class="v45lbrow b">쇠와 가죽은 대장간에서 <b>장비</b>가 되고, 고기와 약초는 불 앞에서 <b>사기</b>가 되고, 보석과 금은 상인을 거쳐 <b>영지</b>가 된다.</div>';
    h += '<div class="grid2 mt6"><button class="btn sm" onclick="closeModal();A(\'v41Open\',\'smith\')">대장간으로</button>' +
      '<button class="btn sm" onclick="closeModal();go(\'city\')">영지로</button></div></div>';
    return h;
  };

  /* ══ 6. 지역 경계 — 이 너머에 무엇이 서 있는가 ═════════════ */
  function maxFoeLv(place) {
    var r = window.REG ? REG[place] : null; if (!r) return 0;
    var plv = (G && G.level) || 1, regLv = r.lv || 1, best = 0;
    (r.mobs || []).forEach(function (m) {
      var b = window.MON ? MON[m] : null; if (!b) return;
      /* battle.js의 foeLevelFor와 같은 방식으로 당겨 온다 */
      var cap = Math.max(regLv, plv + 2);
      cap = Math.min(cap, plv + 5);
      if (regLv <= 5) cap = Math.min(cap, Math.max(4, plv + 1));
      var lv = Math.max(1, Math.min(b.lv || 1, cap));
      if (lv > best) best = lv;
    });
    return best;
  }
  V45.riskOf = function (place) {
    place = place || (G && G.place);
    var r = window.REG ? REG[place] : null; if (!r) return null;
    var lv = maxFoeLv(place), mine = (G && G.level) || 1, gap = lv - mine;
    var band = gap <= 0 ? 'safe' : gap === 1 ? 'watch' : gap === 2 ? 'danger' : 'dead';
    var names = (r.mobs || []).map(function (m) { return window.MON && MON[m] ? MON[m].name : null; }).filter(Boolean).slice(0, 3);
    return { place: place, name: r.name, lv: lv, mine: mine, gap: gap, band: band, k: ((D().RISK || {})[band] || {}).k || 0, mobs: names };
  };
  V45.riskChip = function () {
    var k = V45.riskOf(); if (!k) return '';
    var R = (D().RISK || {})[k.band] || {};
    if (k.band === 'safe') return '';
    return '<div class="v45risk ' + k.band + '"><b>' + es(R.n) + '</b><span>' +
      (k.band === 'watch' ? '여기 짐승은 ' + k.lv + '단계 · 나는 ' + k.mine + '단계' :
        k.band === 'danger' ? '여기 짐승은 ' + k.lv + '단계 · 나는 ' + k.mine + '단계 · 한 대에 크게 다친다' :
          '여기 짐승은 ' + k.lv + '단계 · 나는 ' + k.mine + '단계 · 한 대에 쓰러진다') +
      (k.mobs.length ? ' · ' + es(k.mobs.join('·')) : '') + '</span></div>';
  };
  V45.riskWarn = function (place) {
    var k = V45.riskOf(place);
    if (!k || k.band === 'safe' || k.band === 'watch') return false;
    if (!G.v45) G.v45 = {};
    if (!G.v45.risk) G.v45.risk = {};
    var key = place, seen = G.v45.risk[key];
    if (seen && (G.day - seen) < 3) return false;
    G.v45.risk[key] = G.day || 1;
    var R = (D().RISK || {})[k.band] || {};
    modal('<div class="v45warn ' + k.band + '"><div class="sechead"><span>' + es(R.n) + '</span></div>' +
      '<h3 style="font-size:20px;color:var(--gold3)">' + es(k.name) + '</h3>' +
      '<p class="lead">여기 서 있는 것은 ' + k.lv + '단계다. 나는 ' + k.mine + '단계다.' +
      (k.mobs.length ? ' ' + es(k.mobs.join('·')) + '가 지킨다.' : '') + '</p>' +
      '<div class="small">그래도 나가면 전리품도 그만큼 크다. 한 대에 크게 다칠 수 있으니 약과 붕대를 챙겨라.</div>' +
      '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal()">알겠다</button>' +
      '<button class="btn ghost" onclick="closeModal();A(\'travel\',\'village\')">마을로 돌아간다</button></div></div>');
    return true;
  };

  /* ══ 7. 명품 갑옷 — 갑옷에 붙은 결이 몸에서 값이 된다 ═══════ */
  V45.armorSpec = function () {
    try {
      var id = G.equip && G.equip.armor; if (!id) return null;
      var sp = (G.v44forge && G.v44forge.spec && G.v44forge.spec[id]) || '';
      if (!sp) return null;
      var t = (D().ARMOR || {})[sp]; if (!t) return null;
      return { id: id, spec: sp, n: t.n, d: t.d, def: t.def || 0, agi: t.agi || 0, hitK: t.hitK || 1 };
    } catch (e) { return null; }
  };
  V45.armorFacts = function () {
    var a = V45.armorSpec();
    var out = { on: !!a, id: a ? a.id : '', spec: a ? a.spec : '', def: 0, agi: 0, hitK: 1 };
    try { out.def = Math.round(pDef()); out.agi = Math.round(eff().agi); } catch (e) { }
    if (a) { out.hitK = a.hitK; out.n = a.n; out.d = a.d; }
    return out;
  };
  /* 갑옷 특성은 v45가 맡는다 — 무기·장신구 특성은 v44가 그대로 맡는다 */
  try {
    if (window.V44 && V44.hasSpec && !V44.hasSpec.__v45) {
      var _hs = V44.hasSpec;
      V44.hasSpec = function (s) {
        try {
          var ids = [G.equip && G.equip.weapon, G.equip && G.equip.charm].filter(Boolean);
          for (var i = 0; i < ids.length; i++) {
            if (((G.v44forge && G.v44forge.spec) || {})[ids[i]] === s) return true;
          }
          return false;
        } catch (e) { return _hs.apply(this, arguments); }
      };
      V44.hasSpec.__v45 = 1;
    }
  } catch (e) { }
  try {
    if (window.eff && !eff.__v45) {
      var _eff = window.eff;
      window.eff = function () {
        var o = _eff.apply(this, arguments);
        try {
          var a = V45.armorSpec();
          if (a && o) { if (a.def) o.def = (o.def || 0) + a.def; if (a.agi) o.agi = (o.agi || 0) + a.agi; }
        } catch (e) { }
        return o;
      };
      window.eff.__v45 = 1;
    }
  } catch (e) { }
  try {
    if (window.TAC && TAC.foeHit && !TAC.foeHit.__v45) {
      var _fh45 = TAC.foeHit;
      TAC.foeHit = function (f, mv, dmg, target) {
        var d = _fh45.apply(this, arguments);
        try {
          var a = V45.armorSpec();
          if (a && a.hitK !== 1 && target && target.kind === 'player') d = Math.max(1, Math.round(d * a.hitK));
        } catch (e) { }
        return d;
      };
      TAC.foeHit.__v45 = 1;
    }
  } catch (e) { }

  /* ══ 8. 처음 삼십 분 — 무엇을 먼저 보여 줄까 ════════════════ */
  V45.band = function () {
    var E = D().EARLY || {}, sec = (G && G.playSec) || 0, lv = (G && G.level) || 1;
    var wins = (G && G.stats && G.stats.wins) || 0, bt = (G && G.stats && G.stats.battles) || 0;
    if (sec < ((E.first || {}).sec || 600) && bt < ((E.first || {}).battles || 2)) return 1;
    if (lv < ((E.guide || {}).lv || 4) && wins < ((E.guide || {}).wins || 5)) return 2;
    return 3;
  };
  /* 처음에는 길에서 붙잡는 사건이 화면을 덮지 않는다 */
  V45.guardMeet = function () {
    try {
      if (!G) return;
      if (!G.lvn) G.lvn = { npc: {}, cars: null, met: {}, escort: null };
      var b = V45.band();
      if (b === 1) G.lvn.noMeet = 1;
      else if (G.lvn.noMeet === 1) G.lvn.noMeet = 0;
    } catch (e) { }
  };

  function opened(key) { try { return !!(UI.v45open && UI.v45open[key]); } catch (e) { return false; } }
  function expander(label, key, cls) {
    var b = document.createElement('button');
    b.className = 'btn ghost wide mt6 v45more ' + (cls || '');
    b.textContent = label;
    b.onclick = function () { UI.v45open = UI.v45open || {}; UI.v45open[key] = 1; render(); };
    return b;
  }
  function hideFrom(sc, from) {
    var host = from.parentNode || sc;
    var kids = Array.prototype.slice.call(host.children), cut = false;
    kids.forEach(function (el) {
      if (el === from) cut = true;
      if (cut) { el.style.display = 'none'; el.setAttribute('data-v45cut', '1'); }
    });
  }

  /* 마을: 사람 목록과 늦게 열리는 일을 접어 둔다 */
  function shapeVillage(sc) {
    var E = D().EARLY || {}, band = V45.band();
    var keep = band === 1 ? (E.peopleShown || 3) : (E.peopleShown2 || 6);
    if (!opened('people')) {
      var items = Array.prototype.filter.call(sc.querySelectorAll('button.item'), function (el) { return !el.closest('#nav'); });
      if (items.length > keep) {
        var head = items[0].previousElementSibling;
        items.slice(keep).forEach(function (el) { el.style.display = 'none'; el.setAttribute('data-v45cut', '1'); });
        var b = expander('여기 있는 사람 ' + items.length + '명 모두 보기', 'people');
        items[keep - 1].parentNode.insertBefore(b, items[keep - 1].nextSibling);
      }
    }
    if (!opened('late')) {
      var late = (E.lateBtns || []);
      var hid = 0;
      Array.prototype.forEach.call(sc.querySelectorAll('button'), function (el) {
        var t = (el.textContent || '').trim();
        if (late.indexOf(t) >= 0) { el.style.display = 'none'; el.setAttribute('data-v45cut', '1'); hid++; }
      });
      if (hid) {
        var grids = sc.querySelectorAll('.grid2, .grid3');
        var last = grids.length ? grids[grids.length - 1] : null;
        var box = document.createElement('div');
        box.className = 'v45morebox';
        var b2 = expander('마을에서 할 수 있는 일 더 보기 · ' + hid + '가지', 'late');
        box.appendChild(b2);
        if (last && last.parentNode) last.parentNode.insertBefore(box, last.nextSibling);
        else sc.appendChild(box);
      }
    }
    if (band === 1) {
      var v35 = sc.querySelector('.v35vil');
      if (v35) { v35.style.display = 'none'; v35.setAttribute('data-v45cut', '1'); }
      Array.prototype.forEach.call(sc.querySelectorAll('button'), function (el) {
        var t = (el.textContent || '').trim();
        if (t === '이 땅을 맡는다' || t === '영지 다스리기') { el.style.display = 'none'; el.setAttribute('data-v45cut', '1'); }
      });
    }
  }

  /* 상태: 처음에는 내 몸의 숫자만 남긴다 */
  function shapeStatus(sc) {
    if (opened('status')) return;
    /* 카드가 가장 많은 마디가 '내 몸'이다. 거기서 숫자와 장비만 남긴다. */
    var pads = Array.prototype.slice.call(sc.querySelectorAll('.pad'));
    var main = null, most = -1;
    pads.forEach(function (p) {
      var n = p.querySelectorAll('.card').length;
      if (n > most) { most = n; main = p; }
    });
    if (!main) return;
    var cards = Array.prototype.slice.call(main.querySelectorAll('.card'));
    if (cards.length <= 2) return;
    var keep = [cards[0]];
    cards.forEach(function (c) {
      var h = c.querySelector('h3');
      if (h && (h.textContent || '').trim() === '장비') keep.push(c);
    });
    if (keep.length < 2) keep.push(cards[1]);
    var hid = 0;
    cards.forEach(function (c) {
      if (keep.indexOf(c) < 0) { c.style.display = 'none'; c.setAttribute('data-v45cut', '1'); hid++; }
    });
    /* 남긴 카드 뒤에 붙은 줄(인연·동료·숙련)은 접는다 */
    var last = keep[keep.length - 1], sib = last.nextElementSibling;
    while (sib) {
      sib.style.display = 'none'; sib.setAttribute('data-v45cut', '1'); hid++;
      sib = sib.nextElementSibling;
    }
    /* 그 뒤에 이어 붙은 다른 마디(진화·전직)도 접는다 */
    var after = false, top = main;
    while (top && top.parentNode !== sc) top = top.parentNode;
    if (top) {
      var el = top.nextElementSibling;
      while (el) {
        if (el.id !== 'nav' && !el.classList.contains('keyhelp')) { el.style.display = 'none'; el.setAttribute('data-v45cut', '1'); hid++; }
        el = el.nextElementSibling;
      }
    }
    if (!hid) return;
    sc.appendChild(expander('부상·숙련·진화까지 모두 보기 · ' + hid + '가지', 'status'));
  }

  V45.shape = function (sc) {
    if (!sc || !G || !G.name) return;
    var band = V45.band();
    if (band === 3) return;
    try {
      if (UI.view === 'village') shapeVillage(sc);
      else if (UI.view === 'status') shapeStatus(sc);
    } catch (e) { }
  };

  /* ══ 9. 화면이 다 선 뒤 한 번 손본다 ════════════════════════ */
  var RIBBON_VIEWS = ['village', 'region', 'livingpath', 'quest', 'city', 'tent', 'realmrule', 'estate'];
  V45.after = function () {
    var sc = document.getElementById('screen');
    if (!sc || !G || !G.name) return;
    var v = (window.UI && UI.view) || '';
    V45.guardMeet();
    /* 띠가 서 있는 화면에서는 머리글의 「지금 할 일」 줄을 접는다 —
       같은 안내가 두 줄로 겹치면 처음 앉은 사람이 더 헷갈린다 */
    try {
      var hot = document.querySelector('#hud .hudtags .tag.hot');
      if (hot && RIBBON_VIEWS.indexOf(v) >= 0 && V45.band() <= 2) hot.style.display = 'none';
    } catch (e) { }
    /* 순환의 띠 */
    if (RIBBON_VIEWS.indexOf(v) >= 0 && !sc.querySelector('.v45loop')) {
      var d = document.createElement('div');
      d.className = 'v45loopwrap';
      d.innerHTML = V45.ribbon();
      sc.insertBefore(d, sc.firstChild);
    }
    /* 생활의 길: 만든 것이 어디로 가는가 */
    if (v === 'livingpath' && !sc.querySelector('.v45bridge')) {
      var jobs = sc.querySelector('.v41jobs');
      if (jobs && jobs.parentNode) {
        var b = document.createElement('div');
        b.innerHTML = V45.bridge();
        jobs.parentNode.insertBefore(b.firstChild, jobs);
      }
    }
    /* 지역 화면: 이 땅의 위험 — 화면 맨 위, 순환의 띠 바로 아래에 둔다
       (본문 .pad는 그림 아래 멀리 있어 눈에 닿지 않는다) */
    if ((v === 'region' || v === 'hunt') && !sc.querySelector('.v45risk')) {
      var chip = V45.riskChip();
      if (chip) {
        var w = document.createElement('div');
        w.innerHTML = chip;
        var head = sc.querySelector('.v45loopwrap');
        if (head && head.parentNode === sc) sc.insertBefore(w.firstChild, head.nextSibling);
        else sc.insertBefore(w.firstChild, sc.firstChild);
      }
    }
    /* 싸움 결과: 전리품이 어디로 가는가 */
    var win = sc.querySelector('.bressheet.win') || document.querySelector('.bressheet.win');
    if (win && !win.querySelector('.v45lootb')) {
      var B = window.UI && UI.battle;
      var box = document.createElement('div');
      box.innerHTML = V45.lootBridge(B && B.reward);
      var acts = win.querySelector('.bacts');
      if (acts) acts.parentNode.insertBefore(box.firstChild, acts);
      else win.appendChild(box.firstChild);
    }
    /* 처음 삼십 분의 정리 */
    V45.shape(sc);
  };

  /* ══ 10. 지역을 옮길 때 위험한 경계를 알린다 ═══════════════ */
  function hookTravel() {
    if (!window.ACT || !ACT.travel || ACT.travel.__v45) return;
    var _t = ACT.travel;
    ACT.travel = function (id) {
      var r = _t.apply(this, arguments);
      try { if (G && G.place === id) V45.riskWarn(id); } catch (e) { }
      return r;
    };
    ACT.travel.__v45 = 1;
  }

  /* ══ 11. 검사에 답한다 ═══════════════════════════════════ */
  V45.facts = function () {
    var L = null;
    try { L = V45.loop(); } catch (e) { }
    var sc = document.getElementById('screen');
    var out = {
      on: !!(window.V45D && V45D.LOOP && V45D.BRIDGE),
      band: V45.band(),
      loop: L ? { i: L.i, done: L.done, next: L.next.t, btn: L.next.btn } : null,
      ribbon: sc ? sc.querySelectorAll('.v45loop').length : 0,
      bridge: sc ? sc.querySelectorAll('.v45bridge').length : 0,
      risk: V45.riskOf(),
      armor: V45.armorFacts(),
      cut: sc ? sc.querySelectorAll('[data-v45cut]').length : 0,
      noMeet: !!(G && G.lvn && G.lvn.noMeet)
    };
    return out;
  };
  V45.tick = function () {
    if (V45.quiet) return;
    try { V45.guardMeet(); } catch (e) { }
  };

  /* ══ 12. 붙이기 ═══════════════════════════════════════════ */
  try {
    var _render = window.render;
    window.render = function () {
      var r = _render.apply(this, arguments);
      try { V45.after(); } catch (e) { }
      return r;
    };
  } catch (e) { }
  try { hookTravel(); } catch (e) { }
  try { setInterval(function () { try { V45.tick(); } catch (e) { } }, 1500); } catch (e) { }
  window.V45 = V45;
})();
