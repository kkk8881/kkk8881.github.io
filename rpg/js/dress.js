/* ── 입은 옷이 몸에 보이게: 갑옷·옷에 따라 전신 모습이 바뀐다 ──
   사람 전신은 옷마다 따로 그려 둔 붓그림(천·가죽·사슬·판금·로브·
   해적 복장)을 쓴다. 그래서 갑옷을 바꾸면 들판·마을·전투·캐릭터
   창에서 겉모습이 실제로 달라진다. 계통(진화)이 오르면 그 갈래의
   전신 그림으로 바뀌고, 2차 갈래처럼 새 그림이 없는 자리는 몸빛과
   기운으로만 조용히 달라진다. */
(function () {
  'use strict';
  var CACHE = {};
  var CLS_NAME = { cloth: '천 옷', leather: '가죽 갑옷', chain: '사슬 갑옷', plate: '판금 갑옷', robe: '로브', pirate: '해적 복장' };
  var ARMOR_CLS = {
    a0: 'leather', a1: 'chain', a2: 'chain', a3: 'plate', a4: 'plate', a5: 'plate', a6: 'robe',
    a7: 'chain', a8: 'plate', a9: 'leather', a10: 'cloth', a11: 'robe', a12: 'pirate', a13: 'plate'
  };
  window.dressName = function (cls) { return CLS_NAME[cls] || '천 옷'; };
  window.armorClassOf = function () {
    if (!window.G || !G) return 'cloth';
    var id = (G.equip && G.equip.armor) || '';
    if (ARMOR_CLS[id]) return ARMOR_CLS[id];
    var it = window.ITEMS && ITEMS[id];
    if (it) {
      var n = String(it.name || '');
      if (/로브|망토/.test(n)) return 'robe';
      if (/외투/.test(n)) return /해적/.test(n) ? 'pirate' : 'leather';
      if (/판금|별철|잿불|왕도|뼈/.test(n)) return 'plate';
      if (/사슬|비늘/.test(n)) return 'chain';
      if (/가죽/.test(n)) return 'leather';
    }
    return 'cloth';
  };

  /* 새 옷 몇 가지 */
  function addItem(id, name, price, def, desc) {
    if (!window.ITEMS || ITEMS[id]) return;
    ITEMS[id] = { id: id, name: name, kind: '방어구', def: def, price: price, sell: Math.round(price * .45), desc: desc, weight: 2.2 };
  }
  addItem('a10', '무명 천 옷', 25, 1, '무명으로 지은 평범한 옷. 값이 싸고 가볍다.');
  addItem('a11', '비술 로브', 560, 12, '비술사의 긴 로브. 마법을 다루는 이가 입는다.');
  addItem('a12', '해적의 외투', 340, 8, '소매를 걷어 붙인 해적 외투. 소금 냄새가 띤다.');

  /* 새 옷은 마을·항구 잡화점에서 판다 */
  if (window.REG) {
    ['village', 'port', 'freecity', 'capital', 'domain'].forEach(function (p) {
      var r = REG[p]; if (!r || !r.shop) return;
      ['a10', 'a11', 'a12'].forEach(function (id) { if (r.shop.indexOf(id) < 0) r.shop.push(id); });
    });
  }

  /* 옷 그림: 사람(성별)만 따로 그려 두었다 */
  var HUMAN_RACES = { human: 1, halfelf: 1, halfblood: 1, halfling: 1, gnome: 1 };
  window.armorFigUrl = function (cls, fem) {
    var c = CLS_NAME[cls] ? cls : 'cloth';
    var f = fem ? '-f' : '';
    return 'img/btl/hero-' + c + f + '.png';
  };
  function isHumanish() {
    var rid = (window.G && G.race) || 'human';
    return !!HUMAN_RACES[rid];
  }

  /* 계통의 기운만 조용히 입힌다 (몸빛·불빛) */
  function paint(im, node) {
    var W = im.naturalWidth, H = im.naturalHeight;
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    g.drawImage(im, 0, 0);
    if (!node) return cv;
    var add = String(node.add || '');
    var tag = function (k) { var m = add.match(new RegExp(k + ':(#[0-9a-fA-F]{3,8})')); return m ? m[1] : ''; };
    var aura = tag('aura'), glow = tag('glow');
    var cx = W * 0.5, cy = H * 0.55;
    if (aura) {
      var rg = g.createRadialGradient(cx, cy, 4, cx, cy, W * 0.75);
      rg.addColorStop(0, hexA(aura, .14)); rg.addColorStop(.6, hexA(aura, .05)); rg.addColorStop(1, hexA(aura, 0));
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rg;
      g.beginPath(); g.ellipse(cx, cy, W * .62, H * .42, 0, 0, 6.2832); g.fill(); g.restore();
    }
    if (node.tint) {
      g.save();
      g.globalCompositeOperation = 'overlay'; g.globalAlpha = .22; g.fillStyle = node.tint;
      g.fillRect(0, 0, W, H); g.restore();
    }
    if (glow) {
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .35; g.fillStyle = glow;
      var ey = H * 0.135, ex = W * 0.5;
      g.beginPath(); g.arc(ex - W * .03, ey, Math.max(1, W * .012), 0, 6.2832); g.fill();
      g.beginPath(); g.arc(ex + W * .03, ey, Math.max(1, W * .012), 0, 6.2832); g.fill();
      g.restore();
    }
    return cv;
  }
  function hexA(hex, a) {
    var h = String(hex || '#ffffff').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var r = parseInt(h.substr(0, 2), 16), g2 = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16);
    return 'rgba(' + r + ',' + g2 + ',' + b + ',' + a + ')';
  }

  window.dressComp = function (baseSrc, node) {
    if (!baseSrc) return 'img/btl/hero.png';
    var key = baseSrc + '|' + (node ? node.id : '');
    if (CACHE[key] !== undefined) return CACHE[key] || baseSrc;
    CACHE[key] = null;
    var im = new Image();
    im.onload = function () {
      try { CACHE[key] = paint(im, node).toDataURL('image/png'); if (window.render) render(); }
      catch (e) { CACHE[key] = baseSrc; }
    };
    im.onerror = function () { CACHE[key] = baseSrc; if (window.render) render(); };
    im.src = baseSrc;
    if (im.complete && im.naturalWidth) {
      try { CACHE[key] = paint(im, node).toDataURL('image/png'); return CACHE[key]; } catch (e) { CACHE[key] = baseSrc; }
    }
    return baseSrc;
  };

  /* 계통도 카드 그림: 갈래가 옷을 입히는 자리는 그 옷 그림을 쓴다 */
  var CLS_WORD = { cloth: 1, leather: 1, chain: 1, plate: 1, robe: 1, pirate: 1 };
  function classIn(node) {
    if (!node || !node.add) return '';
    var t = String(node.add).split('|');
    for (var i = 0; i < t.length; i++) if (CLS_WORD[t[i]]) return t[i];
    return '';
  }
  window.evoFigUrl = function (node) {
    if (!node) return 'img/btl/hero.png';
    var line = (window.EVO && EVO.lines[node.line]) || null;
    var base = node.art || (line ? line.art : 'img/btl/hero.png');
    var cls = classIn(node);
    if (cls && (!line || line.cat === 'human')) base = armorFigUrl(cls, !!(window.G && G.gender === 'f'));
    if (!node.add && !node.tint) return base;
    return window.dressComp(base, node);
  };

  /* 게임의 모든 전신 그림은 이 문을 지난다 */
  var _hero = window.heroFigUrl;
  window.heroFigUrl = function () {
    if (!window.G || !G) return _hero ? _hero() : 'img/btl/hero.png';
    var node = (window.evoNode && G.evo) ? evoNode() : null;
    var fem = G.gender === 'f';
    /* 계통이 오르면 그 갈래의 전신 그림 */
    if (node && node.art) return window.dressComp(node.art, node);
    /* 사람은 입은 옷의 그림 */
    if (!G.monster && isHumanish()) {
      var cls = armorClassOf();
      var u = armorFigUrl(cls, fem);
      if (node && (node.add || node.tint)) return window.dressComp(u, node);
      return u;
    }
    var base = _hero ? _hero() : 'img/btl/hero.png';
    if (node && (node.add || node.tint)) return window.dressComp(base, node);
    return base;
  };

  /* 종족 그림 위에 옷이 겹쳐 보이는 문제를 막는다: 사람 종족은 옷 그림을 쓴다 */
  if (window.ACT && ACT.equip) {
    var _eq = ACT.equip;
    ACT.equip = function (id) {
      var r = _eq.apply(this, arguments);
      CACHE = {};
      try { if (window.sfx) sfx('ui'); } catch (e) { }
      return r;
    };
  }
  /* 캐릭터 창도 같은 전신 그림을 보여 준다 */
  var _hv = VIEWS.hero;
  if (_hv) {
    VIEWS.hero = function (sc) {
      _hv(sc);
      try {
        if (G && !G.monster) {
          var im = sc.querySelector('.heroart img');
          if (im) { var u = window.heroFigUrl(); if (u) im.src = u; }
        }
      } catch (e) { }
    };
  }
  window.dressFacts = function () { return { cls: armorClassOf(), name: dressName(armorClassOf()), cached: Object.keys(CACHE).length }; };
})();
