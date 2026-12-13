/* ── 칸으로 짓는 세상: 블록 · 도구 · 횃불 · 밭 · 짐승 ───────────
   칸 하나를 캐고 놓아 집·작업장·성벽을 세운다. 밤이면 어두운 곳에
   몬스터가 나오고, 횃불이 그 자리를 막는다. 지은 것은 저장된다. */
(function () {
  var W = 16, H = 12;
  var TILES = {
    'g': { n: '풀', c: '#3c5a34', solid: 0, drop: 'dirt', dq: 1 },
    'd': { n: '흙', c: '#6b4a2f', solid: 0, drop: 'dirt', dq: 2 },
    's': { n: '돌', c: '#5a5a62', solid: 0, drop: 'stone', dq: 3 },
    't': { n: '나무', c: '#2f4a26', solid: 0, drop: 'wood', dq: 3 },
    'w': { n: '물', c: '#2b4a6b', solid: 0, drop: '', dq: 0, water: 1 },
    'W': { n: '나무벽', c: '#8a5a2b', solid: 1, drop: 'wood', dq: 1 },
    'S': { n: '돌벽', c: '#7a7a86', solid: 1, drop: 'stone', dq: 1 },
    'H': { n: '집벽', c: '#a8763f', solid: 1, drop: 'wood', dq: 1 },
    'R': { n: '지붕', c: '#6b3a2a', solid: 1, drop: 'wood', dq: 1 },
    'D': { n: '문', c: '#c9a15a', solid: 0, drop: 'wood', dq: 1, door: 1 },
    'T': { n: '횃불', c: '#e8a23c', solid: 0, drop: 'torch', dq: 0, torch: 1 },
    'C': { n: '상자', c: '#b07b3a', solid: 1, drop: 'chest', dq: 0, chest: 1 },
    'B': { n: '침대', c: '#a34a4a', solid: 0, drop: 'bed', dq: 0, bed: 1 },
    'f': { n: '밭', c: '#7a5a32', solid: 0, drop: 'dirt', dq: 1, farm: 1 },
    'F': { n: '익은 밭', c: '#c9b34a', solid: 0, drop: 'grain', dq: 4, farm: 1, grown: 1 },
    'o': { n: '우물', c: '#3a6a8a', solid: 0, drop: 'stone', dq: 1, well: 1 },
    'a': { n: '작업대', c: '#9a7a4a', solid: 1, drop: 'wood', dq: 0, bench: 1 },
    'A': { n: '화덕', c: '#8a4a2a', solid: 1, drop: 'stone', dq: 1, forge: 1 }
  };
  var PLACE_KINDS = [
    { k: 'W', n: '나무벽', cost: { wood: 2 }, desc: '집·창고의 벽' },
    { k: 'S', n: '돌벽', cost: { stone: 2 }, desc: '성벽·우물가' },
    { k: 'H', n: '집벽', cost: { wood: 2, stone: 1 }, desc: '사람이 사는 벽' },
    { k: 'R', n: '지붕', cost: { wood: 2 }, desc: '비를 막는다' },
    { k: 'D', n: '문', cost: { wood: 3 }, desc: '드나드는 곳' },
    { k: 'T', n: '횃불', cost: { wood: 1, coal: 1 }, desc: '밤의 어둠을 밀어낸다' },
    { k: 'C', n: '상자', cost: { wood: 5 }, desc: '재료를 넣어 둔다' },
    { k: 'B', n: '침대', cost: { wood: 4, fiber: 3 }, desc: '밤을 건너뛴다' },
    { k: 'a', n: '작업대', cost: { wood: 4 }, desc: '도구를 만든다' },
    { k: 'A', n: '화덕', cost: { stone: 4, coal: 2 }, desc: '쇠를 다린다' },
    { k: 'f', n: '밭', cost: { dirt: 2 }, desc: '씨를 뿌린다' },
    { k: 'o', n: '우물', cost: { stone: 6 }, desc: '물을 긷는다' }
  ];
  var CRAFT = [
    { id: 'torch', n: '횃불 3개', cost: { wood: 1, coal: 1 }, get: { torch: 3 } },
    { id: 'chest', n: '상자', cost: { wood: 6 }, get: { chest: 1 } },
    { id: 'bed', n: '침대', cost: { wood: 5, fiber: 3 }, get: { bed: 1 } },
    { id: 'pick', n: '돌 곡괭이', cost: { wood: 2, stone: 3 }, get: { pick: 1 } },
    { id: 'axe', n: '돌 도끼', cost: { wood: 2, stone: 2 }, get: { axe: 1 } },
    { id: 'sword', n: '돌 검', cost: { wood: 1, stone: 2 }, get: { sword: 1 } },
    { id: 'bucket', n: '물동이', cost: { wood: 3, iron: 1 }, get: { bucket: 1 } },
    { id: 'lantern', n: '등잔', cost: { iron: 1, coal: 2 }, get: { lantern: 1 } }
  ];
  var ANIMALS = [
    { id: '닭', food: 'grain', out: '알', c: '#d8c8a0' },
    { id: '염소', food: 'grain', out: '젖', c: '#c8c0b0' },
    { id: '돼지', food: 'grain', out: '고기', c: '#c08a8a' },
    { id: '양', food: 'fiber', out: '털', c: '#e0e0d8' }
  ];

  function J(n, k) { return window.josa ? josa(n, k) : n; }
  function state() {
    if (!G.build2) G.build2 = { places: {}, animals: {}, log: [], craft: 0, placed: 0, broken: 0 };
    if (!G.build2.places) G.build2.places = {};
    if (!G.build2.animals) G.build2.animals = {};
    return G.build2;
  }
  window.blockInit = function (place) {
    var B = state(), id = place || G.place || 'village';
    if (B.places[id]) return B.places[id];
    var seed = 0;
    for (var i = 0; i < id.length; i++) seed += id.charCodeAt(i) * (i + 3);
    var tiles = [], rnd = function (n) { seed = (seed * 9301 + 49297) % 233280; return Math.floor(seed / 233280 * n); };
    for (var y = 0; y < H; y++) {
      var row = '';
      for (var x = 0; x < W; x++) {
        var r = rnd(100);
        if (r < 7) row += 'w';
        else if (r < 20) row += 't';
        else if (r < 30) row += 's';
        else if (r < 40) row += 'd';
        else row += 'g';
      }
      tiles.push(row.split(''));
    }
    // 가운데 작은 빈터
    for (var yy = 5; yy < 8; yy++) for (var xx = 6; xx < 10; xx++) if (tiles[yy][xx] === 't' || tiles[yy][xx] === 's') tiles[yy][xx] = 'g';
    var p = {
      id: id, tiles: tiles, mats: { wood: 8, stone: 4, dirt: 4, grain: 3, seed: 3, coal: 2, iron: 0, fiber: 2 },
      items: { torch: 2, chest: 0, bed: 0, pick: 1, axe: 1, sword: 1, bucket: 0, lantern: 0 },
      animals: [], mobs: [], day: G.day, built: 0
    };
    B.places[id] = p;
    return p;
  };
  window.blockAt = function (place) { return blockInit(place); };
  function tinfo(ch) { return TILES[ch] || TILES.g; }
  function hasMats(p, cost) {
    for (var k in cost) if ((p.mats[k] || 0) < cost[k]) return false;
    return true;
  }
  function pay(p, cost) { for (var k in cost) p.mats[k] = (p.mats[k] || 0) - cost[k]; }
  function gain(p, k, n) { if (!k) return; p.mats[k] = (p.mats[k] || 0) + (n || 1); }

  /* ── 캐기·놓기 ─────────────────────────────── */
  window.blockBreak = function (x, y, place) {
    var p = blockInit(place);
    if (x < 0 || y < 0 || x >= W || y >= H) return { ok: false, msg: '땅 밖이다' };
    var ch = p.tiles[y][x], t = tinfo(ch);
    if (t.water) return { ok: false, msg: '물은 캘 수 없다' };
    if (ch === 'g' || ch === 'd' || ch === 's' || ch === 't' || ch === 'F' || ch === 'f') {
      // 자연 그대로
    } else if (t.bed && p.day !== G.day) { /* 침대는 캐도 된다 */ }
    if (t.torch) p.items.torch = (p.items.torch || 0) + 1;
    else if (t.chest) p.items.chest = (p.items.chest || 0) + 1;
    else if (t.bed) p.items.bed = (p.items.bed || 0) + 1;
    else gain(p, t.drop, t.dq);
    if (t.grown) gain(p, 'grain', 2);
    p.tiles[y][x] = 'g';
    state().broken++;
    if (ch === 'T') checkMobs(p);
    return { ok: true, msg: J(t.n,'을') + ' 캐서 ' + J(t.drop ? (MAT_NAME[t.drop] || t.drop) : '아무것도','을') + ' 얻었다' };
  };
  var MAT_NAME = { gold: '금화', wood: '나무', stone: '돌', dirt: '흙', grain: '곡식', seed: '씨앗', coal: '석탄', iron: '쇠', fiber: '섬유' };
  window.MAT_NAME = MAT_NAME;
  window.blockPlace = function (x, y, kind, place) {
    var p = blockInit(place);
    if (x < 0 || y < 0 || x >= W || y >= H) return { ok: false, msg: '땅 밖이다' };
    var def = null;
    PLACE_KINDS.forEach(function (k) { if (k.k === kind) def = k; });
    if (!def) return { ok: false, msg: '그런 블록은 없다' };
    var cur = p.tiles[y][x];
    if (cur !== 'g' && cur !== 'd') return { ok: false, msg: '빈 땅에만 놓을 수 있다' };
    if (!hasMats(p, def.cost)) return { ok: false, msg: '재료가 모자란다 · ' + matText(def.cost) };
    pay(p, def.cost);
    p.tiles[y][x] = kind;
    p.built++;
    if (kind === 'T') checkMobs(p);
    return { ok: true, msg: J(def.n,'을') + ' 놓았다' };
  };
  window.blockPlaceItem = function (x, y, kind, place) {
    // 만든 물건(횃불·상자·침대)을 재료 없이 놓는다
    var p = blockInit(place);
    if (!(p.items[kind] > 0)) return { ok: false, msg: '만든 것이 없다' };
    if (p.tiles[y][x] !== 'g' && p.tiles[y][x] !== 'd') return { ok: false, msg: '빈 땅에만 놓을 수 있다' };
    p.items[kind]--; p.tiles[y][x] = kind === 'torch' ? 'T' : kind === 'chest' ? 'C' : kind === 'bed' ? 'B' : kind;
    p.built++;
    if (kind === 'torch') checkMobs(p);
    return { ok: true, msg: '놓았다' };
  };
  function matText(cost) {
    var o = [];
    for (var k in cost) o.push((MAT_NAME[k] || k) + ' ' + cost[k]);
    return o.join(' · ');
  }
  window.blockCraft = function (id, place) {
    var p = blockInit(place), rec = null;
    CRAFT.forEach(function (c) { if (c.id === id) rec = c; });
    if (!rec) return { ok: false, msg: '그런 만듦새는 없다' };
    if (!hasMats(p, rec.cost)) return { ok: false, msg: '재료가 모자란다 · ' + matText(rec.cost) };
    pay(p, rec.cost);
    for (var k in rec.get) { if (k === 'torch' || k === 'chest' || k === 'bed' || k === 'pick' || k === 'axe' || k === 'sword' || k === 'bucket' || k === 'lantern') p.items[k] = (p.items[k] || 0) + rec.get[k]; else gain(p, k, rec.get[k]); }
    state().craft++;
    return { ok: true, msg: J(rec.n,'을') + ' 만들었다' };
  };

  /* ── 밭 ───────────────────────────────────── */
  window.blockTill = function (x, y, place) {
    var p = blockInit(place), ch = p.tiles[y][x];
    if (ch !== 'g' && ch !== 'd') return { ok: false, msg: '풀이나 흙만 밭으로 만들 수 있다' };
    if (!hasMats(p, { dirt: 1 })) return { ok: false, msg: '흙이 모자란다' };
    pay(p, { dirt: 1 });
    p.tiles[y][x] = 'f';
    return { ok: true, msg: '밭을 갈았다' };
  };
  window.blockPlant = function (x, y, place) {
    var p = blockInit(place);
    if (p.tiles[y][x] !== 'f') return { ok: false, msg: '먼저 밭을 갈아야 한다' };
    if ((p.mats.seed || 0) <= 0) return { ok: false, msg: '씨앗이 없다' };
    p.mats.seed--; p.tiles[y][x] = 'f2';
    return { ok: true, msg: '씨를 뿌렸다 · 사흘이면 익는다' };
  };
  window.blockHarvest = function (x, y, place) {
    var p = blockInit(place);
    if (p.tiles[y][x] !== 'F') return { ok: false, msg: '아직 익지 않았다' };
    p.tiles[y][x] = 'f';
    gain(p, 'grain', 3); gain(p, 'seed', 1);
    return { ok: true, msg: '곡식 3단과 씨앗을 거뒀다' };
  };

  /* ── 짐승 ─────────────────────────────────── */
  window.blockAnimal = function (place) {
    var p = blockInit(place);
    if (!p.animals.length) {
      for (var i = 0; i < 3; i++) {
        var a = ANIMALS[i % ANIMALS.length];
        p.animals.push({ id: 'a' + i, kind: a.id, x: 2 + rnd(W - 4), y: 2 + rnd(H - 4), tame: 0, hunger: 50 + rnd(40), out: a.out, food: a.food });
      }
    }
    return p.animals;
  };
  window.blockFeed = function (idx, place) {
    var p = blockInit(place); blockAnimal(place);
    var a = p.animals[idx]; if (!a) return { ok: false, msg: '짐승이 없다' };
    if ((p.mats.grain || 0) <= 0) return { ok: false, msg: '곡식이 없다' };
    p.mats.grain--; a.hunger = Math.min(100, a.hunger + 25);
    if (!a.tame && a.hunger > 80 && chance(.5)) { a.tame = 1; return { ok: true, msg: J(a.kind,'이') + ' 손을 따랐다 · 길들었다' }; }
    if (!a.tame) return { ok: true, msg: J(a.kind,'이') + ' 먹이를 받아 먹었다' };
    return { ok: true, msg: J(a.kind,'이') + ' 배불러 한다' };
  };
  function chance(p) { return Math.random() < p; }
  function rnd(n) { return Math.floor(Math.random() * n); }

  /* ── 밤과 몬스터 ───────────────────────────── */
  function lightMap(p) {
    var L = [];
    for (var y = 0; y < H; y++) { L.push([]); for (var x = 0; x < W; x++) L[y].push(0); }
    for (var yy = 0; yy < H; yy++) for (var xx = 0; xx < W; xx++) {
      if (p.tiles[yy][xx] === 'T') {
        for (var dy = -3; dy <= 3; dy++) for (var dx = -3; dx <= 3; dx++) {
          var nx = xx + dx, ny = yy + dy;
          if (nx >= 0 && ny >= 0 && nx < W && ny < H) {
            var d = Math.max(Math.abs(dx), Math.abs(dy));
            if (d <= 3) L[ny][nx] = Math.max(L[ny][nx], 4 - d);
          }
        }
      }
    }
    return L;
  }
  window.blockLightMap = lightMap;
  window.blockDarkCells = function (place) {
    var p = blockInit(place), L = lightMap(p), n = 0;
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var t = tinfo(p.tiles[y][x]);
      if (!t.solid && !t.water && L[y][x] === 0) n++;
    }
    return n;
  };
  function checkMobs(p) {
    if (!window.isNight || !isNight()) { p.mobs = []; return; }
    var L = lightMap(p), spots = [];
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var t = tinfo(p.tiles[y][x]);
      if (!t.solid && !t.water && L[y][x] === 0) spots.push([x, y]);
    }
    var want = Math.min(6, Math.floor(spots.length / 12));
    if (spots.length === 0) want = 0;
    p.mobs = p.mobs.filter(function (m) { return (L[m.y] || [])[m.x] > 0 ? false : true; });
    while (p.mobs.length < want && spots.length) {
      var s = spots[rnd(spots.length)];
      p.mobs.push({ x: s[0], y: s[1], hp: 12 + rnd(10), kind: pickMob() });
    }
    if (p.mobs.length > 6) p.mobs.length = 6;
  }
  function pickMob() { return ['그림자 쥐', '재의 들개', '굴 망령', '밤 까마귀'][rnd(4)]; }
  window.blockNight = function (place) {
    var p = blockInit(place);
    checkMobs(p);
    return p.mobs.length;
  };
  window.blockFight = function (place) {
    var p = blockInit(place);
    if (!p.mobs.length) return { ok: false, msg: '몬스터가 없다' };
    var m = p.mobs[0];
    var win = Math.random() < 0.55 + (G.level || 1) * 0.02;
    if (win) {
      p.mobs.shift();
      var drops = ['coal', 'iron', 'fiber'];
      var d = drops[rnd(drops.length)]; gain(p, d, 1);
      advance(1);
      return { ok: true, msg: J(m.kind,'을') + ' 물리쳤다 · ' + J(MAT_NAME[d] || d,'을') + ' 얻었다' };
    }
    G.hp = Math.max(1, G.hp - 4); advance(1);
    return { ok: false, msg: m.kind + '에게 물렸다 · 체력이 줄었다' };
  };

  /* ── 시간 흐름 ─────────────────────────────── */
  window.blockTick = function (h) {
    if (!G.build2) return;
    var p = G.build2.places[G.place];
    if (!p) return;
    // 밭이 하루에 한 칸씩 익는다
    if (p.lastGrow !== G.day && G.hour >= 5) {
      p.lastGrow = G.day;
      for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
        if (p.tiles[y][x] === 'f2') p.tiles[y][x] = 'f3';
        else if (p.tiles[y][x] === 'f3') p.tiles[y][x] = 'f4';
        else if (p.tiles[y][x] === 'f4') p.tiles[y][x] = 'F';
      }
    }
    blockAnimal(G.place).forEach(function (a) { a.hunger = Math.max(0, a.hunger - 2); if (a.tame && a.hunger > 40 && chance(.2)) gain(p, a.out === '알' ? 'grain' : a.out === '털' ? 'fiber' : 'grain', 1); });
    if (window.isNight && isNight()) blockNight(G.place);
    else if (p.mobs.length) p.mobs = [];
  };

  window.blockStats = function (place) {
    var p = blockInit(place), st = { wall: 0, house: 0, torch: 0, farm: 0, grown: 0, water: 0, animals: 0, tamed: 0, mobs: p.mobs.length, dark: blockDarkCells(place), built: p.built };
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var ch = p.tiles[y][x];
      if (ch === 'W' || ch === 'S' || ch === 'H') st.wall++;
      if (ch === 'H' || ch === 'R' || ch === 'D') st.house++;
      if (ch === 'T') st.torch++;
      if (ch === 'f' || ch === 'f2' || ch === 'f3' || ch === 'f4' || ch === 'F') st.farm++;
      if (ch === 'F') st.grown++;
      if (ch === 'w') st.water++;
    }
    p.animals.forEach(function (a) { st.animals++; if (a.tame) st.tamed++; });
    st.mats = p.mats; st.items = p.items;
    return st;
  };
  window.blockFacts = function () {
    var B = state(), places = Object.keys(B.places).length, tiles = 0, torch = 0, mobs = 0;
    Object.keys(B.places).forEach(function (id) { var p = B.places[id]; torch += blockStats(id).torch; mobs += p.mobs.length; tiles += W * H; });
    return { places: places, tiles: tiles * places, torch: torch, mobs: mobs, built: B.placed || 0, craft: B.craft, broken: B.broken };
  };

  /* ── 화면 ─────────────────────────────────── */
  function head(t) { return '<div class="pad"><div class="sechead"><span>' + t + '</span></div>'; }
  function tileShow(ch, x, y, p, L) {
    var t = tinfo(ch);
    if (ch === 'f2' || ch === 'f3' || ch === 'f4') t = { n: '자라는 밭', c: '#6d8a3a' };
    var dark = L[y][x] === 0, night = window.isNight && isNight();
    var mark = '';
    if (ch === 'T') mark = '불';
    else if (ch === 'C') mark = '상';
    else if (ch === 'B') mark = '침';
    else if (ch === 'D') mark = '문';
    else if (ch === 'o') mark = '물';
    else if (ch === 'a') mark = '대';
    else if (ch === 'A') mark = '화';
    else if (ch === 'F') mark = '곡';
    else if (ch === 'f2' || ch === 'f3' || ch === 'f4') mark = '새';
    var mob = p.mobs.filter(function (m) { return m.x === x && m.y === y; })[0];
    if (mob) mark = '몬';
    return '<button class="bcell' + (night && dark ? ' bdark' : '') + (mob ? ' bmob' : '') + '" style="background-color:' + t.c + '" title="' + t.n + '" onclick="A(\'blkTap\',' + x + ',' + y + ')">' + (mark || '') + '</button>';
  }
  VIEWS.blocks = function (sc) {
    var p = blockInit(G.place), L = lightMap(p), st = blockStats(G.place);
    var pal = UI.pal || 'W';
    var animals = blockAnimal(G.place);
    sc.innerHTML = head('칸으로 짓는 땅 · ' + (REG[G.place] ? REG[G.place].name : G.place)) +
      '<div class="small">칸을 눌러 캐고, 아래에서 고른 블록을 놓는다. 밤이면 횃불이 없는 곳에 몬스터가 나온다.</div>' +
      '<div class="card"><div class="row between"><span class="small">' + (window.isNight && isNight() ? '밤' : '낮') + ' · ' + G.hour + '시 · ' + G.weather + '</span><span class="small">어두운 칸 ' + st.dark + ' · 몬스터 ' + st.mobs + '</span></div>' +
      '<div class="bgrid mt6">' + p.tiles.map(function (row, y) { return row.map(function (ch, x) { return tileShow(ch, x, y, p, L); }).join(''); }).join('') + '</div>' +
      (st.mobs ? '<button class="btn wide mt6" onclick="A(\'blkFight\')">몬스터와 싸운다 (' + st.mobs + ')</button>' : '') + '</div>' +
      '<div class="card"><h3>재료</h3><div class="small">' + Object.keys(p.mats).map(function (k) { return (MAT_NAME[k] || k) + ' ' + p.mats[k]; }).join(' · ') + '</div>' +
      '<div class="small">만든 것 · ' + Object.keys(p.items).map(function (k) { return itemName2(k) + ' ' + p.items[k]; }).join(' · ') + '</div></div>' +
      '<div class="card"><h3>놓을 블록</h3><div class="grid3 mt6">' + PLACE_KINDS.map(function (k) {
        return '<button class="btn ' + (pal === k.k ? 'gold' : '') + '" onclick="A(\'blkPal\',\'' + k.k + '\')">' + k.n + '<br><span class="small">' + objText(k.cost) + '</span></button>';
      }).join('') + '</div><div class="small mt6">고른 것 · ' + (PLACE_KINDS.filter(function (k) { return k.k === pal; })[0] || { n: '없음' }).n + '</div></div>' +
      '<div class="card"><h3>만들기</h3><div class="grid2 mt6">' + CRAFT.map(function (c) {
        return '<button class="btn sm" onclick="A(\'blkCraft\',\'' + c.id + '\')">' + c.n + '<br><span class="small">' + objText(c.cost) + '</span></button>';
      }).join('') + '</div></div>' +
      '<div class="card"><h3>밭과 짐승</h3><div class="small">밭 ' + st.farm + '칸 · 익은 밭 ' + st.grown + '칸 · 짐승 ' + st.animals + '마리(길든 것 ' + st.tamed + ')</div>' +
      '<div class="grid3 mt6">' + animals.slice(0, 6).map(function (a, i) {
        return '<button class="btn sm" onclick="A(\'blkFeed\',' + i + ')">' + a.kind + (a.tame ? ' · 길듦' : '') + '<br><span class="small">먹이 주기</span></button>';
      }).join('') + '</div>' +
      '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'blkAllTill\')">앞쪽 밭 갈기</button><button class="btn sm" onclick="A(\'blkAllPlant\')">씨 뿌리기</button></div></div>' +
      '<div class="card"><h3>지은 것</h3><div class="small">벽 ' + st.wall + '칸 · 집 ' + st.house + '칸 · 횃불 ' + st.torch + '개 · 놓은 것 ' + st.built + '번</div>' +
      '<div class="small">지은 것은 저장되어 다시 들어와도 그대로다.</div></div>' +
      '<button class="btn ghost wide mt10" onclick="go(\'village\')">마을로 돌아간다</button></div>';
  };
  function itemName2(k) { return { torch: '횃불', chest: '상자', bed: '침대', pick: '곡괭이', axe: '도끼', sword: '검', bucket: '물동이', lantern: '등잔' }[k] || k; }
  function objText(o) { return Object.keys(o).map(function (k) { return (MAT_NAME[k] || k) + ' ' + o[k]; }).join(' · '); }

  VIEWS.blocks = VIEWS.blocks;
  ACT.blkPal = function (k) { UI.pal = k; render(); };
  ACT.blkTap = function (x, y) {
    var p = blockInit(G.place), ch = p.tiles[y][x];
    var mob = p.mobs.filter(function (m) { return m.x === x && m.y === y; })[0];
    if (mob) { var r = blockFight(G.place); toast(r.msg); render(); return; }
    if (ch === 'F') { var h = blockHarvest(x, y, G.place); toast(h.msg); render(); return; }
    if (ch === 'f') { var pl = blockPlant(x, y, G.place); toast(pl.msg); render(); return; }
    if (ch === 'g' || ch === 'd') {
      if (UI.mode === 'break') { var b = blockBreak(x, y, G.place); toast(b.msg); }
      else { var r2 = blockPlace(x, y, UI.pal || 'W', G.place); toast(r2.msg); }
      render(); return;
    }
    if (ch === 'w') { toast('물이다'); return; }
    var b2 = blockBreak(x, y, G.place); toast(b2.msg); render();
  };
  ACT.blkFight = function () { var r = blockFight(G.place); toast(r.msg); render(); };
  ACT.blkCraft = function (id) { var r = blockCraft(id, G.place); toast(r.msg); render(); };
  ACT.blkFeed = function (i) { var r = blockFeed(i, G.place); toast(r.msg); render(); };
  ACT.blkAllTill = function () {
    var p = blockInit(G.place), n = 0;
    for (var y = 0; y < H && n < 6; y++) for (var x = 0; x < W && n < 6; x++) if (p.tiles[y][x] === 'g' && (p.mats.dirt || 0) > 0) { var r = blockTill(x, y, G.place); if (r.ok) n++; }
    toast('밭 ' + n + '칸을 갈았다'); render();
  };
  ACT.blkAllPlant = function () {
    var p = blockInit(G.place), n = 0;
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) if (p.tiles[y][x] === 'f' && (p.mats.seed || 0) > 0) { var r = blockPlant(x, y, G.place); if (r.ok) n++; }
    toast('씨 ' + n + '칸을 뿌렸다'); render();
  };
})();
