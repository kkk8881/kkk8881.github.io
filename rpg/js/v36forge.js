/* ── v36: 장비 벼림(+1~+5) ───────────────────────────────────────
   《워테일즈》·《배틀 브라더스》처럼 대장간에서 철광석과 금화를 들여
   무기·방어구를 벼린다. 벼릴수록 공격력·방어력이 실제로 오르고,
   이름도 '벼려진 무쇠 검 +2'처럼 바뀐다. (실패 없이 값만 오른다) */
(function () {
  'use strict';
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  var V36 = window.V36 = window.V36 || {};
  function S() {
    if (!window.G) return null;
    if (!G.v36) G.v36 = {};
    if (!G.v36.forge) G.v36.forge = {};
    return G.v36;
  }
  function lvOf(id) { var s = S(); return (s && s.forge[id]) || 0; }
  function isWeapon(it) { return it && it.kind === '무기'; }
  function isArmor(it) { return it && it.kind === '방어구'; }
  function baseName(it) {
    if (!it) return '';
    if (!it.__v36base) it.__v36base = it.name;
    return it.__v36base;
  }
  function applyName(id) {
    var it = window.ITEMS && ITEMS[id]; if (!it) return;
    var lv = lvOf(id), b = baseName(it);
    it.name = lv > 0 ? ('벼려진 ' + b + ' +' + lv) : b;
  }
  function costOf(id) {
    var lv = lvOf(id);
    return { ore: 2 + lv * 2, gold: 60 + lv * 80 };
  }
  function bonusOf(id) {
    var it = window.ITEMS && ITEMS[id]; if (!it) return { atk: 0, def: 0 };
    var lv = lvOf(id); if (!lv) return { atk: 0, def: 0 };
    if (isWeapon(it)) return { atk: lv * 2, def: 0 };
    if (isArmor(it)) return { atk: 0, def: lv * 2 };
    return { atk: lv, def: lv };
  }
  function hasForge() { try { return !!(REG[G.place] && REG[G.place].forge); } catch (e) { return false; } }
  function owned(id) {
    try {
      if ((G.bag[id] || 0) > 0) return true;
      return Object.keys(G.equip || {}).some(function (k) { return G.equip[k] === id; });
    } catch (e) { return false; }
  }
  V36.lv = lvOf;
  V36.temperCost = costOf;
  V36.temperBonus = bonusOf;
  V36.temperName = function (id) { var it = window.ITEMS && ITEMS[id]; return it ? it.name : id; };
  V36.hasForge = hasForge;

  ACT.v36Temper = function (id) {
    var it = window.ITEMS && ITEMS[id]; if (!it || !(isWeapon(it) || isArmor(it))) { toast('벼릴 수 있는 장비가 아니다'); return false; }
    if (!hasForge()) { toast('여기엔 대장간이 없다 · 대장간이 있는 마을로 가라'); return false; }
    if (!owned(id)) { toast('그 장비가 없다'); return false; }
    var lv = lvOf(id);
    if (lv >= 5) { toast('더 벼릴 수 없다 · +5가 끝이다'); return false; }
    var c = costOf(id);
    if ((G.bag.ore || 0) < c.ore) { toast('철광석 ' + c.ore + '개가 필요하다 · 가진 철광석 ' + (G.bag.ore || 0)); return false; }
    if ((G.gold || 0) < c.gold) { toast('금화 ' + c.gold + '이 필요하다'); return false; }
    takeItem('ore', c.ore); gold(-c.gold);
    var s = S(); s.forge[id] = lv + 1;
    applyName(id);
    try { advance(1); } catch (e) { }
    try { if (window.sfx) sfx('anvil', { gain: .55 }); } catch (e) { }
    var b = bonusOf(id);
    toast(es(ITEMS[id].name) + ' · ' + (isWeapon(it) ? '공격 +' + b.atk : '방어 +' + b.def) + ' · 철광석 ' + c.ore + ' · ' + c.gold + '금화');
    try { if (window.deed) deed('good', 1); } catch (e) { }
    try { render(); } catch (e) { }
    return true;
  };

  /* 벼린 값이 실제 힘에 붙는다 */
  if (window.eff && !window.eff.__v36) {
    var _eff = window.eff;
    window.eff = function () {
      var o = _eff.apply(null, arguments);
      try {
        var w = G.equip && G.equip.weapon, a = G.equip && G.equip.armor;
        if (w) { var bw = bonusOf(w); o.atk += bw.atk; }
        if (a) { var ba = bonusOf(a); o.def += ba.def; }
      } catch (e) { }
      return o;
    };
    window.eff.__v36 = 1;
  }

  V36.forgeHtml = function () {
    var s = S(); if (!s) return '';
    var forge = hasForge();
    var list = Object.keys(window.ITEMS || {}).filter(function (id) {
      var it = ITEMS[id];
      return it && (isWeapon(it) || isArmor(it)) && owned(id);
    }).map(function (id) { return { id: id }; });
    list.sort(function (a, b) {
      var A = ITEMS[a.id] || {}, B2 = ITEMS[b.id] || {};
      return (A.kind === B2.kind ? 0 : A.kind === '무기' ? -1 : 1) || ((B2.price || 0) - (A.price || 0));
    });
    var h = '<div class="card v36forge"><h3>장비 벼림</h3>' +
      '<div class="small mb6">철광석과 금화를 들여 +1~+5까지 벼린다. 벼린 만큼 공격력·방어력이 실제로 오르고 이름도 바뀐다.</div>' +
      '<div class="small">가진 철광석 ' + (G.bag.ore || 0) + ' · 금화 ' + (G.gold || 0) + (forge ? '' : ' · 대장간이 있는 마을에서 벼릴 수 있다') + '</div>';
    if (!list.length) h += '<div class="small mt6">벼릴 장비가 없다 · 상점에서 사거나 대장간에서 만들라.</div>';
    list.slice(0, 10).forEach(function (g) {
      var it = ITEMS[g.id], lv = lvOf(g.id), c = costOf(g.id), b = bonusOf(g.id);
      var can = forge && lv < 5 && (G.bag.ore || 0) >= c.ore && (G.gold || 0) >= c.gold;
      var eq = (G.equip && (G.equip.weapon === g.id || G.equip.armor === g.id));
      h += '<div class="v36frow' + (eq ? ' eq' : '') + '"><div class="v36fline"><b>' + es(it.name) + '</b>' +
        '<span class="small">' + (isWeapon(it) ? '공격 +' + (it.atk || 0) + (b.atk ? ' (+' + b.atk + ')' : '') : '방어 +' + (it.def || 0) + (b.def ? ' (+' + b.def + ')' : '')) +
        ' · 벼림 ' + lv + ' / 5</span></div>' +
        '<div class="v36fbar">' + [1, 2, 3, 4, 5].map(function (n) { return '<i class="' + (n <= lv ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
        (lv < 5 ? '<div class="v36fgo"><span class="small">철광석 ' + c.ore + ' · ' + c.gold + '금화</span>' +
          '<button class="btn sm ' + (can ? 'gold' : 'ghost') + '" onclick="A(\'v36Temper\',\'' + g.id + '\')">+ ' + (lv + 1) + '로 벼린다</button></div>'
          : '<div class="small">+5 · 더 벼릴 수 없다</div>') +
        '</div>';
    });
    h += '</div>';
    return h;
  };

  /* 대장간 화면: '강화' 탭을 '벼림'으로 바꾸고 새 패널을 보여 준다 */
  try {
    var _forge = VIEWS.forge;
    if (_forge && !_forge.__v36) {
      VIEWS.forge = function (sc) {
        if (UI.forgeTab === '강화') UI.forgeTab = '벼림';
        var r = _forge.apply(this, arguments);
        try {
          var pad = sc.querySelector('.pad'); if (!pad) return r;
          var btns = pad.querySelectorAll('button.pill');
          Array.prototype.forEach.call(btns, function (b) {
            if (String(b.textContent).indexOf('강화') >= 0) {
              b.textContent = '벼림';
              b.setAttribute('onclick', "UI.forgeTab='벼림';render()");
            }
          });
          if (UI.forgeTab === '벼림') {
            Array.prototype.forEach.call(pad.querySelectorAll('.item'), function (e) { if (e.parentNode) e.parentNode.removeChild(e); });
            var row = null;
            Array.prototype.forEach.call(pad.querySelectorAll('.row'), function (r) {
              if (!row && r.querySelector('button.pill')) row = r;
            });
            var host = document.createElement('div');
            host.className = 'v36forgehost';
            host.innerHTML = V36.forgeHtml();
            if (row && row.parentNode === pad && row.nextSibling) pad.insertBefore(host, row.nextSibling);
            else pad.appendChild(host);
            /* 손질 카드가 탭 위에 길게 놓여 벼림이 밀리므로, 벼림 카드 뒤로 옮긴다 */
            var gearCard = pad.querySelector('.v34gear');
            if (gearCard && gearCard.parentNode === pad && host.nextSibling) pad.insertBefore(gearCard, host.nextSibling);
          }
        } catch (e) { window.__v36forgeErr = String(e && e.message || e); }
        return r;
      };
      VIEWS.forge.__v36 = 1;
    }
  } catch (e) { }

  /* 이미 벼린 장비의 이름을 저장된 값에 맞춘다 */
  window.v36Names = function () {
    var s = S(); if (!s) return;
    Object.keys(s.forge || {}).forEach(function (id) { applyName(id); });
  };
  /* 저장을 불러오거나 새로 시작하면 벼린 이름을 다시 입힌다 */
  try {
    if (window.load && !window.load.__v36) {
      var _load = window.load;
      window.load = function () { var r = _load.apply(this, arguments); try { window.v36Names(); } catch (e) { } return r; };
      window.load.__v36 = 1;
    }
    if (window.ACT && ACT.crStart && !ACT.crStart.__v36) {
      var _cr = ACT.crStart;
      ACT.crStart = function () { var r = _cr.apply(this, arguments); try { window.v36Names(); } catch (e) { } return r; };
      ACT.crStart.__v36 = 1;
    }
    if (window.render && !window.render.__v36names) {
      var _rd = window.render;
      window.render = function () {
        try { if (G && G.v36 && G.v36.forge) window.v36Names(); } catch (e) { }
        return _rd.apply(this, arguments);
      };
      window.render.__v36names = 1;
    }
  } catch (e) { }

  V36.forgeFacts = function () {
    var s = S();
    return Object.keys((s && s.forge) || {}).map(function (id) {
      var b = bonusOf(id);
      return { id: id, lv: lvOf(id), name: (ITEMS[id] || {}).name || id, atk: b.atk, def: b.def };
    });
  };
  window.V36 = V36;
})();
