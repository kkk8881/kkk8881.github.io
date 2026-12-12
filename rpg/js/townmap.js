/* ── 마을 그림 지도 ───────────────────────────────────────────
   마을·도시에 들어서면 글 목록 대신 위에서 내려다본 그림 지도가 뜬다.
   집·길·성문·광장·우물·밭·숲이 한눈에 보이고, 사람이 지도 위에 서 있다.
   건물이나 사람을 손가락으로 짚으면 그 화면이 열린다.
   그림은 모두 코드로 그린 도형이다. 그림 파일을 부르지 않는다. */
(function () {
  'use strict';
  var MW = 360, MH = 340;

  /* ── 작은 도구 ───────────────────────────── */
  function nhash(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return h >>> 0;
  }
  function rngOf(seed) {
    var x = (seed || 1) % 2147483647; if (x <= 0) x += 2147483646;
    return function () { x = (x * 16807) % 2147483647; return (x - 1) / 2147483646; };
  }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function r1(n) { return Math.round(n * 10) / 10; }
  function es(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  /* ── 색 ───────────────────────────────────── */
  function hx(h) {
    h = String(h).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)];
  }
  function th(a) {
    var s = '';
    for (var i = 0; i < 3; i++) { var v = Math.round(cl(a[i], 0, 255)).toString(16); s += v.length < 2 ? '0' + v : v; }
    return '#' + s;
  }
  function shade(c, k) { var a = hx(c); return th([a[0] * k, a[1] * k, a[2] * k]); }
  function mix(c1, c2, t) { var a = hx(c1), b = hx(c2); return th([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]); }

  /* ── 도형 ─────────────────────────────────── */
  function R(x, y, w, h, f, o) { return '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(Math.max(0.5, w)) + '" height="' + r1(Math.max(0.5, h)) + '" fill="' + f + '"' + (o ? ' ' + o : '') + '/>'; }
  function C(cx, cy, rr2, f, o) { return '<circle cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + r1(rr2) + '" fill="' + f + '"' + (o ? ' ' + o : '') + '/>'; }
  function E(cx, cy, rx, ry, f, o) { return '<ellipse cx="' + r1(cx) + '" cy="' + r1(cy) + '" rx="' + r1(rx) + '" ry="' + r1(ry) + '" fill="' + f + '"' + (o ? ' ' + o : '') + '/>'; }
  function PP(a) { var s = []; for (var i = 0; i < a.length; i += 2) s.push(r1(a[i]) + ',' + r1(a[i + 1])); return s.join(' '); }
  function PG(a, f, o) { return '<polygon points="' + PP(a) + '" fill="' + f + '"' + (o ? ' ' + o : '') + '/>'; }
  function PL(d, f, st, sw, o) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (st ? ' stroke="' + st + '" stroke-width="' + sw + '" stroke-linejoin="round" stroke-linecap="round"' : '') + (o ? ' ' + o : '') + '/>'; }
  function LN(x1, y1, x2, y2, st, sw, o) { return '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" stroke="' + st + '" stroke-width="' + sw + '" stroke-linecap="round"' + (o ? ' ' + o : '') + '/>'; }
  function TX(x, y, t, size, fill, cls, extra) {
    return '<text x="' + r1(x) + '" y="' + r1(y) + '" text-anchor="middle" font-size="' + (size || 11) + '" font-weight="700" fill="' + fill + '" stroke="#150e09" stroke-width="2.6" paint-order="stroke" letter-spacing="-.2"' + (cls ? ' class="' + cls + '"' : '') + (extra ? ' ' + extra : '') + '>' + es(t) + '</text>';
  }

  /* ── 지금 때와 날씨 ────────────────────────── */
  function bandNow() {
    var h = G.hour;
    if (h >= 5 && h < 8) return 'dawn';
    if (h >= 8 && h < 17) return 'day';
    if (h >= 17 && h < 20) return 'dusk';
    return 'night';
  }
  var BANDMUL = { dawn: [1.02, 0.93, 0.9], day: [1, 1, 1], dusk: [1.02, 0.86, 0.78], night: [0.52, 0.56, 0.74] };
  function tint(c, band) {
    var m = BANDMUL[band] || BANDMUL.day, a = hx(c);
    var out = [a[0] * m[0], a[1] * m[1], a[2] * m[2]];
    if (band === 'night') out = [out[0] + 6, out[1] + 8, out[2] + 16];
    return th(out);
  }
  var NIGHT = false, WX = '맑음', FAIRE = false, FEST = false, SNOW = false, MOTION = true, PAL = null;

  /* ── 마을 종류 ─────────────────────────────── */
  var TYPES = {
    village: { kind: '농촌 마을', scale: '마을', base: { ground: '#3a3a24', ground2: '#44421f', road: '#6a5535', grass: '#4a5a2a', rock: '#6a6152', water: '#2a4a55', roof: '#7a3e2c', roof2: '#8d5a2e', wall: '#c9b58e', wood: '#5b4130', leaf: '#2f4a2a', leaf2: '#3f6034', fog: 1 } },
    forest: { kind: '숲속 은거지', scale: '은거지', base: { ground: '#2c3320', ground2: '#333a22', road: '#57452c', grass: '#3c4c26', rock: '#5c5a48', water: '#274245', roof: '#5b4630', roof2: '#6f5634', wall: '#a4906a', wood: '#4e3a28', leaf: '#22381f', leaf2: '#2f4c27', fog: 1 } },
    port: { kind: '항구 도시', scale: '도시', base: { ground: '#4a4438', ground2: '#54503f', road: '#7a6748', grass: '#46582f', rock: '#6e6a5c', water: '#1d3c4c', roof: '#7a4632', roof2: '#8f5c34', wall: '#cdbb95', wood: '#5a4128', leaf: '#2f4a2c', leaf2: '#3d5c38', fog: 0 } },
    canyon: { kind: '광산 마을', scale: '마을', base: { ground: '#4a4038', ground2: '#524639', road: '#6e5c42', grass: '#3f4a2c', rock: '#6a6055', water: '#2a4248', roof: '#6a4530', roof2: '#7d5432', wall: '#b3a184', wood: '#4e3a26', leaf: '#2c3f26', leaf2: '#3a5230', fog: 0 } },
    peaks: { kind: '산중 마을', scale: '촌락', base: { ground: '#5a6470', ground2: '#68737e', road: '#7a7a80', grass: '#4a5a50', rock: '#6a6e78', water: '#3a5a68', roof: '#5a4a44', roof2: '#6d5648', wall: '#c0b8a8', wood: '#4a3a2c', leaf: '#24382c', leaf2: '#2e4634', fog: 1 } },
    coast: { kind: '어촌', scale: '촌락', base: { ground: '#5a5442', ground2: '#6a624c', road: '#7a6a4c', grass: '#4a5636', rock: '#6c6a5c', water: '#173848', roof: '#5f4a34', roof2: '#715a3a', wall: '#c4b492', wood: '#54402a', leaf: '#2c4230', leaf2: '#38543a', fog: 0 } },
    capital: { kind: '대도시', scale: '대도시', base: { ground: '#4e4a40', ground2: '#585446', road: '#847252', grass: '#4a5a34', rock: '#6e6a5a', water: '#2a4652', roof: '#7a4434', roof2: '#96603a', wall: '#d0c19c', wood: '#5a4228', leaf: '#334a2c', leaf2: '#416038', fog: 0 } },
    domain: { kind: '영지 성채', scale: '성', base: { ground: '#4a4030', ground2: '#544634', road: '#6e5c40', grass: '#48522e', rock: '#6a6052', water: '#2a4450', roof: '#6b4430', roof2: '#7d5434', wall: '#bcae8c', wood: '#52402a', leaf: '#2f4428', leaf2: '#3c5530', fog: 0 } },
    fortress: { kind: '무법 도시', scale: '성채', base: { ground: '#3a3530', ground2: '#423c34', road: '#5c5142', grass: '#3a432c', rock: '#57524a', water: '#26383e', roof: '#4c3a32', roof2: '#5e4738', wall: '#8a8272', wood: '#463424', leaf: '#28361f', leaf2: '#33421f', fog: 0 } },
    temple: { kind: '신정국', scale: '성지', base: { ground: '#4a3e36', ground2: '#544438', road: '#73604a', grass: '#40482c', rock: '#6a5e50', water: '#2a3e46', roof: '#6b3a30', roof2: '#8a4a34', wall: '#d2c4a4', wood: '#52402a', leaf: '#30402a', leaf2: '#3e5334', fog: 0 } },
    ruins: { kind: '폐허 마을', scale: '폐허', base: { ground: '#454238', ground2: '#4e4a3e', road: '#63573f', grass: '#3e4a2c', rock: '#6b675a', water: '#25424a', roof: '#5a4632', roof2: '#6b5436', wall: '#a89c84', wood: '#4a3a2a', leaf: '#2c3e26', leaf2: '#3a4f30', fog: 0 } },
    lake: { kind: '호숫가 누각 마을', scale: '마을', base: { ground: '#3c4438', ground2: '#46503e', road: '#6a6048', grass: '#41542f', rock: '#66645a', water: '#203c46', roof: '#37414a', roof2: '#46525a', wall: '#c4b896', wood: '#4a3a2a', leaf: '#2a3f28', leaf2: '#375230', fog: 1 } },
    /* ── 종족별 마을 · 몬스터 부락 · 자유 도시 ── */
    elfhame: { kind: '엘프 숲 마을', scale: '숲 마을', base: { ground: '#33402a', ground2: '#3d4a2c', road: '#6a5c3c', grass: '#3f5a2e', rock: '#5f6450', water: '#23464a', roof: '#3f5a34', roof2: '#527040', wall: '#b8c49a', wood: '#7a6a48', leaf: '#2c4a28', leaf2: '#3d6134', fog: 1 } },
    dwarfhome: { kind: '드워프 산성', scale: '산성', base: { ground: '#4a4642', ground2: '#54504a', road: '#6e6656', grass: '#3c4632', rock: '#6e6a62', water: '#26424a', roof: '#43434c', roof2: '#54545e', wall: '#a8a496', wood: '#4a3a2a', leaf: '#2a3a26', leaf2: '#354830', fog: 0 } },
    piratecove: { kind: '해적 항구', scale: '항구', base: { ground: '#5a5442', ground2: '#6a624c', road: '#7a5e40', grass: '#4a5636', rock: '#6c6a5c', water: '#173848', roof: '#4a3a2c', roof2: '#5c4632', wall: '#a89a7c', wood: '#54402a', leaf: '#2c4230', leaf2: '#38543a', fog: 0 } },
    orccamp: { kind: '오크 부락', scale: '부락', base: { ground: '#54483a', ground2: '#5e5240', road: '#6e5a40', grass: '#4a5432', rock: '#66604f', water: '#24404a', roof: '#5a4430', roof2: '#6e543a', wall: '#a89a7e', wood: '#4c3a26', leaf: '#2e4426', leaf2: '#3c5830', fog: 0 } },
    monstertown: { kind: '마물 부락', scale: '부락', base: { ground: '#36342e', ground2: '#423c33', road: '#574c3a', grass: '#38422c', rock: '#57524a', water: '#22383c', roof: '#4a3a32', roof2: '#5c4636', wall: '#8a8272', wood: '#463424', leaf: '#28361f', leaf2: '#33421f', fog: 1 } },
    freecity: { kind: '자유 도시', scale: '도시', base: { ground: '#4e4a40', ground2: '#585446', road: '#847252', grass: '#4a5a34', rock: '#6e6a5a', water: '#2a4652', roof: '#7a4434', roof2: '#96603a', wall: '#d0c19c', wood: '#5a4228', leaf: '#334a2c', leaf2: '#416038', fog: 0 } }
  };
  function isTown(id) { return !!TYPES[id]; }

  /* ── 그리기: 집 ────────────────────────────── */
  function shadow(x, y, w) { return E(x + w / 2, y + 1.5, w * 0.56, 3.2, 'rgba(0,0,0,.34)'); }
  function win(cx, cy, w, h, lit) {
    if (lit) return R(cx - w / 2, cy - h / 2, w, h, PAL.lit) + R(cx - w / 2, cy - h / 2, w, h, PAL.lit, 'opacity=".55" class="tmglow"');
    return R(cx - w / 2, cy - h / 2, w, h, shade(PAL.wall, .55));
  }
  function drawHouse(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var rh = cl(w * 0.44, 11, 24), by = y + rh, bh = h - rh;
    var v = o.v || 0;
    var wall = o.wall || shade(PAL.wall, [1, 0.94, 0.97][v]);
    var roof = o.roof || shade(PAL.roof, [0.92, 1, 1.08][v]);
    var s = shadow(x, y + h, w);
    s += R(x, by, w, bh, wall);
    s += R(x, by, w, 2.2, shade(wall, .78));
    s += PG([x - 3, by, x + w + 3, by, x + w / 2, y + 1], roof);
    s += PG([x + w / 2, y + 1, x + w + 3, by, x - 3, by], shade(roof, .84));
    s += LN(x + w / 2, y + 1, x + w / 2, by, shade(roof, .62), 1.1);
    if (SNOW) s += PG([x - 3, by, x + w + 3, by, x + w / 2, y + 3], 'rgba(232,240,248,.85)');
    var dw = cl(w * 0.2, 7, 13);
    s += R(x + w * 0.5 - dw / 2, by + bh - Math.min(14, bh * 0.7), dw, Math.min(14, bh * 0.7), shade(PAL.wood, .7));
    if (w > 34) {
      s += win(x + w * 0.24, by + bh * 0.45, Math.min(9, w * 0.16), Math.min(8, bh * 0.3), NIGHT);
      s += win(x + w * 0.76, by + bh * 0.45, Math.min(9, w * 0.16), Math.min(8, bh * 0.3), NIGHT);
    }
    return s;
  }
  function drawInn(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = drawHouse({ x: x, y: y, w: w, h: h, roof: PAL.roof2 });
    var by = y + cl(w * 0.44, 11, 24);
    // 간판과 등불
    s += LN(x + w - 4, by + 4, x + w + 4, by + 4, PAL.wood, 2);
    s += R(x + w + 1, by + 4, 12, 10, '#e8d6a8', 'rx="1.5"');
    s += C(x + w + 7, by + 9, 2.4, shade(PAL.roof, .7));
    s += LN(x + 3, by + 3, x + 3, by + 12, PAL.wood, 1.6);
    s += R(x - 1, by + 12, 8, 7, PAL.lit, NIGHT ? 'opacity=".95" class="tmglow"' : 'opacity=".8"');
    // 깃발
    s += LN(x + w * 0.18, y + 2, x + w * 0.18, y - 14, PAL.wood, 1.6);
    s += PG([x + w * 0.18, y - 14, x + w * 0.18 + 15, y - 11, x + w * 0.18, y - 7], PAL.flag || '#c0563c');
    // 고양이 표
    s += C(x + w / 2, y + cl(w * 0.44, 11, 24) - 4, 3.2, '#1c1712');
    s += PG([x + w / 2 - 3, y + cl(w * 0.44, 11, 24) - 7, x + w / 2 - 1.4, y + cl(w * 0.44, 11, 24) - 10, x + w / 2 - 0.2, y + cl(w * 0.44, 11, 24) - 6], '#1c1712');
    s += PG([x + w / 2 + 3, y + cl(w * 0.44, 11, 24) - 7, x + w / 2 + 1.4, y + cl(w * 0.44, 11, 24) - 10, x + w / 2 + 0.2, y + cl(w * 0.44, 11, 24) - 6], '#1c1712');
    return s;
  }
  function smoke(px, py, k) {
    var s = '';
    for (var i = 0; i < 3; i++) {
      var a = 0.34 - i * 0.09, rr2 = roman(i) * 2.4 + 3.4;
      s += C(px + Math.sin(i * 2.1) * 3.4, py - i * 7 - 4, rr2, '#c9c2b6', 'opacity="' + a.toFixed(2) + '" class="tmsmoke"');
    }
    return s;
  }
  function roman(i) { return i; }
  function drawSmithy(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = drawHouse({ x: x, y: y, w: w, h: h, wall: shade(PAL.wall, .78), roof: shade(PAL.roof, .8) });
    var by = y + cl(w * 0.44, 11, 24);
    // 굴뚝과 연기
    s += R(x + w - 18, y - 4, 9, 18, shade(PAL.rock, .85));
    s += R(x + w - 20, y - 6, 13, 4, shade(PAL.rock, .7));
    s += smoke(x + w - 13, y - 8);
    // 모루
    s += R(x + w + 2, by + 14, 9, 4, '#3a3a3e');
    s += R(x + w + 4.5, by + 18, 4, 6, '#2f2f32');
    // 불빛
    if (NIGHT) s += C(x + w + 7, by + 12, 9, PAL.warm, 'opacity=".22" class="tmglow"');
    return s;
  }
  function drawTemple(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = shadow(x, y + h, w);
    var bw = w * 0.66, bx = x + (w - bw) / 2;
    s += R(x, y + h - 8, w, 8, shade(PAL.rock, .9));
    s += R(x + 3, y + h - 14, w - 6, 7, shade(PAL.rock, 1.05));
    s += R(bx, y + 18, bw, h - 32, PAL.wall);
    // 기둥
    for (var i = 0; i < 4; i++) s += R(bx + 4 + i * (bw - 8) / 3 - 1.6, y + 26, 3.2, h - 40, shade(PAL.wall, .82));
    // 지붕
    s += PG([bx - 8, y + 20, bx + bw + 8, y + 20, bx + bw / 2, y + 2], PAL.roof);
    s += PG([bx - 4, y + 20, bx + bw + 4, y + 20, bx + bw / 2, y + 5], shade(PAL.roof2 || PAL.roof, .95));
    // 첨탑
    s += R(bx + bw / 2 - 2.4, y - 16, 4.8, 18, shade(PAL.wall, .9));
    s += PG([bx + bw / 2 - 5, y - 15, bx + bw / 2, y - 26, bx + bw / 2 + 5, y - 15], shade(PAL.roof, 1.1));
    // 문
    s += R(bx + bw / 2 - 6, y + h - 22, 12, 14, shade(PAL.wood, .8));
    if (NIGHT) s += C(bx + bw / 2, y + h - 16, 14, PAL.warm, 'opacity=".2" class="tmglow"');
    return s;
  }
  function drawShop(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = drawHouse({ x: x, y: y, w: w, h: h, roof: shade(PAL.roof, .9) });
    var by = y + cl(w * 0.44, 11, 24);
    // 차양 천막
    for (var i = 0; i < 4; i++) {
      s += PG([x + 2 + i * (w - 4) / 4, by + 2, x + 4 + (i + 1) * (w - 4) / 4, by + 2, x + 2 + (i + 1) * (w - 4) / 4, by + 10, x + i * (w - 4) / 4, by + 10], i % 2 ? '#c9b06a' : '#b1593f');
    }
    s += R(x + 3, by + 12, w - 6, 2, shade(PAL.wood, .8));
    // 궤짝
    s += R(x + w + 2, by + 16, 10, 9, shade(PAL.wood, .95));
    s += R(x + w + 2, by + 16, 10, 2.4, shade(PAL.wood, 1.2));
    return s;
  }
  function drawMarket(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = shadow(x, y + h, w);
    var cols = ['#b1593f', '#c9b06a', '#6d8a6a', '#8a6a9a'];
    for (var i = 0; i < 3; i++) {
      var tx = x + 4 + i * (w - 8) / 3, tw = (w - 8) / 3 - 3, ty = y + h - 26 - (i % 2) * 3;
      var c = cols[i % cols.length];
      s += PG([tx - 3, ty + 7, tx + tw + 3, ty + 7, tx + tw / 2, ty - 6], c);
      s += PG([tx - 3, ty + 7, tx + tw + 3, ty + 7, tx + tw / 2, ty + 1], shade(c, .85));
      s += R(tx, ty + 7, tw, 12, shade(PAL.wood, .9));
      s += R(tx + 1, ty + 9, tw - 2, 3, shade(PAL.wall, 1.1));
      s += LN(tx + 2, ty + 7, tx + 2, ty + 19, PAL.wood, 1.4);
      s += LN(tx + tw - 2, ty + 7, tx + tw - 2, ty + 19, PAL.wood, 1.4);
    }
    return s;
  }
  function drawGuild(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = drawHouse({ x: x, y: y, w: w, h: h, roof: shade(PAL.roof, 1.05) });
    var by = y + cl(w * 0.44, 11, 24);
    s += LN(x + w * 0.5, y + 2, x + w * 0.5, y - 16, PAL.wood, 1.8);
    s += PG([x + w * 0.5, y - 16, x + w * 0.5 + 16, y - 12, x + w * 0.5, y - 8], PAL.flag || '#3f5f8a');
    // 게시판
    s += R(x - 12, by + 8, 11, 13, shade(PAL.wood, .85));
    s += R(x - 10.5, by + 10, 8, 9, '#e6d7b4');
    return s;
  }
  function drawTavern(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = drawHouse({ x: x, y: y, w: w, h: h, roof: shade(PAL.roof, .92) });
    var by = y + cl(w * 0.44, 11, 24);
    s += R(x + 2, by + 10, 7, 9, shade(PAL.wood, 1.1), 'rx="1.5"');
    s += R(x + 2, by + 10, 7, 2, '#8a7a5a');
    s += C(x + w - 6, by + 7, 3, NIGHT ? PAL.lit : '#d9cfa8', NIGHT ? 'class="tmglow"' : '');
    s += LN(x + w - 6, by - 2, x + w - 6, by + 4, PAL.wood, 1.2);
    return s;
  }
  function drawWarehouse(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = shadow(x, y + h, w);
    s += R(x, y + 8, w, h - 8, shade(PAL.wall, .95));
    s += PG([x - 3, y + 10, x + w + 3, y + 10, x + w, y + 1, x, y + 1], shade(PAL.roof, .9));
    s += R(x + w * 0.32, y + h - 16, w * 0.36, 16, shade(PAL.wood, .8));
    s += LN(x + w * 0.5, y + h - 16, x + w * 0.5, y + h, shade(PAL.wood, .6), 1.2);
    s += R(x + w * 0.28, y + 14, w * 0.44, 3, shade(PAL.wall, .7));
    return s;
  }
  function drawBarracks(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = drawHouse({ x: x, y: y, w: w, h: h, wall: shade(PAL.wall, .9), roof: shade(PAL.roof, .85) });
    // 창걸이
    for (var i = 0; i < 4; i++) {
      var sx = x + 5 + i * (w - 10) / 3;
      s += LN(sx, y + h + 1, sx + 2, y + h - 12, '#8a8478', 1.3);
      s += PG([sx + 2, y + h - 12, sx + 3.6, y + h - 17, sx + 5, y + h - 12], '#b8bcc0');
    }
    return s;
  }
  function drawKeep(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = shadow(x, y + h, w);
    // 성 본체 (깊은 돌벽)
    s += R(x, y + 16, w, h - 16, shade(PAL.wall, .68));
    s += R(x, y + 16, w, 4, shade(PAL.wall, .58));
    for (var i = 0; i < 6; i++) s += R(x + 1 + i * (w - 2) / 6, y + 12, (w - 2) / 12, 6, shade(PAL.wall, .6));
    // 벽돌 결
    for (var j = 1; j < Math.floor(h / 12); j++) s += LN(x + 2, y + 16 + j * 12, x + w - 2, y + 16 + j * 12, 'rgba(0,0,0,.13)', 1);
    // 창
    for (var k = 0; k < Math.floor(w / 34); k++) s += win(x + 18 + k * 34, y + 36, 5, 9, NIGHT);
    // 탑 둘
    [[x - 6, 1], [x + w - 16, 0]].forEach(function (t) {
      s += R(t[0], y - 6, 22, h + 2, shade(PAL.wall, .82));
      for (var k2 = 0; k2 < 3; k2++) s += R(t[0] + 1 + k2 * 7, y - 10, 4, 5, shade(PAL.wall, .7));
      s += win(t[0] + 11, y + 22, 5, 8, NIGHT);
      s += PG([t[0] - 2, y - 9, t[0] + 24, y - 9, t[0] + 11, y - 20], shade(PAL.roof, 1.05));
    });
    // 문과 깃발
    s += PG([x + w / 2 - 11, y + 22, x + w / 2 + 11, y + 22, x + w / 2, y + 10], shade(PAL.roof, 1.12));
    s += R(x + w / 2 - 8, y + h - 20, 16, 20, shade(PAL.wood, .62));
    s += R(x + w / 2 - 8, y + h - 20, 16, 2, shade(PAL.wood, .85));
    s += LN(x + w * 0.5, y + 8, x + w * 0.5, y - 16, PAL.wood, 1.8);
    s += PG([x + w * 0.5, y - 16, x + w * 0.5 + 18, y - 12, x + w * 0.5, y - 7], PAL.flag || '#8a2f2a');
    return s;
  }
  function drawPalace(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = drawKeep({ x: x + 8, y: y + 4, w: w - 34, h: h - 4 });
    s += R(x + w - 28, y + 18, 24, h - 18, shade(PAL.wall, .85));
    s += PG([x + w - 32, y + 18, x + w - 2, y + 18, x + w - 17, y + 2], PAL.roof2);
    for (var k = 0; k < 3; k++) s += win(x + w - 22 + (k % 2) * 8, y + 30 + k * 12, 4, 6, NIGHT);
    s += PG([x - 8, y + 22, x + 16, y + 22, x + 4, y + 6], PAL.roof2);
    s += LN(x + w - 17, y + 4, x + w - 17, y - 14, PAL.wood, 1.6);
    s += PG([x + w - 17, y - 14, x + w - 1, y - 10, x + w - 17, y - 5], '#b8892f');
    return s;
  }
  function drawTower(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = shadow(x, y + h, w);
    s += R(x + w / 2 - w * 0.3, y + 8, w * 0.6, h - 8, shade(PAL.wall, .8));
    for (var i = 0; i < 4; i++) s += R(x + w / 2 - w * 0.3 + i * w * 0.6 / 4 + 1, y + 3, w * 0.6 / 8, 6, shade(PAL.wall, .7));
    s += PG([x + w / 2 - w * 0.36, y + 9, x + w / 2 + w * 0.36, y + 9, x + w / 2, y - 8], shade(PAL.roof, .9));
    s += win(x + w / 2, y + h * 0.5, 5, 8, NIGHT);
    s += R(x + w / 2 - 4, y + h - 10, 8, 10, shade(PAL.wood, .7));
    return s;
  }
  function drawWallBand(x1, x2, y, hh) {
    var s = R(x1, y, x2 - x1, hh, shade(PAL.wall, .72));
    var n = Math.floor((x2 - x1) / 9);
    for (var i = 0; i < n; i++) s += R(x1 + i * 9 + 1, y - 4, 5, 5, shade(PAL.wall, .66));
    s += R(x1, y + hh - 3, x2 - x1, 3, 'rgba(0,0,0,.22)');
    return s;
  }
  function drawGate(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = R(x, y + 6, w, h - 6, shade(PAL.wall, .75));
    s += R(x, y + 6, w, 3, shade(PAL.wall, .6));
    s += PL('M' + r1(x + w * 0.22) + ',' + r1(y + h) + ' L' + r1(x + w * 0.22) + ',' + r1(y + 18) + ' Q' + r1(x + w / 2) + ',' + r1(y + 4) + ' ' + r1(x + w * 0.78) + ',' + r1(y + 18) + ' L' + r1(x + w * 0.78) + ',' + r1(y + h) + ' Z', '#181310');
    for (var i = 0; i < 4; i++) s += LN(x + w * 0.3 + i * w * 0.14, y + h - 2, x + w * 0.3 + i * w * 0.14, y + 18, shade(PAL.wood, .9), 1.2);
    s += LN(x + w * 0.22, y + 26, x + w * 0.78, y + 26, shade(PAL.wood, .9), 1.4);
    return s;
  }
  function drawDock(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = '';
    var vert = h > w;
    var pl = shade(PAL.wood, 1.05);
    if (vert) {
      s += R(x, y, w, h, pl);
      for (var i = 0; i < h / 7; i++) s += LN(x, y + i * 7, x + w, y + i * 7, shade(PAL.wood, .8), 1);
      s += R(x - 3, y + h - 6, 5, 8, shade(PAL.wood, .7));
      s += R(x + w - 2, y + h - 6, 5, 8, shade(PAL.wood, .7));
    } else {
      s += R(x, y, w, h, pl);
      for (var j = 0; j < w / 7; j++) s += LN(x + j * 7, y, x + j * 7, y + h, shade(PAL.wood, .8), 1);
    }
    return s;
  }
  function drawBoat(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = '';
    s += PL('M' + r1(x) + ',' + r1(y + h * 0.55) + ' Q' + r1(x + w / 2) + ',' + r1(y + h + 3) + ' ' + r1(x + w) + ',' + r1(y + h * 0.55) + ' L' + r1(x + w * 0.88) + ',' + r1(y + h * 0.35) + ' L' + r1(x + w * 0.12) + ',' + r1(y + h * 0.35) + ' Z', shade(PAL.wood, .95), 'rgba(0,0,0,.3)', 1);
    s += LN(x + w / 2, y + h * 0.4, x + w / 2, y - h * 0.5, shade(PAL.wood, .7), 1.8);
    s += PG([x + w / 2 + 1, y - h * 0.48, x + w / 2 + 1, y + h * 0.08, x + w * 0.86, y - h * 0.1], '#d8cbaa', 'opacity=".9"');
    s += LN(x + w * 0.2, y + h * 0.2, x + w * 0.8, y + h * 0.2, shade(PAL.wood, .8), 1);
    return s;
  }
  function drawLighthouse(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = shadow(x, y + h, w);
    s += R(x + w * 0.2, y + 14, w * 0.6, h - 14, PAL.wall);
    for (var i = 0; i < 3; i++) s += R(x + w * 0.2, y + 20 + i * 12, w * 0.6, 5, PAL.roof);
    s += R(x + w * 0.28, y + 6, w * 0.44, 10, shade(PAL.wall, .9));
    s += PG([x + w * 0.22, y + 6, x + w * 0.78, y + 6, x + w / 2, y - 6], shade(PAL.roof, 1.1));
    s += R(x + w * 0.36, y + 14, w * 0.28, 8, NIGHT ? PAL.lit : '#cfe0e8', NIGHT ? 'class="tmglow"' : '');
    if (NIGHT) s += PG([x + w * 0.5, y + 18, x + w * 0.5 + 40, y - 4, x + w * 0.5 + 40, y + 40], '#ffe6a8', 'opacity=".14"');
    return s;
  }
  function drawMine(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = R(x - 2, y - 2, w + 4, h + 4, shade(PAL.rock, .95));
    s += PL('M' + r1(x + w * 0.16) + ',' + r1(y + h) + ' L' + r1(x + w * 0.16) + ',' + r1(y + 14) + ' Q' + r1(x + w / 2) + ',' + r1(y - 4) + ' ' + r1(x + w * 0.84) + ',' + r1(y + 14) + ' L' + r1(x + w * 0.84) + ',' + r1(y + h) + ' Z', '#14100c');
    s += R(x + w * 0.14, y + 10, 3.4, h - 10, shade(PAL.wood, .9));
    s += R(x + w * 0.82, y + 10, 3.4, h - 10, shade(PAL.wood, .9));
    s += LN(x + w * 0.14, y + 14, x + w * 0.86, y + 14, shade(PAL.wood, .9), 3);
    s += R(x + w * 0.24, y + h - 4, w * 0.5, 3, '#3a3630');
    // 수레
    s += R(x + w + 1, y + h - 12, 12, 7, shade(PAL.wood, 1.1));
    s += C(x + w + 4, y + h - 4, 2.4, '#2e2a26');
    s += C(x + w + 11, y + h - 4, 2.4, '#2e2a26');
    s += C(x + w + 6, y + h - 10, 2, '#8a7a5a');
    return s;
  }
  function drawQuarry(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = R(x, y + 8, w, h - 8, shade(PAL.rock, 1.05));
    s += PG([x, y + 10, x + w * 0.3, y, x + w * 0.55, y + 8, x + w * 0.8, y - 2, x + w, y + 8, x + w, y + 10], shade(PAL.rock, 1.18));
    for (var i = 0; i < 3; i++) s += R(x + 3 + i * 9, y + h - 10, 7, 5, shade(PAL.rock, .9));
    return s;
  }
  function drawSmelter(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = shadow(x, y + h, w);
    s += R(x + w * 0.15, y + 10, w * 0.7, h - 10, shade(PAL.rock, .85));
    s += PG([x, y + 12, x + w, y + 12, x + w * 0.72, y + 2, x + w * 0.28, y + 2], shade(PAL.rock, .7));
    s += C(x + w * 0.5, y + h - 6, 6, '#2a1a12');
    s += C(x + w * 0.5, y + h - 6, 4, NIGHT ? '#ff8a4a' : '#c0562a', NIGHT ? 'opacity=".9" class="tmflame"' : 'opacity=".8"');
    s += smoke(x + w * 0.72, y + 4);
    return s;
  }
  function drawField(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = R(x, y, w, h, shade(PAL.grass, .95), 'rx="3"');
    var rows = Math.max(3, Math.floor(h / 9));
    for (var i = 0; i < rows; i++) {
      var yy = y + 4 + i * (h - 6) / rows;
      s += R(x + 3, yy, w - 6, 3.2, shade(PAL.grass, .78));
      if (i % 2 === 0) s += R(x + 5, yy - 1.4, w - 10, 1.4, shade(PAL.grass, 1.3));
    }
    s += R(x, y, w, 2, shade(PAL.wood, .8));
    s += R(x, y + h - 2, w, 2, shade(PAL.wood, .8));
    return s;
  }
  function drawWell(o) {
    var cx = o.x + o.w / 2, cy = o.y + o.h * 0.6;
    var s = E(cx, cy + 6, o.w * 0.4, 3, 'rgba(0,0,0,.3)');
    s += C(cx, cy, o.w * 0.32, shade(PAL.rock, 1.1));
    s += C(cx, cy, o.w * 0.24, '#20303a');
    s += R(cx - o.w * 0.34, cy - 2, o.w * 0.68, 3, shade(PAL.rock, .8));
    s += LN(cx - o.w * 0.3, cy - 1, cx - o.w * 0.3, cy - 14, PAL.wood, 1.4);
    s += LN(cx + o.w * 0.3, cy - 1, cx + o.w * 0.3, cy - 14, PAL.wood, 1.4);
    s += PG([cx - o.w * 0.36, cy - 13, cx + o.w * 0.36, cy - 13, cx, cy - 21], shade(PAL.roof, .95));
    return s;
  }
  function drawPlaza(o) {
    var cx = o.x + o.w / 2, cy = o.y + o.h * 0.55;
    var s = C(cx, cy, o.w * 0.44, shade(PAL.road, 1.06));
    s += C(cx, cy, o.w * 0.34, shade(PAL.road, .92));
    for (var i = 0; i < 8; i++) {
      var a = i / 8 * Math.PI * 2;
      s += C(cx + Math.cos(a) * o.w * 0.39, cy + Math.sin(a) * o.h * 0.36, 1.6, shade(PAL.rock, 1.05));
    }
    // 동상
    s += R(cx - 3, cy - 6, 6, 8, shade(PAL.rock, 1.2));
    s += C(cx, cy - 9, 2.6, shade(PAL.rock, 1.3));
    s += R(cx - 6, cy + 2, 12, 3, shade(PAL.rock, .9));
    return s;
  }
  function drawBrazier(o) {
    var cx = o.x + o.w / 2, cy = o.y + o.h * 0.65;
    var s = R(cx - o.w * 0.3, cy - 2, o.w * 0.6, 5, '#3a332c');
    s += R(cx - o.w * 0.4, cy + 3, o.w * 0.8, 3, '#2e2823');
    s += PG([cx, cy - 14, cx + 4, cy - 2, cx - 4, cy - 2], '#d4692f', 'class="tmflame"');
    s += C(cx, cy - 6, 12, '#ff9a4a', 'opacity=".22" class="tmglow"');
    return s;
  }
  function drawShack(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = shadow(x, y + h, w);
    s += R(x + 1, y + 8, w - 2, h - 8, shade(PAL.wood, .85));
    s += PG([x - 2, y + 10, x + w + 2, y + 6, x + w + 1, y + 11, x - 1, y + 13], shade(PAL.roof, .78));
    s += R(x + w * 0.4, y + h - 10, w * 0.2, 10, '#171310');
    s += LN(x + 3, y + 12, x + 4, y + h, shade(PAL.wood, .6), 1);
    s += LN(x + w - 4, y + 12, x + w - 5, y + h, shade(PAL.wood, .6), 1);
    return s;
  }
  function drawTent(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h, c = o.c || '#8a6a4a';
    var s = shadow(x, y + h, w);
    s += PG([x, y + h, x + w, y + h, x + w / 2, y], c);
    s += PG([x + w / 2, y, x + w, y + h, x + w * 0.5, y + h], shade(c, .82));
    s += PG([x + w * 0.3, y + h, x + w * 0.7, y + h, x + w / 2, y + h * 0.45], '#241c15');
    s += LN(x + w / 2, y, x + w / 2, y - 6, PAL.wood, 1.2);
    return s;
  }
  function drawStall(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = shadow(x, y + h, w);
    s += PG([x - 2, y + 12, x + w + 2, y + 12, x + w / 2, y + 2], '#b1593f');
    s += R(x, y + 12, w, 6, shade(PAL.wood, .95));
    s += LN(x + 2, y + 12, x + 2, y + h, PAL.wood, 1.4);
    s += LN(x + w - 2, y + 12, x + w - 2, y + h, PAL.wood, 1.4);
    s += R(x + 3, y + 13, w - 6, 3, shade(PAL.wall, 1.1));
    return s;
  }
  function drawRuinB(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = shadow(x, y + h, w);
    s += R(x, y + 12, w * 0.4, h - 12, shade(PAL.wall, .8));
    s += R(x + w * 0.55, y + 18, w * 0.42, h - 18, shade(PAL.wall, .72));
    s += PG([x, y + 13, x + w * 0.34, y + 6, x + w * 0.4, y + 13], shade(PAL.wall, .9));
    s += R(x + w * 0.2, y + h - 6, w * 0.5, 4, shade(PAL.rock, .85));
    s += C(x + w * 0.75, y + h - 3, 1.8, shade(PAL.grass, 1.2));
    s += C(x + w * 0.15, y + h - 2, 1.4, shade(PAL.grass, 1.1));
    return s;
  }
  function drawColumns(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = '';
    for (var i = 0; i < 4; i++) {
      var cx = x + i * w / 4, hh = h * (i === 2 ? 0.5 : 0.9);
      s += R(cx, y + h - hh, 5, hh, shade(PAL.wall, i === 2 ? .7 : .88));
      if (i !== 2) s += R(cx - 1.5, y + h - hh - 3, 8, 3, shade(PAL.wall, .95));
    }
    s += R(x - 2, y + h - 3, w + 4, 3, shade(PAL.rock, .9));
    return s;
  }
  function drawTree(o) {
    var x = o.x + o.w / 2, y = o.y + o.h, r = o.w * 0.42;
    var c = o.c || PAL.leaf, c2 = shade(c, 1.22);
    var s = E(x, y, r * 0.9, 2.6, 'rgba(0,0,0,.28)');
    s += R(x - 1.6, y - o.h * 0.42, 3.2, o.h * 0.42, shade(PAL.wood, .8));
    s += C(x, y - o.h * 0.55, r, c);
    s += C(x - r * 0.55, y - o.h * 0.42, r * 0.62, c);
    s += C(x + r * 0.6, y - o.h * 0.46, r * 0.58, c);
    s += C(x + r * 0.1, y - o.h * 0.72, r * 0.5, c2, 'opacity=".55"');
    return s;
  }
  function drawPine(o) {
    var x = o.x + o.w / 2, y = o.y + o.h, r = o.w * 0.46;
    var c = o.c || shade(PAL.leaf, .92);
    var s = E(x, y, r * 0.8, 2.4, 'rgba(0,0,0,.28)');
    s += R(x - 1.4, y - o.h * 0.3, 2.8, o.h * 0.3, shade(PAL.wood, .7));
    for (var i = 0; i < 3; i++) {
      var yy = y - o.h * 0.3 - i * o.h * 0.2;
      s += PG([x - r * (1 - i * 0.24), yy, x + r * (1 - i * 0.24), yy, x, yy - o.h * 0.32], i === 0 ? shade(c, .9) : c);
    }
    if (SNOW) s += PG([x - r * 0.5, y - o.h * 0.62, x + r * 0.5, y - o.h * 0.62, x, y - o.h * 0.82], 'rgba(235,242,250,.9)');
    return s;
  }
  function drawRock(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    return PG([x, y + h, x + w * 0.2, y + h * 0.3, x + w * 0.6, y, x + w, y + h * 0.4, x + w * 0.85, y + h], shade(PAL.rock, o.k2 || 1));
  }
  function drawCrates(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    return R(x, y, w * 0.55, h * 0.6, shade(PAL.wood, 1.05)) + R(x + w * 0.5, y + h * 0.2, w * 0.5, h * 0.7, shade(PAL.wood, .9)) + R(x + w * 0.1, y + h * 0.6, w * 0.8, 2, shade(PAL.wood, .6));
  }
  function drawNet(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = LN(x, y, x + w, y, PAL.wood, 2);
    for (var i = 1; i < 5; i++) s += LN(x + w * i / 5, y, x + w * i / 5, y + h, '#8a8468', 0.8, 'opacity=".85"');
    for (var j = 1; j < 4; j++) s += LN(x, y + h * j / 4, x + w, y + h * j / 4, '#8a8468', 0.8, 'opacity=".85"');
    return s;
  }
  function drawGrave(o) {
    var x = o.x + o.w / 2, y = o.y + o.h;
    return R(x - 1.4, y - o.h * 0.8, 2.8, o.h * 0.8, shade(PAL.rock, 1.1)) + R(x - 4, y - o.h * 0.62, 8, 2.4, shade(PAL.rock, 1.1)) + E(x, y, 5, 1.6, 'rgba(0,0,0,.3)');
  }
  function drawFence(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = '';
    for (var i = 0; i < 4; i++) s += LN(x + i * w / 3, y + h, x + i * w / 3, y + h - 7, PAL.wood, 1.2);
    s += LN(x, y + h - 5, x + w, y + h - 5, PAL.wood, 1.2);
    s += LN(x, y + h - 2, x + w, y + h - 2, PAL.wood, 1);
    return s;
  }
  function drawBridge(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = R(x, y, w, h, shade(PAL.wood, .95));
    for (var i = 0; i < w / 6; i++) s += LN(x + i * 6, y, x + i * 6, y + h, shade(PAL.wood, .7), 0.9);
    return s;
  }
  function drawMonster(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var c = '#4a2a24';
    return E(x + w / 2, y + h, w * 0.4, 2, 'rgba(0,0,0,.3)') + PG([x, y + h, x + w * 0.2, y + h * 0.4, x + w * 0.5, y, x + w * 0.8, y + h * 0.4, x + w, y + h], c) + C(x + w * 0.35, y + h * 0.45, 1.6, '#d8b060') + C(x + w * 0.65, y + h * 0.45, 1.6, '#d8b060');
  }

  var DRAW = {
    house: drawHouse, inn: drawInn, smithy: drawSmithy, temple: drawTemple, shop: drawShop,
    market: drawMarket, guild: drawGuild, tavern: drawTavern, warehouse: drawWarehouse,
    barracks: drawBarracks, keep: drawKeep, palace: drawPalace, tower: drawTower, gate: drawGate,
    dock: drawDock, boat: drawBoat, lighthouse: drawLighthouse, mine: drawMine, quarry: drawQuarry,
    smelter: drawSmelter, field: drawField, well: drawWell, plaza: drawPlaza, brazier: drawBrazier,
    shack: drawShack, tent: drawTent, stall: drawStall, ruin: drawRuinB, columns: drawColumns,
    tree: drawTree, pine: drawPine, rock: drawRock, crates: drawCrates, net: drawNet, grave: drawGrave,
    fence: drawFence, bridge: drawBridge, monster: drawMonster, school: drawHouse, library: drawHouse,
    prison: drawHouse, auction: drawHouse, healer: drawHouse, shrine: drawTemple, magiclab: drawHouse,
    embassy: drawHouse, armory: drawHouse, stable: drawHouse, garden: drawField
  };

  /* ── 팔레트 ───────────────────────────────── */
  function makePal(type, band) {
    var t = TYPES[type] || TYPES.village, b = t.base, P = {};
    ['ground', 'ground2', 'road', 'grass', 'rock', 'water', 'roof', 'roof2', 'wall', 'wood', 'leaf', 'leaf2'].forEach(function (k) {
      P[k] = tint(b[k], band);
    });
    P.dark = tint(shade(b.wall, .45), band);
    P.lit = band === 'night' ? '#ffcf7a' : '#f0e2b8';
    P.warm = '#ff9f52';
    P.flag = tint('#b8573c', band);
    P.white = band === 'night' ? '#c9d4e0' : '#eef2f4';
    P.shadowc = 'rgba(0,0,0,.34)';
    if (WX === '흐림') for (var k2 in P) { P[k2] = typeof P[k2] === 'string' && P[k2].charAt(0) === '#' ? shade(P[k2], .88) : P[k2]; }
    return P;
  }

  /* ── 배치 도우미 ───────────────────────────── */
  function L() { return { b: [], d: [], road: [], water: null, wall: [], spots: {} }; }
  function B(o, n, x, y, w, h, opt) {
    var b = { k: o, n: n, x: x, y: y, w: w, h: h };
    if (opt) for (var k in opt) b[k] = opt[k];
    return b;
  }
  function D(o, x, y, w, h, opt) {
    var d = { k: o, x: x, y: y, w: w, h: h };
    if (opt) for (var k in opt) d[k] = opt[k];
    return d;
  }
  function spring(r, a, b) { return a + (b - a) * r(); }

  /* ── 마을별 배치 ───────────────────────────── */
  var LAYOUT = {};

  /* 안개 마을: 농촌 촌락 */
  LAYOUT.village = function (r) {
    var m = L();
    m.road = ['M180,338 L180,300 M180,292 L180,214 M180,206 L180,150 M120,150 L240,150 M136,150 L128,112 M232,150 L244,116',
      'M60,150 L96,150 M180,246 L120,256 M180,246 L250,252'];
    m.water = 'M0,318 Q40,308 70,316 T140,318 L140,340 L0,340 Z';
    m.b = [
      B('gate', '마을 어귀', 150, 296, 60, 34, { go: 'map', role: 'gate', bar: 1 }),
      B('inn', '여관 잠든 고양이', 20, 40, 88, 58, { fac: 'inn', roles: ['inn', 'tavern', 'home'] }),
      B('smithy', '대장간', 250, 36, 84, 56, { fac: 'smithy', roles: ['smithy'] }),
      B('house', '집', 122, 42, 46, 42, { roles: ['home'] }),
      B('house', '집', 176, 46, 44, 40, { roles: ['home'] }),
      B('house', '집', 122, 96, 42, 38, { roles: ['home'] }),
      B('shop', '잡화 상점', 20, 132, 78, 50, { fac: 'shop', roles: ['shop'] }),
      B('guild', '길드', 24, 218, 70, 48, { fac: 'guild', roles: ['work'] }),
      B('market', '장터', 206, 200, 96, 54, { fac: 'market', roles: ['market'] }),
      B('temple', '신전', 258, 128, 74, 56, { fac: 'temple', roles: ['temple'] }),
      B('field', '밭', 48, 272, 106, 44, { act: 'gather', arg: 'food', roles: ['field'] }),
      B('field', '약초밭', 186, 268, 74, 34, { act: 'gather', arg: 'herb', roles: ['field'] }),
      B('tower', '시련의 탑', 310, 196, 38, 62, { act: 'towerEnter', arg: 1, roles: ['tower'] }),
      B('well', '우물', 148, 176, 26, 26, { roles: ['well'] }),
      B('plaza', '광장', 158, 232, 46, 40, { roles: ['plaza'] }),
      B('dock', '낚시터', 92, 318, 16, 20, { act: 'fish', roles: ['dock'] })
    ];
    m.d = [
      D('tree', 8, 20, 34, 40), D('tree', 328, 14, 30, 36), D('tree', 12, 96, 28, 32),
      D('pine', 300, 108, 26, 40), D('tree', 238, 96, 30, 34), D('pine', 96, 202, 24, 34),
      D('pine', 250, 288, 26, 38), D('pine', 282, 300, 22, 30), D('rock', 108, 116, 14, 9),
      D('crates', 100, 262, 16, 12), D('fence', 40, 250, 60, 10), D('fence', 212, 260, 50, 10),
      D('well', 246, 108, 16, 16)
    ];
    return m;
  };

  /* 소금 항구 */
  LAYOUT.port = function (r) {
    var m = L();
    m.water = 'M0,268 Q60,254 120,262 T240,258 Q300,252 360,262 L360,340 L0,340 Z';
    m.road = ['M180,268 L180,200 M120,200 L250,200 M60,140 L300,140 M180,140 L180,96'];
    m.b = [
      B('inn', '여관 소금등', 18, 32, 84, 54, { fac: 'inn', roles: ['inn', 'home'] }),
      B('smithy', '대장간', 216, 28, 84, 54, { fac: 'smithy', roles: ['smithy'] }),
      B('lighthouse', '등대', 306, 24, 44, 74, { fac: 'watchtower', roles: ['dock'] }),
      B('tavern', '주점 붉은 사내', 292, 118, 58, 50, { fac: 'tavern', roles: ['tavern'] }),
      B('warehouse', '창고', 116, 116, 80, 52, { fac: 'warehouse', roles: ['work'] }),
      B('shop', '잡화 상점', 24, 122, 72, 48, { fac: 'shop', roles: ['shop'] }),
      B('market', '생선 시장', 112, 196, 98, 50, { fac: 'market', roles: ['market'] }),
      B('guild', '길드', 228, 196, 70, 48, { fac: 'guild', roles: ['work'] }),
      B('plaza', '광장', 40, 196, 52, 46, { roles: ['plaza'] }),
      B('dock', '부두', 160, 262, 16, 62, { act: 'fish', roles: ['dock'] }),
      B('dock', '부두', 208, 262, 14, 44, { act: 'fish', roles: ['dock'] }),
      B('boat', '배', 42, 286, 64, 34, { act: 'goSea', roles: ['dock'] }),
      B('boat', '배', 250, 292, 66, 34, { act: 'goSea', roles: ['dock'] }),
      B('warehouse', '소금 창고', 296, 200, 56, 46, { fac: 'tradeoffice', roles: ['work'] })
    ];
    m.d = [
      D('net', 60, 250, 40, 16), D('net', 270, 252, 36, 14), D('crates', 196, 246, 18, 14),
      D('crates', 226, 248, 14, 12), D('rock', 12, 246, 18, 10), D('boat', 316, 288, 42, 26),
      D('rock', 330, 176, 20, 12), D('crates', 100, 250, 16, 12), D('pine', 6, 190, 20, 30)
    ];
    return m;
  };

  /* 왕도 아르덴 */
  LAYOUT.capital = function (r) {
    var m = L();
    m.road = ['M180,340 L180,112 M120,172 L250,172 M120,244 L250,244'];
    m.b = [
      B('palace', '왕궁', 84, 20, 192, 84, { act: 'palace', roles: ['palace'] }),
      B('gate', '성문', 154, 296, 52, 38, { go: 'map', roles: ['gate'] }),
      B('temple', '대신전', 10, 106, 86, 60, { fac: 'temple', roles: ['temple'] }),
      B('market', '대시장', 100, 104, 62, 58, { fac: 'market', roles: ['market'] }),
      B('inn', '여관', 206, 104, 68, 54, { fac: 'inn', roles: ['inn', 'home'] }),
      B('library', '도서관', 284, 104, 66, 54, { fac: 'library', roles: ['work'] }),
      B('prison', '감옥', 10, 178, 76, 50, { fac: 'prison', roles: ['work'] }),
      B('school', '학교', 96, 180, 62, 48, { fac: 'school', roles: ['work'] }),
      B('auction', '경매소', 206, 178, 66, 48, { fac: 'auction', roles: ['work'] }),
      B('guild', '길드', 282, 178, 68, 50, { fac: 'guild', roles: ['work'] }),
      B('barracks', '경비대', 10, 250, 80, 48, { fac: 'guardhouse', roles: ['work'] }),
      B('embassy', '대사관', 98, 250, 64, 48, { fac: 'embassy', roles: ['work'] }),
      B('smithy', '대장간', 206, 248, 66, 50, { fac: 'smithy', roles: ['smithy'] }),
      B('warehouse', '무기고', 284, 248, 66, 46, { fac: 'armory', roles: ['work'] }),
      B('plaza', '분수 광장', 156, 190, 46, 44, { roles: ['plaza'] }),
      B('well', '우물', 122, 246, 22, 22, { roles: ['well'] })
    ];
    m.d = [
      D('tree', 12, 66, 26, 32), D('tree', 320, 64, 26, 32), D('crates', 172, 232, 14, 12),
      D('crates', 92, 232, 16, 12), D('fence', 60, 96, 20, 8), D('tree', 44, 232, 20, 26)
    ];
    return m;
  };

  /* 잿불 골짜기: 내 영지 */
  LAYOUT.domain = function (r) {
    var m = L();
    m.road = ['M180,340 L180,272 M180,262 L180,190 M120,220 L250,220'];
    m.b = [
      B('keep', '영주 성', 108, 24, 144, 92, { act: 'keep', roles: ['palace'] }),
      B('gate', '성문', 154, 300, 52, 34, { go: 'map', roles: ['gate'] }),
      B('smithy', '대장간', 232, 128, 84, 56, { fac: 'smithy', roles: ['smithy'] }),
      B('house', '집', 24, 132, 48, 42, { roles: ['home'] }),
      B('market', '장터', 84, 200, 96, 52, { fac: 'market', roles: ['market'] }),
      B('barracks', '병영', 196, 202, 84, 52, { fac: 'barracks', roles: ['work'] }),
      B('house', '집', 292, 132, 44, 40, { roles: ['home'] }),
      B('warehouse', '창고', 296, 206, 56, 46, { fac: 'warehouse', roles: ['work'] }),
      B('field', '밭', 44, 264, 92, 40, { act: 'gather', arg: 'food', roles: ['field'] }),
      B('plaza', '광장', 152, 268, 44, 38, { roles: ['plaza'] }),
      B('quarry', '채석장', 248, 276, 60, 44, { act: 'gather', arg: 'stone', roles: ['work'] }),
      B('shrine', '사당', 20, 40, 66, 52, { fac: 'shrine', roles: ['temple'] })
    ];
    m.d = [D('rock', 176, 128, 16, 10), D('crates', 44, 240, 16, 12), D('fence', 206, 190, 60, 10), D('tree', 6, 108, 22, 28), D('tree', 336, 92, 22, 26)];
    return m;
  };

  /* 바위 협곡: 광산 마을 */
  LAYOUT.canyon = function (r) {
    var m = L();
    m.road = ['M180,340 L180,270 L180,180 M120,180 L250,180 M180,150 L180,104'];
    m.b = [
      B('mine', '광산 입구', 148, 30, 66, 54, { act: 'gather', arg: 'ore', roles: ['work'] }),
      B('smelter', '제련소', 244, 78, 76, 56, { fac: 'smelter', roles: ['work'] }),
      B('inn', '여관 쇳물집', 52, 40, 80, 56, { fac: 'inn', roles: ['inn', 'home'] }),
      B('forge', '대장간', 268, 148, 74, 52, { fac: 'smithy', roles: ['smithy'] }),
      B('shop', '잡화 상점', 148, 150, 60, 46, { fac: 'shop', roles: ['shop'] }),
      B('house', '집', 44, 130, 46, 40, { roles: ['home'] }),
      B('quarry', '채석장', 34, 196, 74, 54, { act: 'gather', arg: 'stone', roles: ['work'] }),
      B('market', '장터', 130, 214, 76, 46, { fac: 'market', roles: ['market'] }),
      B('house', '집', 226, 216, 46, 40, { roles: ['home'] }),
      B('house', '집', 286, 216, 44, 38, { roles: ['home'] }),
      B('guild', '길드', 34, 268, 70, 46, { fac: 'guild', roles: ['work'] }),
      B('plaza', '광장', 148, 282, 44, 36, { roles: ['plaza'] }),
      B('bridge', '나무다리', 236, 288, 56, 16, { roles: ['work'] })
    ];
    m.d = [D('rock', 6, 6, 26, 60, { k2: .9 }), D('rock', 330, 6, 26, 60, { k2: .8 }), D('rock', 8, 240, 20, 30), D('rock', 300, 290, 26, 22), D('crates', 96, 120, 16, 12), D('fence', 250, 108, 40, 8)];
    return m;
  };

  /* 얼음 봉우리: 산중 마을 */
  LAYOUT.peaks = function (r) {
    var m = L();
    m.road = ['M180,340 L180,250 L180,180 M110,196 L250,196'];
    m.b = [
      B('inn', '여관 눈길', 56, 96, 82, 56, { fac: 'inn', roles: ['inn', 'home'] }),
      B('smithy', '대장간', 236, 108, 80, 54, { fac: 'smithy', roles: ['smithy'] }),
      B('shop', '잡화 상점', 156, 152, 62, 46, { fac: 'shop', roles: ['shop'] }),
      B('house', '집', 32, 190, 50, 42, { roles: ['home'] }),
      B('house', '집', 100, 214, 48, 40, { roles: ['home'] }),
      B('house', '집', 226, 196, 50, 42, { roles: ['home'] }),
      B('house', '집', 288, 214, 46, 38, { roles: ['home'] }),
      B('shrine', '사당', 270, 36, 66, 52, { fac: 'shrine', roles: ['temple'] }),
      B('market', '장터', 132, 264, 78, 44, { fac: 'market', roles: ['market'] }),
      B('plaza', '광장', 46, 268, 46, 38, { roles: ['plaza'] }),
      B('gate', '고갯길', 158, 302, 50, 32, { go: 'map', roles: ['gate'] }),
      B('field', '밭', 232, 262, 66, 34, { act: 'gather', arg: 'herb', roles: ['field'] })
    ];
    m.d = [D('pine', 6, 20, 26, 44), D('pine', 40, 40, 28, 48), D('pine', 330, 84, 24, 40), D('pine', 300, 262, 26, 42), D('pine', 96, 168, 24, 38), D('rock', 122, 118, 20, 12), D('rock', 216, 256, 18, 10)];
    return m;
  };

  /* 달빛 해안: 어촌 */
  LAYOUT.coast = function (r) {
    var m = L();
    m.water = 'M258,0 L360,0 L360,340 L300,340 Q292,280 312,220 Q326,150 288,90 Q272,40 258,0 Z';
    m.road = ['M118,340 L118,250 L118,180 M60,196 L230,196'];
    m.b = [
      B('house', '집', 34, 60, 56, 46, { roles: ['home'], stilts: 1 }),
      B('house', '집', 108, 58, 54, 44, { roles: ['home'], stilts: 1 }),
      B('inn', '여관 달빛', 60, 152, 82, 54, { fac: 'inn', roles: ['inn', 'home'] }),
      B('shop', '잡화 상점', 158, 150, 64, 48, { fac: 'shop', roles: ['shop'] }),
      B('shrine', '사당', 240, 108, 62, 50, { fac: 'shrine', roles: ['temple'] }),
      B('market', '생선 장터', 140, 236, 86, 48, { fac: 'market', roles: ['market'] }),
      B('boat', '배', 40, 268, 66, 34, { act: 'fish', roles: ['dock'] }),
      B('boat', '배', 168, 292, 60, 30, { act: 'fish', roles: ['dock'] }),
      B('dock', '부두', 268, 250, 14, 56, { act: 'fish', roles: ['dock'] }),
      B('plaza', '광장', 236, 180, 44, 38, { roles: ['plaza'] }),
      B('gate', '해안길', 92, 306, 46, 30, { go: 'map', roles: ['gate'] }),
      B('warehouse', '건어물 창고', 34, 224, 68, 48, { fac: 'warehouse', roles: ['work'] })
    ];
    m.d = [D('net', 150, 208, 40, 16), D('net', 250, 132, 34, 14), D('rock', 286, 316, 22, 12), D('rock', 320, 196, 18, 12), D('boat', 300, 300, 44, 26), D('grave', 206, 74, 8, 16), D('grave', 218, 78, 8, 16), D('rock', 20, 124, 16, 10)];
    return m;
  };

  /* 검은 성채: 무법 도시 */
  LAYOUT.fortress = function (r) {
    var m = L();
    m.road = ['M180,340 L180,240 M100,240 L260,240 M180,232 L180,150'];
    m.wall = [[24, 96, 312, 14]];
    m.b = [
      B('keep', '성주 성', 108, 20, 144, 84, { act: 'keep', roles: ['palace'] }),
      B('gate', '성문', 158, 88, 46, 32, { act: 'goLawless', roles: ['gate'] }),
      B('smithy', '대장간', 232, 140, 78, 52, { fac: 'smithy', roles: ['smithy'] }),
      B('tavern', '주점 검은 깃', 24, 140, 72, 50, { fac: 'tavern', roles: ['tavern'] }),
      B('shop', '무기 상점', 118, 148, 62, 46, { fac: 'armory', roles: ['shop'] }),
      B('shack', '판잣집', 26, 208, 54, 40, { roles: ['home'], act: 'tmShack' }),
      B('shack', '판잣집', 90, 202, 50, 38, { roles: ['home'], act: 'tmShack' }),
      B('stall', '노점', 146, 196, 44, 34, { act: 'goContra', roles: ['market'] }),
      B('stall', '노점', 198, 198, 42, 32, { act: 'goContra', roles: ['market'] }),
      B('tent', '천막', 250, 202, 50, 38, { roles: ['home'], act: 'tmShack' }),
      B('brazier', '모닥불', 300, 236, 36, 34, { act: 'tmFire', roles: ['plaza'] }),
      B('shack', '판잣집', 46, 264, 52, 38, { roles: ['home'], act: 'tmShack' }),
      B('market', '무법 장터', 118, 258, 80, 44, { fac: 'market', roles: ['market'] }),
      B('shack', '판잣집', 226, 266, 48, 36, { roles: ['home'], act: 'tmShack' }),
      B('shack', '판잣집', 292, 268, 46, 34, { roles: ['home'], act: 'tmShack' }),
      B('gate', '길', 158, 312, 44, 26, { go: 'map', roles: ['gate'] })
    ];
    m.d = [D('crates', 104, 246, 14, 12), D('rock', 6, 116, 16, 10), D('rock', 338, 150, 16, 10), D('grave', 20, 292, 8, 16), D('grave', 34, 296, 8, 16)];
    return m;
  };

  /* 잿불 신전: 신정국 */
  LAYOUT.temple = function (r) {
    var m = L();
    m.road = ['M180,340 L180,240 L180,150 M120,240 L240,240 M180,150 L180,118'];
    m.b = [
      B('temple', '큰 신전', 96, 26, 168, 92, { fac: 'temple', roles: ['temple'] }),
      B('brazier', '영원한 불', 160, 126, 40, 36, { act: 'prayNow', roles: ['plaza'] }),
      B('shrine', '사당', 22, 128, 66, 52, { fac: 'shrine', roles: ['temple'] }),
      B('healer', '치유소', 272, 126, 66, 52, { fac: 'healer', roles: ['temple'] }),
      B('tent', '순례자 천막', 240, 196, 54, 40, { roles: ['home'], c: '#9a7a52' }),
      B('tent', '순례자 천막', 30, 196, 54, 40, { roles: ['home'], c: '#8a6a4a' }),
      B('stall', '제물 노점', 96, 196, 40, 34, { act: 'goFaith', roles: ['market'] }),
      B('stall', '향 노점', 148, 196, 38, 32, { act: 'goFaith', roles: ['market'] }),
      B('house', '신전지기 집', 62, 262, 58, 44, { roles: ['home'] }),
      B('house', '촛불지기 집', 138, 266, 56, 42, { roles: ['home'] }),
      B('house', '경비 초소', 216, 266, 56, 42, { fac: 'guardhouse', roles: ['work'] }),
      B('plaza', '제단 광장', 104, 306, 46, 30, { roles: ['plaza'] }),
      B('gate', '신전 길', 296, 268, 46, 40, { go: 'map', roles: ['gate'] })
    ];
    m.d = [D('brazier', 30, 250, 22, 20), D('brazier', 300, 190, 22, 20), D('fence', 90, 300, 40, 8), D('rock', 8, 190, 14, 10)];
    return m;
  };

  /* 옛 유적: 폐허 마을 */
  LAYOUT.ruins = function (r) {
    var m = L();
    m.road = ['M180,340 L180,250 L180,170 M110,196 L250,196'];
    m.b = [
      B('ruin', '무너진 집', 44, 60, 72, 54, { roles: ['home'], act: 'tmRuin' }),
      B('ruin', '무너진 집', 148, 52, 76, 56, { roles: ['home'], act: 'tmRuin' }),
      B('columns', '돌기둥', 246, 48, 90, 60, { act: 'tmRuin', roles: ['temple'] }),
      B('ruin', '무너진 신전', 40, 148, 78, 54, { roles: ['temple'], act: 'tmRuin' }),
      B('tent', '탐사꾼 천막', 136, 140, 56, 42, { roles: ['home'], c: '#7a6a4e' }),
      B('stall', '유물 노점', 212, 140, 44, 36, { act: 'goShop', roles: ['market'] }),
      B('ruin', '무너진 집', 272, 132, 70, 54, { roles: ['home'], act: 'tmRuin' }),
      B('columns', '돌기둥', 44, 226, 80, 52, { act: 'tmRuin', roles: ['work'] }),
      B('grave', '무덤', 140, 226, 10, 20, { act: 'tmRuin', roles: ['work'] }),
      B('grave', '무덤', 158, 230, 10, 20, { act: 'tmRuin', roles: ['work'] }),
      B('brazier', '탐사꾼 불', 196, 238, 32, 30, { act: 'tmFire', roles: ['plaza'] }),
      B('ruin', '무너진 문', 246, 226, 72, 50, { roles: ['gate'], act: 'goMap' }),
      B('field', '잡초 밭', 40, 290, 90, 34, { act: 'gather', arg: 'herb', roles: ['field'] }),
      B('monster', '유적지기', 296, 296, 34, 30, { act: 'fightHere', roles: ['monster'] })
    ];
    m.d = [D('grave', 120, 100, 8, 16), D('grave', 132, 104, 8, 16), D('rock', 8, 208, 18, 12), D('rock', 300, 190, 30, 14), D('tree', 320, 200, 26, 30)];
    return m;
  };

  /* 안개 숲: 숲속 은거지 */
  LAYOUT.forest = function (r) {
    var m = L();
    m.road = ['M180,340 L176,270 L182,196 M120,232 L250,228 M182,196 L186,140'];
    m.b = [
      B('house', '숯막', 44, 66, 58, 46, { roles: ['home', 'work'], roof: '#4a3a28' }),
      B('house', '숯막', 128, 54, 54, 44, { roles: ['home'], roof: '#4a3a28' }),
      B('smelter', '숯가마', 216, 62, 62, 50, { act: 'gather', arg: 'wood', roles: ['work'] }),
      B('house', '오두막', 44, 148, 52, 42, { roles: ['home'], roof: '#44382a' }),
      B('shop', '은거지 상점', 128, 146, 64, 46, { fac: 'shop', roles: ['shop'] }),
      B('house', '오두막', 232, 148, 54, 42, { roles: ['home'], roof: '#44382a' }),
      B('field', '약초밭', 40, 220, 78, 44, { act: 'gather', arg: 'herb', roles: ['field'] }),
      B('plaza', '숯터', 146, 226, 44, 36, { roles: ['plaza'] }),
      B('field', '벌목터', 224, 222, 82, 40, { act: 'gather', arg: 'wood', roles: ['work'] }),
      B('house', '은자의 집', 286, 288, 56, 40, { roles: ['home'], roof: '#3e3428' }),
      B('tent', '사냥꾼 천막', 132, 284, 52, 38, { roles: ['home'], c: '#5a4a32' }),
      B('gate', '숲길', 68, 296, 46, 30, { go: 'map', roles: ['gate'] })
    ];
    m.d = [D('pine', 6, 40, 28, 46), D('pine', 92, 20, 26, 42), D('pine', 300, 30, 28, 44), D('pine', 330, 110, 24, 40), D('pine', 12, 108, 24, 38), D('tree', 200, 110, 28, 34), D('pine', 208, 288, 26, 40), D('pine', 260, 190, 22, 34)];
    return m;
  };

  function layoutOf(id) {
    if (!LAYOUT[id] && !window.tmPicLayout) return null;
    if (window.tmPicLayout) {
      var mp = window.tmPicLayout(id);
      if (mp) {
        mp.type = id; mp.name = (window.NAT && window.NAT.eastPlace(id)) ? window.NAT.townName(id) : ((REG[id] && REG[id].name) || id);
        mp.b.forEach(function (b, i) { b.key = 'b' + i; if (window.NAT) { var nb = window.NAT.bname(b.n, id); if (nb) b.n = nb; } });
        return mp;
      }
    }
    var seed = nhash(id + '|' + (G.season || '봄') + '|' + Math.floor(((G.town && G.town.visit) || 0) / 30));
    var m = LAYOUT[id](rngOf(seed));
    m.type = id;
    m.name = (REG[id] && REG[id].name) || id;
    m.b.forEach(function (b, i) { b.key = 'b' + i; if (window.NAT) { var nb2 = window.NAT.bname(b.n, id); if (nb2) b.n = nb2; } });
    return m;
  }

  /* ── 사람 ─────────────────────────────────── */
  var SUR = ['김', '이', '박', '최', '정', '강', '조', '윤', '장', '임', '한', '오', '서', '신', '권', '황', '안', '송', '전', '홍'];
  var GIV = ['돌이', '순이', '만복', '덕수', '영자', '말순', '철수', '금례', '상돌', '복순', '재석', '미란', '동식', '옥분', '기철', '순임', '병구', '정례', '태식', '화심', '봉수', '금순', '창수', '영숙', '두식', '말자', '성복', '연이', '갑수', '춘자'];
  var CAST = {
    village: [['여관 주인', 1, 'inn'], ['대장장이', 1, 'smithy'], ['상인', 1, 'shop'], ['농부', 0, 'field'], ['농부', 0, 'field'], ['경비병', 0, 'gate'], ['아이', 0, 'plaza'], ['거지', 0, 'plaza'], ['약초꾼', 0, 'field']],
    capital: [['상인', 1, 'market'], ['여관 주인', 1, 'inn'], ['대장장이', 1, 'smithy'], ['사제', 0, 'temple'], ['경비병', 0, 'plaza'], ['서기', 0, 'work'], ['거지', 0, 'plaza'], ['아이', 0, 'plaza'], ['사서', 0, 'work']],
    port: [['어부', 0, 'dock'], ['상인', 1, 'shop'], ['여관 주인', 1, 'inn'], ['뱃사공', 0, 'dock'], ['대장장이', 1, 'smithy'], ['경비병', 0, 'plaza'], ['아이', 0, 'plaza'], ['거지', 0, 'plaza']],
    domain: [['대장장이', 1, 'smithy'], ['상인', 1, 'market'], ['농부', 0, 'field'], ['병사', 0, 'work'], ['사제', 0, 'temple'], ['경비병', 0, 'gate'], ['아이', 0, 'plaza']],
    village2: [['농부', 0, 'field'], ['상인', 1, 'shop'], ['여관 주인', 1, 'inn'], ['경비병', 0, 'gate'], ['아이', 0, 'plaza']],
    canyon: [['광부', 0, 'work'], ['광부', 0, 'work'], ['대장장이', 1, 'smithy'], ['상인', 1, 'shop'], ['경비병', 0, 'plaza'], ['거지', 0, 'plaza'], ['약초꾼', 0, 'field'], ['짐꾼', 0, 'work']],
    peaks: [['사냥꾼', 0, 'field'], ['여관 주인', 1, 'inn'], ['대장장이', 1, 'smithy'], ['나무꾼', 0, 'field'], ['순례자', 0, 'temple'], ['경비병', 0, 'gate'], ['상인', 1, 'shop']],
    coast: [['어부', 0, 'dock'], ['뱃사공', 0, 'dock'], ['생선 장수', 1, 'market'], ['그물 수선공', 0, 'dock'], ['등대지기', 0, 'temple'], ['상인', 1, 'shop'], ['거지', 0, 'plaza']],
    fortress: [['경비병', 0, 'gate'], ['대장장이', 1, 'smithy'], ['무기 상인', 1, 'shop'], ['용병', 0, 'plaza'], ['거지', 0, 'plaza'], ['사제', 0, 'temple'], ['밀수꾼', 0, 'market']],
    temple: [['사제', 0, 'temple'], ['순례자', 0, 'temple'], ['신전지기', 0, 'temple'], ['촛불지기', 0, 'temple'], ['거지', 0, 'plaza'], ['경비병', 0, 'gate'], ['제물 장수', 1, 'market']],
    ruins: [['유물 사냥꾼', 0, 'work'], ['유물 사냥꾼', 0, 'work'], ['상인', 1, 'market'], ['학자', 0, 'temple'], ['경비병', 0, 'plaza'], ['거지', 0, 'plaza']],
    forest: [['숯쟁이', 0, 'work'], ['약초꾼', 0, 'field'], ['나무꾼', 0, 'work'], ['사냥꾼', 0, 'field'], ['은둔자', 0, 'home'], ['상인', 1, 'shop']]
  };
  function castOf(id) {
    if (!G.tmcast) G.tmcast = {};
    if (G.tmcast[id] && G.tmcast[id].length) return G.tmcast[id];
    var list = CAST[id] || CAST.village2, r = rngOf(nhash('cast|' + id)), out = [];
    for (var i = 0; i < list.length; i++) {
      var nm;
      do { nm = SUR[Math.floor(r() * SUR.length)] + GIV[Math.floor(r() * GIV.length)]; }
      while (out.some(function (x) { return x.name === nm; }));
      out.push({ id: 'tc' + i, name: nm, job: list[i][0], shop: list[i][1], spot: list[i][2] });
    }
    G.tmcast[id] = out;
    return out;
  }
  function roleOfPlace(p, n) {
    if (!p) return 'plaza';
    if (p.indexOf('집') === 0) return p === '집' ? 'home' : 'homeout';
    if (p === '식탁') return 'tavern';
    if (p === '주점') return 'tavern';
    if (p === '시장 거리' || p === '시장') return 'market';
    if (p === '부엌') return 'tavern';
    if (p === '밭') return 'field';
    if (p === '부두') return 'dock';
    if (p === '대장간') return 'smithy';
    if (p === '가게' || p === '닫힌 가게 앞') return 'shop';
    if (p === '광장') return 'plaza';
    if (p === '축제 거리') return 'plaza';
    if (p === '일터') {
      var jb = n && n.job ? n.job : '';
      if (/대장장이|갑옷장이|무기/.test(jb)) return 'smithy';
      if (/상인|잡화|생선|소금|곡물/.test(jb)) return 'market';
      if (/어부|선원|조타수|뱃사공|등대/.test(jb)) return 'dock';
      if (/농부|소작|머슴|목동|약초|나무꾼/.test(jb)) return 'field';
      return 'work';
    }
    return 'plaza';
  }
  function castRole(p) {
    var h = G.hour;
    if (h < 5) return 'home';
    if (h < 7) return 'homeout';
    if (h < 12) return p.spot || 'work';
    if (h < 13) return 'tavern';
    if (h < 18) return p.spot || 'work';
    if (h < 20) return 'market';
    if (h < 23) return 'tavern';
    return 'home';
  }
  function anchorsFor(m, role) {
    var out = [], chain = {
      home: ['home', 'house', 'plaza'], homeout: ['home', 'house', 'plaza'],
      work: ['work', 'smithy', 'market', 'plaza'], smithy: ['smithy', 'work', 'market', 'plaza'],
      shop: ['shop', 'market', 'plaza'], market: ['market', 'shop', 'plaza'],
      tavern: ['tavern', 'inn', 'plaza'], inn: ['inn', 'tavern', 'plaza'],
      temple: ['temple', 'plaza'], plaza: ['plaza', 'market', 'gate'], dock: ['dock', 'market', 'plaza'],
      field: ['field', 'plaza'], gate: ['gate', 'plaza'], palace: ['palace', 'keep', 'gate', 'plaza']
    }[role] || ['plaza'];
    for (var c = 0; c < chain.length && !out.length; c++) {
      var want = chain[c];
      m.b.forEach(function (b) {
        var rs = b.roles || (b.role ? [b.role] : []);
        if (rs.indexOf(want) >= 0) out.push({ x: b.x + b.w / 2, y: b.y + b.h + 2, f: b });
      });
    }
    if (!out.length) out.push({ x: MW / 2, y: MH / 2 + 20 });
    return out;
  }
  function peopleFor(id, m) {
    var out = [], used = [];
    function add(p) {
      if (!p) return;
      var role = p.role;
      if (role === 'home') return;
      var a = anchorsFor(m, role), k = nhash(p.id + role) % a.length;
      var base = a[k], slot = nhash(p.id) % 5;
      var offs = [[-26, 4], [26, 6], [4, 14], [-34, 16], [34, 18], [0, 22], [-16, 26], [18, 26]];
      var px = base.x + offs[slot][0], py = base.y + offs[slot][1];
      for (var t = 0; t < 6; t++) {
        var clash = false;
        for (var i = 0; i < used.length; i++) if (Math.abs(used[i][0] - px) < 26 && Math.abs(used[i][1] - py) < 26) clash = true;
        if (!clash) break;
        px = base.x + (t % 2 ? 1 : -1) * (18 + t * 6); py = base.y + (t > 2 ? 8 : 0);
      }
      px = cl(px, 20, MW - 20); py = cl(py, 54, MH - 30);
      used.push([px, py]);
      p.x = px; p.y = py;
      out.push(p);
    }
    var h = G.hour, npcList = [];
    if (window.npcsIn) {
      var list = npcsIn(id) || [];
      for (var i = 0; i < list.length; i++) {
        var n = list[i];
        npcList.push({ id: n.id, name: n.name, job: (window.NAT ? window.NAT.job(n.job, id) : n.job), shop: n.shop ? 1 : 0, role: roleOfPlace(npcPlace(n), n), kind: 'npc' });
      }
      npcList.sort(function (a, b) { return (nhash(a.id + '|' + G.day) % 97) - (nhash(b.id + '|' + G.day) % 97); });
    }
    if (!npcList.length) {
      var cast = castOf(id);
      for (var j = 0; j < cast.length; j++) {
        var c = cast[j];
        npcList.push({ id: c.id, name: c.name, job: (window.NAT && window.NAT.eastPlace(id) ? window.NAT.job(c.job, id) : c.job), shop: c.shop, role: castRole(c), kind: 'cast', line: c.line });
      }
    }
    var merchants = npcList.filter(function (x) { return x.shop && x.role !== 'home'; });
    var others = npcList.filter(function (x) { return !x.shop && x.role !== 'home'; });
    var pick2 = merchants.slice(0, 2).concat(others);
    // 광장·우물가에 서성이는 사람들
    var plazaP = npcList.filter(function (x) { return x.role === 'plaza' || x.role === 'market'; });
    for (var pz = 0; pz < 3 && plazaP.length; pz++) if (pick2.indexOf(plazaP[pz]) < 0) pick2.push(plazaP[pz]);
    var cal2 = window.lifeCalendar ? lifeCalendar(G.day) : {};
    var boom = (cal2.market || cal2.festival) ? 3 : 0;
    if (boom && npcList.length) pick2 = pick2.concat(npcList.filter(function (x) { return pick2.indexOf(x) < 0; }).slice(0, boom));
    if (G.weather === '비') pick2 = pick2.slice(0, Math.max(3, pick2.length - 3));
    for (var k = 0; k < pick2.length && out.length < 11; k++) add(pick2[k]);
    return out;
  }

  /* ── 그리기: 한 장 ─────────────────────────── */
  function svgOpen(vb, cls) {
    return '<svg class="tmmap ' + (cls || '') + '" viewBox="' + vb + '" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" role="img">';
  }
  function viewBox() {
    var z = UI.tmZoom || 1, vw = MW / z, vh = MH / z;
    var cx = cl(MW / 2 + (UI.tmPanX || 0), vw / 2, MW - vw / 2);
    var cy = cl(MH / 2 + (UI.tmPanY || 0), vh / 2, MH - vh / 2);
    return [cx - vw / 2, cy - vh / 2, vw, vh].map(r1).join(' ');
  }
  /* 걷고 있는 사람의 자리를 살아 있는 상태에서 가져온다 */
  function applyWalkPos(ppl) {
    try {
      if (window.LV && LV.seed) LV.seed(ppl);
      var S = (window.LV && LV.walkers && LV.walkers().npc) ? LV.walkers().npc[G.place] : null;
      if (!S) return;
      ppl.forEach(function (p) {
        var w = S[p.id]; if (!w) return;
        if (w.inside) { p.hide = 1; return; }
        p.x = w.x; p.y = w.y;
      });
    } catch (e) { }
  }
  function drawMap(id) {    var m = layoutOf(id); if (!m) return '';
    var band = bandNow();
    NIGHT = band === 'night';
    SNOW = WX === '눈';
    PAL = makePal(id, band);
    var cal = window.lifeCalendar ? lifeCalendar(G.day) : { market: false, festival: false };
    FAIRE = !!(cal.market || cal.festival); FEST = !!cal.festival;
    var rnd = rngOf(nhash(id + '#' + G.day));
    var out = '';
    out += svgOpen(viewBox());
    if (m.pic) {
      out += '<image href="' + m.pic + '" x="0" y="0" width="' + MW + '" height="' + MH + '" preserveAspectRatio="xMidYMid slice" style="filter:' + (m.picFilter || 'none') + '"/>';
      out += '<rect x="0" y="0" width="' + MW + '" height="' + MH + '" fill="' + (NIGHT ? 'rgba(10,14,30,.42)' : 'rgba(0,0,0,0)') + '"/>';
      out += '<rect class="twfloor" x="0" y="0" width="' + MW + '" height="' + MH + '" fill="rgba(0,0,0,.001)" onclick="A(\'twTapFloor\',event)"/>';
      m.b.forEach(function (b) {
        var hx2 = b.x - 5, hy2 = b.y - 8, hw = b.w + 10, hh = b.h + 24;
        if (hw < 48) { hx2 = b.x + b.w / 2 - 24; hw = 48; }
        if (hh < 52) { hy2 = b.y + b.h / 2 - 26; hh = 52; }
        out += '<rect class="tmhit" x="' + r1(hx2) + '" y="' + r1(hy2) + '" width="' + r1(hw) + '" height="' + r1(hh) + '" rx="6" onclick="A(\'tmTap\',\'' + es(b.key) + '\')"/>';
      });
      var ppl2 = peopleFor(id, m);
      applyWalkPos(ppl2);
      ppl2.forEach(function (p, idx) { if (!p.hide) out += drawPerson(p, idx); });
      var me2 = tmMePos(m);
      out += (window.tmWalkFigure ? window.tmWalkFigure(me2.x, me2.y) : '');
      if (window.lvGuardArt) out += window.lvGuardArt();
      out += weatherFx(band);
      out += labels(m, ppl2, band);
      out += '</svg>';
      return out;
    }
    out += '<defs><linearGradient id="tmsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + shade(PAL.ground, .82) + '"/><stop offset="1" stop-color="' + PAL.ground + '"/></linearGradient></defs>';
    // 땅
    out += R(0, 0, MW, MH, 'url(#tmsky)');
    // 땅 결
    for (var i = 0; i < 7; i++) {
      out += E(spring(rnd, 20, 340), spring(rnd, 30, 330), spring(rnd, 14, 34), spring(rnd, 8, 18), PAL.ground2, 'opacity=".5"');
    }
    // 물
    if (m.water) out += PL(m.water, PAL.water, shade(PAL.water, .8), 1.2);
    if (m.water && MOTION) {
      for (var w = 0; w < 3; w++) out += PL('M' + (20 + w * 24) + ',' + (300 + w * 8) + ' q10,-4 20,0 q10,4 20,0', 'none', '#9fc4d0', 1.2, 'opacity=".25" class="tmwave"');
    }
    // 길
    m.road.forEach(function (d) {
      out += PL(d, 'none', shade(PAL.road, .82), 15, 'opacity=".9"');
      out += PL(d, 'none', PAL.road, 11, 'opacity=".95"');
    });
    // 빈 땅을 짚으면 그리로 걸어간다
    out += '<rect class="twfloor" x="0" y="0" width="' + MW + '" height="' + MH + '" fill="rgba(0,0,0,.001)" onclick="A(\'twTapFloor\',event)"/>';
    // 성벽
    (m.wall || []).forEach(function (wl) { out += drawWallBand(wl[0], wl[0] + wl[2], wl[1], wl[3]); });
    // 장식 (뒤)
    var groundKinds = { tree: 1, pine: 1, rock: 1, fence: 1, net: 1, field: 1, bridge: 1, graves: 1, cracks: 1 };
    m.d.forEach(function (d) { if (groundKinds[d.k]) out += drawOne(d); });
    // 건물: 뒤에서 앞으로 그린다
    m.b.slice().sort(function (a, b) { return (a.y + a.h) - (b.y + b.h); }).forEach(function (b) { out += drawOne(b, true); });
    // 장식 (앞)
    m.d.forEach(function (d) { if (!groundKinds[d.k]) out += drawOne(d); });
    // 사람
    var ppl = peopleFor(id, m);
    applyWalkPos(ppl);
    ppl.forEach(function (p, idx) { if (!p.hide) out += drawPerson(p, idx); });
    // 내 모습
    var me = tmMePos(m);
    if (window.tmWalkFigure) out += window.tmWalkFigure(me.x, me.y);
    else if (window.tmFigure) out += window.tmFigure(me.x, me.y, 1.02, (window.tmLook ? window.tmLook() : { cloak: '#b98a5a', head: '#e8c9a0', weapon: '#cfd6dc' }), true);
    if (window.lvGuardArt) out += window.lvGuardArt();
    // 날씨
    out += weatherFx(band);
    // 이름표: 서로 겹치지 않는 자리를 골라 단다
    out += labels(m, ppl, band);
    out += '</svg>';
    return out;
  }
  function tmMePos(m) {
    if (!G.tmAt) G.tmAt = {};
    var a = G.tmAt[G.place];
    if (a && a.x > 0) return { x: a.x, y: a.y };
    var g = null;
    m.b.forEach(function (b) { if ((b.roles || []).indexOf('gate') >= 0) g = b; });
    if (g) return { x: g.x + g.w / 2, y: g.y + g.h + 6 };
    return { x: MW / 2, y: MH - 16 };
  }
  window.tmMePos = tmMePos;
  function labelPlate(x, y, tw, fs, txt, col) {
    var w = tw + 7, h = fs + 4.6;
    var s = '<rect x="' + r1(x - w / 2) + '" y="' + r1(y - fs - 1.6) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="3.4" fill="rgba(14,10,7,.66)"/>';
    s += '<text x="' + r1(x) + '" y="' + r1(y) + '" text-anchor="middle" font-size="' + r1(fs) + '" font-weight="700" fill="' + (col || '#f8ecd4') + '" letter-spacing="-.2">' + es(txt) + '</text>';
    return s;
  }
  function labels(m, ppl, band) {
    var out = '', placed = [];
    var rects = m.b.map(function (b) { return { x: b.x - 3, y: b.y - 3, w: b.w + 6, h: b.h + 3 }; });
    function cross(a, b) { return !(a.x + a.w < b.x || b.x + b.w < a.x || a.y + a.h < b.y || b.y + b.h < a.y); }
    function free(bb, self) {
      if (bb.y < 1 || bb.y + bb.h > MH - 1) return false;
      for (var r = 0; r < rects.length; r++) { if (r !== self && cross(bb, rects[r])) return false; }
      for (var q = 0; q < placed.length; q++) { if (cross(bb, placed[q])) return false; }
      return true;
    }
    m.b.forEach(function (b, i) {
      if (!b.n) return;
      var fs = b.w < 50 ? 9.6 : (b.w < 74 ? 10.4 : 11);
      var tw = b.n.length * fs * 0.98;
      var cand = [[b.y - 5], [b.y + b.h + 14], [b.y - 17], [b.y + b.h + 26]];
      var bb = null;
      for (var c = 0; c < cand.length; c++) {
        var cx = cl(b.x + b.w / 2, tw / 2 + 5, MW - tw / 2 - 5);
        var t = { x: cx - tw / 2, y: cand[c][0] - fs, w: tw, h: fs + 4 };
        if (free(t, i)) { bb = t; break; }
      }
      if (!bb) bb = { x: cl(b.x + b.w / 2, tw / 2 + 5, MW - tw / 2 - 5) - tw / 2, y: b.y - 5 - fs, w: tw, h: fs + 4 };
      placed.push(bb);
      out += labelPlate(bb.x + tw / 2, bb.y + fs, tw, fs, b.n, b.lab || '#f8ecd4');
    });
    var meP = tmMePos(m);
    var order = ppl.map(function (p, i) { return { p: p, i: i, d: Math.hypot(p.x - meP.x, p.y - meP.y) }; })
      .sort(function (a, b) { return a.d - b.d; }).slice(0, 4).map(function (o) { return o.i; });
    ppl.forEach(function (p, pi) {
      if (order.indexOf(pi) < 0) return;
      var fs = 7.6, tw = p.name.length * fs * 0.98;
      var cand = [[p.y + 13, 0], [p.y + 13, 12], [p.y + 13, -12], [p.y - 26, 0], [p.y - 26, 14]];
      var bb = null;
      var others = ppl.filter(function (q, qi) { return qi !== pi; }).map(function (q) { return { x: q.x - 11, y: q.y - 43, w: 22, h: 46 }; });
      var own = { x: p.x - 12, y: p.y - 44, w: 24, h: 48 };
      function free2(t) {
        for (var oi = 0; oi < others.length; oi++) if (!(t.x + t.w < others[oi].x || others[oi].x + others[oi].w < t.x || t.y + t.h < others[oi].y || others[oi].y + others[oi].h < t.y)) return false;
        // 몸 위에는 이름을 얹지 않는다
        if (!(t.x + t.w < own.x || own.x + own.w < t.x || t.y + t.h < own.y || own.y + own.h < t.y)) return false;
        return true;
      }
      for (var c = 0; c < cand.length; c++) {
        var cx = cl(p.x + cand[c][1], tw / 2 + 4, MW - tw / 2 - 4);
        var t = { x: cx - tw / 2, y: cand[c][0] - fs, w: tw, h: fs + 4 };
        if (free(t, -1) && free2(t)) { bb = t; break; }
      }
      if (!bb) return;
      placed.push(bb);
      out += '<text x="' + r1(bb.x + tw / 2) + '" y="' + r1(bb.y + fs) + '" text-anchor="middle" font-size="' + fs + '" font-weight="700" fill="#ffe9c8" stroke="rgba(10,7,4,.85)" stroke-width="2.4" paint-order="stroke" letter-spacing="-.2">' + es(p.name) + '</text>';
    });
    return out;
  }
  function drawOne(o, clickable) {
    var fn = DRAW[o.k]; if (!fn) return '';
    var s = fn(o);
    if (clickable) {
      if (o.v === undefined) o.v = (2 + (o.key || 'b0').length + parseInt((o.key || 'b0').slice(1), 10)) % 3;
      var hx2 = o.x - 5, hy2 = o.y - 8, hw = o.w + 10, hh = o.h + 24;
      if (hw < 48) { hx2 = o.x + o.w / 2 - 24; hw = 48; }
      if (hh < 52) { hy2 = o.y + o.h / 2 - 26; hh = 52; }
      s += '<rect class="tmhit" x="' + r1(hx2) + '" y="' + r1(hy2) + '" width="' + r1(hw) + '" height="' + r1(hh) + '" rx="6" onclick="A(\'tmTap\',\'' + es(o.key) + '\')"/>';
      if (NIGHT && o.k !== 'brazier') s += C(o.x + o.w / 2, o.y + o.h - 6, Math.max(o.w * .34, 10), PAL.warm, 'opacity=".07"');
    }
    return s;
  }
  function drawPerson(p, idx) {
    if (window.tmPersonArt) return window.tmPersonArt(p, idx);
    var x = p.x, y = p.y;
    var col = ['#b98a5a', '#8a6a8a', '#6a8a7a', '#a06a5a', '#7a7a9a', '#9a8a4a', '#5a7a8a'][idx % 7];
    var s = E(x, y + 1.5, 6, 2.2, 'rgba(0,0,0,.4)');
    s += R(x - 2.6, y - 10, 5.2, 10, col, 'rx="2.4"');
    s += C(x, y - 12.6, 2.6, '#e8c9a0');
    s += R(x - 4, y - 9.4, 8, 2, shade(col, .8), 'rx="1"');
    s += '<rect class="tmhit" x="' + r1(x - 22) + '" y="' + r1(y - 26) + '" width="44" height="44" onclick="A(\'tmPerson\',\'' + es(p.id) + '\')"/>';
    if (NIGHT) s += C(x, y - 8, 5, PAL.warm, 'opacity=".12"');
    return s;
  }
  function weatherFx(band) {
    var s = '';
    if (WX === '비') {
      for (var i = 0; i < 22; i++) {
        var x = (i * 53 % 350) + 4, y = (i * 37 % 300) + 8;
        s += LN(x, y, x - 5, y + 13, '#bcd8e8', 1.1, 'opacity=".3" class="tmrain"');
      }
    } else if (WX === '눈') {
      for (var j = 0; j < 20; j++) {
        var x2 = (j * 61 % 348) + 6, y2 = (j * 43 % 310) + 10;
        s += C(x2, y2, 1.6 + (j % 3) * 0.5, '#eef4fa', 'opacity=".55" class="tmsnow"');
      }
    } else if (WX === '안개') {
      for (var k = 0; k < 3; k++) s += E(180, 80 + k * 90, 200, 22, '#cfd0cc', 'opacity=".07"');
    } else if (WX === '바람') {
      for (var b2 = 0; b2 < 4; b2++) s += PL('M' + (20 + b2 * 30) + ',' + (60 + b2 * 55) + ' q22,-8 44,0', 'none', '#e8e2d0', 1.2, 'opacity=".18"');
    }
    return s;
  }

  /* ── 화면 ─────────────────────────────────── */
  function seg(cur) {
    return '<div class="tmseg">' +
      ['그림 지도', '글 목록'].map(function (t) {
        return '<button class="pill ' + (cur === t ? 'gold' : '') + '" onclick="A(\'tmTab\',\'' + t + '\')">' + t + '</button>';
      }).join('') +
      '<button class="pill" onclick="A(\'tmFx\')">' + (MOTION ? '움직임 끄기' : '움직임 켜기') + '</button></div>';
  }
  function timeWord() {
    var h = G.hour;
    if (h < 5) return '한밤';
    if (h < 8) return '새벽';
    if (h < 11) return '아침';
    if (h < 14) return '한낮';
    if (h < 17) return '오후';
    if (h < 20) return '저녁';
    if (h < 23) return '밤';
    return '깊은 밤';
  }
  var BG = {
    dungeon: 'img/bg/dungeon.jpg', cave: 'img/bg/dungeon.jpg',
    village: 'img/bg/village.jpg', port: 'img/bg/harbor.jpg', forest: 'img/bg/orient-bamboo.jpg',
    canyon: 'img/bg_mine.jpg', peaks: 'img/bg/orient-temple.jpg', coast: 'img/bg/orient-bamboo.jpg',
    capital: 'img/bg_castle.jpg', domain: 'img/bg_castle.jpg', fortress: 'img/bg_castle.jpg',
    temple: 'img/bg/orient-temple.jpg', ruins: 'img/bg/orient-temple.jpg', lake: 'img/bg/orient-bamboo.jpg'
  };
  function sceneBgUrl(id) { var src = BG[id]; return src || ''; }
  function sceneBg(id, name) {
    var src = BG[id]; if (!src) return '';
    var night = (G && G.hour !== undefined) && (G.hour >= 20 || G.hour < 6);
    return '<div class="tmscene' + (night ? ' night' : '') + '"><img src="' + src + '" loading="lazy" decoding="async" alt=""><i class="far"></i><i class="near"></i>' +
      '<span>' + es(name || '') + '</span></div>';
  }
  window.tmSceneBg = sceneBg;
  function renderTownMap(sc) {
    var id = G.place, t = TYPES[id], m = layoutOf(id);
    if (!m) { go('region'); return; }
    MOTION = UI.tmMotion !== 0;
    var r = REG[id] || {}, cal = window.lifeCalendar ? lifeCalendar(G.day) : { market: 0, festival: 0 };
    var ppl = peopleFor(id, m);
    var story = curNode(), storyHere = story && story.place === id;
    var sides = SIDE.filter(function (s) { return s.place === id && (!s.showIf || cond(s.showIf)) && !(s.repeat ? false : G.seen[s.id]); });
    var hr = (G.live && G.live.rumHeard) || [];
    var html = '<div class="pad" style="padding-bottom:6px">' +
      '<div class="row between"><div class="grow"><div class="actline">' + t.scale + ' · ' + t.kind + '</div>' +
      '<h2 style="font-size:21px;color:var(--gold3);margin-top:2px">' + es(m.name) + '</h2>' +
      '<div class="small">' + G.day + '일째 ' + G.season + ' · ' + timeWord() + ' ' + G.hour + '시 · ' + G.weather +
      (cal.festival ? ' · 축제일' : cal.market ? ' · 장날' : '') + '</div></div>' +
      '<div class="small" style="text-align:right">사람 ' + ppl.length + '명<br>시설 ' + m.b.filter(function (b) { return b.fac || b.go || b.act; }).length + '곳</div></div>' +
      '</div>' +
      '</div>' + '<div class="tmthin" style="background-image:url(' + (sceneBgUrl(id)) + ')"></div>' + '<div class="pad" style="padding-top:3px">' +
      seg(UI.tmTab || '그림 지도') +
      (storyHere ? '<div class="pad" style="padding:6px 0 0"><button class="btn gold wide" onclick="go(\'story\')">이야기가 여기서 이어진다 · ' + es(story.title) + '</button></div>' : '') +
      (sides.length ? '<div class="grid2" style="padding:6px 14px 0">' + sides.slice(0, 2).map(function (s) { return '<button class="btn sm" onclick="enterStory(\'' + s.id + '\',{side:1})">곁길 · ' + es(s.title) + '</button>'; }).join('') + '</div>' : '') +
      '<div class="tmwrap' + (MOTION ? '' : ' tmnofx') + '">' +
      '<div id="tmMap">' + drawMap(id) + '</div>' +
      '</div>' +
      '<div class="tmctrl">' +
      '<button onclick="A(\'tmZoom\',1)">확대</button>' +
      '<button onclick="A(\'tmZoom\',-1)">축소</button>' +
      '<button onclick="A(\'tmZoom\',0)">전체 보기</button>' +
      '<span class="small">' + (Math.round((UI.tmZoom || 1) * 10) / 10) + '배</span>' +
      '</div>' +
      '<div class="small" style="padding:6px 14px 0">건물이나 사람을 손가락으로 짚으면 그리로 들어간다. 이름표를 짚어도 열린다.</div>' +
      '<div class="pad" style="padding-top:8px">' +
      '<div class="sechead"><span>지도 위의 사람 ' + ppl.length + '</span></div>' +
      '<div class="tmpeople">' + ppl.map(function (p) {
        return '<button class="tmchip" onclick="A(\'tmPerson\',\'' + p.id + '\')">' + (p.shop ? '상인 · ' : '') + es(p.name) + '<i>' + es(p.job) + '</i></button>';
      }).join('') + '</div>' +
      (ppl.length ? '' : '<div class="small">' + (NIGHT || bandNow() === 'night' ? '밤이라 사람들이 집으로 들어갔다.' : '지금은 거리에 사람이 드물다.') + '</div>') +
      '<div class="grid2 mt10"><button class="btn" onclick="go(\'village\')">마을 사람들</button><button class="btn" onclick="go(\'facilities\')">시설 둘러보기</button></div>' +
      '<div class="grid2 mt6"><button class="btn" onclick="go(\'map\')">큰 지도</button><button class="btn" onclick="A(\'tmTravel\')">길 떠나기</button></div>' +
      (hr.length ? '<div class="card mt10"><h3>요즘 마을</h3><div class="small">' + es(hr[hr.length - 1].text) + '</div></div>' : '') +
      ((r.gathers && Object.keys(r.gathers).length) || (r.fish && r.fish.length) || (r.hunts && r.hunts.length) || (r.mobs && r.mobs.length) ?
        '<div class="card mt10"><h3>이 마을에서 할 수 있는 일</h3><div class="grid2 mt6">' +
        '<button class="btn sm" onclick="go(\'hunt\')">사냥</button>' +
        (r.mobs && r.mobs.length ? '<button class="btn sm" onclick="go(\'fight\')">모험</button>' : '') +
        (r.fish && r.fish.length ? '<button class="btn sm" onclick="go(\'fish\')">낚시</button>' : '') +
        (r.wild && r.wild.length ? '<button class="btn sm" onclick="go(\'tame\')">야생 동물</button>' : '') +
        '<button class="btn sm" onclick="go(\'board\')">의뢰 게시판</button>' +
        '<button class="btn sm" onclick="A(\'towerEnter\',1)">시련의 탑</button>' +
        '</div></div>' : '') +
      '</div></div>';
    sc.innerHTML = html;
  }

  /* ── 동작 ─────────────────────────────────── */
  function findB(key) {
    var m = layoutOf(G.place); if (!m) return null;
    for (var i = 0; i < m.b.length; i++) if (m.b[i].key === key) return m.b[i];
    return null;
  }

  ACT.tmTab = function (t) { UI.tmTab = t; if (G && G.settings) G.settings.mapOn = (t === '그림 지도') ? 1 : 0; render(); };
  ACT.tmFx = function () { UI.tmMotion = (UI.tmMotion === 0) ? 1 : 0; MOTION = !!UI.tmMotion; render(); };
  ACT.tmZoom = function (d) {
    if (!d) { UI.tmZoom = 1; UI.tmPanX = 0; UI.tmPanY = 0; }
    else { UI.tmZoom = cl(Math.round(((UI.tmZoom || 1) + d * 0.5) * 10) / 10, 1, 2.2); if (UI.tmZoom === 1) { UI.tmPanX = 0; UI.tmPanY = 0; } }
    render();
  };
  ACT.tmPanTo = function (cx, cy) {
    if ((UI.tmZoom || 1) <= 1) return;
    UI.tmPanX = cl(cx - MW / 2, -MW / 2, MW / 2);
    UI.tmPanY = cl(cy - MH / 2, -MH / 2, MH / 2);
    render();
  };
  ACT.tmTap = function (key) {
    var b = findB(key); if (!b) return;
    if (!G.tmAt) G.tmAt = {};
    G.tmAt[G.place] = { x: b.x + b.w / 2, y: b.y + b.h + 6 };
    if (b.act === 'tmShack') { tmShackTalk(); return; }
    if (b.act === 'tmRuin') { tmRuinTalk(); return; }
    if (b.act === 'tmFire') { tmFireTalk(); return; }
    if (b.act === 'palace') { tmPalaceTalk(); return; }
    if (b.act === 'keep') { tmKeepTalk(); return; }
    if (b.act === 'gather') { if (!(REG[G.place] && REG[G.place].gathers && REG[G.place].gathers[b.arg])) { toast('여기서는 캘 것이 없다'); return; } ACT.gather(b.arg); return; }
    if (b.act === 'fish') { go('fish'); return; }
    if (b.act === 'towerEnter') { ACT.towerEnter(1); return; }
    if (b.act === 'goSea') { go('sea'); return; }
    if (b.act === 'goLawless') { go('lawless'); return; }
    if (b.act === 'goContra') { go('contra'); return; }
    if (b.act === 'goFaith') { go('faith'); return; }
    if (b.act === 'goShop') { go('shop'); return; }
    if (b.act === 'goMap') { go('map'); return; }
    if (b.act === 'prayNow') { go('faith'); return; }
    if (b.act === 'fightHere') { go('fight'); return; }
    if (b.act === 'facLook') { toast('둘러보았다'); return; }
    if (b.fac) { ACT.facEnter(b.fac); return; }
    if (b.go) { go(b.go); return; }
    tmDoor(b);
  };
  function tmDoor(b) {
    var job = b.k === 'house' ? '집' : (b.n || '건물');
    modal('<h3>' + es(b.n) + '</h3><p class="lead">문이 닫혀 있다. 창문 너머로 불빛만 보인다.</p>' +
      '<p class="small">' + es(job) + ' 안까지 들어가려면 사람 목록에서 그 집 사람을 찾거나, 다른 시설을 짚어 보자.</p>' +
      '<button class="btn ghost wide mt10" onclick="closeModal()">나간다</button>');
  }
  function tmPalaceTalk() {
    modal('<h3>왕궁</h3><p class="lead">문지기가 창을 세우고 길을 막는다. “오늘은 알현이 없다. 볼일이 있으면 대사관으로 가라.”</p>' +
      '<div class="grid2 mt10"><button class="btn" onclick="closeModal();go(\'village\')">성 안 사람들</button>' +
      '<button class="btn" onclick="closeModal();go(\'library\')">도서관</button>' +
      '<button class="btn" onclick="closeModal();A(\'facEnter\',\'embassy\')">대사관</button>' +
      '<button class="btn ghost" onclick="closeModal()">나간다</button></div>');
  }
  function tmKeepTalk() {
    modal('<h3>영주 성</h3><p class="lead">성문이 열려 있다. 마당에서는 병사들이 훈련하고, 회계사가 장부를 펼쳐 놓았다.</p>' +
      '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();go(\'city\')">영지 살림을 본다</button>' +
      '<button class="btn" onclick="closeModal();A(\'facEnter\',\'barracks\')">병영</button>' +
      '<button class="btn" onclick="closeModal();go(\'village\')">사람들</button>' +
      '<button class="btn ghost" onclick="closeModal()">나간다</button></div>');
  }
  function tmShackTalk() {
    modal('<h3>판잣집</h3><p class="lead">성벽 밖에 허가 없이 지은 집이다. 문가에 빨랫줄이 걸려 있고, 안에서 국 끓는 냄새가 난다.</p>' +
      '<p class="small">주인이 밖을 살피다가 고개만 끄덕인다. 말을 걸려면 사람 목록에서 고르자.</p>' +
      '<button class="btn ghost wide mt10" onclick="closeModal()">나간다</button>');
  }
  function tmRuinTalk() {
    modal('<h3>무너진 집</h3><p class="lead">지붕이 반쯤 내려앉았다. 기둥에 옛 글자가 새겨져 있으나 읽을 수 없다.</p>' +
      '<p class="small">돌 틈에서 약초가 자란다.</p>' +
      '<div class="grid2 mt10"><button class="btn" onclick="closeModal();A(\'gather\',\'herb\')">약초를 캔다</button><button class="btn ghost" onclick="closeModal()">나간다</button></div>');
  }
  function tmFireTalk() {
    modal('<h3>모닥불</h3><p class="lead">사람들이 불가에 둘러앉아 손을 쬐고 있다. 누가 오든 고개를 들지 않는다.</p>' +
      '<p class="small">쉬면 기운이 조금 돌아온다.</p>' +
      '<div class="grid2 mt10"><button class="btn" onclick="closeModal();G.hp=Math.min(hpMax(),G.hp+4);G.fatigue=Math.max(0,G.fatigue-6);render();toast(\'불가에서 쉬었다\')">잠깐 쉰다</button><button class="btn ghost" onclick="closeModal()">나간다</button></div>');
  }
  ACT.tmPerson = function (id) {
    var n = null, cast = null;
    if (window.G && G.live && G.live.npc && G.live.npc[id]) n = G.live.npc[id];
    else if (G.tmcast && G.tmcast[G.place]) {
      var arr = G.tmcast[G.place];
      for (var i = 0; i < arr.length; i++) if (arr[i].id === id) cast = arr[i];
    }
    if (n) {
      if (n.shop && G.hour >= 7 && G.hour < 21) { ACT.facEnter('shop'); return; }
      ACT.npcTalk(id); return;
    }
    if (cast) {
      var h = G.hour, pl = cast.spot;
      var word = castRole(cast) === 'home' ? '집에 있다' : ({ work: '일하고 있다', smithy: '대장간에 있다', shop: '가게에 있다', market: '장에 나왔다', tavern: '주점에 있다', temple: '신전에 있다', plaza: '광장에 있다', dock: '부두에 있다', field: '밭에 있다', gate: '길목에 있다' }[castRole(cast)] || '길에 있다');
      var say = ['오늘은 바람이 좋소.', '일이 손에 안 잡히오.', '이 마을도 예전만 못하오.', '밥은 먹었소?', '요즘 소문이 흉흉하오.', '값이 자꾸 오르오.'][nhash(id + G.day) % 6];
      var html = '<h3>' + es(cast.name) + ' · ' + es(cast.job) + '</h3>' +
        '<p class="lead">' + word + ' · ' + (cast.shop ? '가게를 여는 사람' : '마을 사람') + '</p>' +
        '<p class="lead">“' + say + '”</p>' +
        '<div class="small">' + es(G.place && REG[G.place] ? REG[G.place].name : '') + '에서 만났다.</div>' +
        '<div class="grid2 mt10">' + (cast.shop ? '<button class="btn gold" onclick="closeModal();go(\'shop\')">가게를 연다</button>' : '') +
        '<button class="btn ghost" onclick="closeModal()">닫기</button></div>';
      modal(html); return;
    }
    toast('그 사람은 지금 여기 없다');
  };
  ACT.tmTravel = function () { go('map'); };
  ACT.tmWell = function () { toast('우물물이 차갑다'); };
  ACT.fightHere = function () { go('fight'); };
  ACT.goSea = function () { go('sea'); };
  ACT.goLawless = function () { go('lawless'); };
  ACT.goContra = function () { go('contra'); };
  ACT.goFaith = function () { go('faith'); };
  ACT.goShop = function () { go('shop'); };
  ACT.goMap = function () { go('map'); };
  ACT.prayNow = function () { go('faith'); };

  /* ── 지역 화면에 지도 붙이기 ───────────────── */
  var oldRegion = VIEWS.region;
  VIEWS.region = function (sc) {
    if (!isTown(G.place)) {
      oldRegion(sc);
      var rg = G.place, mp = { lake: 'forest', swamp: 'forest', plains: 'village', tomb: 'dungeon', tower: 'capital', temple: 'temple', ruins: 'ruins', peaks: 'peaks', canyon: 'canyon', coast: 'coast', fortress: 'fortress', capital: 'capital' };
      var bg = sceneBg(mp[rg] || 'village', (REG[rg] && REG[rg].name) || '');
      if (bg) sc.innerHTML = bg + '<div style="height:2px"></div>' + sc.innerHTML;
      return;
    }
    if (UI.tmPlace !== G.place) { UI.tmPlace = G.place; UI.tmZoom = 1; UI.tmPanX = 0; UI.tmPanY = 0; if (G.settings) UI.tmTab = G.settings.mapOn === 0 ? '글 목록' : '그림 지도'; }
    if ((UI.tmTab || '그림 지도') === '글 목록') {
      oldRegion(sc);
      sc.innerHTML = '<div class="pad" style="padding-bottom:0">' + seg('글 목록') + '</div>' + sc.innerHTML;
      return;
    }
    renderTownMap(sc);
  };
  // 처음부터 그림 지도가 뜨도록
  UI.tmTab = UI.tmTab || '그림 지도';

  /* ── 다른 화면에서도 지도를 볼 수 있게 ──────── */
  var oldVillage = VIEWS.village;
  VIEWS.village = function (sc) {
    if (oldVillage) oldVillage(sc);
    if (!isTown(G.place)) return;
    sc.innerHTML = '<div class="pad" style="padding-bottom:0"><button class="btn wide" onclick="A(\'tmTab\',\'그림 지도\')">그림 지도로 본다</button></div>' + sc.innerHTML;
  };

  /* 밖에서 쓰는 이름 */
  window.tmIsTown = isTown;
  window.tmLayoutOf = layoutOf;
  window.TMK = { R: R, C: C, E: E, PG: PG, PL: PL, LN: LN, TX: TX, shade: shade, mix: mix, cl: cl, r1: r1, hex: hx, esc: es, nhash: nhash, rngOf: rngOf, bandNow: bandNow, tint: tint, applyWalkPos: applyWalkPos, labelPlate: labelPlate, TYPES: TYPES, DRAW: DRAW, drawMap: drawMap, drawHouse: drawHouse, drawInn: drawInn, drawKeep: drawKeep, drawTemple: drawTemple, drawDock: drawDock, drawBoat: drawBoat, drawMine: drawMine, drawPine: drawPine, drawTree: drawTree, drawTower: drawTower, drawMarket: drawMarket, drawGate: drawGate, drawLighthouse: drawLighthouse, drawRuinB: drawRuinB, drawShack: drawShack, drawField: drawField, drawWell: drawWell, drawPlaza: drawPlaza, drawBarracks: drawBarracks, drawWarehouse: drawWarehouse, drawSmithy: drawSmithy };

  /* 그림 지도가 떠 있는 동안에는 오른쪽 아래 작은 지도를 감춘다 */
  var oldRender = render;
  render = function () {
    oldRender();
    try {
      var host = document.getElementById('minimapHost');
      if (host) {
        var on = G && UI.view === 'region' && isTown(G.place) && (UI.tmTab || '그림 지도') !== '글 목록';
        host.style.display = on ? 'none' : '';
      }
    } catch (e) { }
  };
})();
