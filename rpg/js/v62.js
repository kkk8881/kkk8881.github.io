/* ── v62: 전투 연출 — 화살·마법 탄도 · 방패 막기 · 치명타/방어구 깨짐 ──
   《워테일즈》·《배틀 브라더스》처럼 '누가 무엇을 했는지'가 눈에 보이게.

   ① 궁수·마법사가 쏘면 화살·빛줄기가 **실제로 날아가 꽂힌다**
      (맞는 순간에 숫자·흔들림이 뜨도록 기록을 그만큼 늦춰 부른다)
   ② 방패로 받아 내면 방패 앞에서 **불꽃이 튀고 빛이 번진다**
   ③ 급소(치명타)는 **금빛 파열**, 방어구가 부러지면 **회색 조각**이 흩어진다
   ④ 근접 일격에는 짧은 **칼날 호**가 지나간다
   — 카메라는 건드리지 않는다(v61 그대로 고정).

   그리는 방법: 전장 카메라 층(.btlcam) 안에 한 겹(.v62fx)을 두고, 연출마다
   작은 DOM 조각(화살 SVG·빛망울·불티·고리)을 놓아 매 프레임 transform 만
   바꾼다. 캔버스 한 장에 그리던 것을 DOM 으로 바꾼 까닭은, 이 기기(소프트웨어
   렌더)에서 큰 캔버스를 카메라 층 안에 넣으면 화면에 합성되지 않았기 때문이다
   (사람·이름표와 같은 방식이라 어디서나 확실히 보인다). */
(function () {
  'use strict';
  var V62 = window.V62 = window.V62 || {};
  V62.VER = 62;
  function D() { return window.V62D || {}; }
  function B() { return window.UI ? UI.battle : null; }
  function scr() { return document.getElementById('screen'); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
  function mk(tag, cls, css) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (css) e.style.cssText = css;
    return e;
  }

  /* ══ 0. 연출 겹 — 카메라 층 안의 한 겹 ════════════════════ */
  var LAY = null, CAM = null, W = 0, H = 0;
  var FX = [];
  var RAF = 0, LAST = 0;
  var COUNT = { shot: 0, arrow: 0, bolt: 0, hit: 0, shield: 0, crit: 0, shard: 0, slash: 0, guard: 0, deferred: 0 };

  /* ?v=63: 연출 조각을 **전장 카메라 층(.btlcam)에 바로** 붙인다.
     ?v=62는 그 안에 한 겹(.v62fx)을 두고 그 안에 조각을 넣었는데, 이 기기
     (소프트웨어 렌더)에서는 카메라 층 안의 '한 겹 더 들어간 상자'의 내용이
     화면에 그려지지 않았다(상자 자체는 눌리고 크기도 맞는데 픽셀이 안 나옴 —
     같은 자리에 카메라 층에 바로 붙인 사각형은 잘 그려졌다). 그래서 방패
     호·화살이 실제 전투에서 보이지 않았다. 이제 겹 없이 바로 붙인다. */
  function layer() {
    var b = B(); if (!b || !b.tac || b.done) return null;
    var sc = scr(); if (!sc) return null;
    var box = sc.querySelector('.btl2 .btlfieldin'); if (!box) return null;
    var cam = box.querySelector('.btlcam'); if (!cam) return null;
    var w = parseFloat(cam.style.width) || box.__ww || 0;
    var h = parseFloat(cam.style.height) || box.__wh || 0;
    if (!(w > 60 && h > 60)) return null;
    if (LAY !== cam) {
      LAY = cam;
      for (var i = 0; i < FX.length; i++) { try { makeDom(FX[i]); } catch (e) { } }
    }
    CAM = cam; W = w; H = h;
    return { w: w, h: h, cam: cam };
  }
  function dropLayer() { LAY = null; CAM = null; }

  /* ══ 1. 전장 위 자리 — 연출 겹 기준 px ═══════════════════ */
  function unitEl(kind, i) {
    var sc = scr(); if (!sc) return null;
    if (kind === 'me') return sc.querySelector('.btl2 .bunits .unit.me');
    if (kind === 'foe') return sc.querySelectorAll('.btl2 .bunits .unit.foe')[i] || null;
    if (kind === 'ally') return sc.querySelectorAll('.btl2 .bunits .unit.ally:not(.me)')[i] || null;
    return null;
  }
  function ptOf(el, at) {
    if (!el) return null;
    /* v65: 판이 다시 짜이면 옛 카메라 층은 '떨어진 상자 안'에 남아 parentNode 가 있다 —
       화면 안에 실제로 붙어 있는지(isConnected)까지 보고 새 층으로 바꾼다.
       예전에는 옛 층의 자리(0,0)를 빼서 연출이 카메라가 밀린 만큼 어긋났다. */
    if (!LAY || !LAY.parentNode || !LAY.isConnected) { if (!layer()) return null; }
    var fw = el.querySelector('.figwrap') || el;
    var r = fw.getBoundingClientRect(), lr = LAY.getBoundingClientRect();
    if (!r.width && !r.height) return null;
    /* ?v=64: 높이를 '상자의 0.42'로 고정하지 않고 **그 그림 안에서 가슴·방패가
       있는 자리**를 잰다(V64.anchorY). ?v=63까지는 0.42/0.46 이라 배꼽·허리께에
       떴다 — 그림마다 머리끝·발끝이 차지하는 몫이 달라 한 값으로는 맞출 수 없다. */
    var f = (window.V64 && V64.anchorY) ? V64.anchorY(el) : (at == null ? .42 : at);
    return {
      x: r.left + r.width * .5 - lr.left,
      y: r.top + r.height * f - lr.top,
      h: r.height, w: r.width, at: f
    };
  }
  function heroPt(at) { return ptOf(unitEl('me'), at); }
  function foePt(i, at) { return ptOf(unitEl('foe', i), at); }
  function allyPt(i, at) { return ptOf(unitEl('ally', i), at); }
  /* ?v=63: 적 방패 연출이 같은 자리 계산을 쓴다 */
  V62.heroPt = heroPt; V62.foePt = foePt; V62.allyPt = allyPt; V62.unitEl = unitEl; V62.ptOf = ptOf;

  function foeByName(t) {
    var b = B(); if (!b || !b.foes || !t) return -1;
    var best = -1, len = 0;
    for (var i = 0; i < b.foes.length; i++) {
      var f = b.foes[i]; if (!f) continue;
      var ns = [f.name, f.shortName];
      for (var j = 0; j < ns.length; j++) {
        var n = ns[j]; if (!n) continue;
        if (t.indexOf(n) >= 0 && n.length > len) { len = n.length; best = i; }
      }
    }
    return best;
  }
  function allyByName(t) {
    var b = B(); if (!b || !b.allies || !t) return -1;
    for (var i = 0; i < b.allies.length; i++) {
      var a = b.allies[i];
      if (a && a.name && t.indexOf(a.name) >= 0) return i;
    }
    return -1;
  }
  function elemOf(text) {
    var E = D().ELEM || [];
    for (var i = 0; i < E.length; i++) if (E[i].re.test(text || '')) return E[i];
    return { k: '', c: '#ffd8a0', c2: '#fff6e2' };
  }

  /* ══ 2. 연출 — 만들기 ═════════════════════════════════════ */
  function push(o) {
    o.t0 = now();
    o.life = o.life || .4;
    o.els = [];
    FX.push(o);
    try { makeDom(o); } catch (e) { }
    start();
    return o;
  }

  /* ① 화살·빛줄기 */
  V62.shoot = function (from, to, opt) {
    opt = opt || {};
    if (!from || !to) return null;
    var kind = opt.kind === 'bolt' ? 'bolt' : 'arrow';
    var cfg = (kind === 'bolt' ? D().BOLT : D().ARROW) || {};
    var dist = Math.hypot(to.x - from.x, to.y - from.y);
    var dur = clamp(dist / (cfg.speed || 800), cfg.minDur || .26, cfg.maxDur || .62);
    var e = opt.elem || elemOf(opt.text);
    COUNT.shot++; COUNT[kind === 'bolt' ? 'bolt' : 'arrow']++;
    var o = push({
      k: kind, a: from, b: to, dur: dur, life: dur,
      arc: (cfg.arc || .1) * Math.min(1.2, dist / 220),
      elem: e, crit: !!opt.crit
    });
    /* ?v=66: 탄도가 닿는 바로 그 프레임에 착탄과 기록(피해·움찔)을 함께 맞춘다.
       예전에는 기록을 30ms 먼저 보내, 화살이 닿기 전에 맞은 이가 움찔했다. */
    o.onEnd = function () {
      V62.hit(to, { elem: e, crit: !!opt.crit, kind: kind });
      if (opt.onHit) { try { opt.onHit(); } catch (e66) { } }
    };
    return { kind: kind, dur: dur, dist: dist };
  };
  /* ② 맞은 자리 */
  V62.hit = function (p, opt) {
    opt = opt || {};
    if (!p) return;
    var e = opt.elem || elemOf('');
    COUNT.hit++;
    if (opt.crit) COUNT.crit++;
    push({ k: 'hit', p: p, life: (D().HIT || {}).life || .46, elem: e, crit: !!opt.crit, big: opt.kind === 'bolt' ? 1 : 0 });
    if (opt.crit) push({ k: 'burst', p: p, life: .5, elem: { c: '#ffd166', c2: '#fff5d6' } });
  };
  /* ③ 방패로 받아 냄 */
  V62.shield = function (p, dir, opt) {
    if (!p) return;
    opt = opt || {};
    COUNT.shield++;
    push({ k: 'shield', p: p, d: dir || { x: -1, y: 0 }, life: (D().SHIELD || {}).life || .46,
      blue: !!opt.blue, h: opt.h || 0, deep: opt.text || '' });
  };
  /* ④ 방어구가 부러짐 */
  V62.shards = function (p) {
    if (!p) return;
    COUNT.shard++;
    push({ k: 'shards', p: p, life: (D().SHARD || {}).life || .66 });
  };
  /* ⑤ 칼날 호 — ?v=65부터는 무기 갈래마다 다른 호(v65.slash)를 그린다 */
  V62.slash = function (p, opt) {
    if (!p) return;
    if (window.V65 && V65.slash) { try { return V65.slash(p, opt); } catch (e0) { } }
    COUNT.slash++;
    push({ k: 'slash', p: p, life: (D().HIT || {}).slashLife || .24, crit: !!(opt || {}).crit });
  };
  /* ?v=65: 다른 파일(v65)이 같은 FX 엔진에 자기 조각을 얹을 수 있게 연다 */
  V62.addFx = function (o) { return push(o); };
  V62.fxList = function () { return FX; };
  V62.fxAttach = function (o, el) {
    if (!LAY || !el) return null;
    el.style.zIndex = '54';
    el.style.pointerEvents = 'none';
    LAY.appendChild(el);
    o.els.push(el);
    return el;
  };
  /* ⑥ 방패 올림 — 올림 빛이 번지고 방패 면이 앞으로 선다 */
  V62.guard = function (p, opt) {
    if (!p) return;
    opt = opt || {};
    var g = D().GUARD || {};
    COUNT.guard++;
    push({ k: 'guard', p: p, life: g.life || .52, d: opt.dir || { x: 1, y: -.1 }, blue: !!opt.blue, foe: !!opt.foe });
  };

  /* ══ 3. 조각 만들기 (DOM) ════════════════════════════════ */
  /* ?v=64: 무작위 값은 연출마다 한 번만 뽑아 둔다 — 판이 다시 짜여 조각을
     새로 붙여도 불티가 공중에서 자리를 바꾸지 않는다(깜빡임의 한 원인). */
  function rv(o, i, lo, hi) {
    var A = o._rv || (o._rv = []);
    if (A[i] == null) A[i] = lo + Math.random() * (hi - lo);
    return A[i];
  }
  function add(o, el) {
    if (!LAY) return null;
    el.style.zIndex = '54';            /* 사람(12~52) 위, 전장 띠 아래 */
    el.style.pointerEvents = 'none';
    LAY.appendChild(el);
    o.els.push(el);
    return el;
  }
  function arrowSvg(o) {
    var L = (D().ARROW || {}).len || 21;
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', Math.round(L * 3.4));
    svg.setAttribute('height', 18);
    svg.setAttribute('viewBox', (-L * 3.1) + ' -9 ' + (L * 3.4) + ' 18');
    svg.setAttribute('class', 'v62arrow');
    svg.style.cssText = 'position:absolute;left:0;top:0;overflow:visible;will-change:transform';
    var ns = 'http://www.w3.org/2000/svg';
    /* 잔상 */
    var tr = document.createElementNS(ns, 'line');
    tr.setAttribute('x1', -L * 2.8); tr.setAttribute('y1', 0);
    tr.setAttribute('x2', -L * .6); tr.setAttribute('y2', 0);
    tr.setAttribute('stroke', 'rgba(255,244,214,.55)');
    tr.setAttribute('stroke-width', 3.2); tr.setAttribute('stroke-linecap', 'round');
    svg.appendChild(tr);
    /* 살대 */
    var sh = document.createElementNS(ns, 'line');
    sh.setAttribute('x1', -L); sh.setAttribute('y1', 0); sh.setAttribute('x2', 1); sh.setAttribute('y2', 0);
    sh.setAttribute('stroke', '#3f2d1b'); sh.setAttribute('stroke-width', 3.4);
    sh.setAttribute('stroke-linecap', 'round');
    svg.appendChild(sh);
    var sh2 = document.createElementNS(ns, 'line');
    sh2.setAttribute('x1', -L + 1); sh2.setAttribute('y1', 0); sh2.setAttribute('x2', -2); sh2.setAttribute('y2', 0);
    sh2.setAttribute('stroke', '#d9bd8b'); sh2.setAttribute('stroke-width', 1.5);
    svg.appendChild(sh2);
    /* 촉 */
    var hd = document.createElementNS(ns, 'polygon');
    hd.setAttribute('points', '5.6,0 -2.8,-3.2 -2.8,3.2');
    hd.setAttribute('fill', '#fbf3dd');
    hd.setAttribute('stroke', 'rgba(20,14,8,.65)');
    hd.setAttribute('stroke-width', 0.8);
    svg.appendChild(hd);
    /* 깃 */
    var f1 = document.createElementNS(ns, 'polygon');
    f1.setAttribute('points', (-L) + ',0 ' + (-L - 5) + ',-3.6 ' + (-L + 2.4) + ',0');
    f1.setAttribute('fill', 'rgba(236,216,180,.95)');
    svg.appendChild(f1);
    var f2 = document.createElementNS(ns, 'polygon');
    f2.setAttribute('points', (-L) + ',0 ' + (-L - 5) + ',3.6 ' + (-L + 2.4) + ',0');
    f2.setAttribute('fill', 'rgba(214,192,156,.95)');
    svg.appendChild(f2);
    return svg;
  }
  function arrowDom(o) {
    var L = (D().ARROW || {}).len || 21;
    var wrap = mk('i', 'v62arrow', 'position:absolute;left:0;top:0;width:' + Math.round(L + 8) + 'px;height:8px;' +
      'margin-top:-4px;');
    /* 잔상 */
    var trail = mk('i', 'v62arrow-trail', 'position:absolute;left:' + Math.round(-L * 1.5) + 'px;top:2.5px;width:' + Math.round(L * 1.5) + 'px;height:3px;' +
      'border-radius:2px;background:linear-gradient(to right,rgba(255,244,214,0),rgba(255,244,214,.55));');
    wrap.appendChild(trail);
    /* 살대 */
    var shaft = mk('i', 'v62arrow-shaft', 'position:absolute;left:0;top:2.6px;width:' + Math.round(L) + 'px;height:2.6px;' +
      'border-radius:1.4px;background:linear-gradient(to right,#3a2817 0%,#6b4f30 60%,#e8d6a8 100%);');
    wrap.appendChild(shaft);
    /* 촉 — 마름모 */
    var head = mk('i', 'v62arrow-head', 'position:absolute;left:' + Math.round(L - 1.5) + 'px;top:0.6px;width:7.5px;height:7.5px;' +
      'background:#fdf7e6;transform:rotate(45deg);border-radius:1px;');
    wrap.appendChild(head);
    /* 깃 */
    var fl = mk('i', 'v62arrow-fletch', 'position:absolute;left:0px;top:2px;width:5.5px;height:5px;' +
      'background:rgba(214,192,156,.95);transform:rotate(45deg);');
    wrap.appendChild(fl);
    return wrap;
  }
  function makeDom(o) {
    o.els = [];
    if (!LAY) return;
    /* ?v=65: v65 조각(무기별 칼날 호)은 v65가 만든다 */
    if (o.k && String(o.k).indexOf('v65') === 0) {
      if (window.V65 && V65.makeDom) { try { V65.makeDom(o); } catch (e65) { } }
      return;
    }
    if (o.k === 'arrow') {
      o.el = add(o, arrowDom(o));
    } else if (o.k === 'bolt') {
      var R = (D().BOLT || {}).r || 5.6;
      var e = o.elem || {};
      var d = mk('div', 'v62bolt', 'position:absolute;left:0;top:0;width:' + Math.round(R * 6) + 'px;height:' + Math.round(R * 6) +
        'px;margin-left:' + Math.round(-R * 3) + 'px;margin-top:' + Math.round(-R * 3) +
        'px;border-radius:50%;background:radial-gradient(circle,' + (e.c2 || '#fff') + ' 0%,' +
        (e.c || '#cfe0ff') + ' 26%,' + hexA(e.c || '#cfe0ff', .45) + ' 52%,rgba(0,0,0,0) 74%)');
      o.el = add(o, d);
    } else if (o.k === 'hit' || o.k === 'burst') {
      var el2 = o.elem || {};
      var big = o.k === 'burst' || o.crit;
      var fl = mk('div', 'v62flash', 'position:absolute;left:0;top:0;border-radius:50%;will-change:transform,opacity;' +
        'background:radial-gradient(circle,' + hexA(el2.c2 || '#fff7de', .95) + ' 0%,' + hexA(el2.c || '#ffbe62', .55) + ' 42%,rgba(0,0,0,0) 72%)');
      var fsz = big ? 64 : 42;
      fl.style.width = fsz + 'px'; fl.style.height = fsz + 'px';
      fl.style.marginLeft = (-fsz / 2) + 'px'; fl.style.marginTop = (-fsz / 2) + 'px';
      o.el = add(o, fl);
      /* 불티 */
      var n = (D().HIT || {}).sparks || 10;
      var si0 = 0;
      for (var i = 0; i < n; i++) {
        var sz = rv(o, si0++, 2.2, 4.8);
        var sp = mk('i', 'v62spark', 'position:absolute;left:0;top:0;width:' + sz.toFixed(1) + 'px;height:' + sz.toFixed(1) +
          'px;border-radius:50%;will-change:transform,opacity;background:' + hexA(i % 3 ? (el2.c || '#ffcf8a') : (el2.c2 || '#fff'), .95) +
          ';box-shadow:0 0 4px ' + hexA(el2.c || '#ffcf8a', .8));
        sp.style.marginLeft = (-sz / 2) + 'px'; sp.style.marginTop = (-sz / 2) + 'px';
        sp._a = rv(o, si0++, 0, Math.PI * 2);
        sp._v = rv(o, si0++, 45, 45 + (big ? 150 : 110));
        sp._d = rv(o, si0++, 0, .07);
        add(o, sp);
      }
      /* 고리 */
      var ring = mk('div', 'v62ring', 'position:absolute;left:0;top:0;border-radius:50%;will-change:transform,opacity;border:' +
        (big ? 2.6 : 1.8) + 'px solid ' + hexA(el2.c2 || '#fff', .85));
      var rs = big ? 52 : 34;
      ring.style.width = rs + 'px'; ring.style.height = rs + 'px';
      ring.style.marginLeft = (-rs / 2) + 'px'; ring.style.marginTop = (-rs / 2) + 'px';
      o.el2 = add(o, ring);
    } else if (o.k === 'shield') {
      /* ?v=63: 방패 면(푸른 반원)을 한 겹 더 두른다 — 얇은 호만으로는
         '무엇이 막았는지'가 잘 읽히지 않았다. 적 것이면 더 푸르게. */
      /* ?v=63: 방패 호의 크기를 그 사람 몸 높이에 맞춘다 — 20px 고정은
         86px 키의 산적 앞에서 작은 딱지처럼 보였다. */
      var R2 = (D().SHIELD || {}).r || 20;
      if (o.h > 20) R2 = Math.max(16, Math.min(64, Math.round(o.h * 0.44)));
      var BL = D().BLUE || {};
      var blue = !!o.blue;
      var glow = mk('div', 'v62sglow', 'position:absolute;left:0;top:0;border-radius:50%;will-change:transform,opacity;' +
        'background:radial-gradient(circle,rgba(232,242,255,.85) 0%,rgba(140,186,255,.4) 45%,rgba(120,170,255,0) 72%)');
      var gs = R2 * 4;
      glow.style.width = gs + 'px'; glow.style.height = gs + 'px';
      glow.style.marginLeft = (-gs / 2) + 'px'; glow.style.marginTop = (-gs / 2) + 'px';
      o.el = add(o, glow);
      var face = mk('div', 'v62sface', 'position:absolute;left:0;top:0;border-radius:50%;will-change:transform,opacity;' +
        'clip-path:polygon(0 0,100% 0,100% 50%,0 50%);background:radial-gradient(ellipse at 50% 86%,' +
        (blue ? 'rgba(236,246,255,.92)' : 'rgba(250,253,255,.9)') + ' 0%,' +
        (blue ? 'rgba(150,196,255,.52)' : 'rgba(186,216,255,.44)') + ' 52%,' +
        (blue ? 'rgba(104,150,236,.12)' : 'rgba(140,180,240,.1)') + ' 88%,rgba(120,170,255,0) 100%)');
      var fs2 = R2 * 1.86;
      face.style.width = fs2 + 'px'; face.style.height = fs2 + 'px';
      face.style.marginLeft = (-fs2 / 2) + 'px'; face.style.marginTop = (-fs2 / 2) + 'px';
      o.el3 = add(o, face);
      var arc = mk('div', 'v62sarc', 'position:absolute;left:0;top:0;border-radius:50%;will-change:transform,opacity;' +
        'border:' + Math.max(3, R2 * 0.16).toFixed(1) + 'px solid ' + (blue ? (BL.arc || 'rgba(198,226,255,.95)') : 'rgba(255,255,255,.92)') +
        ';box-shadow:0 0 12px ' + (blue ? (BL.glow || 'rgba(150,196,255,.92)') : 'rgba(160,200,255,.9)') +
        ';clip-path:polygon(0 0,100% 0,100% 50%,0 50%)');
      var as = R2 * 2;
      arc.style.width = as + 'px'; arc.style.height = as + 'px';
      arc.style.marginLeft = (-as / 2) + 'px'; arc.style.marginTop = (-as / 2) + 'px';
      o.el2 = add(o, arc);
      var si1 = 0;
      for (var k2 = 0; k2 < 8; k2++) {
        var s2 = rv(o, si1++, 2, 4.4);
        var sp2 = mk('i', 'v62spark', 'position:absolute;left:0;top:0;width:' + s2.toFixed(1) + 'px;height:' + s2.toFixed(1) +
          'px;border-radius:50%;will-change:transform,opacity;background:' + (k2 % 2 ? 'rgba(255,244,214,.95)' : 'rgba(190,222,255,.95)'));
        sp2.style.marginLeft = (-s2 / 2) + 'px'; sp2.style.marginTop = (-s2 / 2) + 'px';
        sp2._a = Math.atan2(o.d.y, o.d.x) + rv(o, si1++, -.8, .8);
        sp2._v = rv(o, si1++, 60, 190);
        sp2._d = rv(o, si1++, 0, .05);
        add(o, sp2);
      }
    } else if (o.k === 'guard') {
      /* ?v=63: 방패를 얼굴 앞으로 올리는 빛 — 고리 하나였던 것을
         고리 + 번지는 빛 + 앞으로 서는 방패 면으로 늘렸다. */
      var GR = D().GUARD || {};
      var gr = GR.r || 26;
      var gd = mk('div', 'v62guard', 'position:absolute;left:0;top:0;border-radius:50%;will-change:transform,opacity;' +
        'border:2px solid rgba(180,214,255,.72);box-shadow:inset 0 0 10px rgba(160,200,255,.45)');
      gd.style.width = (gr * 2) + 'px'; gd.style.height = (gr * 2) + 'px';
      gd.style.marginLeft = (-gr) + 'px'; gd.style.marginTop = (-gr) + 'px';
      o.el = add(o, gd);
      var gglow = mk('div', 'v62gglow', 'position:absolute;left:0;top:0;border-radius:50%;will-change:transform,opacity;' +
        'background:radial-gradient(circle,rgba(214,236,255,.62) 0%,rgba(140,190,255,.26) 46%,rgba(120,170,255,0) 74%)');
      var gg2 = gr * 3.2;
      gglow.style.width = gg2 + 'px'; gglow.style.height = gg2 + 'px';
      gglow.style.marginLeft = (-gg2 / 2) + 'px'; gglow.style.marginTop = (-gg2 / 2) + 'px';
      o.el2 = add(o, gglow);
      var gface = mk('div', 'v62gface', 'position:absolute;left:0;top:0;border-radius:50%;will-change:transform,opacity;' +
        'clip-path:polygon(0 0,100% 0,100% 50%,0 50%);border:2.6px solid rgba(206,232,255,.85);' +
        'box-shadow:0 0 8px rgba(150,196,255,.75)');
      var gf2 = gr * 1.9;
      gface.style.width = gf2 + 'px'; gface.style.height = gf2 + 'px';
      gface.style.marginLeft = (-gf2 / 2) + 'px'; gface.style.marginTop = (-gf2 / 2) + 'px';
      /* ?v=66: 적이 올리는 방패는 더 푸르게 — 누가 올렸는지 빛만으로도 읽힌다 */
      if (o.blue) { gd.classList.add('v66blue'); gglow.classList.add('v66blue'); gface.classList.add('v66blue'); }
      o.el3 = add(o, gface);
    } else if (o.k === 'shards') {
      var n3 = (D().SHARD || {}).n || 8;
      var si3 = 0;
      for (var k3 = 0; k3 < n3; k3++) {
        var sz3 = (D().SHARD || {}).size || 3;
        var sh3 = mk('i', 'v62shard', 'position:absolute;left:0;top:0;width:' + (sz3 * 1.6).toFixed(1) + 'px;height:' + (sz3 * 1.6).toFixed(1) +
          'px;will-change:transform,opacity;background:' + (k3 % 2 ? '#b0a892' : '#807868') +
          ';clip-path:polygon(0 0,100% 30%,60% 100%)');
        sh3.style.marginLeft = (-sz3) + 'px'; sh3.style.marginTop = (-sz3) + 'px';
        sh3._a = -Math.PI * rv(o, si3++, .15, .85);
        sh3._v = rv(o, si3++, 45, 140);
        sh3._r = rv(o, si3++, 0, 360);
        sh3._vr = rv(o, si3++, -270, 270);
        add(o, sh3);
      }
    } else if (o.k === 'slash') {
      var R3 = 18 + ((o.p.w || 24) * .22);
      var sl = mk('div', 'v62slash', 'position:absolute;left:0;top:0;border-radius:50%;will-change:transform,opacity;' +
        'border:' + (o.crit ? 3.4 : 2.4) + 'px solid rgba(255,250,232,.95);border-left-color:transparent;border-bottom-color:transparent;' +
        'box-shadow:0 0 6px rgba(255,226,170,.8);transform-origin:50% 50%');
      sl.style.width = (R3 * 2) + 'px'; sl.style.height = (R3 * 2) + 'px';
      sl.style.marginLeft = (-R3) + 'px'; sl.style.marginTop = (-R3) + 'px';
      o.el = add(o, sl);
    }
  }
  function hexA(hex, a) {
    var c = String(hex || '#ffffff').replace('#', '');
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    var r = parseInt(c.substr(0, 2), 16), g2 = parseInt(c.substr(2, 2), 16), b2 = parseInt(c.substr(4, 2), 16);
    if (!(r >= 0)) r = 255; if (!(g2 >= 0)) g2 = 255; if (!(b2 >= 0)) b2 = 255;
    return 'rgba(' + r + ',' + g2 + ',' + b2 + ',' + clamp(a, 0, 1).toFixed(3) + ')';
  }

  /* ══ 4. 매 프레임 — 자리와 투명도 ════════════════════════ */
  function start() {
    if (RAF) return;
    LAST = now();
    RAF = requestAnimationFrame(step);
  }
  function step() {
    RAF = 0;
    var t = now(), dt = Math.min(64, t - LAST) / 1000;
    LAST = t;
    var L = layer();
    if (!L) {
      var b = B(), view = (window.UI && UI.view) || '';
      var gone = !b || b.done || ['battle', 'seabattle', 'bandbattle'].indexOf(view) < 0;
      if (gone) { killAll(); return; }
      if (FX.length) RAF = requestAnimationFrame(step);
      return;
    }
    var keep = [];
    for (var i = 0; i < FX.length; i++) {
      var o = FX[i];
      var u = (t - o.t0) / 1000 / o.life;
      if (u >= 1) {
        DBG.lastU = u; DBG.lastLife = o.life; DBG.lastT0 = o.t0;
        if (o.onEnd) { try { o.onEnd(); } catch (e) { } }
        done(o);
        continue;
      }
      try { place(o, Math.max(0, u)); } catch (e2) { }
      keep.push(o);
    }
    FX = keep;
    if (FX.length) RAF = requestAnimationFrame(step);
  }
  var DBG = { done: 0, kill: 0, lastU: 0, lastLife: 0, lastT0: 0 };
  V62.dbg = function () { return { done: DBG.done, kill: DBG.kill, lastU: Math.round(DBG.lastU * 100) / 100, lastLife: DBG.lastLife, lastT0: Math.round(DBG.lastT0) }; };
  function done(o) {
    DBG.done++;
    for (var i = 0; i < (o.els || []).length; i++) {
      var e = o.els[i];
      if (e && e.parentNode) e.parentNode.removeChild(e);
    }
    o.els = [];
  }
  function killAll() {
    DBG.kill++;
    for (var i = 0; i < FX.length; i++) done(FX[i]);
    FX = [];
    dropLayer();
  }
  /* ?v=64: 판이 다시 짜이면(render) 카메라 층이 새로 만들어지면서 그 안의 연출
     조각이 통째로 사라진다 — 다음 프레임에 다시 붙지만 그 **한 프레임**이
     화면에 비어진다(깜빡임). render()가 끝난 그 자리에서 곧바로 다시 붙여,
     화면에 그려지기 전에 되돌린다. */
  V62.reattach = function () {
    if (!FX.length) return { n: 0, active: 0 };
    var L = layer();
    var n = 0;
    for (var i = 0; i < FX.length; i++) {
      var o = FX[i];
      for (var j = 0; j < (o.els || []).length; j++) {
        if (LAY && o.els[j].parentNode === LAY) n++;
      }
    }
    return { n: n, active: FX.length, layer: !!L };
  };
  /* 검사용: 지금 살아 있는 연출 조각이 모두 **화면에 있는 카메라 층**에 붙어
     있는가. LAY는 판을 다시 짠 뒤 옛 층을 가리킬 수 있으므로, 화면에서 다시
     찾아 견준다(보이지 않는 옛 층에 붙은 것은 '붙은 것'으로 세지 않는다). */
  V62.fxCheck = function () {
    var sc = scr(), cam = sc ? sc.querySelector('.btl2 .btlfieldin .btlcam') : null;
    var els = 0, at = 0, detached = 0, doc = 0;
    for (var i = 0; i < FX.length; i++) {
      var o = FX[i];
      for (var j = 0; j < (o.els || []).length; j++) {
        var e = o.els[j];
        els++;
        if (cam && e.parentNode === cam) at++;
        else { detached++; if (e.isConnected) doc++; }
      }
    }
    return { active: FX.length, els: els, attached: at, detached: detached, otherDoc: doc, layer: !!LAY, cam: !!cam };
  };
  function setT(el, x, y, rot, sc2, op) {
    if (!el) return;
    el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)' +
      (rot ? ' rotate(' + rot.toFixed(1) + 'deg)' : '') + (sc2 && sc2 !== 1 ? ' scale(' + sc2.toFixed(3) + ')' : '');
    if (op != null) el.style.opacity = op.toFixed(3);
  }
  function shotAt(o, u) {
    var a = o.a, b = o.b;
    var x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u;
    var dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
    var nx = -dy / len, ny = dx / len;
    var lift = -Math.sin(Math.PI * u) * (o.arc || 0) * len;
    return { x: x + nx * lift, y: y + ny * lift };
  }
  function place(o, u) {
    if (o.k && String(o.k).indexOf('v65') === 0) {
      if (window.V65 && V65.place) { try { V65.place(o, u); } catch (e65) { } }
      return;
    }
    if (o.k === 'arrow' || o.k === 'bolt') {
      var p = shotAt(o, u), q = shotAt(o, Math.min(1, u + .02));
      var ang = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;
      if (o.k === 'arrow') setT(o.el, p.x, p.y, ang, 1, 1);
      else setT(o.el, p.x, p.y, 0, 1, 1);
      return;
    }
    if (o.k === 'hit' || o.k === 'burst') {
      var p2 = o.p, fade = 1 - u;
      if (o.el) {
        setT(o.el, p2.x, p2.y, 0, .7 + u * .8, Math.max(0, fade * 1.1));
      }
      for (var i = 0; i < o.els.length; i++) {
        var sp = o.els[i];
        if (!sp._a && sp._a !== 0) continue;
        var tt = Math.max(0, u - (sp._d || 0));
        var dist = sp._v * tt * o.life;
        setT(sp, p2.x + Math.cos(sp._a) * dist, p2.y + Math.sin(sp._a) * dist + 70 * tt * tt, 0, 1, Math.max(0, 1 - u * 1.1));
      }
      if (o.el2) setT(o.el2, p2.x, p2.y, 0, .35 + u * 1.3, Math.max(0, (1 - u) * .9));
      return;
    }
    if (o.k === 'shield') {
      var p3 = o.p, al = Math.sin(Math.PI * Math.min(1, u * 1.5)) * .95;
      var dirAng = Math.atan2(o.d.y, o.d.x) * 180 / Math.PI;
      var dl = Math.hypot(o.d.x, o.d.y) || 1;
      /* ?v=63: 방패 면을 맞는 쪽으로 조금 내민다 — 몸통 위에 반원이 얹힌
         '비누방울'이 아니라, 방패를 앞세워 받아 내는 모습으로. */
      var fr = (D().SHIELD || {}).r || 20;
      var out2 = (o.h > 20 ? Math.max(16, Math.min(64, o.h * 0.44)) : fr) * 0.42;
      var fx2 = p3.x + (o.d.x / dl) * out2, fy2 = p3.y + (o.d.y / dl) * out2;
      if (o.el) setT(o.el, p3.x, p3.y, 0, .8 + u * .5, al);
      if (o.el3) setT(o.el3, fx2, fy2, dirAng + 90, .82 + u * .34, al * .92);
      if (o.el2) setT(o.el2, fx2, fy2, dirAng + 90, 1, al);
      for (var j = 0; j < o.els.length; j++) {
        var s3 = o.els[j];
        if (!s3._a && s3._a !== 0) continue;
        var t3 = Math.max(0, u - (s3._d || 0));
        var d3 = s3._v * t3 * o.life;
        setT(s3, p3.x + Math.cos(s3._a) * (10 + d3), p3.y + Math.sin(s3._a) * (10 + d3) + 45 * t3 * t3, 0, 1, Math.max(0, 1 - u));
      }
      return;
    }
    if (o.k === 'guard') {
      var ga = Math.sin(Math.PI * Math.min(1, u * 1.25));
      var gdir = o.d || { x: 1, y: -.1 };
      var gang = Math.atan2(gdir.y, gdir.x) * 180 / Math.PI + 90;
      setT(o.el, o.p.x, o.p.y, 0, .55 + u * .8, Math.max(0, ga * .82));
      if (o.el2) setT(o.el2, o.p.x, o.p.y, 0, .7 + u * .7, Math.max(0, ga * .7));
      if (o.el3) setT(o.el3, o.p.x + (gdir.x / (Math.hypot(gdir.x, gdir.y) || 1)) * 10,
        o.p.y + (gdir.y / (Math.hypot(gdir.x, gdir.y) || 1)) * 10, gang, .7 + u * .45, Math.max(0, ga * .9));
      return;
    }
    if (o.k === 'shards') {
      for (var k = 0; k < o.els.length; k++) {
        var sh = o.els[k];
        var d4 = sh._v * u * o.life * 1.1;
        setT(sh, o.p.x + Math.cos(sh._a) * d4, o.p.y + Math.sin(sh._a) * d4 + 200 * u * u * o.life,
          sh._r + sh._vr * u, 1, Math.max(0, 1 - u * .9));
      }
      return;
    }
    if (o.k === 'slash') {
      setT(o.el, o.p.x, o.p.y, -30 + u * 60, 1 - u * .25, Math.max(0, 1 - u));
      return;
    }
  }

  /* ══ 5. 기록을 읽어 연출 붙이기 ═════════════════════════ */
  function plan(t, cls) {
    var b = B();
    if (!b || !b.tac || b.done) return null;
    /* ?v=63: 적 방패 연출을 v63이 직접 붙이는 기록은 읽지 않는다
       (적이 막았는데 내 앞에 방패 호가 뜨던 것) */
    if (window.V63 && V63.lock) return null;
    var DD = D(), m, i;
    /* ① 적의 원거리 일격 */
    m = /^(.+?)의 (.+?)! ([\d,]+) 피해를 입었다/.exec(t);
    if (m && DD.RANGED && DD.RANGED.test(m[2])) {
      i = foeByName(m[1]);
      if (i >= 0) {
        var toA = allyByName(t);
        var dst = toA >= 0 ? allyPt(toA) : heroPt();
        var src = foePt(i);
        if (src && dst) {
          var bolt = !/활|화살|석궁|쇠뇌/.test(m[2]);
          return { kind: 'shoot', from: src, to: dst, opt: { kind: bolt ? 'bolt' : 'arrow', text: m[2], crit: DD.CRIT_WORD.test(t) } };
        }
      }
      return null;
    }
    /* ② 내가 쏜다 */
    m = /^(.+?)! (.+?)에게 ([\d,]+) 피해/.exec(t);
    if (m && DD.RANGED && DD.RANGED.test(m[1])) {
      i = foeByName(m[2]);
      if (i >= 0) {
        var s1 = heroPt(), d1 = foePt(i);
        if (s1 && d1) {
          var bolt2 = !/활|화살|석궁|쇠뇌/.test(m[1]);
          return { kind: 'shoot', from: s1, to: d1, opt: { kind: bolt2 ? 'bolt' : 'arrow', text: m[1], crit: DD.CRIT_WORD.test(t) } };
        }
      }
      return null;
    }
    /* ③ 궁수 동료 */
    m = /^(.+?)의 공격! (.+?)에게 ([\d,]+) 피해/.exec(t);
    if (m) {
      var ai = allyByName(m[1]);
      if (ai >= 0 && allyIsArcher(ai)) {
        i = foeByName(m[2]);
        if (i >= 0) {
          var s2 = allyPt(ai), d2 = foePt(i);
          if (s2 && d2) return { kind: 'shoot', from: s2, to: d2, opt: { kind: 'arrow', text: '화살' } };
        }
      }
      return null;
    }
    /* ④ 방패로 받아 냄 */
    if (DD.SHIELD_WORD && DD.SHIELD_WORD.test(t) && /받아 냈|받아냈|튕겨|막아 냈/.test(t)) {
      var ai2 = allyByName(t);
      var pp = ai2 >= 0 ? allyPt(ai2) : heroPt();
      if (pp) {
        var ap = null;
        try { ap = foePt(b.target || 0); } catch (e4) { }
        var dir = (ap && (Math.abs(ap.x - pp.x) + Math.abs(ap.y - pp.y) > 2))
          ? { x: ap.x - pp.x, y: ap.y - pp.y } : { x: 1, y: -.1 };
        return { kind: 'shield', p: pp, dir: dir, text: t };
      }
      return null;
    }
    /* ⑤ 방어구가 부서짐 */
    if (DD.ARMOR_WORD && DD.ARMOR_WORD.test(t) && DD.BREAK_WORD && DD.BREAK_WORD.test(t)) {
      var pt5 = defenderPt(t);
      if (pt5) return { kind: 'shards', p: pt5 };
      return null;
    }
    return null;
  }
  function defenderPt(t) {
    var i = foeByName(t);
    if (i >= 0) return foePt(i);
    var ai = allyByName(t);
    if (ai >= 0) return allyPt(ai);
    return heroPt();
  }
  function allyIsArcher(i) {
    var b = B();
    var a = b && b.allies ? b.allies[i] : null;
    if (!a) return false;
    if (/궁|사냥|엽사/.test(a.name || '')) return true;
    return !!(a.fig && /archer/.test(a.fig));
  }

  var _pushLog = window.pushLog;
  if (_pushLog && !_pushLog.__v62) {
    window.pushLog = function (t, c) {
      var args = arguments, self = this, pl = null;
      try { pl = plan(String(t || ''), c); } catch (e) { pl = null; }
      if (!pl) return _pushLog.apply(this, arguments);
      if (pl.kind === 'shoot') {
        /* ?v=66: 정해 둔 시간(30ms 먼저)이 아니라 **화살이 실제로 닿는 순간**
           기록을 보낸다. 연출이 끝나기 전에 판이 멈춰도 안전하도록 늦은
           안전 타이머도 함께 둔다(한 번만 기록). */
        var delivered = false, sh = null;
        var landLog = function () {
          if (delivered) return;
          delivered = true;
          try { _pushLog.apply(self, args); } catch (e4) { }
        };
        var opt = {};
        for (var kk in (pl.opt || {})) opt[kk] = pl.opt[kk];
        opt.onHit = landLog;
        COUNT.deferred++;
        try { sh = V62.shoot(pl.from, pl.to, opt); }
        catch (e2) { try { V62.shoot(pl.from, pl.to, pl.opt); } catch (e2b) { } }
        var dur = (sh && sh.dur) || .3;
        try { setTimeout(landLog, Math.round(dur * 1000) + 420); } catch (e3) { landLog(); }
        return;
      }
      try {
        if (pl.kind === 'shield') V62.shield(pl.p, pl.dir, { text: pl.text });
        else if (pl.kind === 'shards') V62.shards(pl.p);
      } catch (e2c) { }
      return _pushLog.apply(self, args);
    };
    window.pushLog.__v62 = 1;
  }
  /* 근접 일격·급소 — 숫자가 뜨는 순간에 칼날 호를 얹는다 */
  var _pushLog2 = window.pushLog;
  if (_pushLog2 && !_pushLog2.__v62b) {
    window.pushLog = function (t, c) {
      try {
        var s = String(t || ''), b = B();
        if (b && b.tac && !b.done) {
          var DD = D(), m;
          if ((m = (window.V65 && V65.verbRe ? V65.verbRe.exec(s) : /^검을 휘둘렀다! (.+?)에게 ([\d,]+) 피해/.exec(s))) ||
            (m = /^(.+?)의 공격! (.+?)에게 ([\d,]+) 피해/.exec(s)) ||
            (m = /^(.+?)이 .+? 공격했다 · ([\d,]+) 피해/.exec(s))) {
            var nm = m.length >= 4 ? m[2] : m[1];
            var i = foeByName(nm);
            if (i >= 0) {
              var p = foePt(i);
              if (p) V62.slash(p, { crit: DD.CRIT_WORD.test(s) });
              if (DD.CRIT_WORD.test(s) && p) { COUNT.crit++; V62.hit(p, { crit: true }); }
            }
          }
        }
      } catch (e) { }
      return _pushLog2.apply(this, arguments);
    };
    window.pushLog.__v62b = 1;
  }

  /* ══ 6. 체력 막대는 제 몸 위에 ═══════════════════════════
     v58 의 겹침 비켜 세우기가 막대를 옆·아래로 밀어 몸에서 떨어뜨렸다
     (주인님 검수: 위쪽 가운데에 막대 하나가 혼자 떠 보임). 막대는 옆으로
     밀지 않는다 — 제 인물 머리 바로 위에 붙는다. 아주 많이 겹칠 때만
     한 칸(약 20px) 위로 살짝 어긋나게 해 서로 뭉개지 않게 한다. */
  V62.bars = function (sc) {
    sc = sc || scr();
    var b = B();
    if (!sc || !b || !b.tac || b.done) return { n: 0 };
    var list = [];
    Array.prototype.forEach.call(sc.querySelectorAll('.btl2 .bunits .unit'), function (u) {
      var bar = u.querySelector('.ubars'); if (!bar) return;
      bar.style.setProperty('--brx', '0px');
      bar.style.setProperty('--bry', '0px');
      if (getComputedStyle(bar).display === 'none') return;
      var fw = u.querySelector('.figwrap');
      if (!fw) return;
      var rb = bar.getBoundingClientRect(), rf = fw.getBoundingClientRect();
      if (!rb.width && !rb.height) return;
      list.push({ el: bar, bx: rb.left, by: rb.top, bw: rb.width, bh: rb.height, ftop: rf.top });
    });
    list.sort(function (a, b2) { return (a.ftop - b2.ftop) || (a.bx - b2.bx); });
    var placed = [];
    list.forEach(function (o) {
      var best = 0;
      for (var j = 0; j < placed.length; j++) {
        var q = placed[j];
        if (o.bx + o.bw <= q.x + 1 || q.x + q.w <= o.bx + 1) continue;
        var ov = Math.min(o.by + o.bh, q.y + q.h) - Math.max(o.by, q.y);
        if (ov > o.bh * .55) { best = -(o.bh + 1); break; }
      }
      if (best) o.el.style.setProperty('--bry', Math.round(best) + 'px');
      placed.push({ x: o.bx, y: o.by + best, w: o.bw, h: o.bh });
    });
    return { n: list.length };
  };
  V62.barFacts = function (sc) {
    sc = sc || scr();
    var b = B();
    var out = { n: 0, maxDx: 0, maxGap: 0, off: [], over: 0 };
    if (!sc || !b || !b.tac) return out;
    try { V62.bars(sc); } catch (e) { }
    var bars = [];
    Array.prototype.forEach.call(sc.querySelectorAll('.btl2 .bunits .unit'), function (u) {
      var bar = u.querySelector('.ubars'), fw = u.querySelector('.figwrap');
      if (!bar || !fw) return;
      var rb = bar.getBoundingClientRect(), rf = fw.getBoundingClientRect();
      if (!rb.width) return;
      var dx = Math.round((rb.left + rb.width / 2) - (rf.left + rf.width / 2));
      var gap = Math.round(rf.top - (rb.top + rb.height));
      out.n++;
      if (Math.abs(dx) > Math.abs(out.maxDx)) out.maxDx = Math.round(dx);
      if (Math.abs(gap) > Math.abs(out.maxGap)) out.maxGap = gap;
      if (Math.abs(dx) > 2 || Math.abs(gap) > 24) out.off.push({ cls: u.className, dx: dx, gap: gap });
      bars.push({ x: rb.left, y: rb.top, w: rb.width, h: rb.height });
    });
    for (var i = 0; i < bars.length; i++) for (var j = i + 1; j < bars.length; j++) {
      var a = bars[i], c = bars[j];
      if (a.x + a.w - 1 > c.x && c.x + c.w - 1 > a.x && a.y + a.h - 2 > c.y && c.y + c.h - 2 > a.y) out.over++;
    }
    return out;
  };
  if (window.TAC && window.TAC.afterLayout && !window.TAC.afterLayout.__v62) {
    var _al = window.TAC.afterLayout;
    window.TAC.afterLayout = function (sc, b) {
      try { _al.apply(null, arguments); } catch (e) { }
      try { V62.bars(sc); } catch (e2) { }
    };
    window.TAC.afterLayout.__v62 = 1;
  }
  if (window.V44 && V44.postLayout && !V44.postLayout.__v62) {
    var _pl = V44.postLayout;
    V44.postLayout = function () {
      var r = _pl.apply(null, arguments);
      try { V62.bars(); } catch (e) { }
      return r;
    };
    V44.postLayout.__v62 = 1;
  }

  /* ══ 7. 검사·캡처용 ═════════════════════════════════════ */
  V62.facts = function () {
    var L = layer();
    return {
      ver: 62, layer: !!L, lw: L ? L.w : 0, lh: L ? L.h : 0,
      active: FX.length, count: COUNT,
      fx: FX.map(function (o) { return o.k; }),
      fxd: FX.map(function (o) {
        return { k: o.k, a: o.a && [Math.round(o.a.x), Math.round(o.a.y)], b: o.b && [Math.round(o.b.x), Math.round(o.b.y)] };
      }),
      els: (LAY ? LAY.children.length : 0)
    };
  };
  V62.reset = function () { killAll(); COUNT = { shot: 0, arrow: 0, bolt: 0, hit: 0, shield: 0, crit: 0, shard: 0, slash: 0, guard: 0, deferred: 0 }; };
  /* 이름으로 적·동료 찾기 (v63이 같이 쓴다) */
  V62.foeByName = foeByName; V62.allyByName = allyByName;
  V62.demo = function (kind) {
    var b = B(); if (!b || !b.tac) return 0;
    var from = heroPt(), to = foePt(0);
    if (!from || !to) return 0;
    if (kind === 'bolt') V62.shoot(from, to, { kind: 'bolt', text: '불꽃' });
    else if (kind === 'shield') V62.shield(to, { x: -1, y: 0 }, { text: '방패' });
    else if (kind === 'shards') V62.shards(to);
    else if (kind === 'crit') V62.hit(to, { crit: true });
    else if (kind === 'slash') V62.slash(to, { crit: true });
    else V62.shoot(from, to, { kind: 'arrow', text: '화살' });
    return 1;
  };
})();
