/* ── v57: 전장 변수(날씨·밤낮) · 병장기 전술 · 지도 자리표 실좌표 ──
   ?v=56이 「냉정하게 보아 남은 점」으로 남긴 것 중
     ① 지도 자리표가 상징이라는 것 — 이제 들판에 실제로 선 채집물 자리를 가리킨다.
   그리고 새로 얹는 둘:
     ② 《워테일즈》·《배틀 브라더스》식 전장 변수 — 들판의 비·눈·안개와 밤낮이
        전장에 그대로 이어져 불·번개·물의 위력, 원거리 사거리, 발놀림, 적의
        사격이 달라진다. 전장 위에 지금 무엇이 걸려 있는지 한국어 한 줄로 띄운다.
     ③ 병장기 전술 — 방패를 들고 동료와 나란히 서면 방패 벽(피해 −18%),
        창 계열을 들면 다가오는 적을 한 번 견제한다.

   자료(수치)는 src/data-v57.js 에 있고, 이 파일은 그 수치를 전장·지도에 잇는다. */
(function () {
  'use strict';
  function D() { return window.V57D || {}; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function B() { return window.UI ? UI.battle : null; }
  var V57 = window.V57 = window.V57 || {};
  V57.VER = 57;
  V57.quiet = 0;

  /* ══ 1. 전장 변수 — 들판의 날씨와 때를 그대로 안고 온다 ═══════ */
  V57.band = function () {
    var h = (window.G && G.hour !== undefined) ? G.hour : 12;
    if (h >= 5 && h < 8) return 'dawn';
    if (h >= 8 && h < 17) return 'day';
    if (h >= 17 && h < 20) return 'dusk';
    return 'night';
  };
  V57.under = function () {
    var p = (window.G && G.place) || '';
    return !!((D().UNDER || {})[p]);
  };
  V57.env = function () {
    var d = D(), ENV = d.ENV, TIME = d.TIME;
    if (!ENV || !TIME) return null;
    var under = V57.under(), band = V57.band();
    var W = under
      ? { k: 'under', n: '땅속', line: '땅속 · 날씨는 닿지 않는다', fire: 1, bolt: 1, water: 1, burn: 1, rng: 0, move: 0, heroRanged: 1, foeRanged: 1 }
      : (ENV[(window.G && G.weather) || '맑음'] || ENV['맑음']);
    var T = TIME[under ? 'night' : band] || TIME.day;
    return {
      under: under, band: under ? 'night' : band,
      wk: W.k, wn: W.n, wn_line: W.line,
      tn: T.n, tn_line: T.line,
      fire: W.fire, bolt: W.bolt, water: W.water, burn: W.burn,
      rng: (W.rng || 0) + (T.rng || 0),
      move: W.move || 0,
      heroRanged: (W.heroRanged == null ? 1 : W.heroRanged) * (T.heroRanged == null ? 1 : T.heroRanged),
      foeRanged: (W.foeRanged == null ? 1 : W.foeRanged) * (T.foeRanged == null ? 1 : T.foeRanged)
    };
  };
  V57.rangeMod = function () { var e = V57.env(); return e ? e.rng : 0; };
  V57.moveMod = function () { var e = V57.env(); return e ? e.move : 0; };
  /* 주문 원소(불·번개·물)에 날씨를 얹는다 */
  V57.elemK = function (elem) {
    var e = V57.env(); if (!e) return 1;
    if (elem === '불') return e.fire;
    if (elem === '번개') return e.bolt;
    if (elem === '물') return e.water;
    return 1;
  };
  /* 적 기술 이름에 날씨를 얹는다 */
  V57.moveK = function (n) {
    var e = V57.env(); if (!e) return 1;
    var s = String(n || ''), k = 1;
    if (/불|화염|불길|불티|용숨결/.test(s)) k *= e.fire;
    if (/번개|전격|감전|뇌전/.test(s)) k *= e.bolt;
    if (/물|파도|물결|해일/.test(s)) k *= e.water;
    return k;
  };
  V57.foeShoots = function (f, mv) {
    var n = String((mv && mv.n) || '') + ' ' + String((((f && f.moves) || [])[0] || {}).n || '');
    return /활|화살|석궁|쏜다|던진다|노래|주문|마법|불길|숨결|전격|번개/.test(n);
  };
  /* 내가 지금 '쏘는' 중인가 (붙어 있으면 칼, 떨어져 있으면 사격) */
  V57.isShot = function (b) {
    if (!b || !b.tac) return false;
    if (!(window.TAC && TAC.heroRange) || TAC.heroRange() <= 1) return false;
    var fo = b.tac.foes[b.target || 0];
    if (!fo) return false;
    return Math.abs(fo.x - b.tac.hero.x) + Math.abs(fo.y - b.tac.hero.y) > 1;
  };

  /* ══ 2. 병장기 — 방패 벽 · 창 견제 ════════════════════════ */
  V57.worn = function (slot) {
    var eq = (window.G && G.equip) || {};
    var id = eq[slot];
    return id && window.ITEMS ? (ITEMS[id] || null) : null;
  };
  V57.hasShield = function () {
    var it = V57.worn('armor');
    return !!(it && it.cat === '방패');
  };
  V57.hasSpear = function () {
    var it = V57.worn('weapon');
    if (!it) return false;
    var S = D().SPEAR || {};
    if (S.cats && S.cats.indexOf(it.cat) >= 0) return true;
    return /창|할버드|갈래창/.test(String(it.name || '') + String(it.cat || ''));
  };
  /* 방패 벽: 방패를 들었고 동료가 바로 곁에 섰다 */
  V57.wallOn = function (b) {
    if (!V57.hasShield()) return 0;
    b = b || B();
    if (!b || !b.tac) return 0;
    var h = b.tac.hero;
    for (var i = 0; i < (b.tac.allies || []).length; i++) {
      var a = b.tac.allies[i], al = (b.allies || [])[i];
      if (!al || al.hp <= 0 || al.retreated) continue;
      if (Math.abs(a.x - h.x) + Math.abs(a.y - h.y) === 1) return 1;
    }
    return 0;
  };
  V57.wallCut = function () { return ((D().SHIELD || {}).cut) || 0; };

  /* ══ 3. 전장 갈고리 ═══════════════════════════════════════ */

  /* 3-1. 눈·안개에서 발놀림이 짧아진다 */
  if (window.TAC && TAC.moveMod && !TAC.moveMod.__v57) {
    var _mm = TAC.moveMod;
    TAC.moveMod = function () {
      var r = 0;
      try { r = _mm.apply(null, arguments) || 0; } catch (e) { }
      return r + V57.moveMod();
    };
    TAC.moveMod.__v57 = 1;
  }

  /* 3-2. 주문 피해에 날씨 (btl32 의 지형 셈 위에) */
  if (window.TAC && TAC.spellMod && !TAC.spellMod.__v57) {
    var _sp = TAC.spellMod;
    TAC.spellMod = function (s, b) {
      var r = 1;
      try { r = _sp.apply(null, arguments); } catch (e) { }
      try { if (s && s.elem) r *= V57.elemK(s.elem); } catch (e) { }
      return r;
    };
    TAC.spellMod.__v57 = 1;
  }

  /* 3-3. 적의 일격 — 날씨(불·번개·물) · 밤/안개(적 사격) · 방패 벽 */
  if (window.TAC && TAC.foeHit && !TAC.foeHit.__v57) {
    var _fh = TAC.foeHit;
    TAC.foeHit = function (f, mv, dmg, target) {
      var b = B();
      if (!b || !b.tac) return _fh.apply(null, arguments);
      var e = V57.env();
      var k = 1, why = '';
      try {
        var ek = V57.moveK(mv && mv.n);
        if (Math.abs(ek - 1) > .02) {
          k *= ek;
          if (ek < 1) why = (e.wk === '비') ? '젖어서 불이 붙지 않는다' : '불기운이 약해졌다';
          else why = (e.wk === '비') ? '젖은 몸에 번개가 타고 흐른다' : '불기운이 세차다';
        }
        if (V57.foeShoots(f, mv) && Math.abs(e.foeRanged - 1) > .02) {
          k *= e.foeRanged;
          why = (e.foeRanged < 1)
            ? (e.band === 'night' ? '어둠에 가려 조준이 흐려졌다' : '안개에 조준이 흐려졌다')
            : why;
        }
      } catch (er) { }
      var wall = 0;
      try { wall = (target && target.kind === 'player') ? V57.wallOn(b) : 0; } catch (er2) { }
      if (wall) k *= (1 - V57.wallCut());
      var out = _fh.call(this, f, mv, Math.max(1, Math.round(dmg * k)), target);
      try {
        if (why && Math.abs(k - 1) > .02) pushLog(why + ' · ' + Math.round(dmg * k) + ' 피해', 'sys');
        if (wall && b.v57wall !== b.round) {
          b.v57wall = b.round;
          pushLog(((D().SHIELD || {}).line) || '방패 벽을 세웠다', 'sys');
        }
      } catch (er3) { }
      return out;
    };
    TAC.foeHit.__v57 = 1;
  }

  /* 3-4. 내 사격 — 눈·바람·안개에서 화살이 흔들린다 */
  if (window.playerDmg && !window.playerDmg.__v57) {
    var _pd = window.playerDmg;
    window.playerDmg = function () {
      var r = _pd.apply(null, arguments);
      try {
        var b = B();
        if (b && b.tac && V57.isShot(b)) {
          var e = V57.env(), k = e.heroRanged;
          if (Math.abs(k - 1) > .02) r.d = Math.max(1, Math.round(r.d * k));
        }
      } catch (er) { }
      return r;
    };
    window.playerDmg.__v57 = 1;
  }

  /* 3-5. 창 견제 — 적이 걸어와 내 옆에 닿는 순간 한 번 내지른다
     (TAC.enter 는 적이 다 걸은 뒤 next 를 부르므로, 그 next 를 감싸
      '걸어오기 전에는 멀었는데 지금 옆에 선' 적을 찾는다) */
  if (window.TAC && TAC.enter && !TAC.enter.__v57) {
    var _en = TAC.enter;
    TAC.enter = function (next) {
      var b = B();
      if (!b || !b.tac || b.done || !V57.hasSpear() || !next) return _en.apply(this, arguments);
      var before = {};
      (b.tac.foes || []).forEach(function (fo, i) {
        before[i] = Math.abs(fo.x - b.tac.hero.x) + Math.abs(fo.y - b.tac.hero.y);
      });
      var wrapped = function () {
        try { V57.spearCounter(b, before); } catch (e) { }
        try { next(); } catch (e) { }
      };
      return _en.call(this, wrapped);
    };
    TAC.enter.__v57 = 1;
  }
  V57.spearCounter = function (b, before) {
    if (!b || !b.tac || b.done) return 0;
    if (b.v57spear === b.round) return 0;          /* 한 수에 한 번 */
    var h = b.tac.hero, cand = null;
    (b.tac.foes || []).forEach(function (fo, i) {
      var f = (b.foes || [])[i];
      if (!f || f.hp <= 0 || f.panic) return;
      var d = Math.abs(fo.x - h.x) + Math.abs(fo.y - h.y);
      if (d !== 1) return;
      var was = before[i] == null ? 9 : before[i];
      if (was <= 1) return;                        /* 이미 붙어 있던 적은 견제 대상이 아니다 */
      if (!cand || was > cand.was) cand = { i: i, f: f, was: was };
    });
    if (!cand) return 0;
    b.v57spear = b.round;
    var keep = b.target;
    try {
      b.target = cand.i;
      var base = window.playerDmg ? playerDmg() : { d: 4 };
      var dmg = Math.max(1, Math.round(base.d * (((D().SPEAR || {}).power) || .55)));
      hurtFoe(dmg);
      pushLog(((D().SPEAR || {}).line) || '창을 내질러 견제했다', 'me');
      pushLog('『' + cand.f.name + '』' + jp(cand.f.name, '이') + ' ' + dmg + ' 피해를 입었다', 'me');
      if (window.aliveFoes && !aliveFoes().length) { try { winBattle(); } catch (e) { } }
    } catch (e) { } finally { b.target = keep; }
    try { render(); } catch (e) { }
    return 1;
  };

  /* 3-6. 전장 위 안내 띠 + 병장기 표식 */
  if (window.TAC && TAC.afterLayout && !TAC.afterLayout.__v57) {
    var _al = TAC.afterLayout;
    TAC.afterLayout = function (sc, b) {
      try { _al.apply(null, arguments); } catch (e) { }
      try { V57.paintEnv(sc, b); } catch (e) { }
    };
    TAC.afterLayout.__v57 = 1;
  }
  V57.paintEnv = function (sc, b) {
    if (!sc || !b) return;
    var box = sc.querySelector('.btl2 .btlfieldin');
    if (!box) return;
    var old = box.querySelector('.btlenv');
    if (old) old.parentNode.removeChild(old);
    if (b.done) return;
    var e = V57.env();
    if (!e) return;
    var el = document.createElement('div');
    el.className = 'btlenv';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML =
      '<i class="wx ' + esc(e.wk) + '">' + esc(e.wn_line) + '</i>' +
      '<i class="tm ' + esc(e.band) + '">' + esc(e.tn_line) + '</i>';
    box.appendChild(el);
    /* 지금 얻는 이로움에 병장기 표식을 얹는다 */
    var st = sc.querySelector('.btl2 .tacstat');
    if (st) {
      Array.prototype.forEach.call(st.querySelectorAll('.v57chip'), function (n) { n.parentNode.removeChild(n); });
      var add = '';
      if (V57.wallOn(b)) add += '<i class="on wall v57chip">' + esc(((D().SHIELD || {}).wallChip) || '방패 벽') + '</i>';
      if (V57.hasSpear()) add += '<i class="on spear v57chip">' + esc(((D().SPEAR || {}).chip) || '창 견제 준비') + '</i>';
      if (add) st.insertAdjacentHTML('beforeend', add);
    }
  };

  /* ══ 3-7. 새 그림에 맞춘 키 보정 (V53D.GATHER 를 이 판에서 덮어쓴다) ══ */
  V57.fixProps = function () {
    var g = (window.V53D && V53D.GATHER) || {}, fx = D().PROPFIX || {}, n = 0;
    for (var rid in fx) {
      var G0 = g[rid]; if (!G0 || !G0.props) continue;
      for (var k in fx[rid]) {
        if (!G0.props[k]) continue;
        G0.props[k].h = fx[rid][k]; n++;
      }
    }
    return n;
  };
  V57.fixProps();
  setTimeout(function () { try { V57.fixProps(); } catch (e) { } }, 0);

  /* ══ 4. 지도 채집물 자리표 — 들판의 실제 좌표로 ═════════════
     huntfield 는 지도 좌표를 (x/360*W, (330-y)/330*H) 로 들판에 옮긴다.
     gatherSpots 는 (지역·W·H·roadX) 만으로 정해지는 값이라, 같은 셈을 여기서
     되풀이하면 들판에 실제로 서는 자리를 그대로 얻는다. 그 자리를 도로
     지도 좌표로 옮겨 자리표를 세우면, 지도에서 짚는 자리와 들판에서 걷어
     캐는 자리가 같은 곳이 된다. */
  function roadXOf(W, H) {
    return function (y) { return W * 0.5 + Math.sin(y / H * 3.14) * W * 0.1; };
  }
  V57.fieldProps = function (region) {
    if (!(window.V53 && V53.gatherSpots)) return [];
    var F = D().FIELD || { W: 112, H: 112 };
    try { return V53.gatherSpots(region, F.W, F.H, roadXOf(F.W, F.H)) || []; } catch (e) { return []; }
  };
  V57.toMap = function (x, y) {
    var F = D().FIELD || { W: 112, H: 112, mapW: 360, mapH: 330 };
    return {
      x: Math.round(clamp(x / F.W * F.mapW, 8, F.mapW - 6)),
      y: Math.round(clamp(F.mapH - y / F.H * F.mapH, 8, F.mapH - 6))
    };
  };
  V57.toField = function (mx, my) {
    var F = D().FIELD || { W: 112, H: 112, mapW: 360, mapH: 330 };
    return { x: mx / F.mapW * F.W, y: (F.mapH - my) / F.mapH * F.H };
  };
  /* 채집물 갈래마다 들판에서 가장 먼저 서는 자리 하나 */
  V57.kindSpots = function (region) {
    var out = {}, sp = V57.fieldProps(region);
    sp.forEach(function (s) { if (!out[s.kind]) out[s.kind] = s; });
    return out;
  };
  /* 지도 자리표를 실제 좌표로 옮긴다 (v56 의 자리표를 그 자리에서 고친다) */
  V57.alignSpots = function (m, region) {
    if (!m || !m.spots || !region) return m;
    var kinds = V57.kindSpots(region), F = D().FIELD || { W: 112, H: 112 };
    m.spots.forEach(function (p) {
      if (p.k === 'prop' && p.id && kinds[p.id]) {
        var q = V57.toMap(kinds[p.id].x, kinds[p.id].y);
        p.x = q.x; p.y = q.y; p.field = { x: Math.round(kinds[p.id].x * 10) / 10, y: Math.round(kinds[p.id].y * 10) / 10 };
      } else if (p.k === 'wood') {
        var w = V57.toMap(F.W * (F.wood ? F.wood[0] : .78), F.H * (F.wood ? F.wood[1] : .34));
        p.x = w.x; p.y = w.y;
      } else if (p.k === 'fish') {
        var f2 = V57.toMap(F.W * (F.fish ? F.fish[0] : .78), F.H * (F.fish ? F.fish[1] : .22));
        p.x = f2.x; p.y = f2.y;
      }
    });
    return m;
  };
  if (window.huntMapOf && !window.huntMapOf.__v57) {
    var _hm = window.huntMapOf;
    window.huntMapOf = function (region) {
      var m = _hm.apply(null, arguments);
      try { V57.alignSpots(m, region || (window.G && G.place)); } catch (e) { }
      return m;
    };
    window.huntMapOf.__v57 = 1;
  }

  /* ══ 5. 검사에 답한다 ════════════════════════════════════ */
  V57.facts = function () {
    var b = B();
    var e = V57.env();
    return {
      on: !!(window.V57D && V57D.ENV) && !!(window.V57D && V57D.FIELD),
      ver: V57.VER,
      weather: (window.G && G.weather) || null,
      band: V57.band(), under: V57.under(),
      env: e, shield: V57.hasShield(), spear: V57.hasSpear(),
      wall: b ? V57.wallOn(b) : 0,
      mystic: !!V57.bridge,
      tower: { spearCats: (D().SPEAR || {}).cats || [], shieldCut: ((D().SHIELD || {}).cut) || 0 }
    };
  };
  /* 검사용: 지도 자리표 ↔ 들판 채집물의 거리 (m) */
  V57.mapSpotFacts = function (region) {
    var m = window.huntMapOf ? huntMapOf(region) : null;
    if (!m) return { ok: 0, spots: [] };
    var kinds = V57.kindSpots(region), out = [];
    (m.spots || []).forEach(function (p) {
      if (p.k !== 'prop' || !p.id) return;
      var f = V57.toField(p.x, p.y), k = kinds[p.id];
      out.push({
        id: p.id, name: p.name, map: [p.x, p.y],
        field: [Math.round(f.x * 10) / 10, Math.round(f.y * 10) / 10],
        real: k ? [Math.round(k.x * 10) / 10, Math.round(k.y * 10) / 10] : null,
        d: k ? Math.round(Math.hypot(f.x - k.x, f.y - k.y) * 10) / 10 : -1
      });
    });
    return { ok: 1, spots: out };
  };
  window.V57 = V57;
})();
