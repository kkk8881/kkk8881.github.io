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
  var TILE = 8.6, TILE2 = 17.2;        /* 바닥 천 한 장이 덮는 미터 (v53: 17 → 8.6 — 큰 화면에서 결이 촘촘하게) */
  var IMG = {};
  var WAIT = [];

  function img(src) {
    if (!src) return null;
    if (IMG[src]) return IMG[src];
    var im = new Image();
    im.__ok = 0;
    im.onload = function () {
      im.__ok = 1;
      try { if (window.ISOBUILD) ISOBUILD.clear(); } catch (e) { }
      if (S && S.repaint) S.repaint();
    };
    im.onerror = function () { im.__bad = 1; };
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

  /* ── ?v=62 검사용 스위치 ──────────────────────
     바닥에 무엇이 그려지는지 하나씩 꺼 보고 확인할 수 있게 한다.
     window.ISO_SKIP = {road:1, joints:1, ...} 로 끄고, 바닥 구역 캐시를
     버린다(API.resetGround). 평소에는 아무것도 하지 않는다. */
  function sk62(k) { try { return !!(window.ISO_SKIP && window.ISO_SKIP[k]); } catch (e) { return false; } }

  /* ── 걸음걸이 ────────────────────────────────
     발은 '지난 시간'이 아니라 '실제로 움직인 거리'로 내딛는다.
     그래서 빨리 걸어도 느리게 걸어도 발이 땅을 미끄러지지 않고,
     무게가 실리는 대로 몸이 들썩이고 흙먼지가 발밑에서 인다. */
  var STRIDE = 1.58;                   /* 두 걸음(한 주기)에 나아가는 거리 */
  function ran() { try { return window.RUNON ? !!window.RUNON() : false; } catch (e) { return false; } }
  function gait(o, dist) {
    if (dist > 0.0001) o.walk = (o.walk || 0) + dist;
    var ph = (o.walk || 0) / STRIDE * Math.PI * 2;
    var step = Math.floor(ph / Math.PI);
    o.contact = (o.step != null && step !== o.step);
    o.step = step;
    o.phase = ph;
    return o.contact;
  }
  window.GAIT = { stride: STRIDE, gait: gait, running: ran };

  /* ── 지형 천 ────────────────────────────────── */
  var GROUND = {
    village: 'plains', forest: 'forest', tomb: 'rock', tower: 'ruin', port: 'coast',
    canyon: 'stone', peaks: 'snow', lake: 'lake', swamp: 'swamp', coast: 'coast',
    ruins: 'ruin', fortress: 'stone', capital: 'plains', plains: 'steppe', temple: 'ash', domain: 'plains',
    /* v51: 다른 세계의 바닥 — 지옥은 재, 저승·심연은 마른 돌, 하늘섬은 눈, 다른 세계는 회색 돌 */
    hell: 'ash', abyss: 'rock', dream: 'swamp', skyisle: 'snow', underworld: 'rock', otherworld: 'stone'
  };
  var GROUND2 = {
    village: 'steppe', forest: 'plains', tomb: 'stone', tower: 'ash', port: 'sand',
    canyon: 'rock', peaks: 'stone', lake: 'swamp', swamp: 'forest', coast: 'sand',
    ruins: 'stone', fortress: 'rock', capital: 'steppe', plains: 'ash', temple: 'steppe', domain: 'steppe',
    hell: 'stone', abyss: 'ash', dream: 'lake', skyisle: 'stone', underworld: 'ash', otherworld: 'rock'
  };
  var BASE = {
    plains: '#332a1c', forest: '#1e2617', snow: '#5a6167', sand: '#6b5a38', swamp: '#232c1c',
    ash: '#2a2119', steppe: '#3d371f', ruin: '#302c23', coast: '#37372b', lake: '#1f2b29',
    stone: '#2a2620', rock: '#1a1714'
  };
  /* 화면 가장자리에 드러나는 바닥색 (밝은 낮 기준) */
  var DAYBASE = { grass: '#6d7448', dirt: '#9a8360', forest: '#4a5a34', snow: '#a8b0b8', swamp: '#5a6444',
    ash: '#7a6a58', lake: '#6a7a72', stone: '#7c6d5c', rock: '#5a5650', cave: '#6a6055' };

  /* ── 그림 다 불러오기 전에는 화면을 세우지 않는다 ─────────
     흰·회색 상자나 도형이 바닥·건물 대신 보이는 일을 막는다. */
  var GATE_TEX = ['img/iso/wallstone.jpg', 'img/iso/planks.jpg', 'img/iso/plaster.jpg',
    'img/iso/roof-tile.jpg', 'img/iso/roof-slate.jpg', 'img/iso/pave-cobble.jpg',
    'img/iso/pave-dirt.jpg', 'img/iso/wallstone.jpg', 'img/iso/rock.png'];
  function collectGate(sc, o) {
    var out = [], seen = {};
    function add(src) { if (!src || seen[src]) return; seen[src] = 1; out.push(src); }
    if (!window.ISO_NOGATE) { GATE_TEX.forEach(add); }
    if (sc.g1) add(sc.g1.src);
    if (sc.g2) add(sc.g2.src);
    if (o.preload) o.preload.forEach(add);
    (o.items || []).forEach(function (it) { add(it.src); if (it.follow) add(it.follow.src); });
    (o.actors || []).forEach(function (a) {
      add(a.src);
      if (a.build && window.ISOBUILD && ISOBUILD.townSrcOf) {
        var b = a.build, t = b.art || b.type;
        if (t === 'stall') t = b.awning && /56,86,120|blue/.test(b.awning) ? 'stall2' : 'stall';
        add(ISOBUILD.townSrcOf(t));
      }
    });
    ((o.party && o.party.members) || []).forEach(function (m) { add(m.src); });
    add(window.heroFigUrl ? heroFigUrl() : 'img/btl/hero.png');
    if (o.party && o.party.mount === 'horse') add('img/art/mount-horse.png');
    return out;
  }
  function gateReady(sc) {
    if (!sc.gateList || !sc.gateList.length) return true;
    for (var i = 0; i < sc.gateList.length; i++) {
      var im = IMG[sc.gateList[i]];
      if (!im) { img(sc.gateList[i]); continue; }
      if (!im.__ok && !im.__bad) return false;
    }
    return true;
  }
  function drawLoading(sc) {
    var g = sc.ctx, w = sc.w, h = sc.h;
    g.setTransform(sc.dpr || 1, 0, 0, sc.dpr || 1, 0, 0);
    g.fillStyle = '#14100c'; g.fillRect(0, 0, w, h);
    var cx = w / 2, cy = h * 0.46;
    g.fillStyle = 'rgba(232,217,176,.92)';
    g.font = '600 ' + (w < 520 ? 15 : 18) + 'px "Noto Sans KR","Malgun Gothic",system-ui,sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('그림을 불러오는 중…', cx, cy);
    var bw = Math.min(190, w * .5), bh = 5;
    g.fillStyle = 'rgba(70,58,40,.9)'; g.fillRect(cx - bw / 2, cy + 22, bw, bh);
    var t = ((Date.now() - sc.gateAt) % 1200) / 1200;
    g.fillStyle = '#c9a227';
    g.fillRect(cx - bw / 2 + (bw - bw * .3) * t, cy + 22, bw * .3, bh);
  }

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
    mini.width = 336; mini.height = 336;
    mini.title = '누르면 크게 편다';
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
      onItem: o.onItem || null, onArrive: o.onArrive || null, onMine: o.onMine || null, onTick: o.onTick || null,
      alive: 1, raf: 0, last: 0, t: 0, shake: 0, dust: [], parts: [], labels: o.labels !== false,
      rings: [], flashes: [], swipes: [],
      seed: o.seed || hash(o.region + '|' + (o.mode || 'field')),
      rootSrc: o.ground || null, clock: o.clock || null,
      support: o.support || null, scroll: 0, dark: !!o.dark,
      mine: o.mine || null, pave: (o.pave || []).slice(), marks: (o.marks || []).slice(),
      exits: (o.exits || []).slice(), trails: (o.trails || []).slice(), mountain: !!o.mountain,
      onEdge: o.onEdge || null, edgeLock: 1.2, paintGround: o.paintGround || null,
      foot: [], backdrop: o.backdrop || null, sun: (o.sun === false) ? 0 : 1, light: o.light || (o.night ? 'night' : o.dusk ? 'dusk' : 'day'),
      camLook: 0, busy: 0
    };
    S = sc;
    sc.W = o.w || 60; sc.H = o.h || 60;
    buildGround(sc, o);
    resize(sc);
    sc.cam.x = sc.party.x; sc.cam.y = sc.party.y;
    bind(sc);
    sc.gateList = (o.gate === false) ? [] : collectGate(sc, o);
    sc.gateAt = sc.gateList.length ? Date.now() : 0;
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
    /* v45: 좁은 화면에서는 그림의 결을 조금 낮춰 그린다(2배 → 1.6배).
       눈에 띄는 차이는 거의 없고, 채우는 픽셀은 3분의 2로 줄어든다.
       v49: 아주 넓은 화면(1440px 안팎의 2배 화면)도 같은 이치로 결을 조금
       낮춘다 — 화면이 넓을수록 채우는 픽셀이 제곱으로 늘어 60fps를 놓치기
       때문이다. 무대 전체가 230만 픽셀을 넘지 않게 맞춘다(2배 → 1.6배). */
    var cap = (w <= 430 && (window.devicePixelRatio || 1) > 2) ? 1.6 : 2;
    /* v54: 마을 건물을 구워 두어 마을 한 판이 가벼워졌다 — 큰 화면에서 결을
       더 올려도 60fps가 지켜진다(1440@2배에서 1.34 → 1.65배).
       v55: 나무·사람·몬스터 그림까지 구워 두어(2,700,000 기기픽셀) 1.65 → 1.75배로
       올렸다. 2배(2.0)는 이 기계에서 숲의 나무가 덮는 픽셀(프레임당 1,200만) 때문에
       열 프레임에 서너 번 33ms로 떨어진다(실측) — 그 자리에서 멈춘다. */
    var fit = Math.sqrt((window.ISO_PIX_BUDGET || 2700000) / Math.max(1, w * h));
    if (fit < cap) cap = Math.max(1, fit);
    if (window.ISO_DPR_MAX) cap = window.ISO_DPR_MAX;   /* 견줌·검사용 */
    sc.capDpr = cap;
    /* v53: 프레임이 무거우면 스스로 결을 낮춘다(60fps를 지키는 쪽이 낫다).
       sc.scaleF 는 1 이하 — cap 에 곱한다. */
    if (sc.scaleF && sc.scaleF < 1) cap = Math.max(1, cap * sc.scaleF);
    var dpr = Math.min(cap, window.devicePixelRatio || 1);
    sc.w = w; sc.h = h; sc.dpr = dpr;
    sc.cv.width = Math.round(w * dpr); sc.cv.height = Math.round(h * dpr);
    sc.cv.style.width = w + 'px'; sc.cv.style.height = h + 'px';
  }
  window.addEventListener('resize', function () { try { if (S) remountScale(S); } catch (e) { } });
  function remountScale(sc) { resize(sc); }

  /* ── 땅·길·장식 ─────────────────────────────── */
  /* 들판 바닥은 밝은 낮 천(-d)을 깔고, 밤·저녁은 빛 처리에서 어둡게 만든다 */
  /* 바닥 결: 종족 실내까지 같은 표를 쓴다 */
  function paveTex(kind) {
    if (kind === 'dirt') return 'img/iso/pave-dirt.jpg';
    if (kind === 'plank') return 'img/iso/planks.jpg';
    if (kind === 'stone') return 'img/iso/wallstone.jpg';
    if (kind === 'hide') return 'img/iso/tex-hide.jpg';
    if (kind === 'leaf') return 'img/iso/tex-leaf.jpg';
    if (kind === 'obsidian') return 'img/iso/tex-obsidian.jpg';
    if (kind === 'bone') return 'img/iso/tex-bone.jpg';
    if (kind === 'ship') return 'img/iso/planks.jpg';
    return 'img/iso/pave-cobble.jpg';
  }
  function paveTint(kind) {
    if (kind === 'dirt') return 'rgba(104,86,62,.98)';
    if (kind === 'plank') return 'rgba(88,64,40,.98)';
    if (kind === 'stone') return 'rgba(88,82,72,.98)';
    if (kind === 'hide') return 'rgba(86,62,42,.98)';
    if (kind === 'leaf') return 'rgba(52,68,38,.98)';
    if (kind === 'obsidian') return 'rgba(42,40,46,.98)';
    if (kind === 'bone') return 'rgba(44,40,34,.98)';
    if (kind === 'ship') return 'rgba(84,60,38,.98)';
    return 'rgba(98,92,84,.98)';
  }

  var TEXALIAS = { steppe: 'grass', plains: 'grass', sand: 'dirt', ruin: 'dirt', coast: 'dirt', ash: 'dirt', stone: 'dirt', temple: 'dirt' };
  function groundTex(terr, dark) {
    var t = TEXALIAS[terr] || terr;
    return img('img/iso/ground-' + t + (dark ? '.jpg' : '-d.jpg'));
  }
  function buildGround(sc, o) {
    /* v52: 그 땅의 흙이 따로 있으면 그것으로 (지옥 = 재바닥) */
    var ov = (window.V52 && V52.groundOf) ? V52.groundOf(sc.region) : null;
    var terr = o.groundTex || ov || GROUND[sc.region] || 'plains', terr2 = o.groundTex2 || GROUND2[sc.region] || 'steppe';
    /* 그 땅의 흙(지옥 = 재바닥)은 이름 그대로 쓴다 — 옛 별칭표가 dirt 로 접어 버린다 */
    if (ov && !o.groundTex) {
      /* 그 땅의 빛깔을 입힌 천이 있으면 그것 (없으면 바탕 천 그대로) */
      var own = 'img/iso/ground-' + sc.region + (o.darkGround ? '.jpg' : '-d.jpg');
      sc.g1 = img(window.V52 && V52.hasGroundTex && V52.hasGroundTex(sc.region) ? own
        : 'img/iso/ground-' + ov + (o.darkGround ? '.jpg' : '-d.jpg'));
      sc.g2 = groundTex(terr2, o.darkGround);
      sc.texName = ov;
    } else {
      sc.g1 = groundTex(terr, o.darkGround);
      sc.g2 = groundTex(terr2, o.darkGround);
      sc.texName = TEXALIAS[terr] || terr;
    }
    sc.darkGround = !!o.darkGround;
    sc.base = DAYBASE[sc.texName] || '#6a5c46';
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
    /* v52: 다른 세계의 바닥에 풀포기·꽃이 돋지 않게 (그 땅의 소품은 V52 가 얹는다) */
    var bare = !!(window.V52 && V52.decoOf && V52.decoOf(sc.region));
    for (var i = 0; i < n; i++) {
      var k = R2();
      sc.decals.push({
        x: 1 + R2() * (sc.W - 2), y: 1 + R2() * (sc.H - 2),
        r: 0.18 + R2() * 0.5,
        t: bare ? (k < 0.55 ? 'stone' : 'twig') : (k < 0.45 ? 'grass' : k < 0.72 ? 'stone' : k < 0.88 ? 'twig' : 'flower'),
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
  function fade(col, a) {
    var c = String(col || '#ffffff').replace('#', '');
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    return 'rgba(' + parseInt(c.substr(0, 2), 16) + ',' + parseInt(c.substr(2, 2), 16) + ',' + parseInt(c.substr(4, 2), 16) + ',' + a + ')';
  }
  function hexRgb(h) {    var c = String(h || '#6d7448').replace('#', '');
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    return parseInt(c.substr(0, 2), 16) + ',' + parseInt(c.substr(2, 2), 16) + ',' + parseInt(c.substr(4, 2), 16);
  }
  function depthF(sc, sy) {
    var f = 1 - (sy - sc.h * sc.anchor) / sc.h * 0.20;
    return clamp(f, 0.78, 1.14);
  }

  /* ── 프레임 ─────────────────────────────────── */
  function frame(sc, t) {
    SPB_FRAME = 0;
    if (!sc || !sc.alive) return;
    if (!sc.last) sc.last = t;
    var dt = Math.min(0.05, (t - sc.last) / 1000); sc.last = t; sc.t += dt;
    /* v53: 프레임 시간을 재어 화면 결을 조절한다 (window.ISO_ADAPT=0 이면 그대로) */
    if (window.ISO_ADAPT === 1) {
      sc.__ft = (sc.__ft || 0) * .9 + (t - (sc.__lt || t)) * .1;
      sc.__lt = t;
      sc.__fn = (sc.__fn || 0) + 1;
      if (sc.__fn > 70) {
        sc.__fn = 0;
        var cur = sc.dpr || 1, capd = sc.capDpr || 2;
        if (sc.__ft > 19.5 && cur > 1.06) {
          sc.scaleF = Math.max(.62, (cur / capd) - .1);
          try { resize(sc); } catch (e) { }
          sc.__ft = 16.7;
        } else if (sc.__ft < 15.2 && (cur / capd) < .995) {
          sc.scaleF = Math.min(1, (cur / capd) + .08);
          try { resize(sc); } catch (e) { }
          sc.__ft = 16.7;
        }
      }
    }
    /* 한 번의 잘못이 화면 전체를 멈추지 않게 한다 (상호작용 처리 중 오류 포함) */
    try { update(sc, dt); }
    catch (e) {
      sc.errN = (sc.errN || 0) + 1;
      try { (window.__errs = window.__errs || []).push('update:' + (e && e.message)); } catch (e2) { }
      if (sc.errN < 4 && window.console && console.error) console.error(e);
    }
    try { draw(sc, dt); } catch (e) { console && console.error && console.error(e); }
    sc.raf = requestAnimationFrame(function (tt) { frame(sc, tt); });
  }

  /* 단단한 것(나무·바위)에 몸이 닿는가 */
  function solidAt(sc, x, y) {
    var i, o, r;
    for (i = 0; i < sc.actors.length; i++) {
      o = sc.actors[i];
      if (!o.solid) continue;
      r = o.solidR || .6;
      if (Math.hypot(o.x - x, o.y - y) < r) return true;
    }
    for (i = 0; i < sc.items.length; i++) {
      o = sc.items[i];
      if (!o.solid || o.gone) continue;
      r = o.solidR || .45;
      if (Math.hypot(o.x - x, o.y - y) < r) return true;
    }
    return false;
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
    if (sc.gateAt) {
      if (gateReady(sc) || Date.now() - sc.gateAt > 6000) { sc.gateAt = 0; }
      else return;
    }
    var p = sc.party;
    /* 지난 프레임에서 실제로 움직였는가 (건물에 밀려 제자리인지 살핀다) */
    var settled = (sc.lastPX != null && Math.hypot(p.x - sc.lastPX, p.y - sc.lastPY) < 0.012);
    sc.lastPX = p.x; sc.lastPY = p.y;
    if (sc.tx != null) sc.stuckT = settled ? (sc.stuckT || 0) + dt : 0;
    else sc.stuckT = 0;
    if (sc.stuckT > 1.2) {
      sc.stuckT = 0;
      if (sc.pending) { var pst = sc.pending; sc.pending = null; sc.pendX = null; sc.tx = null; sc.ty = null; p.moving = 0; if (sc.onItem) sc.onItem(pst); }
      else { sc.tx = null; sc.ty = null; p.moving = 0; if (window.toast) toast('길이 막혀 더 갈 수 없다'); }
    }
    /* 짚어 둔 상대가 걸어가면 목적지도 따라 옮긴다 (마을 사람·들판 사람·움직이는 짐승) */
    if (sc.pending) {
      var pit = sc.pending;
      if (pit.gone) { sc.pending = null; sc.pendX = null; sc.tx = null; sc.ty = null; }
      else {
        if (sc.pendX == null) { sc.pendX = pit.x; sc.pendY = pit.y; }
        var pd = Math.hypot(pit.x - p.x, pit.y - p.y);
        var reach = (pit.stand || 1.5) + (sc.pendMoving ? 0.9 : 0);
        if (pd <= reach) { sc.tx = p.x; sc.ty = p.y; }
        else if (Math.hypot(pit.x - sc.pendX, pit.y - sc.pendY) > 0.3) { walkToItem(sc, pit); sc.pendMoving = 1; }
      }
    }
    /* 움직임 */
    if (sc.tx != null) {
      var dx = sc.tx - p.x, dy = sc.ty - p.y;
      var d = Math.hypot(dx, dy);
      var sp = p.speed * (sc.mount === 'horse' ? 2.1 : sc.mount === 'fly' ? 2.6 : sc.mount === 'cart' ? 0.85 : 1) * (window.weightSpeedMul ? weightSpeedMul() : 1) * (ran() && (!sc.mount || sc.mount === 'walk') ? 1.72 : 1);
      if (d < 0.06) {
        p.x = sc.tx; p.y = sc.ty; sc.tx = null; sc.ty = null; p.moving = 0;
        if (sc.pending) { var it = sc.pending; sc.pending = null; sc.pendX = null; if (sc.onItem) sc.onItem(it); }
        else if (sc.onRockArrive) { var rf = sc.onRockArrive; sc.onRockArrive = null; rf(); }
        else if (sc.onArrive) sc.onArrive(p.x, p.y);
      } else {
        var st = Math.min(d, sp * dt);
        var nx = p.x + dx / d * st, ny = p.y + dy / d * st;
        /* 나무·바위는 몸으로 밀치지 않고 비껴 간다 */
        if (solidAt(sc, nx, ny)) {
          if (!solidAt(sc, nx, p.y)) ny = p.y;
          else if (!solidAt(sc, p.x, ny)) nx = p.x;
          else { nx = p.x; ny = p.y; sc.tx = null; sc.ty = null; p.moving = 0;
            if (sc.pending) { var pit3 = sc.pending; sc.pending = null; sc.pendX = null; if (sc.onItem) sc.onItem(pit3); }
          }
        }
        p.x = nx; p.y = ny;
        p.moving = 1;
        p.hx = dx / d; p.hy = dy / d;
        var sdx = (dx - dy);
        if (Math.abs(sdx) > 0.12) p.dir = sdx < 0 ? -1 : 1;
        gait(p, st);
        /* 달리면 기력이 훨씬 빨리 준다. 바닥나면 걷는다. */
        if (ran() && (!sc.mount || sc.mount === 'walk') && window.vigorAdd) {
          window.vigorAdd(dt * 5.2);
          if (window.vigorSpent && vigorSpent()) { try { if (window.RUNOFF) RUNOFF(); } catch (e) { } }
        }
      }
    } else p.moving = 0;
    if (!p.moving) p.phase = (p.phase || 0) + dt * 0.85;

    /* 들판 가장자리: 이웃 들판으로 걸어 넘어가는 자리 */
    if (sc.exits && sc.exits.length && sc.onEdge) {
      if (sc.edgeLock > 0) sc.edgeLock -= dt;
      else {
        for (var ei = 0; ei < sc.exits.length; ei++) {
          var ex0 = sc.exits[ei];
          var hit = 0;
          if (ex0.dir === 'e' && p.x >= sc.W - 1.3 && Math.abs(p.y - ex0.y) < 9) hit = 1;
          else if (ex0.dir === 'w' && p.x <= 1.3 && Math.abs(p.y - ex0.y) < 9) hit = 1;
          else if (ex0.dir === 'n' && p.y >= sc.H - 1.3 && Math.abs(p.x - ex0.x) < 9) hit = 1;
          else if (ex0.dir === 's' && p.y <= 1.3 && Math.abs(p.x - ex0.x) < 9) hit = 1;
          if (hit) {
            sc.edgeLock = 8;
            try { if (sc.onEdge(ex0) !== false) return; } catch (e) { }
            sc.edgeLock = 1.2;
            break;
          }
        }
      }
    }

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
        var mv = Math.min(want, (p.moving ? Math.max(2.2, p.speed * (ran() ? 1.8 : 1.05)) : 1.4) * dt * 2.4);
        m.x += mx / md * mv; m.y += my / md * mv;
        m.moving = 1;
        var mm = (mx - my);
        if (Math.abs(mm) > 0.1) m.dir = mm < 0 ? -1 : 1;
        gait(m, mv);
      } else { m.moving = 0; m.phase = (m.phase || 0) + dt * 0.8; }
      m.phase = m.phase || 0;
      leader = m;
    }

    /* 길 위 사람들 */
    for (var k = 0; k < sc.actors.length; k++) {
      var a = sc.actors[k];
      if (a.kind === 'static') continue;
      a.phase = a.phase || 0;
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
            gait(a, Math.min(ad, asp));
            if (a.contact && (a.kind === 'npc' || a.kind === 'mob') && Math.random() < 0.6) {
              sc.dust.push({ x: a.x + (Math.random() - 0.5) * 0.35, y: a.y + (Math.random() - 0.5) * 0.3, r: 0.07 + Math.random() * 0.11, a: 0.34, vx: (Math.random() - 0.5) * 0.2, vy: (Math.random() - 0.2) * 0.14 });
            }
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

    /* 흙먼지·불티: 발이 땅에 닿는 순간마다 인다 */
    if (p.moving && p.contact) {
      try {
        if (sc.mount === 'horse') sfx('hoof');
        else if (!sc.mount) sfx(ran() ? 'run' : 'step', { gain: .7 });
      } catch (e) { }
      var dq = ran() ? 5 : (sc.mount === 'horse' ? 3 : 2);
      for (var dqi = 0; dqi < dq; dqi++) {
        sc.dust.push({ x: p.x + (Math.random() - 0.5) * (ran() ? 0.9 : 0.55), y: p.y + (Math.random() - 0.5) * 0.5, r: 0.1 + Math.random() * (ran() ? 0.26 : 0.17), a: ran() ? 0.62 : 0.46, vx: (Math.random() - 0.5) * (ran() ? 0.7 : 0.32), vy: (Math.random() - 0.2) * 0.24 });
      }
    } else if (p.moving && Math.random() < dt * (ran() ? 11 : 3.2)) {
      sc.dust.push({ x: p.x + (Math.random() - 0.5) * (ran() ? 0.8 : 0.4), y: p.y + (Math.random() - 0.5) * 0.4, r: ran() ? 0.12 + Math.random() * 0.2 : 0.08 + Math.random() * 0.1, a: ran() ? 0.42 : 0.3, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.2) * 0.16 });
    }
    for (var q = sc.dust.length - 1; q >= 0; q--) {
      var d0 = sc.dust[q];
      d0.x += d0.vx * dt; d0.y += d0.vy * dt; d0.a -= dt * 1.3; d0.r += dt * 0.25;
      if (d0.a <= 0) sc.dust.splice(q, 1);
    }
    for (var w = sc.parts.length - 1; w >= 0; w--) {
      var pp = sc.parts[w];
      pp.x += pp.vx * dt; pp.y += pp.vy * dt; pp.life -= dt;
      if (pp.vz != null) { pp.z += pp.vz * dt; pp.vz -= (pp.gz == null ? 8.5 : pp.gz) * dt; if (pp.z < 0) { pp.z = 0; pp.vz *= -0.28; if (Math.abs(pp.vz) < .3) pp.vz = 0; } }
      else pp.vy -= 3.2 * dt;
      if (pp.life <= 0) sc.parts.splice(w, 1);
    }
    if (sc.shake > 0) sc.shake = Math.max(0, sc.shake - dt * 2.6);
    /* 나무 흔들림(도끼질·충격) */
    for (var si = 0; si < sc.actors.length; si++) {
      var sa = sc.actors[si];
      if (sa.shakeT > 0) sa.shakeT = Math.max(0, sa.shakeT - dt);
    }
    for (var sj = 0; sj < sc.items.length; sj++) {
      var sb = sc.items[sj];
      if (sb.shakeT > 0) sb.shakeT = Math.max(0, sb.shakeT - dt);
    }
    /* 충격 고리·번쩍임 */
    for (var rq = sc.rings.length - 1; rq >= 0; rq--) {
      var rg = sc.rings[rq];
      rg.life -= dt; rg.r += (rg.r1 - rg.r) * Math.min(1, dt * (rg.fast || 7));
      if (rg.life <= 0) sc.rings.splice(rq, 1);
    }
    for (var flq = sc.flashes.length - 1; flq >= 0; flq--) {
      var fl0 = sc.flashes[flq];
      fl0.life -= dt;
      if (fl0.life <= 0) sc.flashes.splice(flq, 1);
    }
    for (var swq = sc.swipes.length - 1; swq >= 0; swq--) {
      var sw0 = sc.swipes[swq];
      sw0.life -= dt;
      if (sw0.life <= 0) sc.swipes.splice(swq, 1);
    }

    /* 발자국: 발이 땅에 닿은 자리에만 남아 서서히 옅어진다 */
    if (p.moving && p.contact && (!sc.mount || sc.mount === 'walk')) {
      sc.foot.push({ x: p.x + (Math.random() - .5) * .22, y: p.y + (Math.random() - .5) * .22, dir: p.dir, life: 1 });
      if (sc.foot.length > 80) sc.foot.shift();
    }
    for (var fq = sc.foot.length - 1; fq >= 0; fq--) {
      sc.foot[fq].life -= dt * 0.045;
      if (sc.foot[fq].life <= 0) sc.foot.splice(fq, 1);
    }
    if (sc.onTick) { try { sc.onTick(sc, dt); } catch (e) { } }
  }

  /* ── 그리기 ─────────────────────────────────── */

  /* ── v49: 바닥 판을 구역(청크)으로 나누어 굽는다 ───────────────
     v48은 세계 전체를 한 장에 구웠다 — 판이 8,000,000픽셀을 넘는 112×112m
     들판이나 배율이 높은 화면에서는 아예 굽지 못해 20~30fps로 떨어졌다.
     이제 화면에 걸치는 구역만 그때그때 굽고, 오래 안 쓴 것부터 버린다.
     세계가 아무리 커져도 쓰는 메모리와 한 번에 드는 시간이 화면 크기에만
     매인다. 처음 열 때의 30~60ms 멈칫도 구역마다 나뉘어 사라진다. */
  var CH_T = 256;                  /* 구역 한 변 (화면 CSS 픽셀) */
  var CH_BUDGET_PX = 13000000;     /* 구역들이 함께 차지해도 되는 기기 픽셀 (약 52MB) */
  var CH_FRAME_MS = 5.5;           /* 한 프레임에 굽는 데 쓸 시간 */
  var CH_KEEP_MIN = 12;            /* 적어도 이만큼은 들고 있는다 */
  var CH_KEEP_ADD = 6;             /* 보이는 구역 위로 더 들고 있는 여유 */

  function nowMs() { return (window.performance && performance.now) ? performance.now() : Date.now(); }

  /* 바닥이 달라지면 구역을 모두 버린다 */
  function groundGen(sc) {
    return [sc.seed, sc.mode, sc.region, sc.W, sc.H, sc.darkGround ? 1 : 0, sc.backdrop || '',
      (sc.pave || []).length, (sc.trails || []).length, (sc.water || []).length,
      (sc.g1 && sc.g1.src) || '', sc.paintGround ? 1 : 0, sc.mine ? 1 : 0].join('|');
  }

  /* 구역이 그리는 세계 좌표의 테두리 — 이 밖의 것은 그리지 않아도 된다 */
  function chunkBox(s, tw, i, j) {
    var k1 = AX * s, k2 = AY * s;
    var u0 = i * tw, u1 = u0 + tw, v0 = j * tw, v1 = v0 + tw;
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    var cs = [[u0, v0], [u1, v0], [u0, v1], [u1, v1]];
    for (var q = 0; q < 4; q++) {
      var u = cs[q][0], v = cs[q][1];
      var x = (u / k1 - v / k2) / 2, y = (-v / k2 - u / k1) / 2;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return [x0, y0, x1, y1];
  }

  /* 구역 하나를 화면 밖 천에 굽는다 (가장자리 1픽셀은 여유 — 이음매가 생기지 않게) */
  function paintChunk(sc, s, tw, i, j, box) {
    var cs = sc.dpr || 1;
    var inner = Math.round(tw * cs);
    var cv = document.createElement('canvas');
    cv.width = inner + 2; cv.height = inner + 2;
    var g = cv.getContext('2d');
    var k1 = AX * s, k2 = AY * s;
    try {
      g.save();
      g.beginPath(); g.rect(0.5, 0.5, inner + 1, inner + 1); g.clip();
      g.setTransform(k1 * cs, -k2 * cs, -k1 * cs, -k2 * cs, (1 - i * tw) * cs, (1 - j * tw) * cs);
      paintGroundPlane(g, sc, 0, box);
      g.restore();
    } catch (e) { try { console && console.error && console.error(e); } catch (e2) { } }
    return { cv: cv, px: (inner + 2) * (inner + 2), used: 0 };
  }

  /* 아직 굽지 못한 구역: 화면에 그 자리만 잘라 바로 그린다 */
  function paintChunkLive(g, sc, s, tw, i, j, dxPx, dyPx, dpr, box) {
    var k1 = AX * s, k2 = AY * s;
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.beginPath(); g.rect(dxPx, dyPx, tw * dpr, tw * dpr); g.clip();
    g.setTransform(dpr * k1, -dpr * k2, -dpr * k1, -dpr * k2, dpr * (i * tw), dpr * (j * tw));
    paintGroundPlane(g, sc, 0, box);
    g.restore();
  }

  /* 구역 캐시를 정리한다 — 가장 오래 안 쓴 것부터 버린다 */
  function trimChunks(st, keep) {
    var cap = Math.max(CH_KEEP_MIN, keep || 0) + CH_KEEP_ADD;
    while (st.order.length > cap || (st.px > CH_BUDGET_PX && st.order.length > 4)) {
      var key = st.order.shift();
      var ch = st.map[key];
      if (!ch) continue;
      st.px -= ch.px;
      delete st.map[key];
    }
  }

  /* 화면에 걸치는 구역을 그린다 (없는 것은 그 자리에서 굽는다) */
  function drawGround(sc, g, s, ox, oy, dpr) {
    /* 바닥 천이 아직 안 왔으면 구역을 굽지 않는다 — 천 없이 구운 구역은
       다시 구워지지 않아 화면에 민무늬 사각형으로 남는다(v52에서 겪음) */
    if (!window.ISO_NOGROUND && !(sc.g1 && sc.g1.__ok)) {
      g.fillStyle = sc.base; g.fillRect(0, 0, sc.w, sc.h);
      return;
    }
    var cs = dpr;
    var tw = Math.round(CH_T * cs) / cs;         /* 기기 픽셀에 딱 맞는 변 길이 */
    var gen = groundGen(sc);
    var st = sc.__gch;
    if (!st || st.gen !== gen || st.tw !== tw) st = sc.__gch = { gen: gen, tw: tw, map: {}, order: [], px: 0, seq: 0, painted: 0, live: 0 };
    if (!sc.__gchNoBudget) sc.__gchNoBudget = 0;

    var uMin = -ox, vMin = -oy;
    /* 화면에 걸치는 구역에 한 겹 더 두른다 — 카메라가 조금 흔들려도
       가장자리 구역을 매 프레임 다시 굽지 않게 */
    var mg = (sc.w >= 700) ? tw : tw * 0.5;
    var i0 = Math.floor((uMin - mg) / tw), i1 = Math.floor((uMin + sc.w + mg - 0.001) / tw);
    var j0 = Math.floor((vMin - mg) / tw), j1 = Math.floor((vMin + sc.h + mg - 0.001) / tw);
    var list = [], cx = sc.w / 2, cy = sc.h / 2;
    for (var j = j0; j <= j1; j++) {
      for (var i = i0; i <= i1; i++) {
        var mx = (i + .5) * tw + uMin - cx, my = (j + .5) * tw + vMin - cy;
        list.push({ i: i, j: j, d: mx * mx + my * my });
      }
    }
    list.sort(function (a, b) { return a.d - b.d; });

    var t0 = nowMs(), spent = 0;
    sc.__gchLive = 0;
    var smooth = g.imageSmoothingEnabled;
    for (var q = 0; q < list.length; q++) {
      var e = list[q], key = e.i + ',' + e.j;
      var ch = st.map[key];
      var dx = Math.round((ox + e.i * tw) * dpr) / dpr;
      var dy = Math.round((oy + e.j * tw) * dpr) / dpr;
      if (ch) {
        ch.used = ++st.seq;
      } else if (spent < CH_FRAME_MS || sc.__gchNoBudget) {
        var tc = nowMs();
        ch = paintChunk(sc, s, tw, e.i, e.j, chunkBox(s, tw, e.i, e.j));
        spent += nowMs() - tc;
        st.map[key] = ch; st.order.push(key); st.px += ch.px; st.painted++;
        trimChunks(st, list.length);
      } else {
        /* 이번 프레임에는 다 굽지 못했다 — 화면이 비지 않게 그 자리만 바로 그린다 */
        st.live++; sc.__gchLive = 1;
        paintChunkLive(g, sc, s, tw, e.i, e.j, dx * dpr, dy * dpr, dpr, chunkBox(s, tw, e.i, e.j));
        continue;
      }
      try { g.imageSmoothingEnabled = false; } catch (e2) { }
      g.drawImage(ch.cv, 1, 1, ch.cv.width - 2, ch.cv.height - 2, dx, dy, tw, tw);
    }
    try { g.imageSmoothingEnabled = smooth; } catch (e2) { }
    st.ms = (st.ms || 0) * 0.9 + (nowMs() - t0) * 0.1;
    st.last = list.length;
  }

  /* 바닥 판의 한 조각 (세계 좌표계로 변환된 g 위에 그린다)
     box 는 세계 좌표 테두리 — 이 밖의 것은 세지도 그리지도 않는다. */
  function paintGroundPlane(g, sc, off, box) {
    var bx0 = box ? box[0] : -1e9, by0 = box ? box[1] : -1e9;
    var bx1 = box ? box[2] : 1e9, by1 = box ? box[3] : 1e9;
    function hit(x0, y0, x1, y1) {
      return !(x1 < bx0 || x0 > bx1 || y1 < by0 || y0 > by1);
    }
    /* 바닥 천: 이음매 없는 천 조각을 바둑판처럼 깐다 */
    if (sc.g1 && sc.g1.__ok && !window.ISO_NOGROUND && !sk62('tiles')) {
      var T = window.ISO_TILE || TILE, i0, j0, pad = 26;
      var c0 = -Math.ceil(pad / T), r0 = -Math.ceil(pad / T);
      var nc = Math.ceil((sc.W + pad * 2) / T) + 1, nr = Math.ceil((sc.H + pad * 2) / T) + 1;
      var y0 = sc.mode === 'journey' ? -off : 0;
      /* box 가 있으면 그 테두리에 걸치는 타일만 깐다 */
      var cEnd = c0 + nc - 1, rEnd = r0 + nr - 1;
      if (box) {
        c0 = Math.max(c0, Math.floor((bx0 - pad) / T));
        cEnd = Math.min(cEnd, Math.ceil((bx1 + pad) / T));
        r0 = Math.max(r0, Math.floor((by0 - pad + y0) / T));
        rEnd = Math.min(rEnd, Math.ceil((by1 + pad + y0) / T));
      }
      for (j0 = r0; j0 <= rEnd; j0++) {
        for (i0 = c0; i0 <= cEnd; i0++) tileDraw(g, sc.g1, i0 * T, j0 * T + y0, T, i0, j0);
      }
      if (sc.mode === 'journey') {
        for (i0 = c0; i0 <= cEnd; i0++) tileDraw(g, sc.g1, i0 * T, (rEnd + 1) * T + y0, T, i0, rEnd + 1);
      }
      if (false) {
        var T2 = window.ISO_TILE ? window.ISO_TILE * 2 : TILE2, c2 = -Math.ceil(26 / T2), r2 = -Math.ceil(26 / T2);
        var nc2 = Math.ceil((sc.W + 52) / T2) + 1, nr2 = Math.ceil((sc.H + 52) / T2) + 1;
        g.globalAlpha = 0.06; g.globalCompositeOperation = 'soft-light';
        for (j0 = 0; j0 < nr2; j0++) {
          for (i0 = 0; i0 < nc2; i0++) tileDraw(g, sc.g2, (c2 + i0) * T2, (r2 + j0) * T2 + y0 * 0.55, T2, c2 + i0, r2 + j0);
        }
        g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      }
    } else {
      g.globalAlpha = 1; g.fillStyle = sc.base;
      if (box) g.fillRect(Math.max(0, bx0), Math.max(0, by0), Math.min(sc.W, bx1) - Math.max(0, bx0) + 1, Math.min(sc.H, by1) - Math.max(0, by0) + 1);
      else g.fillRect(0, 0, sc.W, sc.H);
    }
    g.globalAlpha = 1;
    /* 바닥 얼룩 — ?v=56: 동그란 도장 자국처럼 보이던 것을 비스듬히 눕힌 여러 겹 얼룩으로
       바꿨다. 원 하나를 찍으면 반지름이 같은 경계가 남아 "동글동글한 도장"이 되므로,
       크게·비스듬히·아주 옅게, 그리고 한 자리에 두세 겹을 겹쳐 가장자리를 흐트러뜨린다. */
    var R = rngOf(sc.seed ^ 0x51ed270b);
    g.globalCompositeOperation = 'soft-light';
    function blot(cx, cy, rr, ry2, rot, dark, a0) {
      if (!hit(cx - rr, cy - rr, cx + rr, cy + rr)) return;
      var c = dark ? '40,34,22' : '214,200,160';
      g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(1, ry2 / rr);
      var gg = g.createRadialGradient(0, 0, 0, 0, 0, rr);
      gg.addColorStop(0, 'rgba(' + c + ',' + a0 + ')');
      gg.addColorStop(0.52, 'rgba(' + c + ',' + (a0 * 0.58) + ')');
      gg.addColorStop(1, 'rgba(' + c + ',0)');
      g.fillStyle = gg;
      g.beginPath(); g.arc(0, 0, rr, 0, 6.2832); g.fill();
      g.restore();
    }
    /* 아주 큰 얼룩 둘 — 바탕이 고르게 보이지 않게 깔아만 둔다 */
    for (var w0 = 0; w0 < 2 && !sk62('blot'); w0++) {
      blot(R() * sc.W, R() * sc.H, 13 + R() * 10, 8 + R() * 7, R() * 3.1416, R() < 0.5, 0.045);
    }
    for (var i = 0; i < (sk62('blot') ? 0 : 12); i++) {
      var bx = R() * sc.W, by = R() * sc.H, br = 2.4 + R() * 4.0;
      var dark = R() < 0.6, rot = R() * 3.1416, asp = 0.42 + R() * 0.58;
      blot(bx, by, br, br * asp, rot, dark, dark ? 0.085 : 0.034);
      /* 가장자리를 흐트러뜨리는 겹 — 같은 자리에 조금 비껴 아주 옅게 */
      blot(bx + (R() - .5) * br * 1.4, by + (R() - .5) * br * 1.0, br * (.6 + R() * .34),
        br * asp * (.66 + R() * .5), rot + R() * 1.2, dark, dark ? 0.055 : 0.024);
    }
    g.globalCompositeOperation = 'source-over';

    /* 길 */
    if (sc.road && sc.road.length > 1 && !sc.mine && !sk62('road')) {
      var rb = sc.__roadBox;
      if (!rb) {
        var rx0 = 1e9, ry0 = 1e9, rx1 = -1e9, ry1 = -1e9;
        for (var rq0 = 0; rq0 < sc.road.length; rq0++) {
          var rq1 = sc.road[rq0];
          if (rq1.x < rx0) rx0 = rq1.x; if (rq1.x > rx1) rx1 = rq1.x;
          if (rq1.y < ry0) ry0 = rq1.y; if (rq1.y > ry1) ry1 = rq1.y;
        }
        rb = sc.__roadBox = [rx0 - 4, ry0 - 4, rx1 + 4, ry1 + 4];
      }
      if (hit(rb[0], rb[1], rb[2], rb[3])) {
        /* ?v=56: 큰길도 흙길과 같은 띠 그리기로 (점선이 둥근 도장으로 찍히던 것을 걷었다) */
        var passes = sc.mode === 'journey' ? [0, sc.H] : [0];
        if (window.FL && FL.paintRoad) {
          for (var pz = 0; pz < passes.length; pz++) FL.paintRoad(g, sc, box, passes[pz] - off);
        } else {
        g.lineCap = 'round'; g.lineJoin = 'round';
        for (var pz = 0; pz < passes.length; pz++) {
          g.save(); g.translate(0, passes[pz] - off);
          g.strokeStyle = 'rgba(30,24,16,.34)'; g.lineWidth = 4.6;
          g.beginPath();
          for (var ri = 0; ri < sc.road.length; ri++) { var rp = sc.road[ri]; if (ri) g.lineTo(rp.x, rp.y); else g.moveTo(rp.x, rp.y); }
          g.stroke();
          g.strokeStyle = 'rgba(126,106,76,.22)'; g.lineWidth = 2.4;
          g.stroke();
          g.restore();
        }
        }
      }
    }

    /* 물 */
    if (sc.water && sc.water.length) {
      for (var wi = 0; wi < sc.water.length; wi++) {
        var wa = sc.water[wi];
        if (box && !hit(wa.x - wa.r, wa.y - wa.r, wa.x + wa.r, wa.y + wa.r)) continue;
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

    /* 실내: 방 바깥은 어둠으로 덮는다 */
    if (sc.backdrop) {
      g.fillStyle = sc.backdrop; g.globalAlpha = 1;
      g.fillRect(-300, -300, sc.W + 600, sc.H + 600);
    }
    /* ?v=61: 오솔길·산길은 돌바닥보다 먼저 깐다. 뒤에 깔면 길 띠가 광장 위를
       가로지르는 회색 직선으로 남았다(주인님 검수 지적). 이제 돌바닥이 덮는다. */
    if (sc.paintGround && !sk62('trail')) { try { sc.paintGround(g, sc, box); } catch (e) { } }

    /* 돌길·마당 (마을) */
    if (sc.pave && sc.pave.length && !sk62('pave')) {
      var gb = hexRgb(sc.base || '#6d7448');
      for (var ci = 0; ci < sc.pave.length; ci++) {
        var pv = sc.pave[ci];
        if (box && !hit(pv.x - 3, pv.y - 3, pv.x + pv.w + 3, pv.y + pv.h + 3)) continue;
        var pim = img(paveTex(pv.kind));
        /* ?v=61: 이웃한 돌길·마당과 맞닿은 변은 0.3m 넉넉히 깐다 — 두 판이
           맞닿은 자리에 1~2px 틈이 남아 그 아래 길이 비치면서 광장을 가로지르는
           회색 직선으로 보였다(주인님 검수 지적). 잔디와 맞닿은 변은 그대로
           두어 광장이 넓어지지 않게 한다. */
        function pavedAt2(px, py) {
          for (var q2 = 0; q2 < sc.pave.length; q2++) {
            if (q2 === ci) continue;
            var o2 = sc.pave[q2];
            if (px > o2.x - .05 && px < o2.x + o2.w + .05 && py > o2.y - .05 && py < o2.y + o2.h + .05) return 1;
          }
          return 0;
        }
        var EX = .3, exL = 0, exR = 0, exT = 0, exB = 0;
        if (pavedAt2(pv.x - EX * .5, pv.y + .25) || pavedAt2(pv.x - EX * .5, pv.y + pv.h * .5) || pavedAt2(pv.x - EX * .5, pv.y + pv.h - .25)) exL = EX;
        if (pavedAt2(pv.x + pv.w + EX * .5, pv.y + .25) || pavedAt2(pv.x + pv.w + EX * .5, pv.y + pv.h * .5) || pavedAt2(pv.x + pv.w + EX * .5, pv.y + pv.h - .25)) exR = EX;
        if (pavedAt2(pv.x + .25, pv.y - EX * .5) || pavedAt2(pv.x + pv.w * .5, pv.y - EX * .5) || pavedAt2(pv.x + pv.w - .25, pv.y - EX * .5)) exT = EX;
        if (pavedAt2(pv.x + .25, pv.y + pv.h + EX * .5) || pavedAt2(pv.x + pv.w * .5, pv.y + pv.h + EX * .5) || pavedAt2(pv.x + pv.w - .25, pv.y + pv.h + EX * .5)) exB = EX;
        var qx0 = pv.x - exL, qy0 = pv.y - exT, qx1 = pv.x + pv.w + exR, qy1 = pv.y + pv.h + exB;
        g.save();
        g.beginPath(); g.rect(qx0, qy0, qx1 - qx0, qy1 - qy0); g.clip();
        g.fillStyle = paveTint(pv.kind);
        g.fillRect(qx0, qy0, qx1 - qx0, qy1 - qy0);
        if (pim && pim.__ok && !sk62('pavetex')) {
          /* ?v=62: 광장을 가로지던 옅은 회색 띠의 정체는 **돌 결 조각을 칸마다
             제각기 흔들어(±0.22m) 붙이던 것**이었다. 이웃한 조각의 결이
             0.4m씩 어긋나 7.4m마다 한 줄로 이가 맞지 않는 자리가 생겼고,
             그 자리가 회색 띠로 보였다(겹을 하나씩 꺼 보아 확인 — 흔들기를
             끄면 띠가 사라졌다).
             이제 바닥 천과 같은 방식(tileDraw)으로 붙인다: 조각 둘레를 반대편
             가장자리로 감아 겹쳐 그리므로 이음매가 남지 않고, 흔들기·뒤집기도
             쓰지 않는다. 규칙적으로 되풀이되는 느낌은 칸마다 아주 옅은 얼룩을
             얹어 풀어 준다(아래). */
          var PT = pv.kind === 'plank' ? 3.0 : 7.4;
          var ax = Math.floor(qx0 / PT) * PT, ay = Math.floor(qy0 / PT) * PT;
          for (var py2 = ay; py2 < qy1; py2 += PT) {
            for (var px2 = ax; px2 < qx1; px2 += PT) {
              g.globalAlpha = 1;
              var gi2 = Math.round(px2 / PT), gj2 = Math.round(py2 / PT);
              tileDraw(g, pim, px2, py2, PT, gi2, gj2);
              /* 칸마다 다른 결 — 가장자리가 뭉개진 옅은 얼룩(눈에 띄는 네모가
                 남지 않게 가운데만 진하고 둘레로 사라진다) */
              if (!sk62('paveblob')) {
                var hv2 = (((gi2 * 73856093) ^ (gj2 * 19349663)) >>> 0);
                var k2 = (hv2 >> 7) % 100 / 100;
                if (k2 > .42) {
                  var dk2 = k2 > .74;
                  var bg2 = g.createRadialGradient(px2 + PT * .5, py2 + PT * .5, 60, px2 + PT * .5, py2 + PT * .5, PT * .62);
                  var col2 = dk2 ? '24,18,10' : '255,238,204';
                  var a02 = (dk2 ? .085 : .055) * (0.55 + k2 * .6);
                  bg2.addColorStop(0, 'rgba(' + col2 + ',' + a02.toFixed(3) + ')');
                  bg2.addColorStop(.62, 'rgba(' + col2 + ',' + (a02 * .42).toFixed(3) + ')');
                  bg2.addColorStop(1, 'rgba(' + col2 + ',0)');
                  g.fillStyle = bg2;
                  g.fillRect(px2 - PT * .12, py2 - PT * .12, PT * 1.24, PT * 1.24);
                }
              }
            }
          }
          g.globalAlpha = 1;
          /* 볕이 드는 밝은 결 — 사람 마을의 결이다. 부락(어두운 땅)은
             걷어내고 검은 재로 눌러 준다 (v42) */
          g.fillStyle = sc.darkGround ? 'rgba(10,8,6,.26)' : 'rgba(255,236,196,.10)';
          if (!sk62('pavewash')) g.fillRect(pv.x, pv.y, pv.w, pv.h);
        }
        /* ?v=61: 가장자리를 잔디에 폅는다 — 변을 1.15m 마디로 나눠 마디마다
           폅는 폭(1.5~2.8m)과 진하기를 달리하고, 경계에 풀포기·잔돌을 걸쳐
           놓아 곧은 한 줄이 남지 않게 한다. (예전에는 변 하나를 한 줄로만
           폅어, 이웃 돌길에 가린 변은 아예 폅지 못해 광장을 가로지르는
           회색 직선이 그대로 남았다.) */
        function feather(x0, y0, x1, y1, rx, ry, rw, rh, a0) {
          a0 = (a0 == null ? .92 : a0);
          var lg = g.createLinearGradient(x0, y0, x1, y1);
          lg.addColorStop(0, 'rgba(' + gb + ',' + a0.toFixed(3) + ')');
          lg.addColorStop(.55, 'rgba(' + gb + ',' + (a0 * .49).toFixed(3) + ')');
          lg.addColorStop(1, 'rgba(' + gb + ',0)');
          g.fillStyle = lg; g.fillRect(rx, ry, rw, rh);
        }
        function pavedAt(px, py) {
          for (var q = 0; q < sc.pave.length; q++) {
            if (q === ci) continue;
            var o = sc.pave[q];
            if (px > o.x - .05 && px < o.x + o.w + .05 && py > o.y - .05 && py < o.y + o.h + .05) return 1;
          }
          return 0;
        }
        /* 세계 좌표 해시 — 판이 같으면 언제나 같은 자리에 같은 결이 난다 */
        function h61(v) { var t = Math.sin(v * 127.1 + 311.7) * 43758.5453; return t - Math.floor(t); }
        /* 경계에 걸친 풀포기 — 돌바닥 쪽으로 조금 넘어온다 */
        function tuft61(tx, ty, k, inward) {
          var n = 3 + Math.round(k * 2), sz = .16 + k * .16;
          g.strokeStyle = sc.darkGround ? 'rgba(30,34,22,.55)' : 'rgba(46,58,26,.5)';
          g.lineWidth = .055;
          for (var i = 0; i < n; i++) {
            var lean = (h61(tx * 3.1 + i * 7.7) - .5) * sz * 1.4;
            g.beginPath();
            g.moveTo(tx + (i - n / 2) * .07, ty);
            g.quadraticCurveTo(tx + (i - n / 2) * .07 + lean * .5 - inward * sz * .5,
              ty - sz * .7, tx + (i - n / 2) * .07 + lean - inward * sz, ty - sz * (1 + k * .5));
            g.stroke();
          }
        }
        /* 굴러온 잔돌 — 풀밭 쪽으로 조금 흘러나온 돌 */
        function pebble61(px2, py2, k) {
          var r = .10 + k * .12;
          g.fillStyle = sc.darkGround ? 'rgba(74,70,62,.5)' : 'rgba(150,142,124,.45)';
          g.beginPath(); g.ellipse(px2, py2, r, r * .62, k * 2.1, 0, 6.2832); g.fill();
          g.fillStyle = 'rgba(255,244,214,.10)';
          g.beginPath(); g.ellipse(px2 - r * .18, py2 - r * .22, r * .5, r * .28, k * 2.1, 0, 6.2832); g.fill();
        }
        /* 세로 변(왼/오른) — dir: -1 왼쪽, +1 오른쪽 */
        function edgeV(ex, ey0, ey1, dir) {
          if (sc.backdrop || sk62('feather')) return;
          for (var yy = ey0; yy < ey1 - .02; yy += 1.15) {
            var hh2 = Math.min(1.15, ey1 - yy), my = yy + hh2 * .5;
            var seed = h61(ex * 5.3 + my * 11.7);
            if (pavedAt(ex + dir * .62, my)) continue;
            var F = 1.45 + seed * 1.35, a0 = .60 + h61(seed * 9.1) * .32;
            if (dir < 0) feather(ex, 0, ex + F, 0, ex, yy - .06, F, hh2 + .12, a0);
            else feather(ex, 0, ex - F, 0, ex - F, yy - .06, F, hh2 + .12, a0);
            var k1 = h61(seed * 4.7);
            if (k1 > .42) tuft61(ex + dir * (.05 + k1 * .45), my + (h61(seed * 2.3) - .5) * hh2 * .6, k1, -dir);
            if (h61(seed * 7.3) > .72) pebble61(ex + dir * (.15 + h61(seed * 3.9) * .6), my + (h61(seed * 5.1) - .5) * hh2 * .8, h61(seed * 6.7));
          }
        }
        /* 가로 변(위/아래) — dir: -1 위, +1 아래 */
        function edgeH(ey, ex0, ex1, dir) {
          if (sc.backdrop || sk62('feather')) return;
          for (var xx = ex0; xx < ex1 - .02; xx += 1.15) {
            var hw2 = Math.min(1.15, ex1 - xx), mx = xx + hw2 * .5;
            var seed = h61(ey * 7.1 + mx * 13.3);
            if (pavedAt(mx, ey + dir * .62)) continue;
            var F = 1.45 + seed * 1.35, a0 = .60 + h61(seed * 8.3) * .32;
            if (dir < 0) feather(0, ey, 0, ey + F, xx - .06, ey, hw2 + .12, F, a0);
            else feather(0, ey, 0, ey - F, xx - .06, ey - F, hw2 + .12, F, a0);
            var k2 = h61(seed * 5.9);
            if (k2 > .42) tuft61(mx + (h61(seed * 3.3) - .5) * hw2 * .6, ey + dir * (.05 + k2 * .45), k2, -dir);
            if (h61(seed * 9.7) > .72) pebble61(mx + (h61(seed * 2.7) - .5) * hw2 * .8, ey + dir * (.15 + h61(seed * 4.3) * .6), h61(seed * 1.9));
          }
        }
        edgeV(pv.x, pv.y, pv.y + pv.h, -1);
        edgeV(pv.x + pv.w, pv.y, pv.y + pv.h, 1);
        edgeH(pv.y, pv.x, pv.x + pv.w, -1);
        edgeH(pv.y + pv.h, pv.x, pv.x + pv.w, 1);
        g.restore();
      }
    }

    /* ?v=61: 이웃한 돌길·마당이 맞닿은 이음매를 부드럽게 잇는다 — 두 판이
       맞닿은 자리에 한 줄로 남던 밝은 선을 판 빛깔로 눌러 주고, 그 위에
       잔돌을 조금 흩어 곧은 선이 눈에 띄지 않게 한다. */
    (function joints61() {
      if (sc.backdrop || sk62('joints') || !sc.pave || sc.pave.length < 2) return;
      function hx(v) { var t = Math.sin(v * 91.7 + 17.3) * 43758.5453; return t - Math.floor(t); }
      function band61(cx, cy, len, vertical) {
        var half = .82;
        var lg = vertical
          ? g.createLinearGradient(cx - half, 0, cx + half, 0)
          : g.createLinearGradient(0, cy - half, 0, cy + half);
        var col = sc.darkGround ? '20,17,13' : '104,97,86';
        lg.addColorStop(0, 'rgba(' + col + ',0)');
        lg.addColorStop(.42, 'rgba(' + col + ',.34)');
        lg.addColorStop(.5, 'rgba(' + col + ',.44)');
        lg.addColorStop(.58, 'rgba(' + col + ',.34)');
        lg.addColorStop(1, 'rgba(' + col + ',0)');
        g.fillStyle = lg;
        if (vertical) g.fillRect(cx - half, cy, half * 2, len);
        else g.fillRect(cx, cy - half, len, half * 2);
        /* 이음매 위에 놓인 잔돌 몇 개 — 선을 끊는다 */
        for (var t = .5; t < len; t += 1.3) {
          var k = hx(cx * 3.7 + cy * 5.1 + t * 7.9);
          if (k < .34) continue;
          var px = vertical ? cx + (hx(t * 2.3) - .5) * .9 : cx + t;
          var py = vertical ? cy + t : cy + (hx(t * 3.1) - .5) * .9;
          var r = .11 + k * .12;
          g.fillStyle = sc.darkGround ? 'rgba(78,72,62,.5)' : 'rgba(176,166,144,.34)';
          g.beginPath(); g.ellipse(px, py, r, r * .6, k * 2.7, 0, 6.2832); g.fill();
        }
      }
      for (var a = 0; a < sc.pave.length; a++) {
        for (var b = a + 1; b < sc.pave.length; b++) {
          var A = sc.pave[a], Bp = sc.pave[b];
          var oy0 = Math.max(A.y, Bp.y), oy1 = Math.min(A.y + A.h, Bp.y + Bp.h);
          var ox0 = Math.max(A.x, Bp.x), ox1 = Math.min(A.x + A.w, Bp.x + Bp.w);
          if (oy1 - oy0 > .5 && Math.abs(ox1 - ox0) < .08) {
            var X = (Math.abs(A.x + A.w - Bp.x) < .09) ? A.x + A.w
              : ((Math.abs(Bp.x + Bp.w - A.x) < .09) ? A.x : null);
            if (X == null) continue;
            if (box && !hit(X - .9, oy0 - .2, X + .9, oy1 + .2)) continue;
            band61(X, oy0, oy1 - oy0, 1);
          } else if (ox1 - ox0 > .5 && Math.abs(oy1 - oy0) < .08) {
            var Y = (Math.abs(A.y + A.h - Bp.y) < .09) ? A.y + A.h
              : ((Math.abs(Bp.y + Bp.h - A.y) < .09) ? A.y : null);
            if (Y == null) continue;
            if (box && !hit(ox0 - .2, Y - .9, ox1 + .2, Y + .9)) continue;
            band61(ox0, Y, ox1 - ox0, 0);
          }
        }
      }
    })();

    /* 잔돌·풀포기 */
    for (var di = 0; di < (sk62('decals') ? 0 : sc.decals.length); di++) {
      var dc = sc.decals[di];
      if (box && !hit(dc.x - dc.r - .2, dc.y - dc.r - .2, dc.x + dc.r + .2, dc.y + dc.r + .2)) continue;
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
    /* v52: 바닥 소품(잿빛 바위·화산 균열·불씨·재더미) — 구울 때 한 번만 */
    if (window.V52 && V52.paintGround && !sk62('v52')) { try { V52.paintGround(g, sc, box); } catch (e) { } }
  }

  /* 발자국: 발이 땅에 닿은 자리에 남아 서서히 옅어진다 (매 프레임 달라진다) */
  function drawFootprints(g, sc) {
      for (var fi = 0; fi < sc.foot.length; fi++) {
        var ft = sc.foot[fi];
        g.fillStyle = 'rgba(38,30,20,' + (0.22 * ft.life) + ')';
        g.beginPath(); g.ellipse(ft.x, ft.y, 0.13, 0.24, 0, 0, 6.2832); g.fill();
      }
  }

  /* v53: 어느 대목이 프레임을 먹는지 재는 계기 (window.ISOPROF=1 일 때만) */
  function profMark(sc, k, t0) {
    if (!window.ISOPROF) return;
    var p = sc.__prof || (sc.__prof = {});
    p[k] = Math.round(((p[k] || 0) * 0.9 + (nowMs() - t0) * 0.1) * 100) / 100;
  }
  function draw(sc, dt) {
    var g = sc.ctx, w = sc.w, h = sc.h, dpr = sc.dpr || 1;
    var __t0 = nowMs(), __t = __t0;
    if (g.reset) { try { g.reset(); } catch (e) { } }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    /* v53: 천이 준비된 뒤에는 구역이 화면을 다 덮으므로 지우기·바탕 채우기를 건너뛴다
       (한 프레임에 화면을 두 번 덜 채운다). 구역을 아직 못 구운 자리가 있으면 예전대로. */
    var covered = !!(sc.g1 && sc.g1.__ok) && !window.ISO_NOGROUND && sc.mode !== 'journey'
      && !sc.__gchLive;
    if (sc.gateAt) { g.clearRect(0, 0, w, h); drawLoading(sc); return; }
    if (window.ISOCLEAR !== 0 && !covered) {
      g.clearRect(0, 0, w, h);
      g.fillStyle = sc.backdrop || sc.base; g.fillRect(0, 0, w, h);
    }

    var s = scaleOf(sc), shx = 0, shy = 0;
    if (sc.shake > 0) { shx = (Math.random() - 0.5) * sc.shake * 9; shy = (Math.random() - 0.5) * sc.shake * 9; }

    /* 땅: 비스듬한 평면 — v49: 화면에 걸치는 구역만 그린다 */
    var ox = w / 2 + (sc.cam.y - sc.cam.x) * AX * s + shx;
    var oy = h * sc.anchor + (sc.cam.x + sc.cam.y) * AY * s + shy;
    /* 천 조각은 변환 없는 상태에서 만든다 */
    if (sc.g1 && sc.g1.__ok && !sc.pat2) sc.pat2 = g.createPattern(sc.g1, 'repeat');
    if (sc.g2 && sc.g2.__ok && !sc.pat3) sc.pat3 = g.createPattern(sc.g2, 'repeat');
    if (sc.g1 && sc.g1.__ok && !sc.pat) sc.pat = sc.pat2;
    if (sc.mode === 'journey') {
      g.save();
      g.setTransform(dpr * AX * s, dpr * -AY * s, dpr * -AX * s, dpr * -AY * s, dpr * ox, dpr * oy);
      var off = sc.scroll % sc.H;
      paintGroundPlane(g, sc, off);
      drawFootprints(g, sc);
      g.restore();
    } else {
      drawGround(sc, g, s, ox, oy, dpr);
            g.save();
      g.setTransform(dpr * AX * s, dpr * -AY * s, dpr * -AX * s, dpr * -AY * s, dpr * ox, dpr * oy);
      try { drawFootprints(g, sc); } catch (e) { }
      g.restore();
    }

    /* ── 땅 위에 세울 것들: 깊이 순서 ── */
    profMark(sc, 'ground', __t); __t = nowMs();
    var list = [];
    function wrapY(y) {
      if (sc.mode !== 'journey') return y;
      var d = y - sc.party.y - sc.scroll, H = sc.H;
      while (d < -H / 2) d += H; while (d > H / 2) d -= H;
      return sc.party.y + d;
    }
    function push(o) {
      o.wy = wrapY(o.y);
      var p0 = toScreen(sc, o.x, o.wy);
      /* 화면 밖은 그리지 않는다: 숲이 빽빽해도 걸림이 없다 */
      if (!o.keep && (p0.x < -240 || p0.x > sc.w + 240 || p0.y < -300 || p0.y > sc.h + 440)) return;
      o.sy = p0.y + ((o.a && o.a.sortDy) ? o.a.sortDy * AY * scaleOf(sc) : 0);
      list.push(o);
    }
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
    push({ kind: 'leader', a: sc.party, x: sc.party.x, y: sc.party.y, keep: 1 });

    list.sort(function (p, q) { return p.sy - q.sy; });

    for (var li = 0; li < list.length; li++) {
      var o = list[li];
      if (o.a) o.a.__wy = o.wy;
      if (window.ISOSPRITE === 0) break;
      if (window.ISOSMOOTH === 0) g.imageSmoothingEnabled = false;
      if (o.kind === 'actor') drawActor(sc, g, o.a);
      else if (o.kind === 'item') drawItem(sc, g, o.a);
      else if (o.kind === 'rock') drawRock(sc, g, o.a);
      else if (o.kind === 'member') drawMember(sc, g, o.a, shx, shy);
      else if (o.kind === 'leader') drawLeader(sc, g, shx, shy);
    }

    /* 흙먼지·불티 */
    profMark(sc, 'sprites', __t); __t = nowMs();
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

    /* 먼저 덥비려는 이에게 붉은 표식 (이름표 위에 또렷하게) */
    try { if (!sk62('alerts')) drawAlerts(sc, g); } catch (e) { }

    profMark(sc, 'labels', __t); __t = nowMs();
    /* 빛·날씨 */
    if (!sk62('light')) drawLight(sc, g);
    /* ?v=56: 밤에 묻히는 어두운 채집물에 달빛 반사광 (빛을 누른 뒤에 한 겹) */
    try { if (!sk62('light')) drawNightSheen(sc, g); } catch (e) { }
    profMark(sc, 'light', __t); __t = nowMs();
    if (!sk62('weather')) drawWeather(sc, g, dt);
    profMark(sc, 'weather', __t); __t = nowMs();
    if (sc.mini.parentNode) drawMini(sc);
    profMark(sc, 'mini', __t);
    profMark(sc, 'total', __t0);
  }


  /* ══ 먼저 덤비는 이의 붉은 표식 ══════════════
     짐승이나 사람이 기척을 느끼고 달려들기 전에, 머리 위에 붉은 표식과
     발밑 붉은 테를 띄운다. 달려드는 순간까지 따라간다. */
  function drawAlerts(sc, g) {
    var p = sc.party;
    if (!p) return;
    var list = [];
    var i;
    for (i = 0; i < sc.items.length && list.length < 14; i++) {
      var it = sc.items[i];
      if (it.gone || !it.alert) continue;
      if (Math.hypot(it.x - p.x, it.y - p.y) > 17) continue;
      list.push(it);
    }
    for (i = 0; i < sc.actors.length && list.length < 16; i++) {
      var a = sc.actors[i];
      if (!a.alert || a.hidden) continue;
      if (Math.hypot(a.x - p.x, a.y - p.y) > 17) continue;
      list.push(a);
    }
    if (!list.length) return;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (var k = 0; k < list.length; k++) {
      var o = list[k];
      var pos = toScreen(sc, o.x, o.__wy != null ? o.__wy : o.y);
      if (pos.x < -20 || pos.x > sc.w + 20 || pos.y < -30 || pos.y > sc.h + 30) continue;
      var hpx = pxOf(sc, Math.min(3.4, o.h || 1.8)) * depthF(sc, pos.y);
      var mx = pos.x + Math.max(10, hpx * 0.34);
      var by = pos.y - Math.max(26, hpx) - 34;
      var pulse = 1 + Math.sin(sc.t * 7 + k) * 0.07;
      g.save();
      g.globalAlpha = 0.93;
      g.fillStyle = 'rgba(150,32,24,.94)';
      g.beginPath(); g.arc(mx, by, 8.4 * pulse, 0, 6.2832); g.fill();
      g.strokeStyle = 'rgba(255,196,156,.88)'; g.lineWidth = 1.2;
      g.beginPath(); g.arc(mx, by, 8.4 * pulse, 0, 6.2832); g.stroke();
      g.fillStyle = '#ffeada';
      g.font = '700 ' + (sc.w < 520 ? 11 : 12) + 'px "Noto Sans KR","Malgun Gothic",system-ui,sans-serif';
      g.fillText('!', mx, by + 0.5);
      g.restore();
      g.save();
      g.globalAlpha = 0.42 + 0.24 * Math.sin(sc.t * 5 + k);
      g.strokeStyle = 'rgba(224,86,56,.92)'; g.lineWidth = 1.5;
      g.beginPath(); g.ellipse(pos.x, pos.y, hpx * 0.36, hpx * 0.14, 0, 0, 6.2832); g.stroke();
      g.restore();
    }
  }

  /* ── 일행 ───────────────────────────────────── */
  /* v53: 그림자 그라데이션을 매 프레임 만들면 값이 크다 — 한 번 구운 64px 판을
     늘여 그린다(같은 모양, 픽셀 계산은 사라진다). 알파는 판을 그릴 때 곱한다. */
  var SHADOW_CV = null;
  function shadowSprite() {
    if (SHADOW_CV) return SHADOW_CV;
    var N = 64, cv = document.createElement('canvas');
    cv.width = N; cv.height = N;
    var c = cv.getContext('2d');
    var gr = c.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
    gr.addColorStop(0, 'rgba(6,5,3,1)');
    gr.addColorStop(.55, 'rgba(6,5,3,.5)');
    gr.addColorStop(1, 'rgba(6,5,3,0)');
    c.fillStyle = gr; c.fillRect(0, 0, N, N);
    SHADOW_CV = cv;
    return cv;
  }
  function shadow(g, x, y, wpx, a) {
    if (window.ISOSHADOW === 0 || !(wpx > .5)) return;
    var im = shadowSprite();
    g.save();
    g.globalAlpha = (a == null ? .42 : a);
    g.drawImage(im, x - wpx, y - wpx * .36, wpx * 2, wpx * .72);
    g.restore();
  }
  /* 쓰러진 것: 땅에 눕힌 자세로 그린다 */
  function figureRot(g, im, sx, sy, hpx, flip, alpha, rot) {
    if (!im || !im.__ok || !hpx) return;
    var wpx = hpx * (im.naturalWidth / im.naturalHeight);
    g.save();
    g.translate(sx, sy);
    g.rotate(rot || 0);
    if (flip < 0) g.scale(-1, 1);
    g.globalAlpha = alpha == null ? 1 : alpha;
    g.drawImage(im, -wpx / 2, -hpx, wpx, hpx);
    g.restore();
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
  function leaderSrc2(sc) { return (window.heroFigUrl ? heroFigUrl() : 'img/btl/hero.png'); }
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
    var him0 = img(src);
    if (!him0 || !him0.__ok) return;
    var halo = g.createRadialGradient(pos.x, pos.y - hsp(sc) * 0.5, 2, pos.x, pos.y - hsp(sc) * 0.5, hsp(sc) * 0.95);
    halo.addColorStop(0, 'rgba(255,214,150,.16)');
    halo.addColorStop(1, 'rgba(255,214,150,0)');
    g.fillStyle = halo;
    g.beginPath(); g.arc(pos.x, pos.y - hsp(sc) * 0.5, hsp(sc) * 0.95, 0, 6.2832); g.fill();
    var im = him0;
    var hpx = pxOf(sc, 1.82) * f * (sc.heroScale || 1);
    var bob = p.moving ? Math.abs(Math.sin(p.phase)) * 2.1 : Math.sin(sc.t * 1.6) * 0.5;
    shadow(g, pos.x, pos.y, 13 * f, 0.46);
    fig(g, im, pos.x, pos.y - bob, hpx, p.dir, 1, p.moving ? Math.sin(p.phase) * 0.018 * p.dir : 0);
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
    if (!im || !im.__ok) return;
    var hpx = pxOf(sc, (m.h || 1.7)) * f;
    var bob = m.moving ? Math.abs(Math.sin(m.phase || 0)) * 1.8 : Math.sin(sc.t * 1.3 + m.x) * 0.4;
    shadow(g, pos.x, pos.y, hpx * 0.2, 0.4);
    fig(g, im, pos.x, pos.y - bob, hpx, m.dir || 1, 1, m.moving ? Math.sin(m.phase || 0) * 0.016 * (m.dir || 1) : 0);
  }
  function drawActor(sc, g, a) {
    var pos = toScreen(sc, a.x, a.__wy != null ? a.__wy : a.y);
    if (a.build && window.ISOBUILD) { try { ISOBUILD.paint(g, sc, a, pos); } catch (e) { console && console.error && console.error(e); } return; }
    if (a.paint) { try { a.paint(g, sc, a, pos); } catch (e) { console && console.error && console.error(e); } return; }
    var f = depthF(sc, pos.y);
    var im = img(a.src);
    if (!im || !im.__ok) return;
    var hpx = pxOf(sc, (a.h || 1.8)) * f;
    var bob = a.moving ? Math.abs(Math.sin(a.phase || 0)) * 1.5 : 0;
    if (a.kind !== 'bush' && a.kind !== 'rock') shadow(g, pos.x, pos.y, hpx * (a.kind === 'tree' ? 0.34 : 0.2), a.kind === 'tree' ? 0.42 : 0.36);
    if (a.rot) { figureRot(g, im, pos.x, pos.y - bob, hpx, a.dir || 1, a.a == null ? 1 : a.a, a.rot); return; }
    fig(g, im, pos.x, pos.y - bob, hpx, a.dir || 1, a.a == null ? 1 : a.a, 0);
  }
  function drawItem(sc, g, it) {
    var pos = toScreen(sc, it.x, it.__wy != null ? it.__wy : it.y);
    if (it.build && window.ISOBUILD) { try { ISOBUILD.paint(g, sc, it, pos); } catch (e) { } return; }
    if (it.paint) { try { it.paint(g, sc, it, pos); } catch (e) { } return; }
    var f = depthF(sc, pos.y);
    var im = img(it.src);
    if (!im || !im.__ok) return;
    var hpx = pxOf(sc, (it.h || 1.5)) * f;
    var bob = it.bob ? Math.sin(sc.t * 1.7 + it.x * 2) * 1.2 : 0;
    shadow(g, pos.x, pos.y, hpx * (it.shadow == null ? 0.22 : it.shadow), it.alpha ? 0.3 : 0.4);
    if (it.rot) { figureRot(g, im, pos.x, pos.y - bob, hpx, it.dir || 1, it.alpha == null ? 1 : it.alpha, it.rot); return; }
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
    /* 붓그림 바위: 칸 하나를 덮는 덩어리로 세운다 */
    if (rk.spr && window.ISOBUILD && window.ISOBUILD.spr) {
      var cx0 = toScreen(sc, rk.x + cell * .5, rk.y + cell * .5);
      var S0 = scaleOf(sc);
      var hs = hash(rk.key || (rk.i + '|' + rk.j));
      var bw = cell * (1.42 + (hs % 40) / 100);
      var wpx = bw * AX * S0;
      var flip = ((hs >> 5) % 2) === 1;
      var ok = window.ISOBUILD.spr(g, rk.spr, cx0.x + (((hs >> 9) % 20) / 20 - .5) * S0 * .25, cx0.y + S0 * .3, wpx, flip, 1);
      if (ok) {
        /* 광맥 빛 */
        if (rk.vein && !/stone|coal/i.test(rk.oreName || '')) {
          var gp = g.createRadialGradient(cx0.x, cx0.y - S0 * .55, 0, cx0.x, cx0.y - S0 * .55, S0 * 1.25);
          gp.addColorStop(0, fade(rk.vein, .32));
          gp.addColorStop(1, 'rgba(0,0,0,0)');
          g.fillStyle = gp;
          g.beginPath(); g.arc(cx0.x, cx0.y - S0 * .55, S0 * 1.25, 0, 6.2832); g.fill();
        }
        /* 금 간 자국 */
        if (rk.hp != null && rk.hp0 && rk.hp < rk.hp0) {
          var t = 1 - rk.hp / rk.hp0;
          g.strokeStyle = 'rgba(8,6,4,' + (0.5 + t * 0.4) + ')';
          g.lineWidth = Math.max(1, S0 * .05 * (1 + t));
          for (var ci2 = 0; ci2 < 2 + Math.floor(t * 3); ci2++) {
            var ang2 = ci2 * 1.7 + rk.seed;
            g.beginPath();
            g.moveTo(cx0.x + Math.cos(ang2) * S0 * .12, cx0.y - S0 * .45 + Math.sin(ang2) * S0 * .12);
            g.lineTo(cx0.x + Math.cos(ang2) * S0 * (.3 + t * .3), cx0.y - S0 * .45 + Math.sin(ang2) * S0 * (.3 + t * .3));
            g.stroke();
          }
        }
        return;
      }
    }
    return;   /* 그림이 없으면 아무것도 그리지 않는다 (도형 대신) */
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
  /* 가까이 있는 것만, 겹치지 않게 한두 개씩만 띄운다 */
  function drawLabels(sc, g) {
    g.textAlign = 'center'; g.textBaseline = 'middle';
    var shown = [];
    var p = sc.party;
    for (var i = 0; i < sc.items.length; i++) {
      var it = sc.items[i];
      if (it.gone || !it.label) continue;
      var d = Math.hypot(it.x - p.x, it.y - p.y);
      if (d > 5.6) continue;
      /* 그림이 아직 안 온 인물은 이름표도 띄우지 않는다 */
      if (it.follow && it.follow.src) {
        var fim = img(it.follow.src);
        if (!fim || !fim.__ok) continue;
      }
      var pos = toScreen(sc, it.x, it.y);
      var f = depthF(sc, pos.y);
      var hpx = pxOf(sc, (it.h || 1.5)) * f;
      shown.push({ pos: pos, hpx: hpx, it: it, d: d });
    }
    shown.sort(function (a, b) { return a.d - b.d; });
    var boxes = [], drawn = 0;
    for (var k = 0; k < shown.length && drawn < 4; k++) {
      var sh = shown[k];
      var alpha = clamp(1.5 - sh.d / 5.6, 0.62, 1);
      var fs = sc.w < 520 ? 11 : 12;
      g.font = '600 ' + fs + 'px "Noto Sans KR","Malgun Gothic",system-ui,sans-serif';
      var tw = g.measureText(sh.it.label).width;
      var pad = 6;
      var bw = tw + pad * 2, bh = fs + 9;
      var bx = sh.pos.x - bw / 2, by = sh.pos.y - sh.hpx - bh - 8;
      if (bx < 3) bx = 3; if (bx + bw > sc.w - 3) bx = sc.w - 3 - bw;
      if (by < 4) by = 4;
      var hit = false;
      for (var bI = 0; bI < boxes.length; bI++) {
        var b0 = boxes[bI];
        if (bx < b0.x + b0.w + 3 && bx + bw + 3 > b0.x && by < b0.y + b0.h + 3 && by + bh + 3 > b0.y) { hit = true; break; }
      }
      if (hit) continue;
      boxes.push({ x: bx, y: by, w: bw, h: bh });
      drawn++;
      g.globalAlpha = alpha;
      g.fillStyle = 'rgba(12,10,7,.60)';
      roundRect(g, bx, by, bw, bh, 5); g.fill();
      g.strokeStyle = 'rgba(201,162,39,.34)'; g.lineWidth = 1;
      roundRect(g, bx, by, bw, bh, 5); g.stroke();
      g.fillStyle = sh.it.tone || '#f0e2c4';
      g.fillText(sh.it.label, bx + bw / 2, by + bh / 2 + 0.5);
      g.globalAlpha = 1;
    }
  }
  /* 천 조각을 거울처럼 뒤집어 가며 이어 붙인다: 이음매가 없고, 같은 무늬가
     바둑판처럼 되풀이되지 않는다 (v53: 뒤집기를 실제로 걸어 두었다) */
  /* v54: 천 한 조각의 가장자리를 기기 픽셀 두어 개만큼 넓혀 이웃 조각과 겹쳐 그린다.
     겹치지 않으면 조각마다 가장자리가 반투명하게 깎여(안티에일리어싱) 그 위에
     바탕색이 비쳐 마름모 이음매가 가는 선으로 드러난다. 겹친 자리는 이웃 조각의
     속이 덮으므로 선이 남지 않는다. */
  function tileBleed(g, T) {
    if (window.ISO_BLEED === 0) return 0;                    /* 견줌·검사용 */
    var mt = g.getTransform ? g.getTransform() : null;
    var u = mt ? Math.sqrt(mt.a * mt.a + mt.b * mt.b) : 0;   /* 1미터가 기기 픽셀 몇 개인가 */
    if (!(u > 0.001)) u = 38 / (T || 8.6);
    return Math.min(T * 0.02, 2.4 / u);
  }
  /* v54: 천의 가장자리를 감아 붙인 판 — 겹쳐 그릴 때 이웃 조각의 진짜 결이
     그대로 이어지도록(늘여 그리지 않고) 미리 둘레를 한 바퀴 감아 둔다. */
  var BLED = {}, BLED_N = 0;
  function bledGround(im) {
    var c = BLED[im.src];
    if (c && c.im === im) return c;
    var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
    var b = 12;
    var cv = document.createElement('canvas');
    cv.width = w + b * 2; cv.height = h + b * 2;
    var gg = cv.getContext('2d');
    /* 가운데 */
    gg.drawImage(im, b, b, w, h);
    /* 둘레: 반대편 가장자리를 감아 온다 */
    gg.drawImage(im, w - b, 0, b, h, 0, b, b, h);
    gg.drawImage(im, 0, 0, b, h, w + b, b, b, h);
    gg.drawImage(im, 0, h - b, w, b, b, 0, w, b);
    gg.drawImage(im, 0, 0, w, b, b, h + b, w, b);
    gg.drawImage(im, w - b, h - b, b, b, 0, 0, b, b);
    gg.drawImage(im, 0, h - b, b, b, w + b, 0, b, b);
    gg.drawImage(im, w - b, 0, b, b, 0, h + b, b, b);
    gg.drawImage(im, 0, 0, b, b, w + b, h + b, b, b);
    if (BLED_N > 3) { BLED = {}; BLED_N = 0; }
    c = BLED[im.src] = { cv: cv, im: im, b: b, n: ++BLED_N };
    return c;
  }
  function tileDraw(g, im, x, y, T, i, j) {
    var fx = 1, fy = 1;                          /* 뒤집기는 이음매를 도드라지게 해 걷어 냈다 */
    var e = tileBleed(g, T);
    g.save();
    g.translate(x + T / 2, y + T / 2);
    g.scale(fx, fy);
    if (e > 0 && im.naturalWidth) {
      /* 안쪽은 1:1 그대로, 둘레만 이웃 결로 채워 겹친다 */
      var k = e / T;
      var sw = im.naturalWidth * (1 + 2 * k), sh = im.naturalHeight * (1 + 2 * k);
      var bl = bledGround(im);
      g.drawImage(bl.cv, bl.b - im.naturalWidth * k, bl.b - im.naturalHeight * k, sw, sh,
        -T / 2 - e, -T / 2 - e, T + e * 2, T + e * 2);
    } else {
      g.drawImage(im, -T / 2, -T / 2, T, T);
    }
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
  /* 낮은 맑고 환하게, 저녁은 따뜻하게, 밤·광산만 어둡게. */
  /* v53: 빛은 화면 전체를 채우는 일이라 값이 크다. 낮·새벽·저녁은 그라데이션을
     그때그때 채우는 쪽이 이 기계에서 훨씬 가볍다(구워 둔 판을 늘여 그리면
     소프트웨어 래스터에서 값이 두 배로 든다 — 견주어 보고 되돌렸다). */
  function drawLight(sc, g) {
    if (window.ISOLIGHT === 0) return;
    var h = sc.h, w = sc.w, L = sc.light || (sc.night ? 'night' : sc.dusk ? 'dusk' : 'day');
    if (sc.dark) {
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = 'rgba(10,8,6,.58)'; g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'source-over';
      var mp = toScreen(sc, sc.party.x, sc.party.y);
      var mr = Math.min(w, h) * 0.52;
      var mg = g.createRadialGradient(mp.x, mp.y - 26, 6, mp.x, mp.y - 26, mr);
      mg.addColorStop(0, 'rgba(255,196,118,.42)');
      mg.addColorStop(0.45, 'rgba(232,150,70,.16)');
      mg.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalCompositeOperation = 'screen';
      g.fillStyle = mg; g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'source-over';
    }
    if (L === 'night' || sc.night) {
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = 'rgba(36,50,86,.66)'; g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'source-over';
      var p = toScreen(sc, sc.party.x, sc.party.y);
      var gr = g.createRadialGradient(p.x, p.y - 20, 10, p.x, p.y - 20, Math.max(w, h) * 0.58);
      gr.addColorStop(0, 'rgba(255,192,104,.34)');
      gr.addColorStop(0.45, 'rgba(255,166,72,.12)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalCompositeOperation = 'screen';
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'source-over';
    } else if (L === 'dusk') {
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = 'rgba(232,176,120,.22)'; g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = 'rgba(255,196,120,.09)'; g.fillRect(0, 0, w, h);
    } else if (L === 'dawn') {
      g.fillStyle = 'rgba(255,216,170,.11)'; g.fillRect(0, 0, w, h);
    } else if (window.ISOLIGHTMODE !== 2) {
      /* 한낮: 고른 볕 한 겹 — 그라데이션은 이 기계에서 값이 너무 크다(견주어 보고 바꿨다) */
      g.fillStyle = 'rgba(255,242,206,.055)'; g.fillRect(0, 0, w, h);
    }
    if (window.ISOLIGHTMODE === 3) return;
    /* 가장자리 어둡게: 낮에는 아주 옅게 */
    var vg = g.createRadialGradient(w / 2, h * 0.52, Math.min(w, h) * 0.42, w / 2, h * 0.52, Math.max(w, h) * 0.86);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, (L === 'night' || sc.dark) ? 'rgba(0,0,0,.30)' : L === 'dusk' ? 'rgba(40,22,10,.14)' : 'rgba(0,0,0,.07)');
    g.fillStyle = vg; g.fillRect(0, 0, w, h);
  }
  var RNP = [];

  /* ?v=56: 밤에 어두운 채집물(무덤 이끼·밤이끼·철편 더미)은 밤 빛 처리가
     바닥과 함께 눌러 형태가 사라진다. 그림 자체도 밝혔지만(gen_art56),
     빛을 누른 **뒤에** 아주 옅은 달빛 반사광을 한 겹 더해 테두리가 바닥에서
     떼어지게 한다. 64px 판 한 장을 미리 구워 두고 알파만 곱해 그리므로
     프레임마다 그라데이션을 만드는 값은 없다. */
  var SHEEN_CV = null;
  function sheenSprite() {
    if (SHEEN_CV) return SHEEN_CV;
    var N = 64, cv = document.createElement('canvas');
    cv.width = N; cv.height = N;
    var c = cv.getContext('2d');
    var gr = c.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
    /* 가운데는 비고 테두리에 빛이 앉는 고리 — 가운데를 밝히면 등불처럼 보인다 */
    gr.addColorStop(0, 'rgba(200,220,246,0)');
    gr.addColorStop(.50, 'rgba(198,218,246,.10)');
    gr.addColorStop(.74, 'rgba(212,230,255,.80)');
    gr.addColorStop(.90, 'rgba(166,192,226,.20)');
    gr.addColorStop(1, 'rgba(150,178,214,0)');
    c.fillStyle = gr; c.fillRect(0, 0, N, N);
    SHEEN_CV = cv;
    return cv;
  }
  function drawNightSheen(sc, g) {
    if (window.ISONIGHTSHEEN === 0) return;
    var L = sc.light || (sc.night ? 'night' : null);
    if (L !== 'night' && !sc.night && !sc.dark) return;
    var s = scaleOf(sc), dpr = sc.dpr || 1, cv = sheenSprite();
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (var i = 0; i < sc.items.length; i++) {
      var it = sc.items[i];
      if (!it.nightSheen || it.gone) continue;
      var pos = toScreen(sc, it.x, it.__wy != null ? it.__wy : it.y);
      if (pos.x < -60 || pos.x > sc.w + 60 || pos.y < -80 || pos.y > sc.h + 80) continue;
      var f = depthF(sc, pos.y);
      var hpx = it.h * s * 1.25 * f;
      /* ① 그림을 살짝 키워 한 번 더 그린다 — 제 실루엣이 테두리로 번져
         바닥에서 떨어진다(등불 같은 동그라미가 생기지 않는다) */
      var im = img(it.src);
      if (im && im.__ok && hpx > 6) {
        var wpx = hpx * (im.naturalWidth / im.naturalHeight);
        var k = it.sheenK == null ? 1.13 : it.sheenK;
        g.globalAlpha = (it.sheenA == null ? 0.40 : it.sheenA) * (sc.dark ? 1.0 : .9);
        var w2 = wpx * k, h2 = hpx * k;
        g.drawImage(im, pos.x - w2 / 2, pos.y - h2 - (h2 - hpx) * .5, w2, h2);
      }
      /* ② 발밑에 아주 옅은 달빛 — 땅에 닿은 자리를 띄워 준다 */
      g.globalAlpha = 0.20;
      var bw = hpx * 1.15, bh = hpx * 0.34;
      g.drawImage(cv, pos.x - bw * .5, pos.y - bh * .62, bw, bh);
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    g.restore();
  }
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
  /* 위가 북쪽인 작은 지도. 길·성문·검문소·물·채집물·짐승·경비병·
     전투 중인 자리·내 일행과 바라보는 방향을 또렷이 나눠 그린다. */
  var MINI_TINT = {
    grass: '#6b7444', dirt: '#8d785a', forest: '#3f5030', snow: '#9aa4ac', swamp: '#4e5a3a',
    ash: '#6a5a48', lake: '#3c585a', stone: '#6a6052', rock: '#4a4640', cave: '#5a5044'
  };
  function miniGlyph(m, t, x, y, r, col, big) {
    m.save(); m.translate(x, y);
    m.lineWidth = big ? 2.2 : 1.3;
    m.strokeStyle = 'rgba(12,10,7,.85)';
    if (t === 'gate') {
      m.fillStyle = col || '#f0d08a';
      m.beginPath();
      m.moveTo(-r, r); m.lineTo(-r, -r * .35); m.lineTo(-r * .42, -r); m.lineTo(r * .42, -r);
      m.lineTo(r, -r * .35); m.lineTo(r, r); m.lineTo(r * .34, r); m.lineTo(r * .34, r * .1);
      m.lineTo(-r * .34, r * .1); m.lineTo(-r * .34, r); m.closePath();
      m.fill(); m.stroke();
    } else if (t === 'check') {
      m.fillStyle = '#c8443a'; m.fillRect(-r, -r * .25, r * 2, r * .5);
      m.fillStyle = '#f2e6cc';
      m.fillRect(-r * .62, -r * .25, r * .34, r * .5);
      m.fillRect(r * .06, -r * .25, r * .34, r * .5);
      m.strokeRect(-r, -r * .25, r * 2, r * .5);
    } else if (t === 'battle') {
      m.fillStyle = col || '#ff9a3c';
      m.beginPath();
      for (var i = 0; i < 8; i++) {
        var a = i * 0.7854, rr = i % 2 ? r * .46 : r * 1.05;
        m.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      m.closePath(); m.fill(); m.stroke();
      m.strokeStyle = 'rgba(255,240,200,.9)'; m.lineWidth = big ? 1.8 : 1;
      m.beginPath(); m.moveTo(-r * .36, r * .36); m.lineTo(r * .36, -r * .36);
      m.moveTo(r * .3, r * .4); m.lineTo(-r * .3, -r * .4); m.stroke();
    } else if (t === 'board') {
      m.fillStyle = col || '#c9a86a';
      m.fillRect(-r, -r * .9, r * 2, r * 1.5);
      m.strokeRect(-r, -r * .9, r * 2, r * 1.5);
      m.fillStyle = 'rgba(60,42,26,.9)';
      m.fillRect(-r * .62, -r * .5, r * .9, big ? 2 : 1);
      m.fillRect(-r * .62, -r * .05, r * 1.2, big ? 2 : 1);
      m.fillStyle = '#7a5a38'; m.fillRect(-r * .7, r * .6, r * .3, r * .5); m.fillRect(r * .4, r * .6, r * .3, r * .5);
    } else if (t === 'coach') {
      m.fillStyle = col || '#e8c46a';
      m.beginPath(); m.arc(0, 0, r * .82, 0, 6.2832); m.fill(); m.stroke();
      m.strokeStyle = 'rgba(60,42,20,.9)';
      m.beginPath();
      for (var s = 0; s < 4; s++) {
        var a2 = s * 0.7854 + 0.4;
        m.moveTo(-Math.cos(a2) * r * .7, -Math.sin(a2) * r * .7);
        m.lineTo(Math.cos(a2) * r * .7, Math.sin(a2) * r * .7);
      }
      m.stroke();
    } else if (t === 'quest') {
      m.fillStyle = col || '#f2d27a';
      m.beginPath(); m.arc(0, -r * .2, r * .95, 0, 6.2832); m.fill(); m.stroke();
      m.fillStyle = '#3a2a14';
      m.fillRect(-r * .14, -r * .8, r * .28, r * .75);
      m.beginPath(); m.arc(0, r * .55, r * .16, 0, 6.2832); m.fill();
    } else if (t === 'npc') {
      m.fillStyle = col || '#8fb6e8';
      m.beginPath(); m.arc(0, 0, r * .8, 0, 6.2832); m.fill(); m.stroke();
    } else if (t === 'house') {
      m.fillStyle = col || '#6a4a34';
      m.fillRect(-r, -r * .4, r * 2, r * 1.4);
      m.beginPath(); m.moveTo(-r * 1.1, -r * .4); m.lineTo(0, -r * 1.2); m.lineTo(r * 1.1, -r * .4); m.closePath();
      m.fillStyle = col || '#8a5a3a'; m.fill(); m.stroke();
    } else {
      m.fillStyle = col || '#e8d9b0';
      m.beginPath(); m.arc(0, 0, r * .7, 0, 6.2832); m.fill();
    }
    m.restore();
  }
  /* 곁지도: 들판 화면과 같은 방향(비스듬히 내려다보는 각)으로 그린다.
     화면에서 11시로 걸어가면 지도에서도 11시로 움직이고 화살표도 같은
     쪽을 가리킨다. 위가 '앞으로 걷는 쪽(북)'이다. */
  function miniMapDraw(sc, m, W, H, big) {
    var pad = big ? 26 : 6;
    var span = Math.max(2, (sc.W || 1) + (sc.H || 1));
    var k = Math.min((W - pad * 2) / (span * AX), (H - pad * 2) / (span * AY));
    /* 세계 (x,y) → 지도 화면: 가로 (x-y), 세로 -(x+y). 들판 화면과 같은 각. */
    var tx = W / 2 - AX * k * ((sc.W || 0) - (sc.H || 0)) / 2;
    var ty = H / 2 + AY * k * span / 2;
    function PX(x, y) { return tx + (x - y) * AX * k; }
    function PY(x, y) { return ty - (x + y) * AY * k; }
    function pathOf(pts) {
      m.beginPath();
      for (var i = 0; i < pts.length; i++) { if (i) m.lineTo(pts[i][0], pts[i][1]); else m.moveTo(pts[i][0], pts[i][1]); }
      m.closePath();
    }
    function rectPts(x, y, w, h) {
      return [[PX(x, y), PY(x, y)], [PX(x + w, y), PY(x + w, y)], [PX(x + w, y + h), PY(x + w, y + h)], [PX(x, y + h), PY(x, y + h)]];
    }
    function fillRect(x, y, w, h, col) { pathOf(rectPts(x, y, w, h)); m.fillStyle = col; m.fill(); }
    function disc(x, y, r, col, ring) {
      var pts = [];
      for (var i = 0; i < 16; i++) {
        var a = i / 16 * 6.2832, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
        pts.push([PX(px, py), PY(px, py)]);
      }
      pathOf(pts); m.fillStyle = col; m.fill();
      if (ring) { m.strokeStyle = ring; m.lineWidth = big ? 1.6 : 1; m.stroke(); }
    }
    m.clearRect(0, 0, W, H);
    m.save();
    /* 바탕 판 */
    m.fillStyle = 'rgba(18,14,10,.90)';
    roundRect(m, 1.5, 1.5, W - 3, H - 3, big ? 12 : 9); m.fill();
    m.strokeStyle = 'rgba(201,162,39,.62)'; m.lineWidth = big ? 2.4 : 1.6;
    roundRect(m, 1.5, 1.5, W - 3, H - 3, big ? 12 : 9); m.stroke();

    m.save();
    m.beginPath(); roundRect(m, 2.5, 2.5, W - 5, H - 5, big ? 12 : 9); m.clip();

    /* 들판 바닥: 비스듬한 마름모 */
    var gcol = MINI_TINT[sc.texName] || '#6b7444';
    pathOf(rectPts(0, 0, sc.W, sc.H));
    m.fillStyle = gcol; m.fill();
    if (sc.g1 && sc.g1.__ok) {
      /* 바탕 천을 들판과 같은 비스듬한 평면에 그대로 깐다 */
      m.save();
      pathOf(rectPts(0, 0, sc.W, sc.H));
      m.clip();
      m.globalAlpha = .40;
      m.setTransform(AX * k, -AY * k, -AX * k, -AY * k, tx, ty);
      try { m.drawImage(sc.g1, 0, 0, sc.W, sc.H); } catch (e) { }
      m.restore();
      m.globalAlpha = 1;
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

    /* 실내: 방 바깥은 어둠으로 덮는다 */
    if (sc.backdrop) {
      g.fillStyle = sc.backdrop; g.globalAlpha = 1;
      g.fillRect(-300, -300, sc.W + 600, sc.H + 600);
    }
    /* 돌길·마당 (마을) */
    if (sc.pave && sc.pave.length) {
      var gb = hexRgb(sc.base || '#6d7448');
      for (var ci = 0; ci < sc.pave.length; ci++) {
        var pv = sc.pave[ci];
        var pim = img(paveTex(pv.kind));
        g.save();
        g.beginPath(); g.rect(pv.x, pv.y, pv.w, pv.h); g.clip();
        g.fillStyle = paveTint(pv.kind);
        g.fillRect(pv.x, pv.y, pv.w, pv.h);
        if (pim && pim.__ok) {
          var PT = pv.kind === 'plank' ? 3.0 : 7.4;
          var ax = Math.floor(pv.x / PT) * PT, ay = Math.floor(pv.y / PT) * PT;
          for (var py2 = ay; py2 < pv.y + pv.h; py2 += PT) {
            for (var px2 = ax; px2 < pv.x + pv.w; px2 += PT) {
              g.globalAlpha = 1;
              /* 돌 하나하나를 제각기 뒤집어 규칙적인 바둑판 무늬를 없앤다 */
              var gi2 = Math.round(px2 / PT), gj2 = Math.round(py2 / PT);
              var hv2 = (((gi2 * 73856093) ^ (gj2 * 19349663)) >>> 0);
              var fx2 = (hv2 & 1) ? -1 : 1, fy2 = (hv2 & 2) ? -1 : 1;
              var jx2 = ((hv2 >> 3) % 100) / 100 * PT * 0.06 - PT * 0.03;
              var jy2 = ((hv2 >> 9) % 100) / 100 * PT * 0.06 - PT * 0.03;
              g.save();
              g.translate(px2 + PT / 2 + jx2, py2 + PT / 2 + jy2);
              g.scale(fx2, fy2);
              g.drawImage(pim, -PT / 2, -PT / 2, PT + 0.1, PT + 0.1);
              g.restore();
              if (hv2 % 7 === 0) {
                g.fillStyle = 'rgba(24,18,10,.10)';
                g.fillRect(px2, py2, PT + 0.1, PT + 0.1);
              } else if (hv2 % 11 === 0) {
                g.fillStyle = 'rgba(255,238,204,.07)';
                g.fillRect(px2, py2, PT + 0.1, PT + 0.1);
              }
            }
          }
          g.globalAlpha = 1;
          /* 볕이 드는 밝은 결 — 사람 마을의 결이다. 부락(어두운 땅)은
             걷어내고 검은 재로 눌러 준다 (v42) */
          g.fillStyle = sc.darkGround ? 'rgba(10,8,6,.26)' : 'rgba(255,236,196,.10)';
          g.fillRect(pv.x, pv.y, pv.w, pv.h);
        }
        /* 가장자리를 잔디에 부드럽게 폅는길: 이웃한 돌길에 붙은 변은 그냥 둔다 */
        var F = 2.2;
        function feather(x0, y0, x1, y1, rx, ry, rw, rh) {
          var lg = g.createLinearGradient(x0, y0, x1, y1);
          lg.addColorStop(0, 'rgba(' + gb + ',.92)');
          lg.addColorStop(.55, 'rgba(' + gb + ',.45)');
          lg.addColorStop(1, 'rgba(' + gb + ',0)');
          g.fillStyle = lg; g.fillRect(rx, ry, rw, rh);
        }
        function pavedAt(px, py) {
          for (var q = 0; q < sc.pave.length; q++) {
            if (q === ci) continue;
            var o = sc.pave[q];
            if (px > o.x - .05 && px < o.x + o.w + .05 && py > o.y - .05 && py < o.y + o.h + .05) return 1;
          }
          return 0;
        }
        if (!sc.backdrop && !pavedAt(pv.x - .6, pv.y + pv.h * .5)) feather(pv.x, 0, pv.x + F, 0, pv.x, pv.y, F, pv.h);
        if (!sc.backdrop && !pavedAt(pv.x + pv.w + .6, pv.y + pv.h * .5)) feather(pv.x + pv.w, 0, pv.x + pv.w - F, 0, pv.x + pv.w - F, pv.y, F, pv.h);
        if (!sc.backdrop && !pavedAt(pv.x + pv.w * .5, pv.y - .6)) feather(0, pv.y, 0, pv.y + F, pv.x, pv.y, pv.w, F);
        if (!sc.backdrop && !pavedAt(pv.x + pv.w * .5, pv.y + pv.h + .6)) feather(0, pv.y + pv.h, 0, pv.y + pv.h - F, pv.x, pv.y + pv.h - F, pv.w, F);
        g.restore();
      }
    }

    /* 발자국 */
    for (var fi = 0; fi < sc.foot.length; fi++) {
      var ft = sc.foot[fi];
      g.fillStyle = 'rgba(38,30,20,' + (0.22 * ft.life) + ')';
      g.beginPath(); g.ellipse(ft.x, ft.y, 0.13, 0.24, 0, 0, 6.2832); g.fill();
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
    function push(o) {
      o.wy = wrapY(o.y);
      var p0 = toScreen(sc, o.x, o.wy);
      /* 화면 밖은 그리지 않는다: 숲이 빽빽해도 걸림이 없다 */
      if (!o.keep && (p0.x < -240 || p0.x > sc.w + 240 || p0.y < -300 || p0.y > sc.h + 440)) return;
      o.sy = p0.y + ((o.a && o.a.sortDy) ? o.a.sortDy * AY * scaleOf(sc) : 0);
      list.push(o);
    }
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
    push({ kind: 'leader', a: sc.party, x: sc.party.x, y: sc.party.y, keep: 1 });

    list.sort(function (p, q) { return p.sy - q.sy; });

    for (var li = 0; li < list.length; li++) {
      var o = list[li];
      if (o.a) o.a.__wy = o.wy;
      if (window.ISOSPRITE === 0) break;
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
      var py2 = pp2.y - pt.z * s * 0.5;
      var lifeA = Math.max(0, Math.min(1, pt.life * 2));
      if (pt.glow) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        var grr = Math.max(2, Math.min(22, pt.r * s * 1.9)); var ggr = g.createRadialGradient(pp2.x, py2, 0, pp2.x, py2, grr);
        ggr.addColorStop(0, fade(pt.c, 0.55 * lifeA));
        ggr.addColorStop(1, fade(pt.c, 0));
        g.fillStyle = ggr;
        g.beginPath(); g.arc(pp2.x, py2, grr, 0, 6.2832); g.fill();
        g.restore();
      }
      g.fillStyle = pt.c;
      g.globalAlpha = lifeA;
      g.beginPath(); g.arc(pp2.x, py2, Math.max(0.5, Math.min(13, pt.r * s * 0.5)), 0, 6.2832); g.fill();
      g.globalAlpha = 1;
    }
    /* v30: 충격 고리 · 번쩍임 · 칼자국 */
    for (var rq2 = 0; rq2 < sc.rings.length; rq2++) {
      var rg2 = sc.rings[rq2];
      var rp2 = toScreen(sc, rg2.x, rg2.y);
      var ra = Math.max(0, Math.min(1, rg2.life / rg2.life0));
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.strokeStyle = fade(rg2.c || '#ffd9a0', (rg2.a || 0.75) * ra);
      g.lineWidth = Math.max(1, (rg2.w || 2.2) * s * 0.06 * (0.6 + ra * 0.8));
      g.beginPath(); g.ellipse(rp2.x, rp2.y, Math.max(1, rg2.r * s * 0.9), Math.max(0.6, rg2.r * s * 0.38), 0, 0, 6.2832); g.stroke();
      if (rg2.fill) {
        g.fillStyle = fade(rg2.c || '#ffd9a0', 0.16 * ra);
        g.beginPath(); g.ellipse(rp2.x, rp2.y, Math.max(1, rg2.r * s * 0.72), Math.max(0.5, rg2.r * s * 0.3), 0, 0, 6.2832); g.fill();
      }
      g.restore();
    }
    for (var fl2 = 0; fl2 < sc.flashes.length; fl2++) {
      var f2 = sc.flashes[fl2];
      var fp = toScreen(sc, f2.x, f2.y - (f2.z || 0));
      var fa = Math.max(0, Math.min(1, f2.life / f2.life0));
      g.save();
      g.globalCompositeOperation = 'lighter';
      var fg2 = g.createRadialGradient(fp.x, fp.y, 0, fp.x, fp.y, Math.max(2, f2.r * s));
      fg2.addColorStop(0, fade(f2.c || '#ffe6b0', 0.88 * fa));
      fg2.addColorStop(0.35, fade(f2.c || '#ffe6b0', 0.34 * fa));
      fg2.addColorStop(1, fade(f2.c || '#ffe6b0', 0));
      g.fillStyle = fg2;
      g.beginPath(); g.arc(fp.x, fp.y, Math.max(2, f2.r * s), 0, 6.2832); g.fill();
      var L = f2.r * s * 1.7 * (0.5 + fa * 0.7);
      g.strokeStyle = fade('#fff6dc', 0.85 * fa);
      g.lineWidth = Math.max(1, s * 0.045);
      g.beginPath(); g.moveTo(fp.x - L, fp.y); g.lineTo(fp.x + L, fp.y); g.moveTo(fp.x, fp.y - L * 0.75); g.lineTo(fp.x, fp.y + L * 0.75); g.stroke();
      g.restore();
    }
    for (var sw2 = 0; sw2 < sc.swipes.length; sw2++) {
      var swp = sc.swipes[sw2];
      var sp2 = toScreen(sc, swp.x, swp.y);
      var sa2 = Math.max(0, Math.min(1, swp.life / swp.life0));
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.strokeStyle = fade(swp.c || '#fff0c8', 0.8 * sa2);
      g.lineWidth = Math.max(1.4, s * 0.07 * sa2 + 1);
      g.beginPath();
      g.arc(sp2.x, sp2.y - (swp.z || s * 0.8), swp.r * s, swp.a0, swp.a1, swp.ccw);
      g.stroke();
      g.restore();
    }

    /* 이름표 */
    if (sc.labels) drawLabels(sc, g);

    /* 빛·날씨 */
    drawLight(sc, g);
    drawWeather(sc, g, dt);
    if (sc.mini.parentNode) drawMini(sc);
  }

  /* ── 일행 ───────────────────────────────────── */
  /* v53: 그림자 그라데이션을 매 프레임 만들면 값이 크다 — 한 번 구운 64px 판을
     늘여 그린다(같은 모양, 픽셀 계산은 사라진다). 알파는 판을 그릴 때 곱한다. */
  var SHADOW_CV = null;
  function shadowSprite() {
    if (SHADOW_CV) return SHADOW_CV;
    var N = 64, cv = document.createElement('canvas');
    cv.width = N; cv.height = N;
    var c = cv.getContext('2d');
    var gr = c.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
    gr.addColorStop(0, 'rgba(6,5,3,1)');
    gr.addColorStop(.55, 'rgba(6,5,3,.5)');
    gr.addColorStop(1, 'rgba(6,5,3,0)');
    c.fillStyle = gr; c.fillRect(0, 0, N, N);
    SHADOW_CV = cv;
    return cv;
  }
  function shadow(g, x, y, wpx, a) {
    if (window.ISOSHADOW === 0 || !(wpx > .5)) return;
    var im = shadowSprite();
    g.save();
    g.globalAlpha = (a == null ? .42 : a);
    g.drawImage(im, x - wpx, y - wpx * .36, wpx * 2, wpx * .72);
    g.restore();
  }
  /* 쓰러진 것: 땅에 눕힌 자세로 그린다 */
  function figureRot(g, im, sx, sy, hpx, flip, alpha, rot) {
    if (!im || !im.__ok || !hpx) return;
    var wpx = hpx * (im.naturalWidth / im.naturalHeight);
    g.save();
    g.translate(sx, sy);
    g.rotate(rot || 0);
    if (flip < 0) g.scale(-1, 1);
    g.globalAlpha = alpha == null ? 1 : alpha;
    g.drawImage(im, -wpx / 2, -hpx, wpx, hpx);
    g.restore();
  }
  function figure(g, im, sx, sy, hpx, flip, alpha, lean, sq, lift) {
    if (!im || !im.__ok || !hpx) return;
    var wpx = hpx * ((im.naturalWidth || im.width) / (im.naturalHeight || im.height));
    g.save();
    g.translate(sx + (lift || 0), sy);
    if (flip < 0) g.scale(-1, 1);
    if (lean) g.rotate(lean);
    if (sq && sq !== 1) g.scale(1, sq);
    g.globalAlpha = alpha == null ? 1 : alpha;
    g.drawImage(im, -wpx / 2, -hpx, wpx, hpx);
    g.restore();
  }
  /* ── v55: 나무·사람·몬스터 그림 굽기 캐시 ────────────────────
     붓그림 한 장을 매 프레임 화면 크기로 줄여 그리면, 큰 화면(1440@2배)에서
     숲 한 판의 나무 300그루만으로 프레임이 무너졌다(실측: 스프라이트 6~9ms,
     열에 한 번 33ms). 건물과 같은 이치로 **기기 픽셀 크기 그대로 한 번 구워**
     두고 다음부터는 1:1로 붙이면 다시 줄이는 값이 사라진다.
     나무 키는 무작위라 크기가 조금씩 다르다 — 3.2% 눈금으로 반올림해 굽고
     그 크기로 그리므로(최대 1.6% 차) 눈에 띄지 않는다. 굽는 값이 한 프레임에
     몰리지 않게 프레임마다 몇 장까지만 굽고, 그 밖에는 그린 그대로 그린다. */
  var SPB = {}, SPB_N = 0, SPB_PX = 0, SPB_HIT = 0, SPB_MISS = 0, SPB_FRAME = 0;
  function spbCfg() {
    try { if (window.V55 && V55.spriteCfg) return V55.spriteCfg() || {}; } catch (e) { }
    return (window.V55D && window.V55D.SPRITE) || {};
  }
  function sprBake(src, im, hpxCss) {
    if (window.ISOSPRITEFIG === 0 || !im || !src) return null;
    var dpr = (S && S.dpr) || 1;
    var cfg = spbCfg();
    var minDev = cfg.minDev == null ? 26 : cfg.minDev;
    var step = cfg.step || 1.032;
    var budget = cfg.budget || 12000000;
    var hdev = hpxCss * dpr;
    if (!isFinite(hdev) || hdev < minDev) return null;
    var pow = Math.pow(step, Math.round(Math.log(hdev) / Math.log(step)));
    var qh = Math.round(pow * 4) / 4;                    /* 0.25 픽셀 눈금 */
    var key = src + '|' + qh;
    var c = SPB[key];
    if (c && c.im === im) { c.n = ++SPB_N; SPB_HIT++; return c; }
    if (SPB_FRAME >= 10) return null;                    /* 한 프레임에 열 장까지만 굽는다 */
    var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
    if (!w || !h) return null;
    var W = Math.max(8, Math.round(qh * w / h)), H = Math.max(8, Math.round(qh));
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var gg = cv.getContext('2d');
    try { gg.imageSmoothingEnabled = true; gg.imageSmoothingQuality = 'high'; } catch (e) { }
    try { gg.drawImage(im, 0, 0, W, H); } catch (e2) { return null; }
    cv.__ok = 1;                                         /* 그림 있는 것으로 친다 */
    if (c) SPB_PX -= c.px;
    c = { cv: cv, px: W * H, n: ++SPB_N, im: im, qh: H };
    SPB[key] = c; SPB_PX += c.px; SPB_MISS++; SPB_FRAME++;
    while (SPB_PX > budget && SPB_N > 12) {
      var oldK = null, oldN = Infinity;
      for (var kk in SPB) if (SPB[kk].n < oldN) { oldN = SPB[kk].n; oldK = kk; }
      if (!oldK) break;
      SPB_PX -= SPB[oldK].px; delete SPB[oldK]; SPB_N--;
    }
    return c;
  }
  /* v30: 한 장 그림을 다리·상체로 나누어 걷고 뛰는 몸짓으로 그린다 */
  function fig30(g, im, src, sx, sy, hpx, flip, alpha, o) {
    if (!im || !im.__ok || !hpx) return;
    o = o || {};
    /* v55: 굽는 판이 있으면 그 판으로 1:1로 그린다 (없으면 예전 그대로) */
    var bk = sprBake(src, im, hpx);
    var use = bk ? bk.cv : im;
    var hp = bk ? (bk.qh / ((S && S.dpr) || 1)) : hpx;
    if (window.MOTION) {
      try {
        window.MOTION.fig(g, use, {
          src: src, x: sx, y: sy, hpx: hp, flip: flip, alpha: alpha == null ? 1 : alpha,
          ph: o.ph || 0, moving: !!o.moving, running: !!o.running, lean: o.lean || 0,
          actP: o.actP, t: (S ? S.t : 0),
          rig: bk ? window.MOTION.rigOf(src, im) : null
        });
        return;
      } catch (e) { }
    }
    if (bk) { figure(g, bk.cv, sx, sy, hp, flip, alpha, o.lean || 0); return; }
    figure(g, im, sx, sy, hpx, flip, alpha, o.lean || 0);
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
  /* 걷는 몸의 자세: 발이 땅에 닿는 순간 몸이 가장 낮고, 발을 딛고
     지나갈 때 가장 높다. 무게가 실리는 쪽으로 몸이 조금 기운다. */
  function pose(o, tall, running) {
    var ph = o.phase || 0, s = Math.sin(ph);
    var amp = tall * (running ? 0.062 : 0.036);
    return {
      bob: Math.abs(s) * amp,
      sq: 1 - (1 - Math.abs(s)) * (running ? 0.05 : 0.032),
      lean: (o.moving ? (running ? 0.075 : 0.028) : 0) * (o.dir || 1) + s * (running ? 0.028 : 0.016) * (o.dir || 1),
      lift: s * amp * 0.42 * (o.dir || 1)
    };
  }
  function puff(sc, x, y, n, pow, light) {
    for (var i = 0; i < (n || 2); i++) {
      sc.dust.push({
        x: x + (Math.random() - .5) * .55, y: y + (Math.random() - .5) * .35,
        r: .09 + Math.random() * (light ? .1 : .2), a: light ? .34 : .55,
        vx: (Math.random() - .5) * (pow || .4), vy: (Math.random() - .15) * .24
      });
    }
  }
  /* ── v48: 사람의 검은 테 — 캔버스 filter 대신 미리 구운 그림자 ──────
     예전에는 사람마다 g.filter = drop-shadow(0 0 3px ...)를 걸었다. 이 필터는
     브라우저가 그림 전체를 한 겹 따로 떠서 흐리게 번지게 만드는 일이라,
     마을 화면에서 세 사람만으로 12ms를 먹었다(390px, 26 → 37fps).
     이제 그림마다 검은 실루엣을 한 번만 구워 두고, 그것을 조금 키워
     몸 뒤에 한 번 깔아 같은 '어두운 테'를 만든다. 그림은 그대로다. */
  var SIL = {};
  function silhouette(src, im) {
    if (!im || !im.__ok) return null;
    var c = SIL[src];
    if (c && c.im === im) return c;
    var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
    if (!w || !h) return null;
    var k = Math.min(1, 340 / Math.max(w, h));
    var cv = document.createElement('canvas');
    cv.width = Math.max(4, Math.round(w * k)); cv.height = Math.max(4, Math.round(h * k));
    var gg = cv.getContext('2d');
    gg.drawImage(im, 0, 0, cv.width, cv.height);
    gg.globalCompositeOperation = 'source-in';
    gg.fillStyle = 'rgba(9,7,5,.95)';
    gg.fillRect(0, 0, cv.width, cv.height);
    if (SIL.__n > 24) SIL = {};
    c = SIL[src] = { cv: cv, im: im, n: ++SIL.__n };
    return c;
  }
  /* 그림 뒤에 어두운 테를 한 겹 깐다 (몸높이의 5%만큼 크게) */
  function drawRim(g, im, src, sx, sy, wpx, hpx, flip, alpha) {
    var sl = silhouette(src, im);
    if (!sl || !wpx || !hpx) return;
    var k = 1.055;
    g.save();
    g.globalAlpha = alpha == null ? .55 : alpha;
    g.translate(sx, sy);
    if (flip < 0) g.scale(-1, 1);
    try { g.drawImage(sl.cv, -wpx * k / 2, -hpx * k, wpx * k, hpx * k); } catch (e) { }
    g.restore();
  }
  function drawLeader(sc, g, shx, shy) {
    var p = sc.party, pos = toScreen(sc, p.x, p.y);
    pos.x += shx || 0; pos.y += shy || 0;
    var f = depthF(sc, pos.y);
    var M = sc.mount, running = !!(p.moving && ran() && (!M || M === 'walk'));
    var ph = p.phase || 0;
    if (M === 'horse') {
      /* 말: 네 발이 차례로 땅을 밟는다. 고개와 몸통이 물결처럼 오르내리고
         발굽마다 흙먼지가 연달아 인다. */
      var him = img('img/art/mount-horse.png');
      var gallop = p.moving ? Math.sin(ph * 2) : 0;
      var bob = p.moving ? Math.abs(Math.sin(ph * 2)) * pxOf(sc, 0.045) * f : 0;
      shadow(g, pos.x, pos.y, 27 * f, 0.5);
      fig30(g, him, 'img/art/mount-horse.png', pos.x, pos.y, pxOf(sc, 2.6) * f, p.dir, 1,
        { ph: ph * 2, moving: p.moving, running: true, lean: 0.02 });
      /* 말 위의 나: 말 등에 앉아 함께 오르내린다 */
      var rim = img(leaderSrc2(sc));
      if (rim && rim.__ok) {
        fig(g, rim, pos.x + (p.dir || 1) * pxOf(sc, 0.06) * f, pos.y - bob - pxOf(sc, 1.28) * f,
          pxOf(sc, 1.25) * f, p.dir, 1,
          (p.moving ? Math.sin(ph) * 0.02 * (p.dir || 1) : 0), 1);
      }
      if (p.moving && p.contact) puff(sc, p.x - p.hx * 0.3, p.y - p.hy * 0.3, 4, 0.75, false);
      else if (p.moving && Math.random() < 0.16) puff(sc, p.x - p.hx * 0.35, p.y - p.hy * 0.35, 1, 0.35, true);
      return;
    }
    if (M === 'fly') {
      /* 하늘 탈것: 힘찬 날갯짓, 땅의 그림자가 함께 오르내린다, 바람 결이 스친다 */
      var fim = img('img/art/mount-griffin.png');
      var flap = Math.sin(sc.t * (p.moving ? 8.4 : 3.6));
      var lift = pxOf(sc, 1.25) + flap * pxOf(sc, 0.26);
      shadow(g, pos.x + 5, pos.y + 3, 30 * f * (1 - lift / (pxOf(sc, 6) || 1) * 0.35), 0.20);
      fig(g, fim, pos.x, pos.y - lift, pxOf(sc, 3.0) * f * (1 + flap * 0.035), p.dir, 1,
        flap * 0.07 * (p.dir || 1), 1 - flap * 0.025);
      if (p.moving && Math.random() < 0.5) {
        sc.parts.push({ x: p.x - p.hx * 1.2 + (Math.random() - .5) * .6, y: p.y - p.hy * 1.2 + (Math.random() - .5) * .6, z: 1.1 + Math.random() * .5, vx: -p.hx * 2.2, vy: -p.hy * 2.2, life: .5, r: .16, c: 'rgba(226,236,244,.5)' });
      }
      return;
    }
    if (M === 'boat') {
      /* 배: 뱃머리가 물을 가르며 흰 물보라가 인다, 돛과 선체가 함께 일렁인다 */
      var bim = img('img/art/mount-boat.png');
      shadow(g, pos.x, pos.y + 2, 33 * f, 0.26);
      var swell = Math.sin(sc.t * 1.25) * pxOf(sc, 0.045);
      fig(g, bim, pos.x, pos.y - 2 + swell, pxOf(sc, 1.9) * f, p.dir, 1, Math.sin(sc.t * 0.85) * 0.018 * (p.dir || 1), 1 + Math.sin(sc.t * 1.1) * 0.008);
      fig(g, img(leaderSrc(sc)), pos.x - (p.dir || 1) * pxOf(sc, 0.14) * f, pos.y - pxOf(sc, 0.55) + swell, pxOf(sc, 1.5) * f, p.dir, 1, 0);
      if (p.moving) {
        for (var bi = 0; bi < 2; bi++) {
          sc.parts.push({ x: p.x + p.hx * 0.6 + (Math.random() - .5) * .5, y: p.y + p.hy * 0.6 + (Math.random() - .5) * .5, z: .1, vx: p.hx * 1.2 + (Math.random() - .5) * .5, vy: p.hy * 1.2, life: .7, r: .12 + Math.random() * .12, c: 'rgba(228,242,248,.62)' });
        }
      }
      return;
    }
    if (M === 'cart') {
      /* 수레: 앞 말이 걷고 바퀴가 구르며 수레가 조금씩 흔들린다 */
      var cim = img('img/art/mount-cart.png');
      var cb = p.moving ? Math.abs(Math.sin(ph)) * pxOf(sc, 0.09) * f : 0;
      shadow(g, pos.x, pos.y, 30 * f, 0.45);
      fig(g, cim, pos.x, pos.y - cb, pxOf(sc, 2.5) * f, p.dir, 1,
        p.moving ? Math.sin(ph) * 0.014 * (p.dir || 1) : 0, 1 + cb / (pxOf(sc, 8) || 1));
      if (p.moving && p.contact) puff(sc, p.x - p.hx * 0.4, p.y - p.hy * 0.4, 2, 0.5, true);
      return;
    }
    /* 걸어서 */
    var src = leaderSrc(sc);
    var him0 = img(src);
    if (!him0 || !him0.__ok) return;
    var halo = g.createRadialGradient(pos.x, pos.y - hsp(sc) * 0.5, 2, pos.x, pos.y - hsp(sc) * 0.5, hsp(sc) * 0.95);
    halo.addColorStop(0, 'rgba(255,214,150,.16)');
    halo.addColorStop(1, 'rgba(255,214,150,0)');
    g.fillStyle = halo;
    g.beginPath(); g.arc(pos.x, pos.y - hsp(sc) * 0.5, hsp(sc) * 0.95, 0, 6.2832); g.fill();
    var im = him0;
    var hpx = pxOf(sc, 1.82) * f * (sc.heroScale || 1);
    shadow(g, pos.x, pos.y, 13 * f, p.moving ? 0.46 : 0.42);
    try { drawRim(g, im, src, pos.x, pos.y, hpx * (im.naturalWidth / im.naturalHeight), hpx, p.dir, .55); } catch (e) { }
    fig30(g, im, src, pos.x, pos.y, hpx, p.dir, 1, { ph: ph, moving: p.moving, running: running, lean: p.__lean || 0, actP: p.__actP });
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
    if (!im || !im.__ok) return;
    var hpx = pxOf(sc, (m.h || 1.7)) * f;
    shadow(g, pos.x, pos.y, hpx * 0.2, 0.4);
    try { drawRim(g, im, m.src, pos.x, pos.y, hpx * (im.naturalWidth / im.naturalHeight), hpx, m.dir || 1, .48); } catch (e) { }
    fig30(g, im, m.src, pos.x, pos.y, hpx, m.dir || 1, 1, { ph: m.phase || 0, moving: m.moving, running: m.running, lean: m.__lean || 0 });
  }
  /* ── 앞을 가리는 나무·건물은 옅게 (v28) ──────────────────
     나무나 건물이 캐릭터보다 앞쪽 깊이에 서서 머리·몸을 가리면, 그 그림만
     부드럽게 옅게(약 0.38) 그리고 캐릭터는 또렷하게 남긴다. 캐릭터가 그
     자리에서 벗어나면 제 빛으로 서서히 돌아온다. */
  var FADE_A = 0.38;
  function fadeChars(sc) {
    if (sc.__fcT === sc.t && sc.__fc) return sc.__fc;
    var out = [];
    function add(x, y, h) { if (x != null && y != null && isFinite(x) && isFinite(y)) out.push({ x: x, y: y, h: h || 1.8 }); }
    var p = sc.party;
    if (p) add(p.x, p.y, sc.mount === 'horse' ? 2.3 : sc.mount === 'fly' ? 2.6 : 1.82);
    var mm = sc.members || [];
    for (var i = 0; i < mm.length; i++) add(mm[i].x, mm[i].y, mm[i].h || 1.7);
    var aa = sc.actors || [];
    for (var j = 0; j < aa.length; j++) {
      var a = aa[j];
      if (a.kind !== 'npc' || a.hidden) continue;
      add(a.x, a.y, a.h || 1.75);
    }
    var ii = sc.items || [];
    for (var k = 0; k < ii.length; k++) {
      var it = ii[k];
      if (it.kind !== 'npc' || it.gone) continue;
      if (it.follow && it.follow.hidden) continue;
      add(it.x, it.y, it.h || 1.7);
    }
    sc.__fc = out; sc.__fcT = sc.t;
    return out;
  }
  function fadeStep(o, target) {
    var cur = o.__fadeA;
    if (cur == null) cur = target;
    else {
      var d = target - cur;
      if (Math.abs(d) < 0.012) cur = target;
      else cur += d * 0.34;
    }
    o.__fadeA = cur;
    return cur;
  }
  function occludes(sc, o, box) {
    var chars = fadeChars(sc);
    var oy = (o.__wy != null ? o.__wy : o.y);
    var odep = o.x + oy;
    for (var i = 0; i < chars.length; i++) {
      var c = chars[i];
      /* 캐릭터가 사물보다 앞(카메라 쪽, x+y가 작음)이면 가려지지 않는다 */
      if (c.x + c.y < odep - 0.06) continue;
      if (Math.abs(c.x - o.x) > 7 || Math.abs(c.y - oy) > 7) continue;
      var cp = toScreen(sc, c.x, c.y);
      var ch = pxOf(sc, c.h) * depthF(sc, cp.y);
      if (ch < 6) continue;
      var cw = Math.max(5, ch * 0.46);
      var cy0 = cp.y - ch * 0.92, cy1 = cp.y - ch * 0.08;
      var ix = Math.min(box.x + box.w, cp.x + cw * 0.5) - Math.max(box.x, cp.x - cw * 0.5);
      var iy = Math.min(box.y + box.h, cy1) - Math.max(box.y, cy0);
      if (ix > cw * 0.42 && iy > ch * 0.30) return true;
    }
    return false;
  }
  function fadeForTree(sc, o, pos, im, hpx) {
    if (!im || !im.naturalHeight) return 1;
    var w0 = hpx * (im.naturalWidth / im.naturalHeight);
    var box = { x: pos.x - w0 * 0.5, y: pos.y - hpx, w: w0, h: hpx };
    return occludes(sc, o, box) ? fadeStep(o, FADE_A) : fadeStep(o, 1);
  }
  function drawActor(sc, g, a) {
    var pos = toScreen(sc, a.x, a.__wy != null ? a.__wy : a.y);
    if (a.build && window.ISOBUILD) {
      try {
        var bbox = a.__isoRect;
        var bal = 1;
        if (bbox && bbox.w > 0) bal = occludes(sc, a, bbox) ? fadeStep(a, FADE_A) : fadeStep(a, 1);
        ISOBUILD.fade(bal);
        ISOBUILD.paint(g, sc, a, pos);
      } catch (e) { console && console.error && console.error(e); }
      try { ISOBUILD.fade(1); } catch (e) { }
      return;
    }
    if (a.paint) { try { a.paint(g, sc, a, pos); } catch (e) { console && console.error && console.error(e); } return; }
    var f = depthF(sc, pos.y);
    var im = img(a.src);
    if (!im || !im.__ok) return;
    var hpx = pxOf(sc, (a.h || 1.8)) * f;
    var walker = a.kind === 'npc' || a.kind === 'mob' || a.kind === 'beast' || a.speed;
    var fadeA = a.kind === 'tree' ? fadeForTree(sc, a, pos, im, hpx) : 1;
    var baseA = (a.a == null ? 1 : a.a) * fadeA;
    if (a.kind !== 'bush' && a.kind !== 'rock') shadow(g, pos.x, pos.y, hpx * (a.kind === 'tree' ? 0.34 : 0.2), (a.kind === 'tree' ? 0.42 : 0.36) * fadeA);
    /* v30: 나무가 맞으면 몸을 흔든다 */
    var shk = 0;
    if (a.shakeT > 0) { shk = Math.sin(sc.t * 34 + a.x) * 0.045 * Math.min(1, a.shakeT * 2.4); }
    if (a.rot) { figureRot(g, im, pos.x, pos.y, hpx, a.dir || 1, baseA, a.rot + shk); return; }
    if (shk) { figureRot(g, im, pos.x, pos.y, hpx, a.dir || 1, baseA, shk); return; }
    fig30(g, im, a.src, pos.x, pos.y, hpx, a.dir || 1, baseA, { ph: a.phase || 0, moving: a.moving, running: a.running || (a.moving && (a.speed || 0) > 1.3), lean: a.__lean || 0, actP: a.__actP });
  }
  function drawItem(sc, g, it) {
    var pos = toScreen(sc, it.x, it.__wy != null ? it.__wy : it.y);
    if (it.build && window.ISOBUILD) {
      try {
        var bbox2 = it.__isoRect;
        var bal2 = 1;
        if (bbox2 && bbox2.w > 0) bal2 = occludes(sc, it, bbox2) ? fadeStep(it, FADE_A) : fadeStep(it, 1);
        ISOBUILD.fade(bal2);
        ISOBUILD.paint(g, sc, it, pos);
      } catch (e) { }
      try { ISOBUILD.fade(1); } catch (e) { }
      return;
    }
    if (it.paint) { try { it.paint(g, sc, it, pos); } catch (e) { } return; }
    var f = depthF(sc, pos.y);
    var im = img(it.src);
    if (!im || !im.__ok) return;
    var hpx = pxOf(sc, (it.h || 1.5)) * f;
    var fadeI = it.kind === 'tree' ? fadeForTree(sc, it, pos, im, hpx) : 1;
    var baseI = (it.alpha == null ? 1 : it.alpha) * fadeI;
    shadow(g, pos.x, pos.y, hpx * (it.shadow == null ? 0.22 : it.shadow), (it.alpha ? 0.3 : 0.4) * fadeI);
    if (it.rot) { figureRot(g, im, pos.x, pos.y, hpx, it.dir || 1, baseI, it.rot); return; }
    fig30(g, im, it.src, pos.x, pos.y, hpx, it.dir || 1, baseI, { ph: it.phase || 0, moving: it.moving, running: it.running || (it.moving && (it.speed || 0) > 1.3), lean: it.__lean || 0, actP: it.__actP });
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
    /* 붓그림 바위: 칸 하나를 덮는 덩어리로 세운다 */
    if (rk.spr && window.ISOBUILD && window.ISOBUILD.spr) {
      var cx0 = toScreen(sc, rk.x + cell * .5, rk.y + cell * .5);
      var S0 = scaleOf(sc);
      var hs = hash(rk.key || (rk.i + '|' + rk.j));
      var bw = cell * (1.42 + (hs % 40) / 100);
      var wpx = bw * AX * S0;
      var flip = ((hs >> 5) % 2) === 1;
      var ok = window.ISOBUILD.spr(g, rk.spr, cx0.x + (((hs >> 9) % 20) / 20 - .5) * S0 * .25, cx0.y + S0 * .3, wpx, flip, 1);
      if (ok) {
        /* 광맥 빛 */
        if (rk.vein && !/stone|coal/i.test(rk.oreName || '')) {
          var gp = g.createRadialGradient(cx0.x, cx0.y - S0 * .55, 0, cx0.x, cx0.y - S0 * .55, S0 * 1.25);
          gp.addColorStop(0, fade(rk.vein, .32));
          gp.addColorStop(1, 'rgba(0,0,0,0)');
          g.fillStyle = gp;
          g.beginPath(); g.arc(cx0.x, cx0.y - S0 * .55, S0 * 1.25, 0, 6.2832); g.fill();
        }
        /* 금 간 자국 */
        if (rk.hp != null && rk.hp0 && rk.hp < rk.hp0) {
          var t = 1 - rk.hp / rk.hp0;
          g.strokeStyle = 'rgba(8,6,4,' + (0.5 + t * 0.4) + ')';
          g.lineWidth = Math.max(1, S0 * .05 * (1 + t));
          for (var ci2 = 0; ci2 < 2 + Math.floor(t * 3); ci2++) {
            var ang2 = ci2 * 1.7 + rk.seed;
            g.beginPath();
            g.moveTo(cx0.x + Math.cos(ang2) * S0 * .12, cx0.y - S0 * .45 + Math.sin(ang2) * S0 * .12);
            g.lineTo(cx0.x + Math.cos(ang2) * S0 * (.3 + t * .3), cx0.y - S0 * .45 + Math.sin(ang2) * S0 * (.3 + t * .3));
            g.stroke();
          }
        }
        return;
      }
    }
    return;   /* 그림이 없으면 아무것도 그리지 않는다 (도형 대신) */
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
  /* 가까이 있는 것만, 겹치지 않게 한두 개씩만 띄운다
     v60: 시장 좌판처럼 붐비는 곳에서 이름표가 사람·좌판 위에 겹쳐 쌓이던 것을
     고친다 — ① 사람 높이(동료가 있으면 그 몸 높이)에 맞춰 띄우고
     ② 머리 위가 막히면 머리 옆·발밑으로 비켜 세우며 ③ 다른 사람 몸과
     좌판 자리는 덮지 않고, 이름표끼리는 넉넉한 틈(7px)을 둔다. */
  function drawLabels(sc, g) {
    g.textAlign = 'center'; g.textBaseline = 'middle';
    var shown = [];
    var p = sc.party;
    for (var i = 0; i < sc.items.length; i++) {
      var it = sc.items[i];
      if (it.gone || !it.label) continue;
      var d = Math.hypot(it.x - p.x, it.y - p.y);
      var farD = it.far ? 19 : 5.6;
      if (d > farD) continue;
      /* 그림이 아직 안 온 인물은 이름표도 띄우지 않는다 */
      if (it.follow && it.follow.src) {
        var fim = img(it.follow.src);
        if (!fim || !fim.__ok) continue;
      }
      var pos = toScreen(sc, it.x, it.y);
      var f = depthF(sc, pos.y);
      /* v60: 아이처럼 작은 사람은 그 몸 높이에 맞춰 이름표를 머리 바로 위에 둔다 */
      var ih = (it.follow && it.follow.h) || it.h || 1.5;
      var hpx = pxOf(sc, ih) * f;
      if (it.far && (pos.x < 10 || pos.x > sc.w - 10 || pos.y < 20 || pos.y > sc.h + 6)) continue;
      shown.push({ pos: pos, hpx: hpx, it: it, d: d, ih: ih });
    }
    shown.sort(function (a, b) {
      var fa = a.it.far ? 0 : 1, fb = b.it.far ? 0 : 1;
      if (fa !== fb) return fa - fb;
      /* 가까운 이름표보다 좌판·시설 이름표가 제 자리를 먼저 잡는다 */
      var ka = (a.it.kind === 'npc') ? 1 : 0, kb = (b.it.kind === 'npc') ? 1 : 0;
      if (ka !== kb) return ka - kb;
      return a.d - b.d;
    });
    /* 사람 몸·좌판 자리 — 이름표가 덮지 않게 */
    var bodies = [];
    shown.forEach(function (o) {
      if (o.it.kind === 'npc') {
        var w = Math.max(13, o.hpx * 0.56);
        bodies.push({ x: o.pos.x - w / 2, y: o.pos.y - o.hpx, w: w, h: o.hpx, o: o });
      } else if (o.it.kind === 'fac') {
        /* 시설은 보이는 것(좌판·문) 둘레를 넉넉히 감싼다 */
        bodies.push({ x: o.pos.x - o.hpx * 1.05, y: o.pos.y - o.hpx * 1.35, w: o.hpx * 2.1, h: o.hpx * 1.35 + 4, o: o });
      }
    });
    function hit(r, b0, mg) {
      return r.x < b0.x + b0.w + mg && r.x + r.w + mg > b0.x && r.y < b0.y + b0.h + mg && r.y + r.h + mg > b0.y;
    }
    /* v60: 우리 일행 자리도 피한다 — 남의 이름표가 내 머리 위에 얹히지 않게 */
    try {
      if (p) {
        var ppos = toScreen(sc, p.x, p.y), pf = depthF(sc, ppos.y);
        var ph = pxOf(sc, 1.82) * pf * (sc.heroScale || 1);
        var pw = Math.max(22, ph * 0.5);
        bodies.push({ x: ppos.x - pw / 2, y: ppos.y - ph, w: pw, h: ph, o: null });
        (sc.members || []).forEach(function (m) {
          var mp = toScreen(sc, m.x, m.y), mf = depthF(sc, mp.y);
          var mh = pxOf(sc, m.h || 1.7) * mf;
          var mw = Math.max(20, mh * 0.5);
          bodies.push({ x: mp.x - mw / 2, y: mp.y - mh, w: mw, h: mh, o: null });
        });
      }
    } catch (eB) { }
    var boxes = [], drawn = 0;
    var cap = (sc.exits && sc.exits.length) ? 7 : 4;
    for (var k = 0; k < shown.length && drawn < cap; k++) {
      var sh = shown[k];
      var alpha = clamp(1.5 - sh.d / (sh.it.far ? 19 : 5.6), 0.62, 1);
      var fs = sc.w < 520 ? 11 : 12;
      g.font = '600 ' + fs + 'px "Noto Sans KR","Malgun Gothic",system-ui,sans-serif';
      var tw = g.measureText(sh.it.label).width;
      var pad = 6;
      var bw = tw + pad * 2, bh = fs + 9;
      var bx0 = sh.pos.x - bw / 2, by0 = sh.pos.y - sh.hpx - bh - 8;
      if (sh.it.far && by0 < sc.h * 0.42 && bx0 + bw > sc.w * 0.55) {
        by0 = Math.min(Math.max(4, sc.h - bh - 6), sh.pos.y + 10);
      }
      var half = Math.max(9, sh.hpx * 0.28);
      var cand = [[0, 0]];
      if (!sh.it.far) {
        cand.push([-(bw / 2 + half + 8), bh * 0.5 + 6]);     /* 머리 옆 왼쪽 */
        cand.push([(bw / 2 + half + 8), bh * 0.5 + 6]);      /* 머리 옆 오른쪽 */
        cand.push([0, sh.hpx + bh + 20]);                     /* 발밑 */
      }
      var best = null;
      for (var c = 0; c < cand.length; c++) {
        var bx = bx0 + cand[c][0], by = by0 + cand[c][1];
        if (bx < 3) bx = 3; if (bx + bw > sc.w - 3) bx = sc.w - 3 - bw;
        if (by < 4) by = 4; if (by + bh > sc.h - 4) by = sc.h - 4 - bh;
        var r = { x: bx, y: by, w: bw, h: bh };
        var bad = 0;
        for (var bI = 0; bI < boxes.length; bI++) if (hit(r, boxes[bI], 7)) { bad += 1000; break; }
        if (!bad) for (var oI = 0; oI < bodies.length; oI++) {
          var bd = bodies[oI]; if (bd.o === sh) continue;
          if (hit(r, bd, 1)) { bad += 100; break; }
        }
        if (!bad) { best = r; break; }
        if (!best || bad < best.bad) best = { x: bx, y: by, w: bw, h: bh, bad: bad };
      }
      if (!best || best.bad) continue;
      boxes.push(best);
      drawn++;
      g.globalAlpha = alpha;
      g.fillStyle = 'rgba(12,10,7,.60)';
      roundRect(g, best.x, best.y, best.w, best.h, 5); g.fill();
      g.strokeStyle = 'rgba(201,162,39,.34)'; g.lineWidth = 1;
      roundRect(g, best.x, best.y, best.w, best.h, 5); g.stroke();
      g.fillStyle = sh.it.tone || '#f0e2c4';
      g.fillText(sh.it.label, best.x + best.w / 2, best.y + best.h / 2 + 0.5);
      g.globalAlpha = 1;
    }
  }
  /* 천 조각을 거울처럼 뒤집어 가며 이어 붙인다: 이음매가 없고, 같은 무늬가
     바둑판처럼 되풀이되지 않는다 (v53: 뒤집기를 실제로 걸어 두었다) */
  /* v54: 천 한 조각의 가장자리를 기기 픽셀 두어 개만큼 넓혀 이웃 조각과 겹쳐 그린다.
     겹치지 않으면 조각마다 가장자리가 반투명하게 깎여(안티에일리어싱) 그 위에
     바탕색이 비쳐 마름모 이음매가 가는 선으로 드러난다. 겹친 자리는 이웃 조각의
     속이 덮으므로 선이 남지 않는다. */
  function tileBleed(g, T) {
    if (window.ISO_BLEED === 0) return 0;                    /* 견줌·검사용 */
    var mt = g.getTransform ? g.getTransform() : null;
    var u = mt ? Math.sqrt(mt.a * mt.a + mt.b * mt.b) : 0;   /* 1미터가 기기 픽셀 몇 개인가 */
    if (!(u > 0.001)) u = 38 / (T || 8.6);
    return Math.min(T * 0.02, 2.4 / u);
  }
  /* v54: 천의 가장자리를 감아 붙인 판 — 겹쳐 그릴 때 이웃 조각의 진짜 결이
     그대로 이어지도록(늘여 그리지 않고) 미리 둘레를 한 바퀴 감아 둔다. */
  var BLED = {}, BLED_N = 0;
  function bledGround(im) {
    var c = BLED[im.src];
    if (c && c.im === im) return c;
    var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
    var b = 12;
    var cv = document.createElement('canvas');
    cv.width = w + b * 2; cv.height = h + b * 2;
    var gg = cv.getContext('2d');
    /* 가운데 */
    gg.drawImage(im, b, b, w, h);
    /* 둘레: 반대편 가장자리를 감아 온다 */
    gg.drawImage(im, w - b, 0, b, h, 0, b, b, h);
    gg.drawImage(im, 0, 0, b, h, w + b, b, b, h);
    gg.drawImage(im, 0, h - b, w, b, b, 0, w, b);
    gg.drawImage(im, 0, 0, w, b, b, h + b, w, b);
    gg.drawImage(im, w - b, h - b, b, b, 0, 0, b, b);
    gg.drawImage(im, 0, h - b, b, b, w + b, 0, b, b);
    gg.drawImage(im, w - b, 0, b, b, 0, h + b, b, b);
    gg.drawImage(im, 0, 0, b, b, w + b, h + b, b, b);
    if (BLED_N > 3) { BLED = {}; BLED_N = 0; }
    c = BLED[im.src] = { cv: cv, im: im, b: b, n: ++BLED_N };
    return c;
  }
  function tileDraw(g, im, x, y, T, i, j) {
    var fx = 1, fy = 1;                          /* 뒤집기는 이음매를 도드라지게 해 걷어 냈다 */
    var e = tileBleed(g, T);
    g.save();
    g.translate(x + T / 2, y + T / 2);
    g.scale(fx, fy);
    if (e > 0 && im.naturalWidth) {
      /* 안쪽은 1:1 그대로, 둘레만 이웃 결로 채워 겹친다 */
      var k = e / T;
      var sw = im.naturalWidth * (1 + 2 * k), sh = im.naturalHeight * (1 + 2 * k);
      var bl = bledGround(im);
      g.drawImage(bl.cv, bl.b - im.naturalWidth * k, bl.b - im.naturalHeight * k, sw, sh,
        -T / 2 - e, -T / 2 - e, T + e * 2, T + e * 2);
    } else {
      g.drawImage(im, -T / 2, -T / 2, T, T);
    }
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
  /* 낮은 맑고 환하게, 저녁은 따뜻하게, 밤·광산만 어둡게. */
  /* (v53: 예전 drawLight 사본은 걷어 냈다 — lightOverlay 를 쓰는 위쪽 하나만 남긴다) */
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
  /* 위가 북쪽인 작은 지도. 길·성문·검문소·물·채집물·짐승·경비병·
     전투 중인 자리·내 일행과 바라보는 방향을 또렷이 나눠 그린다. */
  var MINI_TINT = {
    grass: '#6b7444', dirt: '#8d785a', forest: '#3f5030', snow: '#9aa4ac', swamp: '#4e5a3a',
    ash: '#6a5a48', lake: '#3c585a', stone: '#6a6052', rock: '#4a4640', cave: '#5a5044'
  };
  function miniGlyph(m, t, x, y, r, col, big) {
    m.save(); m.translate(x, y);
    m.lineWidth = big ? 2.2 : 1.3;
    m.strokeStyle = 'rgba(12,10,7,.85)';
    if (t === 'gate') {
      m.fillStyle = col || '#f0d08a';
      m.beginPath();
      m.moveTo(-r, r); m.lineTo(-r, -r * .35); m.lineTo(-r * .42, -r); m.lineTo(r * .42, -r);
      m.lineTo(r, -r * .35); m.lineTo(r, r); m.lineTo(r * .34, r); m.lineTo(r * .34, r * .1);
      m.lineTo(-r * .34, r * .1); m.lineTo(-r * .34, r); m.closePath();
      m.fill(); m.stroke();
    } else if (t === 'check') {
      m.fillStyle = '#c8443a'; m.fillRect(-r, -r * .25, r * 2, r * .5);
      m.fillStyle = '#f2e6cc';
      m.fillRect(-r * .62, -r * .25, r * .34, r * .5);
      m.fillRect(r * .06, -r * .25, r * .34, r * .5);
      m.strokeRect(-r, -r * .25, r * 2, r * .5);
    } else if (t === 'battle') {
      m.fillStyle = col || '#ff9a3c';
      m.beginPath();
      for (var i = 0; i < 8; i++) {
        var a = i * 0.7854, rr = i % 2 ? r * .46 : r * 1.05;
        m.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      m.closePath(); m.fill(); m.stroke();
      m.strokeStyle = 'rgba(255,240,200,.9)'; m.lineWidth = big ? 1.8 : 1;
      m.beginPath(); m.moveTo(-r * .36, r * .36); m.lineTo(r * .36, -r * .36);
      m.moveTo(r * .3, r * .4); m.lineTo(-r * .3, -r * .4); m.stroke();
    } else if (t === 'board') {
      m.fillStyle = col || '#c9a86a';
      m.fillRect(-r, -r * .9, r * 2, r * 1.5);
      m.strokeRect(-r, -r * .9, r * 2, r * 1.5);
      m.fillStyle = 'rgba(60,42,26,.9)';
      m.fillRect(-r * .62, -r * .5, r * .9, big ? 2 : 1);
      m.fillRect(-r * .62, -r * .05, r * 1.2, big ? 2 : 1);
      m.fillStyle = '#7a5a38'; m.fillRect(-r * .7, r * .6, r * .3, r * .5); m.fillRect(r * .4, r * .6, r * .3, r * .5);
    } else if (t === 'coach') {
      m.fillStyle = col || '#e8c46a';
      m.beginPath(); m.arc(0, 0, r * .82, 0, 6.2832); m.fill(); m.stroke();
      m.strokeStyle = 'rgba(60,42,20,.9)';
      m.beginPath();
      for (var s = 0; s < 4; s++) {
        var a2 = s * 0.7854 + 0.4;
        m.moveTo(-Math.cos(a2) * r * .7, -Math.sin(a2) * r * .7);
        m.lineTo(Math.cos(a2) * r * .7, Math.sin(a2) * r * .7);
      }
      m.stroke();
    } else if (t === 'quest') {
      m.fillStyle = col || '#f2d27a';
      m.beginPath(); m.arc(0, -r * .2, r * .95, 0, 6.2832); m.fill(); m.stroke();
      m.fillStyle = '#3a2a14';
      m.fillRect(-r * .14, -r * .8, r * .28, r * .75);
      m.beginPath(); m.arc(0, r * .55, r * .16, 0, 6.2832); m.fill();
    } else if (t === 'npc') {
      m.fillStyle = col || '#8fb6e8';
      m.beginPath(); m.arc(0, 0, r * .8, 0, 6.2832); m.fill(); m.stroke();
    } else if (t === 'house') {
      m.fillStyle = col || '#6a4a34';
      m.fillRect(-r, -r * .4, r * 2, r * 1.4);
      m.beginPath(); m.moveTo(-r * 1.1, -r * .4); m.lineTo(0, -r * 1.2); m.lineTo(r * 1.1, -r * .4); m.closePath();
      m.fillStyle = col || '#8a5a3a'; m.fill(); m.stroke();
    } else {
      m.fillStyle = col || '#e8d9b0';
      m.beginPath(); m.arc(0, 0, r * .7, 0, 6.2832); m.fill();
    }
    m.restore();
  }
  /* 곁지도: 들판 화면과 같은 방향(비스듬히 내려다보는 각)으로 그린다.
     화면에서 11시로 걸어가면 지도에서도 11시로 움직이고 화살표도 같은
     쪽을 가리킨다. 위가 '앞으로 걷는 쪽(북)'이다. */
  /* v49: 곁지도의 바탕(땅·물·길·건물·표식)은 판이 바뀔 때만 한 번 그리고,
     매 프레임은 그 위에 움직이는 것(짐승·사람·내 화살)만 얹는다.
     part: 'static' 바탕만 · 'dyn' 움직이는 것만 · 없으면 전부 */
  function miniMapDraw(sc, m, W, H, big, part) {
    var canS = part !== 'dyn', canD = part !== 'static';
    var pad = big ? 26 : 6;
    var span = Math.max(2, (sc.W || 1) + (sc.H || 1));
    var k = Math.min((W - pad * 2) / (span * AX), (H - pad * 2) / (span * AY));
    /* 세계 (x,y) → 지도 화면: 가로 (x-y), 세로 -(x+y). 들판 화면과 같은 각. */
    var tx = W / 2 - AX * k * ((sc.W || 0) - (sc.H || 0)) / 2;
    var ty = H / 2 + AY * k * span / 2;
    function PX(x, y) { return tx + (x - y) * AX * k; }
    function PY(x, y) { return ty - (x + y) * AY * k; }
    function pathOf(pts) {
      m.beginPath();
      for (var i = 0; i < pts.length; i++) { if (i) m.lineTo(pts[i][0], pts[i][1]); else m.moveTo(pts[i][0], pts[i][1]); }
      m.closePath();
    }
    function rectPts(x, y, w, h) {
      return [[PX(x, y), PY(x, y)], [PX(x + w, y), PY(x + w, y)], [PX(x + w, y + h), PY(x + w, y + h)], [PX(x, y + h), PY(x, y + h)]];
    }
    function fillRect(x, y, w, h, col) { pathOf(rectPts(x, y, w, h)); m.fillStyle = col; m.fill(); }
    function disc(x, y, r, col, ring) {
      var pts = [];
      for (var i = 0; i < 16; i++) {
        var a = i / 16 * 6.2832, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
        pts.push([PX(px, py), PY(px, py)]);
      }
      pathOf(pts); m.fillStyle = col; m.fill();
      if (ring) { m.strokeStyle = ring; m.lineWidth = big ? 1.6 : 1; m.stroke(); }
    }
    if (canS) m.clearRect(0, 0, W, H);
    m.save();
    /* 바탕 판 */
    if (canS) {
    m.fillStyle = 'rgba(18,14,10,.90)';
    roundRect(m, 1.5, 1.5, W - 3, H - 3, big ? 12 : 9); m.fill();
    m.strokeStyle = 'rgba(201,162,39,.62)'; m.lineWidth = big ? 2.4 : 1.6;
    roundRect(m, 1.5, 1.5, W - 3, H - 3, big ? 12 : 9); m.stroke();
    }

    m.save();
    m.beginPath(); roundRect(m, 2.5, 2.5, W - 5, H - 5, big ? 12 : 9); m.clip();

    if (canS) {
    /* 들판 바닥: 비스듬한 마름모 */
    var gcol = MINI_TINT[sc.texName] || '#6b7444';
    pathOf(rectPts(0, 0, sc.W, sc.H));
    m.fillStyle = gcol; m.fill();
    if (sc.g1 && sc.g1.__ok) {
      m.save(); pathOf(rectPts(0, 0, sc.W, sc.H)); m.clip();
      m.globalAlpha = .55;
      var sec = Math.max(1, Math.round(sc.W / 9));
      for (var gy = 0; gy < sc.H; gy += sec) {
        for (var gx = 0; gx < sc.W; gx += sec) {
          var q = rectPts(gx, gy, sec, sec);
          m.save(); pathOf(q); m.clip();
          m.drawImage(sc.g1, (gx * 37) % 200, (gy * 53) % 200, 90, 90, Math.min(q[0][0], q[3][0]), Math.min(q[0][1], q[1][1]), Math.abs(q[1][0] - q[0][0]) + Math.abs(q[3][0] - q[0][0]), Math.abs(q[3][1] - q[0][1]) + Math.abs(q[1][1] - q[0][1]));
          m.restore();
        }
      }
      m.globalAlpha = 1; m.restore();
    }
    /* 물 */
    if (sc.water) for (var wi = 0; wi < sc.water.length; wi++) {
      var wa = sc.water[wi];
      disc(wa.x, wa.y, wa.r || 6, 'rgba(58,116,140,.9)', 'rgba(150,210,224,.5)');
    }
    /* 돌길·마당 */
    if (sc.pave) for (var pi = 0; pi < sc.pave.length; pi++) {
      var pv = sc.pave[pi];
      /* v42: 부락의 뼈·검은 돌 마당은 작은 지도에서도 어둡게 */
      fillRect(pv.x, pv.y, pv.w, pv.h,
        pv.kind === 'dirt' ? (sc.darkGround ? 'rgba(74,60,44,.85)' : 'rgba(150,124,92,.8)') :
        pv.kind === 'plank' ? 'rgba(140,104,68,.8)' :
        pv.kind === 'bone' ? (sc.darkGround ? 'rgba(56,48,38,.92)' : 'rgba(120,106,86,.86)') :
        pv.kind === 'obsidian' ? 'rgba(52,50,58,.92)' :
        pv.kind === 'stone' ? 'rgba(110,106,98,.86)' :
        (sc.darkGround ? 'rgba(50,44,38,.9)' : 'rgba(142,136,124,.86)'));
    }
    /* 광산: 캐지 않은 바위 칸 */
    if (sc.mine && sc.rocks) {
      var cell0 = sc.mine.cell || 2;
      for (var rk0 = 0; rk0 < sc.rocks.length; rk0++) {
        var r0 = sc.rocks[rk0];
        if (r0.open) continue;
        fillRect(r0.x, r0.y, cell0, cell0, r0.spr === 'rock_ore' ? 'rgba(146,106,66,.75)' : r0.spr === 'rock_crystal' ? 'rgba(104,98,132,.75)' : 'rgba(88,86,80,.85)');
      }
    }
    /* 길 */
    if (sc.road && sc.road.length > 1) {
      m.lineCap = 'round'; m.lineJoin = 'round';
      m.beginPath();
      for (var ri = 0; ri < sc.road.length; ri++) {
        var rp = sc.road[ri], rpx = PX(rp.x, rp.y), rpy = PY(rp.x, rp.y);
        if (ri) m.lineTo(rpx, rpy); else m.moveTo(rpx, rpy);
      }
      m.strokeStyle = 'rgba(226,200,146,.92)'; m.lineWidth = Math.max(2, k * 2.4); m.stroke();
      m.strokeStyle = 'rgba(120,96,58,.5)'; m.lineWidth = Math.max(1, k * 1.2); m.stroke();
    }
    /* 건물 자리 */
    for (var ai = 0; ai < sc.actors.length; ai++) {
      var ac = sc.actors[ai];
      if (!ac.build || ac.hideMini) continue;
      var bw = ac.build.w || 4, bd = ac.build.d || 3;
      if (ac.build.type === 'gate') { bw = 8.4; bd = 2.2; }
      if (ac.build.type === 'wall') { bw = (ac.build.axis === 'y') ? .9 : (ac.build.len || 4); bd = (ac.build.axis === 'y') ? (ac.build.len || 4) : .9; }
      fillRect(ac.x, ac.y, bw, bd, ac.build.type === 'gate' ? 'rgba(150,140,120,.95)' : 'rgba(96,66,44,.9)');
    }
    /* 표식 */
    var marks = sc.marks || [];
    for (var mi = 0; mi < marks.length; mi++) {
      var mk = marks[mi];
      if (mk.hide) continue;
      var mxp = PX(mk.x, mk.y), myp = PY(mk.x, mk.y);
      m.save(); m.translate(mxp, myp);
      var mr = big ? 9 : 4.6;
      if (mk.t === 'gate') {
        m.fillStyle = mk.col || '#f0d08a';
        m.strokeStyle = 'rgba(12,10,7,.85)'; m.lineWidth = big ? 2 : 1;
        m.beginPath(); m.moveTo(-mr, mr); m.lineTo(-mr, -mr * .2); m.lineTo(0, -mr); m.lineTo(mr, -mr * .2); m.lineTo(mr, mr); m.closePath(); m.fill(); m.stroke();
      } else if (mk.t === 'check') {
        m.fillStyle = '#c8443a'; m.fillRect(-mr, -mr * .4, mr * 2, mr * .8);
        m.fillStyle = '#f2e6cc'; m.fillRect(-mr * .5, -mr * .4, mr * .34, mr * .8); m.fillRect(mr * .16, -mr * .4, mr * .34, mr * .8);
      } else if (mk.t === 'battle') {
        m.fillStyle = mk.col || '#ff9a3c';
        m.beginPath(); m.arc(0, 0, mr, 0, 6.2832); m.fill();
        m.strokeStyle = 'rgba(255,240,200,.9)'; m.lineWidth = big ? 1.8 : 1.1;
        m.beginPath(); m.moveTo(-mr * .5, mr * .5); m.lineTo(mr * .5, -mr * .5); m.moveTo(-mr * .5, -mr * .5); m.lineTo(mr * .5, mr * .5); m.stroke();
      } else if (mk.t === 'quest') {
        m.fillStyle = mk.col || '#f2d27a';
        m.beginPath(); m.arc(0, 0, mr, 0, 6.2832); m.fill();
        m.fillStyle = '#3a2a14'; m.fillRect(-mr * .12, -mr * .6, mr * .24, mr * .7);
      } else {
        m.fillStyle = mk.col || '#c9a86a';
        m.beginPath(); m.arc(0, 0, mr * .9, 0, 6.2832); m.fill();
      }
      m.restore();
      if (big && mk.label) {
        m.font = '600 15px "Noto Sans KR","Malgun Gothic",system-ui,sans-serif';
        m.textAlign = 'center'; m.textBaseline = 'top';
        var tw = m.measureText(mk.label).width;
        m.fillStyle = 'rgba(12,10,7,.72)';
        roundRect(m, mxp - tw / 2 - 4, myp + 10, tw + 8, 19, 4); m.fill();
        m.fillStyle = '#f2e4c4';
        m.fillText(mk.label, mxp, myp + 12);
      }
    }
    }
    if (!canD) { m.restore(); m.restore(); return; }
    /* 거둘 것·짐승·사람 */
    for (var ii = 0; ii < sc.items.length; ii++) {
      var it = sc.items[ii];
      if (it.gone || it.mini === false || it.kind === 'gate' || it.kind === 'check' || it.kind === 'build') continue;
      if (it.paint && !it.miniCol) continue;
      var ix = it.x, iy = it.y;
      if (it.mob) {
        disc(ix, iy, big ? .9 : .55, it.miniCol || 'rgba(232,216,178,.9)', 'rgba(255,150,120,.6)');
      } else {
        disc(ix, iy, big ? .7 : .42, it.miniCol || 'rgba(232,216,178,.85)');
      }
    }
    /* 이어지는 들판으로 나가는 길: 가장자리에 바깥을 가리키는 화살 */
    if (sc.exits) for (var exi = 0; exi < sc.exits.length; exi++) {
      var exg = sc.exits[exi];
      var exp = PX(exg.x, exg.y), eyp = PY(exg.x, exg.y);
      var eax = AX * (exg.vx - exg.vy), eay = -AY * (exg.vx + exg.vy);
      var ean = Math.atan2(eay, eax);
      var er = big ? 9 : 5.2;
      m.save(); m.translate(exp, eyp); m.rotate(ean);
      m.beginPath(); m.moveTo(er, 0); m.lineTo(-er * .55, er * .62); m.lineTo(-er * .55, -er * .62); m.closePath();
      m.fillStyle = exg.sea ? 'rgba(126,186,206,.95)' : 'rgba(255,214,142,.96)';
      m.strokeStyle = 'rgba(38,26,10,.88)'; m.lineWidth = big ? 1.8 : 1.1;
      m.fill(); m.stroke(); m.restore();
      if (big && exg.name) {
        m.font = '600 13px "Noto Sans KR","Malgun Gothic",system-ui,sans-serif';
        m.textAlign = 'center'; m.textBaseline = 'middle';
        m.fillStyle = 'rgba(255,232,190,.92)';
        m.fillText(exg.word + ' · ' + exg.name, exp + (exg.vx - exg.vy) * 14, eyp + (exg.vy + exg.vx) * 10 - 8);
      }
    }

    /* 일행: 걷는 방향을 그대로 가리키는 화살 */
    var p = sc.party;
    var hx = p.hx, hy = p.hy;
    if (hx == null || (hx === 0 && hy === 0)) { hx = p.dir < 0 ? -1 : 1; hy = -0.0001; }
    var sxv = AX * (hx - hy), syv = -AY * (hx + hy);
    var ang = Math.atan2(syv, sxv);
    var pxp = PX(p.x, p.y), pyp = PY(p.x, p.y);
    m.save();
    m.translate(pxp, pyp);
    m.rotate(ang);
    var pr = big ? 11 : 6.4;
    m.beginPath(); m.moveTo(pr, 0); m.lineTo(-pr * .66, pr * .74); m.lineTo(-pr * .22, 0); m.lineTo(-pr * .66, -pr * .74); m.closePath();
    m.fillStyle = '#ffe6ad';
    m.strokeStyle = 'rgba(40,26,8,.9)'; m.lineWidth = big ? 2 : 1.2;
    m.fill(); m.stroke();
    m.restore();
    m.strokeStyle = 'rgba(255,230,173,' + (0.3 + 0.22 * Math.sin(sc.t * 2)) + ')';
    m.lineWidth = big ? 2 : 1.2;
    m.beginPath(); m.arc(pxp, pyp, (big ? 16 : 8.5) + Math.sin(sc.t * 2) * 1.4, 0, 6.2832); m.stroke();
    m.restore();

    if (!canS) { m.restore(); return; }
    /* 북: 화면에서 앞으로 걷는 쪽 */
    var topx = PX(sc.W, sc.H), topy = PY(sc.W, sc.H);
    m.save();
    m.textAlign = 'center'; m.textBaseline = 'middle';
    m.font = '700 ' + (big ? 15 : 9.5) + 'px "Noto Sans KR","Malgun Gothic",system-ui,sans-serif';
    m.fillStyle = 'rgba(240,220,176,.95)';
    m.fillText('북', W / 2, Math.max(big ? 16 : 10, topy - (big ? 16 : 11)));
    m.restore();
    m.restore();
  }

  /* 바탕의 서명 — 이것이 달라지면 곁지도 바탕을 다시 굽는다.
     v50: 표식의 자리·종류뿐 아니라 빛깔(col)과 감춤(hide)까지 넣는다 —
     같은 자리에서 표식의 색만 바뀌어도(전투 표식이 끝나 회색이 되는 등)
     바탕을 곧바로 다시 구워 새 색이 그 자리에서 보인다. */
  function miniSig(sc, W, H) {
    /* v51: 표식이 스물넷을 넘어도 모든 표식의 자리·종류·빛깔·감춤을 본다.
       긴 문자열을 잇지 않고 해시로 접어, 표식이 늘어도 한 프레임 값이 그대로다. */
    var mk = 2166136261, M = sc.marks || [], i, j;
    for (i = 0; i < M.length; i++) {
      var k = M[i];
      var s = (k.t || '') + (Math.round(k.x * 10) / 10) + ',' + (Math.round(k.y * 10) / 10) +
        '@' + (k.col || '') + (k.hide ? 'h' : '');
      for (j = 0; j < s.length; j++) { mk ^= s.charCodeAt(j); mk = (mk * 16777619) >>> 0; }
      mk ^= 124; mk = (mk * 16777619) >>> 0;          /* 표식 사이 경계 */
    }
    mk = mk + '/' + M.length;
    var bl = 0;
    for (i = 0; i < (sc.actors || []).length; i++) if (sc.actors[i].build) bl++;
    return [sc.seed, sc.W, sc.H, sc.mode, sc.texName, (sc.g1 && sc.g1.src) || '',
      (sc.water || []).length, (sc.pave || []).length, (sc.road || []).length,
      bl, (sc.exits || []).length, sc.darkGround ? 1 : 0, sc.backdrop || '',
      (sc.mine && sc.rocks) ? sc.rocks.length : 0, mk, W, H].join('|');
  }
  function miniStatic(sc, W, H) {
    var sig = miniSig(sc, W, H);
    var c = sc.__mstat;
    if (c && c.sig === sig) return c;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    try { g.setTransform(1, 0, 0, 1, 0, 0); miniMapDraw(sc, g, W, H, false, 'static'); } catch (e) { }
    c = sc.__mstat = { cv: cv, sig: sig };
    sc.__mstatBakes = (sc.__mstatBakes || 0) + 1;
    return c;
  }
  function drawMini(sc) {
    var m = sc.mctx, W = sc.mini.width, H = sc.mini.height;
    m.setTransform(1, 0, 0, 1, 0, 0);
    var t0 = nowMs();
    var st = miniStatic(sc, W, H);
    m.clearRect(0, 0, W, H);
    if (st) { try { m.drawImage(st.cv, 0, 0); } catch (e) { } }
    miniMapDraw(sc, m, W, H, false, 'dyn');
    sc.__miniMs = (sc.__miniMs || 0) * .85 + (nowMs() - t0) * .15;
  }
  /* 누르면 크게 편다 */
  function openMini() {
    var sc = S; if (!sc || !window.modal) return;
    var html = '<div class="isominimodal"><div class="sechead"><span>이 근처 지도</span></div>' +
      '<canvas id="isoBigMap" width="660" height="660" style="width:100%;max-width:min(86vw,560px);height:auto;display:block;margin:0 auto;border-radius:8px"></canvas>' +
      '<div class="isomlegend">' +
      '<span><i class="g1"></i>내 일행</span><span><i class="g2"></i>길</span><span><i class="g3"></i>성문·입구</span>' +
      '<span><i class="g4"></i>검문소</span><span><i class="g5"></i>전투 중</span><span><i class="g6"></i>짐승</span>' +
      '<span><i class="g7"></i>거둘 것</span><span><i class="g8"></i>사람</span><span><i class="g9"></i>물</span></div>' +
      '<button class="btn ghost wide mt10" onclick="closeModal()">닫는다</button></div>';
    modal(html);
    var c = document.getElementById('isoBigMap');
    if (!c) return;
    var ctx = c.getContext('2d');
    miniMapDraw(sc, ctx, c.width, c.height, true);
  }

  /* ── 손짓 ───────────────────────────────────── */
  function bind(sc) {
    var stage = sc.stage;
    if (sc.mini) sc.mini.addEventListener('pointerdown', function (e) {
      if (!S || S !== sc) return;
      e.preventDefault(); e.stopPropagation();
      openMini();
    });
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
      sc.stuckT = 0;
      if (sc.onGround) sc.onGround(sc.tx, sc.ty);
    });
  }

  function walkToItem(sc, it) {
    var p = sc.party;
    var stand = (it.stand || 1.5);
    var dx = p.x - it.x, dy = p.y - it.y;
    var d = Math.hypot(dx, dy) || 1;
    var cands = [{ x: it.x + dx / d * stand, y: it.y + dy / d * stand }];
    /* 나무에 둘러싸인 자리도 설 곳을 찾아간다 */
    for (var a = 0; a < 8; a++) {
      var ang = a / 8 * 6.2832;
      cands.push({ x: it.x + Math.cos(ang) * stand, y: it.y + Math.sin(ang) * stand });
    }
    var best = null, bd = 1e9;
    for (var i = 0; i < cands.length; i++) {
      var c = cands[i];
      var cx = clamp(c.x, 0.8, sc.W - 0.8), cy = clamp(c.y, 0.8, sc.H - 0.8);
      if (solidAt(sc, cx, cy)) continue;
      if (sc.mine && !walkableCell(sc, cx, cy)) continue;
      var dd = Math.hypot(cx - p.x, cy - p.y);
      if (dd < bd) { bd = dd; best = { x: cx, y: cy }; }
    }
    if (!best) {
      var tx0 = it.x + dx / d * stand, ty0 = it.y + dy / d * stand;
      if (sc.mine && !walkableCell(sc, tx0, ty0)) { tx0 = it.x; ty0 = it.y + stand; }
      best = { x: tx0, y: ty0 };
    }
    sc.pending = it;
    sc.pendX = it.x; sc.pendY = it.y; sc.pendMoving = 0; sc.stuckT = 0;
    sc.tx = clamp(best.x, 0.8, sc.W - 0.8); sc.ty = clamp(best.y, 0.8, sc.H - 0.8);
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
    /* v55: 나무·사람·몬스터 그림 구운 판의 상태 (검사·성능 확인용) */
    sprBakeStats: function () {
      var n = 0, k; for (k in SPB) n++;
      return { n: n, px: SPB_PX, hit: SPB_HIT, miss: SPB_MISS, mb: Math.round(SPB_PX * 4 / 1048576 * 10) / 10 };
    },
    toScreen: function (x, y) { return S ? toScreen(S, x, y) : null; },
    scale: function () { return S ? scaleOf(S) : 24; },
    AX: AX, AY: AY,
    dpr: function () { return S ? (S.dpr || 1) : 1; },
    cap: function () { return S ? (S.capDpr || 2) : 2; },
    tile: function () { return TILE; },          /* v53: 바닥 천 한 장이 덮는 미터 */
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
    setNight: function (n) { if (S) { S.night = !!n; S.light = n ? 'night' : 'day'; } },
    setDusk: function (d) { if (S) { S.dusk = !!d; if (!S.night) S.light = d ? 'dusk' : 'day'; } },
    setLight: function (l) { if (S) { S.light = l; S.night = l === 'night'; S.dusk = l === 'dusk'; } },
    setPave: function (list) { if (S) S.pave = list || []; },
    setMarks: function (list) { if (S) S.marks = list || []; },
    addMark: function (m) { if (S && m) S.marks.push(m); },
    openMini: function () { openMini(); },
    groundAt: function (terr) { if (S) { S.g1 = groundTex(terr); S.texName = TEXALIAS[terr] || terr; S.pat = null; S.__gcv = null; S.__gch = null; S.base = DAYBASE[S.texName] || '#6a5c46'; } },
    /* v49: 곁지도 바탕 캐시의 상태 (검사·성능 확인용) */
    miniStats: function () {
      if (!S) return null;
      return { ms: Math.round((S.__miniMs || 0) * 100) / 100, bakes: S.__mstatBakes || 0, baked: !!S.__mstat };
    },
    /* v49: 바닥 구역 캐시의 상태 (검사·성능 확인용) */
    groundStats: function () {
      if (!S) return null;
      var st = S.__gch;
      if (!st) return { tiles: 0, px: 0, painted: 0, ms: 0, w: S.W, h: S.H, dpr: S.dpr || 1 };
      var n = 0, k;
      for (k in st.map) n++;
      return {
        tiles: n, px: st.px, painted: st.painted, live: st.live || 0,
        ms: Math.round((st.ms || 0) * 100) / 100, last: st.last || 0,
        tw: st.tw, w: S.W, h: S.H, dpr: S.dpr || 1,
        kb: Math.round(st.px * 4 / 1024)
      };
    },
    setCart: function (c) { if (S) S.cart = c; },
    setWalk: function (on, pace) { if (S) { S.walk = !!on; if (pace) S.walkPace = pace; } },
    setScroll: function (v) { if (S) S.scroll = v; },
    shake: function (v) { if (S) S.shake = v || 1; },
    burst: function (x, y, col, n, sz) {
      if (!S) return;
      var k = sz == null ? 1 : sz;
      for (var i = 0; i < (n || 10); i++) {
        var a = Math.random() * 6.2832, r = 0.6 + Math.random() * 1.6;
        S.parts.push({ x: x, y: y, z: Math.random() * 1.2, vx: Math.cos(a) * r, vy: Math.sin(a) * r * 0.6, r: (1 + Math.random() * 2.4) * k, life: 0.5 + Math.random() * 0.6, c: col || '#e8c98c' });
      }
    },
    /* v30: 튀는 불티·돌 부스러기 (빛나는 알갱이) */
    spark: function (x, y, z, col, n, pow) {
      if (!S) return;
      var k = pow == null ? 1 : pow;
      for (var i = 0; i < (n || 10); i++) {
        var a = Math.random() * 6.2832, r = (0.5 + Math.random() * 2.2) * k;
        S.parts.push({
          x: x + (Math.random() - .5) * .18, y: y + (Math.random() - .5) * .14, z: z == null ? .55 : z,
          vx: Math.cos(a) * r * 0.75, vy: Math.sin(a) * r * 0.45, vz: (1.1 + Math.random() * 3.2) * k,
          r: (0.02 + Math.random() * 0.05) * (0.7 + k * 0.5), life: 0.45 + Math.random() * 0.85,
          c: col || '#ffd27a', glow: 1, gz: 9.5
        });
      }
    },
    /* v30: 땅을 타고 퍼지는 충격 고리 */
    ring: function (x, y, o) {
      if (!S) return; o = o || {};
      S.rings.push({
        x: x, y: y, r: o.r0 == null ? 0.25 : o.r0, r1: o.r1 == null ? 2.1 : o.r1,
        life: o.life == null ? 0.5 : o.life, life0: o.life == null ? 0.5 : o.life,
        c: o.c || '#ffd9a0', a: o.a == null ? 0.8 : o.a, w: o.w || 2.4, fill: o.fill ? 1 : 0, fast: o.fast || 8
      });
    },
    /* v30: 한 점에서 번쩍이는 빛(모루·검·돌) */
    flash: function (x, y, z, r, col, life) {
      if (!S) return;
      S.flashes.push({ x: x, y: y, z: z == null ? 0.7 : z, r: r == null ? 0.8 : r, c: col || '#ffe6b0', life: life == null ? 0.32 : life, life0: life == null ? 0.32 : life });
    },
    /* v30: 칼·도끼가 그리는 호 */
    swipe: function (x, y, o) {
      if (!S) return; o = o || {};
      S.swipes.push({ x: x, y: y, z: o.z == null ? 0.95 : o.z, r: o.r == null ? 0.55 : o.r, a0: o.a0 == null ? -2.1 : o.a0, a1: o.a1 == null ? 0.7 : o.a1, c: o.c || '#fff0c8', life: o.life == null ? 0.22 : o.life, life0: o.life == null ? 0.22 : o.life, ccw: !!o.ccw });
    },
    /* v30: 나무 흔들기 */
    shakeTree: function (x, y, r) {
      if (!S) return;
      var best = null, bd = r || 4.5;
      for (var i = 0; i < S.actors.length; i++) {
        var a = S.actors[i];
        if (!a || a.kind !== 'tree') continue;
        var d = Math.hypot(a.x - x, a.y - y);
        if (d < bd) { bd = d; best = a; }
      }
      if (best) best.shakeT = 0.75;
      return !!best;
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
    walkToItem: function (it) { if (S && it) { S.pending = it; walkToItem(S, it); } },
    ready: function () { return S ? !S.gateAt : true; },
    /* ?v=62 검사용: 지금 화면의 판(sc)과 바닥 구역 캐시 */
    sc: function () { return S; },
    resetGround: function () { if (S) { S.__gch = null; S.__roadBox = null; S.__roadShape = null; } },
    cellOf: function (x, y) { return S ? cellOf(S, x, y) : null; },
    walkable: function (x, y) { return S ? walkableCell(S, x, y) : false; }
  };
  window.ISO = API;

  /* frame 밖에서 쓰는 작은 그림 함수 */
  function fig(g, im, sx, sy, hpx, flip, alpha, lean) { figure(g, im, sx, sy, hpx, flip, alpha, lean); }
})();
