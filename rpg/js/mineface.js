/* ── 광산: 걸어 다니며 원하는 바위를 캐는 갱 ────────────────────
   갱 안을 비스듬히 내려다보는 화면에서 직접 걸어 다니고, 원하는
   암벽·광맥을 짚으면 그 앞까지 걸어가 곡괭이를 휘두른다. 바위가
   부서지면 그 자리가 뚫려 한 칸 더 안쪽으로 걸어 들어갈 수 있고,
   깊숙한 곳일수록 희귀한 광맥·비밀 공간·돌발 만남이 나온다.
   캐는 규칙(채굴권·곡괭이·잔량·사고)은 data-mining2.js 의 mineStrike 를 쓴다. */
(function () {
  'use strict';

  var ORE = {
    ore: { n: '철광석', c: '#8f9aa6' }, copper: { n: '구리광', c: '#c07a45' },
    silver: { n: '은광석', c: '#d7e2ea' }, coal: { n: '석탄', c: '#3a3a42' },
    crystal: { n: '수정', c: '#9b86e0' }, jade: { n: '옥', c: '#6fae86' },
    heartstone: { n: '심장돌', c: '#d0574f' }, starmetal: { n: '별철', c: '#7a86c8' },
    stone: { n: '석재', c: '#9a9488' }, salt: { n: '소금', c: '#d6d6cd' },
    goldstone: { n: '금광석', c: '#d8b558' }, moontear: { n: '월루', c: '#9fc6d8' },
    obsidian: { n: '흑요석', c: '#3a3348' }, ironbar: { n: '무쇠괴', c: '#98a0a8' }
  };
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function oreName(k) { return (window.ITEMS && ITEMS[k] && ITEMS[k].name) || (ORE[k] ? ORE[k].n : k); }
  function oreCol(k) { return (ORE[k] && ORE[k].c) || '#c9c2b2'; }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }
  function rngOf(seed) { var x = (seed || 1) % 2147483647; if (x <= 0) x += 2147483646; return function () { x = x * 16807 % 2147483647; return (x - 1) / 2147483646; }; }
  function hash(s) { var x = 2166136261; s = String(s || ''); for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = (x * 16777619) >>> 0; } return x >>> 0; }

  function MF() {
    if (!G.mf) G.mf = { site: null, gains: {}, log: [], day: 0, hits: 0 };
    if (!G.mf.gains) G.mf.gains = {};
    if (!G.mf.log) G.mf.log = [];
    if (!G.mf.grids) G.mf.grids = {};
    return G.mf;
  }
  function siteId() {
    var M = MF();
    if (M.site && window.mineById && mineById(M.site)) return M.site;
    var L = window.MINES || [];
    for (var i = 0; i < L.length; i++) if (L[i].region === G.place) return L[i].id;
    var own = Object.keys((G.mine && G.mine.rights) || {});
    return own[0] || (L[0] && L[0].id) || 'm1';
  }
  function haveRight(id) { return !!(G.mine && G.mine.rights && G.mine.rights[id]); }
  function sel() { return (window.mine2Init ? (mine2Init().pick || 1) : 1); }
  function pickInfo() {
    var p = sel();
    return (window.MINE_PICKS || [{ n: '낡은 곡괭이', power: 1 }])[p - 1] || { n: '곡괭이', power: 1 };
  }

  /* ── 갱의 칸 ──────────────────────────────── */
  var COLS = 13, ROWS = 17, CELL = 2.35;
  function gridOf(id) {
    var M = MF();
    var g = M.grids[id];
    if (g && g.v === 2) return g;
    var R = rngOf(hash('mine|' + id + '|' + G.ng));
    g = { v: 2, cols: COLS, rows: ROWS, open: {}, rock: {}, maxRow: 2, secret: {}, seen: {} };
    /* 들어가는 길: 남쪽 가운데 세 칸 */
    for (var j = 0; j <= 6; j++) for (var i = 4; i <= 8; i++) g.open[i + ',' + j] = 1;
    for (var jj = 0; jj < ROWS; jj++) {
      for (var ii = 0; ii < COLS; ii++) {
        if (g.open[ii + ',' + jj]) continue;
        var layer = Math.floor(jj / 3) + 1;
        var hp = 2 + Math.min(5, Math.floor(layer * .9)) + (R() < .3 ? 1 : 0);
        var deep = jj / (ROWS - 1);
        var vein = deep < .18 ? (R() < .6 ? 'stone' : 'copper')
          : deep < .38 ? (R() < .5 ? 'ore' : 'coal')
            : deep < .58 ? (R() < .45 ? 'ore' : R() < .7 ? 'silver' : 'copper')
              : deep < .78 ? (R() < .4 ? 'silver' : R() < .7 ? 'crystal' : 'goldstone')
                : (R() < .3 ? 'crystal' : R() < .55 ? 'jade' : R() < .78 ? 'heartstone' : 'starmetal');
        g.rock[ii + ',' + jj] = { hp: hp, hp0: hp, vein: vein, seed: R() * 6.28 };
        if (jj > 3 && R() < 0.045 + deep * 0.05) g.secret[ii + ',' + jj] = 1;
        else if (jj > 2 && R() < 0.05 + deep * 0.045) g.secret[ii + ',' + jj] = 2;
      }
    }
    M.grids[id] = g;
    return g;
  }
  function rockHp(id, key) {
    var g = gridOf(id);
    var r = g.rock[key];
    return r ? r.hp : 0;
  }
  function depthRow(id) { return gridOf(id).maxRow; }
  function layerOf(row) { return Math.min(6, Math.floor(row / 3) + 1); }

  /* ── 화면 ──────────────────────────────────── */
  var SCN = null, CUR = null, BUSY = 0;
  function tpl() {
    var id = siteId();
    if (window.miningInit) miningInit();
    var b = window.mineById ? mineById(id) : null;
    var st = window.mineState ? mineState(id) : { reserve: 1 };
    var g = gridOf(id);
    var lay = layerOf(g.maxRow);
    var pk = pickInfo();
    var have = haveRight(id);
    var layerName = ['1층 · 무너진 입구', '2층 · 좁은 굽이', '3층 · 젖은 바닥', '4층 · 푸른 광맥', '5층 · 수정 동굴', '6층 · 심장의 방'][lay - 1] || (lay + '층');
    return '<div class="isowrap">' +
      '<section class="isostage" id="mfStage" data-mine="1">' +
      '<div class="isoplate" style="max-width:60%"><span class="k">광산 · ' + layerName + '</span>' +
      '<b>' + es(b ? b.name : '광산') + '</b>' +
      '<span class="d">깊이 <i>' + g.maxRow + '</i>칸 · 잔량 ' + num(st ? st.reserve : 0) + ' · 곡괭이 ' + es(pk.n) + '</span></div>' +
      '<div class="isohud" id="mfHud"><span>체력 <b>' + Math.round(G.hp) + '</b></span><i>·</i><span>기력 <b>' + Math.round(G.fatigue || 0) + '</b></span>' +
      '<i>·</i><span>오늘 <b>' + Object.keys(MF().gains).reduce(function (s, k) { return s + MF().gains[k]; }, 0) + '</b>덩이</span></div>' +
      '<div class="isohelp isoui" id="mfHelp">바위를 짚으면 그 앞까지 걸어가 캔다 · 뚫린 자리로 한 칸 더 들어간다</div>' +
      '<div class="isoengage isoui" id="mfAct"></div>' +
      '<div class="minipad isoui" id="mfPad">' +
      '<button class="mp up" onclick="A(\'mfStep\',0,1)" aria-label="위로">▲</button>' +
      '<button class="mp left" onclick="A(\'mfStep\',-1,0)" aria-label="왼쪽">◀</button>' +
      '<button class="mp mid" onclick="A(\'mfNear\')">캔다</button>' +
      '<button class="mp right" onclick="A(\'mfStep\',1,0)" aria-label="오른쪽">▶</button>' +
      '<button class="mp down" onclick="A(\'mfStep\',0,-1)" aria-label="아래">▼</button>' +
      '</div>' +
      '<div class="isoctl isoui" id="mfQuick"><button onclick="A(\'mfNear\')">가까운 바위 캔다</button>' +
      '<button onclick="A(\'mfGoExit\')">입구로</button></div>' +
      '</section>' +
      '<aside class="isoside">' +
      '<div class="isosh"><span class="k">' + (b ? (REG[b.region] ? es(REG[b.region].name) : '') : '') + ' · 갱 안</span>' +
      '<h3>' + es(b ? b.name : '광산') + '</h3>' +
      '<div class="isorem"><b id="mfReserve">' + num(st ? st.reserve : 0) + '</b><span>남은 광맥</span><em>' + (have ? '내 채굴권' : '채굴권 없음') + '</em></div></div>' +
      (have ? '' : '<button class="btn gold wide" onclick="A(\'mineBuy\',\'' + id + '\')">채굴권을 산다 · ' + (window.mineMinePrice ? num(mineMinePrice(id)) : '') + '전</button>') +
      '<div class="isosec">오늘 캔 것</div><div class="mfgets" id="mfGets">' + gainsHtml() + '</div>' +
      '<div class="isosec">몸과 장비</div><div class="isobars" id="mfBars">' + barsHtml() + '</div>' +
      '<div class="isosec">이 갱</div>' +
      '<div class="mfsite2">' + (b ? '<p>' + es(b.desc || '') + '</p>' : '') +
      '<div class="mfrow2"><span>깊이 <b id="mfDepthTxt">' + g.maxRow + '칸</b></span><span>층 <b id="mfLayerTxt">' + lay + '층</b></span>' +
      '<span>물 <b>' + (b ? b.water : '-') + '</b></span><span>독가스 <b>' + (b ? b.gas : '-') + '</b></span></div>' +
      (have ? '<div class="mfsiter2">내 채굴권 · ' + G.mine.rights[id].day + '일째에 샀다 · ' + num(G.mine.rights[id].price) + '전</div>' : '') + '</div>' +
      '<div class="isosec">장부</div><div class="mflog2" id="mfLog">' + logHtml() + '</div>' +
      '<div class="isobtns"><div class="grid3"><button class="btn ghost sm" onclick="A(\'mineGearA\',\'pick\')">곡괭이 바꾸기</button>' +
      '<button class="btn ghost sm" onclick="go(\'mines\')">광산 관리</button>' +
      '<button class="btn ghost sm" onclick="go(\'region\')">광산에서 나온다</button></div></div>' +
      '</aside></div>';
  }
  function gainsHtml() {
    var M = MF(), keys = Object.keys(M.gains).filter(function (k) { return M.gains[k] > 0; });
    if (!keys.length) return '<div class="isoempty">아직 캔 것이 없다. 바위를 짚어라.</div>';
    return keys.map(function (k) {
      return '<div class="mfg2"><i style="background:' + oreCol(k) + '"></i><span>' + oreName(k) + '</span><b>' + M.gains[k] + '</b></div>';
    }).join('');
  }
  function barsHtml() {
    var id = siteId(), M = MF();
    var st = window.mineState ? mineState(id) : { reserve: 0 };
    var b = window.mineById ? mineById(id) : { reserve: 1 };
    var maxHp = window.levelBase ? levelBase(G.level || 1).hp : 100;
    var pk = pickInfo();
    function bar(label, cur, max, cls) {
      var pc = Math.max(0, Math.min(100, Math.round(cur / Math.max(1, max) * 100)));
      return '<div class="isob"><span>' + label + '</span><i><b class="' + (cls || '') + '" style="width:' + pc + '%"></b></i><em>' + Math.round(cur) + '</em></div>';
    }
    return bar('체력', G.hp || 0, maxHp) + bar('기력', G.fatigue || 0, 100, 'hg') +
      bar('광맥', st ? st.reserve : 0, (b && b.reserve) || 1, 'mp') +
      '<div class="mfnote2">' + es(pk.n) + ' · 한 번에 ' + pk.power + ' · 곡괭이질 한 번에 기력 4</div>';
  }
  function logHtml() {
    var M = MF();
    if (!M.log.length) return '<div class="isoempty">아직 장부가 비어 있다.</div>';
    return M.log.slice(-8).reverse().map(function (e) {
      return '<div class="mfl2"><b>' + e.d + '일째</b><span>' + e.t + '</span></div>';
    }).join('');
  }
  function refresh() {
    var id = siteId(), g = gridOf(id);
    var st = window.mineState ? mineState(id) : null;
    var rv = document.getElementById('mfReserve'); if (rv) rv.textContent = num(st ? st.reserve : 0);
    var dt = document.getElementById('mfDepthTxt'); if (dt) dt.textContent = g.maxRow + '칸';
    var lt = document.getElementById('mfLayerTxt'); if (lt) lt.textContent = layerOf(g.maxRow) + '층';
    var gs = document.getElementById('mfGets'); if (gs) gs.innerHTML = gainsHtml();
    var br = document.getElementById('mfBars'); if (br) br.innerHTML = barsHtml();
    var lg = document.getElementById('mfLog'); if (lg) lg.innerHTML = logHtml();
    var hd = document.getElementById('mfHud');
    if (hd) hd.innerHTML = '<span>체력 <b>' + Math.round(G.hp) + '</b></span><i>·</i><span>기력 <b>' + Math.round(G.fatigue || 0) + '</b></span>' +
      '<i>·</i><span>오늘 <b>' + Object.keys(MF().gains).reduce(function (s, k) { return s + MF().gains[k]; }, 0) + '</b>덩이</span>';
    var pl = document.querySelector('.isoplate .d');
    if (pl) pl.innerHTML = '깊이 <i>' + g.maxRow + '</i>칸 · 잔량 ' + num(st ? st.reserve : 0) + ' · 곡괭이 ' + es(pickInfo().n);
  }

  /* ── 장면 ──────────────────────────────────── */
  function mountMine() {
    var id = siteId(), g = gridOf(id);
    var stage = document.getElementById('mfStage');
    var b = window.mineById ? mineById(id) : null;
    var items = [], actors = [];
    /* 뚫린 곳에 남은 것: 비밀 공간·돌발 만남 */
    Object.keys(g.secret).forEach(function (key) {
      var s = g.secret[key];
      if (!g.seen[key] || !g.open[key]) return;
      var ij = key.split(',').map(Number);
      var cx = (ij[0] + 0.5) * CELL, cy = (ij[1] + 0.5) * CELL;
      if (s === 1) {
        items.push({ key: 'secret|' + key, kind: 'secret', x: cx, y: cy, src: 'img/field/ore.webp', h: 0.75, stand: 1.2, label: '비밀 공간', sub: '열어 본다', tone: '#f0d79a', glow: 1 });
      } else {
        items.push({ key: 'foe|' + key, kind: 'foe', id: 'goblin2', x: cx, y: cy, src: 'img/btl/goblin.png', h: 1.15, stand: 1.7, label: '돌발 만남', sub: '싸운다', mob: 1, tone: '#f0b49a' });
      }
    });
    /* 버려진 곡괭이·수레 같은 것 */
    actors.push({ kind: 'static', src: 'img/iso/cavewall.png', x: -10, y: -10, h: 1, a: 0 });
    SCN = ISO.mount({
      stage: stage, mode: 'mine', region: (b && b.region) || G.place, w: COLS * CELL, h: ROWS * CELL,
      start: { x: 6.5 * CELL, y: 1.2 * CELL }, zoom: window.innerWidth < 520 ? 0.82 : 1.0, anchor: 0.55,
      items: items, actors: actors, dark: true, darkGround: 1, weights: 1,
      preload: ['img/town/rock_a.webp', 'img/town/rock_b.webp', 'img/town/rock_ore.webp', 'img/town/rock_crystal.webp'],
      ground: null, groundTex: 'cave', groundTex2: 'rock', noMini: false, speed: 2.3,
      party: { members: (function () {
        var mm = [];
        try { (G.party || []).slice(0, 2).forEach(function (id, i) { var c = (window.COMPS && COMPS[id]) || null; if (c && c.fig) mm.push({ src: c.fig, h: 1.72, gap: 1.1 + i * .85, dir: 1 }); }); } catch (e) { }
        return mm;   /* v59: 실제 동료가 있을 때만 */
      })() },
      onItem: function (it) { mineItem(it); }
    });
    ISO.mineGrid({
      cell: CELL, cols: COLS, rows: ROWS, wallH: 1.7,
      src: 'img/iso/cavewall.png', vein: null,
      open: function (i, j) { return !!g.open[i + ',' + j]; },
      hp: 3
    });
    /* 칸마다 실제 단단함·광맥을 옮긴다 */
    var sc = ISO.scene();
    if (sc) {
      sc.rocks.forEach(function (rk) {
        var key = rk.i + ',' + rk.j;
        var src = g.rock[key];
        if (!src) { rk.open = 1; return; }
        rk.hp = src.hp; rk.hp0 = src.hp0; rk.vein = oreCol(src.vein); rk.seed = src.seed; rk.key = key;
        rk.oreName = src.vein;
        rk.spr = ({ crystal: 'rock_crystal', jade: 'rock_crystal', heartstone: 'rock_crystal', starmetal: 'rock_crystal', moontear: 'rock_crystal', obsidian: 'rock_crystal',
          ore: 'rock_ore', copper: 'rock_ore', silver: 'rock_ore', goldstone: 'rock_ore', ironbar: 'rock_ore', coal: 'rock_b', stone: 'rock_a' })[src.vein] || 'rock_b';
      });
      sc.onMine = function (rk) { strike(rk); };
    }
    CUR = null;
    showActSoon();
  }
  function showActSoon() { setTimeout(function () { var a = document.getElementById('mfAct'); if (a) a.classList.remove('on'); }, 60); }

  /* ── 캐기 ──────────────────────────────────── */
  function floatGain(x, y, txt, col) {
    var sc = ISO.scene(); if (!sc) return;
    var p = ISO.toScreen(x, y);
    var host = document.getElementById('mfStage'); if (!host) return;
    var d = document.createElement('div');
    d.className = 'mffloat2';
    d.textContent = txt;
    d.style.color = col || '#ffe3ae';
    d.style.left = p.x + 'px'; d.style.top = (p.y - 30) + 'px';
    host.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 1400);
  }
  function strike(rk) {
    if (BUSY || !rk || rk.open) return;
    try { sfx('pick'); } catch (e) { }
    var id = siteId();
    if (!haveRight(id)) { toast('채굴권이 있어야 캔다'); return; }
    var st = window.mineState ? mineState(id) : null;
    if (st && st.reserve <= 0) { toast('광맥이 다했다'); return; }
    BUSY = 1;
    var r = null;
    UI.mfQuiet = 1;
    try { r = window.mineStrike ? mineStrike(id) : null; } catch (e) { r = null; }
    UI.mfQuiet = 0;
    if (!r || !r.ok) { toast((r && r.msg) || '캐지 못했다'); BUSY = 0; return; }
    var M = MF();
    M.hits = (M.hits || 0) + 1;
    var pk = pickInfo();
    rk.hp = Math.max(0, rk.hp - (pk.power || 1));
    ISO.burst(rk.x + CELL / 2, rk.y + CELL / 2, oreCol(gridOf(id).rock[rk.key] && gridOf(id).rock[rk.key].vein), 12);
    var keys = Object.keys(r.got || {});
    var got = [];
    keys.forEach(function (k) { var n = r.got[k] || 0; if (!n) return; M.gains[k] = (M.gains[k] || 0) + n; got.push(oreName(k) + ' ' + n); });
    if (got.length) {
      M.log.push({ d: G.day, t: '<b>' + got.join(' · ') + '</b> 캐냈다.' });
      if (M.log.length > 60) M.log.shift();
      floatGain(rk.x + CELL / 2, rk.y + CELL / 2, '+' + got.join(' + '), '#ffe3ae');
    } else {
      M.log.push({ d: G.day, t: '바위만 조금 떨어졌다.' });
    }
    if (r.accident) {
      M.log.push({ d: G.day, t: '<b>' + r.accident + '</b> 사고 · 몸을 다쳤다.' });
      floatGain(rk.x + CELL / 2, rk.y + CELL / 2, r.accident + ' 사고', '#e88f7a');
    }
    refresh();
    if (rk.hp <= 0) {
      setTimeout(function () { breakRock(rk); BUSY = 0; }, 340);
    } else {
      setTimeout(function () { BUSY = 0; if (CUR === rk) openAct(rk); }, 380);
    }
  }
  function breakRock(rk) {
    var id = siteId(), g = gridOf(id), M = MF();
    rk.open = 1;
    var key = rk.key;
    g.open[key] = 1;
    var ij = key.split(',').map(Number);
    g.maxRow = Math.max(g.maxRow, ij[1]);
    /* 뚫린 자리에서 한 번 더 캔 것 같은 보너스 */
    var vein = g.rock[key] ? g.rock[key].vein : 'stone';
    var deep = ij[1] / (ROWS - 1);
    var bonus = 1 + (Math.random() < .35 + deep * .3 ? 1 : 0);
    if (!M.gains[vein]) M.gains[vein] = 0;
    M.gains[vein] += bonus;
    try { if (window.addItem) addItem(vein, bonus); } catch (e) { }
    ISO.burst(rk.x + CELL / 2, rk.y + CELL / 2, oreCol(vein), 18);
    floatGain(rk.x + CELL / 2, rk.y + CELL / 2, oreName(vein) + ' +' + bonus, '#ffd98a');
    M.log.push({ d: G.day, t: '바위가 뚫렸다 · 한 칸 더 들어갈 수 있다.' });
    var sec = g.secret[key];
    if (sec) {
      g.seen[key] = 1;
      if (sec === 1) {
        var goldN = 40 + Math.floor(Math.random() * 90) + Math.floor(deep * 120);
        try { gold(goldN); } catch (e) { }
        M.log.push({ d: G.day, t: '<b>비밀 공간</b>을 찾았다 · 금화 ' + goldN });
        toast('비밀 공간을 찾았다 · 금화 ' + goldN);
      } else {
        toast('바위 뒤에서 무언가 움직인다');
      }
    }
    refresh();
    /* 칸이 열렸으니 화면을 다시 세운다 */
    var raf = 0;
    setTimeout(function () { remountKeep(); }, 420);
  }
  function remountKeep() {
    var sc = ISO.scene(); if (!sc) return;
    var id = siteId(), g = gridOf(id);
    /* 열린 칸을 화면에 반영 */
    sc.rocks.forEach(function (rk) {
      var key = rk.i + ',' + rk.j;
      if (g.open[key]) rk.open = 1;
    });
    /* 새로 드러난 것 넣기 */
    Object.keys(g.secret).forEach(function (key) {
      if (!g.open[key] || !g.seen[key]) return;
      if (sc.items.some(function (it) { return it.key === 'secret|' + key || it.key === 'foe|' + key; })) return;
      var ij = key.split(',').map(Number);
      var cx = (ij[0] + 0.5) * CELL, cy = (ij[1] + 0.5) * CELL;
      if (g.secret[key] === 1) sc.items.push({ key: 'secret|' + key, kind: 'secret', x: cx, y: cy, src: 'img/field/ore.webp', h: 0.75, stand: 1.2, label: '비밀 공간', sub: '열어 본다', glow: 1 });
      else sc.items.push({ key: 'foe|' + key, kind: 'foe', id: 'goblin2', x: cx, y: cy, src: 'img/btl/goblin.png', h: 1.15, stand: 1.7, label: '돌발 만남', sub: '싸운다', mob: 1 });
    });
  }

  function openAct(rk) {
    var host = document.getElementById('mfAct'); if (!host) return;
    CUR = rk;
    var id = siteId(), g = gridOf(id);
    var src = g.rock[rk.key] || {};
    var p = ISO.toScreen(rk.x + CELL / 2, rk.y + CELL / 2);
    host.innerHTML = '<span class="tx"><b>' + oreName(src.vein) + ' 광맥</b><i>' + layerOf(rk.j) + '층 · ' + rk.hp + '번 더</i></span>' +
      '<button class="go" onclick="A(\'mfHit\')">캔다</button>' +
      '<button class="go2" onclick="A(\'mfHit3\')">세 번</button>' +
      '<button class="back" onclick="A(\'mfClose\')">그만</button>';
    var w = host.offsetWidth || 260;
    host.style.left = Math.max(w / 2 + 8, Math.min((ISO.scene() ? ISO.scene().w : 360) - w / 2 - 8, p.x)) + 'px';
    host.style.top = Math.max(60, p.y - 6) + 'px';
    host.classList.add('on');
  }
  function closeAct() { var h = document.getElementById('mfAct'); if (h) h.classList.remove('on'); }
  ACT.mfClose = function () { closeAct(); CUR = null; };
  ACT.mfHit = function () { if (CUR && !CUR.open) strike(CUR); };
  ACT.mfHit3 = function () {
    var n = 0;
    (function again() {
      if (!CUR || n >= 3 || CUR.open) return;
      n++;
      strike(CUR);
      setTimeout(function () { if (CUR && !CUR.open) again(); }, 900);
    })();
  };
  ACT.mfNear = function () {
    var sc = ISO.scene(); if (!sc) return;
    var near = null, bd = 1e9;
    sc.rocks.forEach(function (rk) {
      if (rk.open) return;
      var d = Math.hypot(rk.x + CELL / 2 - sc.party.x, rk.y + CELL / 2 - sc.party.y);
      if (d < bd) { bd = d; near = rk; }
    });
    if (!near) { toast('주위에 캘 바위가 없다'); return; }
    ISO.hfGoRock ? ISO.hfGoRock(near) : null;
    walkToRock(near);
  };
  function walkToRock(rk) {
    var sc = ISO.scene(); if (!sc) return;
    var opts = [[rk.i, jp(rk) - 1], [rk.i, jp(rk) + 1], [rk.i - 1, jp(rk)], [rk.i + 1, jp(rk)]];
    function jp(r) { return r.j; }
    var best = null, bd = 1e9;
    opts.forEach(function (o) {
      var wx = (o[0] + 0.5) * CELL, wy = (o[1] + 0.5) * CELL;
      if (!ISO.walkable(wx, wy)) return;
      var d = Math.hypot(wx - sc.party.x, wy - sc.party.y);
      if (d < bd) { bd = d; best = { x: wx, y: wy }; }
    });
    if (!best) { toast('바위에 붙어 설 자리가 없다'); return; }
    sc.pending = null;
    sc.onRockArrive = function () { openAct(rk); };
    sc.tx = best.x; sc.ty = best.y;
  }
  /* 화면 구석의 방향판: 화면에서 보는 방향 그대로 한 걸음 */
  ACT.mfStep = function (sx, sy) {
    var sc = ISO.scene(); if (!sc) return;
    var dirs = { up: [0, 1], right: [1, 0], down: [0, -1], left: [-1, 0] };
    var d = null;
    if (sx > 0) d = dirs.right; else if (sx < 0) d = dirs.left;
    else if (sy > 0) d = dirs.up; else if (sy < 0) d = dirs.down;
    if (!d) return;
    /* 화면 오른쪽 = 세계 (+x,-y), 화면 위 = 세계 (+x,+y) */
    var wx = d[0] + d[1], wy = d[1] - d[0];
    var len = Math.hypot(wx, wy) || 1;
    var step = 1.5;
    var tx = cl(sc.party.x + wx / len * step, 1, sc.W - 1);
    var ty = cl(sc.party.y + wy / len * step, 1, sc.H - 1);
    if (!ISO.walkable(tx, ty)) {
      /* 반 걸음도 막히면 그 자리에서 멈춘다 */
      var tx2 = cl(sc.party.x + wx / len * .7, 1, sc.W - 1);
      var ty2 = cl(sc.party.y + wy / len * .7, 1, sc.H - 1);
      if (!ISO.walkable(tx2, ty2)) { toast('바위가 길을 막고 있다 · 채석해야 지나간다'); return; }
      tx = tx2; ty = ty2;
    }
    sc.pending = null;
    sc.tx = tx; sc.ty = ty;
  };
  ACT.mfGoExit = function () {
    var sc = ISO.scene(); if (!sc) return;
    sc.tx = 6.5 * CELL; sc.ty = 1.2 * CELL;
    sc.pending = null;
  };
  function mineItem(it) {
    if (it.kind === 'secret') {
      var goldN = 30 + Math.floor(Math.random() * 60);
      try { gold(goldN); } catch (e) { }
      try { if (window.addItem) addItem('crystal', 1); } catch (e) { }
      toast('비밀 공간에서 금화 ' + goldN + '전과 수정을 얻었다');
      ISO.removeItem(it.key);
      MF().log.push({ d: G.day, t: '<b>비밀 공간</b>을 열었다 · 금화 ' + goldN });
      refresh();
      return;
    }
    if (it.kind === 'foe') { startBattle(it.id, { back: 'mine' }); return; }
  }

  ACT.mfEnter = function (id) {
    var M = MF();
    M.site = id || siteId();
    M.gains = {}; M.log = []; M.hits = 0; M.day = G.day;
    if (window.miningInit) miningInit();
    go('mine');
  };

  /* ── 화면 붙이기 ───────────────────────────── */
  var __toast = (typeof toast === 'function') ? toast : null;
  if (__toast) toast = function (m) { if (UI.mfQuiet) return; return __toast(m); };

  VIEWS.mine = function (sc) {
    if (window.miningInit) miningInit();
    MF();
    sc.innerHTML = tpl();
    mountMine();
    setTimeout(function () { var s = ISO.scene(); if (s) { s.pending = null; } }, 60);
  };

  var __render = render;
  render = function () {
    var on = UI.view === 'mine';
    document.documentElement.classList.toggle('scenemode', on);
    if (!on && SCN) { try { ISO.unmount(); SCN = null; } catch (e) { } }
    __render();
  };

  var __bwEnter = ACT.bwEnterMine;
  if (__bwEnter) ACT.bwEnterMine = function (id) { UI.bwWanted = 1; return __bwEnter.apply(this, arguments); };

  var oldMinesV = VIEWS.mines;
  VIEWS.mines = function (sc) {
    if (oldMinesV) oldMinesV(sc);
    var id = siteId();
    var top = document.createElement('div');
    top.className = 'pad';
    top.style.paddingBottom = '0';
    top.innerHTML = '<button class="btn gold wide" onclick="A(\'mfEnter\',\'' + id + '\')">갱에 들어가 광맥을 캔다</button>';
    sc.insertBefore(top, sc.firstChild);
  };

  window.mfGridOf = gridOf;
})();
