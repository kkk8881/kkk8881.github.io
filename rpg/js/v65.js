/* ── v65: 근접 타격감 · 전장 위 자세 ──────────────────────────────
   《워테일즈》·《배틀 브라더스》의 손맛을 한 단계 더 끌어올린다.

   ① 무기마다 다른 칼날 호 — ?v=62는 검·도끼·창·둔기가 모두 같은 반원 호
      하나를 그렸다. 이제
        검   : 넓고 얇은 초승달 호 (빠르게 지나간다)
        도끼 : 크고 두꺼운 호가 위에서 내려찍는다 (주황빛 번짐)
        둔기 : 짧고 무거운 호 + 내려앉는 충격 고리
        창   : 곧게 내미는 빛줄기 + 창끝 (길다)
        단검 : 짧고 빠른 찌르기
      한 줄 기록도 무기 갈래에 맞춰 바뀐다
        '검을 휘둘렀다!' '도끼를 내리쳤다!' '창으로 찔렀다!' '둔기를 후려쳤다!' …
      맞는 쪽을 향한 방향(왼쪽/오른쪽)도 치이는 쪽에서 칼이 들어오게 뒤집는다.

   ② 맞은 대상의 짧은 움찔거림 — 지금까지 맞은 쪽은 아무 흔들림이 없었다.
      맞은 쪽이 치이는 방향으로 5px 밀렸다가(0.22초) 돌아오고, 그 순간 그림이
      짧게 밝아진다(hit flash). 적이 나·동료를 칠 때도 각자 몸이 움찔한다.
      *(v62의 연출 조각과 같은 층(.btlcam)의 FX 엔진을 빌려 쓴다 — 판이 다시
        짜여도 조각이 한 프레임 비지 않는다 v64 그대로)*

   ③ 전장 위 자세가 '글자 딱지 없이' 몸으로 읽히게 (v61 정돈 원칙 유지)
      · 적의 '방패 올림' — 지금은 체력 막대 옆 5px 빛점 하나뿐이었다.
        가슴 앞에 푸른 방패 면(반투명)이 서서 숨쉬듯 밝아지고 몸둘레가 푸르게 번진다.
      · 나의 '창벽' — 지금은 감춰진 아래 띠에만 있어 전장에서는 보이지 않았다.
        든 창이 몸 곁에 곧게 서고 창끝에 찬 빛이 돈다. (방패 올림·겨루기도 같은 결)
      · 적의 '차례 미룸' 빛점은 조금 키워(5→7px) 읽히게 한다.
      글자·이름표는 새로 붙이지 않는다.

   ④ v65 검사용: V65.facts(), V65.listArc(), V65.stanceFacts()
*/
(function () {
  'use strict';
  var V65 = window.V65 = window.V65 || {};
  V65.VER = 65;
  function D() { return window.V65D || {}; }
  function B() { return window.UI ? UI.battle : null; }
  function V62() { return window.V62 || null; }
  function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function scr() { return document.getElementById('screen'); }

  /* ══ 0. 무기 갈래 → 한 줄 · 호 ═══════════════════════════════ */
  var VERB = {
    '검': '검을 휘둘렀다!', '도끼': '도끼를 내리쳤다!', '창': '창으로 찔렀다!',
    '둔기': '둔기를 후려쳤다!', '단검': '단검으로 찔렀다!', '지팡이': '지팡이를 내리쳤다!',
    '활': '휘둘러 쳤다!'
  };
  var VERB2CAT = {
    '검을 휘둘렀다': '검', '도끼를 내리쳤다': '도끼', '창으로 찔렀다': '창',
    '둔기를 후려쳤다': '둔기', '단검으로 찔렀다': '단검', '지팡이를 내리쳤다': '지팡이', '휘둘러 쳤다': '활'
  };
  /* 모든 무기의 기본 일격 한 줄 (v58battle·v62가 같은 규칙을 쓴다) */
  V65.verbRe = /^(검을 휘둘렀다|도끼를 내리쳤다|창으로 찔렀다|둔기를 후려쳤다|단검으로 찔렀다|지팡이를 내리쳤다|휘둘러 쳤다)! (.+?)에게 ([\d,]+) 피해/;

  V65.heroCat = function () {
    try { if (window.V58 && V58.wcat) { var c = V58.wcat(); if (c) return c; } } catch (e) { }
    return '검';
  };
  V65.hitVerb = function () {
    var c = V65.heroCat();
    return VERB[c] || VERB['검'];
  };
  function allyCat(a) {
    var nm = String((a && a.name) || '');
    var role = '';
    try { if (window.COMPS && a && a.id && COMPS[a.id]) role = String(COMPS[a.id].role || ''); } catch (e) { }
    var s = nm + ' ' + role;
    if (/대장장이|곤/.test(s)) return '둔기';
    if (/밀수|카일/.test(s)) return '단검';
    if (/비술|사제|아린|담월/.test(s)) return '지팡이';
    if (/약초|궁|사냥/.test(s)) return '검';
    return '검';
  }
  V65.allyCat = allyCat;

  /* ══ 1. 무기별 칼날 호 ══════════════════════════════════════ */
  function svgEl(tag, attrs) {
    var e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  /* v62 의 FX 엔진이 부른다 (V62.slash → 여기) */
  V65.slash = function (p, opt) {
    if (!p) return 0;
    opt = opt || {};
    var V = V62(); if (!V || !V.addFx) return 0;
    var ctx = V65._ctx || null;
    var cat = opt.cat || (ctx && ctx.cat) || V65.heroCat();
    var dir = opt.dir || (ctx && ctx.dir) || 1;
    var A = D().ARC || {};
    var cfg = A[cat] || A['검'] || { kind: 'arc', r: 30, w: 3, life: .26 };
    var life = cfg.life || .26;
    if (opt.crit) life *= 1.12;
    V.addFx({ k: 'v65slash', p: p, cfg: cfg, cat: cat, dir: dir, crit: !!opt.crit, life: life });
    COUNT.slash++;
    return 1;
  };
  var COUNT = { slash: 0, flinch: 0, guard: 0, wall: 0 };

  /* v62.makeDom 에서 넘어옴 — 조각을 직접 만든다 */
  V65.makeDom = function (o) {
    o.els = [];
    if (o.k !== 'v65slash') return;
    var V = V62(); if (!V || !V.fxAttach) return;
    var cfg = o.cfg || {};
    var root = svgEl('svg', {
      'class': 'v65arc k-' + (cfg.kind || 'arc') + (o.crit ? ' crit' : ''),
      width: 160, height: 160, viewBox: '-80 -80 160 160', 'aria-hidden': 'true'
    });
    /* viewBox 가운데(0,0)가 대상 가슴 자리(o.p)에 오도록 반크기만큼 되민다 */
    root.style.cssText = 'position:absolute;left:0;top:0;margin-left:-80px;margin-top:-80px;overflow:visible;will-change:transform,opacity';
    if (cfg.kind === 'thrust') {
      /* 곧게 내미는 창·단검 — 꼬리에서 창끝으로 빛줄기 */
      var L = cfg.len || 46, w = cfg.w || 3;
      root.appendChild(svgEl('line', { x1: -L, y1: 0, x2: 8, y2: 0, stroke: cfg.glowc || 'rgba(255,220,170,.5)', 'stroke-width': w * 4.2, 'stroke-linecap': 'round', opacity: .6 }));
      root.appendChild(svgEl('line', { x1: -L, y1: 0, x2: 4, y2: 0, stroke: cfg.c || '#fff2cf', 'stroke-width': w, 'stroke-linecap': 'round' }));
      root.appendChild(svgEl('polygon', { points: '15,0 2,-' + (w * 1.9) + ' 2,' + (w * 1.9), fill: '#fffdf3' }));
      root.appendChild(svgEl('line', { x1: -L * .8, y1: 0, x2: 2, y2: 0, stroke: '#ffffff', 'stroke-width': Math.max(1, w * .4), 'stroke-linecap': 'round', opacity: .92 }));
      o.el = V.fxAttach(o, root);
      o.L = L;
      return;
    }
    /* 휘두르는 호 — 굵은 번짐 + 본 줄 + 흰 심. 그리는 대로(획이 그어지며) 나타난다 */
    var R = cfg.r || 30;
    var a0 = (cfg.a0 == null ? -78 : cfg.a0) * Math.PI / 180;
    var a1 = (cfg.a1 == null ? 52 : cfg.a1) * Math.PI / 180;
    var x0 = Math.cos(a0) * R, y0 = Math.sin(a0) * R, x1 = Math.cos(a1) * R, y1 = Math.sin(a1) * R;
    var d = 'M ' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A ' + R + ' ' + R + ' 0 0 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1);
    var g1 = svgEl('path', { d: d, fill: 'none', stroke: cfg.glowc || 'rgba(255,210,150,.5)', 'stroke-width': (cfg.w || 3) * (cfg.glow || 3.2), 'stroke-linecap': 'round', opacity: .62 });
    var g2 = svgEl('path', { d: d, fill: 'none', stroke: cfg.c || '#fff2cf', 'stroke-width': (cfg.w || 3), 'stroke-linecap': 'round' });
    var g3 = svgEl('path', { d: d, fill: 'none', stroke: '#fffdf5', 'stroke-width': Math.max(1, (cfg.w || 3) * .38), 'stroke-linecap': 'round', opacity: .95 });
    root.appendChild(g1); root.appendChild(g2); root.appendChild(g3);
    if (cfg.ring) {
      o.ringEl = svgEl('circle', { cx: 0, cy: 8, r: 8, fill: 'none', stroke: 'rgba(255,236,208,.9)', 'stroke-width': 2, opacity: 0 });
      root.appendChild(o.ringEl);
    }
    o.el = V.fxAttach(o, root);
    o.paths = [g1, g2, g3];
    o.arcLen = R * Math.abs(a1 - a0);
    o.dir = o.dir || 1;
    for (var i = 0; i < o.paths.length; i++) {
      o.paths[i].setAttribute('stroke-dasharray', o.arcLen.toFixed(1));
      o.paths[i].setAttribute('stroke-dashoffset', o.arcLen.toFixed(1));
    }
  };

  /* v62.place 에서 넘어옴 — 매 프레임 자리·기울기·투명도 */
  V65.place = function (o, u) {
    if (o.k !== 'v65slash' || !o.el) return;
    var cfg = o.cfg || {}, dir = o.dir || 1, crit = o.crit ? 1 : 0;
    var op = u < .5 ? 1 : Math.max(0, 1 - (u - .5) / .5);
    var sc = crit ? 1.14 : 1;
    if (cfg.kind === 'thrust') {
      var prog = Math.min(1, u / .5);
      var slide = (-18 + prog * 26) * dir;
      var s1 = (0.9 + prog * .16) * sc;
      o.el.style.transform = 'translate(' + (o.p.x + slide).toFixed(1) + 'px,' + o.p.y.toFixed(1) + 'px) scale(' + dir + ',' + s1.toFixed(3) + ')';
      o.el.style.opacity = op.toFixed(3);
      return;
    }
    var p2 = Math.min(1, u / .5);
    for (var i = 0; i < (o.paths || []).length; i++) {
      o.paths[i].setAttribute('stroke-dashoffset', (o.arcLen * (1 - p2)).toFixed(1));
    }
    var r0 = cfg.r0 == null ? -8 : cfg.r0, r1 = cfg.r1 == null ? 10 : cfg.r1;
    var rot = r0 + (r1 - r0) * u;
    var s0 = cfg.s0 == null ? .86 : cfg.s0, sEnd = cfg.s1 == null ? 1.08 : cfg.s1;
    var grow = s0 + (sEnd - s0) * Math.min(1, u * 1.25);
    var dy = (cfg.dy || 0) * u;
    var s2 = grow * sc;
    o.el.style.transform = 'translate(' + o.p.x.toFixed(1) + 'px,' + (o.p.y + dy).toFixed(1) + 'px) scale(' + (dir * s2).toFixed(3) + ',' + s2.toFixed(3) + ') rotate(' + rot.toFixed(1) + 'deg)';
    o.el.style.opacity = op.toFixed(3);
    if (o.ringEl) {
      var ru = Math.max(0, (u - .18) / .82);
      o.ringEl.setAttribute('r', (8 + ru * 28).toFixed(1));
      o.ringEl.setAttribute('opacity', (ru > 0 ? Math.max(0, (1 - ru) * .9) : 0).toFixed(2));
    }
  };

  /* ══ 2. 맞은 대상의 짧은 움찔거림 ═══════════════════════════ */
  var FL = [], FID = 0;
  function unitElOf(sc, kind, i) {
    if (!sc) return null;
    if (kind === 'me') return sc.querySelector('.btl2 .bunits .unit.me');
    if (kind === 'foe') return sc.querySelectorAll('.btl2 .bunits .unit.foe')[i] || null;
    return sc.querySelectorAll('.btl2 .bunits .unit.ally:not(.me)')[i] || null;
  }
  V65.flinch = function (kind, i, dir, delay) {
    var F = D().FLINCH || {};
    /* ?v=66: 칼날 호가 닿을 무렵에 맞은 몸이 움찔하도록 살짝 늦춘다.
       Class 는 곧바로 붙여(검사·다시 그리기에서 잃지 않게) CSS 애니메이션만
       delay 만큼 기다린다. */
    var dl = Math.max(0, Math.round(delay || 0));
    var rec = { id: ++FID, kind: kind, i: i || 0, dir: (dir < 0 ? -1 : 1), t0: now(),
      delay: dl, ms: dl + (F.ms || 220) };
    FL.push(rec);
    COUNT.flinch++;
    V65.applyFlinch();
    try { setTimeout(function () { try { V65.applyFlinch(); } catch (e) { } }, rec.ms + 30); } catch (e) { }
    return rec.id;
  };
  V65.applyFlinch = function () {
    var b = B(); if (!b || !b.tac) return 0;
    var sc = scr(); if (!sc) return 0;
    var t = now(), n = 0, keep = [], F = D().FLINCH || {};
    for (var k = 0; k < FL.length; k++) {
      var f = FL[k], u = unitElOf(sc, f.kind, f.i);
      var el = t - f.t0;
      if (el >= f.ms) { if (u) { u.classList.remove('v65flinch'); u.style.removeProperty('--v65del'); u.style.removeProperty('--v65hitDelay'); } continue; }
      keep.push(f);
      if (!u) continue;
      if (u.__v65f === f.id) continue;              /* 같은 상자에 이미 붙어 있다 */
      if (u.classList.contains('v65flinch')) { u.classList.remove('v65flinch'); try { void u.offsetWidth; } catch (e) { } }
      u.style.setProperty('--v65kx', (f.dir * (F.px || 5)).toFixed(1) + 'px');
      u.style.setProperty('--v65kr', (f.dir * (F.deg || 2.6)).toFixed(2) + 'deg');
      var dl = f.delay || 0, rem = Math.max(0, dl - el), past = Math.max(0, el - dl);
      u.style.setProperty('--v65del', '-' + Math.round(past) + 'ms');
      u.style.setProperty('--v65hitDelay', Math.round(rem) + 'ms');
      u.classList.add('v65flinch');
      try { u.__v65f = f.id; } catch (e2) { }
      n++;
    }
    FL = keep;
    return n;
  };
  V65.flinchFacts = function () {
    var sc = scr(), b = B();
    var out = { active: FL.length, count: COUNT.flinch, units: [] };
    if (!sc || !b) return out;
    var us = sc.querySelectorAll('.btl2 .bunits .unit.v65flinch');
    for (var i = 0; i < us.length; i++) {
      var fw = us[i].querySelector('.figwrap');
      var tf = fw ? getComputedStyle(fw).transform : '';
      var im = us[i].querySelector('img.fig');
      var cf = im ? getComputedStyle(im).animationName : '';
      var cd = im ? getComputedStyle(im).animationDelay : '';
      out.units.push({ cls: us[i].className, tf: tf, imgAnim: cf, imgDelay: cd,
        hitDelay: us[i].style.getPropertyValue('--v65hitDelay') });
    }
    return out;
  };

  /* ══ 3. 기록을 읽어 — 무기 갈래 넘기기 · 움찔 붙이기 ════════ */
  function ptOf(fn, a, b) { try { return fn ? fn(a) : null; } catch (e) { return null; } }
  function plan65(s) {
    var b = B(); if (!b || !b.tac || b.done) return null;
    var V = V62(); if (!V || !V.foeByName) return null;
    var m;
    /* ① 내 기본 일격 — 무기마다 다른 한 줄 */
    if ((m = V65.verbRe.exec(s))) {
      var fi = V.foeByName(m[2]);
      if (fi < 0) return null;
      var cat = VERB2CAT[m[1]] || V65.heroCat();
      var hp = ptOf(V.heroPt), fp = ptOf(V.foePt, fi);
      var dir = (hp && fp) ? (fp.x >= hp.x ? 1 : -1) : 1;
      return { kind: 'heroHit', fi: fi, cat: cat, dir: dir, crit: /급소/.test(s) };
    }
    /* ② 동료의 일격 — '세린의 공격! …에게' */
    if ((m = /^(.+?)의 공격! (.+?)에게 ([\d,]+) 피해/.exec(s))) {
      var ai = V.allyByName ? V.allyByName(m[1]) : -1, fi2 = V.foeByName(m[2]);
      if (ai >= 0 && fi2 >= 0) {
        var ap = ptOf(V.allyPt, ai), fp2 = ptOf(V.foePt, fi2);
        var dir2 = (ap && fp2) ? (fp2.x >= ap.x ? 1 : -1) : 1;
        var a2 = (b.allies || [])[ai];
        return { kind: 'allyHit', form: 'of', ai: ai, fi: fi2, cat: allyCat(a2), dir: dir2, crit: /급소/.test(s) };
      }
      return null;
    }
    /* ②-b 동료가 직접 누른 일격 — '카일이 산적 1을 공격했다 · 14 피해' */
    if ((m = /^(.+?)(?:이|가) (.+?)(?:을|를) 공격했다 · ([\d,]+) 피해/.exec(s))) {
      var ai3 = V.allyByName ? V.allyByName(m[1]) : -1, fi3 = V.foeByName(m[2]);
      if (ai3 >= 0 && fi3 >= 0) {
        var ap3 = ptOf(V.allyPt, ai3), fp3 = ptOf(V.foePt, fi3);
        var dir3 = (ap3 && fp3) ? (fp3.x >= ap3.x ? 1 : -1) : 1;
        var a3 = (b.allies || [])[ai3];
        return { kind: 'allyHit', form: 'i', ai: ai3, fi: fi3, cat: allyCat(a3), dir: dir3, crit: /급소/.test(s) };
      }
      return null;
    }
    /* ③ 적이 나를 침 — '산적의 칼! 7 피해를 입었다.' */
    if ((m = /^(.+?)의 (.+?)! ([\d,]+) 피해를 입었다/.exec(s))) {
      var fi4 = V.foeByName(m[1]); if (fi4 < 0) return null;
      var ap4 = ptOf(V.foePt, fi4), hp4 = ptOf(V.heroPt);
      var dir4 = (ap4 && hp4) ? (hp4.x >= ap4.x ? 1 : -1) : 1;
      return { kind: 'foeHitMe', fi: fi4, dir: dir4, melee: !/활|화살|석궁|쇠뇌|주문|마법|숨결|노래|전격|번개/.test(m[2]) };
    }
    /* ④ 적이 동료를 침 — '산적의 칼! 세린이 5 피해를 입었다.' */
    if ((m = /^(.+?)의 (.+?)! (.+?)(?:이|가) ([\d,]+) 피해를 입었다/.exec(s))) {
      var fi5 = V.foeByName(m[1]), ai5 = V.allyByName ? V.allyByName(m[3]) : -1;
      if (fi5 < 0 || ai5 < 0) return null;
      var ap5 = ptOf(V.foePt, fi5), al5 = ptOf(V.allyPt, ai5);
      var dir5 = (ap5 && al5) ? (al5.x >= ap5.x ? 1 : -1) : 1;
      return { kind: 'foeHitAlly', fi: fi5, ai: ai5, dir: dir5, melee: !/활|화살|석궁|쇠뇌|주문|마법|숨결|노래|전격|번개/.test(m[2]) };
    }
    return null;
  }
  function meleeHitDelay(cat, crit) {
    var D65 = D(), A = D65.ARC || {};
    var cfg = A[cat] || A['검'] || { life: .26 };
    var life = cfg.life || .26; if (crit) life *= 1.12;
    var k = (window.V66D && V66D.MELEE_DELAY_K) || 0.38;
    var lo = (window.V66D && V66D.MELEE_DELAY_MIN) || 45;
    var hi = (window.V66D && V66D.MELEE_DELAY_MAX) || 95;
    return Math.max(lo, Math.min(hi, Math.round(life * 1000 * k)));
  }
  V65.meleeHitDelay = meleeHitDelay;
  function after65(ctx) {
    if (!ctx) return;
    var b = B(); if (!b || !b.tac || b.done) return;
    if (ctx.kind === 'heroHit' || ctx.kind === 'allyHit') {
      if (ctx.kind === 'allyHit' && ctx.form === 'i') {
        /* v62는 이 꼴의 기록에 호를 붙이지 않는다 — 여기서 직접 */
        var fp = ptOf(V62().foePt, ctx.fi);
        if (fp) V65.slash(fp, { cat: ctx.cat, dir: ctx.dir, crit: ctx.crit });
      }
      if (ctx.fi >= 0) V65.flinch('foe', ctx.fi, ctx.dir, meleeHitDelay(ctx.cat, ctx.crit));
      return;
    }
    var fdelay = (window.V66D && V66D.MELEE_FOE_DELAY) || 70;
    if (ctx.kind === 'foeHitMe') { if (ctx.melee) V65.flinch('me', 0, ctx.dir, fdelay); return; }
    if (ctx.kind === 'foeHitAlly') { if (ctx.melee) V65.flinch('ally', ctx.ai, ctx.dir, fdelay); return; }
  }

  var _push = window.pushLog;
  if (_push && !_push.__v65) {
    window.pushLog = function (t, c) {
      var s = String(t || ''), ctx = null;
      try { ctx = plan65(s); } catch (e) { ctx = null; }
      V65._ctx = ctx;
      var r;
      try { r = _push.apply(this, arguments); } finally { V65._ctx = null; }
      try { after65(ctx); } catch (e2) { }
      return r;
    };
    window.pushLog.__v65 = 1;
  }

  /* ══ 4. 전장 위 자세 표시 — 글자 딱지 없이 몸으로 ════════════ */
  V65.paintStance = function (sc, b) {
    b = b || B(); if (!b || !b.tac) return 0;
    sc = sc || scr(); if (!sc) return 0;
    var n = 0;
    var me = sc.querySelector('.btl2 .bunits .unit.me');
    if (me) {
      var s = b.v58 || {};
      var setc = function (cls, v) { if (me.classList.contains(cls) !== !!v) me.classList.toggle(cls, !!v); if (v) n++; };
      setc('v65wall', s.wall);
      setc('v65guard', s.guard);
      setc('v65parry', s.parry);
      try {
        var h = b.tac.hero, tf = b.tac.foes[b.target || 0];
        me.style.setProperty('--v65wd', (tf && tf.x < h.x) ? '-1' : '1');
      } catch (e) { }
    }
    var foes = sc.querySelectorAll('.btl2 .bunits .unit.foe');
    (b.foes || []).forEach(function (f, i) {
      var u = foes[i]; if (!u) return;
      var fo = b.tac.foes[i], h2 = b.tac.hero;
      if (fo && h2) u.style.setProperty('--v65gx', (h2.x < fo.x ? '-1' : '1'));
      var g = !!(f && f.hp > 0 && f.v59 && f.v59.guard && (f.shieldHp || 0) > 0);
      if (g) n++;
    });
    return n;
  };
  V65.stanceFacts = function () {
    var b = B(), sc = scr();
    var out = { me: {}, foes: [], v61: {} };
    if (!b || !sc || !b.tac) return out;
    var me = sc.querySelector('.btl2 .bunits .unit.me');
    if (me) {
      var fw = me.querySelector('.figwrap');
      var cs = fw ? getComputedStyle(fw, '::before') : null;
      out.me = { cls: me.className, before: cs ? cs.content : '', w: cs ? cs.width : '', h: cs ? cs.height : '',
        anim: cs ? cs.animationName : '', wall: !!(b.v58 && b.v58.wall), guard: !!(b.v58 && b.v58.guard) };
    }
    var us = sc.querySelectorAll('.btl2 .bunits .unit.foe');
    for (var i = 0; i < (b.foes || []).length; i++) {
      var u = us[i]; if (!u) continue;
      var f = b.foes[i], fw2 = u.querySelector('.figwrap');
      var c2 = fw2 ? getComputedStyle(fw2, '::before') : null;
      if (f.hp <= 0) continue;
      out.foes.push({ i: i, name: f.shortName || f.name, cls: String(u.className), guard: !!(f.v59 && f.v59.guard && (f.shieldHp || 0) > 0),
        before: c2 ? c2.content : '', w: c2 ? c2.width : '', h: c2 ? c2.height : '', anim: c2 ? c2.animationName : '',
        dotW: (function () { var ub = u.querySelector('.ubars'); return ub ? getComputedStyle(ub, '::after').width : ''; })() });
    }
    /* v61 정돈 — 글자 딱지·이름표는 여전히 감춰져 있어야 한다 */
    try {
      var est = sc.querySelector('.btl2 .unit .v59est');
      out.v61.estShown = est ? (getComputedStyle(est).visibility !== 'hidden' && getComputedStyle(est).opacity !== '0') : false;
      var nm = sc.querySelector('.btl2 .btlnames .unm');
      out.v61.nameShown = nm ? (getComputedStyle(nm).visibility !== 'hidden' && getComputedStyle(nm).opacity !== '0') : false;
      var ts = sc.querySelector('.btl2 .tacstat');
      out.v61.tacstatShown = ts ? (getComputedStyle(ts).opacity !== '0' && getComputedStyle(ts).display !== 'none') : false;
    } catch (e) { }
    return out;
  };

  /* ══ 5. 화면 갈고리 ══════════════════════════════════════════ */
  if (window.render && !window.render.__v65) {
    var _r = window.render;
    window.render = function () {
      var out = _r.apply(this, arguments);
      try { V65.applyFlinch(); } catch (e) { }
      try { V65.paintStance(); } catch (e2) { }
      return out;
    };
    window.render.__v65 = 1;
  }
  if (window.TAC && TAC.afterLayout && !TAC.afterLayout.__v65) {
    var _al = TAC.afterLayout;
    TAC.afterLayout = function (sc, b) {
      var r = _al.apply(this, arguments);
      try { V65.paintStance(sc, b); } catch (e) { }
      return r;
    };
    TAC.afterLayout.__v65 = 1;
  }

  /* ══ 6. 검사·캡처용 ═════════════════════════════════════════ */
  V65.facts = function () {
    var sc = scr();
    var arcs = [];
    if (sc) {
      var es = sc.querySelectorAll('.btl2 .btlcam .v65arc');
      for (var i = 0; i < es.length; i++) {
        var r = es[i].getBoundingClientRect();
        var lr = sc.querySelector('.btl2 .btlcam');
        var l = lr ? lr.getBoundingClientRect() : { left: 0, top: 0 };
        arcs.push({ cls: es[i].getAttribute('class'), x: Math.round(r.left + r.width / 2 - l.left), y: Math.round(r.top + r.height / 2 - l.top),
          w: Math.round(r.width), h: Math.round(r.height), op: es[i].style.opacity });
      }
    }
    var fx = null; try { fx = V62() && V62().facts ? V62().facts() : null; } catch (e) { }
    var pos = [];
    try {
      var fl = V62().fxList ? V62().fxList() : [];
      for (var j = 0; j < fl.length; j++) if (fl[j] && fl[j].k === 'v65slash') pos.push([Math.round(fl[j].p.x), Math.round(fl[j].p.y), fl[j].cat, fl[j].dir, fl[j].life]);
    } catch (e2) { }
    return { ver: 65, on: !!(window.V65D), cat: V65.heroCat(), verb: V65.hitVerb(), count: COUNT,
      active: fx ? fx.active : 0, kinds: fx ? fx.fx : [], arcs: arcs, pos: pos, flinch: FL.length };
  };
  V65.reset = function () {
    COUNT = { slash: 0, flinch: 0, guard: 0, wall: 0 };
    FL = [];
    try { var sc = scr(); if (sc) Array.prototype.forEach.call(sc.querySelectorAll('.unit.v65flinch'), function (u) { u.classList.remove('v65flinch'); }); } catch (e) { }
  };
  /* 검사가 무기 갈래를 바꿔 가며 호를 부른다 (무기 이름으로 바꾸려면 바깥에서 G.equip.weapon) */
  V65.demo = function (cat, crit) {
    var b = B(); if (!b || !b.tac) return 0;
    var V = V62(); if (!V) return 0;
    var fp = ptOf(V.foePt, b.target || 0) || ptOf(V.heroPt);
    if (!fp) return 0;
    return V65.slash(fp, { cat: cat || V65.heroCat(), dir: 1, crit: !!crit });
  };
  window.V65 = V65;
})();
