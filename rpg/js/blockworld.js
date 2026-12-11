/* ── 블록 세계: 광산 파기 · 들판 걷기 ─────────────────────────
   칸을 골라 파고, 쌓고, 길을 뚫는다. 돌·흙·자갈·모래·점토·석탄·
   철·구리·은·금·보석·마정석·지하수·용암·가스·암반이 깊이에 따라
   나온다. 도구 단계가 낮으면 캘 수 없다. 천장을 받치지 않으면
   무너지고, 물을 만나면 차오르고, 용암을 잘못 뚫으면 불이 오른다.
   들판에서도 같은 규칙으로 나무를 베고 집을 쌓고 밭을 일군다. */
(function () {
  'use strict';

  /* ── 블록 ─────────────────────────────────── */
  var B = {
    air: { n: '빈 곳', c: '#1c1712', c2: '#241e18', t: 0 },
    dirt: { n: '흙', c: '#6b4a2f', c2: '#7d5735', t: 0, drop: 'dirt', hard: 1 },
    grass: { n: '풀', c: '#3c5a34', c2: '#4a6b3c', t: 0, drop: 'dirt', hard: 1 },
    gravel: { n: '자갈', c: '#6a6660', c2: '#7b766e', t: 0, drop: 'gravel', hard: 1 },
    sand: { n: '모래', c: '#a89a72', c2: '#bcae84', t: 0, drop: 'sand', hard: 1 },
    clay: { n: '점토', c: '#8a6a5a', c2: '#9c7a66', t: 0, drop: 'clay', hard: 1 },
    stone: { n: '돌', c: '#5a5a62', c2: '#6c6c76', t: 1, drop: 'stone', hard: 2 },
    coal: { n: '석탄', c: '#3a3a3e', c2: '#4a4a50', t: 1, drop: 'coal', hard: 2, ore: '#141416' },
    copper: { n: '구리', c: '#8a5a3a', c2: '#a06a44', t: 2, drop: 'copper', hard: 3, ore: '#c87a48' },
    iron: { n: '철', c: '#6a6a72', c2: '#7c7c86', t: 2, drop: 'ore', hard: 3, ore: '#a8b0b8' },
    silver: { n: '은', c: '#7a828c', c2: '#8c96a2', t: 3, drop: 'silver', hard: 4, ore: '#d8e2ea' },
    gold: { n: '금', c: '#8a7a4a', c2: '#a08a52', t: 3, drop: 'goldore', hard: 5, ore: '#e8c85a' },
    gem: { n: '보석', c: '#5a4a72', c2: '#6c5a86', t: 4, drop: 'crystal', hard: 6, ore: '#a88ae8' },
    manastone: { n: '마정석', c: '#3a5a6a', c2: '#46708a', t: 4, drop: 'heartstone', hard: 7, ore: '#7ae0ff' },
    bedrock: { n: '단단한 암반', c: '#2a2a2e', c2: '#34343a', t: 99, hard: 99 },
    water: { n: '지하수', c: '#2b5a7a', c2: '#357096', t: 0, water: 1 },
    lava: { n: '용암', c: '#a8401e', c2: '#d4602a', t: 0, lava: 1 },
    gas: { n: '독가스', c: '#3f5a3a', c2: '#4d6e46', t: 0, gas: 1 },
    beam: { n: '받침 기둥', c: '#7a5a34', c2: '#8c6a3e', t: 0, beam: 1, solid: 1 },
    drain: { n: '배수로', c: '#3a4a52', c2: '#46606a', t: 0, drain: 1 },
    seal: { n: '차단벽', c: '#4a4238', c2: '#5a5044', t: 0, seal: 1, solid: 1 },
    house: { n: '집', c: '#8a5a3a', c2: '#a06a44', t: 0, solid: 1, house: 1 },
    door: { n: '문', c: '#c9a15a', c2: '#d8b06a', t: 0, door: 1 },
    torch: { n: '횃불', c: '#e8a23c', c2: '#ffc060', t: 0, torch: 1 },
    farm: { n: '밭', c: '#6a4f2c', c2: '#7a5c34', t: 0, farm: 1 },
    tree: { n: '나무', c: '#2f4a26', c2: '#3c5c30', t: 0, tree: 1, solid: 1, drop: 'wood', hard: 2 },
    pine: { n: '소나무', c: '#243a22', c2: '#2e4a2a', t: 0, tree: 1, solid: 1, drop: 'wood', hard: 2 },
    reed: { n: '갈대', c: '#5a6a34', c2: '#6a7c40', t: 0, drop: 'reed', hard: 1 },
    rubble: { n: '무너진 돌', c: '#4a4a4e', c2: '#565660', t: 1, drop: 'stone', hard: 2 },
    bridge: { n: '다리', c: '#7a5a38', c2: '#8c6a42', t: 0 },
    boat: { n: '배', c: '#6a4a2c', c2: '#7c5834', t: 0 }
  };
  var MAT = { dirt: '흙', gravel: '자갈', sand: '모래', clay: '점토', stone: '석재', coal: '석탄', copper: '구리광', ore: '철광석', silver: '은광석', goldore: '금광석', crystal: '수정', heartstone: '심장돌', wood: '나무', reed: '갈대' };
  var ADD_ITEMS = {
    dirt: ['흙', 2], gravel: ['자갈', 3], sand: ['모래', 2], clay: ['점토', 4]
  };
  function ensureItems() {
    for (var k in ADD_ITEMS) if (!ITEMS[k]) ITEMS[k] = { id: k, name: ADD_ITEMS[k][0], kind: '재료', desc: '블록을 캐서 얻은 ' + ADD_ITEMS[k][0] + '.', price: ADD_ITEMS[k][1], sell: ADD_ITEMS[k][1], mat: 1, where: '광산' };
  }

  /* ── 상태 ─────────────────────────────────── */
  function state() {
    if (!G.bw) G.bw = { mines: {}, fields: {}, picked: 0, dug: 0, built: 0, tier: 1, auto: 0, mode: '파기', rope: 0 };
    if (!G.bw.mines) G.bw.mines = {};
    if (!G.bw.fields) G.bw.fields = {};
    return G.bw;
  }
  function tierOf() {
    var p = 1;
    try { p = (window.mine2Init ? mine2Init().pick : 1) || 1; } catch (e) { }
    var t = [1, 2, 2, 3, 3, 4][Math.min(5, Math.max(0, p - 1))] || 1;
    if (G.tools && G.tools.mine >= 3) t = Math.max(t, 3);
    return t;
  }
  var TIERN = { 1: '나무 곡괭이', 2: '돌 곡괭이', 3: '철 곡괭이', 4: '마법 곡괭이' };

  function rnd(seed) { var x = seed % 2147483647; if (x <= 0) x += 2147483646; return function () { x = x * 16807 % 2147483647; return (x - 1) / 2147483646; }; }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; } return h >>> 0; }

  /* ── 광산 세계 만들기 ─────────────────────── */
  var MW = 22, MH = 22, MD = 10;
  function mineWorld(site) {
    var S = state(), id = site || (G.mine && G.mine.cur) || 'm1';
    if (S.mines[id] && S.mines[id].v === 2) return S.mines[id];
    var r = rnd(hash('bw|' + id));
    var zs = [];
    for (var z = 0; z < MD; z++) {
      var rows = [];
      for (var y = 0; y < MH; y++) {
        var row = [];
        for (var x = 0; x < MW; x++) {
          var code = 'stone';
          if (z === 0) code = r() < .62 ? 'dirt' : r() < .5 ? 'gravel' : 'stone';
          else if (z === 1) code = r() < .5 ? 'dirt' : r() < .4 ? 'gravel' : 'stone';
          else if (z === 2) code = r() < .7 ? 'stone' : (r() < .4 ? 'coal' : 'dirt');
          else if (z === 3) code = r() < .55 ? 'stone' : (r() < .5 ? 'coal' : 'copper');
          else if (z === 4) code = r() < .45 ? 'stone' : (r() < .5 ? 'copper' : 'iron');
          else if (z === 5) code = r() < .4 ? 'stone' : (r() < .5 ? 'iron' : 'silver');
          else if (z === 6) code = r() < .35 ? 'stone' : (r() < .5 ? 'silver' : 'gold');
          else if (z === 7) code = r() < .3 ? 'stone' : (r() < .5 ? 'gold' : 'silver');
          else if (z === 8) code = r() < .22 ? 'stone' : (r() < .5 ? 'gem' : 'gold');
          else code = r() < .5 ? 'bedrock' : (r() < .6 ? 'manastone' : 'gem');
          if (r() < .04 + z * .004 && z > 0) code = 'water';
          if (r() < .012 + z * .006 && z >= 4) code = 'lava';
          if (r() < .02 + z * .004 && z >= 3) code = 'gas';
          row.push(code);
        }
        rows.push(row);
      }
      zs.push(rows);
    }
    // 동굴 (지그재그)
    for (var z2 = 1; z2 < MD; z2++) {
      var cx = 11, cy = 11;
      for (var t = 0; t < 26; t++) {
        cx = Math.max(1, Math.min(MW - 2, cx + (r() < .5 ? -1 : 1)));
        cy = Math.max(1, Math.min(MH - 2, cy + (r() < .5 ? -1 : 1)));
        zs[z2][cy][cx] = 'air';
        if (r() < .5) zs[z2][Math.max(1, cy - 1)][cx] = 'air';
      }
    }
    // 입구
    for (var yy = 9; yy <= 11; yy++) for (var xx = 9; xx <= 11; xx++) zs[0][yy][xx] = 'air';
    var w = { v: 2, id: id, z: zs, pos: { x: 10, y: 10, z: 0 }, edits: {}, built: 0, collapsed: 0, flooded: 0, burned: 0, face: 's', pop: 0, houses: 0 };
    // 지하 마을 확인
    if (G.ucity && G.ucity.start) w.pop = G.ucity.pop || 0;
    S.mines[id] = w;
    return w;
  }
  function cellOf(w, x, y, z) {
    if (x < 0 || y < 0 || z < 0 || x >= MW || y >= MH || z >= MD) return { k: 'bedrock', d: B.bedrock };
    var def = B[w.z[z][y][x]] || B.stone;
    return { k: w.z[z][y][x], d: def };
  }
  function setCell(w, x, y, z, k) {
    if (x < 0 || y < 0 || z < 0 || x >= MW || y >= MH || z >= MD) return;
    w.z[z][y][x] = k;
    if (!w.edits[z]) w.edits[z] = {};
    w.edits[z][x + ',' + y] = k;
  }
  function passable(w, x, y, z) {
    var c = cellOf(w, x, y, z).d;
    if (c.solid) return false;
    if (c.water || c.lava) return false;
    return true;
  }

  /* ── 들판 세계 만들기 ─────────────────────── */
  var FW = 40, FH = 40;
  function fieldWorld(region) {
    var S = state(), id = region || G.place || 'plains';
    if (S.fields[id] && S.fields[id].v === 2) return S.fields[id];
    var r = rnd(hash('fw|' + id));
    var rows = [];
    var base = { forest: 'grass', swamp: 'grass', plains: 'grass', peaks: 'gravel', coast: 'sand', canyon: 'dirt', ruins: 'dirt', lake: 'grass', village: 'grass', port: 'grass', capital: 'grass', domain: 'grass', fortress: 'dirt', temple: 'grass', tomb: 'dirt', tower: 'dirt' }[id] || 'grass';
    for (var y = 0; y < FH; y++) {
      var row = [];
      for (var x = 0; x < FW; x++) {
        var code = base;
        var rr = r();
        if (rr < .10) code = 'dirt';
        else if (rr < .16) code = 'gravel';
        row.push(code);
      }
      rows.push(row);
    }
    // 물 (강·호수)
    if (id === 'lake' || id === 'swamp' || id === 'coast' || id === 'plains') {
      for (var t = 0; t < 120; t++) {
        var wx = 8 + Math.floor(r() * (FW - 16)), wy = 8 + Math.floor(r() * (FH - 16));
        for (var oy = 0; oy < 3; oy++) for (var ox = 0; ox < 3; ox++) if (r() < .7 && rows[wy + oy]) rows[wy + oy][wx + ox] = 'water';
      }
    }
    // 나무
    var trees = id === 'forest' ? 260 : id === 'swamp' ? 90 : id === 'peaks' ? 120 : id === 'coast' ? 40 : 70;
    for (var i = 0; i < trees; i++) {
      var tx = Math.floor(r() * FW), ty = Math.floor(r() * FH);
      if (rows[ty][tx] !== 'water') rows[ty][tx] = (id === 'peaks' || id === 'forest') ? (r() < .6 ? 'pine' : 'tree') : 'tree';
    }
    // 바위
    for (var j = 0; j < 90; j++) {
      var bx = Math.floor(r() * FW), by = Math.floor(r() * FH);
      if (rows[by][bx] !== 'water') rows[by][bx] = 'stone';
    }
    // 빈터 (걷기 좋은 곳)
    for (var k = 16; k < 24; k++) for (var l = 16; l < 24; l++) if (rows[l] && rows[l][k] !== 'water') rows[l][k] = base;
    var w = { v: 2, id: id, z: [rows], pos: { x: 20, y: 20, z: 0 }, edits: {}, built: 0, animals: [], mobs: [], face: 's' };
    S.fields[id] = w;
    return w;
  }

  /* ── 그리기 ───────────────────────────────── */
  var cv = null, ctx = null, TS = 22, viewW = 340, viewH = 300;
  function ensureCanvas(host) {
    if (!host) return;
    host.innerHTML = '<canvas class="bwcanvas"></canvas>';
    cv = host.querySelector('canvas'); ctx = cv.getContext('2d');
    var w = host.clientWidth || 340;
    viewW = w; viewH = Math.min(360, Math.round(w * 0.92));
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(viewW * dpr); cv.height = Math.round(viewH * dpr);
    cv.style.width = '100%'; cv.style.height = viewH + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function seedOf(x, y) { var n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return n - Math.floor(n); }
  function speck(x, y, ts, k, dark, n, col) {
    var sd = seedOf(x * 3 + ts, y * 7 + ts);
    for (var i = 0; i < n; i++) {
      var a = seedOf(x + i * 37, y + i * 91);
      var b = seedOf(x + i * 53 + 7, y + i * 17 + 3);
      var rr = ts * (0.028 + a * 0.05);
      ctx.fillStyle = col.replace('A', (0.06 + a * 0.1).toFixed(2));
      ctx.beginPath();
      ctx.ellipse(x + ts * (0.1 + a * 0.8), y + ts * (0.12 + b * 0.76), rr, rr * 0.72, a * 3, 0, 7);
      ctx.fill();
    }
  }
  function drawBlock(x, y, ts, k, dark) {
    var d = B[k] || B.stone;
    var c = shade(d.c, 1.22), c2 = shade(d.c2, 1.3);
    if (dark > 0) {
      c = shade(c, 1 - dark); c2 = shade(c2, 1 - dark);
    }
    if (k === 'air') {
      ctx.fillStyle = dark > .5 ? '#14100c' : '#1c1712';
      ctx.fillRect(x, y, ts, ts);
      ctx.fillStyle = 'rgba(255,240,210,.03)';
      ctx.fillRect(x + 2, y + 2, ts - 4, 1.5);
      return;
    }
    if (d.water) {
      ctx.fillStyle = shade('#2b5a7a', 1 - dark);
      ctx.fillRect(x, y, ts, ts);
      ctx.fillStyle = 'rgba(150,210,235,.35)';
      ctx.fillRect(x + 3, y + ts * .3, ts - 6, 2);
      ctx.fillRect(x + 6, y + ts * .6, ts - 12, 1.6);
      return;
    }
    if (d.lava) {
      ctx.fillStyle = shade('#b8481e', 1 - dark);
      ctx.fillRect(x, y, ts, ts);
      ctx.fillStyle = 'rgba(255,200,90,.85)';
      ctx.fillRect(x + 4, y + ts * .25, ts - 8, 3);
      ctx.fillRect(x + 7, y + ts * .55, ts - 14, 2.4);
      return;
    }
    if (!d.water && !d.lava && !d.gas) {
      var light = { g: 'rgba(178,214,142,A)', d: 'rgba(214,182,138,A)', s: 'rgba(206,206,214,A)', t: 'rgba(120,168,96,A)', f: 'rgba(196,168,120,A)', F: 'rgba(240,222,130,A)' }[k] || 'rgba(210,190,160,A)';
      speck(x, y, ts, k, dark, 5, light);
      speck(x, y + 7, ts, k, dark, 4, 'rgba(18,12,7,A)');
    }
    if (d.gas) {
      ctx.fillStyle = shade('#3f5a3a', 1 - dark);
      ctx.fillRect(x, y, ts, ts);
      ctx.fillStyle = 'rgba(150,255,150,.18)';
      ctx.beginPath(); ctx.arc(x + ts * .35, y + ts * .4, ts * .3, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(x + ts * .7, y + ts * .62, ts * .22, 0, 7); ctx.fill();
      return;
    }
    // 바닥: 칸마다 아주 조금씩만 색을 달리하고, 모서리를 흔들어 네모 느낌을 줄인다
    var big = (Math.sin(x * .62 + y * .33) + Math.cos(y * .55 - x * .21)) * .5;
    var vv = big * .05 + (seedOf(x, y) - .5) * .05;
    var j1 = (seedOf(x * 2 + 1, y) - .5) * 3, j2 = (seedOf(x, y * 2 + 3) - .5) * 3;
    var j3 = (seedOf(x * 3 + 5, y + 2) - .5) * 3, j4 = (seedOf(x + 7, y * 3 + 1) - .5) * 3;
    ctx.fillStyle = shade(c, 1 + vv);
    ctx.beginPath();
    ctx.moveTo(x + j1, y + 1);
    ctx.lineTo(x + ts + j2, y + 1);
    ctx.lineTo(x + ts + j3, y + ts);
    ctx.lineTo(x + j4, y + ts);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(c2, 1 + vv);
    ctx.globalAlpha = .18;
    ctx.fillRect(x + ts * .18, y + ts * .2, ts * .3, ts * .12);
    ctx.globalAlpha = 1;
    // 작은 이끼 얼룩 (아주 옅게)
    for (var mI = 0; mI < 2; mI++) {
      ctx.fillStyle = 'rgba(210,226,160,' + (.04 + seedOf(x + mI, y + 3) * .05).toFixed(3) + ')';
      ctx.beginPath();
      ctx.ellipse(x + ts * (.18 + seedOf(x + mI * 7, y) * .64), y + ts * (.2 + seedOf(x, y + mI * 5) * .6),
        ts * (.08 + seedOf(x + mI, y + 1) * .1), ts * (.06 + seedOf(x, y + mI) * .08), seedOf(x + 5, y + 5 + mI) * 3, 0, 7);
      ctx.fill();
    }
    // 붓으로 쓸어 넘긴 듯한 결
    ctx.strokeStyle = 'rgba(255,250,235,.045)';
    ctx.lineWidth = 1;
    var sy2 = y + ts * (.25 + seedOf(x + 11, y + 3) * .4);
    ctx.beginPath(); ctx.moveTo(x + ts * .12, sy2); ctx.quadraticCurveTo(x + ts * .5, sy2 - 1.6, x + ts * .88, sy2 + .8); ctx.stroke();
    ctx.strokeStyle = 'rgba(18,12,7,.05)';
    var sy3 = y + ts * (.6 + seedOf(x + 4, y + 8) * .3);
    ctx.beginPath(); ctx.moveTo(x + ts * .18, sy3); ctx.quadraticCurveTo(x + ts * .55, sy3 + 1.8, x + ts * .82, sy3); ctx.stroke();
    if (k === 'stone' || k === 'iron' || k === 'silver' || k === 'gold' || k === 'copper' || k === 'coal' || k === 'gem' || k === 'manastone' || k === 'bedrock') {
      // 바위 결: 삐죽한 조각과 금
      ctx.strokeStyle = 'rgba(0,0,0,' + (.16 + vv * .2).toFixed(2) + ')';
      ctx.lineWidth = 1;
      var cx3 = x + ts * (.2 + seedOf(x, y + 4) * .5), cy3 = y + ts * (.2 + seedOf(x + 3, y) * .5);
      ctx.beginPath();
      ctx.moveTo(cx3, cy3);
      ctx.lineTo(cx3 + ts * .22, cy3 + ts * .18);
      ctx.lineTo(cx3 + ts * .14, cy3 + ts * .38);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.05)';
      ctx.beginPath();
      ctx.moveTo(x + ts * .1, y + ts * .3);
      ctx.lineTo(x + ts * .34, y + ts * .18);
      ctx.lineTo(x + ts * .3, y + ts * .5);
      ctx.closePath(); ctx.fill();
      if (seedOf(x + 7, y + 2) > .82) {
        ctx.fillStyle = 'rgba(0,0,0,.25)';
        ctx.beginPath(); ctx.arc(x + ts * .68, y + ts * .7, ts * .12, 0, 7); ctx.fill();
      }
    }
    if (d.ore) {
      ctx.fillStyle = 'rgba(10,8,6,.5)';
      for (var oi2 = 0; oi2 < (k === 'coal' ? 3 : 4); oi2++) {
        var ox2 = x + ts * (.2 + (oi2 % 2) * .38 + (oi2 > 1 ? .12 : 0));
        var oy2 = y + ts * (.3 + Math.floor(oi2 / 2) * .34);
        ctx.beginPath(); ctx.arc(ox2, oy2, ts * .115, 0, 7); ctx.fill();
      }
      ctx.fillStyle = d.ore;
      var n = k === 'coal' ? 3 : 4;
      for (var i = 0; i < n; i++) {
        var ox = x + ts * (.2 + (i % 2) * .38 + (i > 1 ? .12 : 0));
        var oy = y + ts * (.3 + Math.floor(i / 2) * .34);
        ctx.beginPath(); ctx.arc(ox, oy, ts * .085, 0, 7); ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,.25)';
      ctx.beginPath(); ctx.arc(x + ts * .28, y + ts * .3, ts * .04, 0, 7); ctx.fill();
    }
    if (d.tree) {
      ctx.fillStyle = 'rgba(0,0,0,.22)';
      ctx.beginPath(); ctx.ellipse(x + ts * .52, y + ts * .9, ts * .3, ts * .12, 0, 0, 7); ctx.fill();
      ctx.fillStyle = shade('#3a2a1c', 1 - dark);
      ctx.fillRect(x + ts * .45, y + ts * .5, ts * .1, ts * .44);
      ctx.fillStyle = shade('#2b4322', 1 - dark);
      ctx.beginPath(); ctx.arc(x + ts * .5, y + ts * .44, ts * .33, 0, 7); ctx.fill();
      ctx.fillStyle = shade('#3d5c30', 1 - dark);
      ctx.beginPath(); ctx.arc(x + ts * .42, y + ts * .34, ts * .26, 0, 7); ctx.fill();
      ctx.fillStyle = shade('#4d7040', 1 - dark);
      ctx.beginPath(); ctx.arc(x + ts * .36, y + ts * .28, ts * .16, 0, 7); ctx.fill();
      if (k === 'pine') {
        ctx.fillStyle = shade('#223a1e', 1 - dark);
        ctx.beginPath(); ctx.moveTo(x + ts * .5, y + ts * .04); ctx.lineTo(x + ts * .78, y + ts * .72); ctx.lineTo(x + ts * .22, y + ts * .72); ctx.closePath(); ctx.fill();
      }
    }
    if (d.beam) {
      ctx.fillStyle = shade('#7a5a34', 1 - dark);
      ctx.fillRect(x + ts * .18, y + ts * .1, ts * .18, ts * .8);
      ctx.fillRect(x + ts * .64, y + ts * .1, ts * .18, ts * .8);
      ctx.fillRect(x + ts * .1, y + ts * .12, ts * .8, ts * .12);
    }
    if (d.torch) {
      ctx.fillStyle = '#3a2a1c'; ctx.fillRect(x + ts * .46, y + ts * .4, ts * .08, ts * .5);
      var g = ctx.createRadialGradient(x + ts * .5, y + ts * .35, 1, x + ts * .5, y + ts * .35, ts * .9);
      g.addColorStop(0, 'rgba(255,200,110,.9)'); g.addColorStop(1, 'rgba(255,150,60,0)');
      ctx.fillStyle = g; ctx.fillRect(x - ts * .5, y - ts * .5, ts * 2, ts * 2);
    }
    if (d.house) {
      ctx.fillStyle = shade('#8a5a3a', 1 - dark); ctx.fillRect(x + ts * .08, y + ts * .3, ts * .84, ts * .7);
      ctx.fillStyle = shade('#6b3a2a', 1 - dark);
      ctx.beginPath(); ctx.moveTo(x, y + ts * .34); ctx.lineTo(x + ts * .5, y + ts * .04); ctx.lineTo(x + ts, y + ts * .34); ctx.closePath(); ctx.fill();
      ctx.fillStyle = shade('#c9a15a', 1 - dark); ctx.fillRect(x + ts * .42, y + ts * .6, ts * .18, ts * .4);
    }
    if (d.door) { ctx.fillStyle = '#2a2018'; ctx.fillRect(x + ts * .3, y + ts * .2, ts * .4, ts * .8); }
    if (d.farm) {
      ctx.fillStyle = shade('#6a4f2c', 1 - dark); ctx.fillRect(x, y, ts, ts);
      ctx.fillStyle = shade('#7fa04a', 1 - dark);
      for (var f = 0; f < 3; f++) ctx.fillRect(x + ts * .15, y + ts * (.22 + f * .26), ts * .7, ts * .08);
    }
    if (d.drain) { ctx.fillStyle = '#2a3a42'; ctx.fillRect(x + ts * .1, y + ts * .42, ts * .8, ts * .18); }
    if (d.seal) { ctx.fillStyle = shade('#4a4238', 1 - dark); ctx.fillRect(x, y, ts, ts); ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.strokeRect(x + 1, y + 1, ts - 2, ts - 2); }
    if (k === 'rubble') { ctx.fillStyle = 'rgba(0,0,0,.35)'; for (var q = 0; q < 4; q++) ctx.fillRect(x + ts * (.15 + q * .2), y + ts * (.6 - (q % 2) * .2), ts * .16, ts * .16); }
    if (k === 'bridge' || k === 'boat') { ctx.fillStyle = c; ctx.fillRect(x, y + ts * .2, ts, ts * .6); }
  }
  function shade(c, k) {
    var h = String(c).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16);
    function f(v) { v = Math.round(Math.max(0, Math.min(255, v * k))); var s = v.toString(16); return s.length < 2 ? '0' + s : s; }
    return '#' + f(r) + f(g) + f(b);
  }

  var anim = { x: 0, y: 0, walk: 0, dir: 's' };
  var grainPat = null;
  /* ── 은신: 풀숲·덤불·바위 그늘 ─────────────── */
  function tileCover(w, x, y) {
    var best = 0, z = w.pos.z || 0;
    for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
      var t = cellOf(w, Math.round(x) + dx, Math.round(y) + dy, z);
      var k = t ? t.k : 'air', c = 0;
      if (k === 'tree' || k === 'pine' || k === 'reed') c = dx === 0 && dy === 0 ? .85 : .62;
      else if (k === 'rubble' || k === 'stone') c = .3;
      else if (k === 'farm') c = .34;
      else if (k === 'house' || k === 'beam' || k === 'seal') c = .45;
      best = Math.max(best, c);
    }
    return best;
  }
  function bwSneak(dt) {
    if (!G || (UI.view !== 'field' && UI.view !== 'mine') || !window.SNK) return;
    var isMine = UI.view === 'mine';
    var w = isMine ? mineWorld(G.bwSite || (G.mine && G.mine.cur) || 'm1') : fieldWorld(G.place);
    var cov = tileCover(w, w.pos.x, w.pos.y);
    var r = SNK.step(dt, cov, !!(P && P.moving), { threshold: .3 });
    if (r && r.caught && !isMine) {
      var pool = (REG[G.place] && REG[G.place].mobs) || ['goblin2'];
      SNK.caught(pool[Math.floor(Math.random() * pool.length)], { back: 'field' });
      return;
    }
    // 마물의 시야에 들어갔는가
    if (!isMine && w.actors) {
      for (var i = 0; i < w.actors.length; i++) {
        var a = w.actors[i]; if (!a.mob) continue;
        var s = SNK.sees(a.x + .5, a.y + .5, a.dir, 34, 3.6, { px: w.pos.x + .5, py: w.pos.y + .5, cover: cov, night: window.TMK && TMK.bandNow() === 'night' });
        if (!s.seen) continue;
        if (SNK.st().on && cov > .3) continue;
        var id = a.id || (REG[G.place] && REG[G.place].mobs && REG[G.place].mobs[0]) || 'goblin2';
        SNK.caught(id, { back: 'field' });
        return;
      }
    }
  }
  window.bwSneak = bwSneak;
  /* 돌을 던져 마물을 다른 곳으로 보낸다 */
  ACT.bwThrow = function () {
    if (UI.view !== 'field') { toast('들판에서만 돌을 던질 수 있다'); return; }
    var w = fieldWorld(G.place); if (!w) return;
    var a = Math.random() * 6.28, d = 5 + Math.random() * 3;
    var tx = Math.round(w.pos.x + Math.cos(a) * d), ty = Math.round(w.pos.y + Math.sin(a) * d);
    w.sound = { x: tx, y: ty, t: Date.now() };
    toast('돌을 던졌다 · 툭');
    (w.actors || []).forEach(function (m) {
      if (!m.mob) return;
      var dd = Math.hypot(m.x - tx, m.y - ty);
      var h = (G.weather === '비' ? .55 : G.weather === '눈' ? .7 : 1) * (window.TMK && TMK.bandNow() === 'night' ? 1.15 : 1);
      if (dd < 8 * h) { m.inv = { x: tx, y: ty }; m.dir = Math.atan2(ty - m.y, tx - m.x); }
    });
    render();
  };

  /* 광산 바위 한 칸: 네모 대신 결이 이어진 바위 */
  function rockTile(x, y, ts, wx, wy, dark) {
    var n1 = Math.sin(wx * .41 + wy * .27) * .5 + Math.cos(wy * .53 - wx * .19) * .5;
    var n2 = seedOf(wx, wy);
    var base = shade('#4b4238', 1 + n1 * .16 + (n2 - .5) * .07);
    if (dark > 0) base = shade(base, 1 - dark);
    var j1 = (seedOf(wx * 2 + 1, wy) - .5) * 4, j2 = (seedOf(wx, wy * 2 + 3) - .5) * 4;
    var j3 = (seedOf(wx * 3 + 5, wy + 2) - .5) * 4, j4 = (seedOf(wx + 7, wy * 3 + 1) - .5) * 4;
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.moveTo(x + j1, y + j2);
    ctx.lineTo(x + ts + j3, y + j1);
    ctx.lineTo(x + ts + j4, y + ts + j2);
    ctx.lineTo(x + j3, y + ts + j4);
    ctx.closePath(); ctx.fill();
    // 결: 비스듬한 금
    ctx.strokeStyle = 'rgba(20,14,9,' + (.18 + n2 * .12).toFixed(2) + ')';
    ctx.lineWidth = 1;
    var ax = x + ts * (.12 + n2 * .3), ay = y + ts * (.1 + n1 * .2 + .2);
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + ts * .3, ay + ts * .22); ctx.lineTo(ax + ts * .22, ay + ts * .5); ctx.stroke();
    // 밝은 면
    ctx.fillStyle = 'rgba(255,244,220,.05)';
    ctx.beginPath();
    ctx.moveTo(x + ts * .08, y + ts * .22);
    ctx.lineTo(x + ts * .38, y + ts * .1);
    ctx.lineTo(x + ts * .3, y + ts * .34);
    ctx.closePath(); ctx.fill();
    // 자잘한 자갈
    if (n2 > .55) { ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.arc(x + ts * .66, y + ts * .62, ts * .09, 0, 7); ctx.fill(); }
    // 광맥의 작은 알갱이 (벽에도 박혀 있다)
    var oreN = seedOf(wx * 7 + 3, wy * 5 + 1);
    if (oreN > .82) {
      var oc = oreN > .95 ? '#e8c85a' : oreN > .9 ? '#c87a48' : '#a8b0b8';
      ctx.fillStyle = oc;
      ctx.beginPath(); ctx.arc(x + ts * .62, y + ts * .34, ts * .07, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(x + ts * .52, y + ts * .42, ts * .045, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      ctx.beginPath(); ctx.arc(x + ts * .60, y + ts * .32, ts * .022, 0, 7); ctx.fill();
    }
  }
  function renderWorld(host, w, isMine) {
    ensureCanvas(host);
    if (!w) return;
    var T = w.pos, z = T.z;
    var camX = anim.x || T.x, camY = anim.y || T.y;
    var cols = Math.ceil(viewW / TS) + 1, rows = Math.ceil(viewH / TS) + 1;
    var ox = Math.round(camX - cols / 2 + .5), oy = Math.round(camY - rows / 2 + .5);
    ctx.clearRect(0, 0, viewW, viewH);
    // 바닥
    ctx.fillStyle = '#0d0a08'; ctx.fillRect(0, 0, viewW, viewH);
    var band = window.TMK ? TMK.bandNow() : 'day';
    var night = band === 'night';
    function px2Of(c) { return c * TS; }
    function py2Of(r) { return r * TS; }
    for (var ry = 0; ry < rows; ry++) {
      for (var rx = 0; rx < cols; rx++) {
        var x = ox + rx, y = oy + ry;
        var px2 = rx * TS, py2 = ry * TS;
        if (x < 0 || y < 0 || x >= (isMine ? MW : FW) || y >= (isMine ? MH : FH)) { ctx.fillStyle = '#0a0806'; ctx.fillRect(px2, py2, TS, TS); continue; }
        var k = w.z[z][y][x];
        var dist = Math.hypot(x - T.x, y - T.y);
        var dark = 0;
        if (isMine) dark = dist > 6.5 ? .55 : dist > 4.6 ? .3 : 0;
        if (night && !isMine) dark = .34;
        if (isMine && k !== 'air' && !B[k].ore && !B[k].water && !B[k].lava && !B[k].gas && !B[k].torch && !B[k].beam && !B[k].drain && !B[k].seal && !B[k].house && !B[k].door) {
          rockTile(px2, py2, TS, x, y, dark);
        } else drawBlock(px2, py2, TS, k, dark);
        // 격자 대신 이웃과 다른 결에만 부드러운 경계를 준다
        var up = (y > 0) ? w.z[z][y - 1][x] : k, lf = (x > 0) ? w.z[z][y][x - 1] : k;
        if (isMine && k === 'air' && up !== 'air') {
          ctx.fillStyle = 'rgba(12,8,5,.55)'; ctx.fillRect(px2, py2, TS, TS * .18);
          ctx.fillStyle = 'rgba(80,64,50,.35)'; ctx.fillRect(px2, py2 + TS * .18, TS, 2);
        } else if (up !== k) { ctx.fillStyle = 'rgba(12,9,6,' + (k === 'air' ? .16 : .22) + ')'; ctx.fillRect(px2, py2, TS, 2.4); }
        if (lf !== k) { ctx.fillStyle = 'rgba(12,9,6,.18)'; ctx.fillRect(px2, py2, 2.4, TS); }
        // 풀·흙에 작은 그림 스프라이트
        if (!isMine && (k === 'grass' || k === 'dirt') && seedOf(x, y) > .78) {
          ctx.strokeStyle = k === 'grass' ? 'rgba(126,166,84,.55)' : 'rgba(160,130,92,.45)';
          ctx.lineWidth = 1.2;
          var gx2 = px2 + TS * (.3 + seedOf(x + 3, y) * .4), gy2 = py2 + TS * (.55 + seedOf(x, y + 5) * .3);
          ctx.beginPath(); ctx.moveTo(gx2, gy2); ctx.lineTo(gx2 - 2, gy2 - 4); ctx.moveTo(gx2, gy2); ctx.lineTo(gx2 + 1.5, gy2 - 5); ctx.stroke();
          ctx.lineWidth = 1;
        }
        if (!isMine && k === 'grass' && seedOf(x + 9, y + 2) > .94) {
          ctx.fillStyle = 'rgba(220,196,120,.7)'; ctx.beginPath(); ctx.arc(px2 + TS * .5, py2 + TS * .45, 1.4, 0, 7); ctx.fill();
        }
        if (k !== 'air' && B[k] && B[k].solid) {
          // 채광 표시 (목표)
          if (UI.bwTarget && UI.bwTarget.x === x && UI.bwTarget.y === y && UI.bwTarget.z === z) {
            ctx.strokeStyle = '#ffb072'; ctx.lineWidth = 2; ctx.strokeRect(px2 + 2, py2 + 2, TS - 4, TS - 4); ctx.lineWidth = 1;
          }
        }
      }
    }
    // 광산: 레일·수레·기둥·등불·돌무더기
    if (isMine) {
      try {
        var openAt = function (x, y) { return x >= 0 && y >= 0 && x < MW && y < MH && w.z[z][y][x] === 'air'; };
        // 레일 (가로로 뚫린 길)
        ctx.strokeStyle = 'rgba(90,70,50,.85)'; ctx.lineWidth = 1.6;
        for (var ry2 = 0; ry2 < rows; ry2++) {
          var run = 0, startX = 0;
          for (var rx2 = 0; rx2 <= cols; rx2++) {
            var wx2 = ox + rx2, wy2 = oy + ry2;
            var isOpen = rx2 < cols && openAt(wx2, wy2);
            if (isOpen && run === 0) startX = rx2;
            if (isOpen) run++;
            else if (run > 2) {
              var ry3 = py2Of(ry2) + TS * .7;
              ctx.beginPath(); ctx.moveTo(px2Of(startX), ry3); ctx.lineTo(px2Of(rx2 - 1) + TS, ry3); ctx.stroke();
              ctx.strokeStyle = 'rgba(60,44,30,.7)';
              ctx.beginPath(); ctx.moveTo(px2Of(startX), ry3 + 3); ctx.lineTo(px2Of(rx2 - 1) + TS, ry3 + 3); ctx.stroke();
              ctx.strokeStyle = 'rgba(90,70,50,.85)';
              run = 0;
            } else run = 0;
          }
        }
        // 기둥과 등불
        for (var by2 = 0; by2 < rows; by2++) for (var bx2 = 0; bx2 < cols; bx2++) {
          var wxx = ox + bx2, wyy = oy + by2;
          if (!openAt(wxx, wyy)) continue;
          var hh2 = seedOf(wxx * 3, wyy * 5);
          if (hh2 > .93) {
            var bx3 = px2Of(bx2) + TS * .5, by3 = py2Of(by2) + TS;
            ctx.fillStyle = 'rgba(30,20,12,.55)'; ctx.fillRect(bx3 - 3, by3 - TS * 1.2, 6, TS * 1.2);
            ctx.fillStyle = '#7a5a34'; ctx.fillRect(bx3 - 2, by3 - TS * 1.2, 4, TS * 1.2);
            ctx.fillRect(bx3 - 8, by3 - TS * 1.15, 16, 3);
          } else if (hh2 < .05) {
            var lx = px2Of(bx2) + TS * .5, ly = py2Of(by2) + TS * .4;
            var gr2 = ctx.createRadialGradient(lx, ly, 1, lx, ly, TS * 2.1);
            gr2.addColorStop(0, 'rgba(255,190,110,.5)'); gr2.addColorStop(1, 'rgba(255,150,60,0)');
            ctx.fillStyle = gr2; ctx.fillRect(lx - TS * 1.6, ly - TS * 1.6, TS * 3.2, TS * 3.2);
            ctx.fillStyle = '#ffd08a'; ctx.beginPath(); ctx.arc(lx, ly, 2, 0, 7); ctx.fill();
          }
        }
      } catch (e) { }
    }
    // 들판의 동물·마물
    if (!isMine) {
      var acts = w.actors || [];
      acts.forEach(function (a) {
        var px3 = (a.x - ox) * TS, py3 = (a.y - oy) * TS;
        if (px3 < -TS || py3 < -TS || px3 > viewW + TS || py3 > viewH + TS) return;
        // 시야 부채꼴 (마물만)
        if (a.mob) {
          var half = .55, len = TS * 3.4 * (window.TMK && TMK.bandNow() === 'night' ? .72 : 1);
          var cx2 = px3 + TS / 2, cy2 = py3 + TS * .55;
          ctx.save();
          var gr = ctx.createRadialGradient(cx2, cy2, 4, cx2, cy2, len);
          gr.addColorStop(0, 'rgba(226,120,80,.22)'); gr.addColorStop(1, 'rgba(226,120,80,0)');
          ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(cx2, cy2);
          ctx.arc(cx2, cy2, len, a.dir - half, a.dir + half); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(230,150,110,.3)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(cx2, cy2); ctx.arc(cx2, cy2, len, a.dir - half, a.dir + half); ctx.closePath(); ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = a.mob ? '#6a3a34' : a.kind === '사람' ? '#7a6a5a' : '#8a7a5a';
        ctx.beginPath(); ctx.ellipse(px3 + TS / 2, py3 + TS * .7, TS * .26, TS * .2, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(px3 + TS / 2, py3 + TS * .48, TS * .16, 0, 7); ctx.fill();
        if (a.mob) { ctx.fillStyle = '#ffcf6a'; ctx.fillRect(px3 + TS * .36, py3 + TS * .45, 3, 3); ctx.fillRect(px3 + TS * .58, py3 + TS * .45, 3, 3); }
      });
      // 종이·붓 질감
      try {
        if (!grainPat) {
          var gcv = document.createElement('canvas'); gcv.width = gcv.height = 48;
          var gc = gcv.getContext('2d'), id = gc.createImageData(48, 48);
          for (var q = 0; q < id.data.length; q += 4) {
            var v = 128 + Math.round((Math.random() - .5) * 70);
            id.data[q] = id.data[q + 1] = id.data[q + 2] = v; id.data[q + 3] = 255;
          }
          gc.putImageData(id, 0, 0); grainPat = gcv;
        }
        ctx.save(); ctx.globalAlpha = .11; ctx.globalCompositeOperation = 'overlay';
        var pat = ctx.createPattern(grainPat, 'repeat');
        ctx.fillStyle = pat; ctx.fillRect(0, 0, viewW, viewH);
        ctx.restore();
      } catch (e) { }
    }
    // 광산 소품: 수레·등불·기둥 (내 주변)
    if (isMine) {
      try {
        var cx4 = (T.x - ox) * TS, cy4 = (T.y - oy) * TS;
        // 수레
        var mx4 = cx4 + TS * 1.5, my4 = cy4 + TS * .8;
        ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(mx4, my4 + 3, TS * .55, TS * .18, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#6a4a2c'; ctx.fillRect(mx4 - TS * .5, my4 - TS * .45, TS, TS * .55);
        ctx.fillStyle = '#8a5a34'; ctx.fillRect(mx4 - TS * .5, my4 - TS * .45, TS, TS * .12);
        ctx.fillStyle = '#2a1e14'; ctx.beginPath(); ctx.arc(mx4 - TS * .3, my4 + TS * .12, TS * .16, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(mx4 + TS * .3, my4 + TS * .12, TS * .16, 0, 7); ctx.fill();
        ctx.fillStyle = '#6a6460'; for (var oi3 = 0; oi3 < 3; oi3++) { ctx.beginPath(); ctx.arc(mx4 - TS * .2 + oi3 * TS * .2, my4 - TS * .55, TS * .12, 0, 7); ctx.fill(); }
        // 등불
        // 기둥 하나
        ctx.fillStyle = 'rgba(30,20,12,.5)'; ctx.fillRect(cx4 - TS * 1.05, cy4 - TS * 1.9, TS * .16, TS * 1.9);
        ctx.fillStyle = '#7a5a34'; ctx.fillRect(cx4 - TS * 1.02, cy4 - TS * 1.9, TS * .1, TS * 1.9);
        ctx.fillRect(cx4 - TS * 1.25, cy4 - TS * 1.92, TS * .6, TS * .12);
        var lx4 = cx4 - TS * 1.6, ly4 = cy4 + TS * .1;
        var gl = ctx.createRadialGradient(lx4, ly4, 2, lx4, ly4, TS * 2.2);
        gl.addColorStop(0, 'rgba(255,196,120,.42)'); gl.addColorStop(1, 'rgba(255,150,60,0)');
        ctx.fillStyle = gl; ctx.fillRect(lx4 - TS * 2.2, ly4 - TS * 2.2, TS * 4.4, TS * 4.4);
        ctx.fillStyle = '#ffd08a'; ctx.beginPath(); ctx.arc(lx4, ly4, TS * .12, 0, 7); ctx.fill();
      } catch (e) { }
    }
    // 내 모습
    var L = window.lookGet ? lookGet() : null;
    var mpx = (T.x - ox) * TS + TS / 2, mpy = (T.y - oy) * TS + TS * .86;
    ctx.fillStyle = 'rgba(0,0,0,.42)';
    ctx.beginPath(); ctx.ellipse(mpx, mpy, TS * .3, TS * .13, 0, 0, 7); ctx.fill();
    ctx.save();
    ctx.translate(mpx, mpy);
    var bob = (P && P.moving) ? Math.sin(Date.now() / 140) * 1.4 : 0;
    ctx.translate(0, bob);
    var sc = TS / 22;
    ctx.scale(sc, sc);
    if (L && window.lookMini) {
      // lookMini는 SVG 문자열이므로 캔버스에는 간단한 형태로 그린다
      var body = L.clothColor || '#3f5070';
      if (L.cape !== '없음') { ctx.fillStyle = L.capeColor || '#7a3a32'; ctx.beginPath(); ctx.ellipse(0, -6, 7, 10, 0, 0, 7); ctx.fill(); }
      ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, -8, 5, 8, 0, 0, 7); ctx.fill();
      ctx.fillStyle = L.skin || '#e8c9a0'; ctx.beginPath(); ctx.arc(0, -19, 4.2, 0, 7); ctx.fill();
      ctx.fillStyle = L.hair || '#3a2a20'; ctx.beginPath(); ctx.arc(0, -21, 4.2, Math.PI, 0); ctx.fill();
      if (L.helm === '투구') { ctx.fillStyle = '#8a94a2'; ctx.beginPath(); ctx.arc(0, -20, 4.6, Math.PI, 0); ctx.fill(); }
      if (L.weapon && L.weapon !== '없음') { ctx.strokeStyle = L.weapon === '지팡이' ? '#7a5aa8' : '#cfd6dc'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(6, -4); ctx.lineTo(8, -18); ctx.stroke(); }
    }
    ctx.restore();
    // 광산 전체에 바위 빛을 살짝 덮어 칸 경계를 눅인다
    if (isMine) {
      try {
        ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = .18;
        ctx.fillStyle = '#6a5a48'; ctx.fillRect(0, 0, viewW, viewH); ctx.restore();
        var vg = ctx.createRadialGradient(viewW / 2, viewH / 2, Math.min(viewW, viewH) * .25, viewW / 2, viewH / 2, Math.max(viewW, viewH) * .7);
        vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.38)');
        ctx.fillStyle = vg; ctx.fillRect(0, 0, viewW, viewH);
      } catch (e) { }
    }
    // 횃불 빛
    try {
      var lp = ctx.createRadialGradient(mpx, mpy, 8, mpx, mpy, TS * 3.6);
      lp.addColorStop(0, 'rgba(255,206,130,.11)');
      lp.addColorStop(.55, 'rgba(255,180,90,.05)');
      lp.addColorStop(1, 'rgba(255,150,60,0)');
      ctx.fillStyle = lp; ctx.fillRect(0, 0, viewW, viewH);
    } catch (e) { }
    // 목표 칸 표시
    if (UI.bwTarget) {
      var tx = (UI.bwTarget.x - ox) * TS, ty = (UI.bwTarget.y - oy) * TS;
      ctx.strokeStyle = '#ffd08a'; ctx.lineWidth = 2.4;
      ctx.strokeRect(tx + 1, ty + 1, TS - 2, TS - 2); ctx.lineWidth = 1;
    }
  }

  /* ── 움직임 ───────────────────────────────── */
  var P = null;
  function bfs(w, from, to, isMine) {
    var W2 = isMine ? MW : FW, H2 = isMine ? MH : FH, z = w.pos.z;
    var key = function (x, y) { return y * W2 + x; };
    var start = key(from.x, from.y), goal = key(to.x, to.y);
    var q = [start], came = {}, seen = {};
    seen[start] = 1;
    while (q.length) {
      var c = q.shift();
      if (c === goal) {
        var out = [], p = c;
        while (p !== undefined) { out.push({ x: p % W2, y: Math.floor(p / W2) }); p = came[p]; }
        return out.reverse();
      }
      var cx = c % W2, cy = Math.floor(c / W2);
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var nx = cx + d[0], ny = cy + d[1];
        if (nx < 0 || ny < 0 || nx >= W2 || ny >= H2) return;
        var nk = key(nx, ny);
        if (seen[nk]) return;
        if (!passable(w, nx, ny, z)) return;
        seen[nk] = 1; came[nk] = c; q.push(nk);
      });
    }
    return null;
  }
  function walkTo(w, x, y, isMine, then) {
    var pts = bfs(w, w.pos, { x: x, y: y }, isMine);
    if (!pts || pts.length < 2) { if (then) then(); return false; }
    P = { w: w, pts: pts, i: 1, isMine: isMine, then: then, moving: true };
    return true;
  }
  function tick(dt) {
    if (!P || !G || (UI.view !== 'mine' && UI.view !== 'field')) return;
    var w = P.w, b = P.pts[P.i]; if (!b) { P = null; return; }
    var dx = b.x - w.pos.x, dy = b.y - w.pos.y;
    var spd = 3.4 * dt;
    if (Math.abs(dx) <= .02 && Math.abs(dy) <= .02) {
      w.pos.x = b.x; w.pos.y = b.y; P.i++;
      w.pos.steps = (w.pos.steps || 0) + 1;
      if (w.pos.steps % 6 === 0) advance(0) , passStep();
      if (P.i >= P.pts.length) { var th = P.then; P = null; if (th) th(); }
    } else {
      w.pos.x += Math.sign(dx) * Math.min(Math.abs(dx), spd);
      w.pos.y += Math.sign(dy) * Math.min(Math.abs(dy), spd);
    }
    anim.x = w.pos.x; anim.y = w.pos.y;
    try { bwSneak(dt); } catch (e) { }
    var host = document.getElementById('bwHost');
    if (host) renderWorld(host, w, P.isMine);
  }
  function passStep() {
    var T = state();
    T.picked++;
    // 걷는 동안 시간이 아주 조금 흐른다
    if (T.picked % 24 === 0) { advance(1); if (UI.view === 'field') refreshMobs(); }
  }
  var lastT = 0;
  setInterval(function () {
    var now = Date.now(), dt = Math.min(.12, (now - (lastT || now)) / 1000); lastT = now;
    try { tick(dt); } catch (e) { }
    try {
      if (UI.view === 'field' || UI.view === 'mine') {
        bwSneak(dt);
        // 마물의 시야가 천천히 돌고, 시야 표시를 다시 그린다
        var w2 = UI.view === 'mine' ? null : fieldWorld(G.place);
        var host2 = document.getElementById('bwHost');
        if (w2 && host2 && !P) renderWorld(host2, w2, false);
      }
    } catch (e) { }
  }, 60);

  /* ── 파기·놓기 ─────────────────────────────── */
  function digAt(w, x, y, isMine) {
    var z = w.pos.z, c = cellOf(w, x, y, z);
    var d = c.d;
    if (c.k === 'air') return { ok: false, msg: '빈 곳이다' };
    if (d.water) {
      // 물을 뚫으면 차오른다
      if (hasNear(w, x, y, z, 'drain')) { setCell(w, x, y, z, 'air'); toast('배수로로 물이 빠졌다'); return { ok: true }; }
      setCell(w, x, y, z, 'water');
      G.hp = Math.max(1, G.hp - 4); w.flooded++;
      toast('지하수가 터졌다 · 물이 차오른다 · 체력 -4');
      return { ok: false };
    }
    if (d.lava) {
      if (hasNear(w, x, y, z, 'seal')) { toast('차단벽이 불길을 막았다'); return { ok: false }; }
      setCell(w, x, y, z, 'lava'); G.hp = Math.max(1, G.hp - 10); w.burned++;
      toast('용암이 터졌다 · 불길이 올라온다 · 체력 -10');
      return { ok: false };
    }
    if (!d.water && !d.lava && !d.gas) {
      var light = { g: 'rgba(178,214,142,A)', d: 'rgba(214,182,138,A)', s: 'rgba(206,206,214,A)', t: 'rgba(120,168,96,A)', f: 'rgba(196,168,120,A)', F: 'rgba(240,222,130,A)' }[k] || 'rgba(210,190,160,A)';
      speck(x, y, ts, k, dark, 5, light);
      speck(x, y + 7, ts, k, dark, 4, 'rgba(18,12,7,A)');
    }
    if (d.gas) { G.hp = Math.max(1, G.hp - 5); toast('독가스가 뿜어졌다 · 체력 -5'); }
    var tier = tierOf();
    if (d.t >= 99) { toast('단단한 암반이라 캘 수 없다'); return { ok: false }; }
    if (d.t > tier) { toast(TIERN[d.t] + '이(가) 있어야 캔다 · 지금은 ' + TIERN[tier]); return { ok: false }; }
    var drop = d.drop;
    setCell(w, x, y, z, 'air');
    if (drop) addItem(drop, 1 + (Math.random() < .25 ? 1 : 0));
    var T = state(); T.dug++;
    // 천장 무너짐
    if (isMine && z >= 1) {
      var open = 0;
      for (var oy = -2; oy <= 2; oy++) for (var ox = -2; ox <= 2; ox++) {
        var cc = cellOf(w, x + ox, y + oy, z);
        if (cc.k === 'air' || cc.k === 'beam') open++;
      }
      if (open > 13 && !hasNear(w, x, y, z, 'beam') && Math.random() < .5) {
        G.hp = Math.max(1, G.hp - 8); w.collapsed++;
        setCell(w, x, y, z, 'rubble');
        toast('천장이 무너졌다 · 체력 -8 · 받침 기둥을 세워야 한다');
        return { ok: false };
      }
    }
    if (isMine && z >= 1 && !hasNear(w, x, y, z, 'beam') && open > 9 && Math.random() < .2) {
      toast('돌이 우수수 떨어진다 · 받침 기둥이 필요하다');
    }
    toast((MAT[drop] || d.n) + '을(를) 캤다');
    return { ok: true };
  }
  function hasNear(w, x, y, z, prop) {
    for (var oy = -2; oy <= 2; oy++) for (var ox = -2; ox <= 2; ox++) {
      var c = cellOf(w, x + ox, y + oy, z).d;
      if (c[prop]) return true;
    }
    return false;
  }
  function placeAt(w, x, y, kind) {
    var z = w.pos.z, c = cellOf(w, x, y, z);
    if (c.k !== 'air') return { ok: false, msg: '빈 곳에만 놓는다' };
    var cost = { beam: { wood: 2 }, drain: { stone: 2 }, seal: { stone: 3 }, torch: { wood: 1, coal: 1 }, house: { wood: 6, stone: 2 }, door: { wood: 2 }, farm: { dirt: 2 }, bridge: { wood: 2 }, boat: { wood: 4 } }[kind];
    if (cost) for (var k in cost) if ((G.bag[k] || 0) < cost[k]) return { ok: false, msg: '재료가 모자란다 · ' + Object.keys(cost).map(function (m) { return (MAT[m] || m) + ' ' + cost[m]; }).join(' · ') };
    if (cost) for (var k2 in cost) G.bag[k2] = (G.bag[k2] || 0) - cost[k2];
    setCell(w, x, y, z, kind);
    if (kind === 'house') { w.houses = (w.houses || 0) + 1; }
    return { ok: true, msg: B[kind].n + '을(를) 놓았다' };
  }

  /* ── 화면 ─────────────────────────────────── */
  function head(t) { return '<div class="pad"><div class="sechead"><span>' + t + '</span></div>'; }
  function ctrl(w, isMine) {
    var S = state(), tier = tierOf();
    return '<div class="bwhud">' +
      '<div class="bwrow"><span class="pill ' + (S.mode === '파기' ? 'hot' : 'ok') + '">' + S.mode + '</span>' +
      '<span class="pill">' + TIERN[tier] + '</span>' +
      (isMine ? '<span class="pill">' + (w.pos.z + 1) + '층</span>' : '<span class="pill">' + (REG[G.place] ? REG[G.place].name : '') + '</span>') +
      '<span class="small" style="margin-left:auto">' + G.day + '일째 ' + G.hour + '시</span></div>' +
      '<div class="grid4 mt6">' +
      '<button class="btn sm' + (S.mode === '파기' ? ' gold' : '') + '" onclick="A(\'bwMode\',\'파기\')">파기</button>' +
      '<button class="btn sm' + (S.mode === '쌓기' ? ' gold' : '') + '" onclick="A(\'bwMode\',\'쌓기\')">쌓기</button>' +
      '<button class="btn sm" onclick="A(\'bwZoom\',1)">확대</button>' +
      '<button class="btn sm" onclick="A(\'bwZoom\',-1)">축소</button>' +
      '</div>' +
      '<div class="grid4 mt6">' +
      (isMine ? '<button class="btn sm" onclick="A(\'bwLayer\',-1)">위로</button><button class="btn sm" onclick="A(\'bwLayer\',1)">아래로</button>' :
        '<button class="btn sm" onclick="A(\'bwField\',\'물길\')">물길</button><button class="btn sm" onclick="A(\'bwField\',\'배\')">배</button>') +
      '<button class="btn sm" onclick="A(\'bwAuto\')">일꾼 맡기기</button>' +
      '<button class="btn sm" onclick="A(\'bwPick\')">놓을 것</button>' +
      '<button class="btn sm" onclick="A(\'bwThrow\')">돌을 던진다</button>' +
      '</div></div>';
  }
  function renderMine(sc) {
    ensureItems();
    var w = mineWorld(G.bwSite || (G.mine && G.mine.cur) || 'm1');
    var lay = window.mineLayerInfo ? mineLayerInfo(w.id) : { n: 1 };
    var T = state();
    sc.innerHTML = head('광산 · 블록 파기') +
      '<div class="small">' + (window.mineById && mineById(w.id) ? mineById(w.id).name : '광산') + ' · 깊이 ' + w.pos.z + '층 · 캔 칸 ' + T.dug + ' · 놓은 것 ' + T.built + ' · 무너짐 ' + w.collapsed + ' · 침수 ' + w.flooded + '</div>' +
      (window.SNK ? SNK.hud() : '') +
      ctrl(w, true) +
      '<div class="bwwrap"><div id="bwHost" class="bwhost"></div></div>' +
      '<div class="pad" style="padding-top:8px"><div class="small">칸을 짚으면 그 자리를 캔다. 빈 곳을 짚으면 걸어간다. 도구가 모자란 돌은 캐지 못한다.</div>' +
      '<div class="grid2 mt6"><button class="btn" onclick="go(\'mines\')">광산 관리</button>' +
      '<button class="btn" onclick="A(\'bwGoUCity\')">지하 마을</button></div>' +
      '<button class="btn ghost wide mt6" onclick="go(\'region\')">광산에서 나온다</button></div>';
    var host = document.getElementById('bwHost');
    if (host) {
      renderWorld(host, w, true);
      host.addEventListener('click', function (e) {
        var r = host.getBoundingClientRect();
        var ts = TS;
        var cols = Math.ceil(viewW / ts) + 1, rows = Math.ceil(viewH / ts) + 1;
        var ox = Math.round((anim.x || w.pos.x) - cols / 2 + .5), oy = Math.round((anim.y || w.pos.y) - rows / 2 + .5);
        var x = Math.floor((e.clientX - r.left) / (r.width / viewW) / ts) + ox;
        var y = Math.floor((e.clientY - r.top) / (r.height / viewH) / ts) + oy;
        ACT.bwTap(x, y);
      });
      host.style.touchAction = 'none';
    }
  }
  function renderField(sc) {
    ensureItems();
    var w = fieldWorld(G.place);
    var T = state();
    sc.innerHTML = head('들판 · 블록 세계') +
      '<div class="small">' + (REG[G.place] ? REG[G.place].name : '') + ' · ' + G.season + ' · ' + G.weather + ' · 캔 칸 ' + T.dug + ' · 지은 것 ' + T.built + ' · 나무 ' + (w.trees || 0) + '</div>' +
      (window.SNK ? SNK.hud() : '') +
      ctrl(w, false) +
      '<div class="bwwrap"><div id="bwHost" class="bwhost"></div></div>' +
      '<div class="pad" style="padding-top:8px"><div class="small">나무를 베고 돌을 캐고 땅을 고른다. 집을 쌓고 밭을 일구고 물길을 낸다. 마물을 만나면 싸운다.</div>' +
      '<div class="grid2 mt6"><button class="btn" onclick="go(\'hunt\')">사냥터 지도</button><button class="btn" onclick="go(\'region\')">마을로 돌아간다</button></div></div>';
    spawnActors(w);
    var host = document.getElementById('bwHost');
    if (host) {
      renderWorld(host, w, false);
      host.addEventListener('click', function (e) {
        var r = host.getBoundingClientRect();
        var ts = TS;
        var cols = Math.ceil(viewW / ts) + 1, rows = Math.ceil(viewH / ts) + 1;
        var ox = Math.round((anim.x || w.pos.x) - cols / 2 + .5), oy = Math.round((anim.y || w.pos.y) - rows / 2 + .5);
        var x = Math.floor((e.clientX - r.left) / (r.width / viewW) / ts) + ox;
        var y = Math.floor((e.clientY - r.top) / (r.height / viewH) / ts) + oy;
        ACT.bwTap(x, y);
      });
      host.style.touchAction = 'none';
    }
  }
  function spawnActors(w) {
    if (w.actors && w.actors.length) return;
    w.actors = [];
    var r = rnd(hash('act|' + w.id));
    var pool = (REG[w.id] && REG[w.id].mobs) || ['goblin2', 'wolf'];
    for (var i = 0; i < 7; i++) {
      var ax = Math.round(w.pos.x + (r() - .5) * 18), ay = Math.round(w.pos.y + (r() - .5) * 16);
      ax = Math.max(2, Math.min(FW - 3, ax)); ay = Math.max(2, Math.min(FH - 3, ay));
      w.actors.push({
        x: ax, y: ay, kind: r() < .5 ? '짐승' : '사람',
        mob: r() < .35, dir: r() * 6.28, id: pool[Math.floor(r() * pool.length)]
      });
    }
  }
  function refreshMobs() {
    var w = fieldWorld(G.place);
    if (!w.actors) return;
    w.actors.forEach(function (a) {
      a.dir = (a.dir || 0) + (Math.random() - .5) * 1.1;
      if (Math.random() < .5) {
        var nx = Math.max(1, Math.min(FW - 2, a.x + (Math.random() < .5 ? -1 : 1)));
        var ny = Math.max(1, Math.min(FH - 2, a.y + (Math.random() < .5 ? -1 : 1)));
        a.x = nx; a.y = ny;
      }
      // 너무 멀리 가면 플레이어 근처로 돌아온다
      if (Math.hypot(a.x - w.pos.x, a.y - w.pos.y) > 13) {
        a.x = Math.max(2, Math.min(FW - 3, w.pos.x + Math.round((Math.random() - .5) * 14)));
        a.y = Math.max(2, Math.min(FH - 3, w.pos.y + Math.round((Math.random() - .5) * 12)));
      }
    });
  }
  window.bwWorld = { mine: mineWorld, field: fieldWorld, cell: cellOf };
  var oldR0 = render;
  render = function () {
    oldR0();
    try {
      var host = document.getElementById('minimapHost');
      if (host) host.style.display = (['mine', 'field', 'inside', 'battle', 'dun2'].indexOf(UI.view) >= 0) ? 'none' : '';
    } catch (e) { }
  };
  VIEWS.mine = renderMine;
  VIEWS.field = renderField;

  /* ── 동작 ─────────────────────────────────── */
  ACT.bwTap = function (x, y) {
    var isMine = UI.view === 'mine';
    var w = isMine ? mineWorld(G.bwSite || (G.mine && G.mine.cur) || 'm1') : fieldWorld(G.place);
    var S = state();
    if (x < 0 || y < 0 || x >= (isMine ? MW : FW) || y >= (isMine ? MH : FH)) return;
    UI.bwTarget = { x: x, y: y, z: w.pos.z };
    var dx = Math.abs(x - w.pos.x), dy = Math.abs(y - w.pos.y);
    var c = cellOf(w, x, y, w.pos.z);
    if (S.mode === '쌓기') {
      if (dx + dy > 2.2) { walkTo(w, x, y, isMine, function () { ACT.bwTap(x, y); }); return; }
      var kind = S.place || 'beam';
      var res = placeAt(w, x, y, kind);
      toast(res.msg); S.built++;
      render(); return;
    }
    // 파기
    if (c.k === 'air') { walkTo(w, x, y, isMine, null); render(); return; }
    if (dx + dy > 1.2) {
      // 가까이 걸어가서 캔다
      var near = nearestFree(w, x, y, isMine);
      if (near) { walkTo(w, near.x, near.y, isMine, function () { digAt(w, x, y, isMine); render(); }); render(); return; }
    }
    var r2 = digAt(w, x, y, isMine);
    if (r2 && r2.ok) { }
    render();
  };
  function nearestFree(w, x, y, isMine) {
    var opts = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (var i = 0; i < opts.length; i++) {
      var nx = x + opts[i][0], ny = y + opts[i][1];
      if (passable(w, nx, ny, w.pos.z)) return { x: nx, y: ny };
    }
    return null;
  }
  ACT.bwMode = function (m) { state().mode = m; render(); };
  ACT.bwZoom = function (d) {
    TS = Math.max(16, Math.min(46, TS + d * 5));
    render();
  };
  ACT.bwLayer = function (d) {
    var w = mineWorld(G.bwSite || (G.mine && G.mine.cur) || 'm1');
    var nz = w.pos.z + d;
    if (nz < 0 || nz >= MD) { toast('더 갈 수 없다'); return; }
    if (cellOf(w, w.pos.x, w.pos.y, nz).k !== 'air') { toast('아직 뚫지 않은 층이다 · 먼저 파 내려가야 한다'); return; }
    w.pos.z = nz; advance(0); render();
  };
  ACT.bwPick = function () {
    var list = [['받침 기둥', 'beam'], ['배수로', 'drain'], ['차단벽', 'seal'], ['횃불', 'torch'], ['집', 'house'], ['문', 'door']];
    modal('<h3>놓을 것</h3><div class="grid2 mt10">' + list.map(function (x) {
      return '<button class="btn sm" onclick="closeModal();A(\'bwPlace\',\'' + x[1] + '\')">' + x[0] + '</button>';
    }).join('') + '</div><button class="btn ghost wide mt10" onclick="closeModal()">닫는다</button>');
  };
  ACT.bwPlace = function (k) { state().place = k; state().mode = '쌓기'; render(); };
  ACT.bwField = function (k) {
    var w = fieldWorld(G.place);
    if (k === '물길') { ACT.bwPlace('bridge'); toast('물길에는 다리를 놓는다'); }
    else { ACT.bwPlace('boat'); toast('물가에 배를 띄운다'); }
  };
  ACT.bwAuto = function () {
    var S = state();
    var w = UI.view === 'mine' ? mineWorld(G.bwSite || (G.mine && G.mine.cur) || 'm1') : fieldWorld(G.place);
    var n = 0, gain = 0;
    for (var i = 0; i < 40 && n < 6; i++) {
      var x = w.pos.x + Math.floor(Math.random() * 5) - 2, y = w.pos.y + Math.floor(Math.random() * 5) - 2;
      var c = cellOf(w, x, y, w.pos.z);
      if (c.k !== 'air' && c.d.drop && c.d.t <= tierOf() && !c.d.solid) {
        setCell(w, x, y, w.pos.z, 'air'); addItem(c.d.drop, 1); n++; gain++;
      }
    }
    advance(2);
    toast('일꾼이 ' + gain + '칸을 캐냈다'); render();
  };
  ACT.bwGoUCity = function () {
    var w = mineWorld(G.bwSite || (G.mine && G.mine.cur) || 'm1');
    if ((w.houses || 0) < 1) { toast('먼저 판 공간에 집을 지어야 한다'); return; }
    go('ucity');
  };

  /* 광산 화면·들판 입구 붙이기 */
  var oldMines = VIEWS.mines;
  VIEWS.mines = function (sc) {
    oldMines(sc);
    sc.innerHTML = '<div class="pad" style="padding-bottom:0"><button class="btn gold wide" onclick="A(\'bwEnterMine\')">블록으로 광산에 들어간다</button></div>' + sc.innerHTML;
  };
  ACT.bwEnterMine = function (id) {
    miningInit();
    var cur = id || Object.keys(G.mine.rights || {})[0] || 'm1';
    G.bwSite = cur;
    mineWorld(cur);
    go('mine');
  };
  var oldRegionF = VIEWS.region;
  VIEWS.region = function (sc) {
    oldRegionF(sc);
    if (window.tmIsTown && tmIsTown(G.place)) return;
    if (sc.querySelector('.hfwrap')) return;
    sc.innerHTML = '<div class="pad" style="padding-bottom:0"><button class="btn gold wide" onclick="A(\'bwEnterField\')">블록 세계로 걸어 들어간다</button></div>' + sc.innerHTML;
  };
  ACT.bwEnterField = function () { fieldWorld(G.place); go('field'); };
  // 사냥터 지도에서도 블록 세계로
  var oldHunt = VIEWS.hunt;
  VIEWS.hunt = function (sc) {
    oldHunt(sc);
    if (sc.querySelector('.hfwrap') || sc.dataset.hfList) return;
    sc.innerHTML = '<div class="pad" style="padding-bottom:0"><button class="btn gold wide" onclick="A(\'bwEnterField\')">이 들판을 블록 세계로 걷는다</button></div>' + sc.innerHTML;
  };
})();
