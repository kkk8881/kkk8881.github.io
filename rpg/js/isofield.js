/* ── 비스듬히 내려다보는 들판(아이소메트릭) ─────────────────────
   워테일즈처럼 땅을 비스듬히 내려다보는 화면 위를 일행이 실제로
   걸어 다닌다. 땅은 붓그림 천을 비스듬한 평면에 깔고, 그 위에
   붓그림 전신(사람·짐승·나무·바위)을 땅에 세워 깊이 순서대로 그린다.
   땅을 짚으면 그 자리로 걸어가고, 무엇을 짚으면 그 앞까지 걸어가
   채집·사냥·대화·입장이 이어진다. 들판·길(여정)·광산 세 화면이
   같은 엔진을 쓴다. */
(function () {
  'use strict';

  var AX = 0.88, AY = 0.54;
  var TILE = 12, TILE2 = 23;          /* 1미터가 화면에서 가로·세로로 늘어나는 비 */
  var IMG = {};
  var WAIT = [];

  function img(src) {
    if (!src) return null;
    if (IMG[src]) return IMG[src];
    var im = new Image();
    im.__ok = 0;
    im.onload = function () {
      im.__ok = 1;
      if (S && S.repaint) S.repaint();
    };
    im.src = src;
    IMG[src] = im;
    return im;
  }
  function preload(list) { (list || []).forEach(function (s) { if (s) img(s); }); }

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function hash(s) { var x = 2166136261; s = String(s || ''); for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = (x * 16777619) >>> 0; } return x >>> 0; }
  function rngOf(seed) { var x = (seed || 1) % 2147483647; if (x <= 0) x += 2147483646; return function () { x = x * 16807 % 2147483647; return (x - 1) / 2147483646; }; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  var S = null;

  /* ── 지형 천 ────────────────────────────────── */
  var GROUND = {
    village: 'plains', forest: 'forest', tomb: 'rock', tower: 'ruin', port: 'coast',
    canyon: 'stone', peaks: 'snow', lake: 'lake', swamp: 'swamp', coast: 'coast',
    ruins: 'ruin', fortress: 'stone', capital: 'plains', plains: 'steppe', temple: 'ash', domain: 'plains'
  };
  var GROUND2 = {
    village: 'steppe', forest: 'plains', tomb: 'stone', tower: 'ash', port: 'sand',
    canyon: 'rock', peaks: 'stone', lake: 'swamp', swamp: 'forest', coast: 'sand',
    ruins: 'stone', fortress: 'rock', capital: 'steppe', plains: 'ash', temple: 'steppe', domain: 'steppe'
  };
  var BASE = {
    plains: '#332a1c', forest: '#1e2617', snow: '#5a6167', sand: '#6b5a38', swamp: '#232c1c',
    ash: '#2a2119', steppe: '#3d371f', ruin: '#302c23', coast: '#37372b', lake: '#1f2b29',
    stone: '#2a2620', rock: '#1a1714'
  };

  /* ── 화면 만들기 ─────────────────────────────── */
  function mount(o) {
    unmount();
    var stage = o.stage;
    if (!stage) return null;
    var cv = document.createElement('canvas');
    cv.className = 'isocv';
    stage.insertBefore(cv, stage.firstChild);
    var mini = document.createElement('canvas');
    mini.className = 'isomini';
    mini.width = 232; mini.height = 232;
    if (!o.noMini) stage.appendChild(mini);

    var sc = {
      stage: stage, cv: cv, ctx: cv.getContext('2d'), mini: mini, mctx: mini.getContext('2d'),
      mode: o.mode || 'field', region: o.region || 'village',
      W: o.w || 60, H: o.h || 60,
      party: { x: (o.start && o.start.x != null) ? o.start.x : (o.w || 60) / 2, y: (o.start && o.start.y != null) ? o.start.y : 6, dir: 1, moving: 0, phase: 0, speed: o.speed || 2.6 },
      tx: null, ty: null, pending: null,
      trail: [], members: (o.party && o.party.members) || [],
      mount: (o.party && o.party.mount) || 'walk',
      items: (o.items || []).slice(), actors: (o.actors || []).slice(), rocks: [], decals: [],
      night: !!o.night, weather: o.weather || '맑음',
      road: o.road || null, water: o.water || null,
      cam: { x: 0, y: 0 }, camInit: 0,
      anchor: o.anchor || 0.62, zoom: o.zoom || 1,
      onItem: o.onItem || null, onArrive: o.onArrive || null, onMine: o.onMine || null,
      alive: 1, raf: 0, last: 0, t: 0, shake: 0, dust: [], parts: [], labels: o.labels !== false,
      seed: o.seed || hash(o.region + '|' + (o.mode || 'field')),
      rootSrc: o.ground || null, clock: o.clock || null,
      support: o.support || null, scroll: 0, dark: !!o.dark,
      mine: o.mine || null,
      busy: 0
    };
    S = sc;
    sc.W = o.w || 60; sc.H = o.h || 60;
    buildGround(sc, o);
    resize(sc);
    sc.cam.x = sc.party.x; sc.cam.y = sc.party.y;
    bind(sc);
    sc.last = 0; sc.raf = requestAnimationFrame(function (t) { frame(sc, t); });
    return sc;
  }
  function startPos(o) {
    return o.start || 6;
  }
  function unmount() {
    if (!S) return;
    S.alive = 0;
    if (S.raf) cancelAnimationFrame(S.raf);
    try { if (S.cv && S.cv.parentNode) S.cv.parentNode.removeChild(S.cv); } catch (e) { }
    try { if (S.mini && S.mini.parentNode) S.mini.parentNode.removeChild(S.mini); } catch (e) { }
    S = null;
  }
  function resize(sc) {
    if (!sc || !sc.cv) return;
    var r = sc.stage.getBoundingClientRect();
    var w = Math.max(120, Math.round(r.width)), h = Math.max(120, Math.round(r.height));
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    sc.w = w; sc.h = h; sc.dpr = dpr;
    sc.cv.width = Math.round(w * dpr); sc.cv.height = Math.round(h * dpr);
    sc.cv.style.width = w + 'px'; sc.cv.style.height = h + 'px';
  }
  window.addEventListener('resize', function () { try { if (S) remountScale(S); } catch (e) { } });
  function remountScale(sc) { resize(sc); }

  /* ── 땅·길·장식 ─────────────────────────────── */
  function buildGround(sc, o) {
    var terr = o.groundTex || GROUND[sc.region] || 'plains', terr2 = o.groundTex2 || GROUND2[sc.region] || 'steppe';
    sc.g1 = img('img/iso/ground-' + terr + '.jpg');
    sc.g2 = img('img/iso/ground-' + terr2 + '.jpg');
    sc.base = BASE[terr] || '#2b2418';
    preload(o.preload || []);

    /* 길: 남쪽에서 북쪽으로 살짝 굽은 길 */
    if (!sc.road && sc.mode !== 'mine') {
      var R = rngOf(sc.seed);
      var road = [];
      var x = sc.W * (0.34 + R() * 0.2);
      for (var y = -4; y <= sc.H + 4; y += 4) {
        x += (R() - 0.5) * 3.4;
        x = clamp(x, sc.W * 0.22, sc.W * 0.78);
        road.push({ x: x, y: y });
      }
      sc.road = road;
    }

    /* 바닥에 흩뿌린 것들 (잔돌·풀포기·마른가지) */
    var R2 = rngOf(sc.seed ^ 0x9e3779b9);
    sc.decals = [];
    var n = Math.round(sc.W * sc.H / 26);
    for (var i = 0; i < n; i++) {
      var k = R2();
      sc.decals.push({
        x: 1 + R2() * (sc.W - 2), y: 1 + R2() * (sc.H - 2),
        r: 0.18 + R2() * 0.5, t: k < 0.45 ? 'grass' : k < 0.72 ? 'stone' : k < 0.88 ? 'twig' : 'flower',
        a: 0.25 + R2() * 0.45
      });
    }
  }

  /* ── 좌표 ───────────────────────────────────── */
  function proj(sc, x, y) {
    var s = scaleOf(sc);
    return {
      x: sc.w / 2 + (x - y) * AX * s - (sc.cam.x - sc.party.x) * AX * s * 0,
      y: sc.h * 0
    };
  }
  function scaleOf(sc) {
    /* 화면 폭에 맞춘 1미터 크기 */
    var base = sc.w < 520 ? 22 : sc.w < 900 ? 28 : 44;
    return base * (sc.zoom || 1);
  }
  function toScreen(sc, x, y) {
    var s = scaleOf(sc);
    return {
      x: sc.w / 2 + (x - sc.cam.x) * AX * s - (y - sc.cam.y) * AX * s,
      y: sc.h * sc.anchor - ((x - sc.cam.x) + (y - sc.cam.y)) * AY * s
    };
  }
  function toWorld(sc, px, py) {
    var s = scaleOf(sc);
    var u = (px - sc.w / 2) / (AX * s);
    var v = (sc.h * sc.anchor - py) / (AY * s);
    return { x: sc.cam.x + (u + v) / 2, y: sc.cam.y + (v - u) / 2 };
  }
  function pxOf(sc, m) { return m * scaleOf(sc) * 1.25; }
  function depthF(sc, sy) {
    var f = 1 - (sy - sc.h * sc.anchor) / sc.h * 0.20;
    return clamp(f, 0.78, 1.14);
  }

  /* ── 프레임 ─────────────────────────────────── */
  function frame(sc, t) {
    if (!sc || !sc.alive) return;
    if (!sc.last) sc.last = t;
    var dt = Math.min(0.05, (t - sc.last) / 1000); sc.last = t; sc.t += dt;
    update(sc, dt);
    try { draw(sc, dt); } catch (e) { console && console.error && console.error(e); }
    sc.raf = requestAnimationFrame(function (tt) { frame(sc, tt); });
  }

  function nearestItem(sc) {
    var best = null, bd = 1e9;
    for (var i = 0; i < sc.items.length; i++) {
      var it = sc.items[i];
      if (it.gone) continue;
      var d = Math.hypot(it.x - sc.party.x, it.y - sc.party.y);
      if (d < bd) { bd = d; best = it; }
    }
    return best ? { it: best, d: bd } : null;
  }

  function update(sc, dt) {
    var p = sc.party;
    /* 움직임 */
    if (sc.tx != null) {
      var dx = sc.tx - p.x, dy = sc.ty - p.y;
      var d = Math.hypot(dx, dy);
      var sp = p.speed * (sc.mount === 'horse' ? 2.1 : sc.mount === 'fly' ? 2.6 : sc.mount === 'cart' ? 0.85 : 1);
      if (d < 0.06) {
        p.x = sc.tx; p.y = sc.ty; sc.tx = null; sc.ty = null; p.moving = 0;
        if (sc.pending) { var it = sc.pending; sc.pending = null; if (sc.onItem) sc.onItem(it); }
        else if (sc.onRockArrive) { var rf = sc.onRockArrive; sc.onRockArrive = null; rf(); }
        else if (sc.onArrive) sc.onArrive(p.x, p.y);
      } else {
        var st = Math.min(d, sp * dt);
        p.x += dx / d * st; p.y += dy / d * st;
        p.moving = 1;
        var sdx = (dx - dy);
        if (Math.abs(sdx) > 0.12) p.dir = sdx < 0 ? -1 : 1;
      }
    } else p.moving = 0;
    p.phase += dt * (p.moving ? 7.4 : 1.3);

    /* 들어갈 수 있는 곳인지 */
    if (sc.mine) {
      p.x = clamp(p.x, 0.9, sc.W - 0.9); p.y = clamp(p.y, 0.9, sc.H - 0.9);
    }

    /* 따라오는 사람들 */
    var leader = p;
    for (var i = 0; i < sc.members.length; i++) {
      var m = sc.members[i];
      if (m.x == null) { m.x = leader.x - 0.5; m.y = leader.y + 0.5; m.phase = Math.random() * 6; }
      var gap = m.gap || 0.95;
      var mx = leader.x - m.x, my = leader.y - m.y;
      var md = Math.hypot(mx, my) || 0.001;
      if (md > gap) {
        var want = md - gap;
        var mv = Math.min(want, (p.moving ? Math.max(2.2, p.speed * 1.05) : 1.4) * dt * 2.4);
        m.x += mx / md * mv; m.y += my / md * mv;
        m.moving = 1;
        var mm = (mx - my);
        if (Math.abs(mm) > 0.1) m.dir = mm < 0 ? -1 : 1;
      } else { m.moving = 0; }
      m.phase = (m.phase || 0) + dt * (m.moving ? 7.4 : 1.1);
      leader = m;
    }

    /* 길 위 사람들 */
    for (var k = 0; k < sc.actors.length; k++) {
      var a = sc.actors[k];
      if (a.kind === 'static') continue;
      a.phase = (a.phase || 0) + dt * (a.speed ? 4.2 : 0.8);
      if (a.home == null) { a.home = { x: a.x, y: a.y }; }
      if (a.wander) {
        if (a.tx == null || Math.hypot(a.tx - a.x, a.ty - a.y) < 0.2) {
          var R = Math.random;
          a.tx = clamp(a.home.x + (R() - 0.5) * a.wander * 2, 1, sc.W - 1);
          a.ty = clamp(a.home.y + (R() - 0.5) * a.wander * 2, 1, sc.H - 1);
          a.wait = 0.6 + R() * 3.2;
        }
        if (a.wait > 0) { a.wait -= dt; a.moving = 0; }
        else {
          var ax = a.tx - a.x, ay = a.ty - a.y, ad = Math.hypot(ax, ay) || 1;
          var asp = (a.speed || 0.8) * dt;
          if (ad > 0.06) {
            a.x += ax / ad * Math.min(ad, asp); a.y += ay / ad * Math.min(ad, asp);
            a.moving = 1;
            var axs = ax - ay;
            if (Math.abs(axs) > 0.08) a.dir = axs < 0 ? -1 : 1;
          } else a.moving = 0;
        }
      }
    }

    /* 여정: 길이 흘러간다 */
    if (sc.mode === 'journey' && sc.walk) {
      sc.scroll += dt * (sc.walkPace || 2.2);
      p.moving = 1; p.phase += dt * 6.2;
    }

    /* 카메라 */
    var camT = 7;
    var wantX = p.x + (sc.tx != null ? (sc.tx - p.x) * 0.35 : 0);
    var wantY = p.y + (sc.ty != null ? (sc.ty - p.y) * 0.35 : 0);
    if (!sc.camInit) { sc.cam.x = wantX; sc.cam.y = wantY; sc.camInit = 1; }
    else {
      sc.cam.x = lerp(sc.cam.x, wantX, Math.min(1, dt * camT));
      sc.cam.y = lerp(sc.cam.y, wantY, Math.min(1, dt * camT));
    }

    /* 흙먼지·불티 */
    if (p.moving && Math.random() < dt * 9) {
      sc.dust.push({ x: p.x + (Math.random() - 0.5) * 0.5, y: p.y + (Math.random() - 0.5) * 0.5, r: 0.1 + Math.random() * 0.16, a: 0.5, vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.2) * 0.2 });
    }
    for (var q = sc.dust.length - 1; q >= 0; q--) {
      var d0 = sc.dust[q];
      d0.x += d0.vx * dt; d0.y += d0.vy * dt; d0.a -= dt * 1.3; d0.r += dt * 0.25;
      if (d0.a <= 0) sc.dust.splice(q, 1);
    }
    for (var w = sc.parts.length - 1; w >= 0; w--) {
      var pp = sc.parts[w];
      pp.x += pp.vx * dt; pp.y += pp.vy * dt; pp.vy -= 3.2 * dt; pp.life -= dt;
      if (pp.life <= 0) sc.parts.splice(w, 1);
    }
    if (sc.shake > 0) sc.shake = Math.max(0, sc.shake - dt * 2.6);
  }

  /* ── 그리기 ─────────────────────────────────── */
  function draw(sc, dt) {
    var g = sc.ctx, w = sc.w, h = sc.h, dpr = sc.dpr || 1;
    if (g.reset) { try { g.reset(); } catch (e) { } }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    g.fillStyle = sc.base; g.fillRect(0, 0, w, h);

    var s = scaleOf(sc), shx = 0, shy = 0;
    if (sc.shake > 0) { shx = (Math.random() - 0.5) * sc.shake * 9; shy = (Math.random() - 0.5) * sc.shake * 9; }

    /* 땅: 비스듬한 평면 */
    var ox = w / 2 + (sc.cam.y - sc.cam.x) * AX * s + shx;
    var oy = h * sc.anchor + (sc.cam.x + sc.cam.y) * AY * s + shy;
    var M = [AX * s, -AY * s, -AX * s, -AY * s, ox, oy];
    /* 천 조각은 변환 없는 상태에서 만든다 */
    if (sc.g1 && sc.g1.__ok && !sc.pat2) sc.pat2 = g.createPattern(sc.g1, 'repeat');
    if (sc.g2 && sc.g2.__ok && !sc.pat3) sc.pat3 = g.createPattern(sc.g2, 'repeat');
    if (sc.g1 && sc.g1.__ok && !sc.pat) sc.pat = sc.pat2;
    g.save();
    g.setTransform(dpr * M[0], dpr * M[1], dpr * M[2], dpr * M[3], dpr * M[4], dpr * M[5]);
    var off = sc.mode === 'journey' ? (sc.scroll % sc.H) : 0;
    /* 바닥 천: 이음매 없는 천 조각을 바둑판처럼 깐다 */
    if (sc.g1 && sc.g1.__ok && !window.ISO_NOGROUND) {
      var T = TILE, i0, j0, pad = 26;
      var c0 = -Math.ceil(pad / T), r0 = -Math.ceil(pad / T);
      var nc = Math.ceil((sc.W + pad * 2) / T) + 1, nr = Math.ceil((sc.H + pad * 2) / T) + 1;
      var y0 = sc.mode === 'journey' ? -off : 0;
      for (j0 = 0; j0 < nr; j0++) {
        for (i0 = 0; i0 < nc; i0++) tileDraw(g, sc.g1, (c0 + i0) * T, (r0 + j0) * T + y0, T, c0 + i0, r0 + j0);
      }
      if (sc.mode === 'journey') {
        for (i0 = 0; i0 < nc; i0++) tileDraw(g, sc.g1, (c0 + i0) * T, (r0 + nr) * T + y0, T, c0 + i0, r0 + nr);
      }
      if (false) {
        var T2 = TILE2, c2 = -Math.ceil(26 / T2), r2 = -Math.ceil(26 / T2);
        var nc2 = Math.ceil((sc.W + 52) / T2) + 1, nr2 = Math.ceil((sc.H + 52) / T2) + 1;
        g.globalAlpha = 0.06; g.globalCompositeOperation = 'soft-light';
        for (j0 = 0; j0 < nr2; j0++) {
          for (i0 = 0; i0 < nc2; i0++) tileDraw(g, sc.g2, (c2 + i0) * T2, (r2 + j0) * T2 + y0 * 0.55, T2, c2 + i0, r2 + j0);
        }
        g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      }
    } else {
      g.globalAlpha = 1; g.fillStyle = sc.base; g.fillRect(0, 0, sc.W, sc.H);
    }
    g.globalAlpha = 1;
    /* 바닥 얼룩 */
    var R = rngOf(sc.seed ^ 0x51ed270b);
    g.globalCompositeOperation = 'soft-light';
    for (var i = 0; i < 34; i++) {
      var bx = R() * sc.W, by = R() * sc.H, br = 1.2 + R() * 2.6;
      var gg = g.createRadialGradient(bx, by, 0, bx, by, br);
      var dark = R() < 0.5;
      gg.addColorStop(0, dark ? 'rgba(40,34,22,.16)' : 'rgba(214,200,160,.09)');
      gg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gg;
      g.beginPath(); g.arc(bx, by, br, 0, 6.2832); g.fill();
    }
    g.globalCompositeOperation = 'source-over';

    /* 길 */
    if (sc.road && sc.road.length > 1 && !sc.mine) {
      g.lineCap = 'round'; g.lineJoin = 'round';
      var passes = sc.mode === 'journey' ? [0, sc.H] : [0];
      for (var pz = 0; pz < passes.length; pz++) {
        g.save(); g.translate(0, passes[pz] - off);
        g.strokeStyle = 'rgba(30,24,16,.34)'; g.lineWidth = 4.6;
        g.beginPath();
        for (var ri = 0; ri < sc.road.length; ri++) { var rp = sc.road[ri]; if (ri) g.lineTo(rp.x, rp.y); else g.moveTo(rp.x, rp.y); }
        g.stroke();
        g.strokeStyle = 'rgba(126,106,76,.22)'; g.lineWidth = 2.4;
        g.stroke();
        g.setLineDash([0.6, 1.6]); g.strokeStyle = 'rgba(200,176,126,.12)'; g.lineWidth = 0.55;
        g.stroke(); g.setLineDash([]);
        g.restore();
      }
    }

    /* 물 */
    if (sc.water && sc.water.length) {
      for (var wi = 0; wi < sc.water.length; wi++) {
        var wa = sc.water[wi];
        var gp = g.createRadialGradient(wa.x, wa.y, 0, wa.x, wa.y, wa.r);
        gp.addColorStop(0, 'rgba(46,72,74,.86)');
        gp.addColorStop(0.72, 'rgba(38,58,60,.72)');
        gp.addColorStop(1, 'rgba(30,44,44,0)');
        g.fillStyle = gp;
        g.beginPath(); g.ellipse(wa.x, wa.y, wa.r, wa.r * 0.72, 0, 0, 6.2832); g.fill();
        g.strokeStyle = 'rgba(180,206,200,.10)'; g.lineWidth = 0.14;
        for (var rr = 0; rr < 5; rr++) {
          g.beginPath();
          g.ellipse(wa.x + (rr - 2) * wa.r * 0.2, wa.y - rr * 0.4, wa.r * (0.34 + rr * 0.09), wa.r * 0.1, 0, 0, 6.2832);
          g.stroke();
        }
      }
    }

    /* 잔돌·풀포기 */
    for (var di = 0; di < sc.decals.length; di++) {
      var dc = sc.decals[di];
      g.fillStyle = dc.t === 'flower' ? 'rgba(206,186,132,' + dc.a + ')' : 'rgba(20,16,10,' + dc.a + ')';
      if (dc.t === 'grass') {
        g.strokeStyle = 'rgba(28,32,18,' + dc.a + ')'; g.lineWidth = 0.05;
        for (var b = 0; b < 4; b++) {
          g.beginPath(); g.moveTo(dc.x + b * 0.06, dc.y);
          g.quadraticCurveTo(dc.x + b * 0.08 + 0.1, dc.y - dc.r * 0.6, dc.x + b * 0.1 + 0.16, dc.y - dc.r);
          g.stroke();
        }
      } else if (dc.t === 'stone') {
        g.beginPath(); g.ellipse(dc.x, dc.y, dc.r * 0.5, dc.r * 0.3, 0, 0, 6.2832); g.fill();
        g.fillStyle = 'rgba(150,142,120,.10)';
        g.beginPath(); g.ellipse(dc.x - dc.r * 0.1, dc.y - dc.r * 0.08, dc.r * 0.3, dc.r * 0.16, 0, 0, 6.2832); g.fill();
      } else if (dc.t === 'twig') {
        g.strokeStyle = 'rgba(26,20,12,' + dc.a + ')'; g.lineWidth = 0.07;
        g.beginPath(); g.moveTo(dc.x - dc.r, dc.y); g.lineTo(dc.x + dc.r, dc.y + dc.r * 0.2); g.stroke();
      } else {
        g.beginPath(); g.arc(dc.x, dc.y, dc.r * 0.18, 0, 6.2832); g.fill();
      }
    }
    g.restore();

    /* ── 땅 위에 세울 것들: 깊이 순서 ── */
    var list = [];
    function wrapY(y) {
      if (sc.mode !== 'journey') return y;
      var d = y - sc.party.y - sc.scroll, H = sc.H;
      while (d < -H / 2) d += H; while (d > H / 2) d -= H;
      return sc.party.y + d;
    }
    function push(o) { o.wy = wrapY(o.y); o.sy = toScreen(sc, o.x, o.wy).y; list.push(o); }
    /* 나무·바위 같은 것 */
    for (var ai = 0; ai < sc.actors.length; ai++) {
      var ac = sc.actors[ai];
      if (ac.hidden) continue;
      push({ kind: 'actor', a: ac, x: ac.x, y: ac.y });
    }
    /* 거둘 것·짐승 */
    for (var ii = 0; ii < sc.items.length; ii++) {
      var it = sc.items[ii];
      if (it.gone) continue;
      push({ kind: 'item', a: it, x: it.x, y: it.y });
    }
    /* 광산 바위 */
    if (sc.mine) {
      for (var mi = 0; mi < sc.rocks.length; mi++) {
        var rk = sc.rocks[mi];
        if (rk.open || !rockVisible(sc, rk)) continue;
        push({ kind: 'rock', a: rk, x: rk.x + sc.mine.cell, y: rk.y + sc.mine.cell });
      }
    }
    /* 일행 */
    for (var pi = sc.members.length - 1; pi >= 0; pi--) {
      var pm = sc.members[pi];
      push({ kind: 'member', a: pm, x: pm.x, y: pm.y });
    }
    push({ kind: 'leader', a: sc.party, x: sc.party.x, y: sc.party.y });

    list.sort(function (p, q) { return p.sy - q.sy; });

    for (var li = 0; li < list.length; li++) {
      var o = list[li];
      if (o.a) o.a.__wy = o.wy;
      if (o.kind === 'actor') drawActor(sc, g, o.a);
      else if (o.kind === 'item') drawItem(sc, g, o.a);
      else if (o.kind === 'rock') drawRock(sc, g, o.a);
      else if (o.kind === 'member') drawMember(sc, g, o.a, shx, shy);
      else if (o.kind === 'leader') drawLeader(sc, g, shx, shy);
    }

    /* 흙먼지·불티 */
    for (var di2 = 0; di2 < sc.dust.length; di2++) {
      var dd = sc.dust[di2], dp = toScreen(sc, dd.x, dd.y);
      g.fillStyle = 'rgba(150,132,100,' + (dd.a * 0.5) + ')';
      g.beginPath(); g.ellipse(dp.x, dp.y, dd.r * s * 0.9, dd.r * s * 0.42, 0, 0, 6.2832); g.fill();
    }
    for (var p2 = 0; p2 < sc.parts.length; p2++) {
      var pt = sc.parts[p2], pp2 = toScreen(sc, pt.x, pt.y);
      g.fillStyle = pt.c;
      g.globalAlpha = Math.max(0, Math.min(1, pt.life * 2));
      g.beginPath(); g.arc(pp2.x, pp2.y - pt.z * s * 0.5, pt.r * s * 0.5, 0, 6.2832); g.fill();
      g.globalAlpha = 1;
    }

    /* 이름표 */
    if (sc.labels) drawLabels(sc, g);

    /* 빛·날씨 */
    drawLight(sc, g);
    drawWeather(sc, g, dt);
    if (sc.mini.parentNode) drawMini(sc);
  }

  /* ── 일행 ───────────────────────────────────── */
  function shadow(g, x, y, wpx, a) {
    var gr = g.createRadialGradient(x, y, 0, x, y, wpx);
    gr.addColorStop(0, 'rgba(6,5,3,' + (a || 0.42) + ')');
    gr.addColorStop(0.55, 'rgba(6,5,3,' + (a || 0.42) * 0.5 + ')');
    gr.addColorStop(1, 'rgba(6,5,3,0)');
    g.fillStyle = gr;
    g.beginPath(); g.ellipse(x, y, wpx, wpx * 0.36, 0, 0, 6.2832); g.fill();
  }
  function figure(g, im, sx, sy, hpx, flip, alpha, lean) {
    if (!im || !im.__ok || !hpx) return;
    var wpx = hpx * (im.naturalWidth / im.naturalHeight);
    g.save();
    g.translate(sx, sy);
    if (flip < 0) g.scale(-1, 1);
    if (lean) g.rotate(lean);
    g.globalAlpha = alpha == null ? 1 : alpha;
    g.drawImage(im, -wpx / 2, -hpx, wpx, hpx);
    g.restore();
  }
  function partyFigures(sc) {
    var M = sc.mount || 'walk';
    if (M === 'horse') return [{ src: 'img/art/mount-horse.png', h: 2.5, gap: 0 }];
    return null;
  }
  function hsp(sc) { return pxOf(sc, 1.82); }
  function leaderSrc(sc) {
    var M = sc.mount;
    if (M === 'horse') return 'img/art/mount-horse.png';
    if (M === 'fly') return 'img/art/mount-griffin.png';
    if (M === 'boat') return 'img/art/mount-boat.png';
    return (window.heroFigUrl ? heroFigUrl() : 'img/btl/hero.png');
  }
  function drawLeader(sc, g, shx, shy) {
    var p = sc.party, pos = toScreen(sc, p.x, p.y);
    pos.x += shx || 0; pos.y += shy || 0;
    var f = depthF(sc, pos.y);
    var M = sc.mount;
    if (M === 'horse') {
      var him = img('img/art/mount-horse.png');
      shadow(g, pos.x, pos.y, 26 * f, 0.5);
      var bob = p.moving ? Math.sin(p.phase) * 1.4 : 0;
      fig(g, him, pos.x, pos.y - bob, pxOf(sc, 2.6) * f, p.dir, 1, p.moving ? Math.sin(p.phase * 0.5) * 0.012 : 0);
      return;
    }
    if (M === 'fly') {
      var fim = img('img/art/mount-griffin.png');
      var fl = Math.sin(p.phase * 1.4) * 2.2;
      shadow(g, pos.x + 4, pos.y, 30 * f, 0.22);
      fig(g, fim, pos.x, pos.y - pxOf(sc, 1.4) - fl, pxOf(sc, 3.1) * f, p.dir, 1, Math.sin(p.phase) * 0.03);
      return;
    }
    if (M === 'boat') {
      var bim = img('img/art/mount-boat.png');
      shadow(g, pos.x, pos.y + 2, 32 * f, 0.28);
      fig(g, bim, pos.x, pos.y - 2 + Math.sin(p.phase * 0.8) * 1.4, pxOf(sc, 1.9) * f, p.dir, 1, Math.sin(p.phase * 0.6) * 0.02);
      fig(g, img(leaderSrc(sc)), pos.x - p.dir * pxOf(sc, 0.14) * f, pos.y - pxOf(sc, 0.55) + Math.sin(p.phase * 0.8) * 1.4, pxOf(sc, 1.5) * f, p.dir, 1, 0);
      return;
    }
    /* 걸어서 */
    var src = leaderSrc(sc);
    var halo = g.createRadialGradient(pos.x, pos.y - hsp(sc) * 0.5, 2, pos.x, pos.y - hsp(sc) * 0.5, hsp(sc) * 0.95);
    halo.addColorStop(0, 'rgba(255,214,150,.16)');
    halo.addColorStop(1, 'rgba(255,214,150,0)');
    g.fillStyle = halo;
    g.beginPath(); g.arc(pos.x, pos.y - hsp(sc) * 0.5, hsp(sc) * 0.95, 0, 6.2832); g.fill();
    var im = img(src);
    var hpx = pxOf(sc, 1.82) * f * (sc.heroScale || 1);
    var bob = p.moving ? Math.abs(Math.sin(p.phase)) * 2.1 : Math.sin(sc.t * 1.6) * 0.5;
    shadow(g, pos.x, pos.y, 13 * f, 0.46);
    try { g.filter = 'drop-shadow(0 0 3px rgba(0,0,0,.85))'; } catch (e) { }
    fig(g, im, pos.x, pos.y - bob, hpx, p.dir, 1, p.moving ? Math.sin(p.phase) * 0.018 * p.dir : 0);
    g.filter = 'none';
    /* 짐수레 */
    if (sc.cart && sc.cart.x != null) {
      var cp = toScreen(sc, sc.cart.x, sc.cart.y);
      var cf = depthF(sc, cp.y);
      shadow(g, cp.x, cp.y, 18 * cf, 0.4);
      fig(g, img('img/npc/sp-handcart.png'), cp.x, cp.y, pxOf(sc, 0.9) * cf, sc.cart.dir || 1, 1, 0);
    }
  }
  function drawMember(sc, g, m, shx, shy) {
    var pos = toScreen(sc, m.x, m.y);
    pos.x += shx || 0; pos.y += shy || 0;
    var f = depthF(sc, pos.y);
    var im = img(m.src);
    var hpx = pxOf(sc, (m.h || 1.7)) * f;
    var bob = m.moving ? Math.abs(Math.sin(m.phase || 0)) * 1.8 : Math.sin(sc.t * 1.3 + m.x) * 0.4;
    shadow(g, pos.x, pos.y, hpx * 0.2, 0.4);
    try { g.filter = 'drop-shadow(0 0 2px rgba(0,0,0,.7))'; } catch (e) { }
    fig(g, im, pos.x, pos.y - bob, hpx, m.dir || 1, 1, m.moving ? Math.sin(m.phase || 0) * 0.016 * (m.dir || 1) : 0);
    g.filter = 'none';
  }
  function drawActor(sc, g, a) {
    var pos = toScreen(sc, a.x, a.__wy != null ? a.__wy : a.y);
    var f = depthF(sc, pos.y);
    var im = img(a.src);
    var hpx = pxOf(sc, (a.h || 1.8)) * f;
    var bob = a.moving ? Math.abs(Math.sin(a.phase || 0)) * 1.5 : 0;
    if (a.kind !== 'bush' && a.kind !== 'rock') shadow(g, pos.x, pos.y, hpx * (a.kind === 'tree' ? 0.34 : 0.2), a.kind === 'tree' ? 0.42 : 0.36);
    fig(g, im, pos.x, pos.y - bob, hpx, a.dir || 1, a.a == null ? 1 : a.a, 0);
  }
  function drawItem(sc, g, it) {
    var pos = toScreen(sc, it.x, it.__wy != null ? it.__wy : it.y);
    var f = depthF(sc, pos.y);
    var im = img(it.src);
    var hpx = pxOf(sc, (it.h || 1.5)) * f;
    var bob = it.bob ? Math.sin(sc.t * 1.7 + it.x * 2) * 1.2 : 0;
    shadow(g, pos.x, pos.y, hpx * (it.shadow == null ? 0.22 : it.shadow), it.alpha ? 0.3 : 0.4);
    fig(g, im, pos.x, pos.y - bob, hpx, it.dir || 1, it.alpha == null ? 1 : it.alpha, 0);
    if (it.glow) {
      var gr = g.createRadialGradient(pos.x, pos.y - hpx * 0.4, 0, pos.x, pos.y - hpx * 0.4, hpx * 0.7);
      gr.addColorStop(0, 'rgba(255,214,132,.22)');
      gr.addColorStop(1, 'rgba(255,214,132,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(pos.x, pos.y - hpx * 0.4, hpx * 0.7, 0, 6.2832); g.fill();
    }
  }

  /* ── 광산 바위 ──────────────────────────────── */
  function drawRock(sc, g, rk) {
    var cell = sc.mine.cell;
    var x0 = rk.x, y0 = rk.y;
    var jx = 0, jy = 0;
    var a = toScreen(sc, x0 + jx, y0 + jy), b = toScreen(sc, x0 + cell - jx * .6, y0 + jy * .4), c = toScreen(sc, x0 + cell - jy * .5, y0 + cell - jx * .5), d = toScreen(sc, x0 + jy * .4, y0 + cell - jy * .6);
    var hgt = (sc.mine.wallH || 1.5) * AY * scaleOf(sc) * 2;
    /* 위면 */
    g.save();
    g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(c.x, c.y); g.lineTo(d.x, d.y); g.closePath();
    g.clip();
    var im = img(rk.src || 'img/iso/cavewall.png');
    if (im && im.__ok) {
      var minx = Math.min(a.x, b.x, c.x, d.x), maxx = Math.max(a.x, b.x, c.x, d.x);
      var miny = Math.min(a.y, b.y, c.y, d.y), maxy = Math.max(a.y, b.y, c.y, d.y);
      g.globalAlpha = 1;
      var ss = 380 + (rk.seed % 1) * 240;
      g.drawImage(im, rk.sx || 0, rk.sy || 0, ss, ss, minx - 3, miny - 3, (maxx - minx) + 6, (maxy - miny) + 6);
      var shade = 0.04 + ((rk.i * 7 + rk.j * 13) % 7) * 0.018;
      g.fillStyle = 'rgba(8,6,4,' + shade.toFixed(2) + ')';
      g.fillRect(minx - 3, miny - 3, (maxx - minx) + 6, (maxy - miny) + 6);
      /* 북쪽 모서리에 빛 */
      g.strokeStyle = 'rgba(255,226,178,.22)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.moveTo(a.x, a.y); g.lineTo(d.x, d.y); g.stroke();
      /* 바닥에 드리우는 그늘 */
      g.fillStyle = 'rgba(0,0,0,.30)';
      g.beginPath();
      g.moveTo(d.x, d.y + hgt * .15); g.lineTo(c.x, c.y + hgt * .15);
      g.lineTo(c.x - 10, c.y + hgt * .15 + 12); g.lineTo(d.x - 10, d.y + hgt * .15 + 12);
      g.closePath(); g.fill();
    } else { g.fillStyle = rk.col || '#2b2621'; g.fillRect(0, 0, sc.w, sc.h); }
    /* 깊이 그늘 */
    var grd = g.createLinearGradient(0, (a.y + b.y) / 2, 0, c.y);
    grd.addColorStop(0, 'rgba(255,232,196,.10)');
    grd.addColorStop(0.5, 'rgba(0,0,0,0)');
    grd.addColorStop(1, 'rgba(0,0,0,.42)');
    g.fillStyle = grd;
    g.fillRect(Math.min(a.x, d.x) - 2, Math.min(a.y, b.y) - 2, Math.abs(b.x - a.x) + Math.abs(d.x - a.x) + 6, Math.abs(c.y - a.y) + Math.abs(b.y - a.y) + 6);
    g.restore();
    /* 남쪽 옆면 */
    g.save();
    g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(c.x, c.y); g.lineTo(c.x, c.y + hgt); g.lineTo(d.x, d.y + hgt); g.closePath();
    g.clip();
    if (im && im.__ok) {
      g.globalAlpha = 0.9;
      g.drawImage(im, rk.sx || 0, (rk.sy || 0) + 120, 380, 380, d.x - 6, d.y - 6, Math.abs(c.x - d.x) + 12, hgt + 24);
    } else { g.fillStyle = '#241c14'; g.fillRect(d.x, d.y, c.x - d.x, hgt); }
    var sg = g.createLinearGradient(0, d.y, 0, d.y + hgt);
    sg.addColorStop(0, 'rgba(60,48,34,.30)'); sg.addColorStop(1, 'rgba(6,5,4,.86)');
    g.fillStyle = sg; g.fillRect(Math.min(d.x, c.x) - 6, d.y - 6, Math.abs(c.x - d.x) + 12, hgt + 24);
    g.restore();
    /* 동쪽 옆면 */
    g.save();
    g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(b.x, b.y); g.lineTo(b.x, b.y + hgt); g.lineTo(c.x, c.y + hgt); g.closePath();
    g.clip();
    if (im && im.__ok) {
      g.globalAlpha = 0.75;
      g.drawImage(im, (rk.sx || 0) + 160, rk.sy || 0, 340, 340, c.x - 6, c.y - 6, Math.abs(b.x - c.x) + 12, hgt + 24);
    } else { g.fillStyle = '#1a140f'; g.fillRect(c.x, c.y, b.x - c.x, hgt); }
    var sg2 = g.createLinearGradient(0, c.y, 0, c.y + hgt);
    sg2.addColorStop(0, 'rgba(40,32,22,.34)'); sg2.addColorStop(1, 'rgba(4,3,2,.9)');
    g.fillStyle = sg2; g.fillRect(Math.min(c.x, b.x) - 6, c.y - 6, Math.abs(b.x - c.x) + 12, hgt + 24);
    g.restore();
    g.globalAlpha = 1;
    /* 금 간 자국 */
    if (rk.hp != null && rk.hp < rk.hp0) {
      var t = 1 - rk.hp / rk.hp0;
      g.strokeStyle = 'rgba(8,6,4,.85)'; g.lineWidth = Math.max(1, 1.1 * t * 2);
      var cx = (a.x + c.x) / 2, cy = (a.y + c.y) / 2;
      for (var i = 0; i < 3 + Math.floor(t * 4); i++) {
        g.beginPath(); g.moveTo(cx, cy);
        var ang = i * 1.7 + rk.seed;
        g.lineTo(cx + Math.cos(ang) * (10 + t * 16), cy + Math.sin(ang) * (6 + t * 9));
        g.stroke();
      }
      if (rk.vein) {
        g.fillStyle = rk.vein; g.globalAlpha = 0.5 + 0.4 * Math.sin(sc.t * 3 + rk.seed);
        g.beginPath(); g.arc(cx, cy, 2.4 + t * 2, 0, 6.2832); g.fill(); g.globalAlpha = 1;
      }
    }
  }

  /* ── 이름표 ─────────────────────────────────── */
  function drawLabels(sc, g) {
    g.textAlign = 'center'; g.textBaseline = 'middle';
    var shown = [];
    var p = sc.party;
    for (var i = 0; i < sc.items.length; i++) {
      var it = sc.items[i];
      if (it.gone || !it.label) continue;
      var d = Math.hypot(it.x - p.x, it.y - p.y);
      if (d > 13) continue;
      var pos = toScreen(sc, it.x, it.y);
      var f = depthF(sc, pos.y);
      var hpx = pxOf(sc, (it.h || 1.5)) * f;
      shown.push({ pos: pos, hpx: hpx, it: it, d: d, a: it.sub });
    }
    var boxes = [];
    for (var k = 0; k < shown.length; k++) {
      var sh = shown[k];
      if (boxes.some(function (b) { return Math.abs(b.x - sh.pos.x) < 90 && Math.abs(b.y - sh.pos.y) < 22; })) continue;
      var alpha = clamp(1.25 - sh.d / 13, 0.15, 0.95);
      var fs = sc.w < 520 ? 10.5 : 11.5;
      g.font = '600 ' + fs + 'px "Noto Sans KR","Malgun Gothic",system-ui,sans-serif';
      var tw = g.measureText(sh.it.label).width;
      var pad = 5;
      var bw = tw + pad * 2, bh = fs + 9;
      var bx = sh.pos.x - bw / 2, by = sh.pos.y - sh.hpx - bh - 6;
      if (bx < 2) bx = 2; if (bx + bw > sc.w - 2) bx = sc.w - 2 - bw;
      if (by < 4) by = 4;
      boxes.push({ x: bx + bw / 2, y: by + bh / 2 });
      g.globalAlpha = alpha;
      g.fillStyle = 'rgba(12,10,7,.62)';
      roundRect(g, bx, by, bw, bh, 5); g.fill();
      g.strokeStyle = 'rgba(201,162,39,.30)'; g.lineWidth = 1;
      roundRect(g, bx, by, bw, bh, 5); g.stroke();
      g.fillStyle = sh.it.tone || '#f0e2c4';
      g.fillText(sh.it.label, bx + bw / 2, by + bh / 2 + 0.5);
      if (sh.a) {
        g.font = '500 ' + (fs - 1.5) + 'px "Noto Sans KR","Malgun Gothic",system-ui,sans-serif';
        g.fillStyle = 'rgba(214,198,166,.75)';
        g.fillText(sh.a, bx + bw / 2, by + bh + 7);
      }
      g.globalAlpha = 1;
    }
  }
  /* 천 조각을 거울처럼 뒤집어 가며 이어 붙인다: 이음매가 생기지 않는다 */
  function tileDraw(g, im, x, y, T, i, j) {
    var fx = 1, fy = 1;
    g.save();
    g.translate(x + T / 2, y + T / 2);
    g.scale(fx, fy);
    g.drawImage(im, -T / 2, -T / 2, T, T);
    g.restore();
  }
  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
    g.closePath();
  }

  /* ── 빛과 날씨 ──────────────────────────────── */
  function drawLight(sc, g) {
    var h = sc.h, w = sc.w;
    if (sc.dark) {
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = 'rgba(10,8,6,.34)'; g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'source-over';
      var mp = toScreen(sc, sc.party.x, sc.party.y);
      var mg = g.createRadialGradient(mp.x, mp.y - 22, 8, mp.x, mp.y - 22, Math.max(w, h) * 0.72);
      mg.addColorStop(0, 'rgba(255,206,132,.58)');
      mg.addColorStop(0.35, 'rgba(255,176,86,.24)');
      mg.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalCompositeOperation = 'screen';
      g.fillStyle = mg; g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'source-over';
    }
    if (sc.night) {
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = 'rgba(30,44,78,.72)'; g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'source-over';
      /* 일행 주변 등불 */
      var p = toScreen(sc, sc.party.x, sc.party.y);
      var gr = g.createRadialGradient(p.x, p.y - 20, 10, p.x, p.y - 20, Math.max(w, h) * 0.55);
      gr.addColorStop(0, 'rgba(255,186,96,.30)');
      gr.addColorStop(0.45, 'rgba(255,166,72,.10)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalCompositeOperation = 'screen';
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'source-over';
    } else if (sc.dusk) {
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = 'rgba(196,150,104,.34)'; g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'source-over';
    }
    /* 가장자리를 어둡게 */
    var vg = g.createRadialGradient(w / 2, h * 0.55, Math.min(w, h) * 0.35, w / 2, h * 0.55, Math.max(w, h) * 0.82);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,.22)');
    g.fillStyle = vg; g.fillRect(0, 0, w, h);
  }
  var RNP = [];
  function drawWeather(sc, g, dt) {
    var w = sc.w, h = sc.h, wx = sc.weather;
    if (wx === '비') {
      g.strokeStyle = 'rgba(176,198,214,.34)'; g.lineWidth = 1;
      for (var i = 0; i < 90; i++) {
        if (!RNP[i]) RNP[i] = { x: Math.random() * w, y: Math.random() * h, v: 520 + Math.random() * 380, l: 12 + Math.random() * 18 };
        var r = RNP[i]; r.y += r.v * dt; r.x -= r.v * 0.16 * dt;
        if (r.y > h) { r.y = -20; r.x = Math.random() * w * 1.2; }
        g.beginPath(); g.moveTo(r.x, r.y); g.lineTo(r.x - 2.5, r.y + r.l); g.stroke();
      }
      g.fillStyle = 'rgba(30,44,54,.16)'; g.fillRect(0, 0, w, h);
    } else if (wx === '눈') {
      g.fillStyle = 'rgba(232,240,246,.72)';
      for (var j = 0; j < 70; j++) {
        if (!RNP[j]) RNP[j] = { x: Math.random() * w, y: Math.random() * h, v: 26 + Math.random() * 46, r: 0.8 + Math.random() * 1.9, p: Math.random() * 6 };
        var s2 = RNP[j]; s2.y += s2.v * dt; s2.x += Math.sin(sc.t * 0.9 + s2.p) * 12 * dt;
        if (s2.y > h) { s2.y = -10; s2.x = Math.random() * w; }
        g.beginPath(); g.arc(s2.x, s2.y, s2.r, 0, 6.2832); g.fill();
      }
    } else if (wx === '안개') {
      for (var k = 0; k < 3; k++) {
        var fx = ((sc.t * (8 + k * 5) + k * 180) % (w + 320)) - 160;
        var fg = g.createRadialGradient(fx, h * (0.42 + k * 0.13), 10, fx, h * (0.42 + k * 0.13), w * 0.55);
        fg.addColorStop(0, 'rgba(196,204,198,.13)');
        fg.addColorStop(1, 'rgba(196,204,198,0)');
        g.fillStyle = fg; g.fillRect(0, 0, w, h);
      }
    }
  }

  /* ── 곁지도 ─────────────────────────────────── */
  function drawMini(sc) {
    var m = sc.mctx, W = 232, H = 232;
    m.setTransform(1, 0, 0, 1, 0, 0);
    m.clearRect(0, 0, W, H);
    /* 비스듬한 땅 조각 */
    m.save();
    m.translate(W / 2, H / 2 + 12);
    m.scale(1, 0.62);
    m.rotate(-45 * Math.PI / 180);
    var k = Math.min(W, H) / Math.max(sc.W, sc.H) * 1.06;
    var ww = sc.W * k, hh = sc.H * k;
    m.fillStyle = 'rgba(16,13,9,.82)';
    m.fillRect(-ww / 2, -hh / 2, ww, hh);
    if (sc.g1 && sc.g1.__ok) {
      m.globalAlpha = 0.55; m.drawImage(sc.g1, -ww / 2, -hh / 2, ww, hh); m.globalAlpha = 1;
    }
    m.strokeStyle = 'rgba(201,162,39,.28)'; m.lineWidth = 1.2;
    m.strokeRect(-ww / 2, -hh / 2, ww, hh);
    /* 길 */
    if (sc.road && sc.road.length > 1) {
      m.strokeStyle = 'rgba(214,186,132,.55)'; m.lineWidth = 1.6;
      m.beginPath();
      for (var i = 0; i < sc.road.length; i++) {
        var p0 = sc.road[i], px = (p0.x - sc.W / 2) * k, py = (p0.y - sc.H / 2) * k;
        if (i) m.lineTo(px, py); else m.moveTo(px, py);
      }
      m.stroke();
    }
    /* 짐승·거둘 것 */
    for (var j = 0; j < sc.items.length; j++) {
      var it = sc.items[j]; if (it.gone || it.mini === false) continue;
      var ix = (it.x - sc.W / 2) * k, iy = (it.y - sc.H / 2) * k;
      m.fillStyle = it.miniCol || 'rgba(228,196,120,.8)';
      m.beginPath(); m.arc(ix, iy, it.mob ? 2.4 : 1.9, 0, 6.2832); m.fill();
    }
    /* 나 */
    var mx = (sc.party.x - sc.W / 2) * k, my = (sc.party.y - sc.H / 2) * k;
    m.fillStyle = '#ffe6ad';
    m.beginPath(); m.arc(mx, my, 3.4, 0, 6.2832); m.fill();
    m.strokeStyle = 'rgba(255,230,173,.35)'; m.lineWidth = 1;
    m.beginPath(); m.arc(mx, my, 7 + Math.sin(sc.t * 2) * 1.5, 0, 6.2832); m.stroke();
    m.restore();
    m.textAlign = 'center'; m.textBaseline = 'middle';
    m.font = '600 11px "Noto Sans KR","Malgun Gothic",system-ui,sans-serif';
    m.fillStyle = 'rgba(232,216,178,.9)';
    m.fillText('북', W / 2, 12);
  }

  /* ── 손짓 ───────────────────────────────────── */
  function bind(sc) {
    var stage = sc.stage;
    stage.addEventListener('pointerdown', function (e) {
      if (!S || S !== sc) return;
      var tg = e.target;
      while (tg && tg !== stage) { if (tg.classList && (tg.classList.contains('isoui') || tg.tagName === 'BUTTON')) return; tg = tg.parentNode; }
      var r = stage.getBoundingClientRect();
      var px = e.clientX - r.left, py = e.clientY - r.top;
      /* 가까운 것 먼저 */
      var best = null, bd = 1e9;
      for (var i = 0; i < sc.items.length; i++) {
        var it = sc.items[i]; if (it.gone) continue;
        var p = toScreen(sc, it.x, it.y);
        var f = depthF(sc, p.y), hp = pxOf(sc, (it.h || 1.5)) * f;
        var cx = p.x, cy = p.y - hp * 0.45;
        var d = Math.hypot(px - cx, py - cy) - hp * 0.35;
        if (d < bd) { bd = d; best = it; }
      }
      if (best && bd < 34) { walkToItem(sc, best); return; }
      if (sc.mine) {
        var rk = rockAtScreen(sc, px, py);
        if (rk) { walkToRock(sc, rk); return; }
      }
      var wpos = toWorld(sc, px, py);
      if (sc.mine && !walkableCell(sc, wpos.x, wpos.y)) { return; }
      sc.pending = null;
      sc.tx = clamp(wpos.x, 0.8, sc.W - 0.8);
      sc.ty = clamp(wpos.y, 0.8, sc.H - 0.8);
      if (sc.onGround) sc.onGround(sc.tx, sc.ty);
    });
  }

  function walkToItem(sc, it) {
    var p = sc.party;
    var dx = p.x - it.x, dy = p.y - it.y;
    var d = Math.hypot(dx, dy) || 1;
    var stand = (it.stand || 1.5);
    var tx = it.x + dx / d * stand, ty = it.y + dy / d * stand;
    if (sc.mine && !walkableCell(sc, tx, ty)) { tx = it.x; ty = it.y + stand; }
    sc.pending = it;
    sc.tx = clamp(tx, 0.8, sc.W - 0.8); sc.ty = clamp(ty, 0.8, sc.H - 0.8);
  }

  /* ── 광산 칸 ────────────────────────────────── */
  function cellOf(sc, x, y) {
    var c = sc.mine.cell;
    return { i: Math.floor(x / c), j: Math.floor(y / c) };
  }
  function cellOpen(sc, i, j) {
    if (i < 0 || j < 0 || i >= sc.mine.cols || j >= sc.mine.rows) return false;
    for (var k = 0; k < sc.rocks.length; k++) {
      var r = sc.rocks[k];
      if (r.i === i && r.j === j) return !!r.open;
    }
    return true;
  }
  function rockVisible(sc, rk) {
    return cellOpen(sc, rk.i - 1, rk.j) || cellOpen(sc, rk.i + 1, rk.j) ||
      cellOpen(sc, rk.i, rk.j - 1) || cellOpen(sc, rk.i, rk.j + 1);
  }
  function rockAt(sc, i, j) {
    for (var i2 = 0; i2 < sc.rocks.length; i2++) {
      var rk = sc.rocks[i2];
      if (!rk.open && rk.i === i && rk.j === j) return rk;
    }
    return null;
  }
  function walkableCell(sc, x, y) {
    var c = cellOf(sc, x, y);
    if (c.i < 0 || c.j < 0 || c.i >= sc.mine.cols || c.j >= sc.mine.rows) return false;
    return !rockAt(sc, c.i, c.j);
  }
  function rockAtScreen(sc, px, py) {
    for (var i = 0; i < sc.rocks.length; i++) {
      var rk = sc.rocks[i]; if (rk.open) continue;
      var a = toScreen(sc, rk.x, rk.y), b = toScreen(sc, rk.x + sc.mine.cell, rk.y), c = toScreen(sc, rk.x + sc.mine.cell, rk.y + sc.mine.cell), d = toScreen(sc, rk.x, rk.y + sc.mine.cell);
      if (inPoly(px, py, [a, b, c, d])) return rk;
      /* 옆면도 */
      var hh = (sc.mine.wallH || 1.5) * AY * scaleOf(sc) * 2;
      if (inPoly(px, py, [d, c, { x: c.x, y: c.y + hh }, { x: d.x, y: d.y + hh }])) return rk;
      if (inPoly(px, py, [c, b, { x: b.x, y: b.y + hh }, { x: c.x, y: c.y + hh }])) return rk;
    }
    return null;
  }
  function inPoly(x, y, pts) {
    var inside = false;
    for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      var xi = pts[i].x, yi = pts[i].y, xj = pts[j].x, yj = pts[j].y;
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  function walkToRock(sc, rk) {
    var c = sc.mine.cell, p = sc.party;
    /* 바위에 붙은 빈 칸 중 가까운 곳 */
    var opts = [[rk.i - 1, rk.j], [rk.i + 1, rk.j], [rk.i, rk.j - 1], [rk.i, rk.j + 1]];
    var best = null, bd = 1e9;
    for (var i = 0; i < opts.length; i++) {
      var o = opts[i];
      if (!walkableCell(sc, (o[0] + 0.5) * c, (o[1] + 0.5) * c)) continue;
      var wx = (o[0] + 0.5) * c, wy = (o[1] + 0.5) * c;
      var d = Math.hypot(wx - p.x, wy - p.y);
      if (d < bd) { bd = d; best = { x: wx, y: wy }; }
    }
    if (!best) return;
    sc.pending = null;
    sc.rockTarget = rk;
    sc.tx = best.x; sc.ty = best.y;
    sc.onRockArrive = function () { if (sc.onMine) sc.onMine(rk); };
  }

  /* ── 바깥에서 쓰는 것들 ─────────────────────── */
  var API = {
    mount: mount, unmount: unmount,
    scene: function () { return S; },
    get: function () { return S; },
    img: img, preload: preload,
    toScreen: function (x, y) { return S ? toScreen(S, x, y) : null; },
    toWorld: function (x, y) { return S ? toWorld(S, x, y) : null; },
    setItems: function (list) { if (!S) return; S.items = list || []; },
    addItem: function (it) { if (!S) return; S.items.push(it); },
    removeItem: function (key) {
      if (!S) return;
      for (var i = S.items.length - 1; i >= 0; i--) if (S.items[i].key === key) S.items.splice(i, 1);
    },
    setActors: function (list) { if (S) S.actors = list || []; },
    setParty: function (o) {
      if (!S) return;
      o = o || {};
      if (o.mount) S.mount = o.mount;
      if (o.members) S.members = o.members;
      if (o.x != null) { S.party.x = o.x; S.party.y = o.y; S.camInit = 0; }
    },
    setMount: function (m) { if (S) S.mount = m; },
    setWeather: function (w) { if (S) S.weather = w; },
    setNight: function (n) { if (S) S.night = !!n; },
    setDusk: function (d) { if (S) S.dusk = !!d; },
    setCart: function (c) { if (S) S.cart = c; },
    setWalk: function (on, pace) { if (S) { S.walk = !!on; if (pace) S.walkPace = pace; } },
    setScroll: function (v) { if (S) S.scroll = v; },
    shake: function (v) { if (S) S.shake = v || 1; },
    burst: function (x, y, col, n) {
      if (!S) return;
      for (var i = 0; i < (n || 10); i++) {
        var a = Math.random() * 6.2832, r = 0.6 + Math.random() * 1.6;
        S.parts.push({ x: x, y: y, z: Math.random() * 1.2, vx: Math.cos(a) * r, vy: Math.sin(a) * r * 0.6, r: 1 + Math.random() * 2.4, life: 0.5 + Math.random() * 0.6, c: col || '#e8c98c' });
      }
    },
    resize: function () { if (S) resize(S); },
    mineGrid: function (opt) {
      if (!S) return null;
      var cell = opt.cell || 2.1;
      S.mine = { cell: cell, cols: opt.cols, rows: opt.rows, wallH: opt.wallH || 1.5 };
      S.rocks = [];
      for (var j = 0; j < opt.rows; j++) {
        for (var i = 0; i < opt.cols; i++) {
          var open = false;
          if (opt.open) open = !!opt.open(i, j);
          if (open) continue;
          S.rocks.push({
            i: i, j: j, x: i * cell, y: j * cell, hp: opt.hp || 3, hp0: opt.hp || 3,
            seed: Math.random() * 6.28, src: opt.src || 'img/iso/cavewall.png',
            sx: (i * 97) % 400, sy: (j * 131) % 400,
            vein: opt.vein || null, depth: j
          });
        }
      }
      return S.mine;
    },
    openRock: function (rk) {
      if (!rk) return;
      rk.open = 1;
    },
    rockAt: function (i, j) { return S ? rockAt(S, i, j) : null; },
    cellOf: function (x, y) { return S ? cellOf(S, x, y) : null; },
    walkable: function (x, y) { return S ? walkableCell(S, x, y) : false; }
  };
  window.ISO = API;

  /* frame 밖에서 쓰는 작은 그림 함수 */
  function fig(g, im, sx, sy, hpx, flip, alpha, lean) { figure(g, im, sx, sy, hpx, flip, alpha, lean); }
})();
