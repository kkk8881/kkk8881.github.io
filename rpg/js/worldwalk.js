/* ── 세계 지도 위를 실제로 걷기 ─────────────────────────────
   일행이 지도 위를 길 따라 걷는다. 길이 아니어도 걸을 수 있지만
   느리고 식량이 더 들며, 숲에서는 마물·산적을 만나기 쉽다.
   깊은 강·바다·절벽은 걸어서 건널 수 없다. 걸은 만큼 시간이
   흐르고, 밤이 오면 진지(캠프)로 이어진다. */
(function () {
  'use strict';
  var WW = 360, WH = 420, CS = 4;
  var GW = Math.ceil(WW / CS), GH = Math.ceil(WH / CS);
  var KM = 2;                         // 지도 1픽셀을 몇 리로 볼지

  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function r1(n) { return Math.round(n * 10) / 10; }
  function es(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function W() { return window.WM; }

  /* ── 걷는 땅 계산 ─────────────────────────── */
  var G2 = null;
  function grid() {
    if (G2) return G2;
    var WM = W(); if (!WM) return null;
    var sea = new Uint8Array(GW * GH), wat = new Uint8Array(GW * GH), mount = new Uint8Array(GW * GH), road = new Uint8Array(GW * GH);
    var cost = new Float32Array(GW * GH);
    for (var i = 0; i < GW * GH; i++) cost[i] = 1.25;
    function raster(path, arr, scale) {
      try {
        var cv = document.createElement('canvas'); cv.width = GW; cv.height = GH;
        var cx = cv.getContext('2d');
        cx.setTransform(1 / CS, 0, 0, 1 / CS, 0, 0);
        cx.fillStyle = '#000';
        cx.fill(new Path2D(path));
        var d = cx.getImageData(0, 0, GW, GH).data;
        for (var j = 0; j < GW * GH; j++) if (d[j * 4 + 3] > 20) arr[j] = 1;
      } catch (e) { }
    }
    raster(WM.LAND, sea, 1);
    // 강·호수
    raster('M214,96 C222,140 200,170 214,206 C226,240 244,258 262,268 L266,270 C248,262 232,246 220,212 C206,172 228,140 220,98 Z', wat, 1);
    raster('M110,104 C100,122 84,132 76,148 L80,150 C88,134 104,124 114,106 Z', wat, 1);
    raster('M84,77 L132,77 L132,107 L84,107 Z', wat, 1); // 호수(원형은 아래에서 덧칠)
    // 호수 원
    (function () {
      try {
        var cv = document.createElement('canvas'); cv.width = GW; cv.height = GH;
        var cx = cv.getContext('2d'); cx.setTransform(1 / CS, 0, 0, 1 / CS, 0, 0);
        cx.beginPath(); cx.ellipse(108, 92, 24, 15, 0, 0, Math.PI * 2); cx.fillStyle = '#000'; cx.fill();
        var d = cx.getImageData(0, 0, GW, GH).data;
        for (var j = 0; j < GW * GH; j++) if (d[j * 4 + 3] > 20) wat[j] = 1;
      } catch (e) { }
    })();
    // 산줄기
    WM.TERRAIN.forEach(function (t) { if (t.k === 'mount') raster(t.d, mount, 1); });
    // 지형별 걷는 값
    WM.TERRAIN.forEach(function (t) {
      var c = { forest: 2.1, swamp: 3.1, snow: 2.5, plains: 1.05, ash: 1.3, ruin: 1.15, mount: 5.2 }[t.k] || 1.3;
      var tmp = new Uint8Array(GW * GH);
      raster(t.d, tmp, 1);
      for (var j = 0; j < GW * GH; j++) if (tmp[j]) cost[j] = Math.max(cost[j] > 1.25 ? 0 : 0, c);
    });
    // 길 (곡선을 따라)
    WM.ROADS.forEach(function (rd) {
      var a = WM.POS[rd[0]], b = WM.POS[rd[1]]; if (!a || !b) return;
      var ax = a[0] / 100 * WW, ay = a[1] / 100 * WH, bx = b[0] / 100 * WW, by = b[1] / 100 * WH;
      var mx = (ax + bx) / 2 + (ay - by) * .12, my = (ay + by) / 2 + (bx - ax) * .12;
      for (var t = 0; t <= 1.001; t += .02) {
        var x = (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * mx + t * t * bx;
        var y = (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * my + t * t * by;
        for (var oy = -3; oy <= 3; oy++) for (var ox = -3; ox <= 3; ox++) {
          var cx2 = Math.round((x + ox * CS) / CS), cy2 = Math.round((y + oy * CS) / CS);
          if (cx2 < 0 || cy2 < 0 || cx2 >= GW || cy2 >= GH) continue;
          if (ox * ox + oy * oy <= 4) road[cy2 * GW + cx2] = 1;
        }
      }
    });
    var walk = new Uint8Array(GW * GH);
    for (var j2 = 0; j2 < GW * GH; j2++) {
      var ok = sea[j2] && !wat[j2];                 // 땅
      if (road[j2] && !sea[j2]) ok = true;           // 다리·여울
      if (!ok) { walk[j2] = 0; continue; }
      if (wat[j2] && !road[j2]) { walk[j2] = 0; continue; }
      if (mount[j2] && !road[j2]) { /* 아주 느리지만 걸을 수 있다 */ }
      walk[j2] = 1;
      if (road[j2]) cost[j2] = .5;
    }
    // 가장자리
    for (var e = 0; e < GW; e++) { walk[e] = 0; walk[(GH - 1) * GW + e] = 0; }
    for (var e2 = 0; e2 < GH; e2++) { walk[e2 * GW] = 0; walk[e2 * GW + GW - 1] = 0; }
    G2 = { walk: walk, cost: cost, road: road, mount: mount, wat: wat };
    return G2;
  }
  function free(g, x, y) { return x >= 0 && y >= 0 && x < GW && y < GH && g.walk[y * GW + x]; }
  function costAt(g, x, y) { return g.cost[cl(y, 0, GH - 1) * GW + cl(x, 0, GW - 1)] || 1.3; }
  /* 가림 정도: 숲·늪·바위 그늘·폐허에서 은신이 켜진다 */
  function coverAt(g, x, y) {
    if (!g) return 0;
    var i = cl(y, 0, GH - 1) * GW + cl(x, 0, GW - 1);
    if (!g.walk[i]) return 0;
    if (g.road[i]) return 0;
    var c = g.cost[i];
    if (c >= 4.5) return .82;
    if (c >= 2.6) return .72;
    if (c >= 1.7) return .68;
    if (c >= 1.15) return .2;
    return 0;
  }
  window.wwCoverAt = function (x, y) { return coverAt(grid(), Math.round(x / CS), Math.round(y / CS)); };
  function findFree(g, cx, cy, r) {
    cx = cl(Math.round(cx), 0, GW - 1); cy = cl(Math.round(cy), 0, GH - 1);
    if (free(g, cx, cy)) return [cx, cy];
    for (var d = 1; d <= (r || 8); d++) {
      for (var y = cy - d; y <= cy + d; y++) for (var x = cx - d; x <= cx + d; x++) {
        if (Math.abs(x - cx) !== d && Math.abs(y - cy) !== d) continue;
        if (free(g, x, y)) return [x, y];
      }
    }
    return [cx, cy];
  }

  /* ── 길찾기 (여덟 방향·땅에 따라 값) ─────────── */
  function findPath(g, from, to) {
    var sx = from[0], sy = from[1], tx = to[0], ty = to[1];
    if (!free(g, tx, ty)) return null;
    if (!free(g, sx, sy)) { var f2 = findFree(g, sx, sy, 6); sx = f2[0]; sy = f2[1]; }
    var n = GW * GH, came = new Int32Array(n).fill(-1), sc = new Float32Array(n), closed = new Uint8Array(n);
    for (var i = 0; i < n; i++) sc[i] = 1e9;
    var sidx = sy * GW + sx, tidx = ty * GW + tx;
    sc[sidx] = 0;
    var open = [sidx], lim = 0;
    while (open.length && lim++ < 24000) {
      var bi = 0, bf = 1e9;
      for (var q = 0; q < open.length; q++) {
        var c = open[q], cx = c % GW, cy = Math.floor(c / GW);
        var f = sc[c] + (Math.abs(cx - tx) + Math.abs(cy - ty)) * 1.05;
        if (f < bf) { bf = f; bi = q; }
      }
      var cur = open.splice(bi, 1)[0];
      if (cur === tidx) {
        var out = [], p = cur;
        while (p >= 0) { out.push([p % GW, Math.floor(p / GW)]); p = came[p]; }
        return out.reverse();
      }
      closed[cur] = 1;
      var ccx = cur % GW, ccy = Math.floor(cur / GW);
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        var nx = ccx + dx, ny = ccy + dy;
        if (!free(g, nx, ny)) continue;
        if (dx && dy && (!free(g, ccx + dx, ccy) || !free(g, ccx, ccy + dy))) continue;
        var ni = ny * GW + nx;
        if (closed[ni]) continue;
        var step = (dx && dy ? 1.414 : 1) * costAt(g, nx, ny);
        var ns = sc[cur] + step;
        if (ns < sc[ni]) { sc[ni] = ns; came[ni] = cur; if (open.indexOf(ni) < 0) open.push(ni); }
      }
    }
    return null;
  }

  /* ── 일행 상태 ─────────────────────────────── */
  function st() {
    if (!G.ww) G.ww = { x: 0, y: 0, place: '', min: 0, dist: 0, trail: [], seen: {}, camp: 0, nights: 0 };
    if (!G.ww.trail) G.ww.trail = [];
    if (!G.ww.seen) G.ww.seen = {};
    if (G.ww.place !== G.place || !G.ww.x) {
      var WM = W(), p = WM && WM.POS[G.place] ? WM.POS[G.place] : [16, 60];
      G.ww.place = G.place;
      G.ww.x = p[0] / 100 * WW; G.ww.y = p[1] / 100 * WH;
      G.ww.seen[G.place] = 1;
    }
    return G.ww;
  }
  function landmarkAt(x, y) {
    var WM = W(), best = null, bd = 999;
    Object.keys(WM.POS).forEach(function (id) {
      var px2 = WM.POS[id][0] / 100 * WW, py2 = WM.POS[id][1] / 100 * WH;
      var d = Math.hypot(px2 - x, py2 - y);
      if (d < bd) { bd = d; best = { id: id, x: px2, y: py2, d: d, name: (REG[id] && REG[id].name) || id, kind: 'town' }; }
    });
    var marks = [
      { id: 'lm_lake', x: 108, y: 92, name: '검은 호수', kind: 'landmark' },
      { id: 'lm_peaks', x: 236, y: 92, name: '얼음 봉우리', kind: 'landmark' },
      { id: 'lm_ruins', x: 208, y: 214, name: '옛 유적', kind: 'landmark' },
      { id: 'lm_swamp', x: 52, y: 168, name: '안개 늪', kind: 'landmark' },
      { id: 'lm_ash', x: 292, y: 352, name: '잿불 벌판', kind: 'landmark' },
      { id: 'lm_bridge', x: 222, y: 196, name: '낡은 다릿돌', kind: 'landmark' }
    ];
    marks.forEach(function (m) {
      var d = Math.hypot(m.x - x, m.y - y);
      if (d < bd) { bd = d; best = m; }
    });
    return best && bd < 16 ? best : null;
  }

  /* ── 걷기 ─────────────────────────────────── */
  var P = null, lastT = 0, paused = false, lastFollow = 0;
  function stop() { P = null; }
  function walkTo(x, y) {
    var g = grid(); if (!g) return false;
    var T = st();
    var from = findFree(g, T.x / CS, T.y / CS, 6), to = findFree(g, x / CS, y / CS, 10);
    if (from[0] === to[0] && from[1] === to[1]) { toast('이미 그 자리에 있다'); return false; }
    var pts = findPath(g, from, to);
    if (!pts) { toast('그리로는 길이 없다 · 돌아가야 한다'); return false; }
    P = { pts: pts, i: 1 };
    paused = false;
    UI.wwFree = 0;
    return true;
  }
  function passDist(px, cost) {
    var T = st();
    T.dist += px;
    // 시간: 길 1px≈7분, 들 1px≈12분, 숲 ≈20분, 산 ≈45분
    var mins = px * 6 * cl(cost, .5, 7.5);
    T.min += mins;
    G.fatigue = cl(G.fatigue + px * (cost > 2 ? .16 : .04) * (window.SNK && SNK.st().on ? 1.25 : 1), 0, 100);
    while (T.min >= 60) {
      T.min -= 60;
      var before = G.hour;
      advance(1);
      if (G.hour !== before && UI.view === 'map') render();
      if (G.hour === 21) nightPrompt();
    }
    // 길을 벗어나면 식량이 더 든다
    if (cost > 1.3 && Math.random() < px * .004) G.hunger = cl(G.hunger - 1, 0, 100);
    encounter(px, cost);
  }
  function currentCost() {
    var g = grid(), T = st();
    return costAt(g, T.x / CS, T.y / CS);
  }

  /* ── 길 위의 무리: 시야 부채꼴과 은신 ───────── */
  function foesInit() {
    var T = st();
    if (T.foes && T.foes.length) return T.foes;
    var pool = (REG[G.place] && REG[G.place].mobs && REG[G.place].mobs.length) ? REG[G.place].mobs : ['wolf', 'goblin2', 'raider', 'boar'];
    var g = grid();
    T.foes = [];
    for (var i = 0; i < 5; i++) {
      var a = i / 5 * Math.PI * 2 + Math.random() * .6;
      var d = 75 + Math.random() * 70;
      var f = findFree(g, (T.x + Math.cos(a) * d) / CS, (T.y + Math.sin(a) * d) / CS, 8);
      var fx = (f[0] + .5) * CS, fy = (f[1] + .5) * CS;
      T.foes.push({
        id: pool[i % pool.length], x: fx, y: fy,
        dir: Math.atan2(fy - T.y, fx - T.x) + (Math.random() - .5) * .8,
        half: 24 + Math.floor(Math.random() * 8), len: 26 + Math.random() * 14,
        wait: Math.random() * 2, rest: 0, notice: 0
      });
    }
    return T.foes;
  }
  function foeTick(dt) {
    if (!G || UI.view !== 'map') return;
    var T = st(), g = grid(); if (!g) return;
    var foes = foesInit(), night = G.hour >= 20 || G.hour < 6;
    var hasModal = document.getElementById('modal') && document.getElementById('modal').classList.contains('on');
    for (var i = 0; i < foes.length; i++) {
      var f = foes[i];
      if (f.rest > 0) f.rest -= dt;
      else {
        f.wait -= dt;
        if (f.wait <= 0) {
          f.dir += (Math.random() - .5) * 1.6;
          f.wait = 1.6 + Math.random() * 2.4;
          f.rest = Math.random() < .25 ? .8 + Math.random() * 2 : 0;
        }
        var sp = (window.SNK && SNK.st().on ? 4.4 : 5.6) * dt;
        var nx = f.x + Math.cos(f.dir) * sp, ny = f.y + Math.sin(f.dir) * sp;
        var cx2 = Math.round(nx / CS), cy2 = Math.round(ny / CS);
        if (free(g, cx2, cy2)) { f.x = nx; f.y = ny; } else { f.dir += 1.7; }
      }
      var el = document.getElementById('wmf_' + i);
      if (el) {
        el.setAttribute('transform', 'translate(' + r1(f.x) + ',' + r1(f.y) + ')');
        var cp = document.getElementById('wmfc_' + i);
        if (cp) cp.innerHTML = coneArt(f.x, f.y, f.dir, f.half, f.len * (night ? .72 : 1), night);
      }
    }
    if (hasModal || paused) return;
    var cov = coverAt(g, Math.round(T.x / CS), Math.round(T.y / CS));
    for (var j = 0; j < foes.length; j++) {
      var fo = foes[j];
      var r = SNK.sees(fo.x, fo.y, fo.dir, fo.half, fo.len, { px: T.x, py: T.y, cover: cov, night: night });
      if (!r.seen) {
        if (fo.notice > 0) fo.notice = Math.max(0, fo.notice - dt * 1.4);
        continue;
      }
      var sn = SNK.st();
      if (sn.on && cov > .3 && r.d > 14) { if (fo.notice > 0) fo.notice = Math.max(0, fo.notice - dt * 1.2); continue; }
      // 알아차리는 데 시간이 걸린다 (은신 중이면 더 느리다)
      fo.notice = (fo.notice || 0) + dt * (sn.on ? .55 : 1) * (r.d > fo.len * .6 ? .7 : 1.25);
      if (fo.notice < .95) continue;
      if (sn.on && r.d < 26 && (r.back || r.da > fo.half * Math.PI / 180 + .5)) {
        if (!UI.wwSneak) {
          UI.wwSneak = j + 1;
          paused = true;
          modal('<div class="disc"><div class="sechead"><span>뒤통수</span></div>' +
            '<h3 style="font-size:21px;color:var(--gold3)">' + es((MON[fo.id] && MON[fo.id].name) || '무리') + '의 등 뒤다</h3>' +
            '<p class="lead">숨을 죽이고 뒤에서 덮칠 수 있다. 적은 배치 전에 한 번 맞고 시작한다.</p>' +
            '<div class="grid2 mt10"><button class="btn ember" onclick="A(\'wwSneakNow\')">기습한다</button>' +
            '<button class="btn ghost" onclick="A(\'wwSlip\')">숨죽여 지나간다</button></div></div>');
          return;
        }
      }
      paused = true;
      SNK.caught(fo.id, { back: 'map', name: (MON[fo.id] && MON[fo.id].name) || '무리' });
      return;
    }
  }
  ACT.wwSneakNow = function () {
    var i = (UI.wwSneak || 1) - 1; UI.wwSneak = 0;
    var f = foesInit()[i]; paused = false;
    if (!f) { render(); return; }
    SNK.stealth(f.id, 'map');
  };
  ACT.wwSlip = function () {
    UI.wwSneak = 0; paused = false;
    var T = st(); T.x = cl(T.x + (Math.random() - .5) * 26, 6, WW - 6); T.y = cl(T.y + (Math.random() - .5) * 26, 6, WH - 6);
    toast('소리 없이 비켜 갔다'); place(); render();
  };
  function coneArt(x, y, dir, half, len, night) {
    var col = night ? '#ffc27a' : '#ffd08a';
    return SNK.cone(x, y, dir, half, len, col, night ? .34 : .28) +
      '<path d="M' + r1(x) + ',' + r1(y) + ' L' + r1(x + Math.cos(dir - half * Math.PI / 180) * len) + ',' + r1(y + Math.sin(dir - half * Math.PI / 180) * len) +
      '" stroke="' + col + '" stroke-width=".6" opacity=".5"/>' +
      '<path d="M' + r1(x) + ',' + r1(y) + ' L' + r1(x + Math.cos(dir + half * Math.PI / 180) * len) + ',' + r1(y + Math.sin(dir + half * Math.PI / 180) * len) +
      '" stroke="' + col + '" stroke-width=".6" opacity=".5"/>' +
      '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="3" fill="' + (night ? '#ff9f52' : '#e8b070') + '" stroke="#2a1a10" stroke-width=".6"/>';
  }
  window.wwFoeArt = function () {
    var T = st(); if (!T.x) return '';
    var foes = foesInit(), night = G.hour >= 20 || G.hour < 6, s = '<g class="wmfoes">';
    foes.forEach(function (f, i) {
      s += '<g id="wmfc_' + i + '">' + coneArt(f.x, f.y, f.dir, f.half, f.len * (night ? .72 : 1), night) + '</g>';
      s += '<g id="wmf_' + i + '" transform="translate(' + r1(f.x) + ',' + r1(f.y) + ')">' +
        (String(f.id).match(/wolf|bear|boar|dog|fox|spider/) ?
          '<ellipse cx="0" cy="0" rx="5" ry="2.6" fill="#4a3428"/><circle cx="4" cy="-2.4" r="2" fill="#5a4030"/><path d="M-5,0 l-3,-2" stroke="#3a2820" stroke-width="1.2"/>' :
          '<circle cx="0" cy="-4" r="2.4" fill="#c9a888"/><rect x="-2.2" y="-2.5" width="4.4" height="5" rx="1.4" fill="#6a3a34"/>') +
        '</g>';
    });
    return s + '</g>';
  };

  /* 만남 */
  var riskAcc = 0;
  function encounter(px, cost) {
    var g = grid(), T = st(), cx = Math.round(T.x / CS), cy = Math.round(T.y / CS);
    if (T.noEnc) return;
    if (!free(g, cx, cy)) return;
    var onRoad = g.road[cy * GW + cx], forest = !onRoad && cost > 1.7 && cost < 2.6, mount = cost > 3;
    riskAcc += px * (onRoad ? .0016 : forest ? .010 : mount ? .006 : .0045);
    if (riskAcc < 1) return;
    riskAcc = 0;
    if (paused) return;
    paused = true;
    var roll = Math.random();
    if (roll < .42 && !onRoad) {
      // 마물
      var r = REG[G.place] || {}, pool = (r.mobs && r.mobs.length) ? r.mobs : Object.keys(MON).slice(0, 12);
      var id = pool[Math.floor(Math.random() * pool.length)];
      modal('<h3>길에서 마주쳤다</h3><p class="lead">' + es((MON[id] && MON[id].name) || '마물') + '이(가) 앞을 막아선다.</p>' +
        '<div class="grid2 mt10"><button class="btn ember" onclick="closeModal();A(\'wwFight\',\'' + id + '\')">맞선다</button>' +
        '<button class="btn ghost" onclick="closeModal();A(\'wwResume\')">돌아간다</button></div>');
    } else if (roll < .58) {
      modal('<h3>산적 떼</h3><p class="lead">길을 벗어난 곳에서 산적 셋이 길을 막는다. “지나가려면 값이 있지.”</p>' +
        '<div class="grid3 mt10"><button class="btn" onclick="closeModal();gold(-30);toast(\'30금화를 주고 지나갔다\');A(\'wwResume\')">값을 준다</button>' +
        '<button class="btn ember" onclick="closeModal();A(\'wwFight\',\'' + ((REG[G.place] && REG[G.place].mobs && REG[G.place].mobs[0]) || 'goblin2') + '\')">맞선다</button>' +
        '<button class="btn ghost" onclick="closeModal();A(\'wwRun\')">도망친다</button></div>');
    } else if (roll < .78) {
      modal('<h3>상인 행렬</h3><p class="lead">수레를 끄는 상인 일행을 만났다. “값싼 물건 있소.”</p>' +
        '<div class="grid2 mt10"><button class="btn" onclick="closeModal();go(\'shop\')">물건을 본다</button>' +
        '<button class="btn ghost" onclick="closeModal();A(\'wwResume\')">지나간다</button></div>');
    } else if (roll < .9) {
      modal('<h3>길 잃은 사람</h3><p class="lead">아이를 업은 여자가 길을 잃었다고 말한다. “동쪽 마을로 가야 하는데.”</p>' +
        '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();addRep(placeRepKey(),1);toast(\'길을 알려 주었다\');A(\'wwResume\')">길을 알려 준다</button>' +
        '<button class="btn ghost" onclick="closeModal();A(\'wwResume\')">모른 척한다</button></div>');
    } else {
      var T2 = st(), gold2 = 5 + Math.floor(Math.random() * 20);
      modal('<h3>길에 떨어진 것</h3><p class="lead">수레바퀴 자국 옆에서 작은 돈주머니를 주웠다.</p>' +
        '<button class="btn gold wide mt10" onclick="closeModal();gold(' + gold2 + ');toast(\'' + gold2 + '금화를 주웠다\');A(\'wwResume\')">줍는다</button>');
    }
  }
  ACT.wwResume = function () { paused = false; place(); render(); };
  ACT.wwFight = function (id) {
    paused = false;
    var back = 'map';
    startBattle(id, { back: 'map' });
  };
  ACT.wwRun = function () {
    paused = false; var T = st();
    T.x = cl(T.x + (Math.random() - .5) * 40, 4, WW - 4);
    T.y = cl(T.y + (Math.random() - .5) * 40, 4, WH - 4);
    toast('겨우 빠져나왔다'); render();
  };

  /* 밤·야영 */
  function nightPrompt() {
    if (st().campNight === G.day) return;
    st().campNight = G.day;
    paused = true;
    modal('<h3>밤이 왔다</h3><p class="lead">해가 지고 길이 어두워졌다. 여기서 진지를 펴는 것이 좋겠다.</p>' +
      '<div class="small">' + G.day + '일째 · ' + G.hour + '시 · 기백 ' + Math.round(100 - (G.fatigue || 0)) + ' · ' + G.weather + '</div>' +
      '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();A(\'wwCamp\')">진지를 편다</button>' +
      '<button class="btn ghost" onclick="closeModal();A(\'wwNightWalk\')">밤길을 간다</button></div>');
  }
  ACT.wwCamp = function () {
    var T = st(); T.camp = 1; T.nights++;
    G.fatigue = cl(G.fatigue - 42, 0, 100);
    G.hunger = cl(G.hunger - 6, 0, 100);
    G.hp = Math.min(hpMax(), G.hp + Math.round(hpMax() * .25));
    advance(8);
    paused = false;
    toast('진지에서 하룻밤을 묵었다 · 기백이 돌아왔다');
    render();
  };
  ACT.wwNightWalk = function () {
    paused = false; riskAcc += 2;
    G.fatigue = cl(G.fatigue + 12, 0, 100);
    toast('어둠 속을 걸었다 · 기백이 줄었다'); render();
  };

  /* 지명 발견 */
  function checkLandmark() {
    if (!G || UI.view !== 'map') return;
    var T = st(), m = landmarkAt(T.x, T.y);
    if (!m || T.seen[m.id]) return;
    T.seen[m.id] = 1; paused = true;
    var nm = m.name, kind = m.kind === 'town' ? '마을' : '지명';
    modal('<div class="disc"><div class="sechead"><span>새로운 지명 발견</span></div>' +
      '<h3 style="font-size:22px;color:var(--gold3)">' + es(nm) + '</h3>' +
      '<p class="lead">' + kind + '을(를) 처음 보았다. 지도에 이름이 남았다.</p>' +
      '<div class="small">' + G.day + '일째 · ' + G.hour + '시</div>' +
      '<button class="btn gold wide mt10" onclick="closeModal();A(\'wwResume\')">계속 걷는다</button></div>');
  }

  /* ── 화면 ─────────────────────────────────── */
  function place() {
    var T = st(), WM = W(); if (!WM || !T) return;
    // 지도가 일행을 따라간다
    if (!UI.wwFree) {
      UI.wmZoom = Math.max(UI.wmZoom || 1, 1.9);
      UI.wmPanX = cl(T.x - WW / 2, -WW / 2, WW / 2);
      UI.wmPanY = cl(T.y - WH / 2, -WH / 2, WH / 2);
    }
  }
  window.wwParty = function (x, y) {
    var L = window.lookGet ? lookGet() : null, s = '';
    var T = st();
    // 발자취 (지도에 고정)
    s += '<g>';
    if (T.trail.length > 1) {
      var d = 'M' + r1(T.trail[0][0]) + ',' + r1(T.trail[0][1]);
      for (var i = 1; i < T.trail.length; i++) d += ' L' + r1(T.trail[i][0]) + ',' + r1(T.trail[i][1]);
      s += '<path d="' + d + '" fill="none" stroke="#c9a05a" stroke-width="1.6" stroke-dasharray="3 3" opacity=".55"/>';
      for (var k = 0; k < T.trail.length; k += 4) s += '<ellipse cx="' + r1(T.trail[k][0]) + '" cy="' + r1(T.trail[k][1] + 1) + '" rx="1.4" ry=".8" fill="#3a2c1c" opacity=".5"/>';
    }
    s += '</g>';
    // 일행: 말 탄 나 + 걷는 둘 + 깃발 수레
    s += '<g id="wmParty" transform="translate(' + r1(x) + ',' + r1(y) + ')">';
    s += '<ellipse cx="0" cy="3" rx="16" ry="5.5" fill="rgba(0,0,0,.35)"/>';
    s += '<g transform="translate(-2,0)">';
    // 말
    s += '<path d="M-11,-4 Q-13,-11 -6,-12 L8,-12 Q13,-11 12,-5 L11,-1 L-9,-1 Z" fill="#6b4a2e" stroke="rgba(20,12,6,.5)" stroke-width=".7"/>';
    s += '<path d="M-9,-12 Q-13,-18 -9,-21 Q-5,-22 -4,-17 L-3,-12 Z" fill="#6b4a2e"/>';
    s += '<path d="M-9,-20 Q-11,-24 -7,-24 Q-4,-23 -5,-19" fill="#4a3220"/>';
    s += '<path d="M-8,-2 L-8,4 M-1,-2 L-1,4 M7,-2 L7,4 M11,-2 L11,4" stroke="#4a3220" stroke-width="1.8" stroke-linecap="round"/>';
    s += '<path d="M12,-11 Q16,-14 15,-8" fill="none" stroke="#4a3220" stroke-width="1.6"/>';
    if (L) s += '<g transform="translate(-1,-12) scale(.62)">' + window.lookMini(L) + '</g>';
    s += '</g>';
    // 걷는 동료 둘
    s += '<g transform="translate(-12,5) scale(.72)">' + (L ? window.lookMini(L) : '<circle r="4" fill="#8a6a4a"/>') + '</g>';
    s += '<g transform="translate(13,6) scale(.68)">' + (L ? window.lookMini({ clothColor: '#5a5a62', cloth: '가죽', skin: '#dcbb92', hair: '#241c18', weapon: '창', shield: '나무', cape: '없음', helm: '가죽모자' }) : '') + '</g>';
    // 수레와 깃발
    s += '<g transform="translate(0,9)">' +
      '<rect x="-7" y="-4" width="14" height="7" rx="1.5" fill="#7a5a38" stroke="rgba(20,12,6,.5)" stroke-width=".6"/>' +
      '<circle cx="-5" cy="4" r="2.2" fill="#3a2c1e"/><circle cx="5" cy="4" r="2.2" fill="#3a2c1e"/>' +
      '<line x1="-10" y1="-4" x2="-10" y2="-16" stroke="#6a5030" stroke-width="1.4"/>' +
      '<path d="M-10,-16 L-1,-13 L-10,-10 Z" fill="#b8573c" stroke="rgba(30,16,10,.4)" stroke-width=".5"/></g>';
    s += '</g>';
    return s;
  };
  window.wwWalkTo = walkTo;
  window.wwState = st;
  window.wmWalkFigure = function () {
    var T = st();
    return window.wwParty(T.x, T.y);
  };

  /* 지도 화면 감싸기 */
  function afterRender() {
    if (!G || UI.view !== 'map' || !window.WM) return;
    var svg = document.querySelector('#screen svg.wmmap'); if (!svg) return;
    svg.classList.add('wmwalk');
    try { if (window.wwFoeArt && !svg.querySelector('.wmfoes')) svg.insertAdjacentHTML('beforeend', window.wwFoeArt()); } catch (e) { }
    var T = st();
    place();
    // 따라가기용 viewBox 갱신은 다음 render에 반영되므로, 지금도 직접 맞춘다
    try {
      if (!UI.wwFree && (UI.wmZoom || 1) > 1) {
        var z = UI.wmZoom, vw = WW / z, vh = WH / z;
        var cx = cl(WW / 2 + (UI.wmPanX || 0), vw / 2, WW - vw / 2);
        var cy = cl(WH / 2 + (UI.wmPanY || 0), vh / 2, WH - vh / 2);
        svg.setAttribute('viewBox', r1(cx - vw / 2) + ' ' + r1(cy - vh / 2) + ' ' + r1(vw) + ' ' + r1(vh));
      }
    } catch (e) { }
    var bar = document.getElementById('wwbar');
    if (!bar) {
      bar = document.createElement('div'); bar.id = 'wwbar'; bar.className = 'twbar wwbar';
      var wrap = document.querySelector('#screen .wmwrap') || svg.parentNode;
      if (wrap && wrap.parentNode) wrap.parentNode.insertBefore(bar, wrap.nextSibling);
      else svg.parentNode.parentNode.insertBefore(bar, svg.parentNode.nextSibling);
    }
    updateBar();
  }
  function updateBar() {
    var bar = document.getElementById('wwbar'); if (!bar) return;
    var T = st(), g = grid(), cx = Math.round(T.x / CS), cy = Math.round(T.y / CS);
    var onRoad = g && g.road[cy * GW + cx];
    var c = currentCost();
    var w = onRoad ? '길 위' : c > 3 ? '험한 산길' : c > 1.8 ? '숲·늪' : '들판';
    var cov = coverAt(g, cx, cy);
    var h = '<div class="twpad"><button class="twkey" onclick="A(\'wwStep\',0,-1)">▲</button>' +
      '<button class="twkey" onclick="A(\'wwStep\',-1,0)">◀</button>' +
      '<button class="twkey" onclick="A(\'wwStep\',0,1)">▼</button>' +
      '<button class="twkey" onclick="A(\'wwStep\',1,0)">▶</button></div>' +
      '<div class="wwinfo"><b>' + w + ' · ' + SNK.coverWord(cov) + '</b><span>' + G.day + '일째 ' + G.hour + '시 · 걸은 거리 ' + Math.round(T.dist * KM) + '리 · 기백 ' + Math.round(100 - (G.fatigue || 0)) + '</span></div>' +
      (window.SNK ? SNK.hud() : '') +
      '<div class="grid2" style="gap:6px"><button class="btn sm" onclick="A(\'wwCamp\')">진지 편다</button>' +
      '<button class="btn sm ghost" onclick="A(\'wwCenter\')">나를 가운데로</button></div>';;
    if (bar._h !== h) { bar.innerHTML = h; bar._h = h; }
  }
  var oldR = render;
  render = function () { oldR(); afterRender(); };

  ACT.wwCenter = function () { UI.wwFree = 0; place(); render(); };
  ACT.wwStep = function (dx, dy) {
    var g = grid(), T = st();
    var cx = Math.round(T.x / CS), cy = Math.round(T.y / CS);
    var nx = cx + dx, ny = cy + dy;
    if (!free(g, nx, ny)) { toast('여기로는 갈 수 없다 · 돌아가야 한다'); return; }
    var c = costAt(g, nx, ny);
    T.x = (nx + .5) * CS; T.y = (ny + .5) * CS;
    T.trail.push([T.x, T.y]); if (T.trail.length > 400) T.trail.shift();
    passDist(CS, c); checkLandmark(); place(); render();
  };
  ACT.wwTapFloor = function (evt) {
    if (UI.wwDragged) { UI.wwDragged = 0; return; }
    var svg = document.querySelector('#screen svg.wmmap'); if (!svg) return;
    try {
      var pt = svg.createSVGPoint(); pt.x = evt.clientX; pt.y = evt.clientY;
      var p = pt.matrixTransform(svg.getScreenCTM().inverse());
      UI.wwFree = 1;
      walkTo(p.x, p.y);
    } catch (e) { }
  };

  /* 걷는 틱 */
  function tick(dt) {
    if (!G || UI.view !== 'map' || paused) return;
    var T = st();
    if (!P) { updateBar(); return; }
    var g = grid(), b = P.pts[P.i]; if (!b) { P = null; return; }
    var tx = (b[0] + .5) * CS, ty = (b[1] + .5) * CS;
    var dx = tx - T.x, dy = ty - T.y, d = Math.hypot(dx, dy);
    var c = costAt(g, b[0], b[1]);
    var v = cl(15 / Math.pow(cl(c, .5, 8), .85), 3.4, 22);
    if (window.SNK && SNK.st().on) v *= .55;
    if (window.LV) v *= LV.speedMul();
    var step = v * dt;
    if (d <= step) {
      T.x = tx; T.y = ty; P.i++;
      passDist(d, c);
      if (T.trail.length === 0 || Math.hypot(T.trail[T.trail.length - 1][0] - T.x, T.trail[T.trail.length - 1][1] - T.y) > 3) {
        T.trail.push([T.x, T.y]); if (T.trail.length > 400) T.trail.shift();
      }
      moveToken();
      checkLandmark();
      if (P && P.i >= P.pts.length) { P = null; }
    } else {
      T.x += dx / d * step; T.y += dy / d * step;
      passDist(step, c);
      moveToken();
    }
    place();
    var svg = document.querySelector('#screen svg.wmmap');
    if (svg && !UI.wwFree && (UI.wmZoom || 1) > 1) {
      var z = UI.wmZoom, vw = WW / z, vh = WH / z;
      var cx = cl(WW / 2 + (UI.wmPanX || 0), vw / 2, WW - vw / 2);
      var cy = cl(WH / 2 + (UI.wmPanY || 0), vh / 2, WH - vh / 2);
      svg.setAttribute('viewBox', r1(cx - vw / 2) + ' ' + r1(cy - vh / 2) + ' ' + r1(vw) + ' ' + r1(vh));
    }
  }
  function moveToken() {
    var g = document.getElementById('wmParty'); if (!g) return;
    var T = st();
    g.setAttribute('transform', 'translate(' + r1(T.x) + ',' + r1(T.y) + ')');
  }
  setInterval(function () {
    var now = Date.now(), dt = Math.min(.15, (now - (lastT || now)) / 1000); lastT = now;
    try { tick(dt); } catch (e) { }
    try { foeTick(dt); } catch (e) { }
    try {
      if (UI.view === 'map') {
        var T = st(), g = grid();
        var r = window.SNK ? SNK.step(dt, coverAt(g, Math.round(T.x / CS), Math.round(T.y / CS)), !!P) : null;
        if (r && r.caught) {
          var f = foesInit()[0];
          paused = true;
          SNK.caught(f ? f.id : 'raider', { back: 'map' });
        }
        updateBar();
      }
    } catch (e) { }
  }, 70);

  /* 지도 밀기·두 손가락 확대 */
  (function () {
    var dragging = false, sx = 0, sy = 0, sx0 = 0, sy0 = 0, pinch = null, moved = 0;
    function svgOf(t) { return t && t.closest ? t.closest('svg.wmmap') : null; }
    document.addEventListener('pointerdown', function (e) {
      var svg = svgOf(e.target); if (!svg) return;
      dragging = true; sx = e.clientX; sy = e.clientY; sx0 = UI.wmPanX || 0; sy0 = UI.wmPanY || 0; moved = 0;
      UI.wwDragged = 0;
    }, { passive: true });
    document.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 6) { moved = 1; UI.wwDragged = 1; UI.wwFree = 1; }
      if (!moved) return;
      var svg = document.querySelector('#screen svg.wmmap'); if (!svg) return;
      var z = UI.wmZoom || 1.9, vw = WW / z, vh = WH / z;
      var box = svg.getBoundingClientRect();
      var kx = vw / Math.max(1, box.width), ky = vh / Math.max(1, box.height);
      UI.wmPanX = sx0 - dx * kx; UI.wmPanY = sy0 - dy * ky;
      var cx = cl(WW / 2 + UI.wmPanX, vw / 2, WW - vw / 2), cy = cl(WH / 2 + UI.wmPanY, vh / 2, WH - vh / 2);
      svg.setAttribute('viewBox', r1(cx - vw / 2) + ' ' + r1(cy - vh / 2) + ' ' + r1(vw) + ' ' + r1(vh));
    }, { passive: true });
    document.addEventListener('pointerup', function () { dragging = false; }, { passive: true });
    document.addEventListener('pointercancel', function () { dragging = false; }, { passive: true });
    var touchDist = 0, zoom0 = 1;
    document.addEventListener('touchstart', function (e) {
      if (!svgOf(e.target) || e.touches.length !== 2) return;
      touchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      zoom0 = UI.wmZoom || 1.9;
    }, { passive: true });
    document.addEventListener('touchmove', function (e) {
      if (!svgOf(e.target) || e.touches.length !== 2) return;
      var d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      if (!touchDist) return;
      UI.wmZoom = cl(zoom0 * d / touchDist, 1, 4.2);
      UI.wwFree = 1;
      var svg = document.querySelector('#screen svg.wmmap'); if (!svg) return;
      var z = UI.wmZoom, vw = WW / z, vh = WH / z;
      var cx = cl(WW / 2 + (UI.wmPanX || 0), vw / 2, WW - vw / 2), cy = cl(WH / 2 + (UI.wmPanY || 0), vh / 2, WH - vh / 2);
      svg.setAttribute('viewBox', r1(cx - vw / 2) + ' ' + r1(cy - vh / 2) + ' ' + r1(vw) + ' ' + r1(vh));
    }, { passive: true });
    document.addEventListener('touchend', function (e) { if (!e.touches || e.touches.length < 2) touchDist = 0; }, { passive: true });
  })();
})();
