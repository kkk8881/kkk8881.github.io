/* ── 입체 마을·도시: 들판과 같은 비스듬한 화면으로 걸어 다닌다 ─────
   성벽과 성문, 포석 길, 여관·대장간·상점·관청·신전·부두, 광장의
   분수와 우물·가로등·시장 좌판, 의뢰 게시판과 마차꾼까지 한 화면에
   세우고, 문 앞까지 걸어가 짚으면 그 시설이 열린다. 주민·상인·
   순찰 경비병·수레가 살아 움직이고 밤에는 등불이 켜진다. */
(function () {
  'use strict';

  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function hash(s) { var x = 2166136261; s = String(s || ''); for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = (x * 16777619) >>> 0; } return x >>> 0; }
  function rngOf(seed) { var x = (seed || 1) % 2147483647; if (x <= 0) x += 2147483646; return function () { x = x * 16807 % 2147483647; return (x - 1) / 2147483646; }; }
  function num(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }
  function isTown(place) { return !!(window.tmIsTown && tmIsTown(place)); }
  function townPal(place) {
    var T = (window.TMK && TMK.TYPES && TMK.TYPES[place]) || null;
    var b = (T && T.base) || {};
    return {
      wall: b.wall || '#cdbb95', roof: b.roof || '#7a4632', roof2: b.roof2 || '#8d5a2e',
      wood: b.wood || '#5a4128', kind: (T && T.kind) || '마을'
    };
  }

  /* ── 마을 배치 ─────────────────────────────── */
  var CACHE = {};
  function build(place) {
    if (CACHE[place]) return CACHE[place];
    var P0 = townPal(place);
    if (place === 'mytown' && window.buildMyTown) {
      var LM = window.buildMyTown(P0);
      CACHE[place] = LM;
      return LM;
    }
    var R = rngOf(hash('town|' + place));
    var W = 46, H = 42, cx = 23;
    var L = {
      W: W, H: H, pave: [], items: [], actors: [], water: null, marks: [],
      road: [[cx, 3.2], [cx, 17]],
      pal: P0, kind: P0.kind, facs: [], sol: [], gate: { x: cx, y: 3.6 }
    };
    var reg = (window.REG && REG[place]) || {};

    /* 길·광장 */
    L.pave.push({ x: cx - 3.0, y: 3, w: 6.0, h: 15, kind: 'cobble' });
    L.pave.push({ x: 5.0, y: 12.0, w: 36, h: 6.2, kind: 'cobble' });
    L.pave.push({ x: 12.6, y: 11.0, w: 20.8, h: 14.0, kind: 'cobble' });

    /* 성벽: 남쪽은 성문 자리를 비운다 */
    [[2.6, 2.6, 16.6, 'x'], [27.0, 2.6, 13.5, 'x'], [2.6, 39.2, 38.4, 'x'],
     [41.0, 2.6, 36.8, 'y'], [2.6, 2.6, 36.8, 'y']].forEach(function (wseg) {
      L.actors.push({ kind: 'build', build: { type: 'wall', len: wseg[2], h: 2.2, axis: wseg[3] }, x: wseg[0], y: wseg[1], dir: 1, hideMini: true });
    });
    L.actors.push({ kind: 'build', build: { type: 'gate', seed: 3 }, x: cx, y: 3.1, dir: 1 });
    L.items.push({
      key: 'gate', kind: 'fac', fac: 'gate', x: cx, y: 5.2, stand: 1.5, label: '성문', sub: '성 밖 들판으로 나간다',
      tone: '#f0d8a4', mini: false
    });
    L.marks.push({ x: cx, y: 3.6, t: 'gate', label: '성문' });
    L.sol.push({ x: cx - 2.6, y: 4.6, w: 5.2, h: 1.4 });

    function put(kindName, bx, by, opt) {
      opt = opt || {};
      var b = {
        type: 'house', w: opt.w || 4.0, d: opt.d || 3.4, h: opt.h || 2.6, rh: opt.rh || 1.5,
        wall: opt.wall || P0.wall, roof: opt.roof || P0.roof, wood: P0.wood,
        roofType: opt.roofType || 'gable', sign: opt.sign || null, door: 'R',
        wallTex: opt.wallTex || (opt.stone ? 'stone' : 'plaster'), roofTex: opt.roofTex || 'tile',
        awning: opt.awning || null, chimney: opt.chimney === undefined ? (opt.type === 'house' ? 1 : 0) : opt.chimney,
        frame: opt.frame, lit: opt.lit, banner: opt.banner, crenel: opt.crenel,
        art: opt.art || opt.type
      };
      if (opt.mirror) { b.mirror = 1; var t = b.w; b.w = b.d; b.d = t; }
      L.actors.push({ kind: 'build', build: b, x: bx, y: by, dir: 1 });
      var fw = b.w, fd = b.d;
      L.sol.push({ x: bx, y: by, w: fw, h: fd });
      if (opt.name) {
        var doorU = opt.doorU || 0.72;
        var dx = opt.mirror ? bx - 0.75 : bx + fw * doorU;
        var dy = opt.mirror ? by + fd * 0.3 : by - 0.8;
        L.items.push({
          key: 'fac|' + kindName, kind: 'fac', fac: kindName, x: dx, y: dy, stand: 1.2,
          label: opt.name, sub: opt.sub || '문을 두드린다', tone: '#efdcb2', mini: false
        });
        L.facs.push({ kind: kindName, name: opt.name });
      }
    }

    /* ── 북쪽 줄: 광장을 등지고 남쪽을 향한 문 ── */
    put('inn', 4.6, 24.4, {
      type: 'inn', w: 5.6, d: 4.2, h: 3.3, rh: 1.8, sign: 'mug',
      name: '여관 「' + (place === 'village' ? '잠든 고양이' : place === 'port' ? '소금등불' : '길손의 불') + '」',
      sub: '잠을 청한다 · ' + (reg.inn || 10) + '금화', lit: 1, chimney: 1
    });
    put('shop', 10.6, 24.4, {
      type: 'shop', w: 4.4, d: 3.8, h: 2.8, rh: 1.4, sign: 'coin', awning: 'rgba(150,58,48,.9)',
      name: '잡화 상점', sub: '물건을 사고판다', frame: 1
    });
    put('kitchen', 15.4, 24.4, { type: 'house', art: 'house_a', w: 3.6, d: 3.2, h: 2.5, rh: 1.3, name: '부엌 · 주방', sub: '요리와 재료 손질', chimney: 1, sign: 'mug2' });
    put('hall', 19.4, 24.6, {
      type: 'hall', w: 6.4, d: 5.0, h: 3.9, rh: 1.9, roofType: 'hip', stone: 1,
      name: '관청', sub: '마을 살림 · 게시물', banner: 1, roofTex: 'slate', frame: 0
    });
    put('temple', 26.4, 24.4, {
      type: 'temple', w: 4.6, d: 4.4, h: 3.3, rh: 1.7, roofType: 'hip', stone: 1, roofTex: 'slate',
      name: '신전', sub: '기도하고 빌린다', frame: 0
    });
    put('house1', 31.6, 24.4, { type: 'house', art: 'house_b', w: 3.6, d: 3.2, h: 2.5, name: '주민의 집', sub: '노크한다' });
    put('house3', 35.8, 24.4, { type: 'house', art: 'house_c', w: 3.4, d: 3.0, h: 2.4, name: '주민의 집', sub: '노크한다' });

    /* ── 동쪽 줄: 광장을 향해 서쪽을 향한 문 ── */
    put('forge', 33.2, 6.4, {
      type: 'smith', w: 5.0, d: 4.2, h: 2.6, rh: 1.3, mirror: 1, sign: 'anvil', chimney: 1,
      name: '대장간', sub: '쇠를 두들긴다 · 제작', wall: '#b9a888'
    });
    put('store', 33.2, 14.4, { type: 'house', art: 'store', w: 4.4, d: 4.0, h: 2.9, mirror: 1, wallTex: 'plank', name: '창고', sub: '짐을 맡긴다' });
    put('house2', 33.2, 20.0, { type: 'house', art: 'house_a', w: 3.4, d: 3.0, mirror: 1, name: '주민의 집', sub: '노크한다' });

    /* 부두(항구) */
    if (reg.fish && reg.fish.length) {
      put('dock', 38.6, 33.4, {
        type: 'house', art: 'house_c', w: 3.8, d: 3.2, h: 2.4, rh: 1.1, wallTex: 'plank', sign: 'fish',
        name: '부두 창고', sub: '배를 띄운다 · 낚시'
      });
      L.water = [{ x: 38.5, y: 39.5, r: 4.2 }];
      L.actors.push({ kind: 'build', build: { type: 'boat' }, x: 37.2, y: 38.6, dir: 1 });
    }

    /* 광장 */
    L.actors.push({ kind: 'build', build: { type: 'fountain' }, x: cx, y: 17.4, dir: 1 });
    L.marks.push({ x: cx, y: 17.4, t: 'quest', label: '광장' });
    [[13.6, 12.4], [32.4, 12.4], [13.6, 22.6], [32.4, 22.6]].forEach(function (lp) {
      L.actors.push({ kind: 'build', build: { type: 'lamp' }, x: lp[0], y: lp[1], dir: 1 });
    });
    L.actors.push({ kind: 'build', build: { type: 'stall', awning: 'rgba(150,58,48,.95)' }, x: 28.0, y: 14.6, dir: 1 });
    L.actors.push({ kind: 'build', build: { type: 'stall', awning: 'rgba(56,86,120,.95)' }, x: 16.0, y: 20.2, dir: 1 });
    L.items.push({ key: 'stall1', kind: 'fac', fac: 'shop', x: 28.6, y: 15.0, stand: 1.4, label: '시장 좌판', sub: '물건을 고른다', tone: '#efdcb2', mini: false });
    L.facs.push({ kind: 'shop', name: '시장 좌판' });

    L.actors.push({ kind: 'build', build: { type: 'board', seed: 5 }, x: 17.2, y: 22.0, dir: 1 });
    L.items.push({
      key: 'board', kind: 'fac', fac: 'board', x: 18.4, y: 22.0, stand: 1.2,
      label: '의뢰 · 현상금 게시판', sub: '붙은 종이를 읽는다', tone: '#f2dc9e', mini: false
    });
    L.facs.push({ kind: 'board', name: '의뢰 · 현상금 게시판' });
    L.marks.push({ x: 18.4, y: 22.0, t: 'board', label: '게시판' });

    /* 마차꾼 */
    L.actors.push({ kind: 'build', build: { type: 'coach' }, x: 27.4, y: 21.4, dir: 1 });
    L.marks.push({ x: 27.4, y: 21.4, t: 'coach', label: '마차' });
    L.items.push({
      key: 'coach', kind: 'fac', fac: 'coach', x: 26.2, y: 21.0, stand: 1.5,
      label: '마차꾼', sub: '마차를 빌린다 · 요금을 낸다', tone: '#f0dcb2', mini: false
    });
    L.facs.push({ kind: 'coach', name: '마차꾼' });

    /* 나무·덤불 */
    var trees = ['img/iso/tree-oak.png', 'img/iso/tree-pine.png'];
    for (var i = 0; i < 14; i++) {
      var tx = 4.4 + R() * 34, ty = 6 + R() * 31;
      if (tx > 11 && tx < 34 && ty > 10 && ty < 26) continue;
      if (L.sol.some(function (s) { return tx > s.x - 1.4 && tx < s.x + s.w + 1.4 && ty > s.y - 1.4 && ty < s.y + s.h + 1.4; })) continue;
      if (Math.abs(tx - cx) < 4.2) continue;
      L.actors.push({ kind: 'tree', src: trees[Math.floor(R() * trees.length)], x: tx, y: ty, h: 4.2 + R() * 2.4, dir: 1, a: .97 });
    }
    for (var k = 0; k < 12; k++) {
      var bx2 = 4.4 + R() * 33, by2 = 5 + R() * 30;
      if (bx2 > 12 && bx2 < 33 && by2 > 11 && by2 < 25) continue;
      if (L.sol.some(function (s) { return bx2 > s.x - .6 && bx2 < s.x + s.w + .6 && by2 > s.y - .6 && by2 < s.y + s.h + .6; })) continue;
      L.actors.push({ kind: 'bush', src: 'img/iso/bush.png', x: bx2, y: by2, h: .65 + R() * .45, dir: 1, a: .93 });
    }
    L.pave.push({ x: 4.4, y: 28.6, w: 8.4, h: 9.4, kind: 'dirt' });
    L.pave.push({ x: 33.0, y: 24.4, w: 7.0, h: 8.0, kind: 'dirt' });

    /* 사람들 */
    var npcs = [
      { id: 'npc-towner1', role: 'villager', src: 'img/btl/villager-m.png', h: 1.7, home: [19.4, 16.0], wander: 5.5 },
      { id: 'npc-towner2', role: 'villager', src: 'img/btl/villager-f.png', h: 1.68, home: [26.6, 12.4], wander: 5 },
      { id: 'npc-merchant1', role: 'merchant', src: 'img/btl/peddler.png', h: 1.74, home: [27.4, 15.2], wander: 1.1 },
      { id: 'npc-merchant2', role: 'merchant', src: 'img/btl/peddler.png', h: 1.72, home: [16.6, 20.6], wander: 1.0 },
      { id: 'npc-pilgrim1', role: 'pilgrim', src: 'img/btl/villager-f.png', h: 1.7, home: [27.6, 23.2], wander: 3.2 },
      { id: 'npc-guard1', role: 'guard', src: 'img/npc/npc-guard.png', h: 1.8, home: [24.6, 6.4], wander: 2.4 },
      { id: 'npc-guard2', role: 'guard', src: 'img/npc/npc-guard.png', h: 1.8, home: [13.2, 15.4], wander: 6.5 },
      { id: 'npc-coach', role: 'traveller', src: 'img/btl/villager-m.png', h: 1.74, home: [25.8, 20.8], wander: .6 }
    ];
    npcs.forEach(function (n) {
      var nm = ({ villager: '마을 사람', merchant: '행상인', pilgrim: '순례자', guard: '순찰 경비병', traveller: '마차꾼' })[n.role] || '사람';
      var it = {
        key: 'npc|' + n.id, kind: 'npc', id: n.id, role: n.role, x: n.home[0], y: n.home[1],
        stand: 1.5, label: nm, sub: '말을 건다', tone: '#dfe8f2', mini: false, w: 1, d: 1
      };
      L.items.push(it);
      var ac = {
        kind: 'npc', src: n.src, x: n.home[0], y: n.home[1], h: n.h, dir: 1,
        wander: n.wander, speed: n.wander > 3 ? .62 : .3, moving: 0, phase: 0,
        home: { x: n.home[0], y: n.home[1] }, key: n.id
      };
      L.actors.push(ac);
      it.followKey = n.id;
    });
    if (L.water) L.items.push({ key: 'water', kind: 'fac', fac: 'dock', x: 37.4, y: 38.2, stand: 1.6, label: '부두', sub: '낚시 · 뱃길', tone: '#cfe6ef', mini: false });
    L.marks.push({ x: 24.6, y: 6.4, t: 'npc', label: '경비병' });
    L.marks.push({ x: 13.2, y: 15.4, t: 'npc', label: '경비병' });

    CACHE[place] = L;
    return L;
  }

  /* ── 화면 ───────────────────────────────────── */
  var SCN = null;
  function scene(place) {
    var L = build(place);
    var items = L.items.map(function (x) { var c = {}; for (var k in x) c[k] = x[k]; return c; });
    var actors = L.actors.map(function (x) { var c = {}; for (var k in x) c[k] = x[k]; return c; });
    var byKey = {};
    actors.forEach(function (a) { if (a.key) byKey[a.key] = a; });
    items.forEach(function (it) { if (it.followKey && byKey[it.followKey]) it.follow = byKey[it.followKey]; });
    var gate = L.gate;
    var save = (UI.tmPos && UI.tmPos[place]) || null;
    var entry = UI.tmEntry;
    UI.tmEntry = 0;
    var start = save || { x: gate.x, y: gate.y + 3.4 };
    if (entry === 'gate') { start = { x: gate.x, y: gate.y + 1.6 }; }
    if (window.attachSecrets) attachSecrets(items, 'town', place, L.W, L.H);
    return {
      W: L.W, H: L.H, items: items, actors: actors, pave: L.pave, water: L.water,
      marks: L.marks, start: { x: start.x, y: start.y }, facs: L.facs, sol: L.sol
    };
  }

  function partyMembers() {
    var out = [];
    try {
      (G.party || []).slice(0, 2).forEach(function (id, i) {
        var c = (window.COMPS && COMPS[id]) || null;
        if (c && c.fig) out.push({ src: c.fig, h: 1.72, gap: 1.05 + i * .85, dir: 1 });
      });
    } catch (e) { }
    if (!out.length) out.push({ src: 'img/btl/ally-archer.png', h: 1.72, gap: 1.05, dir: 1 });
    return out;
  }

  function tpl(sc) {
    var place = G.place, r = REG[place] || { name: '마을' };
    if (window.ISOBUILD && ISOBUILD.preload) ISOBUILD.preload();
    var d = scene(place);
    var night = isNight();
    var light = night ? 'night' : (G.hour < 8 ? 'dawn' : (G.hour >= 17 ? 'dusk' : 'day'));
    var hour = hourWordC();
    var html = '<div class="isowrap">' +
      '<section class="isostage" id="isoStage" data-light="' + light + '">' +
      '<div class="isoplate" id="isoPlate" style="max-width:62%">' +
      '<span class="k">' + (night ? '밤' : '낮') + '의 ' + es((window.tmKindOf && tmKindOf(place)) || '마을') + '</span>' +
      '<b>' + es(r.name) + '</b>' +
      '<span class="d">' + G.day + '일째 · ' + hour + ' · ' + es(G.weather || '맑음') + ' · 건물 <i>' + d.facs.length + '</i>곳</span></div>' +
      '<div class="isohelp isoui" id="isoHelp">건물 문 앞을 짚으면 그리로 걸어가 시설이 열린다</div>' +
      '<div class="isoengage isoui" id="isoEngage"></div>' +
      '</section>' + sideHtml(place, r, d, light) + '</div>';
    sc.innerHTML = html;
    SCN = ISO.mount({
      stage: document.getElementById('isoStage'),
      mode: 'town', region: place, w: d.W, h: d.H,
      start: d.start, items: d.items, actors: d.actors, water: d.water,
      pave: d.pave, marks: d.marks, night: night, dusk: light === 'dusk',
      light: light, weather: G.weather, clock: 1, speed: 4.0, labels: true,
      party: { members: partyMembers() },
      onItem: function (it) { arriveAt(it); },
      onGround: function (x, y) { },
      onArrive: function (x, y) { if (UI.tmPos) UI.tmPos[place] = { x: x, y: y }; },
      onTick: function (s, dt) { tickTown(s, dt); }
    });
    pushMarks();
  }
  function hourWordC() {
    var h = (G && G.hour !== undefined) ? G.hour : 12;
    if (h >= 5 && h < 10) return '아침';
    if (h >= 10 && h < 17) return '낮';
    if (h >= 17 && h < 20) return '저녁';
    return '밤';
  }
  function pushMarks() {
    if (!SCN || !window.ISO) return;
    var L = build(G.place);
    var marks = L.marks.slice();
    /* 진행 중인 이야기·의뢰 */
    var n = (window.curNode ? curNode() : null);
    if (n && n.place === G.place) marks.push({ x: 25, y: 26.6, t: 'quest', label: '이야기' });
    if (G.board && G.board.some(function (b) { return b.done && b.taken; }))
      marks.push({ x: 21.4, y: 29.6, t: 'quest', label: '받을 보상', col: '#ffe08a' });
    ISO.setMarks(marks);
  }

  /* 걸어 다니는 주민·경비병이 제자리에 있는 물건 표식을 따라가게 한다 */
  function tickTown(s, dt) {
    var items = s.items, actors = s.actors;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.follow) { it.x = it.follow.x; it.y = it.follow.y; }
    }
    /* 성벽·건물에 막힌다 */
    var p = s.party;
    p.x = cl(p.x, 5.0, s.W - 4.6); p.y = cl(p.y, 5.2, s.H - 3.2);
    var L = build(G.place);
    for (var k = 0; k < L.sol.length; k++) {
      var r0 = L.sol[k];
      if (p.x > r0.x - .35 && p.x < r0.x + r0.w + .35 && p.y > r0.y - .35 && p.y < r0.y + r0.h + .35) {
        var dL = Math.abs(p.x - (r0.x - .35)), dR = Math.abs((r0.x + r0.w + .35) - p.x);
        var dB = Math.abs(p.y - (r0.y - .35)), dT = Math.abs((r0.y + r0.h + .35) - p.y);
        var mn = Math.min(dL, dR, dB, dT);
        if (mn === dL) p.x = r0.x - .4; else if (mn === dR) p.x = r0.x + r0.w + .4;
        else if (mn === dB) p.y = r0.y - .4; else p.y = r0.y + r0.h + .4;
      }
    }
    /* 성문 앞에 닿으면 밖으로 나간다 */
    var g = L.gate;
    if (UI.tmGateAsk !== G.day && Math.hypot(p.x - g.x, p.y - g.y) < 1.5) {
      UI.tmGateAsk = G.day;
      gateAsk();
    }
  }

  function sideHtml(place, r, d, light) {
    var rows = d.facs.map(function (f) {
      return '<button class="isorow" onclick="ACT.tmFacGo(\'' + f.kind + '\')">' +
        '<span class="facic">' + facGlyph(f.kind) + '</span>' +
        '<span class="nm">' + es(f.name) + '<i>' + facSub(f.kind, place) + '</i></span>' +
        '<span class="go">들어간다</span></button>';
    }).join('');
    var e = window.eff ? eff() : { hp: 100, mp: 30 };
    return '<aside class="isoside">' +
      '<div class="isosh"><span class="k">' + es(d.kind) + '</span>' +
      '<h3>' + es(r.name) + '</h3>' +
      '<div class="isorem"><b>' + d.facs.length + '</b><span>들어갈 곳</span><em>' + hourWordC() + ' · ' + es(G.weather || '맑음') + '</em></div></div>' +
      '<div class="isosec">문을 두드린다</div>' + (rows || '<div class="isoempty">열린 곳이 없다</div>') +
      '<div class="isosec">내 몸</div><div class="isobars">' +
      bar('hp', '체력', G.hp, e.hp) + bar('mp', '마력', G.mp || 0, e.mp) + bar('hg', '배부름', G.hunger || 0, 100) +
      '</div>' + regionActs(place, r) +
      '<div class="isobtns"><div class="grid2"><button class="btn sm" onclick="ACT.tmPeople()">마을 사람들</button>' +
      '<button class="btn sm" onclick="A(\'tmTravel\')">길 떠나기</button></div>' +
      '<button class="btn ghost wide sm mt6" onclick="ACT.tmLeave()">성문 밖 들판으로</button></div></aside>';
  }
  function facGlyph(k) {
    return ({ inn: '⌂', shop: '▤', forge: '⚒', kitchen: '♨', hall: '⚑', temple: '☩', board: '▥', coach: '◎', dock: '≈', store: '▣' })[k] || '◆';
  }
  function facSub(k, place) {
    var r = REG[place] || {};
    return ({
      inn: '잠 · 휴식 ' + (r.inn || 10) + '금화', shop: '사고팔기', forge: '제작 · 수리',
      kitchen: '요리 · 재료', hall: '살림 · 민심', temple: '기도 · 회복', board: '의뢰 · 현상금',
      coach: '마차로 먼 길', dock: '낚시 · 뱃길', store: '짐 보관'
    })[k] || '문을 연다';
  }
  function bar(cls, label, cur, max) {
    var p = Math.round(cl((cur || 0) / Math.max(1, max) * 100, 0, 100));
    return '<div class="isob"><span>' + label + '</span><i><b class="' + cls + '" style="width:' + p + '%"></b></i><em>' + Math.round(cur || 0) + '</em></div>';
  }
  function regionActs(place, r) {
    var b = [], g = [];
    var n = (window.curNode ? curNode() : null);
    if (n && n.place === place) b.push('<button class="btn gold wide sm" onclick="go(\'story\')">이야기 계속 · ' + es(n.title) + '</button>');
    var sides = (window.SIDE || []).filter(function (s) { return s.place === place && (!s.showIf || cond(s.showIf)) && !(s.repeat ? false : G.seen[s.id]); });
    sides.slice(0, 2).forEach(function (s2) {
      b.push('<button class="btn ghost wide sm" onclick="enterStory(\'' + s2.id + '\',{side:1})">곁길 · ' + es(s2.title) + '</button>');
    });
    if (r.fish && r.fish.length) g.push('<button class="btn ghost sm" onclick="go(\'fish\')">낚시</button>');
    g.push('<button class="btn ghost sm" onclick="go(\'board\')">의뢰</button>');
    g.push('<button class="btn ghost sm" onclick="go(\'bounty\')">현상금</button>');
    g.push('<button class="btn ghost sm" onclick="A(\'towerEnter\',1)">시련의 탑</button>');
    return '<div class="isosec">이 땅에서</div>' + (b.length ? '<div class="isoblk">' + b.join('') + '</div>' : '') +
      '<div class="grid2" style="gap:5px">' + g.join('') + '</div>';
  }

  /* ── 다가가기 ───────────────────────────────── */
  function arriveAt(it) {
    if (!it) return;
    if (it.kind === 'fac') {
      if (it.fac === 'gate') { gateAsk(); return; }
      if (it.fac === 'coach') { coachOpen(); return; }
      if (it.fac === 'board') { go('tmboard'); return; }
      enterFac(it.fac, it.label);
      return;
    }
    if (it.kind === 'secret') { if (window.ACT.secretOpen) ACT.secretOpen(it); return; }
    if (it.kind === 'plot' || it.kind === 'plan') { ACT.myTownPlan(); return; }
    if (it.kind === 'found') { ACT.foundTown(); return; }
    if (it.kind === 'npc') {
      var line = ['오늘 장에 사람이 많소.', '성문 검문이 깐깐해졌다오.', '요즘 들에서 짐승이 늘었어.', '마차를 부르면 먼 길도 하루면 가오.'];
      npcOpen(it.id, {
        role: it.role, name: it.label, place: G.place,
        line: line[hash(it.id + G.day) % line.length]
      });
      return;
    }
  }
  function enterFac(kind, name) {
    /* 문 앞에 서서 안으로 들어간다 */
    UI.insideKind = kind;
    UI.insideName = name || '';
    go('inside');
  }

  ACT.tmFacGo = function (kind) {
    for (var i = 0; i < SCN.items.length; i++) {
      var it = SCN.items[i];
      if (it.kind === 'fac' && it.fac === kind) {
        SCN.pending = it;
        var p = SCN.party, dx = p.x - it.x, dy = p.y - it.y, dd = Math.hypot(dx, dy) || 1;
        SCN.tx = cl(it.x + dx / dd * 1.35, 1, SCN.W - 1);
        SCN.ty = cl(it.y + dy / dd * 1.35, 1, SCN.H - 1);
        return;
      }
    }
  };
  ACT.tmPeople = function () { go('village'); };
  ACT.tmCoachOpen = function () { coachOpen(); };
  ACT.tmNpcTest = function (id) { npcOpen(id || 'npc-towner1', { role: 'villager', name: '마을 사람', place: G.place }); };
  ACT.tmLeave = function () {
    UI.tmEntry = 0;
    UI.view = 'hunt';
    try { closeModal(); } catch (e) { }
    go('hunt');
  };
  function gateAsk() {
    modal('<h3>성문 앞</h3><p class="lead">성문 밖은 들판이다. 길이 이어지고, 성문 곁에는 검문소가 있다.</p>' +
      '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();ACT.tmLeave()">성 밖으로 나간다</button>' +
      '<button class="btn ghost" onclick="closeModal()">마을에 남는다</button></div>');
  }

  /* ── 마차꾼 ─────────────────────────────────── */
  function dests() {
    var out = [];
    var L = (window.BIGMAP && BIGMAP.list) || [];
    var from = (window.BIGMAP && BIGMAP.byId) ? BIGMAP.byId[G.place] : null;
    if (!from) return out;
    L.forEach(function (r) {
      if (!r || r.id === from.id) return;
      var dist = Math.hypot(r.x - from.x, r.y - from.y);
      if (dist > 260) return;
      var known = (window.seenSet ? seenSet()[r.id] : 1);
      out.push({ id: r.id, name: known ? r.name : '이름을 모르는 땅', dist: dist, lv: r.lv, known: known });
    });
    out.sort(function (a, b) { return a.dist - b.dist; });
    return out.slice(0, 8);
  }
  function coachFee(km) { return Math.max(6, Math.round(km * 0.55)); }
  function coachOpen() {
    var list = dests();
    var rows = list.map(function (d, i) {
      var fee = coachFee(d.dist);
      var can = G.gold >= fee;
      return '<div class="coachrow"><div class="grow"><b>' + es(d.name) + '</b>' +
        '<span class="small">' + Math.round(d.dist / 2.5) + '리 · 위험 ' + d.lv + '단계</span></div>' +
        '<span class="fee">' + fee + '금화</span>' +
        '<button class="btn sm ' + (can ? '' : 'ghost') + '" onclick="ACT.tmCoachGo(\'' + d.id + '\')">' + (can ? '탄다' : '돈이 모자란다') + '</button></div>';
    }).join('');
    modal('<div class="coachw"><div class="sechead"><span>마차꾼 · 먼 길</span></div>' +
      '<h3>“말이 쉬고 있소. 값을 치르면 함께 가겠소.”</h3>' +
      '<div class="small">마차를 타면 걸어가는 것보다 훨씬 빠르고 몸도 덜 지친다. 값은 거리에 따라 받는다. 걸어가면 여러 날 걸릴 땅도 마차면 하루면 닿는다.</div>' +
      '<div class="coachlist">' + (rows || '<div class="isoempty">지금 다닐 만한 곳이 없다</div>') + '</div>' +
      '<div class="small mt8">가진 돈 · ' + num(G.gold) + '금화</div>' +
      '<button class="btn ghost wide mt10" onclick="closeModal()">나중에</button></div>');
  }
  ACT.tmCoachGo = function (id) {
    var list = dests(), d = null;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) d = list[i];
    if (!d) return;
    var fee = coachFee(d.dist);
    if (G.gold < fee) { toast('값이 모자란다 · ' + fee + '금화가 든다. 걸어가야 한다'); return; }
    gold(-fee);
    var hours = Math.max(2, Math.round(d.dist / 40));
    advance(hours);
    G.fatigue = cl((G.fatigue || 0) - 20, 0, 100);
    try { unlockRegion(id); } catch (e) { }
    G.place = id;
    UI.tmPos = {};
    closeModal();
    if (window.autoSave) autoSave();
    toast(d.name + '에 닿았다 · 마차 삯 ' + fee + '금화');
    UI.tmEntry = 'gate';
    go('region');
  };

  /* ── 화면 등록 ─────────────────────────────── */
  var oldRegion = VIEWS.region;
  VIEWS.region = function (sc) {
    if (!isTown(G.place)) { if (oldRegion) return oldRegion(sc); return; }
    if (UI.tmTab === '글 목록') { if (oldRegion) { oldRegion(sc); return; } }
    tpl(sc);
  };
  var oldVillage = VIEWS.village;
  VIEWS.village = function (sc) {
    if (oldVillage) oldVillage(sc);
  };

  /* 화면을 떠나면 걷던 화면을 지운다 */
  var oldRender = render;
  render = function () {
    oldRender();
    var on = UI.view === 'region' && isTown(G.place);
    if (!on && SCN) { try { if (window.ISO && ISO.scene() === SCN) ISO.unmount(); } catch (e) { } SCN = null; }
    try {
      var host = document.getElementById('minimapHost');
      if (host) host.style.display = (on || UI.view === 'hunt') ? 'none' : '';
    } catch (e) { }
  };

  window.tmKindOf = function (place) {
    var T = (window.TMK && TMK.TYPES && TMK.TYPES[place]) || null;
    return (T && T.kind) || '마을';
  };
  window.tmSceneOf = scene;
  window.tmClearCache = function (place) { try { delete CACHE[place]; } catch (e) { CACHE[place] = null; } };
  window.tmRefresh = function () { if (UI.view === 'region' && isTown(G.place)) render(); };
})();
