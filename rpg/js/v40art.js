/* ── v40: 이종족·진화 외형에도 손에 든 무기·방패 · 손으로 쥔 모습 다듬기 ─────
   1) elf/dwarf/orc/수인/용인/자동인형/마인 같은 이종족 그림과 계통(진화) 그림에도
      쥔 무기와 방패 붓그림 소품이 손에 들리게 한다. 그림마다 손 자리가 달라
      표(손 좌표)를 두고, 이미 두 손이 다 찬 그림은 억지로 얹지 않는다.
   2) 소품을 그림 위에 그대로 얹으면 자루가 손등에 덧붙은 것처럼 보인다.
      소품을 그린 뒤 그 손 자리의 원본 그림(주먹·손가락)을 다시 덮어 그려
      자루가 손 안에 쥐어진 것처럼 보이게 한다. */
(function () {
  'use strict';
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  var V40 = window.V40 = window.V40 || {};
  function V35() { return window.V35 || null; }
  function V39() { return window.V39 || null; }
  function lookNow() { try { return window.lookGet ? lookGet() : ((window.G && G.look) || {}); } catch (e) { return {}; } }
  function artKey(base) { return String(base || '').split('/').pop().replace(/\.(png|jpg|jpeg|webp)$/i, ''); }

  /* ── 1. 이종족·진화 그림의 손 자리 ─────────────────────────────
     w: 화면 왼쪽 손, s: 화면 오른쪽 손 (그림 가로·세로 비)
     free: 'both' 두 손 다 빈손 · 'w'/'s' 한 손만 빈손 · 'none' 둘 다 찬손 */
  /* v42: 그림마다 실제 손자리를 그림에서 다시 재어 바로잡았다.
     · 빈손에만 무기를 쥐인다(그림이 이미 든 것과 겹쳐 두 자루로 보이지 않게)
     · 두 손이 다 찬 그림(기도하는 성인·지팡이와 책을 든 현자·불을 피운 화술사)은 얹지 않는다
     · 화면 왼쪽에 붕 뜨던 검(w 좌표가 몸 밖이던 케이스)을 실제 손으로 옮겼다 */
  var ART = {
    /* 늑대 수인: 왼손(화면 왼쪽)은 이미 도끼 → 오른손만 씀 */
    'race-beastwolf': { w: [.330, .525], s: [.760, .550], free: 's' },
    /* 여우 수인: 오른손에 활 → 왼손만 씀 */
    'race-beastfox': { w: [.305, .515], s: [.640, .470], free: 'w' },
    /* 새 수인: 날개 접이 손 두 개 모두 빈손 */
    'race-beastbird': { w: [.185, .515], s: [.865, .520], free: 'both' },
    /* 용인: 왼손(화면 왼쪽)은 창 → 오른손만 씀 */
    'race-dragonkin': { w: [.120, .445], s: [.615, .545], free: 's' },
    /* 어인: 왼손은 이미 삼지창 → 오른손만 씀 */
    'race-merfolk': { w: [.220, .440], s: [.775, .520], free: 's' },
    'race-automaton': { w: [.140, .615], s: [.895, .585], free: 'both' },
    'race-demonkin': { w: [.120, .615], s: [.705, .545], free: 'both' },
    'elf-m': { w: [.300, .585], s: [.730, .575], free: 'both' },
    'elf-f': { w: [.315, .515], s: [.500, .470], free: 'w' },
    'dwarf-m': { w: [.120, .300], s: [.858, .545], free: 's' },
    'dwarf-f': { w: [.150, .540], s: [.820, .540], free: 'none' },
    'orc-m': { w: [.140, .560], s: [.842, .558], free: 's' },
    'orc-f': { w: [.140, .500], s: [.775, .540], free: 's' },
    /* 구미호: 오른손(화면 왼쪽)에 불 → 왼손(화면 오른쪽)만 씀 */
    'ev-gumiho': { w: [.200, .175], s: [.610, .445], free: 's' },
    /* 성인: 두 손을 모아 기도한다 → 얹지 않는다 */
    'ev-saint': { w: [.300, .450], s: [.620, .450], free: 'none' },
    /* 현자: 지팡이와 책(검 꽂힌)을 다 든다 → 얹지 않는다 */
    'ev-sage': { w: [.140, .380], s: [.720, .550], free: 'none' },
    /* 달군주: 왼손은 삼지창 → 오른손만 씀 */
    'ev-moonlord': { w: [.110, .450], s: [.700, .495], free: 's' },
    /* 화술사: 지팡이와 불꽃을 다 든다 → 얹지 않는다 */
    'ev-embersage': { w: [.160, .450], s: [.620, .470], free: 'none' },
    /* 대장장이 대가: 왼손은 망치 → 오른손만 씀 */
    'ev-forgemaster': { w: [.110, .470], s: [.790, .530], free: 's' },
    /* 명수: 왼손은 활 → 오른손만 씀 */
    'ev-sharpshooter': { w: [.075, .420], s: [.635, .545], free: 's' }
  };
  V40.artTable = ART;
  V40.artOf = function (base) { return ART[artKey(base)] || null; };

  /* 이종족·진화 그림은 무기·방패가 조금 크게 잡혀야 몸집에 맞는다 */
  var SCALE = { axe: 1.34, sword: 1.22, club: 1.22, spear: 1.14, staff: 1.14, bow: 1.14, shield: 1.32 };

  /* ── 2. V39의 손에 든 소품 계획을 이종족·진화 그림까지 넓힌다 ── */
  function planFor(base, L, im) {
    var A = V40.artOf(base);
    if (!A) return null;
    var V = V35(); if (!V || !V.PROP) return null;
    var v39 = V39(); if (!v39 || !v39.worn) return null;
    try { if (window.G && G.monster) return null; } catch (e) { }
    v39.syncLook && v39.syncLook();
    var worn = v39.worn();
    if (!worn.weapon && !worn.shield) return [];
    var out = [];
    /* 무기를 들 손: 빈손 쪽. 한 손만 비면 그 손. */
    var wSide = A.free === 'both' ? 'w' : (A.free === 'w' ? 'w' : (A.free === 's' ? 's' : null));
    var sSide = null;
    if (A.free === 'both') sSide = 's';
    var SH = (window.V39 && V39.SHAPE) || null;
    var shape = null;
    try { shape = V39_SHAPE(worn.weapon); } catch (e) { shape = null; }
    if (worn.weapon && wSide && shape) {
      var hd = A[wSide];
      out.push({
        src: shape.p, hx: hd[0], hy: hd[1],
        h: (shape.h || .3) * (SCALE[shape.p] || 1) * 1.02,
        rot: shape.rot || 0, ax: shape.ax == null ? .5 : shape.ax, ay: shape.ay == null ? .7 : shape.ay,
        mirror: true, handSide: wSide
      });
    }
    if (worn.shield && sSide) {
      var hs = A[sSide];
      out.push({
        src: V.PROP.shield, hx: hs[0], hy: hs[1] + .034, h: .170 * SCALE.shield,
        ax: .5, ay: .46, rot: -.08, mirror: true, steel: worn.shield === '강철'
      });
    }
    return out;
  }
  function V39_SHAPE(kind) {
    var S = {
      '검': { p: 'sword', h: .335, rot: .075, ax: .50, ay: .80 },
      '장검': { p: 'sword', h: .390, rot: .075, ax: .50, ay: .80 },
      '활': { p: 'bow', h: .445, rot: -.055, ax: .36, ay: .50 },
      '창': { p: 'spear', h: .550, rot: .050, ax: .50, ay: .62 },
      '지팡이': { p: 'staff', h: .475, rot: -.035, ax: .47, ay: .55 },
      '도끼': { p: 'axe', h: .252, rot: .100, ax: .58, ay: .46 },
      '몽둥이': { p: 'club', h: .230, rot: .055, ax: .50, ay: .84 }
    };
    return S[kind] || null;
  }

  /* V39의 문을 감싼다: 이종족·진화 그림이면 이 표로, 아니면 V39 그대로 */
  try {
    var W39 = window.V39;
    if (W39 && W39.propPlan && !W39.propPlan.__v40) {
      var _plan = W39.propPlan;
      W39.propPlan = function (base, L, im) {
        var p = planFor(base, L, im);
        if (!p) p = _plan.apply(this, arguments);
        /* 손으로 쥔 모습을 그리려면 어느 손인지 알아야 한다 */
        (p || []).forEach(function (it) {
          if (it && !it.handSide && !/ic-armor|ic-shield/.test(String(it.src))) it.handSide = it.handSide || 'w';
        });
        return p;
      };
      W39.propPlan.__v40 = 1;
    }
    /* v39의 needBake는 안쪽 표(PROPABLE)를 먼저 보므로, 이종족·진화 그림은 여기서 직접 판단한다 */
    if (W39 && W39.needBake && !W39.needBake.__v40) {
      var _need = W39.needBake;
      W39.needBake = function (base, L, ch) {
        try {
          var A = V40.artOf(base);
          if (A) {
            var p = planFor(base, L);
            if (p && p.length) return true;
            return false;
          }
        } catch (e) { }
        return _need.apply(this, arguments);
      };
      W39.needBake.__v40 = 1;
    }
    if (W39 && W39.propable && !W39.propable.__v40) {
      var _prop = W39.propable;
      W39.propable = function (base) {
        if (V40.artOf(base)) { try { if (window.G && G.monster) return false; } catch (e) { } return true; }
        return _prop.apply(this, arguments);
      };
      W39.propable.__v40 = 1;
    }
  } catch (e) { }

  /* ── 3. 자루를 손으로 쥔 모습: 소품 위에 그 손을 다시 덮는다 ─────
     소품(자루)을 먼저 그리고, 그 손 자리의 원본 붓그림(주먹·손가락)을
     타원으로 잘라 위에 얹는다. 자루가 손가락 안으로 들어간 것처럼 보인다. */
  var HAND_SHAPE = {
    sword: [.042, .062], 장검: [.042, .062], axe: [.040, .060], club: [.040, .060],
    spear: [.038, .058], staff: [.038, .058], bow: [.040, .058]
  };
  V40.coverHands = function (g, W, H, im, plan) {
    if (!im || !plan || !plan.length) return;
    plan.forEach(function (pp) {
      if (!pp || !pp.handSide) return;              /* 방패는 손을 덮지 않는다 */
      var k = /ic-weapon/.test(pp.src) ? 'sword' : /ic-axe/.test(pp.src) ? 'axe' : /ic-club/.test(pp.src) ? 'club'
        : /ic-spear/.test(pp.src) ? 'spear' : /ic-staff/.test(pp.src) ? 'staff' : /ic-bow/.test(pp.src) ? 'bow' : 'sword';
      var sh = HAND_SHAPE[k] || [.04, .06];
      var rx = W * sh[0], ry = H * sh[1];
      var cx = W * pp.hx, cy = H * pp.hy;
      /* 자루를 쥔 손은 쥠 자리(ay)에서 조금 위쪽에 주먹이 온다 */
      cy += ry * .12;
      g.save();
      g.beginPath();
      g.ellipse(cx, cy, rx, ry, 0, 0, 6.2832);
      g.closePath();
      g.clip();
      /* 손 주변만 살짝 밝게 해 붓그림의 명암이 살아 있게 */
      g.drawImage(im, 0, 0, W, H);
      g.restore();
    });
  };
  V40.coverPlan = function (plan) { return (plan || []).filter(function (p) { return p && p.handSide; }); };
  window.V40 = V40;
})();
