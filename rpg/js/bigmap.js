/* ── 대륙 지도: 넓은 세계 · 나라 · 지역 · 안개 ─────────────────
   한 판에 다 들어오던 지도를 크게 넓혀, 대륙(축소) → 나라(중간)
   → 지역(확대) 세 단계로 보여 준다. 100곳이 넘는 지역이 저마다
   지형·지배 세력·위험도·산물을 가지고, 가 보지 않은 곳은 안개로
   덮인다. 손가락으로 밀고 집어 늘일 수 있다. */
(function () {
  'use strict';
  var BW = 1400, BH = 1600;
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function r1(n) { return Math.round(n * 10) / 10; }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function hh(s) { var x = 2166136261; s = String(s || ''); for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = (x * 16777619) >>> 0; } return x >>> 0; }
  function rng(seed) { var x = (seed || 1) % 2147483647; if (x <= 0) x += 2147483646; return function () { x = x * 16807 % 2147483647; return (x - 1) / 2147483646; }; }

  /* ── 지역 만들기 ────────────────────────────── */
  var TERRAIN = {
    forest: { n: '숲', c: '#3f5a34', c2: '#2c4326', travel: 1.35 },
    plains: { n: '들판', c: '#75714a', c2: '#5e5b3c', travel: 1 },
    snow: { n: '설원', c: '#c9d3d8', c2: '#a8b6bd', travel: 1.6 },
    desert: { n: '사막', c: '#b9a06a', c2: '#9c8552', travel: 1.5 },
    swamp: { n: '늪', c: '#46523c', c2: '#35402e', travel: 1.9 },
    mount: { n: '산악', c: '#6e6a62', c2: '#565248', travel: 1.8 },
    coast: { n: '해안', c: '#5d8a7e', c2: '#45706a', travel: 1.1 },
    ash: { n: '잿불 벌판', c: '#5a4a40', c2: '#453830', travel: 1.25 },
    ruin: { n: '폐허', c: '#5c584c', c2: '#47443a', travel: 1.15 },
    lake: { n: '호수', c: '#37606f', c2: '#284a56', travel: 1.4 },
    under: { n: '지하', c: '#3a3340', c2: '#2a2530', travel: 1.7 }
  };
  var SYL1 = ['검은', '붉은', '푸른', '잿빛', '눈', '안개', '달빛', '노을', '무쇠', '은빛', '구름', '바람', '이끼', '돌', '재', '물', '소금', '별', '서리', '불'];
  var SYL2 = ['골', '평', '봉', '숲', '벌', '언덕', '들', '물가', '고개', '협곡', '섬', '초원', '못', '바위', '길목', '해안', '늪', '벌판'];
  var SUF = ['마을', '성', '촌', '항', '진', '터', '거점', '나루', '초소', '수도원'];
  var PRODUCTS = [['곡식', 'grain'], ['약초', 'herb'], ['철광석', 'ore'], ['은', 'silver'], ['소금', 'salt'], ['가죽', 'leather'], ['목재', 'wood'], ['수정', 'crystal'], ['말', 'horse'], ['술', 'drink'], ['천', 'silk'], ['석탄', 'coal'], ['보석', 'gem'], ['물고기', 'fish'], ['푸른불꽃', 'firebloom']];

  var BIG = [], BYID = {}, EDGES = [];
  function addRegion(o) { BIG.push(o); BYID[o.id] = o; }
  /* 기존 16곳: 있던 자리를 넓은 대륙 안으로 옮긴다 */
  var OLD = (window.WM && WM.POS) ? Object.keys(WM.POS) : [];
  var OLD_TERR = { village: 'plains', forest: 'forest', tomb: 'ruin', port: 'coast', canyon: 'mount', peaks: 'snow', lake: 'lake', swamp: 'swamp', coast: 'coast', ruins: 'ruin', fortress: 'mount', capital: 'plains', plains: 'plains', temple: 'ash', tower: 'ruin', domain: 'plains' };
  var OLD_LV = { village: 1, forest: 3, tomb: 18, port: 6, canyon: 9, peaks: 16, lake: 19, swamp: 12, coast: 13, ruins: 17, fortress: 21, capital: 10, plains: 24, temple: 27, tower: 22, domain: 1 };
  OLD.forEach(function (id) {
    var p = WM.POS[id];
    addRegion({
      id: id, name: (REG[id] && REG[id].name) || id, old: 1,
      x: 60 + p[0] / 100 * (BW - 120), y: 60 + p[1] / 100 * (BH - 120),
      terr: OLD_TERR[id] || 'plains', lv: OLD_LV[id] || 5, town: 1,
      nation: (window.KINGDOM_BY_REGION && KINGDOM_BY_REGION[id]) || 'asis',
      prod: [PRODUCTS[hh(id) % PRODUCTS.length][0]]
    });
  });
  /* 새 지역 92곳 */
  (function () {
    var R = rng(20261211);
    var placed = BIG.slice();
    var need = 108 - BIG.length;
    var tries = 0;
    while (need > 0 && tries < 6000) {
      tries++;
      var a = R() * Math.PI * 2, rad = Math.sqrt(R());
      var x = 700 + Math.cos(a) * rad * 600, y = 780 + Math.sin(a) * rad * 690;
      if (x < 90 || x > BW - 90 || y < 90 || y > BH - 90) continue;
      var ok = true;
      for (var i = 0; i < placed.length; i++) if (Math.hypot(placed[i].x - x, placed[i].y - y) < 78) { ok = false; break; }
      if (!ok) continue;
      // 지형: 위는 설원, 남쪽은 사막·잿불, 가운데 숲·들판
      var t;
      var ny = y / BH;
      var rr = R();
      if (ny < .2) t = rr < .6 ? 'snow' : 'mount';
      else if (ny > .82) t = rr < .45 ? 'desert' : rr < .7 ? 'ash' : 'coast';
      else if (ny > .66) t = rr < .35 ? 'plains' : rr < .55 ? 'ash' : rr < .7 ? 'swamp' : 'forest';
      else t = rr < .34 ? 'forest' : rr < .58 ? 'plains' : rr < .7 ? 'mount' : rr < .8 ? 'swamp' : rr < .88 ? 'lake' : rr < .94 ? 'ruin' : 'under';
      var name = SYL1[Math.floor(R() * SYL1.length)] + SYL2[Math.floor(R() * SYL2.length)] + (R() < .45 ? SUF[Math.floor(R() * SUF.length)] : '');
      var prod = PRODUCTS[Math.floor(R() * PRODUCTS.length)][0];
      var id = 'bg' + (BIG.length + 1);
      // 가장 가까운 기존 나라에 붙인다
      var nat = 'asis', nd = 1e9;
      BIG.forEach(function (q) {
        if (!q.nation) return;
        var d = Math.hypot(q.x - x, q.y - y);
        if (d < nd) { nd = d; nat = q.nation; }
      });
      addRegion({
        id: id, name: name, x: x, y: y, terr: t, lv: cl(Math.round(3 + (1 - ny) * 18 + R() * 6), 1, 40),
        nation: nat, prod: [prod], road: []
      });
      placed.push(BYID[id]);
      need--;
    }
  })();
  /* 길: 가까운 세 곳과 잇는다 */
  BIG.forEach(function (a) {
    if (a.old) return;
    var near = BIG.filter(function (b) { return b !== a; }).sort(function (p, q) {
      return Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y);
    }).slice(0, 3);
    near.forEach(function (b) {
      if (Math.hypot(b.x - a.x, b.y - a.y) > 190) return;
      if (EDGES.some(function (e) { return (e[0] === a.id && e[1] === b.id) || (e[0] === b.id && e[1] === a.id); })) return;
      EDGES.push([a.id, b.id]);
    });
  });
  /* 기존 마을끼리도 길 */
  if (window.WM && WM.ROADS) WM.ROADS.forEach(function (rd) {
    if (BYID[rd[0]] && BYID[rd[1]]) EDGES.push([rd[0], rd[1]]);
  });

  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function daysBetween(a, b) {
    if (!a || !b) return 1;
    var t = (TERRAIN[a.terr] || TERRAIN.plains).travel;
    return Math.max(1, Math.round(dist(a, b) / 60 * t));
  }
  function natOf(id) { return window.NAT ? NAT.style(id) : { name: id, c1: '#4a4a5a', c2: '#c9a227', emblem: 'shield' }; }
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
  function seenSet() {
    if (!G.ww) G.ww = { seen: {} };
    if (!G.ww.seen) G.ww.seen = {};
    return G.ww.seen;
  }

  /* ── 그리기 ─────────────────────────────────── */
  function icon(type, x, y, s) {
    s = s || 1;
    var o = '';
    if (type === 'port') {
      o += '<rect x="' + r1(x - 4 * s) + '" y="' + r1(y - 2 * s) + '" width="' + r1(8 * s) + '" height="' + r1(3 * s) + '" fill="#7a5a38"/>';
      o += '<path d="M' + r1(x) + ',' + r1(y - 2 * s) + ' l0,' + r1(-7 * s) + ' l' + r1(6 * s) + ',' + r1(2 * s) + ' l' + r1(-6 * s) + ',' + r1(2 * s) + ' z" fill="#d8cbaa"/>';
    } else if (type === 'dungeon') {
      o += '<path d="M' + r1(x - 5 * s) + ',' + r1(y + 3 * s) + ' v' + r1(-4 * s) + ' a' + r1(5 * s) + ',' + r1(5 * s) + ' 0 0 1 ' + r1(10 * s) + ',0 v' + r1(4 * s) + ' z" fill="#1a1410"/>';
    } else if (type === 'mine') {
      o += '<path d="M' + r1(x - 5 * s) + ',' + r1(y + 3 * s) + ' l' + r1(5 * s) + ',' + r1(-6 * s) + ' l' + r1(5 * s) + ',' + r1(6 * s) + ' z" fill="#5a5248"/>';
      o += '<rect x="' + r1(x - 2 * s) + '" y="' + r1(y) + '" width="' + r1(4 * s) + '" height="' + r1(3 * s) + '" fill="#141010"/>';
    } else if (type === 'temple') {
      o += '<rect x="' + r1(x - 4 * s) + '" y="' + r1(y - 3 * s) + '" width="' + r1(8 * s) + '" height="' + r1(6 * s) + '" fill="#c9c4b4"/>';
      o += '<path d="M' + r1(x - 6 * s) + ',' + r1(x ? y - 3 * s : y - 3 * s) + ' l' + r1(6 * s) + ',' + r1(-4 * s) + ' l' + r1(6 * s) + ',' + r1(4 * s) + ' z" fill="#8a5a34"/>';
    } else if (type === 'ruin') {
      o += '<rect x="' + r1(x - 4 * s) + '" y="' + r1(y - 2 * s) + '" width="' + r1(2 * s) + '" height="' + r1(5 * s) + '" fill="#c9c4b4"/>';
      o += '<rect x="' + r1(x + 2 * s) + '" y="' + r1(y - 4 * s) + '" width="' + r1(2 * s) + '" height="' + r1(7 * s) + '" fill="#a8a294"/>';
    } else {
      // 마을·성
      o += '<rect x="' + r1(x - 5 * s) + '" y="' + r1(y - 2 * s) + '" width="' + r1(10 * s) + '" height="' + r1(5 * s) + '" fill="#d8cbaa"/>';
      o += '<path d="M' + r1(x - 7 * s) + ',' + r1(y - 2 * s) + ' l' + r1(7 * s) + ',' + r1(-5 * s) + ' l' + r1(7 * s) + ',' + r1(5 * s) + ' z" fill="#8a4a34"/>';
    }
    return o;
  }
  function kindOf(r) {
    if (r.id === 'port' || r.id === 'coast' || /항/.test(r.name)) return 'port';
    if (/폐허|옛|무덤/.test(r.name) || r.terr === 'ruin') return 'ruin';
    if (/광산|협곡/.test(r.name)) return 'mine';
    if (r.terr === 'ash' || /신전/.test(r.name)) return 'temple';
    if (r.terr === 'under') return 'dungeon';
    return 'town';
  }

  function viewBox() {
    var z = UI.bmZoom || 1, vw = 1500 / z, vh = 1700 / z;
    var cx = cl(BW / 2 + (UI.bmPanX || 0), vw / 2, BW - vw / 2);
    var cy = cl(BH / 2 + (UI.bmPanY || 0), vh / 2, BH - vh / 2);
    return [cx - vw / 2, cy - vh / 2, vw, vh].map(r1).join(' ');
  }
  function centerOn(x, y) {
    var z = UI.bmZoom || 1, vw = 1500 / z, vh = 1700 / z;
    UI.bmPanX = cl(x - BW / 2, -BW / 2 + vw / 2, BW / 2 - vw / 2);
    UI.bmPanY = cl(y - BH / 2, -BH / 2 + vh / 2, BH / 2 - vh / 2);
  }

  function draw() {
    var z = UI.bmZoom || 1;
    var SW = window.innerWidth >= 1000 ? 720 : 380;
    var uz = Math.min(9, (1500 / (SW * Math.max(.8, z))) * .95);   // 화면에서 같은 크기로 보이게
    var seen = seenSet();
    var me = BYID[G.place] || BYID.village;
    var s = '<svg class="tmmap bmmap" viewBox="' + viewBox() + '" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" role="img">';
    s += '<defs><radialGradient id="bmsea" cx="50%" cy="42%" r="75%"><stop offset="0" stop-color="#27525f"/><stop offset="1" stop-color="#123039"/></radialGradient>' +
      '<filter id="bmsoft"><feGaussianBlur stdDeviation="6"/></filter>' +
      '<pattern id="bmwaves" width="60" height="40" patternUnits="userSpaceOnUse"><path d="M0,20 q15,-6 30,0 q15,6 30,0" fill="none" stroke="#7fa8b8" stroke-width="1" opacity=".14"/></pattern></defs>';
    s += '<rect x="0" y="0" width="' + BW + '" height="' + BH + '" fill="url(#bmsea)"/>';
    s += '<rect x="0" y="0" width="' + BW + '" height="' + BH + '" fill="url(#bmwaves)"/>';

    // 육지: 지역 점들을 감싸는 큰 덩어리
    var land = [];
    for (var a = 0; a < 64; a++) {
      var ang = a / 64 * Math.PI * 2;
      var rad = 1 + Math.sin(ang * 3 + 1.2) * .06 + Math.sin(ang * 7) * .03;
      land.push([700 + Math.cos(ang) * 700 * rad, 800 + Math.sin(ang) * 780 * rad]);
    }
    s += '<polygon points="' + land.map(function (p) { return r1(p[0]) + ',' + r1(p[1]); }).join(' ') + '" fill="#2c3a28" stroke="#8a8a6a" stroke-width="6" opacity=".95"/>';
    s += '<polygon points="' + land.map(function (p) { return r1(p[0]) + ',' + r1(p[1]); }).join(' ') + '" fill="none" stroke="#c9c49a" stroke-width="2" opacity=".5"/>';

    // 지형 얼룩
    BIG.forEach(function (r) {
      var t = TERRAIN[r.terr] || TERRAIN.plains;
      var known = !!seen[r.id];
      var br = (known ? 100 : 86) * cl(1.8 / z, .42, 1);
      s += '<circle cx="' + r1(r.x) + '" cy="' + r1(r.y) + '" r="' + r1(br) + '" fill="' + t.c + '" opacity="' + (known ? .58 : .46) + '" filter="url(#bmsoft)"/>';
    });

    // 나라 경계와 국기
    var bmBannerUsed = [];
    var occ = [];
    var byNat = {};
    BIG.forEach(function (r) { (byNat[r.nation] = byNat[r.nation] || []).push(r); });
    Object.keys(byNat).forEach(function (kid) {
      var pts = byNat[kid].map(function (r) { return { x: r.x, y: r.y }; });
      var st = natOf(kid);
      if (pts.length >= 3) {
        var hl = hull(pts);
        s += '<polygon points="' + hl.map(function (p) { return r1(p.x) + ',' + r1(p.y); }).join(' ') + '" fill="' + st.c1 + '" fill-opacity=".13" stroke="' + st.c2 + '" stroke-width="' + r1(1.6 * uz) + '" stroke-dasharray="' + r1(6 * uz) + ' ' + r1(5 * uz) + '" stroke-opacity=".65"/>';
      }
      var cxx = 0, cyy = 0;
      pts.forEach(function (p) { cxx += p.x; cyy += p.y; });
      cxx /= pts.length; cyy = cyy / pts.length - 26;
      var show = (z < 1.8 ? pts.length >= 4 : pts.length >= 1);
      if (show && !(bmBannerUsed.some(function (q) { return Math.hypot(q.x - cxx, q.y - cyy) < 150; }))) {
        bmBannerUsed.push({ x: cxx, y: cyy });
        occ.push({ x: cxx - 42 * uz, y: cyy - 26 * uz, w: 84 * uz, h: 52 * uz });
        var u2 = uz * .95;
        s += '<g transform="translate(' + r1(cxx) + ',' + r1(cyy) + ') scale(' + r1(u2 * 10) / 10 + ')" opacity=".92">' +
          '<rect x="-40" y="-12" width="80" height="24" rx="4" fill="rgba(10,8,6,.6)"/>' +
          (window.NAT ? NAT.markG(st.emblem, st.c2, 4.6) : '') +
          '<text x="7" y="4" font-size="9.5" font-weight="700" fill="' + st.c2 + '">' + es(st.name || kid) + '</text>' +
          '</g>';
      }
    });

    // 길
    EDGES.forEach(function (e) {
      var A = BYID[e[0]], B = BYID[e[1]]; if (!A || !B) return;
      var mx = (A.x + B.x) / 2 + (A.y - B.y) * .1, my = (A.y + B.y) / 2 + (B.x - A.x) * .1;
      s += '<path d="M' + r1(A.x) + ',' + r1(A.y) + ' Q' + r1(mx) + ',' + r1(my) + ' ' + r1(B.x) + ',' + r1(B.y) + '" fill="none" stroke="#c9a05a" stroke-width="' + r1((z > 1.4 ? 2.6 : 1.6) * uz) + '" stroke-dasharray="' + (z > 1.4 ? r1(7 * uz) + ' ' + r1(6 * uz) : r1(4 * uz) + ' ' + r1(5 * uz)) + '" opacity=".4"/>';
    });

    // 지역 표시
    BIG.forEach(function (r) {
      var known = !!seen[r.id], t = TERRAIN[r.terr] || TERRAIN.plains;
      var near = Math.hypot(r.x - me.x, r.y - me.y) < 120;
      var showName = known && (z >= 1.55 || near || (r.old && z >= .8) || (r.old && r.id === G.place));
      var k = kindOf(r);
      if (!known) {
        s += '<circle cx="' + r1(r.x) + '" cy="' + r1(r.y) + '" r="' + r1((z > 2 ? 9 : 6) * uz * .7) + '" fill="#c9c4b4" opacity=".22"/>';
        s += '<circle cx="' + r1(r.x) + '" cy="' + r1(r.y) + '" r="' + r1(1.6 * uz * .7) + '" fill="#e8e0c8" opacity=".45"/>';
      } else {
        s += '<circle cx="' + r1(r.x) + '" cy="' + r1(r.y) + '" r="' + r1((r.town ? 11 : 7) * uz * .8) + '" fill="rgba(10,8,6,.4)"/>';
        s += icon(k, r.x, r.y, (r.town ? 1.15 : .9) * uz * .9);
      }
      if (r.id === G.place) {
        s += '<circle cx="' + r1(r.x) + '" cy="' + r1(r.y) + '" r="' + r1(18 + Math.sin(Date.now() / 400) * 3) + '" fill="none" stroke="#ffd08a" stroke-width="1.6" opacity=".8"/>';
        s += '<path d="M' + r1(r.x) + ',' + r1(r.y - 16) + ' l5,9 l-10,0 z" fill="#ffe0a8"/>';
      }
      // 확대하면 마을·나무·바위가 보인다
      if (known && z > 2.3) {
        var dr = rng(hh(r.id));
        var dn = r.town ? 6 : 4;
        for (var di = 0; di < dn; di++) {
          var ang2 = dr() * 6.28, rad2 = 10 + dr() * 26;
          var dx2 = r.x + Math.cos(ang2) * rad2, dy2 = r.y + Math.sin(ang2) * rad2 * .8 + 6;
          if (r.town && di < 3) {
            s += '<rect x="' + r1(dx2 - 5) + '" y="' + r1(dy2 - 4) + '" width="' + r1(10) + '" height="' + r1(7) + '" fill="#d8cbaa"/>' +
              '<path d="M' + r1(dx2 - 7) + ',' + r1(dy2 - 4) + ' l7,-5 l7,5 z" fill="#8a4a34"/>';
          } else if (r.terr === 'forest') {
            s += '<path d="M' + r1(dx2) + ',' + r1(dy2 - 10) + ' l4,8 l-8,0 z" fill="#2f4a2c"/><rect x="' + r1(dx2 - .8) + '" y="' + r1(dy2 - 2) + '" width="1.6" height="4" fill="#4a3524"/>';
          } else if (r.terr === 'mount' || r.terr === 'snow') {
            s += '<path d="M' + r1(dx2 - 7) + ',' + r1(dy2) + ' l7,-11 l7,11 z" fill="' + (r.terr === 'snow' ? '#c9d3d8' : '#6e6a62') + '"/>';
          } else {
            s += '<circle cx="' + r1(dx2) + '" cy="' + r1(dy2) + '" r="2.4" fill="#6a6450" opacity=".7"/>';
          }
        }
      }
      if (showName) {
        var fs = (z > 2.4 ? 12 : z > 1.6 ? 11.5 : 11) * uz;
        var tw = r.name.length * fs * .98 + 8 * uz;
        var cands = [[0, 8], [0, -fs - 16], [tw * .55, 8], [-tw * .55, 8], [0, 26], [0, -fs - 30]];
        var boxR = null;
        for (var ci2 = 0; ci2 < cands.length; ci2++) {
          var bx4 = r.x - tw / 2 + cands[ci2][0], by4 = r.y + cands[ci2][1] * uz;
          var cand = { x: cl(bx4, 12, BW - tw - 12), y: cl(by4, 12, BH - fs - 12), w: tw, h: fs + 6 * uz };
          var bad2 = occ.some(function (q) { return !(cand.x + cand.w < q.x || q.x + q.w < cand.x || cand.y + cand.h < q.y || q.y + q.h < cand.y); });
          if (!bad2) { boxR = cand; break; }
        }
        if (!boxR) {
          if (r.id === G.place) boxR = { x: r.x - tw / 2, y: r.y + 8 * uz, w: tw, h: fs + 6 * uz };
          else showName = 0;
        }
        if (boxR) {
          occ.push(boxR);
          s += '<rect x="' + r1(boxR.x) + '" y="' + r1(boxR.y) + '" width="' + r1(boxR.w) + '" height="' + r1(boxR.h) + '" rx="3" fill="rgba(10,8,6,.72)"/>';
          s += '<text x="' + r1(boxR.x + boxR.w / 2) + '" y="' + r1(boxR.y + fs) + '" text-anchor="middle" font-size="' + r1(fs) + '" font-weight="700" fill="#f4e6c4">' + es(r.name) + '</text>';
        }
      } else if (known && z < 1.0) {
        s += '<circle cx="' + r1(r.x) + '" cy="' + r1(r.y) + '" r="2.4" fill="#f4e6c4" opacity=".55"/>';
      }
      // 짚는 자리
      s += '<circle class="bmhit" cx="' + r1(r.x) + '" cy="' + r1(r.y) + '" r="' + r1((z > 1.4 ? 22 : 16) * uz * .8) + '" fill="rgba(0,0,0,0)" onclick="A(\'bmTap\',\'' + r.id + '\')"/>';
    });

    // 지나온 길 발자취
    if (G.mapTrail && G.mapTrail.length > 1) {
      var d = '';
      G.mapTrail.forEach(function (id, i) {
        var q = BYID[id]; if (!q) return;
        d += (i ? ' L' : 'M') + r1(q.x) + ',' + r1(q.y);
      });
      if (d) s += '<path d="' + d + '" fill="none" stroke="#ffd08a" stroke-width="2" stroke-dasharray="3 6" opacity=".5"/>';
    }

    // 축척·방향
    var zz = UI.bmZoom || .62;
    var barKm = zz < .9 ? 500 : zz < 1.8 ? 200 : 50;
    var barPx = barKm / 2.2 / Math.max(.5, Math.min(2, zz));
    s += '<g transform="translate(24,' + (BH - 40) + ')">' +
      '<rect x="-8" y="-22" width="' + r1(barPx + 40) + '" height="34" rx="4" fill="rgba(8,6,4,.6)"/>' +
      '<line x1="0" y1="0" x2="' + r1(barPx) + '" y2="0" stroke="#e8d9b0" stroke-width="2"/>' +
      '<line x1="0" y1="-4" x2="0" y2="4" stroke="#e8d9b0" stroke-width="2"/>' +
      '<line x1="' + r1(barPx) + '" y1="-4" x2="' + r1(barPx) + '" y2="4" stroke="#e8d9b0" stroke-width="2"/>' +
      '<text x="' + r1(barPx / 2) + '" y="-6" text-anchor="middle" font-size="9" fill="#e8d9b0">' + barKm + '리</text></g>';
    s += '<g transform="translate(' + (BW - 40) + ',50)"><circle r="16" fill="rgba(8,6,4,.55)"/><path d="M0,-11 L5,6 L0,3 L-5,6 Z" fill="#e8d9b0"/><text y="-20" text-anchor="middle" font-size="9" fill="#e8d9b0">북</text></g>';

    s += '</svg>';
    return s;
  }

  /* ── 화면 ─────────────────────────────────── */
  VIEWS.bigmap = function (sc) {
    var z = UI.bmZoom || 1;
    var seen = Object.keys(seenSet()).length;
    var me = BYID[G.place] || BYID.village;
    var level = z < 1.5 ? '대륙' : z < 2.6 ? '나라' : '지역';
    sc.innerHTML = '<div class="pad" style="padding-bottom:2px">' +
      '<div class="actline">해무 대륙 · ' + level + ' 지도</div>' +
      '<h2 style="font-size:21px;color:var(--gold3);margin-top:2px">세계 지도</h2>' +
      '<div class="small">지역 ' + BIG.length + '곳 · 가 본 곳 ' + seen + ' · 지금 ' + (me ? me.name : '') + '</div>' +
      '<div class="tmseg"><button class="pill ' + (z < 1.5 ? 'gold' : '') + '" onclick="A(\'bmZoomTo\',1)">대륙</button>' +
      '<button class="pill ' + (z >= 1.5 && z < 2.6 ? 'gold' : '') + '" onclick="A(\'bmZoomTo\',2)">나라</button>' +
      '<button class="pill ' + (z >= 2.6 ? 'gold' : '') + '" onclick="A(\'bmZoomTo\',4)">지역</button>' +
      '<button class="pill" onclick="A(\'bmCenter\')">내 자리</button></div></div>' +
      '<div class="tmwrap bmwrap"><div id="bmMap">' + draw() + '</div></div>' +
      '<div class="tmctrl"><button onclick="A(\'bmZoom\',1)">확대</button><button onclick="A(\'bmZoom\',-1)">축소</button>' +
      '<span class="small">' + (Math.round(z * 100) / 100) + '배 · 끌어서 밀고 두 손가락으로 늘인다</span></div>' +
      '<div class="small" style="padding:6px 14px 0">희미한 곳은 아직 가 보지 못한 땅이다. 마을을 짚으면 길과 날짜가 나온다.</div>' +
      '<div class="pad"><div class="grid2"><button class="btn" onclick="go(\'map\')">이 지역 걷기</button>' +
      '<button class="btn ghost" onclick="go(\'world\')">세계 사정</button></div>' +
      '<div class="small mt6">축척 ' + (z < 1.5 ? '대륙 전체' : z < 2.6 ? '나라와 길' : '마을과 던전') + ' · 눈금은 리(약 400미터)</div></div>';
    bmBind();
  };

  function bmBind() {
    var svg = document.querySelector('#bmMap svg.bmmap'); if (!svg) return;
    var dragging = false, sx = 0, sy = 0, px0 = 0, py0 = 0, moved = 0;
    svg.addEventListener('pointerdown', function (e) {
      dragging = true; sx = e.clientX; sy = e.clientY; px0 = UI.bmPanX || 0; py0 = UI.bmPanY || 0; moved = 0;
    });
    window.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 5) moved = 1;
      if (!moved) return;
      var z = UI.bmZoom || 1, vw = 1500 / z, vh = 1700 / z;
      var box = svg.getBoundingClientRect();
      UI.bmPanX = cl(px0 - dx * vw / Math.max(1, box.width), -BW / 2 + vw / 2, BW / 2 - vw / 2);
      UI.bmPanY = cl(py0 - dy * vh / Math.max(1, box.height), -BH / 2 + vh / 2, BH / 2 - vh / 2);
      svg.setAttribute('viewBox', viewBox());
    });
    window.addEventListener('pointerup', function () { dragging = false; UI.bmMoved = moved; });
    var td = 0, z0 = 1;
    svg.addEventListener('touchstart', function (e) {
      if (e.touches.length === 2) { td = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); z0 = UI.bmZoom || .62; }
    }, { passive: true });
    svg.addEventListener('touchmove', function (e) {
      if (e.touches.length !== 2 || !td) return;
      var d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      UI.bmZoom = cl(z0 * d / td, .8, 6);
      svg.setAttribute('viewBox', viewBox());
      e.preventDefault();
    }, { passive: false });
    svg.addEventListener('touchend', function () { td = 0; });
  }

  ACT.bmZoom = function (d) {
    UI.bmZoom = cl((UI.bmZoom || 1) + (d > 0 ? .5 : -.5), .8, 6);
    render();
  };
  ACT.bmZoomTo = function (z) { UI.bmZoom = z; render(); };
  ACT.bmCenter = function () {
    var me = BYID[G.place] || BYID.village;
    centerOn(me.x, me.y); render();
  };
  ACT.bmTap = function (id) {
    if (UI.bmMoved) { UI.bmMoved = 0; return; }
    var r = BYID[id]; if (!r) return;
    var known = !!seenSet()[r.id];
    var me = BYID[G.place] || BYID.village;
    var dd = daysBetween(me, r);
    var t = TERRAIN[r.terr] || TERRAIN.plains;
    modal('<div class="disc"><div class="sechead"><span>' + (known ? '아는 땅' : '안개 속') + '</span></div>' +
      '<h3 style="font-size:21px;color:var(--gold3)">' + es(known ? r.name : '이름을 모르는 땅') + '</h3>' +
      '<p class="lead">' + (known ? t.n + ' · 위험 ' + r.lv + '단계 · ' + (window.NAT ? NAT.style(r.nation).name : '') : '안개가 덮여 있다. 가 보면 이름이 남는다.') + '</p>' +
      (known ? '<div class="small">산물 ' + (r.prod || []).join(' · ') + ' · 여기서 ' + dd + '일 길</div>' : '<div class="small">여기서 ' + dd + '일 길</div>') +
      '<div class="grid2 mt10">' +
      '<button class="btn gold" onclick="closeModal();A(\'bmTravel\',\'' + r.id + '\')">걸어간다</button>' +
      '<button class="btn" onclick="closeModal();A(\'bmFlag\',\'' + r.id + '\')">깃발을 꽂는다</button></div>' +
      '<button class="btn ghost wide mt10" onclick="closeModal()">닫기</button></div>');
  };
  ACT.bmFlag = function (id) {
    if (!G.mapFlags) G.mapFlags = {};
    G.mapFlags[id] = 1;
    toast('지도에 깃발을 꽂았다'); render();
  };
  ACT.bmTravel = function (id) {
    var r = BYID[id]; if (!r) return;
    var me = BYID[G.place] || BYID.village;
    var dd = daysBetween(me, r);
    var t = TERRAIN[r.terr] || TERRAIN.plains;
    var hours = dd * 12;
    // 길에서 생기는 일
    var ev = [];
    if (Math.random() < .55) ev.push('길에서 비를 만나 하루를 묵었다');
    if (Math.random() < .3) ev.push('행상인 수레와 스쳐 지나갔다');
    if (r.lv > (G.level || 1) + 6 && Math.random() < .5) {
      modal('<div class="disc"><div class="sechead"><span>길 위</span></div><h3>위험한 땅</h3>' +
        '<p class="lead">' + es(r.name) + ' 근처에서 무리가 길을 막는다.</p>' +
        '<div class="grid2 mt10"><button class="btn ember" onclick="closeModal();A(\'bmArrive\',\'' + id + '\',' + hours + ')">싸우고 지나간다</button>' +
        '<button class="btn ghost" onclick="closeModal();A(\'bmRetreat\')">돌아간다</button></div></div>');
      return;
    }
    ACT.bmArrive(id, hours, ev);
  };
  ACT.bmArrive = function (id, hours, ev) {
    var r = BYID[id]; if (!r) return;
    advance(hours || 12);
    seenSet()[id] = 1;
    G.place = id;
    if (!window.REG[id]) {
      REG[id] = {
        id: id, name: r.name, sub: (TERRAIN[r.terr] || TERRAIN.plains).n + '의 땅', lv: r.lv, art: r.terr,
        desc: r.name + '. ' + (window.NAT ? NAT.style(r.nation).name : '') + '의 땅이다.',
        mobs: ['wolf', 'goblin2', 'raider'], hunts: ['deer', 'boar'], wild: ['fox'],
        gathers: { herb: [['herb', 60], ['bitter', 40]], ore: [['ore', 50], ['stone', 50]], food: [['grain', 60], ['berry', 40]] },
        shop: ['potion', 'bread'], inn: r.town ? 10 : 0, unlock: 'rg_' + id
      };
    }
    G.flags['rg_' + id] = 1;
    toast(r.name + '에 닿았다 · ' + Math.max(1, Math.round((hours || 12) / 24)) + '일 걸렸다');
    if (ev && ev.length) setTimeout(function () { try { toast(ev[0]); } catch (e) { } }, 900);
    go('region');
  };
  ACT.bmRetreat = function () { toast('발길을 돌렸다'); render(); };

  window.BIGMAP = { list: BIG, byId: BYID, edges: EDGES, days: daysBetween, draw: draw, terrain: TERRAIN };
})();
