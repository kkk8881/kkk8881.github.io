/* ── v35: 꾸미기 다시 굽기 · 전장 걷기 · 상태 칩 가지런히 ─────────────
   1) 꾸미기: 조잡한 2D 도형(방패 타원·막대 칼·수염 얼룩·투구 반원)을 걷어내고
      붓그림 색조 변화(옷·머리·망토·살빛)와 실제 붓그림 소품(img/item)만 쓴다.
   2) 전장: 격자 위를 걸을 때도 motion30의 걷기 동작이 실제로 돈다.
   3) 전장 아래 상태 칩이 겹치거나 잘리지 않게 줄을 세운다. */
(function () {
  'use strict';

  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function num(v) { return Math.round(v * 10) / 10; }

  /* ══ 1. 꾸미기: 붓그림 위에 색조만 옮긴다 ══════════════════════════
     (v34는 방패·칼·수염·투구를 도형으로 덧그려 조잡했다. v35는 도형을 모두 지우고
      'color' 블렌드로 붓터치·명암은 그대로 둔 채 색만 옮긴다. 경계는 흐린 마스크.) */
  var BAKED = {};                       /* base|sig → data URL */
  var SRCIMG = {};                      /* 경로 → Image */

  /* 붓그림 소품: 실제로 그려진 물건만 쓴다
     v38: 활·창·지팡이·도끼 붓그림을 새로 그려 넣어, 어떤 무기를 들어도 그림에 나타난다. */
  var PROP = {
    shield: 'img/item/ic-shield.webp',   /* 나무 원방패 (?v=67: 갑옷 그림과 분리) */
    sword: 'img/item/ic-weapon.webp',    /* 검 */
    bow: 'img/item/ic-bow.webp',         /* 활 */
    spear: 'img/item/ic-spear.webp',     /* 창 */
    staff: 'img/item/ic-staff.webp',     /* 지팡이 */
    axe: 'img/item/ic-axe.webp',         /* 도끼 */
    club: 'img/item/ic-club.webp'        /* 나무 몽둥이 (v39) */
  };
  /* 무기별로 손에 쥐는 자리: h(그림 높이 대비)·x,y(손 자리)·rot(기울기)·ay(쥠 자리)
     같은 붓그림을 크기만 달리해 장검과 검에 함께 쓴다. */
  var WPROP = {
    '검': { p: 'sword', h: .335, x: .884, y: .512, rot: .075, ay: .80, ax: .50 },
    '장검': { p: 'sword', h: .385, x: .884, y: .512, rot: .075, ay: .80, ax: .50 },
    '활': { p: 'bow', h: .445, x: .886, y: .512, rot: -.055, ay: .50, ax: .36 },
    '창': { p: 'spear', h: .55, x: .878, y: .512, rot: .05, ay: .62, ax: .50 },
    '지팡이': { p: 'staff', h: .475, x: .884, y: .512, rot: -.035, ay: .55, ax: .47 },
    '도끼': { p: 'axe', h: .315, x: .886, y: .505, rot: .09, ay: .30, ax: .58 }
  };
  var PROPIMG = {};
  /* v39가 같은 소품·그림 캐시를 그대로 쓰도록 문을 열어 둔다 */
  V35expose();
  function V35expose() {
    var V = window.V35 = window.V35 || {};
    V.PROP = PROP; V.WPROP = WPROP;
    V.propOf = function (src) { return propOf(src); };
    V.imgOf = function (src) { return imgOf(src); };
  }

  /* 옷 종류 → 붓그림 전신 후보 (직업 옷 표와 같은 규칙) */
  var BODY = {
    '평민복': ['img/btl/hero-cloth.png', 'img/btl/hero-cloth-f.png'],
    '가죽': ['img/btl/hero-leather.png', 'img/btl/hero-leather-f.png'],
    '사슬': ['img/btl/hero-chain.png', 'img/btl/hero-chain-f.png'],
    '판금': ['img/btl/hero-plate.png', 'img/btl/hero-plate-f.png'],
    '비단': ['img/btl/hero-robe.png', 'img/btl/hero-robe-f.png']
  };
  /* 이미 무기를 들고 그려진 그림에는 방패·검을 또 얹지 않는다 */
  var ARMED = /ally-|raider|bone-guard|npc-guard|free-warden|dwarf-|orc-|elf-/;

  function lookNow() {
    try { return window.lookGet ? lookGet() : (G.look || {}); } catch (e) { return (window.G && G.look) || {}; }
  }
  function lookBase() {
    if (window.G && G.look && !G.lookBase) { G.lookBase = {}; for (var k in G.look) G.lookBase[k] = G.look[k]; }
    return (window.G && G.lookBase) || {};
  }
  function changed(L) {
    var D = lookBase(), out = {};
    ['skin', 'hair', 'clothColor', 'capeColor', 'cape', 'helm', 'shield', 'weapon', 'build', 'height', 'cloth'].forEach(function (k) {
      out[k] = String(L[k] == null ? '' : L[k]) !== String(D[k] == null ? '' : D[k]);
    });
    out.any = ['skin', 'hair', 'clothColor', 'capeColor', 'cape', 'helm', 'shield', 'weapon', 'build', 'height', 'cloth'].some(function (k) { return out[k]; });
    return out;
  }
  function sig(L) {
    return ['skin', 'hair', 'clothColor', 'capeColor', 'cape', 'helm', 'shield', 'weapon', 'build', 'height', 'cloth'].map(function (k) { return String(L[k] == null ? '' : L[k]); }).join('|');
  }
  function imgOf(src) {
    if (SRCIMG[src]) return SRCIMG[src];
    var im = new Image(); im.src = src; SRCIMG[src] = im; return im;
  }
  var PROPWAIT = 0;
  function propOf(src) {
    if (PROPIMG[src]) return PROPIMG[src];
    var im = new Image(); PROPIMG[src] = im;
    im.addEventListener('load', function () {
      /* 소품이 늦게 도착하면 그때 다시 굽는다 (소품마다 한 번) */
      if (im.__v35rebaked) return;
      im.__v35rebaked = 1;
      BAKED = {};
      setTimeout(function () { try { if (window.render) render(); } catch (e) { } }, 30);
    });
    im.src = src; return im;
  }
  /* 색을 조금 죽여야 붓그림 위에서 튀지 않는다 */
  function mute(hex, k) {
    var h = String(hex || '').replace('#', '');
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return hex;
    var r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16);
    var gr = (r * .299 + g * .587 + b * .114);
    function mix(v) { return Math.round(v * (1 - k) + gr * k); }
    function hx(v) { v = Math.max(0, Math.min(255, v)); return ('0' + v.toString(16)).slice(-2); }
    return '#' + hx(mix(r)) + hx(mix(g)) + hx(mix(b));
  }
  V35tone();
  function V35tone() { }

  /* 마스크: 부드러운 그라디언트만 쓴다 (사각 테두리가 생기지 않게) */
  function mBand(mg, W, H, y0, y1, x0, x1) {
    var gr = mg.createLinearGradient(0, y0 * H, 0, y1 * H);
    gr.addColorStop(0, 'rgba(255,255,255,0)');
    gr.addColorStop(.26, 'rgba(255,255,255,1)');
    gr.addColorStop(.74, 'rgba(255,255,255,1)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    mg.fillStyle = gr;
    mg.fillRect(x0 * W, y0 * H, (x1 - x0) * W, (y1 - y0) * H);
  }
  function mRound(mg, W, H, cx, cy, rx, ry) {
    var R = Math.max(rx * W, ry * H);
    mg.save();
    mg.translate(cx * W, cy * H);
    mg.scale((rx * W) / R, (ry * H) / R);
    var gr = mg.createRadialGradient(0, 0, 0, 0, 0, R);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(.58, 'rgba(255,255,255,.92)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    mg.fillStyle = gr;
    mg.beginPath(); mg.arc(0, 0, R, 0, 6.2832); mg.fill();
    mg.restore();
  }
  function mCape(mg, W, H, long) {
    var gr = mg.createLinearGradient(W * .1, H * .2, W * .3, H * .9);
    gr.addColorStop(0, 'rgba(255,255,255,.9)');
    gr.addColorStop(.5, 'rgba(255,255,255,.8)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    mg.fillStyle = gr;
    mg.beginPath();
    mg.moveTo(W * .07, H * .21);
    mg.bezierCurveTo(W * .2, H * .17, W * .38, H * .19, W * .44, H * .24);
    mg.lineTo(W * .42, H * (long ? .95 : .70));
    mg.bezierCurveTo(W * .3, H * (long ? .99 : .74), W * .16, H * (long ? .98 : .73), W * .05, H * (long ? .93 : .68));
    mg.closePath(); mg.fill();
  }

  /* 색만 옮긴다: 밝기·붓터치는 그림 그대로 */
  function tint(cv, g, W, H, color, maskFn, alpha) {
    if (!color) return;
    var m = document.createElement('canvas'); m.width = W; m.height = H;
    var mg = m.getContext('2d');
    maskFn(mg, W, H);
    mg.globalCompositeOperation = 'source-in';
    mg.fillStyle = color; mg.fillRect(0, 0, W, H);
    var m2 = document.createElement('canvas'); m2.width = W; m2.height = H;
    var g2 = m2.getContext('2d');
    try { g2.filter = 'blur(' + Math.max(2, Math.round(H * .012)) + 'px)'; } catch (e) { }
    g2.drawImage(m, 0, 0);
    var lay = document.createElement('canvas'); lay.width = W; lay.height = H;
    var lg = lay.getContext('2d');
    lg.drawImage(cv, 0, 0);
    lg.globalCompositeOperation = 'color';
    lg.globalAlpha = alpha == null ? .6 : alpha;
    lg.fillStyle = color; lg.fillRect(0, 0, W, H);
    lg.globalCompositeOperation = 'destination-in';
    lg.drawImage(m2, 0, 0);
    g.save(); g.globalCompositeOperation = 'source-atop'; g.drawImage(lay, 0, 0); g.restore();
  }

  /* v39: 손에 든 소품 하나를 그린다 (자리·기울기·뒤집기는 V39가 정해 준다) */
  function drawProp(g, W, H, pp) {
    if (!pp || !pp.src) return;
    var im = propOf(pp.src);
    if (!im.naturalWidth) return;
    var dh = H * (pp.h || .3), dw = dh * im.naturalWidth / Math.max(1, im.naturalHeight);
    var ax = pp.ax == null ? .5 : pp.ax, ay = pp.ay == null ? .7 : pp.ay;
    var hx = W * (pp.hx == null ? .8 : pp.hx), hy = H * (pp.hy == null ? .52 : pp.hy);
    /* 그림 밖으로 잘리지 않게 안쪽으로 당긴다 */
    var left = pp.mirror ? hx - dw * (1 - ax) : hx - dw * ax;
    if (left < W * .012) hx += (W * .012 - left);
    else if (left + dw > W * .988) hx -= (left + dw - W * .988);
    g.save();
    try {
      g.shadowColor = 'rgba(8,5,3,.5)';
      g.shadowBlur = Math.max(2, H * .010);
      g.shadowOffsetX = Math.max(1, W * .004);
      g.shadowOffsetY = Math.max(1, H * .003);
    } catch (e) { }
    g.translate(hx, hy);
    if (pp.mirror) g.scale(-1, 1);
    if (pp.rot) g.rotate(pp.rot);
    if (pp.steel) {                              /* 강철 방패: 쇠빛으로 물들인이되 테두리 밖은 투명하게 */
      var t = document.createElement('canvas');
      t.width = Math.max(2, Math.round(dw)); t.height = Math.max(2, Math.round(dh));
      var tg = t.getContext('2d');
      tg.drawImage(im, 0, 0, t.width, t.height);
      tg.globalCompositeOperation = 'saturation'; tg.fillStyle = '#7c828a'; tg.fillRect(0, 0, t.width, t.height);
      tg.globalCompositeOperation = 'destination-in'; tg.drawImage(im, 0, 0, t.width, t.height);
      tg.globalCompositeOperation = 'source-atop'; tg.fillStyle = 'rgba(126,134,146,.30)'; tg.fillRect(0, 0, t.width, t.height);
      g.drawImage(t, -dw * ax, -dh * ay);
    } else g.drawImage(im, -dw * ax, -dh * ay, dw, dh);
    g.restore();
  }
  V35.drawProp = drawProp;

  /* 붓그림 전신 굽기: 색조 + (있으면) 붓그림 소품 */
  function bake(im, L, ch, base) {
    var W = im.naturalWidth || im.width, H = im.naturalHeight || im.height;
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    /* 몸집·키는 발을 바닥에 붙인 채 */
    var bs = ch.build ? (L.build === '넓은' ? 1.06 : L.build === '마른' ? .94 : 1) : 1;
    var hs = ch.height ? (L.height === '큰' ? 1.05 : L.height === '작은' ? .95 : 1) : 1;
    g.save(); g.translate(W / 2, H); g.scale(bs, hs); g.translate(-W / 2, -H);
    g.drawImage(im, 0, 0, W, H);
    g.restore();

    /* 옷빛: 몸통~옷자락만, 위아래로 흐리게 (붓터치는 그대로 두고 색만 옮긴다) */
    if (ch.clothColor) tint(cv, g, W, H, mute(L.clothColor, .22), function (mg, W, H) { mBand(mg, W, H, .26, .78, .06, .94); }, .48);
    /* 머리빛: 머리 둘레만 */
    if (ch.hair) tint(cv, g, W, H, mute(L.hair, .12), function (mg, W, H) { mRound(mg, W, H, .5, .085, .26, .085); }, .58);
    /* 살빛: 얼굴에 아주 옅게 (조명처럼) */
    if (ch.skin) tint(cv, g, W, H, mute(L.skin, .10), function (mg, W, H) { mRound(mg, W, H, .5, .145, .15, .07); }, .26);
    /* 망토빛: 어깨에서 발치로 흐르는 자리 */
    if (ch.cape && L.cape !== '없음' && ch.capeColor) {
      tint(cv, g, W, H, mute(L.capeColor, .26), function (mg, W, H) { mCape(mg, W, H, L.cape === '긴'); }, .34);
    }
    /* 붓그림 소품: 자리·크기·겹침은 v39가 정하고, v39가 없을 때만 옛 길을 쓴다 */
    var armed = ARMED.test(String(base || ''));
    var plan = null;
    try { plan = (window.V39 && V39.propPlan) ? V39.propPlan(base, L, im) : null; } catch (e) { plan = null; }
    if (plan) {
      plan.forEach(function (pp) { drawProp(g, W, H, pp); });
      /* v40: 자루를 손으로 쥔 것처럼 — 소품 위에 그 손(주먹·손가락)을 다시 덮는다 */
      try { if (window.V40 && V40.coverHands) V40.coverHands(g, W, H, im, plan); } catch (e) { }
    } else if (ch.shield && L.shield !== '없음' && !armed) {
      var sh = propOf(PROP.shield);
      if (sh.naturalWidth) {
        var dh = H * .262, dw = dh * sh.naturalWidth / Math.max(1, sh.naturalHeight);
        /* 그림 밖으로 잘리지 않게 왼쪽 여백 안으로 밀어 넣는다 */
        var cx = Math.max(dw / 2 + W * .012, W * .225), cy = H * .505;
        g.save();
        /* 그림자: 붙인 티가 나지 않게 발밑과 다른 쪽에 옅은 그늘 */
        try {
          g.shadowColor = 'rgba(8,5,3,.55)';
          g.shadowBlur = Math.max(2, H * .012);
          g.shadowOffsetX = Math.max(1, W * .006);
          g.shadowOffsetY = Math.max(1, H * .004);
        } catch (e) { }
        if (L.shield === '강철') {                 /* 강철 방패: 쇠빛으로 물들인이되 테두리 밖은 투명하게 */
          var t = document.createElement('canvas'); t.width = Math.max(2, Math.round(dw)); t.height = Math.max(2, Math.round(dh));
          var tg = t.getContext('2d');
          tg.drawImage(sh, 0, 0, t.width, t.height);
          tg.globalCompositeOperation = 'saturation'; tg.fillStyle = '#7c828a'; tg.fillRect(0, 0, t.width, t.height);
          tg.globalCompositeOperation = 'destination-in'; tg.drawImage(sh, 0, 0, t.width, t.height);
          tg.globalCompositeOperation = 'source-atop'; tg.fillStyle = 'rgba(126,134,146,.30)'; tg.fillRect(0, 0, t.width, t.height);
          g.drawImage(t, cx - dw / 2, cy - dh / 2);
        } else g.drawImage(sh, cx - dw / 2, cy - dh / 2, dw, dh);
        g.restore();
      }
    }
    /* 손에 쥔 무기: 검·장검·활·창·지팡이·도끼 모두 붓그림 소품으로 얹는다 */
    var wp = (plan == null && ch.weapon && !armed) ? WPROP[L.weapon] : null;
    if (wp) {
      var wi = propOf(PROP[wp.p]);
      if (wi.naturalWidth) {
        var dh2 = H * wp.h, dw2 = dh2 * wi.naturalWidth / Math.max(1, wi.naturalHeight);
        /* 그림 밖으로 잘리지 않게 손 자리를 안쪽으로 당긴다 */
        var cx2 = Math.min(W - dw2 / 2 - Math.max(1, W * .012), Math.max(dw2 / 2 + Math.max(1, W * .012), W * wp.x));
        g.save();
        try {
          g.shadowColor = 'rgba(8,5,3,.5)';
          g.shadowBlur = Math.max(2, H * .010);
          g.shadowOffsetX = Math.max(1, W * .004);
          g.shadowOffsetY = Math.max(1, H * .003);
        } catch (e) { }
        g.translate(cx2, H * wp.y);
        g.rotate(wp.rot || 0);
        g.drawImage(wi, -dw2 * (wp.ax == null ? .5 : wp.ax), -dh2 * (wp.ay == null ? .7 : wp.ay), dw2, dh2);
        g.restore();
      }
    }
    return cv;
  }

  function variant(base) {
    try {
      if (!window.G || !G || !base) return base;
      if (G.monster) return base;
      var L = lookNow(), ch = changed(L);
      /* v39: 꾸미기를 손대지 않았어도 쥔 무기·방패가 있으면 굽는다 */
      var need = false;
      try { need = !!(window.V39 && V39.needBake && V39.needBake(base, L, ch)); } catch (e) { need = false; }
      if (!ch.any && !need) return base;           /* 손대지 않았고 들 것도 없으면 그림 그대로 */
      var key = base + '|' + sig(L) + '|' + (G.gender || '') + '|' + (window.V39 && V39.sigExtra ? V39.sigExtra() : '');
      if (BAKED[key] !== undefined) return BAKED[key] || base;
      var im = imgOf(base);
      if (!(im.complete && im.naturalWidth)) {
        if (!im.__v35hook) {
          im.__v35hook = 1;
          im.addEventListener('load', function () {
            try { BAKED = {}; if (window.render) render(); } catch (e) { }
          });
        }
        return base;
      }
      BAKED[key] = bake(im, L, ch, base).toDataURL('image/png');
      return BAKED[key] || base;
    } catch (e) { try { window.__v35err = String(e && e.message || e); } catch (e2) { } return base; }
  }
  window.V35 = window.V35 || {};
  V35.lookVariant = variant;
  V35.lookBase = lookBase;
  V35.clearBaked = function () { BAKED = {}; };

  /* v34의 도형 굽기(방 패 타원·막대 칼·수염 얼룩·투구 반원)는 끄고 v35가 대신한다 */
  if (window.V34 && V34.dressVariant) {
    V34.dressVariant = function (base) { return base; };
    V34.dressVariant.__v35off = 1;
  }

  /* 꾸미기 값이 바뀌면 그 자리에서 다시 굽는다 */
  ['lkSet', 'lkSkin', 'lkHair', 'lkCloth', 'lkCape', 'lkReset'].forEach(function (k) {
    var f = window.ACT && ACT[k];
    if (!f || f.__v35) return;
    ACT[k] = function () {
      var r = f.apply(this, arguments);
      try {
        if (k === 'lkReset' && window.lookDef) G.lookBase = lookDef();
        BAKED = {}; if (window.render) render();
      } catch (e) { }
      return r;
    };
    ACT[k].__v35 = 1;
  });

  /* 모든 전신 그림이 이 문을 지난다 (v34의 굽기를 대체) */
  var HERO5 = window.heroFigUrl;
  if (HERO5 && !HERO5.__v35) {
    window.heroFigUrl = function () {
      var base = HERO5.apply(this, arguments);
      try {
        var L = (window.G && G && !G.monster) ? lookNow() : null;
        if (L) {
          var ch = changed(L);
          /* 옷 종류를 바꾸면 그 옷의 붓그림 후보로 갈아입는다 */
          if (ch.cloth && BODY[L.cloth]) {
            var pair = BODY[L.cloth];
            var cur = String(base || '').split('/').pop().replace(/\.png$/, '');
            var fem = G.gender === 'f';
            var want = fem ? pair[1] : pair[0];
            /* 지금 그림이 사람 전신(hero-*)일 때만 갈아입는다 (직업·계통 그림은 그대로) */
            if (/^hero(-|$)/.test(cur) || /^hero\./.test(cur)) base = want;
          }
          return variant(base);
        }
      } catch (e) { }
      return base;
    };
    window.heroFigUrl.__v35 = 1;
  }

  /* 꾸미기 화면: 미리보기 그림과 안내 */
  function fitImg(im) {
    if (!im) return;
    im.style.width = 'auto'; im.style.height = 'auto';
    im.style.maxHeight = '52vh'; im.style.maxWidth = '100%';
    im.style.objectFit = 'contain'; im.style.margin = '0 auto';
  }
  var LK5 = window.VIEWS && VIEWS.look;
  if (LK5 && !LK5.__v35) {
    VIEWS.look = function (sc) {
      var r = LK5.apply(this, arguments);
      try {
        if (G && !G.monster) {
          var art = sc.querySelector('.heroart img');
          var u = window.heroFigUrl ? heroFigUrl() : '';
          if (art && u) { art.src = u; fitImg(art); }
          var note = sc.querySelector('.v35looknote');
          if (!note) {
            var host = sc.querySelector('.lkwrap');
            if (host) {
              var d = document.createElement('div');
              d.className = 'small v35looknote';
              d.innerHTML = '붓그림 위에 <b>빛깔만</b> 얹는다 · 방패·검·활·창·지팡이·도끼는 붓그림 소품 그대로';
              host.appendChild(d);
            }
          }
        }
      } catch (e) { }
      return r;
    };
    VIEWS.look.__v35 = 1;
  }
  var HR5 = window.VIEWS && VIEWS.hero;
  if (HR5 && !HR5.__v35) {
    VIEWS.hero = function (sc) { var r = HR5.apply(this, arguments); try { fitImg(sc.querySelector('.heroart img')); } catch (e) { } return r; };
    VIEWS.hero.__v35 = 1;
  }
  /* 지금 전신 그림 그대로 (확인용) */
  V35.figSrc = function () { try { return window.heroFigUrl ? heroFigUrl() : ''; } catch (e) { return ''; } };
  /* 확인용: 지금 그림과 옷 종류·소품이 실제로 바뀌었는지 */
  V35.lookFacts = function () {
    var L = lookNow(), ch = changed(L);
    var u = '';
    try { u = window.heroFigUrl ? heroFigUrl() : ''; } catch (e) { }
    return {
      changed: ch, cloth: L.cloth, weapon: L.weapon, shield: L.shield,
      baked: u.indexOf('data:') === 0, src: u.slice(0, 24),
      cand: (BODY[L.cloth] || ['', ''])[String(G && G.gender) === 'f' ? 1 : 0] || ''
    };
  };
  /* 두 꾸미기 사이 그림이 실제로 다른지 (픽셀 차이) */
  V35.pixDiff = function (a, b) {
    return new Promise(function (res) {
      var ia = new Image(), ib = new Image(), n = 0;
      function done() {
        if (++n < 2) return;
        try {
          var c = document.createElement('canvas'), w = 120, h = 200;
          c.width = w; c.height = h;
          var g = c.getContext('2d');
          g.drawImage(ia, 0, 0, w, h);
          var A = g.getImageData(0, 0, w, h).data;
          g.clearRect(0, 0, w, h);
          g.drawImage(ib, 0, 0, w, h);
          var B = g.getImageData(0, 0, w, h).data;
          var d = 0, s = 0;
          for (var i = 0; i < A.length; i += 4) {
            if (A[i + 3] > 20 || B[i + 3] > 20) s++;
            if (Math.abs(A[i] - B[i]) > 12 || Math.abs(A[i + 1] - B[i + 1]) > 12 || Math.abs(A[i + 2] - B[i + 2]) > 12 || Math.abs(A[i + 3] - B[i + 3]) > 40) d++;
          }
          res(s ? Math.round(d / s * 1000) / 1000 : 0);
        } catch (e) { res(-1); }
      }
      ia.onload = done; ib.onload = done; ia.onerror = function () { res(-1); }; ib.onerror = function () { res(-1); };
      ia.src = a; ib.src = b;
    });
  };
  /* 소품이 그림에 실제로 얹혔는지: 두 그림의 다른 픽셀 위치 분포 */
  V35.propFacts = function () {
    var out = { shield: PROP.shield, sword: PROP.sword, bow: PROP.bow, spear: PROP.spear, staff: PROP.staff, axe: PROP.axe };
    Object.keys(PROP).forEach(function (k) { out[k + 'Ready'] = !!propOf(PROP[k]).naturalWidth; });
    return out;
  };
  /* 꾸미기 미리보기: 지금 고른 무기의 붓그림 소품 경로 (확인용) */
  V35.weaponProp = function (w) { var t = WPROP[w]; return t ? PROP[t.p] : ''; };

  /* ══ 2. 전장 위 걷기: motion30 몸짓을 프레임으로 구워 잇는다 ════════
     v34까지 전장 유닛은 그림 한 장을 미끄러뜨려 옮겼다. 여기서는 칸을 옮기는
     동안 motion30의 다리 엇갈림을 6프레임으로 구워 그림을 갈아 끼운다. */
  var FR = {}, FRLOAD = {};
  var NF = 6;
  function framesOf(src) {
    if (FR[src]) return FR[src];
    var im = imgOf(src);
    if (!(im.complete && im.naturalWidth)) {
      if (!FRLOAD[src]) {
        FRLOAD[src] = 1;
        im.addEventListener('load', function () { FRLOAD[src] = 0; FR = {}; });
      }
      return null;
    }
    var w0 = im.naturalWidth, h0 = im.naturalHeight;
    var hpx = 200, wpx = Math.max(24, Math.round(hpx * w0 / h0));
    var list = [];
    for (var i = 0; i < NF; i++) {
      var c = document.createElement('canvas');
      c.width = wpx; c.height = hpx;
      var g = c.getContext('2d');
      try {
        MOTION.fig(g, im, { src: src, x: wpx / 2, y: hpx, hpx: hpx, flip: 1, ph: i * (6.2832 / NF), moving: true, t: 0 });
      } catch (e) { g.drawImage(im, 0, 0, wpx, hpx); }
      list.push(c.toDataURL('image/png'));
    }
    FR[src] = list;
    return list;
  }
  V35.frames = function (src) {
    var f = framesOf(src || 'img/btl/hero.png');
    return f ? f.length : 0;
  };
  V35.frameDiff = function (src) {
    var f = framesOf(src || 'img/btl/hero.png');
    if (!f || f.length < 2) return -1;
    return new Promise(function (res) {
      var n = 0, imgs = [];
      function done() {
        if (++n < 2) return;
        try {
          var c = document.createElement('canvas'); c.width = 80; c.height = 100;
          var g = c.getContext('2d');
          g.drawImage(imgs[0], 0, 0, 80, 100);
          var A = g.getImageData(0, 0, 80, 100).data;
          g.clearRect(0, 0, 80, 100);
          g.drawImage(imgs[1], 0, 0, 80, 100);
          var B = g.getImageData(0, 0, 80, 100).data;
          var d = 0, s = 0;
          for (var i = 0; i < A.length; i += 4) {
            if (A[i + 3] > 20 || B[i + 3] > 20) s++;
            if (Math.abs(A[i] - B[i]) > 14 || Math.abs(A[i + 3] - B[i + 3]) > 20) d++;
          }
          res(s ? Math.round(d / s * 1000) / 1000 : 0);
        } catch (e) { res(-1); }
      }
      imgs[0] = new Image(); imgs[1] = new Image();
      imgs[0].onload = done; imgs[1].onload = done;
      imgs[0].onerror = function () { res(-1); }; imgs[1].onerror = function () { res(-1); };
      imgs[0].src = f[1]; imgs[1].src = f[4];
    });
  };

  /* 유닛을 지켜보다가 자리가 바뀌면 걷기 프레임으로 갈아 끼운다 */
  var WATCH = { on: 0, raf: 0, last: [], t: 0 };
  function unitFigs() {
    var sc = document.getElementById('screen');
    if (!sc) return [];
    return Array.prototype.slice.call(sc.querySelectorAll('.btl2 .bunits .unit'));
  }
  function figImg(u) { return u.querySelector('img.fig'); }
  function watchTick() {
    if (WATCH.on && (!UI || UI.view !== 'battle')) stopWatch();
    if (!WATCH.on) return;
    var now = performance.now();
    /* 화면 주사율을 다 쓰지 않게 32ms에 한 번만 (배터리·발열) */
    if (now - (WATCH.t0 || 0) < 32) { WATCH.raf = requestAnimationFrame(watchTick); return; }
    WATCH.t0 = now;
    var list = unitFigs();
    list.forEach(function (u) {
      var im = figImg(u); if (!im) return;
      /* 자리를 재는 값(사각형)은 아래위로 흔들려 늘 '걷는 중'이 된다 →
         유닛이 실제로 옮겨 놓은 자리(style.left/bottom)가 바뀔 때만 걷는 것으로 본다 */
      var key = (u.style.left || '') + '|' + (u.style.bottom || '');
      if (u.__v35key !== key) {
        u.__v35key = key;
        u.__v35walkUntil = now + 300;
        if (!u.__v35src) { u.__v35src = im.getAttribute('src'); u.__v35f = framesOf(u.__v35src); u.__v35i = 0; }
      }
      if (u.__v35walkUntil && now < u.__v35walkUntil) {
        if (!u.__v35f) { u.__v35f = framesOf(u.__v35src); }
        if (u.__v35f && now - (u.__v35ft || 0) > 42) {
          u.__v35ft = now;
          u.__v35i = (u.__v35i + 1) % NF;
          im.setAttribute('src', u.__v35f[u.__v35i]);
          u.__v35frames = (u.__v35frames || 0) + 1;
        }
        u.__v35walk = 1;
      } else if (u.__v35walk) {
        u.__v35walk = 0;
        if (u.__v35src && im.getAttribute('src') !== u.__v35src) im.setAttribute('src', u.__v35src);
      }
    });
    WATCH.raf = requestAnimationFrame(watchTick);
  }
  function startWatch() {
    if (WATCH.on) return;
    WATCH.on = 1; WATCH.last = [];
    WATCH.raf = requestAnimationFrame(watchTick);
  }
  function stopWatch() {
    WATCH.on = 0;
    if (WATCH.raf) cancelAnimationFrame(WATCH.raf);
    WATCH.raf = 0;
    unitFigs().forEach(function (u) {
      var im = figImg(u);
      if (im && u.__v35src && im.getAttribute('src') !== u.__v35src) im.setAttribute('src', u.__v35src);
      u.__v35walk = 0;
    });
  }
  V35.walkWatch = { start: startWatch, stop: stopWatch, state: function () { return { on: WATCH.on }; } };
  if (window.TAC && TAC.afterLayout && !TAC.afterLayout.__v35walk) {
    var _after35w = TAC.afterLayout;
    TAC.afterLayout = function (sc, b) {
      var r = _after35w.apply(this, arguments);
      try {
        if (b && !b.done) startWatch(); else stopWatch();
        /* 지난번 판의 src 캐시는 버린다 (꾸미기 그림이 바뀌었을 수 있다) */
        unitFigs().forEach(function (u) { if (!u.__v35walk) { u.__v35src = 0; u.__v35f = 0; } });
      } catch (e) { }
      return r;
    };
    TAC.afterLayout.__v35walk = 1;
  }
  /* 걷는 동안 실제로 몇 번 그림이 바뀌었는지 (확인용) */
  V35.walkFacts = function () {
    return unitFigs().map(function (u) {
      var im = figImg(u);
      return {
        src: u.__v35src ? String(u.__v35src).slice(0, 28) : '',
        frames: u.__v35frames || 0, walking: !!u.__v35walk,
        cur: im ? String(im.getAttribute('src') || '').slice(0, 22) : '',
        swapped: !!(im && u.__v35src && im.getAttribute('src') !== u.__v35src)
      };
    });
  };

  /* ══ 3. 전장 아래 상태 칩: 겹치지도 잘리지도 않게 ═══════════════════
     원인: v34의 부상 칩이 <i> 안에 <i>를 넣어 한 칸에 테두리·여백이 두 겹으로
     붙었고, 긴 안내문과 한 줄에 서다 보니 폭이 모자라면 아래로 밀려 잘렸다.
     → 칩은 한 겹으로만 만들고, 안내문은 제 줄에 두며, 넘치면 낮은 것부터 덜어 낸다. */
  function stripOf(sc) { return sc.querySelector('.btl2 .tacstat'); }
  function chipBox(e) { var r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }
  function boxesOverlap(a, b) {
    return !(a.x + a.w <= b.x + .6 || b.x + b.w <= a.x + .6 || a.y + a.h <= b.y + .6 || b.y + b.h <= a.y + .6);
  }
  V35.chipFacts = function () {
    var sc = document.getElementById('screen');
    var st = sc && stripOf(sc);
    if (!st) return null;
    var host = sc.querySelector('.btl2 .btlfieldin') || sc.querySelector('.btl2');
    var kids = Array.prototype.slice.call(st.children).filter(function (e) { return e.style.display !== 'none'; }).map(function (e) {
      var b = chipBox(e); return { t: String(e.textContent || '').slice(0, 30), x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.w), h: Math.round(b.h), cls: e.className };
    });
    var ov = [];
    for (var i = 0; i < kids.length; i++) for (var j = i + 1; j < kids.length; j++) if (boxesOverlap(kids[i], kids[j])) ov.push([kids[i].t, kids[j].t]);
    var hr = host ? host.getBoundingClientRect() : null;
    var cut = kids.filter(function (k) { return hr && (k.y + k.h > hr.bottom + .6 || k.x < hr.left - .6 || k.x + k.w > hr.right + .6); });
    return { n: kids.length, chips: kids, overlap: ov, cut: cut.map(function (k) { return k.t; }) };
  };
  /* 낮은 칩부터 덜어 내 한두 줄에 담는다 */
  var ORDER = { hint: 0, mor: 1, hurt: 2, worn: 3, reach: 4, cover: 5, wet: 6, rout: 7 };
  function fitChips(sc) {
    var st = sc && stripOf(sc);
    if (!st) return;
    var host = sc.querySelector('.btl2 .btlfieldin');
    var kids = Array.prototype.slice.call(st.children);
    kids.forEach(function (e) { e.style.display = ''; });
    if (!host) return;
    var hr = host.getBoundingClientRect();
    var tries = 0;
    while (tries++ < 12) {
      var bad = false;
      var rects = kids.filter(function (e) { return e.style.display !== 'none'; }).map(function (e) { return { e: e, b: chipBox(e) }; });
      /* 세 줄을 넘으면 전장을 가린다 → 두 줄까지만 */
      var sr = st.getBoundingClientRect();
      if (sr.height > 40) bad = true;
      for (var i = 0; i < rects.length; i++) {
        if (rects[i].b.y + rects[i].b.h > hr.bottom - 1 || rects[i].b.x < hr.left - 1 || rects[i].b.x + rects[i].b.w > hr.right + 1) bad = true;
        for (var j = i + 1; j < rects.length; j++) if (boxesOverlap(rects[i].b, rects[j].b)) bad = true;
      }
      if (!bad) break;
      /* 가장 낮은 우선순위 칩 하나를 숨긴다 */
      var pickI = -1, worst = -1;
      kids.forEach(function (e, i) {
        if (e.style.display === 'none') return;
        var p = 9;
        var inner = e.firstElementChild ? String(e.firstElementChild.className) : '';
        var mm = String(e.className + ' ' + inner).match(/hint|mor|hurt|worn|reach|cover|wet|rout/g) || [];
        mm.forEach(function (k) { if (ORDER[k] != null) p = Math.min(p, ORDER[k]); });
        if (p > worst) { worst = p; pickI = i; }
      });
      if (pickI < 0) break;
      kids[pickI].style.display = 'none';
    }
  }
  V35.fitChips = fitChips;

  /* v34가 넣던 두 겹 칩을 한 겹으로 다시 만든다 */
  function rechips(sc) {
    var st = sc && stripOf(sc);
    if (!st) return;
    Array.prototype.forEach.call(st.querySelectorAll('.v34chip'), function (e) {
      if (e.parentNode) e.parentNode.removeChild(e);
    });
    var B = window.UI && UI.battle;
    if (!B || B.done || !window.V34) return;
    function add(txt, cls) {
      var i2 = document.createElement('i');
      i2.className = 'v32chip v34chip' + (cls ? ' ' + cls : '');
      i2.textContent = txt;
      st.appendChild(i2);
    }
    try {
      var inj = V34.injFacts ? V34.injFacts() : [];
      var n = inj.length, first = n ? (inj[0].kind || '') : '';
      if (n) add('부상 ' + n + (first ? ' · ' + first : ''), 'hurt');
      var wc = (G.equip && G.equip.weapon && window.V34.cond) ? V34.cond(G.equip.weapon) : 100;
      if (wc < 40) add('무기 닳음 ' + wc + '%', 'worn');
      var ac = (G.equip && G.equip.armor && window.V34.cond) ? V34.cond(G.equip.armor) : 100;
      if (ac < 40) add('방어구 닳음 ' + ac + '%', 'worn');
    } catch (e) { }
    fitChips(sc);
  }
  if (window.TAC && TAC.afterLayout && !TAC.afterLayout.__v35chips) {
    var _after35 = TAC.afterLayout;
    TAC.afterLayout = function (sc, b) {
      var r = _after35.apply(this, arguments);
      try { rechips(sc); } catch (e) { }
      try {
        if (sc.__v35ct) clearTimeout(sc.__v35ct);
        sc.__v35ct = setTimeout(function () { try { fitChips(sc); } catch (e) { } }, 260);
      } catch (e) { }
      return r;
    };
    TAC.afterLayout.__v35chips = 1;
  }
})();
