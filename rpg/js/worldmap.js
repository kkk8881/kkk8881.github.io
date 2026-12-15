/* ── 세계 지도: 해무 대륙 ────────────────────────────────────
   점 지도가 아니라 땅이 보이는 지도. 바다·해안·강·호수·산맥·숲·늪·
   설원·들판이 색과 모양으로 보이고, 마을·도시는 성벽·탑·지붕·부두·
   광산 입구 같은 작은 그림으로 크기에 맞게 그려진다. */
(function () {
  'use strict';
  var WW = 360, WH = 420;
  var POS = {
    village: [16, 60], forest: [33, 45], tomb: [41, 70], port: [73, 41], canyon: [46, 28], peaks: [63, 11],
    lake: [28, 19], swamp: [12, 40], coast: [86, 65], ruins: [60, 49], fortress: [77, 21], capital: [55, 77],
    plains: [69, 60], temple: [83, 85], tower: [36, 87], domain: [20, 80],
    elfhame: [30, 33], dwarfhome: [51, 17], piratecove: [82, 50],
    orccamp: [44, 66], monstertown: [6, 54], freecity: [30, 70]
  };
  var LAB = {
    village: [0, 21], forest: [4, -19], tomb: [2, 20], port: [0, 22], canyon: [-15, 17], peaks: [2, -16],
    lake: [-8, -16], swamp: [4, 18], coast: [0, 20], ruins: [19, 15], fortress: [0, -18], capital: [0, 25],
    plains: [20, 13], temple: [0, 22], tower: [0, 20], domain: [-6, 18],
    elfhame: [12, -18], dwarfhome: [0, 20], piratecove: [0, 21],
    orccamp: [-16, 16], monstertown: [0, 21], freecity: [0, -20]
  };
  var ROADS = [['village', 'forest'], ['village', 'capital'], ['village', 'domain'], ['village', 'tomb'],
    ['forest', 'lake'], ['forest', 'ruins'], ['lake', 'swamp'], ['canyon', 'peaks'], ['canyon', 'fortress'],
    ['canyon', 'ruins'], ['ruins', 'capital'], ['capital', 'plains'], ['port', 'plains'], ['port', 'coast'],
    ['coast', 'plains'], ['plains', 'temple'], ['capital', 'temple'], ['capital', 'tower'], ['tower', 'ruins'],
    ['domain', 'tomb'], ['swamp', 'village'], ['fortress', 'peaks'],
    ['village', 'elfhame'], ['elfhame', 'forest'], ['canyon', 'dwarfhome'], ['dwarfhome', 'peaks'],
    ['port', 'piratecove'], ['piratecove', 'coast'], ['village', 'orccamp'], ['orccamp', 'ruins'],
    ['swamp', 'monstertown'], ['freecity', 'village'], ['freecity', 'capital'], ['freecity', 'ruins'],
    ['freecity', 'orccamp'], ['freecity', 'plains']];

  function K() { return window.TMK; }
  function px(id) { var p = POS[id] || [50, 50]; return p[0] / 100 * WW; }
  function py(id) { var p = POS[id] || [50, 50]; return p[1] / 100 * WH; }
  function openOf(id) { return id === 'village' || (G && G.flags['rg_' + id]); }
  function r1(n) { return Math.round(n * 10) / 10; }

  /* ── 땅 ───────────────────────────────────── */
  var LAND = 'M34,152 C22,116 54,66 104,52 C150,39 190,20 236,34 C280,47 330,58 341,118 C349,166 322,206 331,258 C340,312 300,362 250,382 C202,401 152,388 112,372 C62,352 32,320 27,270 C23,230 42,192 34,152 Z';
  var TERRAIN = [
    { k: 'snow', d: 'M196,30 C232,22 286,36 306,62 C316,82 286,104 252,100 C216,96 186,74 196,30 Z' },
    { k: 'mount', d: 'M120,104 C160,74 208,96 236,76 C266,56 300,74 322,96 C300,116 260,104 232,116 C198,130 150,128 120,104 Z' },
    { k: 'forest', d: 'M72,176 C92,146 148,152 166,186 C182,220 150,252 110,246 C76,240 56,208 72,176 Z' },
    { k: 'swamp', d: 'M26,150 C40,132 70,138 78,158 C86,180 62,198 42,188 C24,180 18,166 26,150 Z' },
    { k: 'plains', d: 'M196,232 C230,214 286,226 300,258 C314,292 280,322 240,312 C204,304 176,272 196,232 Z' },
    { k: 'ash', d: 'M262,330 C286,316 318,330 322,354 C326,378 294,392 270,380 C248,370 242,348 262,330 Z' },
    { k: 'ruin', d: 'M186,200 C204,186 232,190 242,208 C252,228 228,244 208,236 C190,230 174,218 186,200 Z' }
  ];

  function terrainFill(kind, night) {
    var k = K();
    var c = {
      snow: '#cfd8dd', mount: '#6e6a62', forest: '#2f4a2c', swamp: '#3c4a34',
      plains: '#6c6a46', ash: '#5a4a40', ruin: '#5c584c'
    }[kind] || '#4a5234';
    return night ? k.shade(c, .5) : c;
  }

  /* ── v36: 세력 판도 ────────────────────────────
     《삼국지》처럼 대륙 지도 위에 각 세력의 땅을 색으로 덮고,
     내가 다스리는 성은 금빛 깃발과 이름으로 한눈에 보이게 한다. */
  function hh2(s) { var x = 2166136261; s = String(s || ''); for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = (x * 16777619) >>> 0; } return x >>> 0; }
  function realmInfo() {
    var out = { regFac: {}, own: {}, my: [], claim: [] };
    var all = [];
    try { all = window.makeCities ? makeCities() : []; } catch (e) { all = []; }
    try {
      var mine = (window.V35R && V35R.mine) ? V35R.mine() : [];
      mine.forEach(function (x) {
        var c = x.city || {}; if (!c.region) return;
        out.own[c.region] = (out.own[c.region] || 0) + 1;
        var pos2 = null;
        try {
          var bp = (!POS[c.region] && window.BIGMAP && BIGMAP.byId) ? BIGMAP.byId[c.region] : null;
          if (bp && window.BIGMAP.BW) pos2 = [bp.x / BIGMAP.BW * WW, bp.y / BIGMAP.BH * WH];
        } catch (e) { pos2 = null; }
        out.my.push({ id: c.id, name: c.name, region: c.region, city: c, pos: pos2 });
      });
    } catch (e) { }
    var fl = [];
    try { fl = (window.FACTIONS || []); } catch (e) { }
    Object.keys(POS).forEach(function (r) {
      var f = null;
      try { f = window.factionOf ? factionOf(r) : null; } catch (e) { f = null; }
      if (!f) {
        var cnt = {};
        all.forEach(function (c) { if (c.region !== r) return; var ff = null; try { ff = window.factionOf ? factionOf(c.id) : null; } catch (e) { } if (ff) cnt[ff.id] = (cnt[ff.id] || 0) + 1; });
        var best = 0, bid = '';
        Object.keys(cnt).forEach(function (k2) { if (cnt[k2] > best) { best = cnt[k2]; bid = k2; } });
        if (bid) fl.forEach(function (x) { if (x.id === bid) f = x; });
      }
      if (f) out.regFac[r] = f;
    });
    return out;
  }
  var REALM_BOX = [];
  /* ── 이름표 자리 잡기 ──────────────────────────────
     같은 고장에 성이 여럿이면 이름표가 서로 덮였다. 자리를 여러 곳 두고
     이미 놓인 이름표·세력 이름·성 표식과 부딪히지 않는 자리를 고른다.
     지도 밖으로 잘리지 않게 좌우도 안으로 밀어 넣는다(drawRealmNames).
     v37: 성 하나하나의 세력 빛깔을 따로 칠하고 이름표 간격을 정리했다. */
  function boxHit(a, b) {
    return !(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y);
  }
  function clampBox(bx, w) { return Math.min(WW - w / 2 - 4, Math.max(w / 2 + 4, bx)); }
  function cityName(c) { return String(c && c.name || '').trim(); }
  var MARK_TRIES = [[0, -17], [0, 19], [25, 0], [-25, 0], [29, -15], [-29, -15], [29, 16], [-29, 16],
    [0, -31], [0, 33], [44, 0], [-44, 0], [43, -19], [-43, -19], [43, 20], [-43, 20], [0, -45], [0, 47]];
  function drawRealm(mini, part) {
    if (!window.G) return '';
    var s = '';
    var info = realmInfo();
    if (part !== 'city') {
      REALM_BOX = [];
      var used = [];
      /* 1) 세력의 영역: 빛깔을 진하게 덮고 테두리를 또렷이 */
      var seat = {};
      (window.FACTIONS || []).forEach(function (f) {
        (f.cities || []).forEach(function (cid) { if (POS[cid] && !seat[f.id]) seat[f.id] = cid; });
      });
      var myN = (info.my || []).length;
      Object.keys(POS).forEach(function (r) {
        var f = info.regFac[r], mineN = info.own[r] || 0;
        if (!f && !mineN) return;
        var x = px(r), y = py(r);
        var col = mineN ? '#f2e6c6' : (f.color || '#8a8a92');
        var rx = mineN ? 38 : 31, ry = mineN ? 26 : 22;
        s += '<ellipse cx="' + r1(x) + '" cy="' + r1(y - 6) + '" rx="' + rx + '" ry="' + ry + '" fill="' + col + '" opacity="' + (mineN ? .26 : .3) + '" stroke="' + col + '" stroke-width="' + (mineN ? 1.8 : 1.3) + '" stroke-dasharray="' + (mineN ? (mini ? '3 3' : '5 3') : '') + '"/>';
        if (mineN) s += '<ellipse cx="' + r1(x) + '" cy="' + r1(y - 6) + '" rx="' + (rx + 5) + '" ry="' + (ry + 4) + '" fill="none" stroke="#fff3d0" stroke-width="1" opacity=".65"/>';
        else s += '<ellipse cx="' + r1(x) + '" cy="' + r1(y - 6) + '" rx="' + (rx - 4) + '" ry="' + (ry - 4) + '" fill="none" stroke="' + col + '" stroke-width=".6" opacity=".55"/>';
        /* 성 자리 표식 (영역 고장의 대표 자리) */
        s += '<circle cx="' + r1(x) + '" cy="' + r1(y - 2) + '" r="3.2" fill="' + col + '" stroke="#1a120c" stroke-width=".9"/>';
        if (mini) return;
        /* 세력 이름은 그 세력의 대표 고장에만 (이름표가 빽빽하지 않게) */
        if (mineN) return;
        if (!f || (seat[f.id] && seat[f.id] !== r)) return;
        var nm = f.name;
        var tw = nm.length * 9.2 + 12;
        var ly = y - 32, bestY = ly, okY = false;
        for (var tr = 0; tr < 6; tr++) {
          var box = { x: clampBox(x, tw) - tw / 2, y: ly - 10, w: tw, h: 14 };
          var bad = false;
          for (var ui = 0; ui < used.length; ui++) if (boxHit(box, used[ui])) { bad = true; break; }
          if (!bad) { bestY = ly; okY = true; break; }
          ly += 13;
        }
        var bx = clampBox(x, tw);
        used.push({ x: bx - tw / 2, y: bestY - 10, w: tw, h: 14 });
        s += '<rect x="' + r1(bx - tw / 2) + '" y="' + r1(bestY - 10) + '" width="' + r1(tw) + '" height="14" rx="3" fill="rgba(12,9,7,.86)" stroke="' + col + '" stroke-width="1"/>';
        s += '<text x="' + r1(bx) + '" y="' + r1(bestY) + '" text-anchor="middle" font-size="9.6" font-weight="700" fill="' + col + '">' + nm + '</text>';
        REALM_BOX.push({ x: bx - tw / 2, y: bestY - 10, w: tw, h: 14 });
      });
      /* 내 땅 안내 (지도 위 작은 글귀) */
      if (myN && !mini) {
        var cap = '내 땅 ' + myN + '곳 · 금빛 깃발';
        var cw = cap.length * 8.2 + 10;
        s += '<rect x="6" y="' + (WH - 18) + '" width="' + r1(cw) + '" height="13" rx="3" fill="rgba(14,11,8,.82)" stroke="rgba(242,230,198,.6)" stroke-width=".8"/>';
        s += '<text x="' + r1(6 + cw / 2) + '" y="' + (WH - 8) + '" text-anchor="middle" font-size="8.4" font-weight="700" fill="#f7e7c4">' + cap + '</text>';
      }
      return s;
    }
    /* 2) 성 하나하나: 제 세력 빛깔로 표식, 이름표는 겹치지 않게 */
    var facOf = {};
    (window.FACTIONS || []).forEach(function (f) { (f.cities || []).forEach(function (cid) { facOf[cid] = f; }); });
    var marks = [];
    var seen = {};
    info.my.forEach(function (m) {
      if (!m.city) return;
      seen[m.id] = 1;
      marks.push({ id: m.id, name: cityName(m.city), region: m.region, mine: 1, fac: facOf[m.id] || null, big: 1 });
    });
    (window.FACTIONS || []).forEach(function (f) {
      (f.cities || []).forEach(function (cid) {
        if (seen[cid]) return;
        var c = null;
        try { c = window.makeCities ? makeCities().filter(function (x) { return x.id === cid; })[0] : null; } catch (e) { c = null; }
        if (!c) return;
        var r = (POS[cid] ? cid : c.region);
        if (!POS[r]) return;
        seen[cid] = 1;
        marks.push({ id: cid, name: cityName(c), region: r, mine: 0, fac: f, big: POS[cid] ? 1 : 0 });
      });
    });
    /* 고장마다 몰린 성은 둘레로 벌려 놓는다 */
    var byReg = {};
    marks.forEach(function (m) { (byReg[m.region] = byReg[m.region] || []).push(m); });
    Object.keys(byReg).forEach(function (r) {
      var list = byReg[r], bx = px(r), by = py(r);
      list.forEach(function (m, i) {
        if (list.length === 1) { m.x = bx; m.y = by - 2; return; }
        var ang = -Math.PI / 2 + i * (Math.PI * 2 / list.length) + (list.length % 2 ? .4 : 0);
        var rad = 10 + list.length * 2.4;
        m.x = bx + Math.cos(ang) * rad * 1.5;
        m.y = by - 2 + Math.sin(ang) * rad * .62;
      });
    });
    var placed = REALM_BOX.slice();
    marks.forEach(function (m) {
      var col = m.mine ? '#f5e2b4' : (m.fac ? m.fac.color : '#c9c0ae');
      /* 성 표식 */
      if (m.mine) {
        s += '<circle cx="' + r1(m.x) + '" cy="' + r1(m.y) + '" r="6.5" fill="none" stroke="#fff3d0" stroke-width=".9" stroke-dasharray="2 2" opacity=".8"/>';
        s += '<circle cx="' + r1(m.x) + '" cy="' + r1(m.y) + '" r="3.6" fill="' + col + '" stroke="#1a120c" stroke-width=".9"/>';
        s += '<path d="M' + r1(m.x) + ',' + r1(m.y - 3.4) + ' l0,-7 l6,1.8 l-6,1.8 z" fill="#f0c766" stroke="#3a2b12" stroke-width=".5"/>';
      } else {
        s += '<circle cx="' + r1(m.x) + '" cy="' + r1(m.y) + '" r="4.4" fill="' + col + '" stroke="#150f0a" stroke-width="1"/>';
        s += '<circle cx="' + r1(m.x) + '" cy="' + r1(m.y) + '" r="1.5" fill="#150f0a" opacity=".55"/>';
      }
      /* 이름표: 내 성과 고장을 대표하는 성만 (나머지는 빛깔 점으로만) */
      if (!m.mine && !m.big) return;
      var nm = m.name;
      var tw = Math.max(24, nm.length * 8.4 + 8);
      var pick = null;
      for (var t = 0; t < MARK_TRIES.length; t++) {
        var cx = clampBox(m.x + MARK_TRIES[t][0], tw);
        var cy = m.y + MARK_TRIES[t][1];
        if (cy < 12 || cy > WH - 5) continue;
        var bb = { x: cx - tw / 2, y: cy - 9, w: tw, h: 12 };
        var bad2 = false;
        for (var bi = 0; bi < placed.length; bi++) if (boxHit(bb, placed[bi])) { bad2 = true; break; }
        if (bad2) continue;
        pick = { x: cx, y: cy }; break;
      }
      if (!pick) {
        /* 다 막히면 가장 덜 겹치는 자리 */
        var best = null, bestOver = 1e9;
        for (var t2 = 0; t2 < MARK_TRIES.length; t2++) {
          var cx2 = clampBox(m.x + MARK_TRIES[t2][0], tw), cy2 = m.y + MARK_TRIES[t2][1];
          if (cy2 < 12 || cy2 > WH - 5) continue;
          var bb2 = { x: cx2 - tw / 2, y: cy2 - 9, w: tw, h: 12 }, over = 0;
          for (var bj = 0; bj < placed.length; bj++) if (boxHit(bb2, placed[bj])) over += 1;
          if (over < bestOver) { bestOver = over; best = { x: cx2, y: cy2 }; }
        }
        pick = best || { x: clampBox(m.x, tw), y: m.y - 17 };
      }
      placed.push({ x: pick.x - tw / 2, y: pick.y - 9, w: tw, h: 12 });
      if (Math.abs(pick.x - m.x) > 8 || Math.abs(pick.y - m.y) > 12) {
        s += '<path d="M' + r1(m.x) + ',' + r1(m.y) + ' L' + r1(pick.x) + ',' + r1(pick.y - 2) + '" stroke="' + col + '" stroke-width=".5" opacity=".45" stroke-dasharray="1.5 1.5"/>';
      }
      s += '<rect x="' + r1(pick.x - tw / 2) + '" y="' + r1(pick.y - 9) + '" width="' + r1(tw) + '" height="12" rx="2.5" fill="' +
        (m.mine ? 'rgba(30,22,10,.9)' : 'rgba(14,11,8,.84)') + '" stroke="' + col + '" stroke-width="' + (m.mine ? '.9' : '.7') + '" opacity="' + (m.mine ? 1 : .95) + '"/>';
      s += '<text x="' + r1(pick.x) + '" y="' + r1(pick.y) + '" text-anchor="middle" font-size="8.6" font-weight="' + (m.mine ? '700' : '600') + '" fill="' + (m.mine ? '#fff6de' : col) + '">' + nm + '</text>';
    });
    return s;
  }
  window.wmRealmInfo = realmInfo;

  function drawWorld(opt) {
    opt = opt || {};
    var k = K(), s = '', mini = !!opt.mini;
    var band = k.bandNow(), night = band === 'night';
    var sea = night ? '#0e2029' : '#15323d';
    s += '<svg class="tmmap wmmap" viewBox="' + (UI.wmZoom && UI.wmZoom > 1 ? zoomBox() : ('0 0 ' + WW + ' ' + WH)) + '" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">';
    s += '<defs><radialGradient id="seag" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="' + k.shade(sea, 1.25) + '"/><stop offset="1" stop-color="' + k.shade(sea, .8) + '"/></radialGradient></defs>';
    s += '<rect x="0" y="0" width="' + WW + '" height="' + WH + '" fill="url(#seag)"/>';
    // 물결
    for (var i = 0; i < 9; i++) {
      var wy = 24 + i * 46, wx = (i * 37) % 90;
      s += '<path d="M' + wx + ',' + wy + ' q8,-4 16,0 q8,4 16,0" fill="none" stroke="#7fa8b8" stroke-width="1.1" opacity="' + (night ? .1 : .2) + '"/>';
      s += '<path d="M' + (wx + 180) + ',' + (wy + 22) + ' q8,-4 16,0 q8,4 16,0" fill="none" stroke="#7fa8b8" stroke-width="1.1" opacity="' + (night ? .1 : .2) + '"/>';
    }
    // 육지
    s += '<path d="' + LAND + '" fill="' + (night ? '#2e3324' : '#4c5234') + '" stroke="' + (night ? '#1d2a30' : '#c9c49a') + '" stroke-width="2.4"/>';
    // 해안 모래
    s += '<path d="' + LAND + '" fill="none" stroke="' + (night ? '#6a6248' : '#b9b086') + '" stroke-width="7" opacity=".35"/>';
    // 지형
    TERRAIN.forEach(function (t) {
      s += '<path d="' + t.d + '" fill="' + terrainFill(t.k, night) + '" opacity=".92"/>';
    });
    // 산줄기
    var peaks = [[128, 104], [150, 92], [172, 100], [196, 84], [220, 94], [244, 80], [268, 92], [292, 84], [312, 96]];
    peaks.forEach(function (p, idx) {
      s += '<polygon points="' + (p[0] - 15) + ',' + (p[1] + 12) + ' ' + p[0] + ',' + (p[1] - 16 - (idx % 2) * 6) + ' ' + (p[0] + 15) + ',' + (p[1] + 12) + '" fill="' + (night ? '#4a4a48' : '#7b766c') + '"/>';
      s += '<polygon points="' + p[0] + ',' + (p[1] - 16 - (idx % 2) * 6) + ' ' + (p[0] + 6) + ',' + (p[1] - 4) + ' ' + (p[0] - 3) + ',' + (p[1] - 2) + '" fill="' + (night ? '#8a9298' : '#dfe6ea') + '"/>';
    });
    // 숲 (작은 나무 무리)
    if (!mini) {
      for (var f = 0; f < 16; f++) {
        var fx = 82 + (f * 23 % 76), fy = 178 + (f * 29 % 58);
        s += '<circle cx="' + fx + '" cy="' + fy + '" r="4.5" fill="' + (night ? '#1d3319' : '#26421f') + '"/>';
      }
      for (var f2 = 0; f2 < 8; f2++) {
        var gx = 202 + (f2 * 27 % 84), gy = 240 + (f2 * 17 % 60);
        s += '<circle cx="' + gx + '" cy="' + gy + '" r="3.6" fill="' + (night ? '#2a3a1c' : '#3a5222') + '"/>';
      }
    }
    // 늪 갈대
    s += '<path d="M34,166 q4,-10 1,-18 M42,172 q-4,-8 0,-16 M52,168 q3,-9 0,-17" stroke="' + (night ? '#3a4a22' : '#5d6a2c') + '" stroke-width="1.8" fill="none"/>';
    // 호수
    s += '<ellipse cx="108" cy="92" rx="24" ry="15" fill="' + (night ? '#1a3440' : '#2b5568') + '" stroke="#7fa8b8" stroke-width="1" opacity=".95"/>';
    // 강
    s += '<path d="M214,96 C222,140 200,170 214,206 C226,240 244,258 262,268" fill="none" stroke="' + (night ? '#26505e' : '#3a7a90') + '" stroke-width="4" opacity=".9"/>';
    s += '<path d="M110,104 C100,122 84,132 76,148" fill="none" stroke="' + (night ? '#26505e' : '#3a7a90') + '" stroke-width="3" opacity=".9"/>';
    // 길
    ROADS.forEach(function (rd) {
      var a = rd[0], b = rd[1];
      if (!POS[a] || !POS[b]) return;
      var ax = px(a), ay = py(a), bx = px(b), by = py(b);
      var danger = ((REG[b] && REG[b].lv) || 1) + ((REG[a] && REG[a].lv) || 1);
      var col = danger > 40 ? '#a8543c' : danger > 20 ? '#b08a4a' : '#c9b070';
      var mx = (ax + bx) / 2 + (ay - by) * 0.12, my = (ay + by) / 2 + (bx - ax) * 0.12;
      s += '<path d="M' + r1(ax) + ',' + r1(ay) + ' Q' + r1(mx) + ',' + r1(my) + ' ' + r1(bx) + ',' + r1(by) + '" fill="none" stroke="' + col + '" stroke-width="2" stroke-dasharray="5 4" opacity=".72"/>';
    });
    // 짚어서 걸어가는 바닥
    if (!mini) s += '<rect class="wmfloor" x="0" y="0" width="' + WW + '" height="' + WH + '" fill="rgba(0,0,0,.001)" onclick="A(\'wwTapFloor\',event)"/>';
    // 바닷길
    s += '<path d="M' + r1(px('port')) + ',' + r1(py('port')) + ' Q250,150 300,120" fill="none" stroke="#8fc0d0" stroke-width="1.4" stroke-dasharray="2 6" opacity=".4"/>';
    s += '<path d="M' + r1(px('coast')) + ',' + r1(py('coast')) + ' Q340,300 350,250" fill="none" stroke="#8fc0d0" stroke-width="1.4" stroke-dasharray="2 6" opacity=".4"/>';
    // 지나온 길
    if (G.mapTrail && G.mapTrail.length > 1 && !mini) {
      var d2 = 'M' + r1(px(G.mapTrail[0])) + ',' + r1(py(G.mapTrail[0]));
      for (var t = 1; t < G.mapTrail.length; t++) d2 += ' L' + r1(px(G.mapTrail[t])) + ',' + r1(py(G.mapTrail[t]));
      s += '<path d="' + d2 + '" fill="none" stroke="#ffb072" stroke-width="2.2" stroke-dasharray="6 5" opacity=".8"/>';
    }
    /* v36: 세력 판도와 내 성 (마을 그림 아래) */
    if (opt.realm) s += drawRealm(mini, 'terr');
    // 마을·도시 (판도 지도에서는 이름표가 빽빽해지므로 세력 표시로 대신한다)
    var placed = [];
    if (!opt.realm) Object.keys(POS).forEach(function (id) {
      var r = REG[id]; if (!r) return;
      var x = px(id), y = py(id), open = openOf(id);
      var alpha = open ? 1 : .62;
      s += '<g opacity="' + alpha + '">';
      s += icon(id, x, y, night);
      s += '</g>';
      if (!mini) {
        var name = r.name, zf = (UI.wmZoom || 1) > 1.5 ? (1.65 / (UI.wmZoom || 1)) : 1, tw = name.length * 9.4 * zf;
        var cand = [[0, 22], [0, -22], [20, 9], [-20, 9], [22, -9], [-22, -9], [0, 34], [0, -34]];
        var bx = null, by = null;
        for (var ci = 0; ci < cand.length; ci++) {
          var cx = x + cand[ci][0], cy = y + cand[ci][1];
          var bb = { x: cx - tw / 2 - 4, y: cy - 10, w: tw + 8, h: 14 };
          if (bb.x < 2 || bb.y < 2 || bb.x + bb.w > WW - 2 || bb.y + bb.h > WH - 2) continue;
          var bad = false;
          for (var pi = 0; pi < placed.length; pi++) { if (!(bb.x + bb.w < placed[pi].x || placed[pi].x + placed[pi].w < bb.x || bb.y + bb.h < placed[pi].y || placed[pi].y + placed[pi].h < bb.y)) bad = true; }
          if (bad) continue;
          bx = cx; by = cy; placed.push(bb); break;
        }
        /* 자리가 없으면 이름을 접는다 (겹쳐 쓰지 않는다). 지금 있는 곳만은 남긴다 */
        if (bx === null) { if (id !== G.place) return; bx = x; by = y + 21; }
        s += '<rect x="' + r1(bx - tw / 2 - 4) + '" y="' + r1(by - 10) + '" width="' + r1(tw + 8) + '" height="14" rx="3" fill="rgba(12,9,7,' + (open ? .72 : .55) + ')"/>';
        s += '<text x="' + r1(bx) + '" y="' + r1(by + 1) + '" text-anchor="middle" font-size="' + r1(9.6 * zf) + '" font-weight="700" fill="' + (open ? '#f6e7cd' : '#a89880') + '">' + name + '</text>';
      }
      var big = id === 'capital' || id === 'port' || id === 'fortress' || id === 'village';
      var bw = big ? 64 : 56, bh = big ? 58 : 52;
      s += '<rect class="tmhit" x="' + r1(x - bw / 2) + '" y="' + r1(y - bh + 12) + '" width="' + bw + '" height="' + bh + '" rx="6" onclick="A(\'wmTap\',\'' + id + '\')"/>';
    });
    /* 자유 도시 연방: 어느 나라에도 속하지 않는 땅임을 지도에 적어 둔다 */
    if (POS.freecity) {
      var fx2 = px('freecity'), fy2 = py('freecity') - 34;
      var ftw = 78;
      s += '<g opacity=".95"><rect x="' + r1(fx2 - ftw / 2) + '" y="' + r1(fy2 - 9) + '" width="' + ftw + '" height="15" rx="4" fill="#16332f" stroke="#7fc9b4" stroke-width="1"/>' +
        '<text x="' + r1(fx2) + '" y="' + r1(fy2 + 2) + '" text-anchor="middle" font-size="9.6" font-weight="700" fill="#b8e8d6">자유 도시 연방</text></g>';
      if (opt.realm) {
        try { REALM_BOX.push({ x: fx2 - ftw / 2, y: fy2 - 9, w: ftw, h: 15 }); } catch (e) { }
      }
      if (POS.monstertown) {
        var mx3 = px('monstertown'), my3 = py('monstertown') - 30;
        if (opt.realm) { try { REALM_BOX.push({ x: mx3 - 32, y: my3 - 9, w: 64, h: 15 }); } catch (e) { } }
        s += '<g opacity=".9"><rect x="' + r1(mx3 - 32) + '" y="' + r1(my3 - 9) + '" width="64" height="15" rx="4" fill="#2a1512" stroke="#c07a62" stroke-width="1"/>' +
          '<text x="' + r1(mx3) + '" y="' + r1(my3 + 2) + '" text-anchor="middle" font-size="9.4" font-weight="700" fill="#e6b4a0">마물의 땅</text></g>';
      }
    }
    // 내가 있는 곳
    var me = G.place && POS[G.place] ? G.place : 'village';
    if (window.wmWalkFigure) s += window.wmWalkFigure();
    else if (window.tmFigure) s += window.tmFigure(px(me), py(me) - 4, mini ? .9 : 1.05, window.tmLook ? window.tmLook() : { cloak: '#b98a5a', head: '#e8c9a0', weapon: '#cfd6dc' }, !mini);
    if (!mini && !window.wwWalkOn) {
      var mx2 = px(me), my2 = py(me) - 32;
      s += '<rect x="' + r1(mx2 - 11) + '" y="' + r1(my2 - 11) + '" width="22" height="14" rx="3" fill="#ffb072"/>';
      s += '<text x="' + r1(mx2) + '" y="' + r1(my2) + '" text-anchor="middle" font-size="9.4" font-weight="700" fill="#1a120c">나</text>';
    }
    /* v36: 내 성의 깃발·이름은 다른 이름표 위에 마지막으로 얹는다 */
    if (opt.realm) s += drawRealm(mini, 'city');
    if (!mini && window.wmExtra) { try { s += window.wmExtra(); } catch (e) { } }
    s += '</svg>';
    return s;
  }
  function zoomBox() {
    var z = UI.wmZoom || 1, vw = WW / z, vh = WH / z;
    var cx = K().cl(WW / 2 + (UI.wmPanX || 0), vw / 2, WW - vw / 2);
    var cy = K().cl(WH / 2 + (UI.wmPanY || 0), vh / 2, WH - vh / 2);
    return r1(cx - vw / 2) + ' ' + r1(cy - vh / 2) + ' ' + r1(vw) + ' ' + r1(vh);
  }

  /* ── 지역 그림 ─────────────────────────────── */
  var ICON_AS = { elfhame: 'forest', dwarfhome: 'canyon', piratecove: 'port', orccamp: 'village', monstertown: 'tomb', freecity: 'capital' };
  function icon(id, x, y, night) {
    id = ICON_AS[id] || id;
    var k = K(), s = '', dark = night ? .62 : 1;
    function c(v) { return k.shade(v, dark); }
    var wall = c('#d9c9a4'), roof = c('#8a4a32'), roof2 = c('#a05a34');
    if (id === 'capital') {
      s += '<rect x="' + (x - 22) + '" y="' + (y - 22) + '" width="44" height="28" fill="' + c('#8c8474') + '"/>';
      for (var i = 0; i < 6; i++) s += '<rect x="' + (x - 22 + i * 8) + '" y="' + (y - 26) + '" width="4" height="5" fill="' + c('#7a7264') + '"/>';
      s += '<rect x="' + (x - 18) + '" y="' + (y - 34) + '" width="12" height="16" fill="' + wall + '"/>';
      s += '<polygon points="' + (x - 19) + ',' + (y - 34) + ' ' + (x - 6) + ',' + (y - 34) + ' ' + (x - 12) + ',' + (y - 44) + '" fill="' + roof2 + '"/>';
      s += '<rect x="' + (x + 4) + '" y="' + (y - 40) + '" width="14" height="22" fill="' + wall + '"/>';
      s += '<polygon points="' + (x + 3) + ',' + (y - 40) + ' ' + (x + 19) + ',' + (y - 40) + ' ' + (x + 11) + ',' + (y - 52) + '" fill="' + roof2 + '"/>';
      s += '<rect x="' + (x - 4) + '" y="' + (y - 10) + '" width="8" height="10" fill="' + c('#3a2a1c') + '"/>';
      s += '<line x1="' + (x + 11) + '" y1="' + (y - 52) + '" x2="' + (x + 11) + '" y2="' + (y - 60) + '" stroke="' + c('#6a5a3a') + '" stroke-width="1.4"/><polygon points="' + (x + 11) + ',' + (y - 60) + ' ' + (x + 21) + ',' + (y - 57) + ' ' + (x + 11) + ',' + (y - 54) + '" fill="' + c('#b8892f') + '"/>';
    } else if (id === 'port') {
      s += '<rect x="' + (x - 20) + '" y="' + (y - 14) + '" width="40" height="5" fill="' + c('#7a5a3a') + '"/>';
      for (var j = 0; j < 3; j++) s += '<rect x="' + (x - 16 + j * 14) + '" y="' + (y - 14) + '" width="3" height="12" fill="' + c('#6a4a2c') + '"/>';
      s += '<path d="M' + (x - 18) + ',' + (y - 2) + ' q10,7 20,0 q10,7 20,0" fill="' + c('#3a6a80') + '"/>';
      s += '<rect x="' + (x - 16) + '" y="' + (y - 28) + '" width="12" height="14" fill="' + wall + '"/><polygon points="' + (x - 18) + ',' + (y - 28) + ' ' + (x - 2) + ',' + (y - 28) + ' ' + (x - 10) + ',' + (y - 36) + '" fill="' + roof + '"/>';
      s += '<rect x="' + (x + 6) + '" y="' + (y - 34) + '" width="9" height="20" fill="' + c('#c9b48e') + '"/><rect x="' + (x + 6) + '" y="' + (y - 28) + '" width="9" height="4" fill="' + c('#a0503a') + '"/><rect x="' + (x + 6) + '" y="' + (y - 20) + '" width="9" height="4" fill="' + c('#a0503a') + '"/>';
    } else if (id === 'fortress') {
      s += '<rect x="' + (x - 16) + '" y="' + (y - 26) + '" width="32" height="30" fill="' + c('#5a544c') + '"/>';
      for (var m = 0; m < 5; m++) s += '<rect x="' + (x - 16 + m * 7) + '" y="' + (y - 30) + '" width="4" height="5" fill="' + c('#4a453e') + '"/>';
      s += '<rect x="' + (x - 6) + '" y="' + (y - 12) + '" width="12" height="16" fill="' + c('#241f1a') + '"/>';
      s += '<line x1="' + (x + 8) + '" y1="' + (y - 30) + '" x2="' + (x + 8) + '" y2="' + (y - 42) + '" stroke="' + c('#5a4a34') + '" stroke-width="1.4"/><polygon points="' + (x + 8) + ',' + (y - 42) + ' ' + (x + 19) + ',' + (y - 39) + ' ' + (x + 8) + ',' + (y - 36) + '" fill="' + c('#7a2a24') + '"/>';
    } else if (id === 'village') {
      s += '<rect x="' + (x - 14) + '" y="' + (y - 12) + '" width="13" height="12" fill="' + wall + '"/><polygon points="' + (x - 16) + ',' + (y - 12) + ' ' + (x - 1) + ',' + (y - 12) + ' ' + (x - 7.5) + ',' + (y - 21) + '" fill="' + roof + '"/>';
      s += '<rect x="' + (x + 2) + '" y="' + (y - 16) + '" width="12" height="16" fill="' + wall + '"/><polygon points="' + (x) + ',' + (y - 16) + ' ' + (x + 16) + ',' + (y - 16) + ' ' + (x + 8) + ',' + (y - 26) + '" fill="' + roof + '"/>';
      s += '<rect x="' + (x - 8) + '" y="' + (y - 6) + '" width="4" height="6" fill="' + c('#40301f') + '"/><rect x="' + (x + 6) + '" y="' + (y - 8) + '" width="4" height="8" fill="' + c('#40301f') + '"/>';
    } else if (id === 'canyon') {
      s += '<polygon points="' + (x - 20) + ',' + (y + 2) + ' ' + (x - 10) + ',' + (y - 24) + ' ' + (x - 2) + ',' + (y - 6) + ' ' + (x + 8) + ',' + (y - 28) + ' ' + (x + 20) + ',' + (y + 2) + '" fill="' + c('#7a7264') + '"/>';
      s += '<path d="M' + (x - 5) + ',' + (y + 2) + ' L' + (x - 5) + ',' + (y - 6) + ' Q' + x + ',' + (y - 14) + ' ' + (x + 5) + ',' + (y - 6) + ' L' + (x + 5) + ',' + (y + 2) + ' Z" fill="' + c('#1a1512') + '"/>';
    } else if (id === 'peaks') {
      s += '<polygon points="' + (x - 22) + ',' + (y + 2) + ' ' + (x - 6) + ',' + (y - 30) + ' ' + (x + 4) + ',' + (y - 6) + ' ' + (x + 12) + ',' + (y - 24) + ' ' + (x + 24) + ',' + (y + 2) + '" fill="' + c('#8a9096') + '"/>';
      s += '<polygon points="' + (x - 6) + ',' + (y - 30) + ' ' + (x - 1) + ',' + (y - 18) + ' ' + (x - 11) + ',' + (y - 18) + '" fill="' + c('#eef2f4') + '"/>';
      s += '<polygon points="' + (x + 12) + ',' + (y - 24) + ' ' + (x + 16) + ',' + (y - 14) + ' ' + (x + 8) + ',' + (y - 14) + '" fill="' + c('#eef2f4') + '"/>';
    } else if (id === 'temple') {
      s += '<rect x="' + (x - 14) + '" y="' + (y - 12) + '" width="28" height="14" fill="' + wall + '"/>';
      s += '<polygon points="' + (x - 17) + ',' + (y - 12) + ' ' + (x + 17) + ',' + (y - 12) + ' ' + (x) + ',' + (y - 30) + '" fill="' + roof2 + '"/>';
      s += '<rect x="' + (x - 2) + '" y="' + (y - 40) + '" width="4" height="12" fill="' + wall + '"/><polygon points="' + (x - 5) + ',' + (y - 39) + ' ' + (x + 5) + ',' + (y - 39) + ' ' + (x) + ',' + (y - 48) + '" fill="' + roof2 + '"/>';
      s += '<circle cx="' + x + '" cy="' + (y - 34) + '" r="2.6" fill="' + c('#e67a3c') + '"/>';
    } else if (id === 'forest') {
      for (var t = 0; t < 3; t++) {
        var tx = x - 12 + t * 12, ty = y + 2 - (t % 2) * 4;
        s += '<rect x="' + (tx - 1.4) + '" y="' + (ty - 8) + '" width="2.8" height="8" fill="' + c('#4a3524') + '"/>';
        s += '<polygon points="' + (tx - 8) + ',' + (ty - 8) + ' ' + (tx + 8) + ',' + (ty - 8) + ' ' + tx + ',' + (ty - 24) + '" fill="' + c('#2c4a28') + '"/>';
      }
    } else if (id === 'tomb') {
      s += '<rect x="' + (x - 12) + '" y="' + (y - 20) + '" width="24" height="22" rx="3" fill="' + c('#7a7468') + '"/>';
      s += '<path d="M' + (x - 5) + ',' + (y + 2) + ' L' + (x - 5) + ',' + (y - 8) + ' Q' + x + ',' + (y - 16) + ' ' + (x + 5) + ',' + (y - 8) + ' L' + (x + 5) + ',' + (y + 2) + ' Z" fill="' + c('#161210') + '"/>';
    } else if (id === 'tower') {
      s += '<rect x="' + (x - 8) + '" y="' + (y - 26) + '" width="16" height="28" fill="' + c('#8a8478') + '"/>';
      s += '<polygon points="' + (x - 10) + ',' + (y - 26) + ' ' + (x + 10) + ',' + (y - 26) + ' ' + (x - 4) + ',' + (y - 38) + ' ' + (x + 2) + ',' + (y - 30) + '" fill="' + c('#6a645a') + '"/>';
      s += '<rect x="' + (x - 3) + '" y="' + (y - 14) + '" width="6" height="8" fill="' + c('#241f1a') + '"/>';
    } else if (id === 'ruins') {
      for (var q = 0; q < 3; q++) {
        var qx = x - 12 + q * 11, qh = q === 1 ? 12 : 20;
        s += '<rect x="' + qx + '" y="' + (y + 2 - qh) + '" width="4.5" height="' + qh + '" fill="' + c('#c9c4b4') + '"/>';
      }
      s += '<rect x="' + (x - 15) + '" y="' + (y + 2) + '" width="30" height="3" fill="' + c('#a8a294') + '"/>';
    } else if (id === 'lake') {
      s += '<ellipse cx="' + x + '" cy="' + (y - 2) + '" rx="16" ry="9" fill="' + c('#2b5568') + '" stroke="#7fa8b8" stroke-width="1"/>';
    } else if (id === 'swamp') {
      s += '<ellipse cx="' + x + '" cy="' + (y - 1) + '" rx="15" ry="8" fill="' + c('#3a4a34') + '"/>';
      s += '<path d="M' + (x - 8) + ',' + (y + 1) + ' q3,-9 0,-15 M' + (x + 2) + ',' + (y + 2) + ' q-3,-8 1,-14 M' + (x + 9) + ',' + (y + 1) + ' q3,-8 -1,-13" stroke="' + c('#5d6a2c') + '" stroke-width="1.6" fill="none"/>';
    } else if (id === 'plains') {
      s += '<rect x="' + (x - 18) + '" y="' + (y - 8) + '" width="36" height="12" rx="4" fill="' + c('#6c6a46') + '"/>';
      for (var p = 0; p < 4; p++) s += '<path d="M' + (x - 14 + p * 8) + ',' + (y - 6) + ' q2,-5 0,-8" stroke="' + c('#8a8448') + '" stroke-width="1.3" fill="none"/>';
    } else if (id === 'coast') {
      s += '<path d="M' + (x - 16) + ',' + (y - 4) + ' q10,-8 20,0 q8,6 0,12" fill="none" stroke="' + c('#c9c09a') + '" stroke-width="2.6"/>';
      s += '<path d="M' + (x + 4) + ',' + (y + 8) + ' q8,-2 14,0" stroke="' + c('#3a6a80') + '" stroke-width="2.4" fill="none"/>';
      s += '<rect x="' + (x - 12) + '" y="' + (y - 16) + '" width="3" height="12" fill="' + c('#6a5a3a') + '"/><polygon points="' + (x - 9) + ',' + (y - 16) + ' ' + (x + 2) + ',' + (y - 11) + ' ' + (x - 9) + ',' + (y - 6) + '" fill="' + c('#d8cbaa') + '"/>';
    } else if (id === 'domain') {
      s += '<rect x="' + (x - 14) + '" y="' + (y - 18) + '" width="28" height="20" fill="' + c('#9a9080') + '"/>';
      s += '<rect x="' + (x - 18) + '" y="' + (y - 24) + '" width="9" height="26" fill="' + c('#8a8070') + '"/><rect x="' + (x + 9) + '" y="' + (y - 24) + '" width="9" height="26" fill="' + c('#8a8070') + '"/>';
      s += '<rect x="' + (x - 4) + '" y="' + (y - 8) + '" width="8" height="10" fill="' + c('#2a211a') + '"/>';
      s += '<line x1="' + x + '" y1="' + (y - 24) + '" x2="' + x + '" y2="' + (y - 34) + '" stroke="' + c('#6a5a3a') + '" stroke-width="1.4"/><polygon points="' + x + ',' + (y - 34) + ' ' + (x + 10) + ',' + (y - 31) + ' ' + x + ',' + (y - 28) + '" fill="' + c('#8a2f2a') + '"/>';
    }
    return s;
  }

  /* ── 화면 ─────────────────────────────────── */
  /* 옛 그림 지도(16곳)는 화면에서 뺐다. '지도'는 새 대륙 지도가 기본이고,
     글·그림 목록은 '지역 목록'(maplist)으로만 남긴다. drawWorld()는 곁지도에 계속 쓴다. */
  var oldMap = VIEWS.map;
  VIEWS.maplist = oldMap;
  VIEWS.map = function (sc) {
    if (VIEWS.bigmap) { VIEWS.bigmap(sc); return; }
    oldMap(sc);
  };
  VIEWS.mapfull = function (sc) { VIEWS.map(sc); };
  ACT.wmTap = function (id) {
    var r = REG[id]; if (!r) return;
    var open = openOf(id);
    modal('<h3>' + r.name + '</h3><p class="lead">' + r.sub + ' · ' + r.lv + '단계<br>' + r.desc + '</p>' +
      '<div class="small">' + (open ? '갈 수 있다.' : '아직 길을 모른다. 이야기를 이어가면 열린다.') + '</div>' +
      '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();A(\'travel\',\'' + id + '\')">걸어간다</button>' +
      '<button class="btn" onclick="closeModal();A(\'mapFlag\',\'' + id + '\')">깃발을 꽂는다</button></div>' +
      '<button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>');
  };
  ACT.wmZoom = function (d) {
    if (!d) UI.wmZoom = 1;
    else UI.wmZoom = K().cl(Math.round(((UI.wmZoom || 1) + d * 0.5) * 10) / 10, 1, 2.4);
    render();
  };
  var oldTravel = ACT.travel;
  ACT.travel = function (id) {
    if (!G.mapTrail) G.mapTrail = [];
    if (G.mapTrail[G.mapTrail.length - 1] !== id) G.mapTrail.push(id);
    if (G.mapTrail.length > 40) G.mapTrail.shift();
    oldTravel(id);
  };

  /* ── 늘 보이는 지도 단추 ──────────────────── */
  function mapBtn() {
    var b = document.getElementById('tmBtn');
    if (!b) {
      b = document.createElement('button');
      b.id = 'tmBtn';
      b.className = 'tmbtn';
      b.onclick = function () { ACT.tmMapBtn(); };
      document.body.appendChild(b);
    }
    var local = (UI.view === 'region' || UI.view === 'dun2');
    b.innerHTML = local ? (UI.mapOpen === 0 || UI.tmTab === '글 목록' ? '지도<br><i>펼치기</i>' : '지도<br><i>접기</i>') : '지도<br><i>크게</i>';
    var btl = UI.view === 'battle' || UI.view === 'seabattle' || UI.view === 'bandbattle';
    /* 목록·가방·상점처럼 글과 숫자가 빽빽한 화면에서는 접어 둔다 */
    var hideOn = ['title', 'path', 'hero', 'bigmap', 'bag', 'shop', 'craft', 'forge', 'kitchen', 'board', 'tmboard',
      'village', 'townup', 'trade', 'bounty', 'faith', 'menu', 'settings', 'start', 'create', 'story', 'inside', 'mine', 'sea', 'seabattle', 'realmrule',
      'jobs', 'advance', 'status', 'livingpath', 'realmrule', 'city', 'estate'];
    /* 직업·캐릭터처럼 단추가 빽빽한 화면에서는 지도 단추가 가리지 않게 접어 둔다 */
    b.style.display = (G && !btl && UI.view !== 'hunt' && hideOn.indexOf(UI.view) < 0) ? 'flex' : 'none';
  }
  ACT.tmMapBtn = function () {
    if (UI.view === 'dun2') { UI.mapOpen = (UI.mapOpen === 0) ? 1 : 0; if (G.settings) G.settings.mapOn = UI.mapOpen; render(); return; }
    if (UI.view === 'region' && window.tmIsTown && tmIsTown(G.place)) {
      UI.tmTab = (UI.tmTab === '그림 지도') ? '글 목록' : '그림 지도';
      if (G.settings) G.settings.mapOn = (UI.tmTab === '그림 지도') ? 1 : 0;
      render(); return;
    }
    if (UI.view === 'hunt') { UI.tmTab = (UI.tmTab === '글 목록') ? '들판' : '글 목록'; render(); return; }
    go('map');
  };

  /* ── 오른쪽 아래 작은 지도 ──────────────────── */
  var oldRender = render;
  render = function () {
    oldRender();
    try {
      mapBtn();
      var host = document.getElementById('minimapHost');
      if (!host) return;
      if (!G || UI.view === 'title' || UI.view === 'path') { host.innerHTML = ''; return; }
      if (G.settings && G.settings.mapOff) { host.innerHTML = ''; return; }
      var miniOk = ['wwalk', 'tower', 'camp'].indexOf(UI.view) >= 0;
      if (!miniOk) { host.innerHTML = ''; return; }
      host.innerHTML = '<div class="mini wmmini"><button class="minitab" onclick="UI.wmList=0;go(\'map\')">세계 지도</button>' +
        '<div class="wmminibody" onclick="go(\'map\')">' + drawWorld({ mini: true }) + '</div>' +
        '<button class="minitab" onclick="G.settings.mapOff=1;render()">작게 접기</button></div>';
      host.style.display = '';
    } catch (e) { }
  };
  window.wmDraw = drawWorld;
  window.WM = { WW: WW, WH: WH, POS: POS, LAB: LAB, ROADS: ROADS, TERRAIN: TERRAIN, LAND: LAND, px: px, py: py };

  /* 프로그램에서 새로고침 안내 */
  window.wmVersion = '2026-12-11-지도2';
})();
