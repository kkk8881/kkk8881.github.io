/* ── 대륙 지도: 워테일즈 결의 넓은 세계 ─────────────────────────
   대륙(축소) → 나라(중간) → 지역(확대) 세 단계. 400곳 남짓한
   지역이 저마다 지형·지배 세력·위험도·산물을 가지고, 가 보지
   않은 곳은 안개로 덮인다. 이동은 하루씩 흐르며 식량·물·기력·
   길 사건·야영이 이어지고, 지나온 발자취가 지도에 남는다. */
(function () {
  'use strict';

  var BW = 3400, BH = 2100;
  var KMPD = 45;                 // 걷기 하루 거리(킬로미터). 1 지도 단위 = 1킬로미터
  var RI = 2.5;                  // 1킬로미터 = 2.5리

  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function r1(n) { return Math.round(n * 10) / 10; }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function hh(s) { var x = 2166136261; s = String(s || ''); for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = (x * 16777619) >>> 0; } return x >>> 0; }
  function rng(seed) { var x = (seed || 1) % 2147483647; if (x <= 0) x += 2147483646; return function () { x = x * 16807 % 2147483647; return (x - 1) / 2147483646; }; }
  function J(n, k) { return window.josa ? josa(n, k) : n; }
  function fmt(n) { return Math.round(n).toLocaleString('ko-KR'); }
  function ri(km) { return fmt(km * RI); }

  /* ── 지형 ──────────────────────────────────── */
  var TERRAIN = {
    forest: { n: '숲', c: '#333e24', c2: '#242e1b', travel: 1.24, tree: 1 },
    plains: { n: '들판', c: '#615335', c2: '#4e432c', travel: 1 },
    steppe: { n: '초원', c: '#776b3f', c2: '#615834', travel: 1.06 },
    snow: { n: '설원', c: '#969c90', c2: '#767d72', travel: 1.78, mtn: 1, snow: 1 },
    desert: { n: '사막', c: '#9e8859', c2: '#826f4b', travel: 1.46, dune: 1 },
    swamp: { n: '늪', c: '#47523a', c2: '#353f29', travel: 1.86, reed: 1 },
    mount: { n: '산악', c: '#62543f', c2: '#473c2c', travel: 1.7, mtn: 1 },
    coast: { n: '해안', c: '#6f6948', c2: '#58543b', travel: 1.08 },
    ash: { n: '잿불 벌판', c: '#544738', c2: '#3c3126', travel: 1.2, dead: 1 },
    ruin: { n: '폐허', c: '#615947', c2: '#494335', travel: 1.12, ruin: 1 },
    lake: { n: '호수', c: '#374a46', c2: '#283835', travel: 1.4, water: 1 }
  };

  /* ── 이름 재료(모두 한국어) ─────────────────── */
  var NAME_A = {
    snow: ['눈', '서리', '흰', '얼음', '겨울', '북녘', '눈보라'],
    forest: ['이끼', '검은', '푸른', '사슴', '그늘', '솔', '녹은'],
    mount: ['돌', '무쇠', '구름', '독수리', '바위', '높은', '매'],
    desert: ['모래', '붉은', '마른', '햇빛', '메마른', '재'],
    swamp: ['안개', '물', '버들', '개구리', '잿빛', '갈대'],
    coast: ['소금', '바람', '푸른', '파도', '갈매기', '조개'],
    ash: ['재', '잿빛', '불', '그을린', '탄', '옛불'],
    ruin: ['옛', '무너진', '잊힌', '돌', '부서진', '고요한'],
    lake: ['달빛', '연꽃', '고요한', '물', '비취', '안개'],
    plains: ['검은', '노을', '은빛', '보리', '푸른', '너른'],
    steppe: ['바람', '말', '넓은', '초록', '먼', '하늘']
  };
  var NAME_B = ['골', '평', '봉', '숲', '벌', '언덕', '들', '물가', '고개', '협곡', '섬', '초원', '못', '바위', '길목', '해안', '늪', '벌판', '마루', '기슭', '너머', '안', '재', '고을'];
  var NAME_C = ['', '', '', '', '윗', '아랫', '큰', '작은', '먼', '새'];
  var PRODUCTS = [['곡식', 'grain'], ['약초', 'herb'], ['철광석', 'ore'], ['은', 'silver'], ['소금', 'salt'], ['가죽', 'leather'], ['목재', 'wood'], ['수정', 'crystal'], ['말', 'horse'], ['술', 'drink'], ['천', 'silk'], ['석탄', 'coal'], ['보석', 'gem'], ['물고기', 'fish'], ['푸른불꽃', 'firebloom']];

  /* 종류: 마을·성읍·항구·산채·사찰·폐허·나루·광산·초소·수도원 */
  var KINDS = {
    village: { name: '마을', suf: ' 마을', icon: 'village', town: 1 },
    town: { name: '성읍', suf: ' 성읍', icon: 'town', town: 1 },
    port: { name: '항구', suf: ' 항구', icon: 'port', town: 1 },
    ferry: { name: '나루', suf: ' 나루', icon: 'port', town: 0 },
    fort: { name: '산채', suf: ' 산채', icon: 'fort', town: 0 },
    temple: { name: '사찰', suf: ' 사찰', icon: 'temple', town: 0 },
    pagoda: { name: '서당', suf: ' 서당', icon: 'pagoda', town: 1 },
    monastery: { name: '수도원', suf: ' 수도원', icon: 'monastery', town: 0 },
    ruin: { name: '폐허', suf: ' 폐허', icon: 'ruin', town: 0 },
    mine: { name: '광산', suf: ' 광산', icon: 'mine', town: 0 },
    camp: { name: '초소', suf: ' 초소', icon: 'camp', town: 0 },
    bridge: { name: '다리', suf: ' 다리', icon: 'bridge', town: 0 }
  };

  /* ── 나라 ──────────────────────────────────── */
  var NAT_ANCHORS = [];
  function anchor(nation, fx, fy) { NAT_ANCHORS.push({ nation: nation, x: BW * fx, y: BH * fy }); }
  anchor('asis', .43, .55); anchor('eren', .635, .72); anchor('kain', .30, .42);
  anchor('doro', .55, .35); anchor('ibel', .755, .27); anchor('beren', .165, .62);
  anchor('has', .875, .55); anchor('jukrim', .30, .19); anchor('cheonghae', .66, .82);
  anchor('seolsan', .50, .18); anchor('hanrim', .845, .38); anchor('seoho', .40, .81);
  anchor('falk', .12, .25); anchor('garen', .58, .51); anchor('yorn', .76, .16);
   anchor('lion', .915, .79); anchor('os', .475, .68);
  anchor('jayu', .455, .50); anchor('geomun', .105, .695);

  function natOf(id) { return window.NAT ? NAT.style(id) : { name: id, c1: '#4a4a5a', c2: '#c9a227', emblem: 'shield' }; }
  function natName(id) { var s = natOf(id); return s && s.name ? s.name : id; }

  /* ── 잎사귀 잡음 ────────────────────────────── */
  function h2(x, y) {
    var n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
    n = (n ^ (n >>> 13)) | 0;
    n = Math.imul(n, 1274126177) | 0;
    n = (n ^ (n >>> 16)) >>> 0;
    return n / 4294967295;
  }
  function sm(t) { return t * t * (3 - 2 * t); }
  function vz(x, y) {
    var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    var a = h2(ix, iy), b = h2(ix + 1, iy), c = h2(ix, iy + 1), d = h2(ix + 1, iy + 1);
    var u = sm(fx), v = sm(fy);
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
  }
  function fbm(x, y) {
    var s = 0, a = .5, f = 1;
    for (var i = 0; i < 4; i++) { s += a * vz(x * f, y * f); a *= .5; f *= 2; }
    return s;
  }

  /* ── 땅 모양 ───────────────────────────────── */
  function landR(a) {
    var lobe = .82 + .28 * Math.cos(2 * a) + .09 * Math.cos(a) + .05 * Math.cos(3 * a + .8);
    var tail = .19 * Math.exp(-Math.pow((a - 1.78) / .24, 2)) + .12 * Math.exp(-Math.pow((a + 2.15) / .2, 2));
    var bay = -.16 * Math.exp(-Math.pow((a - 2.55) / .22, 2)) - .12 * Math.exp(-Math.pow((a + 1.15) / .26, 2));
    var r = lobe + tail + bay +
      (fbm(Math.cos(a) * 7 + 9, Math.sin(a) * 7 + 4) - .5) * .26 +
      (fbm(Math.cos(a) * 21 + 30, Math.sin(a) * 21 + 11) - .5) * .09;
    return cl(r, .58, 1.20);
  }
  function landPt(a, k) {
    var r = landR(a) * (k || 1);
    return [BW / 2 + Math.cos(a) * BW * .455 * r, BH / 2 + Math.sin(a) * BH * .455 * r];
  }
  function inLand(x, y) {
    var dx = (x - BW / 2) / (BW * .455), dy = (y - BH / 2) / (BH * .455);
    var r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    return r < landR(a) * .925;
  }
  function coastNear(x, y) {
    var dx = (x - BW / 2) / (BW * .455), dy = (y - BH / 2) / (BH * .455);
    var r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    return r > landR(a) * .845;
  }

  var RIDGES = [
    [[220, 620], [720, 360], [1220, 460], [1660, 380]],
    [[1880, 300], [2280, 470], [2660, 760], [2820, 1080]],
    [[760, 1500], [1240, 1660], [1740, 1560], [2100, 1440]]
  ];
  function segDist(px, py, ax, ay, bx, by) {
    var dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    var t = L ? cl(((px - ax) * dx + (py - ay) * dy) / L, 0, 1) : 0;
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function ridgeBoost(x, y) {
    var b = 0;
    for (var i = 0; i < RIDGES.length; i++) {
      var R = RIDGES[i];
      for (var j = 0; j < R.length - 1; j++) {
        var d = segDist(x, y, R[j][0], R[j][1], R[j + 1][0], R[j + 1][1]);
        if (d < 190) b = Math.max(b, (1 - d / 190) * .55);
      }
    }
    return b;
  }

  function elevAt(x, y) {
    return (fbm(x / 470 + 13, y / 470 + 4) - .455) * 3.1 + .48 + ridgeBoost(x, y);
  }

  function terrainAt(x, y) {
    var ny = y / BH;
    var r = Math.hypot((x - BW / 2) / (BW * .455), (y - BH / 2) / (BH * .455));
    var e = elevAt(x, y);
    var m = (fbm(x / 300 + 51, y / 300 + 92) - .455) * 3.1 + .48;
    var c = (fbm(x / 190 + 201, y / 190 + 307) - .455) * 3.1 + .48;
    if (r > landR(Math.atan2((y - BH / 2) / (BH * .455), (x - BW / 2) / (BW * .455))) * .875) return 'coast';
    if (ny < .12 && e > .62) return 'snow';
    if (e > .80) return 'mount';
    if (e > .78) return (ny < .30 || e > 1.35) ? 'snow' : 'mount';
    if (m > 1.32 && e < .40) return 'lake';
    if (m > 1.16 && e < .55) return 'swamp';
    if (c > 1.20) return 'ruin';
    if (m > .78) return 'forest';
    if (ny > .78) return m < .55 ? 'desert' : 'steppe';
    if (ny > .66 && m < .62) return 'ash';
    return 'plains';
  }

  /* ── 지역 만들기 ────────────────────────────── */
  var BIG = [], BYID = {}, EDGES = [], ADJ = {}, RIV = [];
  function addRegion(o) { BIG.push(o); BYID[o.id] = o; }

  var OLD_NAMES = {};
  var OLD_TERR = { village: 'plains', forest: 'forest', tomb: 'ruin', port: 'coast', canyon: 'mount', peaks: 'snow', lake: 'lake', swamp: 'swamp', coast: 'coast', ruins: 'ruin', fortress: 'mount', capital: 'plains', plains: 'steppe', temple: 'ash', tower: 'ruin', domain: 'plains',
    elfhame: 'forest', dwarfhome: 'mount', piratecove: 'coast', orccamp: 'steppe', monstertown: 'swamp', freecity: 'plains' };
  var OLD_LV = { village: 1, forest: 3, tomb: 18, port: 6, canyon: 9, peaks: 16, lake: 19, swamp: 12, coast: 13, ruins: 17, fortress: 21, capital: 10, plains: 24, temple: 27, tower: 22, domain: 1,
    elfhame: 4, dwarfhome: 9, piratecove: 12, orccamp: 7, monstertown: 6, freecity: 8 };
  var OLD_KIND = { village: 'village', forest: 'village', tomb: 'ruin', port: 'port', canyon: 'mine', peaks: 'monastery', lake: 'village', swamp: 'village', coast: 'village', ruins: 'ruin', fortress: 'fort', capital: 'town', plains: 'village', temple: 'temple', tower: 'ruin', domain: 'village',
    elfhame: 'village', dwarfhome: 'town', piratecove: 'port', orccamp: 'village', monstertown: 'village', freecity: 'town' };

  var USED_NAMES = {};
  function playerOrigin() { return { x: BW / 2 - 90, y: BH / 2 - 40 }; }
  var ORIGIN = playerOrigin();

  (function buildRegions() {
    var R = rng(20261212);
    /* 옛 16곳은 제 나라의 중심 가까이에 둔다(지형이 맞는 자리를 고른다) */
    var pos = (window.WM && WM.POS) || {};
    var oldNat = {};
    Object.keys(pos).forEach(function (id) {
      var p = pos[id];
      var nat = (window.KINGDOM_BY_REGION && KINGDOM_BY_REGION[id]) || 'asis';
      var A = null;
      for (var i = 0; i < NAT_ANCHORS.length; i++) if (NAT_ANCHORS[i].nation === nat) A = NAT_ANCHORS[i];
      if (!A) A = NAT_ANCHORS[0];
      var baseAng = Math.atan2(p[1] - 50, p[0] - 50) + (hh(id) % 100) / 100 * .6;
      var baseRad = 48 + (hh(id + 'r') % 70);
      var terr = OLD_TERR[id] || 'plains';
      var bx = A.x, by = A.y;
      for (var tr = 0; tr < 40; tr++) {
        var ang = baseAng + tr * .7;
        var rad = baseRad + tr * 3;
        var xx = A.x + Math.cos(ang) * rad * 1.15, yy = A.y + Math.sin(ang) * rad * .9;
        if (!inLand(xx, yy)) continue;
        var tooClose = BIG.some(function (q) { return Math.hypot(q.x - xx, q.y - yy) < 66; });
        if (tooClose) continue;
        bx = xx; by = yy;
        if (terrainAt(xx, yy) === terr || tr > 18) break;
      }
      addRegion({
        id: id, name: (REG[id] && REG[id].name) || id, old: 1,
        x: bx, y: by,
        terr: terr, lv: OLD_LV[id] || 5,
        kind: OLD_KIND[id] || 'village', town: KINDS[OLD_KIND[id] || 'village'].town,
        nation: nat,
        prod: [PRODUCTS[hh(id) % PRODUCTS.length][0]]
      });
      OLD_NAMES[id] = 1;
      oldNat[id] = nat;
    });

    /* 나머지는 고른 간격의 격자에 흔들어 배치한다 */
    var cand = [];
    var cols = 40, rows = 25;
    var cw = BW / cols, ch = BH / rows;
    for (var gy2 = 0; gy2 < rows; gy2++) {
      for (var gx2 = 0; gx2 < cols; gx2++) {
        var R2 = rng(hh('g' + gx2 + '_' + gy2) + 11);
        var xx = gx2 * cw + cw / 2 + (R2() - .5) * cw * .34;
        var yy = gy2 * ch + ch / 2 + (R2() - .5) * ch * .34;
        if (!inLand(xx, yy)) continue;
        var bad = false;
        for (var oi = 0; oi < BIG.length; oi++) { var odx = BIG[oi].x - xx, ody = BIG[oi].y - yy; if (odx * odx + ody * ody < 62 * 62) { bad = true; break; } }
        if (bad) continue;
        cand.push([xx, yy, R2()]);
      }
    }
    /* 섞어서 404곳까지 */
    for (var ci = cand.length - 1; ci > 0; ci--) {
      var cj = Math.floor(rng(hh('s' + ci) + 3)() * (ci + 1));
      var tmp = cand[ci]; cand[ci] = cand[cj]; cand[cj] = tmp;
    }
    var need2 = 404 - BIG.length;
    for (var qi = 0; qi < cand.length && need2 > 0; qi++) {
      var qx = cand[qi][0], qy = cand[qi][1];
      var rr2 = rng(hh('k' + Math.round(qx) + '_' + Math.round(qy)) + 5);
      var t = terrainAt(qx, qy), kind = pickKind(t, rr2);
      addRegion({ id: 'bg' + (BIG.length + 1), name: makeName(t, kind, rr2), x: qx, y: qy, terr: t, kind: kind, town: KINDS[kind].town, lv: cl(Math.round(3 + Math.hypot(qx - BW / 2, qy - BH / 2) / 82 + rr2() * 5), 1, 42), nation: 'asis', prod: productOf(t, rr2), road: [] });
      need2--;
    }
    /* 나라: 가까운 닻부터, 나라마다 비슷한 수로 나눈다 */
    (function assignByQuota() {
      var anchors = NAT_ANCHORS.slice();
      var capPer = Math.ceil(BIG.length / anchors.length) + 3;
      var own = {}, cnt = {};
      anchors.forEach(function (a) { cnt[a.nation] = 0; });
      BIG.forEach(function (r) { if (r.old) { own[r.id] = r.nation || 'asis'; cnt[r.nation] = (cnt[r.nation] || 0) + 1; } });
      var pairs = [];
      BIG.forEach(function (r) {
        if (r.old) return;
        anchors.forEach(function (a, ai) {
          pairs.push([(r.x - a.x) * (r.x - a.x) + (r.y - a.y) * (r.y - a.y), r.id, a.nation]);
        });
      });
      pairs.sort(function (p, q) { return p[0] - q[0]; });
      for (var i = 0; i < pairs.length; i++) {
        var rid = pairs[i][1], nat = pairs[i][2];
        if (own[rid]) continue;
        if ((cnt[nat] || 0) >= capPer) continue;
        own[rid] = nat; cnt[nat] = (cnt[nat] || 0) + 1;
      }
      /* 나라마다 최소한의 땅을 준다 */
      for (var pass = 0; pass < 40; pass++) {
        var byN = {};
        anchors.forEach(function (a) { byN[a.nation] = []; });
        BIG.forEach(function (r) { var n = own[r.id] || 'asis'; (byN[n] = byN[n] || []).push(r); });
        var loN = null, hiN = null;
        Object.keys(byN).forEach(function (n) {
          if (!loN || byN[n].length < byN[loN].length) loN = n;
          if (!hiN || byN[n].length > byN[hiN].length) hiN = n;
        });
        if (!loN || !hiN || byN[hiN].length - byN[loN].length <= 5) break;
        var A0 = null;
        anchors.forEach(function (a) { if (a.nation === loN) A0 = a; });
        if (!A0) break;
        var best = null, bd = 1e18;
        byN[hiN].forEach(function (r) {
          if (r.old) return;
          var d = (r.x - A0.x) * (r.x - A0.x) + (r.y - A0.y) * (r.y - A0.y);
          if (d < bd) { bd = d; best = r; }
        });
        if (!best || bd > 420 * 420) break;
        own[best.id] = loN;
      }
      BIG.forEach(function (r) { if (!r.old && !own[r.id]) r.nation = 'asis'; else if (own[r.id]) r.nation = own[r.id]; });
    })();
    BIG.forEach(function (r) { if (r.old) r.nation = oldNat[r.id]; });
  })();

  function pickKind(t, R) {
    var v = R();
    if (t === 'coast') return v < .30 ? 'port' : v < .52 ? 'village' : v < .64 ? 'town' : v < .74 ? 'ferry' : v < .84 ? 'temple' : 'ruin';
    if (t === 'lake') return v < .30 ? 'village' : v < .52 ? 'ferry' : v < .66 ? 'temple' : v < .78 ? 'pagoda' : 'ruin';
    if (t === 'forest') return v < .28 ? 'village' : v < .42 ? 'pagoda' : v < .56 ? 'camp' : v < .70 ? 'temple' : v < .84 ? 'ruin' : 'mine';
    if (t === 'mount') return v < .28 ? 'mine' : v < .44 ? 'fort' : v < .58 ? 'monastery' : v < .72 ? 'camp' : v < .86 ? 'ruin' : 'village';
    if (t === 'snow') return v < .26 ? 'monastery' : v < .44 ? 'mine' : v < .60 ? 'camp' : v < .76 ? 'fort' : 'ruin';
    if (t === 'desert') return v < .26 ? 'camp' : v < .44 ? 'ruin' : v < .60 ? 'mine' : v < .76 ? 'fort' : 'village';
    if (t === 'swamp') return v < .32 ? 'village' : v < .48 ? 'camp' : v < .66 ? 'temple' : v < .82 ? 'ruin' : 'ferry';
    if (t === 'ash') return v < .24 ? 'ruin' : v < .42 ? 'temple' : v < .58 ? 'camp' : v < .74 ? 'fort' : 'village';
    if (t === 'ruin') return v < .48 ? 'ruin' : v < .66 ? 'temple' : v < .82 ? 'monastery' : 'village';
    if (t === 'steppe') return v < .34 ? 'village' : v < .50 ? 'camp' : v < .64 ? 'town' : v < .78 ? 'fort' : 'temple';
    return v < .36 ? 'village' : v < .50 ? 'town' : v < .62 ? 'camp' : v < .74 ? 'temple' : v < .86 ? 'fort' : 'ruin';
  }
  function productOf(t, R) {
    var pool = {
      forest: ['목재', '약초', '가죽', '수정'], mount: ['철광석', '은', '석탄', '보석'],
      snow: ['수정', '은', '가죽'], desert: ['소금', '보석', '말'], swamp: ['약초', '물고기', '목재'],
      coast: ['물고기', '소금', '천'], ash: ['석탄', '철광석', '푸른불꽃'], ruin: ['보석', '수정', '은'],
      lake: ['물고기', '약초', '천'], plains: ['곡식', '술', '천', '말'], steppe: ['말', '가죽', '곡식']
    }[t] || ['곡식'];
    return [pool[Math.floor(R() * pool.length)]];
  }
  function makeName(t, kind, R) {
    for (var tries = 0; tries < 80; tries++) {
      var A = NAME_A[t] || NAME_A.plains;
      var a = A[Math.floor(R() * A.length)], b = NAME_B[Math.floor(R() * NAME_B.length)];
      var c = NAME_C[Math.floor(R() * NAME_C.length)];
      var base = c + a + b;
      var nm = base + KINDS[kind].suf;
      if (!USED_NAMES[nm] && !(window.REG && REG[nm])) { USED_NAMES[nm] = 1; return nm; }
    }
    var fb = NAME_B[Math.floor(R() * NAME_B.length)] + NAME_B[Math.floor(R() * NAME_B.length)] + Math.floor(R() * 90);
    return fb + KINDS[kind].suf;
  }

  /* 길: 가까운 네 곳과 잇고, 끊긴 무리는 이어 준다 */
  function addEdge(a, b, kind) {
    if (!BYID[a] || !BYID[b] || a === b) return;
    if (EDGES.some(function (e) { return (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a); })) return;
    var A = BYID[a], B = BYID[b];
    var km = Math.hypot(A.x - B.x, A.y - B.y);
    EDGES.push([a, b, km, kind || 'road']);
  }
  (function buildRoads() {
    if (window.WM && WM.ROADS) WM.ROADS.forEach(function (rd) { addEdge(rd[0], rd[1]); });
    BIG.forEach(function (a) {
      var near = [];
      for (var i = 0; i < BIG.length; i++) {
        var b = BIG[i]; if (b === a) continue;
        var d = Math.hypot(b.x - a.x, b.y - a.y);
        if (d < 215) near.push([d, b]);
      }
      near.sort(function (p, q) { return p[0] - q[0]; });
      for (var k = 0; k < Math.min(4, near.length); k++) addEdge(a.id, near[k][1].id);
    });
    /* 연결 요소 확인 */
    var seen = {}, comps = [];
    BIG.forEach(function (a) {
      if (seen[a.id]) return;
      var q = [a.id], comp = []; seen[a.id] = 1;
      while (q.length) {
        var id = q.pop(); comp.push(id);
        EDGES.forEach(function (e) {
          if (e[0] === id && !seen[e[1]]) { seen[e[1]] = 1; q.push(e[1]); }
          else if (e[1] === id && !seen[e[0]]) { seen[e[0]] = 1; q.push(e[0]); }
        });
      }
      comps.push(comp);
    });
    for (var c = 1; c < comps.length; c++) {
      var best = null, bd = 1e12;
      comps[c].forEach(function (x) {
        comps[0].forEach(function (y) {
          var d = Math.hypot(BYID[x].x - BYID[y].x, BYID[x].y - BYID[y].y);
          if (d < bd) { bd = d; best = [x, y]; }
        });
      });
      if (best) { addEdge(best[0], best[1], 'pass'); comps[0] = comps[0].concat(comps[c]); }
    }
  })();

  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function edgeFactor(A, B) {
    var ta = (TERRAIN[A.terr] || TERRAIN.plains).travel, tb = (TERRAIN[B.terr] || TERRAIN.plains).travel;
    var f = (ta + tb) / 2;
    /* 강을 건너는 길은 조금 느리다 */
    if ((A.terr === 'lake') !== (B.terr === 'lake')) f += .12;
    return f;
  }
  function buildAdj() {
    ADJ = {};
    BIG.forEach(function (r) { ADJ[r.id] = []; });
    EDGES.forEach(function (e) {
      var A = BYID[e[0]], B = BYID[e[1]], km = e[2], f = edgeFactor(A, B);
      ADJ[e[0]].push({ to: e[1], km: km, cost: km * f, edge: e });
      ADJ[e[1]].push({ to: e[0], km: km, cost: km * f, edge: e });
    });
  }
  buildAdj();

  /* 길에서 조금씩 굽이치게 하는 점들 */
  var EDGE_PTS = {};
  function edgePts(a, b) {
    var key = a < b ? a + '|' + b : b + '|' + a;
    if (EDGE_PTS[key]) return EDGE_PTS[key];
    var A = BYID[a], B = BYID[b];
    var seed = hh(key), R = rng(seed % 100000 + 7);
    var dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1;
    var nx = -dy / L, ny = dx / L;
    var o1 = (R() - .5) * Math.min(52, L * .28), o2 = (R() - .5) * Math.min(52, L * .28);
    var p = [[A.x, A.y],
      [A.x + dx * .33 + nx * o1, A.y + dy * .33 + ny * o1],
      [A.x + dx * .67 + nx * o2, A.y + dy * .67 + ny * o2],
      [B.x, B.y]];
    EDGE_PTS[key] = p;
    return p;
  }

  /* ── 길찾기 ─────────────────────────────────── */
  var srcCache = {};
  function dijkstraFrom(fromId) {
    if (srcCache[fromId]) return srcCache[fromId];
    var distv = {}, prev = {}, done = {};
    BIG.forEach(function (r) { distv[r.id] = 1e15; });
    if (!BYID[fromId]) return null;
    distv[fromId] = 0;
    var guard = 0;
    while (guard++ < 900) {
      var u = null, best = 1e15;
      for (var id in distv) if (!done[id] && distv[id] < best) { best = distv[id]; u = id; }
      if (u == null) break;
      done[u] = 1;
      var list = ADJ[u] || [];
      for (var i = 0; i < list.length; i++) {
        var e = list[i], nd = distv[u] + e.cost;
        if (nd < distv[e.to]) { distv[e.to] = nd; prev[e.to] = { from: u, km: e.km }; }
      }
    }
    srcCache[fromId] = { dist: distv, prev: prev };
    return srcCache[fromId];
  }
  function dijkstra(fromId, toId) {
    var src = dijkstraFrom(fromId);
    if (!src || src.dist[toId] >= 1e15) return null;
    var path = [toId], legs = [], cur = toId;
    while (cur !== fromId) {
      var pr = src.prev[cur]; if (!pr) return null;
      legs.unshift(pr.km); path.unshift(pr.from); cur = pr.from;
    }
    var out = { path: path, legs: legs, km: 0, cost: src.dist[toId], mode: 'road' };
    for (var l = 0; l < legs.length; l++) out.km += legs[l];
    return out;
  }
  function offRoute(a, b) {
    var d = dist(a, b);
    var ta = (TERRAIN[a.terr] || TERRAIN.plains).travel, tb = (TERRAIN[b.terr] || TERRAIN.plains).travel;
    var f = Math.max(ta, tb) + .34;
    return { path: [a.id, b.id], legs: [d], km: d, cost: d * f, mode: 'off' };
  }
  function routeBetween(aId, bId, off) {
    var A = BYID[aId], B = BYID[bId]; if (!A || !B) return null;
    if (off) return offRoute(A, B);
    return dijkstra(aId, bId) || offRoute(A, B);
  }

  var MEANS = {
    walk: { n: '걷기', spd: 1, cost: 0 },
    horse: { n: '말', spd: 1.58, cost: 2 },
    cart: { n: '수레', spd: .82, cost: 1 },
    boat: { n: '배', spd: 1.18, cost: 3 },
    night: { n: '밤길', spd: 1.14, cost: 0 }
  };
  function heavyLoad() {
    if (!G || !G.bag) return false;
    var n = 0; for (var k in G.bag) n += (G.bag[k] || 0);
    return n > 46;
  }
  function travelOpts(mean, off, night) {
    var spd = 1;
    if (mean === 'horse') spd = MEANS.horse.spd;
    else if (mean === 'cart') spd = MEANS.cart.spd;
    else if (mean === 'boat') spd = MEANS.boat.spd;
    if (night) spd *= MEANS.night.spd;
    if (heavyLoad()) spd *= .84;
    if (off) spd *= .93;
    if (mean === 'cart' && off) spd *= .8;
    return { spd: spd, mean: mean || 'walk', night: !!night, off: !!off, heavy: heavyLoad() };
  }
  function daysFor(route, opt) {
    if (!route) return 1;
    return Math.max(1, Math.round(route.cost / (KMPD * opt.spd * .9) + .55));
  }
  var dayCache = {};
  function daysBetween(a, b) {
    if (!a || !b || a.id === b.id) return 0;
    var k = a.id + '>' + b.id;
    if (dayCache[k] != null) return dayCache[k];
    var rt = routeBetween(a.id, b.id, false);
    var d = rt ? daysFor(rt, travelOpts('walk', false, false)) : 1;
    dayCache[k] = d;
    return d;
  }
  function meanCost(route, opt) {
    if (!opt || !MEANS[opt.mean] || !MEANS[opt.mean].cost) return 0;
    return daysFor(route, opt) * MEANS[opt.mean].cost;
  }
  function trailOf(route) {
    var pts = [];
    for (var i = 0; i < route.path.length - 1; i++) {
      var seg = edgePts(route.path[i], route.path[i + 1]);
      for (var k = (i ? 1 : 0); k < seg.length; k++) pts.push(seg[k]);
    }
    return pts;
  }
  function routeLine(route) {
    if (!route) return '';
    var pts = trailOf(route), d = '';
    pts.forEach(function (p, i) { d += (i ? ' L' : 'M') + r1(p[0]) + ',' + r1(p[1]); });
    return d;
  }

  /* ── 안개·발자취 ────────────────────────────── */
  function seenSet() {
    if (!G.ww) G.ww = { seen: {} };
    if (!G.ww.seen) G.ww.seen = {};
    return G.ww.seen;
  }
  function seeRegion(id) {
    if (!id || !BYID[id]) return;
    if (!seenSet()[id]) { seenSet()[id] = 1; markOldTrail(id); }
  }
  function markOldTrail(id) {
    if (!G.mapTrail) G.mapTrail = [];
    if (G.mapTrail[G.mapTrail.length - 1] !== id) G.mapTrail.push(id);
    if (G.mapTrail.length > 60) G.mapTrail.shift();
  }
  function knownCount() { return visitedCount(); }
  /* ?v=69 — 「가 본 곳」은 눈으로 밝힌 땅(G.ww.seen)이 아니라 실제로 가 본 고장만 센다.
     새 캐릭터가 「가 본 곳 122」로 시작하던 것을 「가 본 곳 1」(안개 마을)로 바로잡는다. */
  function visitedSet() {
    if (!G) return {};
    if (!G.visited) {
      G.visited = {};
      try { (G.mapTrail || []).forEach(function (id) { if (BYID[id]) G.visited[id] = { day: G.day || 1 }; }); } catch (e) { }
    }
    return G.visited;
  }
  function markVisited(id) {
    if (!id || !BYID[id]) return;
    var v = visitedSet();
    if (!v[id]) v[id] = { day: G.day || 1 };
  }
  function visitedCount() {
    var v = visitedSet(), n = 0;
    Object.keys(v).forEach(function (id) { if (BYID[id]) n++; });
    return n;
  }

  /* ── 그리기 ─────────────────────────────────── */
  var C = {
    sea: '#0b0a08', sea2: '#14110d',
    land: '#584b36', land2: '#65553f', landD: '#382e22',
    shore: '#7b6a4d', shore2: '#8b7958',
    road: '#b7a681', ink: '#f3edde',
    forest: '#26301b', forest2: '#374226',
    mtn: '#6d6250', mtnD: '#453a2b', mtnL: '#8d8068', snow: '#d9d6c9',
    water: '#2e4644', waterL: '#47615b',
    fog: '#1b1610'
  };

  function svgDefs() {
    return '<defs>' +
      '<radialGradient id="bmsea" cx="50%" cy="42%" r="78%"><stop offset="0" stop-color="' + C.sea2 + '"/><stop offset="1" stop-color="' + C.sea + '"/></radialGradient>' +
      '<linearGradient id="bmshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".05"/><stop offset="1" stop-color="#000000" stop-opacity=".22"/></linearGradient>' +
      '<filter id="bmsm" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter>' +
      '<filter id="bmfog" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="13"/></filter>' +
      '<filter id="bmsoft2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>' +
      '<filter id="bmsm2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>' +
      '<filter id="bmfogb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="16"/></filter>' +
      '<pattern id="bmstip" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1.2" cy="1.6" r=".75" fill="#160f09" opacity=".75"/><circle cx="4.3" cy="4.1" r=".5" fill="#f0e2c4" opacity=".16"/><path d="M0,3.2 h6" stroke="#1a120b" stroke-width=".35" opacity=".25"/></pattern>' +
      '<clipPath id="bmlandclip"><path d="' + landPath(1) + '"/></clipPath>' +
      '<mask id="bmfogmask"><rect x="-400" y="-400" width="' + (BW + 800) + '" height="' + (BH + 800) + '" fill="#000"/><g filter="url(#bmfogb)" fill="#fff">' +
      (function () {
        var o = '';
        BIG.forEach(function (r) {
          if (seenSet()[r.id]) return;
          var R = rng(hh(r.id + 'f'));
          var rad = 50 + R() * 14;
          o += '<ellipse id="fog-' + r.id + '" cx="' + r1(r.x) + '" cy="' + r1(r.y) + '" rx="' + r1(rad * 1.32) + '" ry="' + r1(rad * 1.02) + '"/>';
        });
        for (var f = 0; f < 24; f++) {
          var a3 = f / 24 * Math.PI * 2, pp = landPt(a3, 1.05);
          o += '<ellipse cx="' + r1(pp[0]) + '" cy="' + r1(pp[1]) + '" rx="150" ry="115"/>';
        }
        return o;
      })() + '</g></mask>' +
      '<symbol id="s-tree" viewBox="-8 -10 16 15"><circle cx="0" cy="-2.4" r="4.4" fill="currentColor"/><circle cx="-3.8" cy="1.4" r="3.4" fill="currentColor"/><circle cx="3.8" cy="1.4" r="3.4" fill="currentColor"/><circle cx="0" cy="3.4" r="2.8" fill="currentColor"/><circle cx="-1.4" cy="-4.2" r="1.5" fill="#647042" opacity=".55"/><rect x="-.6" y="4.4" width="1.2" height="2.8" fill="#33261a"/></symbol>' +
      '<symbol id="s-pine" viewBox="-7 -12 14 17"><path d="M0,-11 L4.6,-2 L2,-2 L6,5 L-6,5 L-2,-2 L-4.6,-2 Z" fill="currentColor"/><rect x="-.7" y="5" width="1.4" height="3.4" fill="#3b2c1f"/></symbol>' +
      '<symbol id="s-mtn" viewBox="-12 -12 24 18"><path d="M-11,5 L-3,-9 L1,-9 L11,5 Z" fill="#6d6250"/><path d="M-3,-9 L1,-9 L5,-1 L0,2 L-6,-1 Z" fill="#8b7e66"/><path d="M-4,-9 L-1.2,-4.4 L1.4,-9 Z" fill="#d8d5c8"/><path d="M-11,5 L-6,1 L-2,5 Z" fill="#4a3e2f" opacity=".55"/></symbol>' +
      '<symbol id="s-ridge" viewBox="-32 -20 64 34"><path d="M-32,12 L-20,-8 L-12,-1 L0,-17 L9,-4 L20,-12 L32,12 Z" fill="#4b3f2e"/><path d="M-20,-8 L-12,-1 L-6,-7 L0,-17 L8,-3 L11,-5 L20,-12 L13,3 L-8,6 Z" fill="#6b5a43"/><path d="M0,-17 L4.8,-9.6 L-3.8,-8.4 Z" fill="#c9c5b4"/><path d="M-32,12 L32,12" stroke="#2c2418" stroke-width="1.4"/><path d="M-29,8 L-20,0 L-12,6" fill="none" stroke="#382e20" stroke-width=".8" opacity=".7"/></symbol>' +
      '<symbol id="s-mtnsnow" viewBox="-12 -12 24 18"><path d="M-11,5 L-3,-9 L1,-9 L11,5 Z" fill="#6b6b60"/><path d="M-3,-9 L1,-9 L5,-1 L0,2 L-6,-1 Z" fill="#9fa196"/><path d="M-4.4,-9 L-1.2,-3.6 L1.8,-9 Z" fill="#d3d0c2"/><path d="M-11,5 L-6,1 L-2,5 Z" fill="#6b6b60" opacity=".55"/></symbol>' +
      '<symbol id="s-hill" viewBox="-10 -6 20 9"><path d="M-9,3 Q-4,-5 1,-1 Q6,-6 9,3 Z" fill="currentColor"/></symbol>' +
      '<symbol id="s-ruin" viewBox="-9 -10 18 14"><path d="M-7,4 v-9 h2.4 v9 M-2,4 v-12 h2.4 v12 M3.4,4 v-7 h2.2 v7" fill="#c9c2ae" opacity=".85"/><path d="M-8,4 h16" stroke="#c9c2ae" stroke-width="1.2"/></symbol>' +
      '<symbol id="s-deadtree" viewBox="-7 -11 14 14"><path d="M0,4 V-7 M0,-3 l-4,-4 M0,-1 l4,-5 M0,-6 l-2,-3" stroke="#3c3024" stroke-width="1.6" fill="none"/></symbol>' +
      '<symbol id="ic-village" viewBox="0 0 24 24"><path d="M3 20v-8l4.5-3 4.5 3v8M12.5 20v-6l4-2.6 4.5 2.6v6" fill="rgba(242,236,220,.10)"/><path d="M1.5 20.5h21" fill="none"/><path d="M6 14h2.6M15.4 15h2" fill="none"/></symbol>' +
      '<symbol id="ic-town" viewBox="0 0 24 24"><path d="M2.5 20.5V9l4-2.2V20.5M9 20.5V5.2l5 2.4V20.5M15.5 20.5v-7.8l6 2v5.8" fill="rgba(242,236,220,.10)"/><path d="M1.5 20.5h21M6 12.5h1M11.4 10h1M18 16h1" fill="none"/></symbol>' +
      '<symbol id="ic-port" viewBox="0 0 24 24"><path d="M12 4v13M8 7h8M12 17c-4 0-6-2.6-6-6M12 17c4 0 6-2.6 6-6" fill="none"/><path d="M4 20.5c2 0 2-1.4 4-1.4s2 1.4 4 1.4 2-1.4 4-1.4 2 1.4 4 1.4" fill="none"/></symbol>' +
      '<symbol id="ic-temple" viewBox="0 0 24 24"><path d="M4 20.5V11h16v9.5M7 11V7.5h10V11M5.5 7.5 12 4l6.5 3.5M2 20.5h20" fill="rgba(242,236,220,.10)"/><path d="M9 20.5v-6M15 20.5v-6" fill="none"/></symbol>' +
      '<symbol id="ic-pagoda" viewBox="0 0 24 24"><path d="M4 20.5h16M6 17.5h12M7.5 14.5h9M9 11.5h6M10.5 8.5h3M12 8.5V4M3 20.5h18" fill="none"/><path d="M4.5 17.5 12 14l7.5 3.5M7 14.5 12 11.2l5 3.3" fill="rgba(242,236,220,.08)"/></symbol>' +
      '<symbol id="ic-mine" viewBox="0 0 24 24"><path d="M3 20.5h18M5 20.5V13l7-6 7 6v7.5M9.5 20.5v-5.5h5v5.5" fill="rgba(242,236,220,.08)"/><path d="M14.5 5.5l4.5-2M15.5 4.2l3 3.8" fill="none"/></symbol>' +
      '<symbol id="ic-ruin" viewBox="0 0 24 24"><path d="M4 20.5V9h2.6v11.5M9 20.5V5h2.6v15.5M14.4 20.5V11h2.4v9.5M19 20.5V7.5h2.4v13M2 20.5h20" fill="rgba(242,236,220,.08)"/></symbol>' +
      '<symbol id="ic-camp" viewBox="0 0 24 24"><path d="M12 4 3 20.5h18L12 4zM12 9v11.5M8.5 20.5 12 14l3.5 6.5" fill="rgba(242,236,220,.10)"/></symbol>' +
      '<symbol id="ic-fort" viewBox="0 0 24 24"><path d="M5 20.5V8l3-2v2l2-2v2l2-2v2l2-2v2l3-2v14.5M3 20.5h18M10.5 20.5v-4h3v4" fill="rgba(242,236,220,.09)"/><path d="M12 6V2.5l3 1.2-3 1.2" fill="rgba(242,236,220,.55)"/></symbol>' +
      '<symbol id="ic-monastery" viewBox="0 0 24 24"><path d="M3 20.5v-8l9-5 9 5v8M7 20.5v-5.5h10v5.5M12 4v3.5" fill="rgba(242,236,220,.08)"/><path d="M1.5 20.5h21" fill="none"/></symbol>' +
      '<symbol id="ic-bridge" viewBox="0 0 24 24"><path d="M2 17c3.5 0 4.5-7 10-7s6.5 7 10 7M2 20.5h20M5 17v3.5M19 17v3.5" fill="none"/></symbol>' +
      '</defs>';
  }
  function iconMark(kind, x, y, s) {
    var k = KINDS[kind] ? KINDS[kind].icon : 'village';
    return '<use href="#ic-' + k + '" x="' + r1(x - s / 2) + '" y="' + r1(y - s / 2) + '" width="' + r1(s) + '" height="' + r1(s) + '" style="color:' + C.ink + ';stroke:' + C.ink + ';stroke-width:1.25;stroke-linejoin:round;stroke-linecap:round;fill:none"/>';
  }

  function landPath(k) {
    var pts = [];
    var N = 240;
    for (var i = 0; i < N; i++) {
      var a = i / N * Math.PI * 2;
      var p = landPt(a, (k || 1) * (1 + (fbm(Math.cos(a) * 5 + 3, Math.sin(a) * 5 + 8) - .5) * .022));
      pts.push(p);
    }
    var d = 'M' + r1(pts[0][0]) + ',' + r1(pts[0][1]);
    for (var j = 1; j < pts.length; j++) d += ' L' + r1(pts[j][0]) + ',' + r1(pts[j][1]);
    return d + ' Z';
  }

  function riverPaths() {
    return [
      'M258,872 C420,806 560,960 744,912 C928,864 1058,760 1244,812 C1430,864 1548,1010 1742,966 C1936,922 2108,806 2294,860 C2440,902 2540,960 2652,988',
      'M1512,232 C1432,360 1548,470 1472,596 C1396,722 1288,820 1322,952 C1356,1084 1462,1160 1440,1290 C1418,1420 1332,1520 1352,1660 C1368,1770 1440,1856 1452,1976',
      'M2148,286 C2210,420 2120,540 2216,664 C2312,788 2450,860 2404,1000 C2358,1140 2252,1236 2298,1380 C2344,1524 2450,1608 2478,1768',
      'M928,1240 C846,1360 934,1466 842,1580 C750,1694 596,1760 544,1868 C504,1952 516,2016 508,2072',
      'M1786,636 C1698,748 1792,856 1722,972 C1652,1088 1540,1170 1548,1292',
      'M604,560 C700,620 780,588 872,646 C964,704 1004,788 1100,812'
    ];
  }

  function contour(x, y, rad, seed, squash) {
    var R = rng(seed), d = '', n = 14;
    for (var i = 0; i <= n; i++) {
      var a = i / n * Math.PI * 2;
      var rr = rad * (1 + (R() - .5) * .16);
      var px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * (squash || .72);
      d += (i ? ' L' : 'M') + r1(px) + ',' + r1(py);
    }
    return d + ' Z';
  }

  function contourField(U) {
    var step = 46, d = '', levels = [.18, .34, .50, .66, .82, .98, 1.14];
    for (var y = 0; y < BH; y += step) {
      for (var x = 0; x < BW; x += step) {
        var e00 = elevAt(x, y), e10 = elevAt(x + step, y), e01 = elevAt(x, y + step), e11 = elevAt(x + step, y + step);
        for (var li = 0; li < levels.length; li++) {
          var L = levels[li], pts = [];
          if ((e00 - L) * (e10 - L) < 0) pts.push([x + step * (L - e00) / (e10 - e00), y]);
          if ((e10 - L) * (e11 - L) < 0) pts.push([x + step, y + step * (L - e10) / (e11 - e10)]);
          if ((e01 - L) * (e11 - L) < 0) pts.push([x + step * (L - e01) / (e11 - e01), y + step]);
          if ((e00 - L) * (e01 - L) < 0) pts.push([x, y + step * (L - e00) / (e01 - e00)]);
          if (pts.length === 2) d += 'M' + r1(pts[0][0]) + ',' + r1(pts[0][1]) + 'L' + r1(pts[1][0]) + ',' + r1(pts[1][1]);
          else if (pts.length === 4) {
            d += 'M' + r1(pts[0][0]) + ',' + r1(pts[0][1]) + 'L' + r1(pts[1][0]) + ',' + r1(pts[1][1]);
            d += 'M' + r1(pts[2][0]) + ',' + r1(pts[2][1]) + 'L' + r1(pts[3][0]) + ',' + r1(pts[3][1]);
          }
        }
      }
    }
    return d ? '<path d="' + d + '" fill="none" stroke="#33291b" stroke-width="' + r1(.7 * U) + '" opacity=".2" stroke-linecap="round"/>' : '';
  }

  function blobPath(x, y, rad, seed, ratio) {
    var R = rng(seed), n = 11, d = '';
    for (var i = 0; i <= n; i++) {
      var a = i / n * Math.PI * 2;
      var rr = rad * (.82 + R() * .34);
      var px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * (ratio || .78);
      if (!i) d = 'M' + r1(px) + ',' + r1(py);
      else {
        var pa = (i - 1) / n * Math.PI * 2, prr = rad * (.82 + R() * .1);
        var qx = x + Math.cos(pa + .22) * prr, qy = y + Math.sin(pa + .22) * prr * (ratio || .78);
        d += ' Q' + r1(qx) + ',' + r1(qy) + ' ' + r1(px) + ',' + r1(py);
      }
    }
    return d + ' Z';
  }

  var baseCache = {}, baseKey = '';
  function drawBase(z) {
    var mb0 = mapBox();
    var key = 'z' + Math.round(z * 20) + 'w' + Math.round(mb0.w / 40);
    if (baseCache[key] && baseKey === key) return baseCache[key];
    var s = '';
    var U = worldPerPx(z);           // 화면 1픽셀에 해당하는 지도 단위
    /* 바다 */
    s += '<rect x="-1200" y="-1200" width="' + (BW + 2400) + '" height="' + (BH + 2400) + '" fill="url(#bmsea)"/>';
    s += '<rect x="-1200" y="-1200" width="' + (BW + 2400) + '" height="' + (BH + 2400) + '" fill="#000" opacity=".12"/>';
    /* 땅 그림자와 해안 */
    var lp = landPath(1);
    s += '<path d="' + lp + '" fill="#050403" opacity=".7" transform="translate(5,8)"/>';
    s += '<path d="' + lp + '" fill="' + C.land + '"/>';
    s += '<path d="' + lp + '" fill="url(#bmshade)"/>';
    s += '<path d="' + lp + '" fill="none" stroke="#20180f" stroke-width="' + r1(5 * U) + '" opacity=".55"/>';
    s += '<path d="' + lp + '" fill="none" stroke="' + C.shore + '" stroke-width="' + r1(1.2 * U) + '" opacity=".5"/>';
    s += '<path d="' + landPath(.93) + '" fill="none" stroke="' + C.landD + '" stroke-width="' + r1(22 * U) + '" opacity=".16" filter="url(#bmsm)"/>';

    /* 지형: 바탕을 촘촘한 결로 칠한다 */
    s += '<g clip-path="url(#bmlandclip)" filter="url(#bmsm)">';
    var CELL = 42;
    for (var gy = 0; gy < BH; gy += CELL) {
      for (var gx = 0; gx < BW; gx += CELL) {
        var cx = gx + CELL / 2, cy = gy + CELL / 2;
        if (!inLand(cx, cy)) continue;
        var gt = terrainAt(cx, cy);
        var t = TERRAIN[gt] || TERRAIN.plains;
        var e0 = elevAt(cx, cy);
        var ex = elevAt(cx + 9, cy) - e0, ey = elevAt(cx, cy + 9) - e0;
        var f = cl(1 + (ex * .55 + ey * .95) * 3.6, .66, 1.28);
        var v = (h2(gx + 7, gy + 3) - .5) * .10;
        if (gt === 'forest') f = Math.min(f, .98) * .88;
        s += '<rect x="' + gx + '" y="' + gy + '" width="' + (CELL + 1) + '" height="' + (CELL + 1) + '" fill="' + shade(t.c, f) + '" opacity="' + r1(.98 + v) + '"/>';
      }
    }
    s += '</g>';

    /* 지형 위의 결: 나무·산·사구·갈대 */
    for (var ty2 = 0; ty2 < BH; ty2 += CELL) {
      for (var tx2 = 0; tx2 < BW; tx2 += CELL) {
        var px2 = tx2 + CELL / 2, py2 = ty2 + CELL / 2;
        if (!inLand(px2, py2)) continue;
        var tt = terrainAt(px2, py2);
        var R2 = rng(hh('c' + tx2 + '_' + ty2));
        var jx = (R2() - .5) * CELL * .8, jy = (R2() - .5) * CELL * .8;
        var x2 = px2 + jx, y2 = py2 + jy;
        var e0 = elevAt(px2, py2);
        if (R2() < .45) {
          var bcol = shade(t.c, R2() < .5 ? .82 : 1.14);
          var ba = (R2() - .5) * 1.2 + (ex > 0 ? .6 : -.6);
          var bl = (9 + R2() * 12);
          s += '<path d="M' + r1(x2 - Math.cos(ba) * bl / 2) + ',' + r1(y2 - Math.sin(ba) * bl / 2) + ' q' + r1((R2() - .5) * 4) + ',' + r1((R2() - .5) * 4) + ' ' + r1(Math.cos(ba) * bl) + ',' + r1(Math.sin(ba) * bl) + '" stroke="' + bcol + '" stroke-width="' + r1(1.1 * U) + '" opacity=".22" fill="none" stroke-linecap="round"/>';
        }
        if (tt === 'forest') {
          if (R2() < .95) {
            var ts2 = (9 + R2() * 4.5) * U * 1.1;
            s += '<use href="#s-tree" x="' + r1(x2 - ts2 / 2) + '" y="' + r1(y2 - ts2 * .72) + '" width="' + r1(ts2) + '" height="' + r1(ts2) + '" style="color:' + (R2() < .6 ? C.forest : C.forest2) + '"/>';
          }
        } else if (tt === 'mount' || tt === 'snow') {
          if (R2() < .9) {
            var hi = elevAt(px2, py2);
            var nearRidge = false;
            for (var rr2 = 0; rr2 < RIDGES.length && !nearRidge; rr2++) {
              var RG = RIDGES[rr2];
              for (var rj = 0; rj < RG.length - 1; rj++) {
                if (segDist(px2, py2, RG[rj][0], RG[rj][1], RG[rj + 1][0], RG[rj + 1][1]) < 150) { nearRidge = true; break; }
              }
            }
            if ((hi > .76 || nearRidge) && R2() < .55) {
              var rs = (46 + R2() * 26) * U;
              s += '<use href="#s-ridge" x="' + r1(x2 - rs / 2) + '" y="' + r1(y2 - rs * .4) + '" width="' + r1(rs) + '" height="' + r1(rs * .55) + '"/>';
            } else if (R2() < .3) {
              var ms = (tt === 'snow' ? 16 : 12 + R2() * 5) * U;
              s += '<use href="#' + (tt === 'snow' ? 's-mtnsnow' : 's-mtn') + '" x="' + r1(x2 - ms / 2) + '" y="' + r1(y2 - ms * .62) + '" width="' + r1(ms) + '" height="' + r1(ms * .75) + '"/>';
            }
          }
          if (R2() < .22) s += '<path d="' + contour(x2, y2, 26 + R2() * 20, hh('m' + tx2 + ty2), .62) + '" fill="none" stroke="#3b2f21" stroke-width="' + r1(.75 * U) + '" opacity=".3"/>';
        } else if (tt === 'desert') {
          if (R2() < .3) s += '<path d="M' + r1(x2 - 20) + ',' + r1(y2) + ' q10,-7 20,0 q10,7 20,0" fill="none" stroke="#77653f" stroke-width="' + r1(.9 * U) + '" opacity=".45"/>';
        } else if (tt === 'swamp') {
          if (R2() < .45) s += '<path d="M' + r1(x2) + ',' + r1(y2) + ' q-4,-9 -7,-14 M' + r1(x2 + 5) + ',' + r1(y2) + ' q-3,-7 -5,-12" fill="none" stroke="#4a5433" stroke-width="' + r1(.9 * U) + '" opacity=".55"/>';
          if (R2() < .18) s += '<ellipse cx="' + r1(x2) + '" cy="' + r1(y2 + 6) + '" rx="' + r1(10 + R2() * 8) + '" ry="' + r1(5 + R2() * 4) + '" fill="#26383a" opacity=".5"/>';
        } else if (tt === 'ash') {
          if (R2() < .25) s += '<use href="#s-deadtree" x="' + r1(x2 - 7 * U) + '" y="' + r1(y2 - 9 * U) + '" width="' + r1(14 * U) + '" height="' + r1(14 * U) + '" opacity=".5"/>';
        } else if (tt === 'ruin') {
          if (R2() < .28) s += '<use href="#s-ruin" x="' + r1(x2 - 8 * U) + '" y="' + r1(y2 - 7 * U) + '" width="' + r1(16 * U) + '" height="' + r1(12 * U) + '" opacity=".5"/>';
        } else if (tt === 'plains' || tt === 'steppe') {
          if (R2() < .3) s += '<path d="M' + r1(x2 - 6) + ',' + r1(y2) + ' q4,-8 8,0 M' + r1(x2 + 6) + ',' + r1(y2 + 2) + ' q4,-8 8,0" fill="none" stroke="#514833" stroke-width="' + r1(.8 * U) + '" opacity=".4"/>';
          if (R2() < .04) s += '<use href="#s-tree" x="' + r1(x2 - 6 * U) + '" y="' + r1(y2 - 8 * U) + '" width="' + r1(12 * U) + '" height="' + r1(12 * U) + '" style="color:' + C.forest + '" opacity=".38"/>';
          if (R2() < .05) s += '<ellipse cx="' + r1(x2) + '" cy="' + r1(y2 + 3) + '" rx="' + r1(5 * U) + '" ry="' + r1(2.6 * U) + '" fill="#4b4030" opacity=".55"/>';
        } else if (tt === 'coast') {
          if (R2() < .12) s += '<path d="M' + r1(x2 - 8) + ',' + r1(y2 + 4) + ' q4,-4 8,0 q4,4 8,0" fill="none" stroke="#8d7c5a" stroke-width="' + r1(.8 * U) + '" opacity=".35"/>';
        }
      }
    }

    /* 물: 강과 호수 */
    s += '<g clip-path="url(#bmlandclip)">';
    riverPaths().forEach(function (d) {
      s += '<path d="' + d + '" fill="none" stroke="#182c2c" stroke-width="' + r1(2.6 * U) + '" opacity=".9" stroke-linecap="round"/>';
      s += '<path d="' + d + '" fill="none" stroke="' + C.waterL + '" stroke-width="' + r1(.7 * U) + '" opacity=".25"/>';
    });
    s += '</g>';
    BIG.forEach(function (r) {
      if (r.terr !== 'lake') return;
      var R = rng(hh(r.id + 'l'));
      var w = 46 + R() * 26, h = w * (.55 + R() * .2);
      s += '<path d="' + blobPath(r.x, r.y, w, hh(r.id + 'lk'), .7) + '" fill="#20383a" opacity=".85"/>';
      s += '<path d="' + blobPath(r.x, r.y, w, hh(r.id + 'lk'), .7) + '" fill="none" stroke="' + C.waterL + '" stroke-width="' + r1(1 * U) + '" opacity=".28"/>';
    });

    /* 나무·산·사구·갈대·폐허 */
    BIG.forEach(function (r) {
      var t = TERRAIN[r.terr] || TERRAIN.plains;
      var R = rng(hh(r.id + 'd'));
      if (t.mtn) {
        var a0 = R() * 6.28;
        var rw = (t.snow ? 52 : 48) * U, rh = rw * .5;
        s += '<use href="#s-ridge" x="' + r1(r.x - rw / 2 + Math.cos(a0) * 8) + '" y="' + r1(r.y - rh * .68 + Math.sin(a0) * 6) + '" width="' + r1(rw) + '" height="' + r1(rh) + '" opacity="' + (t.snow ? .95 : 1) + '"/>';
        var cnt = z < 1.2 ? 2 : (z < 2 ? 3 : 4);
        for (var m = 0; m < cnt; m++) {
          var a = R() * 6.28, rad = 14 + R() * 34;
          var mx = r.x + Math.cos(a) * rad, my = r.y + Math.sin(a) * rad * .6;
          var sz = (t.snow ? 22 : 20) * U * (.8 + R() * .45);
          s += '<use href="#' + (t.snow ? 's-mtnsnow' : 's-mtn') + '" x="' + r1(mx - sz / 2) + '" y="' + r1(my - sz * .62) + '" width="' + r1(sz) + '" height="' + r1(sz * .75) + '"/>';
        }
        for (var q = 0; q < (z > 2 ? 3 : 2); q++) {
          s += '<path d="' + contour(r.x, r.y, 52 + q * 15, hh(r.id) + q, .68) + '" fill="none" stroke="#33291d" stroke-width="' + r1(1 * U) + '" opacity=".3"/>';
        }
      } else if (t.tree) {
        var n = z < 1.2 ? 10 : (z < 2 ? 14 : 18);
        for (var k = 0; k < n; k++) {
          var a2 = R() * 6.28, rad2 = Math.sqrt(R()) * 42;
          var tx = r.x + Math.cos(a2) * rad2, ty = r.y + Math.sin(a2) * rad2 * .64;
          var ts = (z < 1.2 ? 7.5 : 9) + R() * 4;
          ts *= U;
          s += '<use href="#s-tree" x="' + r1(tx - ts / 2) + '" y="' + r1(ty - ts * .72) + '" width="' + r1(ts) + '" height="' + r1(ts) + '" style="color:' + (R() < .55 ? C.forest : C.forest2) + '"/>';
        }
      } else if (t.dune) {
        for (var d2 = 0; d2 < 3; d2++) {
          var dx = r.x - 34 + R() * 68, dy = r.y - 22 + R() * 44;
          s += '<path d="M' + r1(dx - 22) + ',' + r1(dy) + ' q11,-9 22,0 q11,9 22,0" fill="none" stroke="#6f5f3f" stroke-width="' + r1(1.1 * U) + '" opacity=".55"/>';
        }
      } else if (t.reed) {
        for (var e2 = 0; e2 < 5; e2++) {
          var gx = r.x - 28 + R() * 56, gy = r.y - 18 + R() * 36;
          s += '<path d="M' + r1(gx) + ',' + r1(gy) + ' q' + r1(-5 - R() * 5) + ',' + r1(-12) + ' ' + r1(-7 - R() * 6) + ',' + r1(-18) + '" fill="none" stroke="#4b5534" stroke-width="' + r1(1.1 * U) + '" opacity=".6"/>';
        }
        s += '<ellipse cx="' + r1(r.x + (R() - .5) * 30) + '" cy="' + r1(r.y + (R() - .5) * 20) + '" rx="' + r1(16 + R() * 10) + '" ry="' + r1(8 + R() * 5) + '" fill="#26363a" opacity=".5"/>';
      } else if (t.dead) {
        for (var dd = 0; dd < 2; dd++) {
          var ddx = r.x - 20 + R() * 40, ddy = r.y - 14 + R() * 28;
          s += '<use href="#s-deadtree" x="' + r1(ddx - 8 * U) + '" y="' + r1(ddy - 10 * U) + '" width="' + r1(16 * U) + '" height="' + r1(16 * U) + '" opacity=".55"/>';
        }
        s += '<path d="M' + r1(r.x - 24) + ',' + r1(r.y + 10) + ' q10,-8 20,0 q10,8 20,0" fill="none" stroke="#33291f" stroke-width="' + r1(.9 * U) + '" opacity=".4"/>';
      } else if (t.ruin) {
        s += '<use href="#s-ruin" x="' + r1(r.x - 9 * U) + '" y="' + r1(r.y - 8 * U) + '" width="' + r1(18 * U) + '" height="' + r1(14 * U) + '" opacity=".5"/>';
      } else if (z > 1.5) {
        for (var h3 = 0; h3 < 3; h3++) {
          var hx = r.x - 24 + R() * 48, hy = r.y - 14 + R() * 28;
          s += '<path d="M' + r1(hx) + ',' + r1(hy) + ' q3,-6 6,0 M' + r1(hx + 9) + ',' + r1(hy + 2) + ' q3,-6 6,0" fill="none" stroke="#4d4432" stroke-width="' + r1(.9 * U) + '" opacity=".5"/>';
        }
      }
    });

    /* 길 */
    EDGES.forEach(function (e) {
      var A = BYID[e[0]], B = BYID[e[1]]; if (!A || !B) return;
      var known = !!seenSet()[e[0]] || !!seenSet()[e[1]];
      if (z < 1.55 && !(A.town && B.town)) return;
      var pts = edgePts(e[0], e[1]), d = '';
      pts.forEach(function (p, i) { d += (i ? ' L' : 'M') + r1(p[0]) + ',' + r1(p[1]); });
      s += '<path d="' + d + '" fill="none" stroke="' + C.road + '" stroke-width="' + r1((z > 2.2 ? 1.4 : 1.0) * U) + '" opacity="' + (known ? .5 : .2) + '" stroke-linecap="round" stroke-dasharray="' + (z > 2.4 ? r1(2.4 * U) + ' ' + r1(4 * U) : 'none') + '"/>';
      if (z > 2.4) {
        for (var i = 1; i < pts.length - 1; i++) {
          s += '<circle cx="' + r1(pts[i][0]) + '" cy="' + r1(pts[i][1]) + '" r="' + r1(.7 * U) + '" fill="#cbbc98" opacity=".4"/>';
        }
      }
    });

    /* 나라 경계: 아주 옅은 점선 */
    if (z >= 1.15 && z < 2.8) {
      var byNat = {};
      BIG.forEach(function (r) { (byNat[r.nation] = byNat[r.nation] || []).push(r); });
      Object.keys(byNat).forEach(function (kid) {
        var pts = byNat[kid].map(function (r) { return { x: r.x, y: r.y }; });
        if (pts.length < 3) return;
        var hl = hull(pts);
        var spec = (kid === 'jayu' || kid === 'geomun');
        var hp = hl.map(function (p) { return r1(p.x) + ',' + r1(p.y); }).join(' ');
        if (spec) s += '<polygon points="' + hp + '" fill="' + (natOf(kid).c2 || '#cbb98f') + '" opacity=".075"/>';
        s += '<polygon points="' + hp + '" fill="none" stroke="' + (spec ? (natOf(kid).c2 || '#cbb98f') : '#cbb98f') + '" stroke-width="' + r1((spec ? 1.6 : 1) * U) + '" stroke-dasharray="' + r1(4 * U) + ' ' + r1(7 * U) + '" opacity="' + (spec ? .38 : .12) + '"/>';
      });
    }

    /* 지역 표식 */
    BIG.forEach(function (r) {
      var known = !!seenSet()[r.id];
      if (known) {
        var iconBig = z < 1.25 ? 12 : (z < 2.2 ? 15 : 20);
        if (window.innerWidth < 600) iconBig *= .72;
        var special = r.kind === 'mine' || r.kind === 'temple' || r.kind === 'ruin' || r.kind === 'port' || r.kind === 'fort';
        var show = r.id === G.place || r.old ||
          (z < 1.45 ? (r.town ? (r.kind === 'town' || r.kind === 'port' || (hh(r.id) % 3 === 0)) : (special && hh(r.id + 's') % 3 === 0))
            : (r.town || special || z > 2.4 || hh(r.id + 'i') % 2 === 0));
        if (show) {
          s += '<circle cx="' + r1(r.x) + '" cy="' + r1(r.y + 1) + '" r="' + r1(iconBig * .62 * U) + '" fill="#100d09" opacity=".5"/>';
          s += iconMark(r.kind || 'village', r.x, r.y, iconBig * U);
        }
      }
      var meR = BYID[G.place] || BYID.village;
      var rough = Math.max(1, Math.round(Math.hypot(r.x - meR.x, r.y - meR.y) / (KMPD * .9) + .55));
      s += '<circle class="bmhit" data-id="' + r.id + '" cx="' + r1(r.x) + '" cy="' + r1(r.y) + '" r="' + r1(15 * U) + '" fill="rgba(0,0,0,0)" style="cursor:pointer"><title>' + es(r.name) + ' · 여기까지 ' + rough + '일</title></circle>';
    });

    /* 안개: 가 보지 않은 땅 위에 옅은 장막 */
    s += '<rect x="-400" y="-400" width="' + (BW + 800) + '" height="' + (BH + 800) + '" fill="#080604" opacity=".48" mask="url(#bmfogmask)"/>';
    s += '<rect x="-400" y="-400" width="' + (BW + 800) + '" height="' + (BH + 800) + '" fill="#1a120b" opacity=".22" mask="url(#bmfogmask)"/>';

    baseCache[key] = s; baseKey = key;
    return s;
  }

  function shade(hex, f) {
    var n = parseInt(hex.slice(1), 16);
    var r = cl(Math.round(((n >> 16) & 255) * f), 0, 255);
    var g = cl(Math.round(((n >> 8) & 255) * f), 0, 255);
    var b = cl(Math.round((n & 255) * f), 0, 255);
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  function hull(pts) {
    if (pts.length < 3) return pts;
    var p = pts.slice().sort(function (a, b) { return a.x - b.x || a.y - b.y; });
    function cross(o, a, b) { return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x); }
    var lo = [], up = [];
    p.forEach(function (q) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); });
    for (var i = p.length - 1; i >= 0; i--) { var q = p[i]; while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    lo.pop(); up.pop();
    return lo.concat(up);
  }

  /* ── 화면 좌표 ─────────────────────────────── */
  function mapBox() {
    var el = document.getElementById('bmMap') || document.getElementById('jvMap');
    if (!el) return { w: 380, h: 280 };
    var r = el.getBoundingClientRect();
    return { w: r.width || 380, h: r.height || 280 };
  }
  function worldPerPx(z) { var b = mapBox(); return (BW * 1.06 / z) / Math.max(120, b.w); }
  function viewBox() {
    var z = UI.bmZoom || 1;
    var b = mapBox();
    var vw = BW * 1.06 / z, vh = vw * (b.h / Math.max(1, b.w));
    var cx = cl(BW / 2 + (UI.bmPanX || 0), vw / 2, BW - vw / 2);
    var cy = cl(BH / 2 + (UI.bmPanY || 0), vh / 2, BH - vh / 2);
    if (vw > BW * 1.04) { cx = BW / 2; }
    if (vh > BH * 1.04) { cy = BH / 2; }
    return [cx - vw / 2, cy - vh / 2, vw, vh];
  }
  function centerOn(x, y) {
    var z = UI.bmZoom || 1, b = mapBox();
    var vw = BW * 1.06 / z, vh = vw * (b.h / Math.max(1, b.w));
    UI.bmPanX = x - BW / 2;
    UI.bmPanY = y - BH / 2;
    UI.bmPanX = cl(UI.bmPanX, -BW / 2 + vw / 2, BW / 2 - vw / 2);
    UI.bmPanY = cl(UI.bmPanY, -BH / 2 + vh / 2, BH / 2 - vh / 2);
    if (vw >= BW) UI.bmPanX = 0;
    if (vh >= BH) UI.bmPanY = 0;
  }
  function project(x, y, vb) {
    var b = mapBox();
    var vbw = vb ? vb[2] : viewBox()[2], vbh = vb ? vb[3] : viewBox()[3];
    var sc = Math.min(b.w / vbw, b.h / vbh);
    var ox = (b.w - vbw * sc) / 2, oy = (b.h - vbh * sc) / 2;
    var vx = vb ? vb[0] : viewBox()[0], vy = vb ? vb[1] : viewBox()[1];
    return { x: ox + (x - vx) * sc, y: oy + (y - vy) * sc, s: sc };
  }

  /* ── 이름표 (HTML) ─────────────────────────── */
  function labelHost() { return document.getElementById('bmLabels') || document.getElementById('jvLabels'); }
  /* v65 패치4: 글자 너비를 실제 글꼴에 맞춰 잰다 — 한글은 1.0×글자크기,
     숫자·라틴은 0.6×, 빈칸 0.34× 에 자간(나라 이름 4px, 현재 위치 .5px)을 더한다.
     예전에는 '글자수×1.02×크기' 하나로 어림해, 자간이 넓은 나라 이름이 실제보다
     좁게 잡혀 충돌 검사를 통과하고도 겹쳐 보였다. */
  function lblW(txt, fs, cls) {
    var t = String(txt || ''), w = 0;
    var ls = cls === 'nat' ? 4 : cls === 'me' ? 0.5 : 0.2;
    for (var i = 0; i < t.length; i++) {
      var c = t.charCodeAt(i);
      w += (c >= 0xAC00 && c <= 0xD7A3) ? fs * 1.0 : (c === 32 ? fs * 0.34 : fs * 0.62);
    }
    return w + ls * t.length;
  }
  /* 다음 목표 지역 — 이야기가 가리키는 곳(없으면 상단 목표가 가리키는 곳) */
  function goalPlace() {
    try { var n = (window.curNode ? curNode() : null); if (n && n.place) return n.place; } catch (e) { }
    try {
      if (window.V45 && V45.loop) {
        var L = V45.loop(), fn = (L.next && L.next.fn) || '';
        var m = /go\('(\w+)'\)/.exec(fn) || /travel','(\w+)'/.exec(fn);
        if (m) return m[1];
      }
    } catch (e2) { }
    return null;
  }
  function drawLabels(vb) {
    var host = labelHost(); if (!host) return;
    if (!vb) vb = viewBox();
    var z = UI.bmZoom || 1;
    var b = mapBox();
    host.innerHTML = '';
    var items = [];
    var seen = seenSet();
    var me = BYID[G.place] || BYID.village;
    var used = [];
    /* v65 패치4: 기본 줌 상한을 조금 낮추되(겹침 감소) 현재 위치·목표·주요 도시는 늘 보인다.
       확대하면(lvl 낮은 곳까지) 숨겨졌던 이름이 나타난다. */
    var cap = z < 1.25 ? (window.innerWidth < 600 ? 4 : 12) : (z < 2.2 ? (window.innerWidth < 600 ? 6 : 24) : 70);
    if (UI.view === 'journey') cap = window.innerWidth < 600 ? 4 : 7;
    var GOALP = goalPlace();
    BIG.forEach(function (r) {
      if (!seen[r.id] && r.id !== G.place && r.id !== GOALP) return;
      var isMe = r.id === G.place, isGoal = (r.id === GOALP && !isMe);
      var lvl = isMe || isGoal ? 3 : (r.town ? (r.old ? 2 : 1) : 0);
      if (lvl === 0 && z < 1.55) return;
      if (UI.view === 'journey' && lvl === 0) return;
      if (lvl === 1 && z < .98) return;
      if (lvl === 2 && z < .78) return;
      var cls = isMe ? 'me' : isGoal ? 'goal' : (r.town ? 'town' : 'site');
      var major = !!(r.town && r.old);
      items.push({ id: r.id, x: r.x, y: r.y, txt: r.name, cls: cls,
        pri: isMe ? 100 : isGoal ? 99 : (major ? 80 : (r.town ? (r.kind === 'town' || r.kind === 'port' ? 62 : 50) : 20)),
        always: isMe || isGoal || major, w: lblW(r.name, 12.5, cls) + 8, h: 17 });
    });
    /* 나라 이름: 자유 도시 연방과 무법의 땅은 늘 지도에 적어 둔다 */
    if (z < 3.2) {
      [['jayu', '자유 도시 연방'], ['geomun', '무법의 땅']].forEach(function (n) {
        var A = null;
        for (var ai = 0; ai < NAT_ANCHORS.length; ai++) if (NAT_ANCHORS[ai].nation === n[0]) A = NAT_ANCHORS[ai];
        if (!A) return;
        items.push({ x: A.x, y: A.y - 70, txt: n[1], cls: 'nat', pri: 79, w: lblW(n[1], 14, 'nat') + 12, h: 19, col: n[0] === 'jayu' ? '#a8e0cd' : '#d8a08a' });
      });
    }
    if (G.journey && G.journey.path && (UI.view === 'journey')) {
      var jj = G.journey;
      var f0 = BYID[jj.from], t0 = BYID[jj.to];
      if (t0) items.push({ x: t0.x, y: t0.y, txt: seenSet()[t0.id] ? t0.name : '안개 너머', cls: 'town', pri: 95, always: 1, w: lblW(seenSet()[t0.id] ? t0.name : '안개 너머', 12.5, 'town') + 8, h: 17 });
      if (f0) items.push({ x: f0.x, y: f0.y, txt: f0.name, cls: 'site', pri: 90, always: 1, w: lblW(f0.name, 11, 'site') + 8, h: 17 });
    }
    items.sort(function (p, q) { return q.pri - p.pri; });
    var placed = 0;
    items.forEach(function (it) {
      if (!it.always && placed >= cap) return;
      var p = project(it.x, it.y, vb);
      if (p.x < -60 || p.x > b.w + 60 || p.y < -30 || p.y > b.h + 30) return;
      var fs = it.cls === 'nat' ? 14 : (it.cls === 'me' || it.cls === 'goal') ? 14 : it.cls === 'town' ? 12.5 : 11;
      if (window.innerWidth < 600) fs = Math.max(9, fs - 2.5);
      var tw = lblW(it.txt, fs, it.cls) + 16;
      var cands = it.cls === 'me' ? [[0, 18], [0, -26], [tw * .55 + 6, -8], [-tw * .55 - 6, -8], [0, 40], [tw * .55 + 6, 26], [-tw * .55 - 6, 26]]
        : [[0, -26], [0, 12], [tw * .55 + 6, -8], [-tw * .55 - 6, -8], [0, -44], [tw * .9, 10], [-tw * .9, 10], [0, 34], [tw * .9, -26], [-tw * .9, -26], [tw * 1.3 + 8, -8], [-tw * 1.3 - 8, -8], [0, -62], [0, 50], [tw * 1.5 + 10, 10], [-tw * 1.5 - 10, 10], [tw * 1.5 + 10, -26], [-tw * 1.5 - 10, -26], [0, 68], [0, -80]];
      var box = null, firstBox = null;
      for (var ci = 0; ci < cands.length && !box; ci++) {
        var bx = p.x - tw / 2 + cands[ci][0], by = p.y + cands[ci][1];
        if (bx < 2) bx = 2;
        if (bx + tw > b.w - 2) bx = b.w - tw - 2;
        if (by < 2) by = 2;
        if (by + fs + 6 > b.h - 2) by = b.h - fs - 8;
        var cand = { x: bx - 5, y: by - 4, w: tw + 12, h: fs + 12 };
        if (ci === 0) firstBox = cand;
        var bad = used.some(function (q) { return !(cand.x + cand.w < q.x || q.x + q.w < cand.x || cand.y + cand.h < q.y || q.y + q.h < cand.y); });
        if (!bad) box = cand;
      }
      /* 현재 위치·목표·주요 도시는 자리가 비켜도 늘 보인다(겹치면 다른 이름이 양보한다) */
      if (!box && it.always) box = firstBox;
      if (!box) return;
      if (box.x < 2) box.x = 2;
      if (box.x + box.w > b.w - 2) box.x = b.w - box.w - 2;
      if (box.y < 2) box.y = 2;
      if (box.y + box.h > b.h - 2) box.y = b.h - box.h - 2;
      if (!it.always) placed++;
      used.push(box);
      var d = document.createElement('div');
      d.className = 'bmlbl ' + it.cls;
      if (it.col) { d.style.color = it.col; d.style.opacity = '.94'; d.style.fontWeight = '700'; }
      d.style.left = box.x + 'px'; d.style.top = box.y + 'px';
      d.style.width = box.w + 'px';
      d.style.textAlign = 'center';
      d.style.fontSize = fs + 'px';
      if (it.id) { d.dataset.id = it.id; d.style.pointerEvents = 'auto'; d.style.cursor = 'pointer'; }
      d.textContent = it.txt;
      host.appendChild(d);
    });
  }

  /* ── 지도 SVG ───────────────────────────────── */
  function mapSvg(mode) {
    var vb = viewBox(), z = UI.bmZoom || 1;
    var s = '<svg class="tmmap bmmap" viewBox="' + vb.map(r1).join(' ') + '" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" role="img">';
    s += svgDefs();
    s += '<g id="bmBase">' + drawBase(z) + '</g>';
    s += '<g id="bmOverlay"></g>';
    s += '</svg>';
    return s;
  }

  /* ── 현재 자리 표식 ─────────────────────────── */
  function partyMark(x, y, U) {
    var s = '';
    s += '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(17 * U) + '" fill="rgba(12,9,6,.72)" stroke="#d9b168" stroke-width="' + r1(1.6 * U) + '"/>';
    s += '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(22 * U) + '" fill="none" stroke="#ffd08a" stroke-width="' + r1(1 * U) + '" opacity=".35"/>';
    /* 깃발 */
    s += '<path d="M' + r1(x - 1 * U) + ',' + r1(y - 11 * U) + ' v' + r1(15 * U) + '" stroke="#f3dfb4" stroke-width="' + r1(1.4 * U) + '"/>';
    s += '<path d="M' + r1(x) + ',' + r1(y - 11 * U) + ' l' + r1(8 * U) + ',' + r1(2.5 * U) + ' l' + r1(-8 * U) + ',' + r1(2.5 * U) + ' z" fill="#d9b168"/>';
    s += '<circle cx="' + r1(x - 3 * U) + '" cy="' + r1(y + 6 * U) + '" r="' + r1(2.2 * U) + '" fill="#f3dfb4"/>';
    s += '<circle cx="' + r1(x + 3 * U) + '" cy="' + r1(y + 6 * U) + '" r="' + r1(2.2 * U) + '" fill="#f3dfb4"/>';
    return s;
  }

  function overlayBigmap() {
    var g = document.getElementById('bmOverlay'); if (!g) return;
    var U = worldPerPx(UI.bmZoom || 1);
    var me = BYID[G.place] || BYID.village;
    var s = '';
    /* 지나온 길 */
    if (G.mapTrail && G.mapTrail.length > 1) {
      var d = '';
      G.mapTrail.forEach(function (id, i) { var q = BYID[id]; if (!q) return; d += (i ? ' L' : 'M') + r1(q.x) + ',' + r1(q.y); });
      if (d) s += '<path d="' + d + '" fill="none" stroke="#e8cf9a" stroke-width="' + r1(1.4 * U) + '" stroke-dasharray="' + r1(2 * U) + ' ' + r1(6 * U) + '" opacity=".4"/>';
    }
    if (G.trailPts && G.trailPts.length > 1) {
      var d2 = '';
      G.trailPts.forEach(function (p, i) { d2 += (i ? ' L' : 'M') + r1(p[0]) + ',' + r1(p[1]); });
      s += '<path d="' + d2 + '" fill="none" stroke="#e8cf9a" stroke-width="' + r1(1.5 * U) + '" stroke-dasharray="' + r1(2 * U) + ' ' + r1(5 * U) + '" opacity=".45"/>';
    }
    s += partyMark(me.x, me.y, U);
    g.innerHTML = s;
  }

  function seedKnown() {
    if (!G) return;
    markVisited(G.place);
    if (G.ww && G.ww.seeded) return;
    var seen = seenSet(), home = BYID[G.place] || BYID.village;
    BIG.forEach(function (r) {
      if (r.nation === home.nation || Math.hypot(r.x - home.x, r.y - home.y) < 560) seen[r.id] = 1;
    });
    if (!G.ww) G.ww = { seen: seen };
    G.ww.seeded = 1;
  }

  /* ── 큰 지도 화면 ───────────────────────────── */
  VIEWS.bigmap = function (sc) {
    if (!UI.bmZoom) UI.bmZoom = window.innerWidth >= 1000 ? 1.12 : 2.0;
    seedKnown();
    markVisited(G.place);
    if (!UI.bmPanX && !UI.bmPanY) {
      var me0 = BYID[G.place] || BYID.village;
      centerOn(me0.x, me0.y);
    }
    var z = UI.bmZoom || 1;
    var seen = knownCount();
    var me = BYID[G.place] || BYID.village;
    var level = z < 1.32 ? '대륙' : z < 2.5 ? '나라' : '지역';
    sc.innerHTML = '<div class="bmscreen">' +
      '<div class="bmplate"><span class="k">해무 대륙 · ' + level + '</span><b>세계 지도</b><span class="d">' + G.day + '일째 · ' + G.season + ' · ' + G.weather + '</span></div>' +
      '<div class="bmwrap"><div class="bmhud"><span>체력 <b>' + Math.round(G.hp) + '</b></span><i>·</i><span>금화 <b>' + num(G.gold) + '</b></span></div><div id="bmMap"></div>' +
      '<div class="bmscale"><i id="bmScaleBar"></i><span id="bmScaleTxt"></span></div>' +
      '<div class="bmcompass">북</div></div>' +
      '<div class="bmctl">' +
      '<div class="tmseg"><button class="pill ' + (z < 1.32 ? 'gold' : '') + '" onclick="A(\'bmZoomTo\',1)">대륙</button>' +
      '<button class="pill ' + (z >= 1.32 && z < 2.5 ? 'gold' : '') + '" onclick="A(\'bmZoomTo\',2)">나라</button>' +
      '<button class="pill ' + (z >= 2.5 ? 'gold' : '') + '" onclick="A(\'bmZoomTo\',4)">지역</button>' +
      '<button class="pill" onclick="A(\'bmCenter\')">내 자리</button>' +
      '<button class="pill" onclick="A(\'bmZoom\',1)">확대</button><button class="pill" onclick="A(\'bmZoom\',-1)">축소</button></div>' +
      '<div class="small bmmeta">지역 ' + BIG.length + '곳 · 가 본 곳 ' + seen + ' · 지금 ' + es(me ? me.name : '') + ' · <span id="bmZoomTxt">' + r1(z) + '배</span></div>' +
      '</div>' +
      '<div class="pad bmfoot">' + (G.journey && !G.journey.done ? '<button class="btn gold wide mb6" onclick="go(\'journey\')">가던 길을 잇는다 · ' + Math.max(1, G.journey.day) + '일째 · 남은 ' + fmt(G.journey.left * RI) + '리</button>' : '') +
      '<div class="grid2"><button class="btn" onclick="hfWalkTo()">이 지역 걷기</button>' +
      '<button class="btn ghost" onclick="go(\'world\')">세계 사정</button></div>' +
      '<button class="btn ghost wide mt6" onclick="go(\'maplist\')">지역 목록으로 본다</button>' +
      '<div class="small mt6">희미한 곳은 아직 가 보지 못한 땅이다. 마을을 짚으면 길과 날짜가 나온다. 손가락으로 밀고, 두 손가락이나 마우스 휠로 늘인다.</div></div>' +
      '</div>';
    mountMap('bm');
    bmBind();
    requestAnimationFrame(function () { bmBind(); remount(); });
  };

  function mountMap(which) {
    var host = document.getElementById(which === 'bm' ? 'bmMap' : 'jvMap');
    if (!host) return;
    host.innerHTML = mapSvg(which) + '<div id="' + (which === 'bm' ? 'bmLabels' : 'jvLabels') + '" class="bmlabels"></div><div id="bmTip" class="bmtip"></div>';
  }

  function remount() {
    var svg = document.querySelector('#bmMap svg.bmmap') || document.querySelector('#jvMap svg.bmmap');
    if (svg) svg.setAttribute('viewBox', viewBox().map(r1).join(' '));
    drawLabels(); overlayBigmap(); updateScale();
  }

  function updateScale() {
    var z = UI.bmZoom || 1, b = mapBox();
    var vbw = BW * 1.06 / z;
    var pxPerKm = b.w / vbw;
    var choices = [20, 50, 100, 200, 300, 500, 800, 1200];
    var km = choices[0];
    for (var i = 0; i < choices.length; i++) { if (choices[i] * pxPerKm >= 52 && choices[i] * pxPerKm <= 150) { km = choices[i]; break; } km = choices[i]; }
    var bar = document.getElementById('bmScaleBar'), txt = document.getElementById('bmScaleTxt');
    if (bar) bar.style.width = Math.max(30, Math.min(170, km * pxPerKm)) + 'px';
    if (txt) txt.textContent = ri(km) + '리 · ' + km + '킬로미터';
    var zt = document.getElementById('bmZoomTxt'); if (zt) zt.textContent = r1(z) + '배';
  }

  function bmBind() {
    var svg = document.querySelector('#bmMap svg.bmmap') || document.querySelector('#jvMap svg.bmmap'); if (!svg) return;
    if (svg.__bound) { drawLabels(); return; }
    svg.__bound = 1;
    var dragging = false, sx = 0, sy = 0, px0 = 0, py0 = 0, moved = 0;
    svg.addEventListener('pointerdown', function (e) {
      dragging = true; sx = e.clientX; sy = e.clientY; px0 = UI.bmPanX || 0; py0 = UI.bmPanY || 0; moved = 0;
    });
    window.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 5) moved = 1;
      if (!moved) return;
      var b = mapBox();
      var vbw = BW * 1.06 / (UI.bmZoom || 1);
      var vbpx = b.w / vbw;
      UI.bmPanX = cl(px0 - dx / vbpx, -BW / 2 + vbw / 2, BW / 2 - vbw / 2);
      var vbh = vbw * (b.h / b.w);
      UI.bmPanY = cl(py0 - dy / vbpx, -BH / 2 + vbh / 2, BH / 2 - vbh / 2);
      if (vbw > BW) UI.bmPanX = 0;
      if (vbh > BH) UI.bmPanY = 0;
      svg.setAttribute('viewBox', viewBox().map(r1).join(' '));
      drawLabels(); hideTip();
    });
    window.addEventListener('pointerup', function () { dragging = false; UI.bmMoved = moved; });
    svg.addEventListener('touchstart', function (e) {
      if (e.touches.length === 2) { td = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); z0 = UI.bmZoom || 1; }
    }, { passive: true });
    var td = 0, z0 = 1;
    svg.addEventListener('touchmove', function (e) {
      if (e.touches.length !== 2 || !td) return;
      var d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      UI.bmZoom = cl(z0 * d / td, .62, 6.5);
      svg.setAttribute('viewBox', viewBox().map(r1).join(' '));
      drawLabels(); e.preventDefault();
    }, { passive: false });
    svg.addEventListener('touchend', function () { td = 0; });
    svg.addEventListener('wheel', function (e) {
      e.preventDefault();
      var before = viewBox();
      var b = mapBox();
      var rect = svg.getBoundingClientRect();
      var px = (e.clientX - rect.left - (b.w - before[2] * (b.w / before[2])) / 2) / b.w;
      var wx = before[0] + (e.clientX - rect.left) / b.w * before[2];
      var wy = before[1] + (e.clientY - rect.top) / b.h * before[3];
      UI.bmZoom = cl((UI.bmZoom || 1) * (e.deltaY > 0 ? .88 : 1.14), .62, 6.5);
      var vbw = BW * 1.06 / UI.bmZoom;
      UI.bmPanX = cl(wx - BW / 2 - (e.clientX - rect.left - b.w / 2) / b.w * vbw, -BW / 2 + vbw / 2, BW / 2 - vbw / 2);
      UI.bmPanY = cl(wy - BH / 2 - (e.clientY - rect.top - b.h / 2) / b.h * vbw * (b.h / b.w), -BH / 2 + vbw * (b.h / b.w) / 2, BH / 2 - vbw * (b.h / b.w) / 2);
      if (vbw > BW) UI.bmPanX = 0;
      if (vbw * (b.h / b.w) > BH) UI.bmPanY = 0;
      svg.setAttribute('viewBox', viewBox().map(r1).join(' '));
      drawLabels(); updateScale(); hideTip();
    }, { passive: false });
    function handleHover(e) {
      if (dragging) return;
      var t = e.target && e.target.closest ? e.target.closest('.bmhit') : null;
      if (!t) { hideTip(); return; }
      var id = t.getAttribute('data-id'), r = BYID[id]; if (!r) return;
      var me = BYID[G.place] || BYID.village;
      var known = !!seenSet()[id];
      var dd = daysBetween(me, r);
      var t2 = TERRAIN[r.terr] || TERRAIN.plains;
      var tip = document.getElementById('bmTip'); if (!tip) return;
      tip.innerHTML = '<b>' + es(known ? r.name : '이름을 모르는 땅') + '</b><span>' +
        (known ? t2.n + ' · 위험 ' + r.lv + '단계 · ' + ri(dist(me, r)) + '리' : '안개가 덮인 땅') + '</span>' +
        '<em>' + (r.id === G.place ? '지금 있는 곳' : '여기까지 ' + dd + '일') + (r.nation === 'jayu' ? ' · 몬스터도 들어간다' : '') + '</em>';
      var box = document.getElementById('bmMap') || document.getElementById('jvMap');
      var br = box.getBoundingClientRect();
      tip.style.left = cl(e.clientX - br.left + 14, 6, br.width - 190) + 'px';
      tip.style.top = cl(e.clientY - br.top + 12, 6, br.height - 74) + 'px';
      tip.classList.add('on');
    }
    svg.addEventListener('pointermove', handleHover);
    svg.addEventListener('mousemove', handleHover);
    svg.addEventListener('pointerleave', hideTip);
    /* 마을을 짚으면 길과 날짜가 나온다 (아이콘·이름 모두) */
    svg.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('.bmhit') : null;
      if (!t) return;
      var id2 = t.getAttribute('data-id');
      if (id2 && ACT.bmTap) ACT.bmTap(id2);
    });
    if (!window.__bmLblTap) {
      window.__bmLblTap = 1;
      document.addEventListener('click', function (e) {
        var t = e.target && e.target.closest ? e.target.closest('.bmlbl') : null;
        if (!t || !t.dataset || !t.dataset.id) return;
        if (UI.view !== 'bigmap' && UI.view !== 'map') return;
        if (ACT.bmTap) ACT.bmTap(t.dataset.id);
      });
    }
  }
  function hideTip() { var t = document.getElementById('bmTip'); if (t) t.classList.remove('on'); }

  ACT.bmZoom = function (d) {
    UI.bmZoom = cl((UI.bmZoom || 1) * (d > 0 ? 1.35 : .74), .62, 6.5);
    UI.bmPanX = UI.bmPanX || 0; UI.bmPanY = UI.bmPanY || 0;
    render();
  };
  ACT.bmZoomTo = function (z) {
    var me = BYID[G.place] || BYID.village;
    UI.bmZoom = z; centerOn(me.x, me.y); render();
  };
  ACT.bmCenter = function () {
    var me = BYID[G.place] || BYID.village;
    UI.bmZoom = Math.max(UI.bmZoom || 1, 2);
    centerOn(me.x, me.y); render();
  };
  ACT.bmFlag = function (id) {
    if (!G.mapFlags) G.mapFlags = {};
    G.mapFlags[id] = 1;
    toast('지도에 깃발을 꽂았다'); render();
  };

  /* ── 길 떠나기 ──────────────────────────────── */
  function arriveRegion(r, seenAdd) {
    var id = r.id;
    if (!window.REG[id]) {
      var t = TERRAIN[r.terr] || TERRAIN.plains;
      REG[id] = {
        id: id, name: r.name, sub: natName(r.nation) + '의 ' + t.n,
        lv: r.lv, art: r.terr, desc: r.name + '. ' + natName(r.nation) + '의 ' + t.n + '이다.',
        mobs: ['wolf', 'goblin2', 'raider'], hunts: ['deer', 'boar'], wild: ['fox'],
        gathers: { herb: [['herb', 60], ['bitter', 40]], ore: [['ore', 50], ['stone', 50]], food: [['grain', 60], ['berry', 40]] },
        shop: (r.town ? ['potion', 'bread'] : []), inn: r.town ? 10 : 0, unlock: 'rg_' + id
      };
    }
    G.flags['rg_' + id] = 1;
  }

  /* 이웃 들판으로 걸어 넘어가는 길: 길이 없어도 산길로 이어진다 */
  function nbSection(me) {
    if (!me || !window.FL) return '';
    var L = FL.linksOf(me.id), rows = [];
    FL.DIRS.forEach(function (d) {
      var e0 = L[d]; if (!e0) return;
      rows.push('<button class="isorow sm" onclick="closeModal();FL.step(\'' + e0.to + '\',\'' + d + '\')">' +
        '<span class="facic">' + FL.ARROW[d] + '</span>' +
        '<span class="nm">' + FL.WORD[d] + '쪽 ' + (e0.sea ? '바다' : '산길') + ' · ' + es(e0.name) +
        '<i>' + (e0.sea ? '물이 막고 있다 · 배를 부르거나 해안을 돌아간다' : ('걸어서 넘어간다 · ' + e0.km + '킬로미터 · 위험 ' + e0.lv + '단계')) + '</i></span>' +
        '<span class="go">' + (e0.sea ? '배를 부른다' : '넘어간다') + '</span></button>');
    });
    if (!rows.length) return '';
    return '<div class="sechead mt8"><span>들판 경계로 이어진 땅</span></div>' +
      '<div class="isoblk">' + rows.join('') + '</div>';
  }
  ACT.bmTap = function (id) {
    if (UI.bmMoved) { UI.bmMoved = 0; return; }
    var r = BYID[id]; if (!r) return;
    var known = !!seenSet()[r.id];
    var me = BYID[G.place] || BYID.village;
    if (r.id === G.place) {
      modal('<div class="disc bmr"><div class="sechead"><span>지금 있는 곳</span></div><h3>' + es(r.name) + '</h3>' +
        '<p class="lead">' + (TERRAIN[r.terr] || TERRAIN.plains).n + ' · 위험 ' + r.lv + '단계 · ' + natName(r.nation) + (r.nation === 'jayu' ? ' · 모든 종족 출입 자유' : '') + '</p>' +
        '<div class="grid2 mt10"><button class="btn" onclick="closeModal();hfWalkTo()">이 지역 걷기</button>' +
        '<button class="btn ghost" onclick="closeModal()">닫기</button></div></div>');
      return;
    }
    var road = routeBetween(me.id, r.id, false), off = offRoute(me, r);
    var ow = travelOpts('walk', false, false), oh = travelOpts('horse', false, false);
    var dw = daysFor(road, ow), dh = daysFor(road, oh);
    var dof = daysFor(off, travelOpts('walk', true, false));
    var boat = r.kind === 'port' && (BYID[G.place] || {}).kind === 'port';
    modal('<div class="disc bmr">' +
      '<div class="sechead"><span>' + (known ? '아는 땅' : '안개 속') + '</span></div>' +
      '<h3 style="font-size:21px;color:var(--gold3)">' + es(known ? r.name : '이름을 모르는 땅') + '</h3>' +
      '<p class="lead">' + (known ? (TERRAIN[r.terr] || TERRAIN.plains).n + ' · 위험 ' + r.lv + '단계 · ' + natName(r.nation) : '안개가 덮여 있다. 가 보면 이름이 남는다.') + '</p>' +
      '<div class="bmrstat"><div><b>' + dw + '일</b><span>걸어서</span></div><div><b>' + fmt(road.km * RI) + '리</b><span>' + Math.round(road.km) + '킬로미터</span></div><div><b>' + dh + '일</b><span>말을 빌리면</span></div></div>' +
      (heavyLoad() ? '<div class="small bmwarn">무거운 짐을 지고 있다 · 걸음이 느려진다</div>' : '') +
      '<div class="bmrgo">' +
      '<button class="btn gold wide" onclick="closeModal();A(\'bmStart\',\'' + r.id + '\',\'walk\',0)">걸어서 떠난다 · ' + dw + '일</button>' +
      '<div class="grid2 mt6"><button class="btn" onclick="closeModal();A(\'bmStart\',\'' + r.id + '\',\'horse\',0)">말을 빌린다 · ' + dh + '일</button>' +
      '<button class="btn" onclick="closeModal();A(\'bmStart\',\'' + r.id + '\',\'cart\',0)">수레에 싣는다 · ' + daysFor(road, travelOpts('cart', false, false)) + '일</button></div>' +
      (boat ? '<button class="btn mt6 wide" onclick="closeModal();A(\'bmStart\',\'' + r.id + '\',\'boat\',1)">배로 건넌다 · ' + daysFor(off, travelOpts('boat', true, false)) + '일</button>' : '') +
      '<button class="btn ghost mt6 wide" onclick="closeModal();A(\'bmStart\',\'' + r.id + '\',\'walk\',1)">길 밖으로 가로지른다 · ' + dof + '일</button>' +
      '</div>' +
      nbSection(me) +
      '<div class="small mt8">' + (known ? '산물 ' + (r.prod || []).join(' · ') : '아직 모르는 땅이다.') + ' · 깃발을 꽂아 두면 지도에 남는다.</div>' +
      '<button class="btn ghost wide mt6" onclick="closeModal()">닫기</button></div>');
  };
  ACT.bmTravel = function (id) { ACT.bmStart(id, 'walk', 0); };

  function foodDays() {
    if (!G || !G.bag) return 0;
    var ids = ['bread', 'bread2', 'cookedmeat', 'driedmeat', 'saltfish', 'fishsoup', 'herbbread', 'fruitpie', 'huntmeal', 'battlemeal', 'berryjam', 'roastfeast'];
    var n = 0;
    ids.forEach(function (k) { n += (G.bag[k] || 0); });
    return Math.min(n, 40);
  }
  function eatFood(n) {
    var ids = ['bread', 'bread2', 'cookedmeat', 'driedmeat', 'saltfish', 'fishsoup', 'herbbread', 'fruitpie', 'huntmeal', 'battlemeal', 'berryjam', 'roastfeast'];
    for (var i = 0; i < ids.length && n > 0; i++) {
      var k = ids[i], c = G.bag[k] || 0;
      if (c > 0) { var take = Math.min(c, n); G.bag[k] = c - take; n -= take; }
    }
  }

  ACT.bmStart = function (id, mean, offroad) {
    var from = BYID[G.place] || BYID.village, to = BYID[id];
    if (!to || from.id === to.id) return;
    var route = offroad ? offRoute(from, to) : routeBetween(from.id, to.id, false);
    if (!route) { toast('길을 찾지 못했다'); return; }
    var opt = travelOpts(mean || 'walk', !!offroad, false);
    var days = daysFor(route, opt);
    var cost = meanCost(route, opt);
    if (cost > 0 && G.gold < cost) { toast('값이 모자란다 · ' + cost + '전이 든다'); return; }
    var j = {
      from: from.id, to: to.id, name: seenSet()[to.id] ? to.name : '안개 너머', path: route.path, pts: trailOf(route),
      km: route.km, left: route.km, est: days, day: 0, mean: opt.mean, off: !!offroad,
      night: false, cost: cost, spd: opt.spd, log: [], trail: [], seed: (hh(from.id + to.id) % 90000) + 13,
      food: foodDays(), water: 3, fatigue: G.fatigue || 0, done: 0, campHp: 0,
      events: {}
    };
    if (j.food < 2) j.food = 2;
    G.journey = j;
    if (j.food < 7 && G.gold >= 15) {
      G.gold -= 15; j.food += 6;
      addLog('떠나기 전에 보급을 샀다 · 6일분 식량, 15전', 'good', 0);
    }
    if (cost > 0) { G.gold -= cost; toast(MEANS[opt.mean].n + ' 삯 ' + cost + '전을 치렀다'); }
    UI.jRun = 0; UI.jTimer = null;
    go('journey');
  };

  /* ── 하루씩 걷기 ────────────────────────────── */
  function positionAt(km) {
    var pts = G.journey.pts, acc = 0;
    if (!pts || pts.length < 2) return null;
    if (km <= 0) return { x: pts[0][0], y: pts[0][1], seg: 0 };
    for (var i = 1; i < pts.length; i++) {
      var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      if (acc + d >= km) {
        var t = (km - acc) / (d || 1);
        return { x: pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, y: pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t, seg: i };
      }
      acc += d;
    }
    var lp = pts[pts.length - 1];
    return { x: lp[0], y: lp[1], seg: pts.length - 1 };
  }
  function dayWeather() {
    var w = G.weather || '맑음';
    return w;
  }
  function addLog(txt, kind, day) {
    var j = G.journey;
    j.log.push({ d: day, t: txt, k: kind || '' });
    if (j.log.length > 200) j.log.shift();
  }
  var EVENTS = [
    { id: 'merchant', k: '사람', t: '길에서 행상인을 만났다. 값싼 약초를 사 두었다.', fx: function (j) { if (G.gold >= 4) { G.gold -= 4; G.bag.herb = (G.bag.herb || 0) + 2; } } },
    { id: 'pilgrim', k: '사람', t: '순례자와 하룻밤 이야기를 나눴다. 마음이 조금 놓였다.', fx: function (j) { G.fatigue = cl(G.fatigue - 5, 0, 100); } },
    { id: 'soldier', k: '사람', t: '국경을 지키는 병사들이 통행증을 확인했다. 잠시 지체되었다.', fx: function (j) { j.delay = Math.max(j.delay || 0, .5); } },
    { id: 'beggar', k: '사람', t: '길가의 거지에게 빵 한 조각을 나눠 주었다.', fx: function (j) { eatFood(1); j.food = Math.max(0, j.food - 1); } },
    { id: 'bandit', k: '위험', t: '숲 그늘에서 도적 두 사람이 길을 막았다.', choice: 1 },
    { id: 'wolf', k: '짐승', t: '늑대 무리가 뒤를 따랐다. 횃불을 들어 겨우 쫓아냈다.', fx: function (j) { G.fatigue = cl(G.fatigue + 8, 0, 100); G.hp = Math.max(1, G.hp - 4); } },
    { id: 'storm', k: '날씨', t: '폭우가 쏟아져 길이 질퍽해졌다. 반나절을 잃었다.', fx: function (j) { j.delay = Math.max(j.delay || 0, .5); G.fatigue = cl(G.fatigue + 6, 0, 100); } },
    { id: 'snow', k: '날씨', t: '눈보라가 몰아쳤다. 발자국을 잃고 한참을 헤맸다.', fx: function (j) { j.delay = Math.max(j.delay || 0, 1); G.hp = Math.max(1, G.hp - 6); } },
    { id: 'bridge', k: '길', t: '다리가 끊겨 물길을 돌아서 건넜다.', fx: function (j) { j.delay = Math.max(j.delay || 0, 1); } },
    { id: 'toll', k: '사람', t: '세관에서 통행세를 받아 갔다.', fx: function (j) { var t = Math.min(G.gold, 8); G.gold -= t; } },
    { id: 'shrine', k: '쉼', t: '길가의 작은 사당에서 불을 피우고 잠깐 쉬었다.', fx: function (j) { G.hp = Math.min(levelBase(G.level || 1).hp, G.hp + 8); G.fatigue = cl(G.fatigue - 6, 0, 100); } },
    { id: 'fox', k: '짐승', t: '길을 건너는 여우를 보았다. 잠시 걸음을 멈췄다.', fx: function (j) { } },
    { id: 'refugee', k: '사람', t: '난민 가족과 마주쳤다. 물을 나눠 주고 헤어졌다.', fx: function (j) { j.water = Math.max(0, j.water - 1); } },
    { id: 'oldroad', k: '길', t: '옛길이 드러났다. 돌길이 발을 편하게 했다.', fx: function (j) { j.bonus = (j.bonus || 0) + .12; } }
  ];
  function pickEvent(day) {
    var j = G.journey;
    var R = rng(j.seed + day * 977);
    var here = positionAt(j.km - j.left);
    var terr = 'plains';
    if (here) {
      var best = 1e9;
      BIG.forEach(function (r) { var d = Math.hypot(r.x - here.x, r.y - here.y); if (d < best) { best = d; terr = r.terr; } });
    }
    var pool = EVENTS.slice();
    if (terr === 'snow') pool = pool.concat([EVENTS[7], EVENTS[7], EVENTS[10]]);
    if (terr === 'swamp') pool = pool.concat([EVENTS[6], EVENTS[8], EVENTS[12]]);
    if (terr === 'desert') pool = pool.concat([EVENTS[6], EVENTS[9]]);
    if (terr === 'mount') pool = pool.concat([EVENTS[8], EVENTS[6], EVENTS[10]]);
    if (G.level < 5) pool = pool.filter(function (e) { return e.id !== 'bandit' && e.id !== 'wolf'; });
    var r = pool[Math.floor(R() * pool.length)];
    return r || EVENTS[0];
  }

  ACT.bmStep = function (silent) {
    var j = G.journey; if (!j || j.done) return;
    if (!silent) { UI.jRun = 0; if (UI.jTimer) { clearTimeout(UI.jTimer); UI.jTimer = null; } }
    var day = j.day + 1;
    j.day = day;
    var beforeLeft = j.left;
    var weather = dayWeather();
    var daily = KMPD * j.spd * .95;
    if (j.night) daily *= 1.12;
    if (weather === '비') daily *= .9;
    else if (weather === '눈') daily *= .8;
    else if (weather === '안개') daily *= .95;
    else if (weather === '바람') daily *= 1.04;
    if (j.fatigue > 80) daily *= .9;
    if (j.fatigue > 94) daily *= .82;
    daily *= (1 - cl(j.delay || 0, 0, .9));
    daily *= (1 + cl(j.bonus || 0, 0, .3));
    j.delay = 0; j.bonus = 0;
    daily = Math.max(10, daily);
    var move = Math.min(j.left, daily);
    j.left = Math.max(0, j.left - move);

    /* 하루 시간 흐름 */
    var weatherBefore = G.weather;
    UI.journeyQuiet = 1;
    advance(24);
    UI.journeyQuiet = 0;
    /* 날씨가 바뀌면 그날 걸음에 반영 */
    if (G.weather !== weatherBefore && G.weather === '비') j.left += 6;

    /* 길 위의 일 */
    var ev = null;
    var R = rng(j.seed + day * 3571);
    if (R() < .58) ev = pickEvent(day);

    /* 식량·물 */
    var eat = 1;
    if (G.level >= 8) eat = 1;
    if (j.food > 0) { j.food -= eat; eatFood(1); }
    else {
      j.fatigue = cl(j.fatigue + 12, 0, 100);
      G.hp = Math.max(1, G.hp - 8);
      addLog('식량이 떨어졌다. 풀뿌리를 캐어 겨우 하루를 넘겼다.', 'warn', day);
    }
    var dry = (TERRAIN['desert'] && false);
    var tHere = 'plains';
    var pos = positionAt(j.km - j.left);
    if (pos) {
      var bd = 1e9;
      BIG.forEach(function (r) { var d = Math.hypot(r.x - pos.x, r.y - pos.y); if (d < bd) { bd = d; tHere = r.terr; } });
    }
    if (tHere === 'desert' || tHere === 'snow') { if (j.water > 0) j.water--; else { G.hp = Math.max(1, G.hp - 6); addLog('물이 떨어졌다. 입술이 갈라졌다.', 'warn', day); } }
    else if (day % 2 === 0) j.water = Math.min(5, j.water + 1);

    /* 기력과 야영 */
    var walkFat = j.mean === 'horse' ? 4 : (j.mean === 'cart' ? 3 : 8);
    if (j.night) walkFat += 3;
    j.fatigue = cl(j.fatigue + walkFat - (j.mean === 'walk' ? 6 : 4), 0, 100);
    G.fatigue = j.fatigue;
    if (j.food <= 0) G.hp = Math.max(1, G.hp - 5);

    /* 거리 기록 */
    var walked = beforeLeft - j.left;
    j.today = walked;
    var leftRi = j.left * RI;
    addLog('<b>' + Math.round(walked) + '킬로미터</b> 걸었다 · 남은 ' + fmt(j.left * RI) + '리', 'dist', day);

    /* 지나온 곳을 밝힌다 */
    var traveled = j.km - j.left;
    var acc = 0;
    for (var i = 0; i < j.pts.length - 1; i++) {
      var seg = Math.hypot(j.pts[i + 1][0] - j.pts[i][0], j.pts[i + 1][1] - j.pts[i][1]);
      acc += seg;
      if (acc <= traveled) {
        var near = nearestRegion(j.pts[i + 1][0], j.pts[i + 1][1]);
        if (near) { seeRegion(near.id); revealFog(near.id); }
      }
    }
    if (pos) {
      j.trail.push([pos.x, pos.y]);
      if (j.trail.length > 300) j.trail.shift();
      if (window.G) { if (!G.trailPts) G.trailPts = []; G.trailPts.push([pos.x, pos.y]); if (G.trailPts.length > 400) G.trailPts.shift(); }
    }

    /* 마을을 지나면 보급 */
    var townNear = null;
    var acc2 = 0;
    for (var wi = 1; wi < j.path.length; wi++) {
      var wq = BYID[j.path[wi]];
      if (!wq) continue;
      var wprev = BYID[j.path[wi - 1]];
      acc2 += Math.hypot(wq.x - wprev.x, wq.y - wprev.y);
      if (acc2 <= traveled && wq.town) townNear = wq;
    }
    if (pos && !townNear) {
      BIG.forEach(function (r) {
        if (!r.town) return;
        if (Math.hypot(r.x - pos.x, r.y - pos.y) < 45) townNear = r;
      });
    }
    if (townNear) {
      seeRegion(townNear.id); revealFog(townNear.id);
      if (j.food < 4 && G.gold >= 15) {
        G.gold -= 15; j.food += 5;
        addLog(townNear.name + '에서 보급을 샀다 · 5일분 식량, 15전', 'good', day);
      } else if (townNear.town) {
        addLog(townNear.name + '을 지나갔다.', 'place', day);
      }
    }

    /* 날씨 */
    if (weather === '비') addLog('비가 내렸다. 길이 미끄러워 발이 무거웠다.', 'weather', day);
    else if (weather === '눈') addLog('눈이 내렸다. 발자국이 금세 묻혔다.', 'weather', day);
    else if (weather === '안개') addLog('안개가 짙었다. 길잡이 돌을 하나씩 짚어 갔다.', 'weather', day);

    /* 사건 */
    if (ev) {
      j.events[day] = ev.id;
      if (ev.choice) {
        addLog(ev.t, 'danger', day);
        j.pending = ev.id;
        j.wasRunning = UI.jRun ? 1 : 0;
        UI.jRun = 0;
      } else {
        if (ev.fx) ev.fx(j);
        addLog(ev.t, ev.k === '위험' ? 'danger' : (ev.k === '쉼' ? 'good' : ''), day);
      }
    }

    /* 밤 야영 */
    if (j.food > 0 && j.water > 0 && j.fatigue < 88) {
      addLog('해가 졌다. ' + (tHere === 'snow' ? '눈을 치우고' : tHere === 'swamp' ? '마른 땅을 골라' : '길가에') + ' 불을 피워 야영했다.', 'camp', day);
    } else if (j.fatigue >= 88) {
      addLog('너무 지쳐 쓰러질 듯하다. 하루를 묵어야 한다.', 'warn', day);
    }

    /* 도착 */
    if (j.left <= 0.5) {
      j.left = 0;
      finishJourney();
      return;
    }
    refreshJourney();
    autoSave();
    if (UI.jRun && !j.pending) scheduleRun();
  };

  function nearestRegion(x, y) {
    var best = null, bd = 1e9;
    BIG.forEach(function (r) { var d = Math.hypot(r.x - x, r.y - y); if (d < bd) { bd = d; best = r; } });
    return best;
  }
  function revealFog(id) {
    var els = [document.getElementById('fog-' + id), document.getElementById('fog2-' + id)];
    els.forEach(function (e) { if (e && e.parentNode) e.parentNode.removeChild(e); });
  }

  function finishJourney() {
    var j = G.journey; if (!j) return;
    var to = BYID[j.to]; if (!to) { go('bigmap'); return; }
    G.place = to.id;
    seeRegion(to.id);
    arriveRegion(to, true);
    var last = { x: to.x, y: to.y };
    if (!G.trailPts) G.trailPts = [];
    G.trailPts.push([to.x, to.y]);
    markOldTrail(to.id);
    j.done = 1;
    UI.jRun = 0; if (UI.jTimer) { clearTimeout(UI.jTimer); UI.jTimer = null; }
    j.day = j.day || 1;
    G.hour = 18;
    addLog(to.name + '에 닿았다.', 'arrive', j.day);
    refreshJourney();
    autoSave();
    modal('<div class="disc bmr"><div class="sechead"><span>길의 끝</span></div>' +
      '<h3 style="font-size:23px;color:var(--gold3)">' + es(to.name) + '에 닿았다</h3>' +
      '<p class="lead">' + j.day + '일 · ' + fmt(j.km * RI) + '리 · ' + (TERRAIN[to.terr] || TERRAIN.plains).n + ' · ' + natName(to.nation) + '</p>' +
      '<div class="bmrstat"><div><b>' + j.day + '일</b><span>걸린 날</span></div><div><b>' + fmt(j.km * RI) + '리</b><span>걸은 거리</span></div><div><b>' + Object.keys(j.events).length + '번</b><span>길에서 만난 일</span></div></div>' +
      '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();go(\'region\')">이 지역 둘러보기</button>' +
      '<button class="btn" onclick="closeModal();go(\'bigmap\')">지도로</button></div></div>');
  }

  ACT.bmStop = function () {
    UI.jRun = 0;
    if (UI.jTimer) { clearTimeout(UI.jTimer); UI.jTimer = null; }
    var j = G.journey;
    if (j && !j.done) {
      modal('<div class="disc bmr"><div class="sechead"><span>길 위</span></div><h3>여기서 멈춘다</h3>' +
        '<p class="lead">' + (j.day || 0) + '일째 · 남은 ' + fmt(j.left * RI) + '리</p>' +
        '<div class="small">멈추면 지금 자리에 야영한다. 걸어온 발자국은 지도에 남는다.</div>' +
        '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();A(\'bmStep\')">계속 걷는다</button>' +
        '<button class="btn" onclick="closeModal();go(\'bigmap\')">지도로 돌아간다</button></div></div>');
    } else go('bigmap');
  };
  ACT.bmRun = function () {
    var j = G.journey; if (!j || j.done) return;
    UI.jRun = 1;
    if (!UI.jTimer) scheduleRun();
  };
  function scheduleRun() {
    if (UI.jTimer) clearTimeout(UI.jTimer);
    UI.jTimer = setTimeout(function () {
      UI.jTimer = null;
      if (!UI.jRun) return;
      ACT.bmStep(true);
    }, 480);
  }
  ACT.bmNight = function () {
    var j = G.journey; if (!j) return;
    j.night = !j.night; refreshJourney();
  };
  ACT.bmBuy = function () {
    var j = G.journey; if (!j) return;
    if (G.gold < 15) { toast('값이 모자란다'); return; }
    G.gold -= 15; j.food += 5;
    addLog('보급을 샀다 · 5일분 식량, 15전', 'good', j.day);
    refreshJourney();
  };
  ACT.bmRest = function () {
    var j = G.journey; if (!j || j.done) return;
    j.day += 1;
    advance(24);
    j.fatigue = cl(j.fatigue - 30, 0, 100); G.fatigue = j.fatigue;
    G.hp = Math.min(levelBase(G.level || 1).hp, G.hp + 22);
    j.food = Math.max(0, j.food - 1); eatFood(1);
    addLog('하루를 묵으며 쉬었다. 기력이 돌아왔다.', 'camp', j.day);
    refreshJourney();
  };
  ACT.bmEventPick = function (what) {
    var j = G.journey; if (!j || !j.pending) return;
    var id = j.pending; j.pending = null;
    if (id === 'bandit') {
      if (what === 'pay') {
        var t = Math.min(G.gold, 14); G.gold -= t;
        addLog('도적에게 ' + t + '전을 주고 길을 비켜 달라고 했다.', 'danger', j.day);
      } else if (what === 'fight') {
        var hurt = 8 + Math.floor(Math.random() * 10);
        G.hp = Math.max(1, G.hp - hurt); G.fatigue = cl(G.fatigue + 10, 0, 100);
        addLog('도적과 맞붙어 쫓아냈다. 몸에 상처가 남았다.', 'danger', j.day);
      } else {
        j.delay = 1; j.food = Math.max(0, j.food - 1);
        addLog('길을 버리고 숲으로 도망쳤다. 하루를 잃었다.', 'danger', j.day);
      }
    }
    closeModal();
    if (j.wasRunning) { j.wasRunning = 0; UI.jRun = 1; scheduleRun(); }
    refreshJourney();
  };

  /* ── 여정 화면 ─────────────────────────────── */
  VIEWS.journey = function (sc) {
    var j = G.journey;
    if (!j) { go('bigmap'); return; }
    journeyCamera();
    sc.innerHTML = '<div class="jv2">' +
      '<div class="jvleft">' +
      '<div class="bmplate"><span class="k">길 위 · ' + (MEANS[j.mean] ? MEANS[j.mean].n : '걷기') + '</span><b>' + es(j.name) + '으로</b><span class="d" id="jvSub">' + Math.max(1, j.day) + '일째</span></div>' +
      '<div class="bmwrap jvmap"><div id="jvMap"></div>' +
      '<div class="bmscale"><i id="bmScaleBar"></i><span id="bmScaleTxt"></span></div>' +
      '<div class="bmcompass">북</div></div></div>' +
      '<aside class="jvside">' +
      '<div class="jvhead"><span class="k">길 위</span><h3>' + es(j.name) + '으로</h3><div class="jvrem" id="jvRem"></div></div>' +
      '<div class="jvstats" id="jvStats"></div>' +
      '<div class="jvlog" id="jvLog"></div>' +
      '<div class="jvbtns"><div class="grid2"><button class="btn gold" id="jvStep" onclick="A(\'bmStep\')">하루 걷기</button>' +
      '<button class="btn" id="jvRun" onclick="A(\'bmRun\')">끝까지 간다</button></div>' +
      '<div class="grid3 mt6"><button class="btn ghost sm" onclick="A(\'bmNight\')">밤길</button>' +
      '<button class="btn ghost sm" onclick="A(\'bmRest\')">하루 묵기</button>' +
      '<button class="btn ghost sm" onclick="A(\'bmBuy\')">보급 5일</button></div>' +
      '<button class="btn ghost wide mt6" onclick="A(\'bmStop\')">길에서 멈춘다</button></div>' +
      '</aside></div>';
    mountMap('jv');
    bmBind();
    refreshJourney(true);
    requestAnimationFrame(function () { bmBind(); refreshJourney(true); });
  };

  function journeyCamera() {
    var j = G.journey; if (!j) return;
    var bb = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 };
    (j.pts || []).forEach(function (p) {
      bb.x0 = Math.min(bb.x0, p[0]); bb.x1 = Math.max(bb.x1, p[0]);
      bb.y0 = Math.min(bb.y0, p[1]); bb.y1 = Math.max(bb.y1, p[1]);
    });
    if (bb.x1 < bb.x0) { bb = { x0: 0, y0: 0, x1: BW, y1: BH }; }
    var w = Math.max(360, bb.x1 - bb.x0), h = Math.max(240, bb.y1 - bb.y0);
    var b = mapBox(), asp = b.h / Math.max(1, b.w);
    var vw = Math.max(w * 1.28, h * 1.28 / Math.max(.25, asp));
    UI.bmZoom = cl(BW * 1.06 / vw, .75, 3.2);
    centerOn((bb.x0 + bb.x1) / 2, (bb.y0 + bb.y1) / 2);
  }

  function supplyBar(label, val, max, cls) {
    var p = cl(val / max * 100, 0, 100);
    var unit = (label === '식량' || label === '물') ? '일분' : '';
    return '<div class="jvs"><span>' + label + '</span><i><b class="' + cls + '" style="width:' + p + '%"></b></i><em>' + Math.round(val) + unit + '</em></div>';
  }
  function refreshJourney(initial) {
    var j = G.journey; if (!j) return;
    var pos = positionAt(j.km - j.left) || { x: (BYID[j.from] || {}).x, y: (BYID[j.from] || {}).y };
    var z = UI.bmZoom || 2.1;
    /* 카메라: 지금 자리를 따라간다 */
    var svg = document.querySelector('#jvMap svg.bmmap');
    if (svg) {
      svg.setAttribute('viewBox', viewBox().map(r1).join(' '));
      var g = document.getElementById('bmOverlay');
      /* 여정에서는 오버레이 id가 bmOverlay */
      if (!g) g = svg.querySelector('#bmOverlay');
      if (g) {
        var U = worldPerPx(z);
        var d = routeLine({ path: j.path, pts: j.pts });
        var s = '<path d="' + d + '" fill="none" stroke="#e7d3a6" stroke-width="' + r1(1.9 * U) + '" stroke-dasharray="' + r1(3 * U) + ' ' + r1(7 * U) + '" opacity=".55" stroke-linecap="round"/>';
        /* 지나온 부분 */
        var walked = j.pts ? j.pts.filter(function (p, i) { return i > 0; }) : [];
        var traveled = j.km - j.left, acc = 0, dw = '';
        for (var i = 0; i < j.pts.length - 1; i++) {
          var seg = Math.hypot(j.pts[i + 1][0] - j.pts[i][0], j.pts[i + 1][1] - j.pts[i][1]);
          var use = Math.min(seg, Math.max(0, traveled - acc));
          if (use > 0) {
            var t = use / seg;
            dw += (dw ? ' L' : 'M') + r1(j.pts[i][0]) + ',' + r1(j.pts[i][1]) + ' L' + r1(j.pts[i][0] + (j.pts[i + 1][0] - j.pts[i][0]) * t) + ',' + r1(j.pts[i][1] + (j.pts[i + 1][1] - j.pts[i][1]) * t);
          }
          acc += seg;
          if (acc >= traveled) break;
        }
        if (dw) s += '<path d="' + dw + '" fill="none" stroke="#f0c987" stroke-width="' + r1(2.4 * U) + '" opacity=".85" stroke-linecap="round"/>';
        /* 목적지 표식 */
        var to = BYID[j.to];
        if (to) s += '<circle cx="' + r1(to.x) + '" cy="' + r1(to.y) + '" r="' + r1(8 * U) + '" fill="none" stroke="#e7d3a6" stroke-width="' + r1(1.4 * U) + '" opacity=".38"/>';
        /* 지금 자리 */
        s += partyMark(pos.x, pos.y, U);
        /* 날짜 쪽지 */
        s += '<g transform="translate(' + r1(pos.x + 24 * U) + ',' + r1(pos.y - 30 * U) + ')"><rect x="0" y="0" width="' + r1(62 * U) + '" height="' + r1(20 * U) + '" rx="' + r1(3 * U) + '" fill="rgba(12,9,6,.82)" stroke="#a98a55" stroke-width="' + r1(.8 * U) + '"/><text x="' + r1(31 * U) + '" y="' + r1(14 * U) + '" text-anchor="middle" font-size="' + r1(11 * U) + '" fill="#f3dfb4">' + (j.day > 0 ? j.day + '일째' : '출발') + '</text></g>';
        g.innerHTML = s;
      }
    }
    drawLabels();
    updateScale();
    /* 머리말 */
    var sub = document.getElementById('jvSub');
    if (sub) sub.textContent = Math.max(1, j.day) + '일째 · 남은 ' + fmt(j.left * RI) + '리';
    var rem = document.getElementById('jvRem');
    if (rem) rem.innerHTML = '<b>' + fmt(j.left * RI) + '리</b><span>남았다 · 약 ' + Math.max(1, Math.ceil(j.left / (KMPD * j.spd * .82))) + '일</span><em>오늘 ' + Math.round(j.today || 0) + '킬로미터</em>';
    /* 보급·기력 */
    var st = document.getElementById('jvStats');
    if (st) {
      var maxHp = levelBase(G.level || 1).hp;
      st.innerHTML = supplyBar('식량', j.food, 8, 'food') + supplyBar('물', j.water, 5, 'water') +
        supplyBar('기력', j.fatigue, 100, 'fat') + supplyBar('체력', G.hp, maxHp, 'hp') +
        '<div class="jvmeta"><span>' + Math.round(j.km - j.left) + ' / ' + Math.round(j.km) + '킬로미터</span><span>' + (j.off ? '길 밖' : '길') + ' · ' + (j.night ? '밤길' : '낮길') + '</span><span>금화 ' + G.gold + '</span></div>';
    }
    /* 기록 */
    var lg = document.getElementById('jvLog');
    if (lg) {
      var rows = j.log.slice(-9);
      lg.innerHTML = rows.map(function (e) {
        return '<div class="jvrow ' + (e.k || '') + '"><b>' + e.d + '일째</b><span>' + e.t + '</span></div>';
      }).join('');
      lg.scrollTop = lg.scrollHeight;
    }
    /* 사건 선택 */
    if (j.pending === 'bandit') {
      UI.jRun = 0;
      if (!document.querySelector('#modal.on')) {
        modal('<div class="disc bmr"><div class="sechead"><span>길 위 · 도적</span></div><h3>도적이 길을 막았다</h3>' +
          '<p class="lead">' + j.day + '일째, 어두운 숲길에서 두 사람이 창을 들고 나왔다.</p>' +
          '<div class="small">금화 ' + G.gold + '전 · 체력 ' + Math.round(G.hp) + '</div>' +
          '<div class="bmrgo mt8"><button class="btn gold wide" onclick="A(\'bmEventPick\',\'pay\')">돈을 준다 · 14전</button>' +
          '<div class="grid2 mt6"><button class="btn ember" onclick="A(\'bmEventPick\',\'fight\')">맞붙는다</button>' +
          '<button class="btn ghost" onclick="A(\'bmEventPick\',\'flee\')">도망친다</button></div></div></div>');
      }
    }
  }

  var __toast = (typeof toast === 'function') ? toast : null;
  if (__toast) toast = function (m) {
    if (UI.journeyQuiet) return;
    return __toast(m);
  };

  /* 지도 화면은 화면을 넓게 쓴다 */
  var __bmRender = render;
  render = function () {
    var on = UI.view === 'bigmap' || UI.view === 'journey' || UI.view === 'map';
    document.documentElement.classList.toggle('mapmode', on);
    __bmRender();
  };

  /* 아래 '지도' 단추와 '지도 크게' 단추는 새 대륙 지도를 골라 연다.
     옛 그림 지도는 대륙 지도 안의 '옛 그림 지도' 단추로 언제든 볼 수 있다. */
  var __bmNav = ACT.nav;
  ACT.nav = function (v) {
    if (v === 'map') { go('bigmap'); return; }
    return __bmNav(v);
  };
  var __bmMapBtn = ACT.tmMapBtn;
  ACT.tmMapBtn = function () {
    if (UI.view === 'dun2' || UI.view === 'hunt' || (UI.view === 'region' && window.tmIsTown && tmIsTown(G.place))) return __bmMapBtn();
    go('bigmap');
  };

  /* ── 통계(검증용) ──────────────────────────── */
  window.BIGMAP = {
    list: BIG, byId: BYID, edges: EDGES, days: daysBetween, draw: drawBase, terrain: TERRAIN,
    route: routeBetween, ri: ri,
    inLand: inLand, terrainAt: terrainAt, natName: natName, seenSet: seenSet, seeRegion: seeRegion, arriveRegion: arriveRegion,
    visitedSet: visitedSet, markVisited: markVisited, visitedCount: visitedCount,
    stats: function () {
      var nearDays = [], nearRaw = [];
      BIG.forEach(function (a) {
        var best = null, bd = 1e12;
        BIG.forEach(function (b) { if (b === a) return; var d = dist(a, b); if (d < bd) { bd = d; best = b; } });
        if (best) { nearDays.push(daysBetween(a, best)); nearRaw.push(Math.round(bd)); }
      });
      nearDays.sort(function (p, q) { return p - q; });
      nearRaw.sort(function (p, q) { return p - q; });
      var maxPair = 0, mp = null;
      var sample = BIG.filter(function (r, i) { return i % 5 === 0; });
      sample.forEach(function (a) { sample.forEach(function (b) { var d = daysBetween(a, b); if (d > maxPair) { maxPair = d; mp = [a.name, b.name]; } }); });
      var byNation = {};
      BIG.forEach(function (r) { (byNation[r.nation] = byNation[r.nation] || []).push(r); });
      var nat = [];
      Object.keys(byNation).forEach(function (k) {
        var arr = byNation[k], mx = 0, pair = null;
        for (var i = 0; i < arr.length && i < 12; i++) for (var j = i + 1; j < arr.length && j < 12; j++) { var d = daysBetween(arr[i], arr[j]); if (d > mx) { mx = d; pair = [arr[i].name, arr[j].name]; } }
        nat.push({ nation: natName(k), n: arr.length, days: mx, pair: pair });
      });
      nat.sort(function (p, q) { return q.n - p.n; });
      return { regions: BIG.length, towns: BIG.filter(function (r) { return r.town; }).length, nearestMedian: nearDays[Math.floor(nearDays.length / 2)], nearestMin: nearDays[0], nearestMax: nearDays[nearDays.length - 1], nearestKm: nearRaw[Math.floor(nearRaw.length / 2)], continent: maxPair, continentPair: mp, nations: nat };
    },
    noise: function (x, y) {
      return { e: (fbm(x / 470 + 13, y / 470 + 4) - .455) * 3.1 + .48, m: (fbm(x / 300 + 51, y / 300 + 92) - .455) * 3.1 + .48, c: (fbm(x / 190 + 201, y / 190 + 307) - .455) * 3.1 + .48 };
    },
    scan: function () {
      var out = [];
      BIG.forEach(function (r) { out.push([r.id, r.name, r.terr, r.kind, r.nation, Math.round(r.x), Math.round(r.y), r.lv, r.town ? 1 : 0]); });
      return out;
    }
  };

  /* 여정 화면(journeyfield.js)이 지도와 곁지도를 그대로 쓰도록 넘긴다. */
  window.BIGMAP.BW = BW; window.BIGMAP.BH = BH;
  window.BIGMAP.mountMap = mountMap;
  window.BIGMAP.refreshJourney = refreshJourney;
  window.BIGMAP.bmBind = bmBind;
  window.BIGMAP.mapBox = mapBox;
  window.BIGMAP.viewBox = viewBox;
  window.BIGMAP.project = project;
  window.BIGMAP.centerOn = centerOn;
  window.BIGMAP.journeyCamera = journeyCamera;
  window.BIGMAP.positionAt = positionAt;
})();
