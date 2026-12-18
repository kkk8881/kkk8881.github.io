/* ── 도시를 직접 걸어다니기 ───────────────────────────────────
   그림 지도 위를 실제로 걷는다. 길·광장·빈 땅은 걸을 수 있고
   집 벽·물·울타리·절벽은 막혀 돌아간다. 짚은 자리까지 저절로
   걷고, 한 칸씩 직접 움직일 수도 있다. 걷는 만큼 시간이 흐르고
   밤이 오면 가게가 닫히고 사람들이 집으로 들어간다. */
(function () {
  'use strict';
  var MW = 360, MH = 340, CS = 4;
  var GW = Math.ceil(MW / CS), GH = Math.ceil(MH / CS);
  var SPD = 58;                       // 지도 좌표 1초에 걷는 거리
  var MIN_PER_PX = 1 / 13;            // 13픽셀 걸으면 1분

  /* 막히는 건물 */
  var SOLID = {
    house: 1, inn: 1, temple: 1, smithy: 1, guild: 1, keep: 1, palace: 1,
    warehouse: 1, barracks: 1, library: 1, prison: 1, school: 1, auction: 1,
    tower: 1, shrine: 1, lighthouse: 1, ruin: 1, columns: 1, mine: 1,
    smelter: 1, forge: 1, quarry: 1, stall: 1, tent: 1, shack: 1, market: 1,
    gate: 0, dock: 0, bridge: 0, plaza: 0, field: 0, boat: 0, brazier: 0, monster: 0
  };
  var SOLID_D = { tree: 1, pine: 1, rock: 1, fence: 1, crates: 1, grave: 1, well: 1 };

  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function es(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function K() { return window.TMK; }
  function r1(n) { return Math.round(n * 10) / 10; }

  /* ── 걸을 수 있는 곳 계산 ─────────────────── */
  function gridOf(m) {
    if (m._twg) return m._twg;
    var blk = new Uint8Array(GW * GH), i = 0;
    // 물
    if (m.water) {
      try {
        var cv = document.createElement('canvas'); cv.width = GW; cv.height = GH;
        var cx = cv.getContext('2d');
        cx.setTransform(1 / CS, 0, 0, 1 / CS, 0, 0);
        cx.fillStyle = '#000';
        cx.fill(new Path2D(m.water));
        var d = cx.getImageData(0, 0, GW, GH).data;
        for (i = 0; i < GW * GH; i++) if (d[i * 4 + 3] > 24) blk[i] = 1;
      } catch (e) { }
    }
    // 건물
    m.b.forEach(function (b) {
      if (!SOLID[b.k]) return;
      var x0 = Math.floor(b.x / CS), x1 = Math.ceil((b.x + b.w) / CS);
      var y0 = Math.floor(b.y / CS), y1 = Math.ceil((b.y + b.h) / CS);
      for (var y = y0; y < y1; y++) for (var x = x0; x < x1; x++) {
        if (x >= 0 && x < GW && y >= 0 && y < GH) blk[y * GW + x] = 1;
      }
    });
    // 성벽
    (m.wall || []).forEach(function (w) {
      var x0 = Math.floor(w[0] / CS), x1 = Math.ceil((w[0] + w[2]) / CS);
      var y0 = Math.floor(w[1] / CS), y1 = Math.ceil((w[1] + w[3]) / CS);
      for (var y = y0; y < y1; y++) for (var x = x0; x < x1; x++) {
        if (x >= 0 && x < GW && y >= 0 && y < GH) blk[y * GW + x] = 1;
      }
    });
    // 나무·바위·울타리
    m.d.forEach(function (d) {
      if (!SOLID_D[d.k]) return;
      var x0 = Math.floor(d.x / CS), x1 = Math.ceil((d.x + (d.w || 8)) / CS);
      var y0 = Math.floor(d.y / CS), y1 = Math.ceil((d.y + (d.h || 8)) / CS);
      for (var y = y0; y < y1; y++) for (var x = x0; x < x1; x++) {
        if (x >= 0 && x < GW && y >= 0 && y < GH) blk[y * GW + x] = 1;
      }
    });
    // 가장자리 한 줄
    for (i = 0; i < GW; i++) { blk[i] = 1; blk[(GH - 1) * GW + i] = 1; }
    for (i = 0; i < GH; i++) { blk[i * GW] = 1; blk[i * GW + GW - 1] = 1; }
    m._twg = { blk: blk };
    return m._twg;
  }
  function free(g, cx, cy) {
    if (cx < 0 || cy < 0 || cx >= GW || cy >= GH) return false;
    return !g.blk[cy * GW + cx];
  }
  function findFree(g, cx, cy, r) {
    cx = cl(Math.round(cx), 0, GW - 1); cy = cl(Math.round(cy), 0, GH - 1);
    if (free(g, cx, cy)) return [cx, cy];
    for (var d = 1; d <= (r || 7); d++) {
      for (var y = cy - d; y <= cy + d; y++) for (var x = cx - d; x <= cx + d; x++) {
        if (Math.abs(x - cx) !== d && Math.abs(y - cy) !== d) continue;
        if (free(g, x, y)) return [x, y];
      }
    }
    return [cx, cy];
  }

  /* ── 길찾기 (네 방향) ─────────────────────── */
  function path(g, from, to) {
    var sx = from[0], sy = from[1], tx = to[0], ty = to[1];
    if (!free(g, tx, ty)) return null;
    var n = GW * GH, open = [sy * GW + sx], came = new Int32Array(n).fill(-1);
    var sc = new Float32Array(n).fill(1e9), closed = new Uint8Array(n);
    sc[sy * GW + sx] = 0;
    var lim = 0;
    while (open.length && lim++ < 9000) {
      var bi = 0, bf = 1e9;
      for (var i = 0; i < open.length; i++) {
        var c = open[i], f = sc[c] + Math.abs(c % GW - tx) + Math.abs(Math.floor(c / GW) - ty);
        if (f < bf) { bf = f; bi = i; }
      }
      var cur = open.splice(bi, 1)[0];
      if (cur === ty * GW + tx) {
        var out = [], p = cur;
        while (p >= 0) { out.push([p % GW, Math.floor(p / GW)]); p = came[p]; }
        return out.reverse();
      }
      closed[cur] = 1;
      var cx = cur % GW, cy = Math.floor(cur / GW);
      var nb = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (var k = 0; k < 4; k++) {
        var nx = cx + nb[k][0], ny = cy + nb[k][1];
        if (!free(g, nx, ny)) continue;
        var ni = ny * GW + nx;
        if (closed[ni]) continue;
        var ns = sc[cur] + 1;
        if (ns < sc[ni]) {
          sc[ni] = ns; came[ni] = cur;
          if (open.indexOf(ni) < 0) open.push(ni);
        }
      }
    }
    return null;
  }

  /* ── 걸어다니는 내 모습 ───────────────────── */
  function look() {
    var l = window.tmLook ? window.tmLook() : { cloak: '#b98a5a', head: '#e8c9a0', weapon: '#cfd6dc' };
    return l;
  }
  function walkFigure(x, y) {
    var L = look();
    function sh(c, k) { return K() ? K().shade(c, k) : c; }
    var body = L.cloak, dark = sh(body, .72), skin = L.head || '#e8c9a0', hair = '#3a2a20';
    var w = L.weapon || '#cfd6dc';
    var s = '<g id="tmMeG" class="twsprite" data-dir="' + (G.tw && G.tw.dir || 's') + '" transform="translate(' + r1(x) + ',' + r1(y) + ')">';
    s += '<ellipse class="twsh" cx="0" cy="1.6" rx="7.6" ry="2.8" fill="rgba(0,0,0,.46)"/>';
    /* v68: 주인공 표시 — 머리 위 금빛 표와 발밑 고리. 사람 무리 속에서도
       내가 어디에 있는지 한눈에 보이게 한다. */
    s += '<g class="tmme-mark">' +
      '<circle class="tmme-ring" cx="0" cy="1.2" r="9.4" fill="none" stroke="#ffd98a" stroke-width="1" opacity=".55"/>' +
      '<path class="tmme-arrow" d="M0,-28.4 L-3.4,-22.6 L3.4,-22.6 Z" fill="#ffd98a" stroke="rgba(70,44,12,.55)" stroke-width=".6"/>' +
      '<circle cx="0" cy="-24.6" r="1" fill="#fff6d8"/>' +
      '</g>';
    // 남쪽(아래를 봄)
    s += '<g class="twdir twd-s">';
    s += '<rect class="twleg twla" x="-3.6" y="-7.6" width="2.9" height="8" rx="1.2" fill="#3c3026"/>';
    s += '<rect class="twleg twlb" x="0.7" y="-7.6" width="2.9" height="8" rx="1.2" fill="#33281f"/>';
    s += '<rect class="twarm twa-a" x="-4.6" y="-15.4" width="3" height="8.4" rx="1.4" fill="' + dark + '"/>';
    s += '<rect class="twarm twa-b" x="1.6" y="-15.4" width="3" height="8.4" rx="1.4" fill="' + dark + '"/>';
    s += '<rect x="-4.4" y="-16.4" width="8.8" height="10.6" rx="2.8" fill="' + body + '"/>';
    s += '<rect x="-4.8" y="-14.6" width="9.6" height="2.2" rx="1" fill="' + dark + '"/>';
    s += '<circle cx="0" cy="-18.6" r="3.5" fill="' + skin + '"/>';
    s += '<path d="M-3.6,-19.6 q3.6,-3.6 7.2,0 q-1,-3.6 -3.6,-3.6 q-2.6,0 -3.6,3.6 z" fill="' + hair + '"/>';
    s += '<circle cx="-1.3" cy="-18.4" r=".6" fill="#2a201a"/><circle cx="1.3" cy="-18.4" r=".6" fill="#2a201a"/>';
    s += '<line x1="4.2" y1="-9" x2="6.4" y2="-19" stroke="' + w + '" stroke-width="1.5" stroke-linecap="round"/>';
    s += '</g>';
    // 북쪽(등)
    s += '<g class="twdir twd-n">';
    s += '<rect class="twleg twla" x="-3.6" y="-7.6" width="2.9" height="8" rx="1.2" fill="#3c3026"/>';
    s += '<rect class="twleg twlb" x="0.7" y="-7.6" width="2.9" height="8" rx="1.2" fill="#33281f"/>';
    s += '<rect class="twarm twa-b" x="-4.6" y="-15.4" width="3" height="8.4" rx="1.4" fill="' + dark + '"/>';
    s += '<rect class="twarm twa-a" x="1.6" y="-15.4" width="3" height="8.4" rx="1.4" fill="' + dark + '"/>';
    s += '<rect x="-4.4" y="-16.4" width="8.8" height="10.6" rx="2.8" fill="' + dark + '"/>';
    s += '<circle cx="0" cy="-18.6" r="3.5" fill="' + hair + '"/>';
    s += '<line x1="4.6" y1="-9" x2="5.4" y2="-19" stroke="' + w + '" stroke-width="1.5" stroke-linecap="round"/>';
    s += '</g>';
    // 동쪽
    s += '<g class="twdir twd-e">';
    s += '<rect class="twleg twla" x="-2.4" y="-7.6" width="2.9" height="8" rx="1.2" fill="#3c3026"/>';
    s += '<rect class="twleg twlb" x="0.4" y="-7.6" width="2.9" height="8" rx="1.2" fill="#33281f"/>';
    s += '<rect class="twarm twa-a" x="-3.9" y="-15.2" width="2.7" height="8" rx="1.3" fill="' + dark + '"/>';
    s += '<rect x="-3.6" y="-16.4" width="7.4" height="10.6" rx="2.6" fill="' + body + '"/>';
    s += '<circle cx="1.2" cy="-18.6" r="3.4" fill="' + skin + '"/>';
    s += '<path d="M-2.2,-19.6 q3,-3.4 6,0 q-1,-3.4 -3,-3.4 q-2,0 -3,3.4 z" fill="' + hair + '"/>';
    s += '<circle cx="2.4" cy="-18.6" r=".6" fill="#2a201a"/>';
    s += '<line x1="4" y1="-8" x2="7" y2="-18.6" stroke="' + w + '" stroke-width="1.5" stroke-linecap="round"/>';
    s += '</g>';
    // 서쪽
    s += '<g class="twdir twd-w">';
    s += '<rect class="twleg twla" x="-2.4" y="-7.6" width="2.9" height="8" rx="1.2" fill="#3c3026"/>';
    s += '<rect class="twleg twlb" x="0.4" y="-7.6" width="2.9" height="8" rx="1.2" fill="#33281f"/>';
    s += '<rect class="twarm twa-b" x="1.0" y="-15.2" width="2.7" height="8" rx="1.3" fill="' + dark + '"/>';
    s += '<rect x="-3.8" y="-16.4" width="7.4" height="10.6" rx="2.6" fill="' + body + '"/>';
    s += '<circle cx="-1.2" cy="-18.6" r="3.4" fill="' + skin + '"/>';
    s += '<path d="M-3.8,-19.6 q3,-3.4 6,0 q-1,-3.4 -3,-3.4 q-2,0 -3,3.4 z" fill="' + hair + '"/>';
    s += '<circle cx="-2.4" cy="-18.6" r=".6" fill="#2a201a"/>';
    s += '<line x1="-4" y1="-8" x2="-7" y2="-18.6" stroke="' + w + '" stroke-width="1.5" stroke-linecap="round"/>';
    s += '</g>';
    s += '</g>';
    return s;
  }
  window.tmWalkFigure = walkFigure;
  /* v68: 옛 그림 지도(townmap)가 이 걷는 모습을 그대로 쓴다.
     뒤에 오는 mapfolk 의 붓그림 걷기와 구분해 검사할 수 있도록 이름을 남긴다. */
  window.tmWalkFigureSVG = walkFigure;

  /* ── 상태 ─────────────────────────────────── */
  function st() {
    if (!G.tw) G.tw = { place: '', x: 0, y: 0, dir: 's', min: 0, dist: 0, steps: 0 };
    return G.tw;
  }
  function mePos() {
    var m = window.tmLayoutOf ? window.tmLayoutOf(G.place) : null; if (!m) return null;
    var T = st();
    if (T.place !== G.place || !T.x) {
      var p = window.tmMePos ? window.tmMePos(m) : { x: MW / 2, y: MH - 16 };
      var g = gridOf(m), f = findFree(g, p.x / CS, p.y / CS, 10);
      T.place = G.place; T.x = (f[0] + .5) * CS; T.y = (f[1] + .5) * CS + 2; T.dir = 'n';
    }
    return T;
  }
  function doorOf(b) { return { x: b.x + b.w / 2, y: b.y + b.h + 3 }; }

  function doorEvent(b) {
    // 문 앞에서 무엇을 할 수 있는지
    if (b.fac) return { t: 'enter', label: '들어가기' };
    if (b.go) return { t: 'go', label: '길 떠나기' };
    if (b.act === 'tmShack' || b.act === 'tmRuin' || b.act === 'tmFire') return { t: 'act', label: '살펴보기' };
    if (b.act === 'palace' || b.act === 'keep') return { t: 'act', label: '들어가기' };
    if (b.act === 'gather') return { t: 'act', label: '캐기' };
    if (b.act === 'fish' || b.act === 'goSea') return { t: 'act', label: '물가로' };
    if (b.act === 'fightHere') return { t: 'act', label: '맞서기' };
    if (b.act === 'towerEnter') return { t: 'act', label: '탑에 든다' };
    if (b.k === 'house' || b.k === 'shack' || b.k === 'tent') return { t: 'knock', label: '문을 두드린다' };
    return null;
  }

  /* ── 걷기 ─────────────────────────────────── */
  var P = null;   // { pts:[[x,y],..], i, pending, acc }
  function stopWalk() { P = null; if (UI.twWalk) UI.twWalk = 0; }
  function startWalk(pts, pending) {
    if (!pts || pts.length < 2) { return false; }
    P = { pts: pts, i: 1, pending: pending || null, acc: 0 };
    UI.twWalk = 1;
    return true;
  }
  function mapPt(evt) {
    var svg = document.querySelector('#tmMap svg'); if (!svg) return null;
    try {
      var pt = svg.createSVGPoint(); pt.x = evt.clientX; pt.y = evt.clientY;
      var p = pt.matrixTransform(svg.getScreenCTM().inverse());
      return { x: p.x, y: p.y };
    } catch (e) { return null; }
  }

  function walkTo(x, y, pending) {
    var m = window.tmLayoutOf ? window.tmLayoutOf(G.place) : null; if (!m) return false;
    var g = gridOf(m), T = mePos();
    var from = findFree(g, T.x / CS, T.y / CS, 4);
    var to = findFree(g, x / CS, y / CS, 9);
    if (from[0] === to[0] && from[1] === to[1]) {
      // 이미 그 자리
      if (pending) return arrive(pending);
      return false;
    }
    var pts = path(g, from, to);
    if (!pts) { toast('그리로는 길이 없다'); return false; }
    return startWalk(pts, pending);
  }

  function arrive(pending) {
    P = null; UI.twWalk = 0;
    if (!pending) return true;
    if (pending.k === 'tap') { if (ACT.twTapRaw) ACT.twTapRaw(pending.key); return true; }
    if (pending.k === 'person') { if (ACT.twPersonRaw) ACT.twPersonRaw(pending.id); return true; }
    if (pending.k === 'door') {
      var b = findB(pending.key); if (!b) return true;
      var ev = doorEvent(b);
      if (!ev) return true;
      if (ev.t === 'enter') { ACT.enterInside(pending.key); return true; }
      if (ACT.twTapRaw) ACT.twTapRaw(pending.key);
      return true;
    }
    return true;
  }
  function findB(key) {
    var m = window.tmLayoutOf ? window.tmLayoutOf(G.place) : null; if (!m) return null;
    for (var i = 0; i < m.b.length; i++) if (m.b[i].key === key) return m.b[i];
    return null;
  }
  window.twFindB = findB;

  /* ── 시간 ─────────────────────────────────── */
  function passDistance(px) {
    var T = st();
    T.dist += px; T.min += px * MIN_PER_PX;
    while (T.min >= 60) {
      T.min -= 60;
      var before = G.hour;
      advance(1);
      if (isNight() && before < 20 && G.hour >= 20) toast('해가 졌다 · 가게가 문을 닫는다');
      if (G.hour !== before) { if (UI.view === 'region') render(); }
    }
  }

  /* ── 한 번에 한 칸 ─────────────────────────── */
  ACT.twStep = function (dx, dy) {
    var m = window.tmLayoutOf ? window.tmLayoutOf(G.place) : null; if (!m) return;
    var g = gridOf(m), T = mePos();
    var cx = Math.round(T.x / CS), cy = Math.round(T.y / CS);
    if (dx) T.dir = dx > 0 ? 'e' : 'w'; if (dy) T.dir = dy > 0 ? 's' : 'n';
    var nx = cx + dx, ny = cy + dy;
    if (!free(g, nx, ny)) {
      // 한 칸 비켜서 돌아갈 수 있으면 그리로
      var alt = dy ? [[dx || 1, dy], [dx || -1, dy]] : [[dx, dy > 0 ? 1 : -1], [dx, dy > 0 ? -1 : 1]];
      var moved = false;
      for (var i = 0; i < alt.length; i++) {
        if (free(g, cx + alt[i][0], cy + alt[i][1])) { nx = cx + alt[i][0]; ny = cy + alt[i][1]; moved = true; break; }
      }
      if (!moved) { toast('막혀 있다 · 돌아가야 한다'); return; }
    }
    stopWalk();
    T.x = (nx + .5) * CS; T.y = (ny + .5) * CS + 2;
    G.stats.steps = (G.stats.steps || 0) + 1;
    passDistance(CS);
    twSync();
  };
  ACT.twDir = function (d) { var T = mePos(); if (T) { T.dir = d; twSync(); } };

  /* ── 짚기 ─────────────────────────────────── */
  ACT.twTapFloor = function (evt) {
    var p = mapPt(evt); if (!p) return;
    walkTo(p.x, p.y, null);
  };
  ACT.twTapBuilding = function (key) {
    var b = findB(key); if (!b) return;
    var d = doorOf(b);
    walkTo(d.x, d.y, { k: 'door', key: key });
  };
  ACT.twTapPerson = function (id) {
    var m = window.tmLayoutOf ? window.tmLayoutOf(G.place) : null; if (!m) return;
    var ppl = window.twPeople ? window.twPeople() : [];
    var p = null;
    for (var i = 0; i < ppl.length; i++) if (ppl[i].id === id) p = ppl[i];
    if (!p) { if (ACT.twPersonRaw) ACT.twPersonRaw(id); return; }
    walkTo(p.x, p.y + 6, { k: 'person', id: id });
  };

  /* ── 화면에 붙이기 ─────────────────────────── */
  function twSync() {
    var T = st(), g = document.getElementById('tmMeG');
    if (!g) return;
    g.setAttribute('transform', 'translate(' + r1(T.x) + ',' + r1(T.y) + ')');
    g.setAttribute('data-dir', T.dir || 's');
    var walking = P || UI.twWalk;
    if (walking) { if (!g.classList.contains('walking')) g.classList.add('walking'); }
    else if (g.classList.contains('walking')) g.classList.remove('walking');
    /* v68: 걸음 주기를 실제 걷는 속도(초당 좌표)에 맞춘다 — 빠르면 발이 잦아진다 */
    try {
      var spd = (window.RUN && RUN.on) ? SPD * 1.7 : SPD;
      var dur = Math.max(.24, Math.min(.5, (CS * 2.35) / spd));
      g.style.setProperty('--twstep', dur.toFixed(2) + 's');
    } catch (e) { }
  }
  window.twSync = twSync;

  /* ── 가까운 것 ─────────────────────────────── */
  var lastBar = '';
  function nearOf() {
    var m = window.tmLayoutOf ? window.tmLayoutOf(G.place) : null; if (!m) return {};
    var T = mePos(), out = { b: null, p: null, bd: 1e9, pd: 1e9 };
    m.b.forEach(function (b) {
      if (!doorEvent(b)) return;
      var d = doorOf(b), dd = Math.abs(d.x - T.x) + Math.abs(d.y - T.y);
      if (dd < out.bd && dd < 34) { out.bd = dd; out.b = b; }
    });
    (window.twPeople ? window.twPeople() : []).forEach(function (p) {
      var dd = Math.abs(p.x - T.x) + Math.abs(p.y - T.y);
      if (dd < out.pd && dd < 30) { out.pd = dd; out.p = p; }
    });
    return out;
  }
  function barHtml() {
    var n = nearOf(), T = st();
    var h = '<div class="twpad">' +
      '<button class="twkey" onclick="A(\'twStep\',0,-1)">▲</button>' +
      '<button class="twkey" onclick="A(\'twStep\',-1,0)">◀</button>' +
      '<button class="twkey" onclick="A(\'twStep\',0,1)">▼</button>' +
      '<button class="twkey" onclick="A(\'twStep\',1,0)">▶</button></div>';
    var act = '';
    var gd = window.lvGuardNear ? lvGuardNear() : null;
    if (gd) {
      act = '<button class="btn gold sm" onclick="A(\'gdTalk\')">' + (isNight() ? '경비병 · 검문' : '경비병과 말한다') + '</button>';
    } else if (n.b) {
      var ev = doorEvent(n.b);
      act = '<button class="btn gold sm" onclick="A(\'' + (ev.t === 'enter' ? 'twEnterNear' : 'twActNear') + '\')">' + ev.label + ' · ' + es(n.b.n || '') + '</button>';
    } else if (n.p) {
      act = '<button class="btn gold sm" onclick="A(\'twTalkNear\')">말 걸기 · ' + es(n.p.name) + '</button>';
    } else {
      act = '<button class="btn ghost sm" onclick="A(\'twWhere\')">여기가 어디인가</button>';
    }
    h += '<div class="twnear">' + act + '</div>' +
      '<div class="grid2 mt6" style="gap:6px"><button class="btn sm ghost" onclick="A(\'lvThrow\')">돌을 던진다</button>' +
      '<button class="btn sm ghost" onclick="A(\'twWhere\')">여기가 어디인가</button></div>' +
      (window.SNK ? SNK.hud() : '') +
      '<div class="small">' + (isNight() ? '밤' : '낮') + ' · ' + G.hour + '시 · 걸은 거리 ' + Math.round(T.dist) + '보</div>';
    return h;
  }
  function placeBar() {
    var wrap = document.querySelector('#screen .tmwrap');
    if (!wrap) { var old = document.getElementById('twbar'); if (old) old.remove(); lastBar = ''; return; }
    var bar = document.getElementById('twbar');
    if (!bar) {
      bar = document.createElement('div'); bar.id = 'twbar'; bar.className = 'twbar';
      wrap.parentNode.insertBefore(bar, wrap.nextSibling);
    }
    var h = barHtml();
    if (h !== lastBar) { bar.innerHTML = h; lastBar = h; }
  }
  function afterRender() {
    try {
      if (!G) return;
      var T0 = st();
      if (UI.view !== 'region' || !G.place || !window.tmIsTown || !window.tmIsTown(G.place)) {
        P = null; UI.twWalk = 0;
        var o = document.getElementById('twbar'); if (o) o.remove(); lastBar = '';
        return;
      }
      if ((UI.tmTab || '그림 지도') === '글 목록') { var o2 = document.getElementById('twbar'); if (o2) o2.remove(); lastBar = ''; return; }
      if (!document.getElementById('tmMeG')) return;
      var T = st(); mePos();
      twSync();
      placeBar();
    } catch (e) { }
  }
  var oldRender2 = render;
  render = function () { oldRender2(); afterRender(); };

  /* ── 걸음 ─────────────────────────────────── */
  function tick(dt) {
    if (!P || !G || UI.view !== 'region') { if (UI.twWalk) { UI.twWalk = 0; twSync(); } return; }
    var T = st(), a = P.pts[P.i - 1], b = P.pts[P.i];
    if (!b) { arrive(P.pending); twSync(); return; }
    var tx = (b[0] + .5) * CS, ty = (b[1] + .5) * CS + 2;
    var dx = tx - T.x, dy = ty - T.y, d = Math.sqrt(dx * dx + dy * dy);
    var step = SPD * dt;
    if (Math.abs(dx) > Math.abs(dy)) T.dir = dx > 0 ? 'e' : 'w'; else if (dy) T.dir = dy > 0 ? 's' : 'n';
    if (d <= step) {
      T.x = tx; T.y = ty; P.i++;
      passDistance(d);
      if (P.i >= P.pts.length) { var pd = P.pending; P = null; UI.twWalk = 0; twSync(); arrive(pd); }
    } else {
      T.x += dx / d * step; T.y += dy / d * step;
      passDistance(step);
    }
    twSync();
  }
  var lastT = 0;
  setInterval(function () {
    var now = Date.now(), dt = Math.min(.12, (now - (lastT || now)) / 1000); lastT = now;
    try { tick(dt); } catch (e) { }
    try {
      if (UI.view === 'region' && document.getElementById('tmMeG')) {
        var h = barHtml(), bar = document.getElementById('twbar');
        if (bar && h !== lastBar) { bar.innerHTML = h; lastBar = h; }
      }
    } catch (e) { }
  }, 60);

  /* ── 이어지는 동작 ─────────────────────────── */
  ACT.twEnterNear = function () {
    var n = nearOf(); if (!n.b) return;
    var d = doorOf(n.b);
    walkTo(d.x, d.y, { k: 'door', key: n.b.key });
  };
  ACT.twActNear = function () {
    var n = nearOf(); if (!n.b) return;
    var d = doorOf(n.b);
    walkTo(d.x, d.y, { k: 'tap', key: n.b.key });
  };
  ACT.twTalkNear = function () {
    var n = nearOf(); if (!n.p) return;
    walkTo(n.p.x, n.p.y + 6, { k: 'person', id: n.p.id });
  };
  ACT.twWhere = function () {
    var m = window.tmLayoutOf ? window.tmLayoutOf(G.place) : null;
    if (!m) return;
    var T = st(), best = null, bd = 1e9;
    m.b.forEach(function (b) {
      var d = doorOf(b), dd = Math.abs(d.x - T.x) + Math.abs(d.y - T.y);
      if (dd < bd) { bd = dd; best = b; }
    });
    toast(m.name + (best && bd < 90 ? ' · ' + best.n + ' 근처' : ' · 길 위'));
  };
  /* 마을 지도 위에서 사람 목록을 다시 얻는다 */
  window.twPeople = function () {
    try {
      var m = window.tmLayoutOf ? window.tmLayoutOf(G.place) : null; if (!m) return [];
      // 지도에 그려진 사람 좌표를 읽는다
      var nodes = document.querySelectorAll('#tmMap svg .tmperson');
      if (nodes.length) {
        var out = [];
        for (var i = 0; i < nodes.length; i++) {
          var n = nodes[i];
          out.push({ x: parseFloat(n.getAttribute('data-x')), y: parseFloat(n.getAttribute('data-y')), id: n.getAttribute('data-id'), name: n.getAttribute('data-name') });
        }
        return out;
      }
    } catch (e) { }
    return [];
  };
  /* 지도 쪽 동작을 감싼다 */
  ACT.twTapRaw = ACT.tmTap;
  ACT.twPersonRaw = ACT.tmPerson;
  ACT.tmTap = function (key) {
    var b = findB(key); if (!b) return;
    var d = doorOf(b);
    walkTo(d.x, d.y, { k: 'door', key: key });
  };
  ACT.tmPerson = function (id) { ACT.twTapPerson(id); };
  /* 실내에서 돌아오면 문 앞에 선다 */
  ACT.twBackFromInside = function () {
    var b = G.inside && G.inside.key ? findB(G.inside.key) : null;
    if (b) { var d = doorOf(b), T = st(); T.x = d.x; T.y = d.y; }
    render();
  };
  window.twRoute = function (x1, y1, x2, y2) {
    var m = window.tmLayoutOf ? tmLayoutOf(G.place) : null; if (!m) return null;
    var g = gridOf(m);
    var from = findFree(g, x1 / CS, y1 / CS, 3), to = findFree(g, x2 / CS, y2 / CS, 7);
    return path(g, from, to);
  };
  /* 밤길 가림: 나무·상자·수레 옆 그늘 */
  window.twCoverAt = function (x, y) {
    var m = window.tmLayoutOf ? tmLayoutOf(G.place) : null; if (!m) return 0;
    var best = 0;
    (m.d || []).forEach(function (d) {
      if (['tree', 'pine', 'crates', 'fence', 'well', 'boat'].indexOf(d.k) < 0) return;
      var dd = Math.hypot(d.x + (d.w || 8) / 2 - x, d.y + (d.h || 8) / 2 - y);
      if (dd < 17) best = Math.max(best, .55 - dd / 40);
    });
    (m.b || []).forEach(function (b) {
      if (['tree', 'pine', 'stall', 'tent', 'crates', 'well'].indexOf(b.k) < 0) return;
      var dd = Math.hypot(b.x + b.w / 2 - x, b.y + b.h - y);
      if (dd < 20) best = Math.max(best, .5 - dd / 48);
    });
    return best;
  };
  window.twPlayer = function () { try { return mePos(); } catch (e) { return null; } };
})();
