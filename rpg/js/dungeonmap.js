/* ── 던전·사냥터 그림 지도 ────────────────────────────────────
   던전에 들어가면 칸으로 된 지도가 뜬다. 방·복도·문·계단·물·용암·
   함정·보물·제단·수호자가 자리로 보인다.
   처음엔 안개에 가려 있고, 걸어가며 밝혀진다. 밝힌 곳은 남는다.
   걸어온 길은 선으로 남고, 되돌아온 길은 색이 다르다. */
(function () {
  'use strict';
  var MW = 360, MH = 360;
  var DW = 8, DH = 8, CS = 43, OX = 4, OY = 4;

  function K() { return window.TMK || null; }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; } return h >>> 0; }
  function rngOf(s) { var x = (s || 1) % 2147483647; if (x <= 0) x += 2147483646; return function () { x = (x * 16807) % 2147483647; return (x - 1) / 2147483646; }; }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function es(x) { return String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function rr(n) { return Math.round(n * 10) / 10; }

  /* ── 내 모습 ───────────────────────────────── */
  function lookOf(p) {
    var eq = (G && G.equip) || {}, items = window.ITEMS || {};
    var a = items[eq.armor] || {}, w = items[eq.weapon] || {}, c = items[eq.charm] || {};
    var s = (a.name || '') + (a.kind || '');
    var cloak = '#b98a5a';
    if (/비단|명주|비취/.test(s)) cloak = '#8a5aa8';
    else if (/판금|강철|철|미스릴/.test(s)) cloak = '#8a94a8';
    else if (/사슬/.test(s)) cloak = '#9aa0a0';
    else if (/가죽|모피/.test(s)) cloak = '#8a6a4a';
    else if (/천|베|옷|두루마기/.test(s)) cloak = '#6a8a5a';
    var ws = (w.name || '') + (w.kind || '');
    var weapon = /활|궁/.test(ws) ? '#8a6a3a' : /지팡이|홀|杖/.test(ws) ? '#7a5aa8' : /검|칼|도|대검/.test(ws) ? '#cfd6dc' : '#a08a5a';
    var helm = /투구|모자|관/.test(s) ? '#c9b58e' : '#e8c9a0';
    var cape = c && c.name && /망토|외투|챙/.test(c.name) ? '#8a5a5a' : '';
    return { cloak: cloak, weapon: weapon, head: helm, cape: cape };
  }
  window.tmLook = lookOf;
  function figure(x, y, s, look, ring) {
    var o = '';
    if (ring) o += '<circle cx="' + rr(x) + '" cy="' + rr(y - 8) + '" r="' + rr(15 * s) + '" fill="none" stroke="#ffb072" stroke-width="2" opacity=".85"/>';
    if (look.cape) o += '<path d="M' + rr(x - 5 * s) + ',' + rr(y - 13 * s) + ' L' + rr(x + 5 * s) + ',' + rr(y - 13 * s) + ' L' + rr(x + 7 * s) + ',' + rr(y - 2 * s) + ' L' + rr(x - 7 * s) + ',' + rr(y - 2 * s) + ' Z" fill="' + look.cape + '" opacity=".9"/>';
    o += '<rect x="' + rr(x - 3.6 * s) + '" y="' + rr(y - 13 * s) + '" width="' + rr(7.2 * s) + '" height="' + rr(13 * s) + '" rx="2.4" fill="' + look.cloak + '"/>';
    o += '<rect x="' + rr(x - 5.4 * s) + '" y="' + rr(y - 11.4 * s) + '" width="' + rr(10.8 * s) + '" height="' + rr(2.6 * s) + '" rx="1.2" fill="' + (window.TMK ? window.TMK.shade(look.cloak, .78) : look.cloak) + '"/>';
    o += '<circle cx="' + rr(x) + '" cy="' + rr(y - 16 * s) + '" r="' + rr(3.4 * s) + '" fill="' + look.head + '"/>';
    if (look.weapon) o += '<line x1="' + rr(x + 5 * s) + '" y1="' + rr(y - 4 * s) + '" x2="' + rr(x + 8 * s) + '" y2="' + rr(y - 18 * s) + '" stroke="' + look.weapon + '" stroke-width="' + rr(1.8 * s) + '" stroke-linecap="round"/>';
    return o;
  }
  window.tmFigure = figure;

  /* ── 던전 한 층 만들기 ─────────────────────── */
  function floorMap(id, f) {
    var d = window.dunById2 ? dunById2(id) : null; if (!d) return null;
    if (!G.dun.maps[id]) G.dun.maps[id] = {};
    var M = G.dun.maps[id][f];
    if (M && M.v === 3) return M;
    var seed = hash(id + '#' + f + '#층');
    var rnd = rngOf(seed);
    var fi = window.floorInfo ? floorInfo(d, f) : { terrain: '돌길' };
    var terr = (d.kind || '') + ' ' + (fi.terrain || '');
    M = { v: 3, w: DW, h: DH, cells: [], rooms: [], objs: {}, seen: {}, trail: [], visits: {}, pos: [0, 0], terr: fi.terrain || '돌길', seed: seed };
    var i, j, x, y;
    for (y = 0; y < DH; y++) { M.cells.push([]); for (x = 0; x < DW; x++) M.cells[y].push(1); }
    function set(x, y, v) { if (x >= 0 && x < DW && y >= 0 && y < DH) M.cells[y][x] = v; }
    function get(x, y) { return (x < 0 || x >= DW || y < 0 || y >= DH) ? 1 : M.cells[y][x]; }

    /* 방 5~6개 */
    var want = 6 + (rnd() < .5 ? 1 : 0);
    for (i = 0; i < 60 && M.rooms.length < want; i++) {
      var rw = 2 + Math.floor(rnd() * 2), rh = 2 + Math.floor(rnd() * 2);
      var rx = 1 + Math.floor(rnd() * (DW - rw - 2)), ry = 1 + Math.floor(rnd() * (DH - rh - 2));
      var ok = true;
      M.rooms.forEach(function (r) {
        if (rx < r.x + r.w && r.x < rx + rw && ry < r.y + r.h && r.y < ry + rh) ok = false;
      });
      if (!ok) continue;
      M.rooms.push({ x: rx, y: ry, w: rw, h: rh });
      for (y = ry; y < ry + rh; y++) for (x = rx; x < rx + rw; x++) set(x, y, 0);
    }
    /* 복도로 잇기 */
    function ctr(r) { return [r.x + Math.floor(r.w / 2), r.y + Math.floor(r.h / 2)]; }
    for (i = 1; i < M.rooms.length; i++) {
      var a = ctr(M.rooms[i - 1]), b = ctr(M.rooms[i]);
      var cx = a[0], cy = a[1];
      while (cx !== b[0]) { set(cx, cy, 0); cx += cx < b[0] ? 1 : -1; }
      while (cy !== b[1]) { set(cx, cy, 0); cy += cy < b[1] ? 1 : -1; }
      set(cx, cy, 0);
    }
    /* 고리 하나 더 (막다른 길만 있으면 답답하다) */
    if (M.rooms.length > 3) {
      var a2 = ctr(M.rooms[0]), b2 = ctr(M.rooms[M.rooms.length - 1]);
      var cx2 = a2[0];
      while (cx2 !== b2[0]) { set(cx2, a2[1], 0); cx2 += cx2 < b2[0] ? 1 : -1; }
      var cy2 = a2[1];
      while (cy2 !== b2[1]) { set(b2[0], cy2, 0); cy2 += cy2 < b2[1] ? 1 : -1; }
    }
    /* 시작·내려가는 계단 */
    var start = ctr(M.rooms[0]);
    M.pos = [start[0], start[1]];
    M.objs[start[0] + ',' + start[1]] = { k: 'up' };
    var far = null, fd = -1;
    M.rooms.forEach(function (r) {
      var c = ctr(r), dd = Math.abs(c[0] - start[0]) + Math.abs(c[1] - start[1]);
      if (dd > fd) { fd = dd; far = c; }
    });
    if (far) M.objs[far[0] + ',' + far[1]] = { k: 'down' };

    /* 보물·함정·제단·수호자 */
    var pool = [];
    M.rooms.forEach(function (r) { var c = ctr(r); pool.push(c); });
    function freeSpot(r2) {
      for (var t = 0; t < 30; t++) {
        var rx2 = r2.x + Math.floor(rnd() * r2.w), ry2 = r2.y + Math.floor(rnd() * r2.h);
        var key = rx2 + ',' + ry2;
        if (!M.objs[key]) return [rx2, ry2];
      }
      return null;
    }
    for (i = 1; i < M.rooms.length; i++) {
      if (rnd() < .62) { var sp = freeSpot(M.rooms[i]); if (sp) M.objs[sp[0] + ',' + sp[1]] = { k: 'chest', open: 0 }; }
    }
    /* 물·용암 */
    var wet = /물|수중|정령의 못|하수도/.test(terr), lava = /화산|지옥|불/.test(terr);
    var pools = wet ? 3 : lava ? 2 : 0;
    for (i = 0; i < pools; i++) {
      var r3 = M.rooms[1 + Math.floor(rnd() * (M.rooms.length - 1))]; if (!r3) break;
      var pp = freeSpot(r3); if (!pp) continue;
      set(pp[0], pp[1], wet ? 2 : 3);
      if (M.objs[pp[0] + ',' + pp[1]]) delete M.objs[pp[0] + ',' + pp[1]];
    }
    /* 함정은 복도에 숨긴다 */
    var traps = 2 + Math.floor(rnd() * 2);
    for (i = 0; i < 40 && traps > 0; i++) {
      var tx = 1 + Math.floor(rnd() * (DW - 2)), ty = 1 + Math.floor(rnd() * (DH - 2));
      var key2 = tx + ',' + ty;
      var deg = (get(tx - 1, ty) === 0) + (get(tx + 1, ty) === 0) + (get(tx, ty - 1) === 0) + (get(tx, ty + 1) === 0);
      if (get(tx, ty) === 0 && deg === 2 && !M.objs[key2] && !(tx === M.pos[0] && ty === M.pos[1])) {
        M.objs[key2] = { k: 'trap', found: 0 }; traps--;
      }
    }
    /* 제단 (쉼터 층) */
    if (f % 10 === 0 && M.rooms.length > 2) {
      var r4 = M.rooms[1], ps = freeSpot(r4);
      if (ps) M.objs[ps[0] + ',' + ps[1]] = { k: 'altar' };
    }
    /* 수호자 */
    if (fi.boss) {
      var r5 = M.rooms[M.rooms.length - 1], bs = freeSpot(r5);
      if (bs) M.objs[bs[0] + ',' + bs[1]] = { k: 'boss', id: fi.boss, done: 0 };
    }
    /* 비밀문: 벽 하나 뒤에 작은 방 */
    if (M.rooms.length > 2) {
      for (i = 0; i < 40; i++) {
        var sx = 1 + Math.floor(rnd() * (DW - 2)), sy = 1 + Math.floor(rnd() * (DH - 2));
        if (get(sx, sy) !== 1) continue;
        var nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(function (v) {
          return get(sx + v[0], sy + v[1]) === 0;
        });
        if (!nb.length) continue;
        var v0 = nb[Math.floor(rnd() * nb.length)];
        var bx2 = sx + v0[0], by2 = sy + v0[1];
        if (bx2 < 1 || bx2 > DW - 2 || by2 < 1 || by2 > DH - 2) continue;
        if (get(bx2, by2) !== 1) continue;
        if (M.objs[bx2 + ',' + by2]) continue;
        set(bx2, by2, 0);
        M.objs[sx + ',' + sy] = { k: 'secret', found: 0 };
        M.objs[bx2 + ',' + by2] = { k: 'chest', open: 0, hidden: 1 };
        break;
      }
    }
    /* 배회하는 것들: 은신해서 지나가야 한다 */
    M.patrol = [];
    (function () {
      var pool = (window.REG && REG[G.place] && REG[G.place].mobs && REG[G.place].mobs.length) ? REG[G.place].mobs : ['goblin2', 'wolf'];
      var pn = fi.boss ? 1 : 2;
      for (i = 0; i < pn && M.rooms.length > 2; i++) {
        var rp = M.rooms[1 + Math.floor(rnd() * (M.rooms.length - 2))];
        var pp2 = freeSpot(rp); if (!pp2) continue;
        M.patrol.push({ x: pp2[0], y: pp2[1], dir: rnd() * 6.28, id: pool[Math.floor(rnd() * pool.length)], half: 30, len: 4.6, wait: 1 });
      }
    })();
    /* 처음 밝히는 곳 */
    M.seen[start[0] + ',' + start[1]] = 1;
    reveal(M, start[0], start[1]);
    M.trail = [[start[0], start[1]]];
    M.visits[start[0] + ',' + start[1]] = 1;
    G.dun.maps[id][f] = M;
    return M;
  }
  function reveal(M, x, y) {
    for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
      var nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= DW || ny >= DH) continue;
      if (M.cells[ny][nx] === 1) {
        var near = false;
        for (var d2 = -1; d2 <= 1 && !near; d2++) for (var d3 = -1; d3 <= 1 && !near; d3++) {
          var mx = nx + d2, my = ny + d3;
          if (mx >= 0 && my >= 0 && mx < DW && my < DH && M.cells[my][mx] !== 1) near = true;
        }
        if (near) M.seen[nx + ',' + ny] = 1;
      } else M.seen[nx + ',' + ny] = 1;
    }
  }
  function passable(M, x, y) {
    if (x < 0 || y < 0 || x >= DW || y >= DH) return false;
    var c = M.cells[y][x];
    if (c === 3) return false;
    var o = M.objs[x + ',' + y];
    if (o && o.k === 'secret' && !o.found) return false;
    return c !== 1;
  }
  function bfs(M, from, to) {
    var q = [from], prev = {}, seen = {};
    seen[from[0] + ',' + from[1]] = 1;
    var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (q.length) {
      var cur = q.shift();
      if (cur[0] === to[0] && cur[1] === to[1]) {
        var path = [cur], k = cur[0] + ',' + cur[1];
        while (prev[k]) { path.unshift(prev[k]); k = prev[k][0] + ',' + prev[k][1]; }
        return path;
      }
      for (var i = 0; i < 4; i++) {
        var nx = cur[0] + dirs[i][0], ny = cur[1] + dirs[i][1], nk = nx + ',' + ny;
        if (seen[nk] || !passable(M, nx, ny)) continue;
        seen[nk] = 1; prev[nk] = cur; q.push([nx, ny]);
      }
    }
    return null;
  }

  /* ── 던전 그림 ─────────────────────────────── */
  var DC = { floor: '#3c3730', floor2: '#464037', wall: '#1b1815', wall2: '#241f1a', water: '#1d3a4a', lava: '#7a2a18', cave: '#0e0c0a', line: '#5a5045', trail: '#ffb072', trailOld: '#7a6650', player: '#ffd9a0' };
  function drawDun(M, opt) {
    opt = opt || {};
    var k = K(), s = '';
    var W = MW, H = MH;
    var vb = '0 0 ' + W + ' ' + H;
    s += '<svg class="tmmap dmmap" viewBox="' + vb + '" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">';
    s += '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#0b0908"/>';
    // 방과 복도
    for (var y = 0; y < DH; y++) for (var x = 0; x < DW; x++) {
      var key = x + ',' + y, seen = M.seen[key];
      var px = OX + x * CS, py = OY + y * CS;
      var c = M.cells[y][x];
      if (!seen) {
        s += '<rect x="' + px + '" y="' + py + '" width="' + CS + '" height="' + CS + '" fill="#12100e"/>';
        s += '<rect x="' + px + '" y="' + py + '" width="' + CS + '" height="' + CS + '" fill="none" stroke="#1d1916" stroke-width="1"/>';
        continue;
      }
      if (c === 1) {
        s += '<rect x="' + px + '" y="' + py + '" width="' + CS + '" height="' + CS + '" fill="#2a241d"/>';
        s += '<rect x="' + (px + 2) + '" y="' + (py + 2) + '" width="' + (CS - 4) + '" height="' + (CS - 4) + '" fill="#201b15"/>';
        s += '<rect x="' + (px + 4) + '" y="' + (py + 4) + '" width="' + (CS - 8) + '" height="' + (CS - 8) + '" fill="#2a241d" opacity=".85"/>';
      } else if (c === 2) {
        s += '<rect x="' + px + '" y="' + py + '" width="' + CS + '" height="' + CS + '" fill="' + DC.water + '"/>';
        s += '<path d="M' + (px + 6) + ',' + (py + CS * .4) + ' q8,-4 16,0 q8,4 16,0" fill="none" stroke="#6fa8c0" stroke-width="1.4" opacity=".5"/>';
      } else if (c === 3) {
        s += '<rect x="' + px + '" y="' + py + '" width="' + CS + '" height="' + CS + '" fill="' + DC.lava + '"/>';
        s += '<circle cx="' + (px + CS / 2) + '" cy="' + (py + CS / 2) + '" r="7" fill="#e2712f" opacity=".55"/>';
      } else {
        s += '<rect x="' + px + '" y="' + py + '" width="' + CS + '" height="' + CS + '" fill="' + DC.floor + '"/>';
        s += '<rect x="' + (px + 1) + '" y="' + (py + 1) + '" width="' + (CS - 2) + '" height="' + (CS - 2) + '" fill="none" stroke="#241f19" stroke-width="1"/>';
        if ((x * 7 + y * 13) % 5 === 0) s += '<circle cx="' + (px + CS * .32) + '" cy="' + (py + CS * .66) + '" r="1.6" fill="#2c2721"/>';
      }
    }
    // 지나온 길
    if (M.trail && M.trail.length > 1) {
      for (var i = 1; i < M.trail.length; i++) {
        var a = M.trail[i - 1], b = M.trail[i];
        if (!M.seen[a[0] + ',' + a[1]] || !M.seen[b[0] + ',' + b[1]]) continue;
        var ax = OX + a[0] * CS + CS / 2, ay = OY + a[1] * CS + CS / 2;
        var bx = OX + b[0] * CS + CS / 2, by = OY + b[1] * CS + CS / 2;
        var old = (M.visits[b[0] + ',' + b[1]] || 0) > 1;
        s += '<line x1="' + ax + '" y1="' + ay + '" x2="' + bx + '" y2="' + by + '" stroke="' + (old ? DC.trailOld : DC.trail) + '" stroke-width="' + (old ? 3 : 4.4) + '" stroke-linecap="round" opacity="' + (old ? .55 : .9) + '"' + (old ? ' stroke-dasharray="4 4"' : '') + '/>';
      }
      // 처음 간 칸 발자국
      for (var key3 in M.visits) {
        if (M.visits[key3] !== 1 || !M.seen[key3]) continue;
        var p3 = key3.split(','), vx = OX + (+p3[0]) * CS + CS / 2, vy = OY + (+p3[1]) * CS + CS / 2;
        s += '<circle cx="' + vx + '" cy="' + vy + '" r="1.5" fill="#ffd2a0" opacity=".5"/>';
      }
    }
    // 뒤진 방
    (M.rooms || []).forEach(function (r) {
      var all = true;
      for (var yy = r.y; yy < r.y + r.h; yy++) for (var xx = r.x; xx < r.x + r.w; xx++) if (!M.seen[xx + ',' + yy]) all = false;
      if (!all) return;
      s += '<rect x="' + (OX + r.x * CS + 3) + '" y="' + (OY + r.y * CS + 3) + '" width="' + (r.w * CS - 6) + '" height="' + (r.h * CS - 6) + '" fill="#000" opacity=".12" rx="3"/>';
    });
    // 물건
    for (var ok in M.objs) {
      var o = M.objs[ok], c2 = ok.split(','), ox = OX + (+c2[0]) * CS + CS / 2, oy = OY + (+c2[1]) * CS + CS / 2;
      var vis = M.seen[ok];
      if (!vis) continue;
      if (o.k === 'trap' && !o.found) continue;
      if (o.k === 'secret' && !o.found) continue;
      if (o.k === 'chest' && o.hidden && !o.open && !o.spotted) continue;
      s += objIcon(o, ox, oy);
    }
    // 안 가 본 갈림길 표시
    for (var key4 in M.seen) {
      if (M.cells[+key4.split(',')[1]][+key4.split(',')[0]] !== 0) continue;
      var p4 = key4.split(','), cx4 = +p4[0], cy4 = +p4[1];
      var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]], exits = 0, open2 = 0;
      for (var d4 = 0; d4 < 4; d4++) {
        var nx4 = cx4 + dirs[d4][0], ny4 = cy4 + dirs[d4][1];
        if (nx4 < 0 || ny4 < 0 || nx4 >= DW || ny4 >= DH) continue;
        if (M.cells[ny4][nx4] === 1) continue;
        exits++;
        if (!M.visits[nx4 + ',' + ny4]) open2++;
      }
      if (open2 > 0 && M.visits[key4]) s += '<circle cx="' + (OX + cx4 * CS + CS / 2) + '" cy="' + (OY + cy4 * CS + CS / 2) + '" r="3" fill="#9ad0e6" opacity=".55"/>';
      if (exits === 1 && M.visits[key4]) s += '<circle cx="' + (OX + cx4 * CS + CS - 6) + '" cy="' + (OY + cy4 * CS + CS - 6) + '" r="2.2" fill="#7a6650" opacity=".7"/>';
    }
    // 등불 빛
    if (!opt.nome) {
      s += '<circle cx="' + (OX + M.pos[0] * CS + CS / 2) + '" cy="' + (OY + M.pos[1] * CS + CS / 2) + '" r="52" fill="#ffb072" opacity=".07"/>';
    }
    // 배회하는 것들: 시야 부채꼴
    if (opt.patrol !== 0 && M.patrol && M.patrol.length) {
      M.patrol.forEach(function (p, i) {
        var px3 = OX + p.x * CS + CS / 2, py3 = OY + p.y * CS + CS / 2;
        var len = p.len * CS;
        if (window.SNK) s += SNK.cone(px3, py3, p.dir, p.half, len, '#d8764a', .2);
        s += '<g class="dunpatrol" data-i="' + i + '" transform="translate(' + px3 + ',' + py3 + ')">' +
          '<circle cx="0" cy="0" r="' + (CS * .34) + '" fill="#4a231c" stroke="#a85040" stroke-width="1"/>' +
          '<circle cx="' + (-CS * .1) + '" cy="' + (-CS * .1) + '" r="1" fill="#ffcf6a"/>' +
          '<circle cx="' + (CS * .1) + '" cy="' + (-CS * .1) + '" r="1" fill="#ffcf6a"/></g>';
      });
    }
    // 내 모습
    if (!opt.nome) {
      var px2 = OX + M.pos[0] * CS + CS / 2, py2 = OY + M.pos[1] * CS + CS - 6;
      s += figure(px2, py2, 0.92, opt.look || lookOf(), true);
    }
    s += '</svg>';
    return s;
  }
  function objIcon(o, x, y) {
    var s = '';
    if (o.k === 'down') {
      s += '<rect x="' + (x - 13) + '" y="' + (y - 11) + '" width="26" height="22" rx="3" fill="#241f19" stroke="#7a5b41"/>';
      for (var i = 0; i < 3; i++) s += '<rect x="' + (x - 8 + i * 2) + '" y="' + (y - 6 + i * 4) + '" width="' + (16 - i * 4) + '" height="2.6" fill="#c9a45a"/>';
    } else if (o.k === 'up') {
      s += '<rect x="' + (x - 13) + '" y="' + (y - 11) + '" width="26" height="22" rx="3" fill="#241f19" stroke="#7a5b41"/>';
      for (var j = 0; j < 3; j++) s += '<rect x="' + (x - 2 + j * 2) + '" y="' + (y + 2 - j * 4) + '" width="' + (6 + j * 4) + '" height="2.6" fill="#c9a45a"/>';
    } else if (o.k === 'chest') {
      s += '<rect x="' + (x - 9) + '" y="' + (y - 6) + '" width="18" height="12" rx="2" fill="' + (o.open ? '#4a3a28' : '#8a6a3a') + '" stroke="#d9b168"/>';
      s += '<rect x="' + (x - 9) + '" y="' + (y - 6) + '" width="18" height="4" rx="1.5" fill="#b8892f"/>';
      if (!o.open) s += '<circle cx="' + x + '" cy="' + (y + 1) + '" r="1.8" fill="#ffe6a8"/>';
    } else if (o.k === 'trap') {
      s += '<path d="M' + (x - 7) + ',' + (y - 7) + ' L' + (x + 7) + ',' + (y + 7) + ' M' + (x + 7) + ',' + (y - 7) + ' L' + (x - 7) + ',' + (y + 7) + '" stroke="' + (o.found === 2 ? '#d1655a' : '#c9a45a') + '" stroke-width="2" stroke-linecap="round"/>';
    } else if (o.k === 'altar') {
      s += '<circle cx="' + x + '" cy="' + y + '" r="10" fill="#2a2118" stroke="#d9b168"/>';
      s += '<path d="M' + x + ',' + (y - 6) + ' q5,6 0,12 q-5,-6 0,-12z" fill="#e67a3c"/>';
    } else if (o.k === 'boss') {
      s += '<circle cx="' + x + '" cy="' + y + '" r="12" fill="#2a1210" stroke="#c8564a" stroke-width="1.6" opacity="' + (o.done ? .4 : 1) + '"/>';
      s += '<path d="M' + (x - 5) + ',' + (y - 4) + ' l3,8 l2,-5 l2,5 l3,-8" stroke="' + (o.done ? '#8a6a5a' : '#d1655a') + '" stroke-width="1.8" fill="none"/>';
    } else if (o.k === 'secret') {
      s += '<rect x="' + (x - 10) + '" y="' + (y - 12) + '" width="20" height="24" fill="none" stroke="#9ad0e6" stroke-width="1.6" stroke-dasharray="4 3"/>';
    }
    return s;
  }

  /* ── 던전 화면 ─────────────────────────────── */
  function renderDun(sc) {
    dunInit();
    var d = dunById2(G.dun.cur);
    if (!d) { go('world'); return; }
    var f = G.dun.floor, fi = floorInfo(d, f);
    var M = floorMap(d.id, f);
    if (!M) { go('world'); return; }
    if (UI.mapOpen === undefined) UI.mapOpen = (G.settings.mapOn !== 0);
    var open = UI.mapOpen !== 0;
    var look = lookOf();
    var here = M.objs[M.pos[0] + ',' + M.pos[1]] || {};
    var hereName = here.k === 'down' ? '내려가는 계단' : here.k === 'up' ? '올라오는 계단' : here.k === 'chest' ? '보물상자' : here.k === 'altar' ? '제단' : here.k === 'boss' ? '수호자의 방' : here.k === 'trap' ? '함정' : '돌바닥';
    var html = '<div class="pad" style="padding-bottom:6px">' +
      '<div class="row between"><div class="grow"><div class="actline">' + es(d.kind) + ' · ' + f + '층</div>' +
      '<h2 style="font-size:20px;color:var(--gold3);margin-top:2px">' + es(d.name) + '</h2>' +
      '<div class="small">' + es(fi.name) + ' · 지금 ' + es(hereName) + '</div></div>' +
      '<div class="small" style="text-align:right">등불 ' + G.dun.light + '<br>식량 ' + G.dun.food + '</div></div>' +
      '</div>' +
      ((window.tmSceneBg) ? window.tmSceneBg('dungeon', d.name) : '<div style="height:6px"></div>') +
      '<div class="pad" style="padding-top:4px"><div class="tmseg"><button class="pill ' + (open ? 'gold' : '') + '" onclick="A(\'tmMapOn\',1)">지도 펼침</button>' +
      '<button class="pill ' + (open ? '' : 'gold') + '" onclick="A(\'tmMapOn\',0)">지도 접기</button></div></div>' +
      (open ? '<div class="tmwrap dmwrap"><div id="tmMap">' + drawDun(M, { look: look }) + '</div></div>' +
        '<div class="tmctrl"><button onclick="A(\'dmZoom\',1)">확대</button><button onclick="A(\'dmZoom\',-1)">축소</button>' +
        '<button onclick="A(\'dmZoom\',0)">전체 보기</button><span class="small">' + Math.round((UI.dmZoom || 1) * 10) / 10 + '배</span></div>' +
        '<div class="small" style="padding:6px 14px 0">짚은 칸으로 걸어간다 · 밝힌 곳은 남는다 · 주황 선이 처음 간 길, 점선이 되돌아온 길</div>'
        : '') +
      '<div class="pad" style="padding-top:10px">' +
      '<div class="row" style="gap:6px;flex-wrap:wrap"><span class="pill">등불 ' + G.dun.light + '</span><span class="pill">식량 ' + G.dun.food + '</span>' +
      '<span class="pill">' + (fi.boss ? '우두머리' : '위험 ' + fi.danger) + '</span>' +
      '<span class="pill ' + (M.trail.length > 2 ? '' : 'hot') + '">걸은 칸 ' + Object.keys(M.visits).length + '</span></div>' +
      (window.SNK ? SNK.hud() : '') +
      '<div class="dpad mt10"><button class="btn" onclick="A(\'dunMove\',0,-1)">▲</button>' +
      '<button class="btn" onclick="A(\'dunMove\',-1,0)">◀</button>' +
      '<button class="btn" onclick="A(\'dunSearch2\')">수색</button>' +
      '<button class="btn" onclick="A(\'dunMove\',1,0)">▶</button>' +
      '<button class="btn" onclick="A(\'dunMove\',0,1)">▼</button></div>' +
      '<div class="grid2 mt10"><button class="btn ember" onclick="A(\'dunNext2\')">내려간다</button><button class="btn" onclick="A(\'dunUp2\')">올라간다</button></div>' +
      '<div class="grid2 mt6"><button class="btn" onclick="A(\'dunRest2\')">쉼터</button><button class="btn" onclick="A(\'dunBuyLight\')">등불·식량 채우기</button></div>' +
      '<button class="btn ghost wide mt10" onclick="A(\'dunReturn\')">귀환한다</button>' +
      '<div class="small mt10">' + (d.endless ? '끝없는 던전 · 지금 ' + G.dun.endlessBest + '층까지 갔다' : d.floors + '층까지 있다') + ' · 10층마다 쉼터</div>' +
      '<button class="btn ghost wide mt10" onclick="go(\'world\')">던전 목록으로</button></div>';
    sc.innerHTML = html;
  }

  VIEWS.dun2 = renderDun;

  /* ── 걷기 ─────────────────────────────────── */
  function patrolStep(M) {
    if (!M.patrol || !window.SNK) return null;
    var sn = SNK.st();
    // 배회: 조금씩 돌거나 한 칸 움직인다
    M.patrol.forEach(function (p) {
      p.dir += (Math.random() - .5) * 1.4;
      if (Math.random() < .35) {
        var d = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(Math.random() * 4)];
        if (passable(M, p.x + d[0], p.y + d[1])) { p.x += d[0]; p.y += d[1]; }
      }
    });
    var r = SNK.step(.5, sn.on ? .6 : 0, true, { threshold: .55 });
    if (r && r.caught) return { id: M.patrol[0].id, gauge: 1 };
    for (var i = 0; i < M.patrol.length; i++) {
      var p = M.patrol[i];
      var s = SNK.sees(p.x + .5, p.y + .5, p.dir, p.half, p.len, { px: M.pos[0] + .5, py: M.pos[1] + .5, cover: sn.on ? .7 : 0 });
      if (!s.seen) continue;
      if (sn.on && s.d > 2.2) continue;
      return { id: p.id, dist: s.d };
    }
    return null;
  }
  function afterMove(M) {
    var hit = patrolStep(M);
    if (!hit) return 0;
    SNK.st().on = 0; SNK.st().g = .1;
    SNK.caught(hit.id, { back: 'dun2', name: (window.MON && MON[hit.id] && MON[hit.id].name) || '무엇인가' });
    return 1;
  }
  function stepTo(M, x, y) {
    var path = bfs(M, M.pos, [x, y]);
    if (!path || path.length < 2) return false;
    var d = dunById2(G.dun.cur), fi = floorInfo(d, G.dun.floor);
    for (var i = 1; i < path.length; i++) {
      var nx = path[i][0], ny = path[i][1], key = nx + ',' + ny;
      M.pos = [nx, ny];
      M.visits[key] = (M.visits[key] || 0) + 1;
      M.trail.push([nx, ny]);
      reveal(M, nx, ny);
      var o = M.objs[key];
      if (o && o.k === 'trap' && !o.found) {
        var sense = (G.level || 1) + (G.stats.haggles || 0);
        if (chance(cl(.25 + sense * .02, .2, .7))) { o.found = 1; toast('함정을 알아챘다 · ' + fi.trap); }
        else {
          o.found = 2; var dmg = 5 + Math.floor(fi.danger * 2);
          G.hp = Math.max(1, G.hp - dmg);
          toast('함정을 밟았다 · ' + fi.trap + ' · 체력 -' + dmg);
          break;
        }
      }
      if (o && o.k === 'chest' && !o.open) { break; }
    }
    G.dun.light = Math.max(0, G.dun.light - 1);
    if (G.dun.light <= 0) toast('불이 꺼졌다 · 더 어두워졌다');
    autoSave();
    return true;
  }
  ACT.dunMove = function (dx, dy) {
    dunInit();
    var d = dunById2(G.dun.cur); if (!d) { go('hub'); return; }
    var M = floorMap(d.id, G.dun.floor);
    var nx = M.pos[0] + dx, ny = M.pos[1] + dy;
    if (!passable(M, nx, ny)) { toast('거기로는 갈 수 없다'); return; }
    var key = nx + ',' + ny;
    if (M.objs[key] && M.objs[key].k === 'trap' && !M.objs[key].found) { /* 함정은 밟아야 안다 */ }
    stepTo(M, nx, ny);
    if (afterMove(M)) return;
    var o = M.objs[key];
    if (o && o.k === 'boss' && !o.done) { startBattle(o.id, { boss: 1, back: 'dun2' }); return; }
    if (o && o.k === 'chest' && !o.open) { openChest(M, key, o); return; }
    render();
  };
  ACT.dmGo = function (x, y) {
    dunInit();
    var d = dunById2(G.dun.cur); if (!d) return;
    var M = floorMap(d.id, G.dun.floor);
    if (!M.seen[x + ',' + y]) { toast('아직 보이지 않는 곳이다'); return; }
    if (!passable(M, x, y)) { toast('벽이다'); return; }
    var key = x + ',' + y, o = M.objs[key];
    if (o && o.k === 'trap' && o.found === 2) { /* 지나간 함정 */ }
    if (!stepTo(M, x, y)) { toast('길이 없다'); return; }
    if (afterMove(M)) return;
    if (o && o.k === 'boss' && !o.done) { startBattle(o.id, { boss: 1, back: 'dun2' }); return; }
    if (o && o.k === 'chest' && !o.open) { openChest(M, key, o); return; }
    render();
  };
  function openChest(M, key, o) {
    o.open = 1;
    var got = [];
    if (chance(.45)) { var g = 20 + rnd(60); gold(g); got.push(g + '금화'); }
    if (chance(.7)) { var it = pick(['ore', 'silver', 'potion', 'boneash', 'herb']); addItem(it, 1); got.push(itemName(it)); }
    if (chance(.2)) { var it2 = pick(['c9', 'c10', 'w11', 'a9']); if (ITEMS[it2]) { addItem(it2, 1); got.push(itemName(it2)); } }
    modal('<h3>보물상자</h3><p class="lead">' + (got.length ? got.join(' · ') : '빈 상자였다.') + '</p>' +
      '<button class="btn gold wide mt10" onclick="closeModal();render()">좋다</button>');
  }
  ACT.dmZoom = function (d) {
    if (!d) UI.dmZoom = 1;
    else UI.dmZoom = cl(Math.round(((UI.dmZoom || 1) + d * 0.5) * 10) / 10, 1, 2.4);
    render();
  };
  ACT.dmSearch = function () {
    var d = dunById2(G.dun.cur); if (!d) return;
    var M = floorMap(d.id, G.dun.floor);
    var found = 0;
    for (var key in M.objs) {
      var p = key.split(','), dx = Math.abs(+p[0] - M.pos[0]), dy = Math.abs(+p[1] - M.pos[1]);
      if (dx + dy > 2) continue;
      var o = M.objs[key];
      if ((o.k === 'secret' || o.k === 'trap' || (o.k === 'chest' && o.hidden)) && !o.found && !o.open) {
        if (o.k === 'secret' && o.found) continue;
        o.found = 1; if (o.k === 'chest') o.spotted = 1; found++;
      }
    }
    advance(1);
    toast(found ? '숨은 것을 ' + found + '개 찾았다' : '별다른 것이 없다');
    render();
  };
  ACT.dunNext2 = function () {
    dunInit();
    var d = dunById2(G.dun.cur); if (!d) return;
    var M = floorMap(d.id, G.dun.floor);
    var o = M.objs[M.pos[0] + ',' + M.pos[1]];
    if (!o || o.k !== 'down') { toast('여기엔 내려가는 계단이 없다 · 지도에서 계단을 찾자'); return; }
    if (!d.endless && G.dun.floor >= d.floors) { toast('던전의 끝이다'); return; }
    G.dun.floor++;
    if (G.dun.floor > (G.dun.best[d.id] || 0)) G.dun.best[d.id] = G.dun.floor;
    if (d.endless && G.dun.floor > G.dun.endlessBest) G.dun.endlessBest = G.dun.floor;
    floorMap(d.id, G.dun.floor);
    G.dun.food = Math.max(0, G.dun.food - 1);
    if (G.dun.food <= 0) { G.hp = Math.max(1, G.hp - 5); toast('배가 고프다'); }
    autoSave(); render();
  };
  ACT.dunUp2 = function () {
    dunInit();
    var d = dunById2(G.dun.cur); if (!d) return;
    var M = floorMap(d.id, G.dun.floor);
    var o = M.objs[M.pos[0] + ',' + M.pos[1]];
    if (!o || o.k !== 'up') { toast('여기엔 올라가는 계단이 없다'); return; }
    if (G.dun.floor <= 1) { toast('여기가 첫 층이다'); return; }
    G.dun.floor--;
    floorMap(d.id, G.dun.floor);
    autoSave(); render();
  };

  /* ── 사냥터 지도 ───────────────────────────── */
  var TERR = {
    forest: { g: '#3c4a26', g2: '#46582c', t: 'tree' }, swamp: { g: '#3a4030', g2: '#454b34', t: 'reed' },
    plains: { g: '#4a5238', g2: '#565e40', t: 'grass' }, peaks: { g: '#5c6670', g2: '#6a747e', t: 'pine' },
    coast: { g: '#5a5442', g2: '#6a624c', t: 'rock' }, lake: { g: '#2e3a34', g2: '#38443c', t: 'reed' },
    canyon: { g: '#4a4038', g2: '#524639', t: 'rock' }, ruins: { g: '#454238', g2: '#4e4a3e', t: 'rock' },
    tomb: { g: '#33302a', g2: '#3b3830', t: 'rock' }, tower: { g: '#3a352e', g2: '#443e35', t: 'rock' },
    temple: { g: '#4a3e36', g2: '#544438', t: 'rock' }, fortress: { g: '#3a3530', g2: '#423c34', t: 'rock' },
    village: { g: '#3a3a24', g2: '#44421f', t: 'tree' }, port: { g: '#4a4438', g2: '#54503f', t: 'rock' },
    capital: { g: '#4e4a40', g2: '#585446', t: 'tree' }, domain: { g: '#4a4030', g2: '#544634', t: 'tree' }
  };
  function huntMap(region) {
    var r = REG[region]; if (!r) return null;
    if (!G.huntMaps) G.huntMaps = {};
    if (G.huntMaps[region] && G.huntMaps[region].v === 2) return G.huntMaps[region];
    var rnd = rngOf(hash('hunt|' + region)), m = { v: 2, region: region, spots: [], trail: [], pos: null, seen: {} };
    var W = 360, H = 330;
    var t = TERR[region] || TERR.plains;
    m.terr = t;
    // 물웅덩이
    m.water = [];
    if (r.fish || /port|coast|swamp|lake/.test(region)) {
      m.water.push({ x: 30 + rnd() * 60, y: 210 + rnd() * 60, rx: 40 + rnd() * 26, ry: 22 + rnd() * 12 });
      if (region === 'coast' || region === 'port') m.water.push({ x: 300, y: 120, rx: 70, ry: 90 });
    }
    // 몬스터·사냥감 자리
    var mobs = (r.mobs || []).slice(0, 3), hunts = (r.hunts || []).slice(0, 2), wild = (r.wild || []).slice(0, 1);
    m.spots = [];
    var spots = [[70, 80], [270, 70], [190, 150], [300, 240], [60, 250], [230, 290], [120, 200], [320, 160]];
    var idx = 0;
    mobs.forEach(function (id) { var p = spots[idx++]; m.spots.push({ k: 'mob', id: id, x: p[0], y: p[1] }); });
    hunts.forEach(function (id) { var p = spots[idx++]; m.spots.push({ k: 'hunt', id: id, x: p[0], y: p[1] }); });
    wild.forEach(function (id) { var p = spots[idx++]; m.spots.push({ k: 'wild', id: id, x: p[0], y: p[1] }); });
    // 자원
    var gathers = r.gathers || {};
    if (gathers.herb) m.spots.push({ k: 'herb', x: 90, y: 300 });
    if (gathers.wood) m.spots.push({ k: 'wood', x: 300, y: 60 });
    if (gathers.ore || gathers.stone) m.spots.push({ k: 'ore', x: 40, y: 160 });
    if (gathers.food) m.spots.push({ k: 'food', x: 200, y: 250 });
    // 굴·은신처
    m.spots.push({ k: 'lair', x: 330, y: 300 });
    // 나무·바위
    m.props = [];
    for (var i = 0; i < 14; i++) m.props.push({ k: t.t, x: 14 + rnd() * 330, y: 26 + rnd() * 280 });
    for (var j = 0; j < 5; j++) m.props.push({ k: 'rock', x: 14 + rnd() * 330, y: 40 + rnd() * 270 });
    m.pos = [180, 315];
    G.huntMaps[region] = m;
    return m;
  }
  function drawHunt(m) {
    var k = K(), s = '', W = 360, H = 330;
    var band = k ? k.bandNow() : 'day';
    var night = band === 'night';
    var g = night ? k.shade(m.terr.g, .55) : m.terr.g;
    var g2 = night ? k.shade(m.terr.g2, .55) : m.terr.g2;
    s += '<svg class="tmmap hmmap" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">';
    s += '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="' + g + '"/>';
    for (var i = 0; i < 8; i++) s += '<ellipse cx="' + (30 + (i * 47 % 300)) + '" cy="' + (40 + (i * 71 % 250)) + '" rx="' + (26 + i * 3) + '" ry="' + (14 + i * 2) + '" fill="' + g2 + '" opacity=".55"/>';
    // 물
    (m.water || []).forEach(function (w) {
      s += '<ellipse cx="' + w.x + '" cy="' + w.y + '" rx="' + w.rx + '" ry="' + w.ry + '" fill="' + (night ? '#162a34' : '#1d3a48') + '"/>';
      s += '<ellipse cx="' + (w.x - 6) + '" cy="' + (w.y - 4) + '" rx="' + (w.rx * .5) + '" ry="' + (w.ry * .38) + '" fill="#3a6a80" opacity=".35"/>';
    });
    // 길
    s += '<path d="M40,320 Q120,260 180,200 T320,60" fill="none" stroke="' + (night ? '#3a3126' : '#6a5535') + '" stroke-width="12" opacity=".55"/>';
    // 나무·바위
    (m.props || []).forEach(function (p) {
      if (p.k === 'tree') s += '<circle cx="' + p.x + '" cy="' + (p.y - 8) + '" r="10" fill="' + (night ? '#16260f' : '#2f4a2a') + '"/><line x1="' + p.x + '" y1="' + p.y + '" x2="' + p.x + '" y2="' + (p.y - 6) + '" stroke="#4a3524" stroke-width="2.6"/>';
      else if (p.k === 'pine') s += '<polygon points="' + p.x + ',' + (p.y - 26) + ' ' + (p.x + 9) + ',' + p.y + ' ' + (p.x - 9) + ',' + p.y + '" fill="' + (night ? '    #14261e' : '#24402c') + '"/>';
      else if (p.k === 'reed') s += '<path d="M' + p.x + ',' + p.y + ' q3,-12 1,-20 M' + (p.x + 4) + ',' + p.y + ' q-3,-10 0,-18" stroke="' + (night ? '#3a4222' : '#5a6a2e') + '" stroke-width="2" fill="none"/>';
      else s += '<polygon points="' + p.x + ',' + (p.y + 6) + ' ' + (p.x + 4) + ',' + (p.y - 6) + ' ' + (p.x + 12) + ',' + (p.y - 4) + ' ' + (p.x + 14) + ',' + p.y + '" fill="' + (night ? '#3a3a38' : '#6a6055') + '"/>';
    });
    // 사냥터 자리
    (m.spots || []).forEach(function (p) {
      var key = p.k + p.x;
      var label = '';
      if (p.k === 'mob') label = MON[p.id] ? MON[p.id].name : '몬스터';
      else if (p.k === 'hunt') label = MON[p.id] ? MON[p.id].name : '사냥감';
      else if (p.k === 'wild') label = MON[p.id] ? MON[p.id].name : '야생 동물';
      else if (p.k === 'herb') label = '약초밭';
      else if (p.k === 'wood') label = '벌목터';
      else if (p.k === 'ore') label = '바위·광맥';
      else if (p.k === 'food') label = '열매·먹을 것';
      else if (p.k === 'lair') label = '굴';
      s += '<g onclick="A(\'hmTap\',\'' + p.k + '\',\'' + p.id + '\')" style="cursor:pointer">';
      var bw = p.k === 'mob' || p.k === 'hunt' || p.k === 'wild' ? 30 : 26;
      s += '<rect x="' + (p.x - bw / 2 - 6) + '" y="' + (p.y - 24) + '" width="' + (bw + 12) + '" height="48" fill="rgba(0,0,0,.001)"/>';
      if (p.k === 'mob' || p.k === 'hunt' || p.k === 'wild') {
        s += '<circle cx="' + p.x + '" cy="' + (p.y - 6) + '" r="' + (p.k === 'mob' ? 11 : 9) + '" fill="#2a1612" stroke="' + (p.k === 'hunt' ? '#c9a45a' : '#c8564a') + '"/>';
        s += '<circle cx="' + (p.x - 3) + '" cy="' + (p.y - 8) + '" r="1.8" fill="#ffd9a0"/><circle cx="' + (p.x + 3) + '" cy="' + (p.y - 8) + '" r="1.8" fill="#ffd9a0"/>';
      } else if (p.k === 'lair') {
        s += '<path d="M' + (p.x - 16) + ',' + p.y + ' q0,-22 16,-22 q16,0 16,22 z" fill="#15100c" stroke="#5a4a34"/>';
      } else {
        s += '<circle cx="' + p.x + '" cy="' + (p.y - 4) + '" r="10" fill="#241f18" stroke="#8a7a5a"/>';
        s += '<text x="' + p.x + '" y="' + (p.y + 1) + '" text-anchor="middle" font-size="10" fill="#d9b168" font-weight="700">' + (p.k === 'herb' ? '풀' : p.k === 'wood' ? '나무' : p.k === 'ore' ? '돌' : '열매') + '</text>';
      }
      // 이름표
      var tw = label.length * 9.4;
      s += '<rect x="' + (p.x - tw / 2 - 4) + '" y="' + (p.y + 8) + '" width="' + (tw + 8) + '" height="14" rx="3" fill="rgba(14,10,7,.66)"/>';
      s += '<text x="' + p.x + '" y="' + (p.y + 19) + '" text-anchor="middle" font-size="9.8" font-weight="700" fill="#f3e3c4">' + esc2(label) + '</text>';
      s += '</g>';
    });
    // 내 모습
    var pos = (m.pos || [180, 315]);
    s += figure(pos[0], pos[1], 1.05, lookOf(), true);
    // 밤 어둠
    if (night) s += '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#0a1428" opacity=".28"/>';
    if (G.weather === '비') { for (var r2 = 0; r2 < 18; r2++) s += '<line x1="' + (r2 * 23 % 350) + '" y1="' + (r2 * 37 % 300) + '" x2="' + (r2 * 23 % 350 - 5) + '" y2="' + (r2 * 37 % 300 + 12) + '" stroke="#bcd8e8" stroke-width="1" opacity=".25"/>'; }
    s += '</svg>';
    return s;
  }
  function esc2(x) { return String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  ACT.hmTap = function (kind, id) {
    var region = G.place;
    if (kind === 'mob') { startBattle(id, { back: 'hunt' }); return; }
    if (kind === 'hunt') { startBattle(id, { hunt: 1, mode: 'hunt', back: 'hunt' }); return; }
    if (kind === 'wild') { go('tame'); return; }
    if (kind === 'herb') { ACT.gather('herb'); render(); return; }
    if (kind === 'wood') { ACT.gather('wood'); render(); return; }
    if (kind === 'ore') { ACT.gather('ore'); render(); return; }
    if (kind === 'food') { ACT.gather('food'); render(); return; }
    if (kind === 'lair') {
      var m = huntMap(region);
      modal('<h3>굴</h3><p class="lead">바위 밑에 뚫린 굴이다. 안에서 짐승 냄새가 난다.</p>' +
        '<div class="grid2 mt10"><button class="btn" onclick="closeModal();go(\'fight\')">들어가 본다</button>' +
        '<button class="btn ghost" onclick="closeModal()">나간다</button></div>');
      return;
    }
  };
  var huntOld = VIEWS.hunt;
  VIEWS.hunt = function (sc) {
    var region = G.place;
    if (!REG[region] || !TERR[region]) { if (huntOld) huntOld(sc); return; }
    if ((UI.tmTab || '그림 지도') === '글 목록') {
      if (huntOld) huntOld(sc);
      sc.innerHTML = '<div class="pad" style="padding-bottom:0"><div class="tmseg">' +
        '<button class="pill" onclick="A(\'tmTab\',\'그림 지도\')">그림 지도</button>' +
        '<button class="pill gold" onclick="A(\'tmTab\',\'글 목록\')">글 목록</button></div></div>' + sc.innerHTML;
      return;
    }
    var m = huntMap(region), r = REG[region];
    var spots = (m.spots || []).filter(function (p) { return p.k === 'mob' || p.k === 'hunt' || p.k === 'wild'; });
    sc.innerHTML = '<div class="pad" style="padding-bottom:6px">' +
      '<div class="actline">사냥터 · ' + esc2(r.name) + '</div>' +
      '<h2 style="font-size:20px;color:var(--gold3);margin-top:2px">' + esc2(r.name) + ' 들</h2>' +
      '<div class="small">' + G.day + '일째 · ' + (isNight() ? '밤' : '낮') + ' · ' + G.weather + ' · 짐승 ' + spots.length + '자리</div>' +
      ((window.tmSceneBg) ? window.tmSceneBg(/forest|swamp|lake/.test(region) ? 'forest' : /coast|port/.test(region) ? 'port' : /canyon|peaks/.test(region) ? 'canyon' : 'village', r.name + ' 들') : '') +
      '<div class="tmseg"><button class="pill gold" onclick="A(\'tmTab\',\'그림 지도\')">그림 지도</button>' +
      '<button class="pill" onclick="A(\'tmTab\',\'글 목록\')">글 목록</button></div></div>' +
      '<div class="tmwrap"><div id="tmMap">' + drawHunt(m) + '</div></div>' +
      '<div class="small" style="padding:6px 14px 0">짐승을 짚으면 사냥이 시작된다. 약초밭·광맥도 짚으면 캔다.</div>' +
      '<div class="pad"><div class="tmpeople">' + spots.map(function (p) {
        return '<button class="tmchip" onclick="A(\'hmTap\',\'' + p.k + '\',\'' + p.id + '\')">' + esc2(MON[p.id] ? MON[p.id].name : '짐승') + '<i>' + (p.k === 'hunt' ? '사냥감' : p.k === 'wild' ? '야생' : '몬스터') + '</i></button>';
      }).join('') + '</div>' +
      '<div class="grid2 mt10"><button class="btn" onclick="go(\'fight\')">몬스터 목록</button><button class="btn" onclick="go(\'region\')">마을로</button></div></div>';
  };

  // 그림 지도에서 칸을 짚어 걷기 (던전·사냥터 공통)
  ACT.dmTap = function (x, y) { ACT.dmGo(x, y); };

  window.dunFloorMap = floorMap;
  window.huntMapOf = huntMap;
  window.drawDunMap = drawDun;
  window.drawHuntMap = drawHunt;

  /* 던전 지도는 들어가면 켜져 있다 */
  var oldDunEnter = ACT.dunEnter;
  ACT.dunEnter = function (id) {
    G.settings = G.settings || {}; G.settings.mapOn = 1; UI.mapOpen = 1;
    if (oldDunEnter) oldDunEnter(id);
  };
})();
