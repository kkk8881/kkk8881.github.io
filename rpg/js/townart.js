/* ── 마을 그림 지도 다시 그리기: 그림체 ─────────────────────
   납작한 색면 대신 그라데이션 음영·윤곽선·기와 결·벽돌 결·
   창문 불빛·그림자·질감을 넣어 배경 그림과 어울리게 그린다.
   요소 수는 건물 하나에 20~30개로 묶어 휴대폰에서도 가볍다. */
(function () {
  'use strict';
  var TM = null;
  function K() { TM = TM || window.TMK; return TM; }
  function r1(n) { return Math.round(n * 10) / 10; }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function es(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function R(x, y, w, h, f, o) { return '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(Math.max(.5, w)) + '" height="' + r1(Math.max(.5, h)) + '" fill="' + f + '"' + (o ? ' ' + o : '') + '/>'; }
  function RR(x, y, w, h, rx, f, o) { return '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(Math.max(.5, w)) + '" height="' + r1(Math.max(.5, h)) + '" rx="' + rx + '" fill="' + f + '"' + (o ? ' ' + o : '') + '/>'; }
  function C(cx, cy, r, f, o) { return '<circle cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + r1(r) + '" fill="' + f + '"' + (o ? ' ' + o : '') + '/>'; }
  function E(cx, cy, rx, ry, f, o) { return '<ellipse cx="' + r1(cx) + '" cy="' + r1(cy) + '" rx="' + r1(rx) + '" ry="' + r1(ry) + '" fill="' + f + '"' + (o ? ' ' + o : '') + '/>'; }
  function PG(a, f, o) { var s = []; for (var i = 0; i < a.length; i += 2) s.push(r1(a[i]) + ',' + r1(a[i + 1])); return '<polygon points="' + s.join(' ') + '" fill="' + f + '"' + (o ? ' ' + o : '') + '/>'; }
  function PL(d, f, st, sw, o) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (st ? ' stroke="' + st + '" stroke-width="' + sw + '" stroke-linejoin="round" stroke-linecap="round"' : '') + (o ? ' ' + o : '') + '/>'; }
  function LN(x1, y1, x2, y2, st, sw, o) { return '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" stroke="' + st + '" stroke-width="' + sw + '" stroke-linecap="round"' + (o ? ' ' + o : '') + '/>'; }
  function sh(c, k) { return K().shade(c, k); }
  function mixc(a, b, t) { return K().mix(a, b, t); }

  function band() { return K().bandNow(); }
  function isNight() { return band() === 'night'; }
  function pal() {
    var t = (K().TYPES[G.place] || K().TYPES.village), b = t.base, bd = band(), P = {};
    ['ground', 'ground2', 'road', 'grass', 'rock', 'water', 'roof', 'roof2', 'wall', 'wood', 'leaf', 'leaf2'].forEach(function (k) {
      P[k] = K().tint(b[k], bd);
    });
    if (G.weather === '흐림' || G.weather === '비') { for (var k in P) P[k] = sh(P[k], .9); }
    P.night = bd === 'night';
    P.snow = G.weather === '눈';
    P.lit = P.night ? '#ffd489' : '#f4e6c0';
    P.warm = '#ff9f52';
    P.ink = 'rgba(24,16,10,.55)';
    P.flag = K().tint('#b8573c', bd);
    return P;
  }
  var PAL = null, NT = false, SN = false;
  function P() { if (!PAL) { PAL = pal(); NT = P().night; SN = P().snow; } return PAL; }

  /* 그라데이션 정의: 지도 하나마다 한 번 넣는다 */
  function defs(p) {
    function lg(id, a, b, c) {
      return '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="' + (c || .55) + '" stop-color="' + b + '"/><stop offset="1" stop-color="' + sh(b, .78) + '"/></linearGradient>';
    }
    return '<defs>' + lg('ta-roof', sh(p.roof, 1.3), p.roof) + lg('ta-roof2', sh(p.roof2, 1.28), p.roof2) +
      lg('ta-wall', sh(p.wall, 1.22), p.wall) + lg('ta-wood', sh(p.wood, 1.24), p.wood) +
      lg('ta-rock', sh(p.rock, 1.2), p.rock) + lg('ta-leaf', sh(p.leaf, 1.34), p.leaf) +
      lg('ta-leaf2', sh(p.leaf2, 1.3), p.leaf2) + lg('ta-grass', sh(p.grass, 1.2), p.grass) +
      lg('ta-water', sh(p.water, 1.25), p.water) + lg('ta-road', sh(p.road, 1.16), p.road) +
      '<radialGradient id="ta-glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".6"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="ta-shade" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#000" stop-opacity=".38"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>' +
      '</defs>';
  }
  function ensureDefs() {
    try {
      var svg = document.querySelector('#tmMap svg'); if (!svg) return;
      if (svg.querySelector('#ta-roof')) return;
      var p = PAL || pal();
      var tmp = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      tmp.innerHTML = defs(p);
      var d = tmp.firstChild;
      if (d) svg.insertBefore(d, svg.firstChild);
    } catch (e) { }
  }
  window.twArtDefs = ensureDefs;

  function shadow(x, y, w, k) {
    return E(x + w / 2, y + 1.4, w * .56, 3.6, 'url(#ta-shade)', 'opacity="' + (k || 1) + '"');
  }
  function win(cx, cy, w, h, lit) {
    var s = R(cx - w / 2 - 1, cy - h / 2 - 1, w + 2, h + 2, sh(P().wood, .55));
    if (lit) {
      s += R(cx - w / 2, cy - h / 2, w, h, P().lit);
      s += R(cx - w / 2, cy - h / 2, w, h * .4, '#fff3cf', 'opacity=".7"');
      s += C(cx, cy, w * 1.1, 'url(#ta-glow)');
      s += LN(cx, cy - h / 2, cx, cy + h / 2, sh(P().wood, .6), .8);
      s += LN(cx - w / 2, cy, cx + w / 2, cy, sh(P().wood, .6), .8);
    } else {
      s += R(cx - w / 2, cy - h / 2, w, h, '#2a241c');
      s += R(cx - w / 2, cy - h / 2, w, h * .45, '#3a3a44', 'opacity=".9"');
      s += LN(cx, cy - h / 2, cx, cy + h / 2, sh(P().wood, .6), .7);
    }
    return s;
  }
  /* 기와 결 */
  function tiles(x1, x2, ytop, ybot, col, n) {
    var s = '', rows = n || 3;
    for (var i = 1; i <= rows; i++) {
      var t = i / (rows + 1), yy = ytop + (ybot - ytop) * t;
      var inset = (x2 - x1) * .5 * (1 - t) * .55;
      s += PL('M' + r1(x1 + inset) + ',' + r1(yy) + ' Q' + r1((x1 + x2) / 2) + ',' + r1(yy - 2.4) + ' ' + r1(x2 - inset) + ',' + r1(yy),
        'none', sh(col, .72), .85, 'opacity=".6"');
    }
    return s;
  }
  function smoke(px, py) {
    return C(px, py - 3, 3.6, '#cfc8bc', 'opacity=".3" class="tmsmoke"') +
      C(px + 2.4, py - 9, 4.6, '#d8d2c6', 'opacity=".24" class="tmsmoke"') +
      C(px - 1.4, py - 15, 5.8, '#e2dcd0', 'opacity=".16" class="tmsmoke"');
  }
  function chimney(x, y, w) {
    return R(x, y, w, 15, 'url(#ta-rock)', 'stroke="rgba(20,14,10,.4)" stroke-width=".7"') +
      R(x - 1.6, y - 2.4, w + 3.2, 3.4, sh(P().rock, .8)) + smoke(x + w / 2, y - 4);
  }
  function brickWall(x, y, w, h, col, rows) {
    var s = R(x, y, w, h, 'url(#ta-wall)', 'stroke="rgba(24,16,10,.32)" stroke-width=".7"');
    var n = rows || Math.max(2, Math.round(h / 9));
    for (var i = 1; i < n; i++) {
      var yy = y + h * i / n;
      s += LN(x + .8, yy, x + w - .8, yy, 'rgba(30,20,12,.18)', .7);
      for (var j = 0; j < Math.floor(w / 11); j++) {
        var sx = x + (i % 2 ? 5 : 0) + j * 11;
        if (sx > x + 3 && sx < x + w - 3) s += LN(sx, yy, sx, yy + h / n, 'rgba(30,20,12,.13)', .6);
      }
    }
    s += R(x, y, w, 1.6, 'rgba(255,248,230,.2)');
    s += R(x, y + h - 1.6, w, 1.6, 'rgba(20,12,8,.28)');
    return s;
  }
  function plankWall(x, y, w, h, col) {
    var s = R(x, y, w, h, 'url(#ta-wood)', 'stroke="rgba(24,16,10,.3)" stroke-width=".7"');
    for (var i = 1; i < Math.floor(w / 7); i++) s += LN(x + i * 7, y + .6, x + i * 7, y + h - .6, 'rgba(30,18,10,.16)', .7);
    s += R(x, y, w, 1.4, 'rgba(255,250,235,.18)');
    s += R(x, y + h - 1.4, w, 1.4, 'rgba(18,10,6,.3)');
    return s;
  }
  function door(x, y, w, h, col) {
    var s = R(x - 1.4, y - 1.4, w + 2.8, h + 1.8, sh(P().wood, .5));
    s += R(x, y, w, h, col || sh(P().wood, .78));
    s += R(x + .8, y + .8, w - 1.6, h - 1.6, col ? sh(col, 1.1) : sh(P().wood, .9), 'opacity=".5"');
    s += LN(x + w / 2, y + 1, x + w / 2, y + h - 1, 'rgba(20,12,8,.35)', .7);
    s += C(x + w * .78, y + h * .55, 1.1, '#c9a15a');
    s += R(x - 2, y + h, w + 4, 2, sh(P().rock, .95));
    return s;
  }

  /* ── 집 ───────────────────────────────────── */
  function drawHouse(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h, v = o.v || 0;
    var rh = cl(w * .42, 12, 26), by = y + rh, bh = h - rh;
    var wallc = o.wall || sh(P().wall, [1, .95, 1.04][v]);
    var roofc = o.roof || sh(P().roof, [.94, 1, 1.06][v]);
    var s = shadow(x, y + h + 1, w);
    // 굴뚝 (큰 집만)
    if (w > 60) s += chimney(x + w * .74, y - 2, 8);
    s += brickWall(x, by, w, bh, wallc);
    s += R(x, by, w, 2, 'rgba(255,246,226,.14)');
    // 지붕
    s += PG([x - 4, by + 1, x + w + 4, by + 1, x + w / 2, y + 1], roofc, 'stroke="rgba(26,16,10,.45)" stroke-width=".8"');
    s += PG([x + w / 2, y + 1, x + w + 4, by + 1, x + w / 2, by + 1], 'rgba(0,0,0,.14)');
    s += tiles(x - 2, x + w + 2, y + 4, by - 1, roofc, 3);
    s += LN(x + w / 2, y + 1, x + w / 2, by, sh(roofc, .62), 1.1);
    s += R(x - 5, by - 1, w + 10, 2.6, sh(roofc, .7), 'opacity=".85"');
    s += R(x - 2, by + 1, w + 4, 1.8, 'rgba(18,10,6,.3)');
    if (SN) s += PG([x - 4, by, x + w + 4, by, x + w / 2, y + 3], 'rgba(236,243,250,.9)');
    // 문·창
    var dw = cl(w * .2, 8, 13);
    s += door(x + w * .5 - dw / 2, by + bh - Math.min(15, bh * .78), dw, Math.min(15, bh * .78));
    if (w > 34) {
      s += win(x + w * .23, by + bh * .42, Math.min(9, w * .15), Math.min(8, bh * .3), NT);
      s += win(x + w * .77, by + bh * .42, Math.min(9, w * .15), Math.min(8, bh * .3), NT);
    }
    if (NT) s += C(x + w * .5, by + bh * .7, 13, 'url(#ta-glow)', 'opacity=".7"');
    return s;
  }
  function drawInn(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = drawHouse({ x: x, y: y, w: w, h: h, roof: P().roof2 });
    var by = y + cl(w * .42, 12, 26);
    // 간판
    s += LN(x + w - 5, by + 3, x + w + 6, by + 3, sh(P().wood, .6), 1.6);
    s += RR(x + w + 1, by + 3, 14, 11, 1.6, '#e8d6a8', 'stroke="rgba(40,28,16,.5)" stroke-width=".7"');
    s += C(x + w + 8, by + 8.4, 2.8, '#2b211a');
    s += PG([x + w + 5.4, by + 6, x + w + 6.6, by + 2.8, x + w + 7.4, by + 6.4], '#2b211a');
    s += PG([x + w + 10.6, by + 6, x + w + 9.4, by + 2.8, x + w + 8.6, by + 6.4], '#2b211a');
    // 등불
    s += LN(x + 3, by + 2, x + 3, by + 11, sh(P().wood, .7), 1.4);
    s += RR(x - 1.4, by + 11, 8.6, 8, 1.2, NT ? P().lit : '#e0d2ac', NT ? 'class="tmglow"' : '');
    if (NT) s += C(x + 3, by + 15, 14, 'url(#ta-glow)');
    // 깃발
    s += LN(x + w * .17, y + 2, x + w * .17, y - 15, sh(P().wood, .7), 1.5);
    s += PG([x + w * .17, y - 15, x + w * .17 + 15, y - 12, x + w * .17, y - 8], P().flag);
    return s;
  }
  function drawShop(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = drawHouse({ x: x, y: y, w: w, h: h, roof: sh(P().roof, .92) });
    var by = y + cl(w * .42, 12, 26);
    // 차양 (물결 아래단)
    var n = 5, cw = (w + 6) / n;
    for (var i = 0; i < n; i++) {
      s += PG([x - 3 + i * cw, by, x - 3 + (i + 1) * cw, by, x - 3 + (i + 1) * cw, by + 9, x - 3 + i * cw, by + 9], i % 2 ? '#c9b06a' : '#b1593f');
      s += PG([x - 3 + i * cw + cw * .5, by + 9, x - 3 + (i + 1) * cw - 1, by + 9, x - 3 + i * cw + cw * .5, by + 13], i % 2 ? '#b59c58' : '#9a4a36');
    }
    s += R(x - 3, by - 1, w + 6, 1.8, 'rgba(30,18,10,.35)');
    // 좌판
    s += R(x + 2, by + 13, w - 4, 2.4, sh(P().wood, .8));
    s += R(x + w + 1, by + 15, 11, 9, 'url(#ta-wood)', 'stroke="rgba(24,16,8,.4)" stroke-width=".6"');
    s += LN(x + w + 1, by + 18, x + w + 12, by + 18, 'rgba(24,16,8,.3)', .8);
    return s;
  }
  function drawSmithy(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = drawHouse({ x: x, y: y, w: w, h: h, wall: sh(P().wall, .8), roof: sh(P().roof, .82) });
    var by = y + cl(w * .42, 12, 26);
    s += chimney(x + w - 20, y - 3, 10);
    // 모루와 불
    s += R(x + w + 2, by + 14, 10, 4, '#43434a', 'rx="1"');
    s += R(x + w + 5, by + 18, 4.4, 7, '#33333a');
    s += PG([x + w + 3, by + 14, x + w + 11, by + 14, x + w + 9, by + 10, x + w + 5, by + 10], '#5a5a62');
    if (NT) { s += C(x + w + 7, by + 12, 12, 'url(#ta-glow)'); }
    // 무기 걸이
    s += LN(x - 9, by + 8, x - 9, by + 22, sh(P().wood, .7), 1.4);
    s += LN(x - 9, by + 10, x - 1, by + 10, sh(P().wood, .7), 1.4);
    s += LN(x - 7, by + 10, x - 7, by + 21, '#b8c0c8', 1.6);
    s += LN(x - 4, by + 10, x - 4, by + 19, '#b8c0c8', 1.4);
    return s;
  }
  function drawTemple(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = shadow(x, y + h + 1, w);
    var bw = w * .68, bx = x + (w - bw) / 2;
    // 계단
    s += R(x + 1, y + h - 7, w - 2, 7, 'url(#ta-rock)', 'stroke="rgba(22,14,8,.35)" stroke-width=".6"');
    s += R(x + 5, y + h - 13, w - 10, 6, sh(P().rock, 1.06), 'opacity=".95"');
    s += brickWall(bx, y + 18, bw, h - 32, P().wall, 4);
    // 기둥
    for (var i = 0; i < 4; i++) {
      var px = bx + 5 + i * (bw - 10) / 3 - 1.8;
      s += R(px, y + 24, 3.6, h - 38, sh(P().wall, .84), 'stroke="rgba(24,16,10,.25)" stroke-width=".5"');
      s += LN(px + 1.2, y + 26, px + 1.2, y + h - 16, 'rgba(255,250,235,.25)', .7);
      s += R(px - 1.6, y + 21, 6.8, 3.4, sh(P().wall, 1.1));
      s += R(px - 1.6, y + h - 16, 6.8, 3, sh(P().wall, .95));
    }
    // 박공
    s += PG([bx - 9, y + 21, bx + bw + 9, y + 21, bx + bw / 2, y + 2], P().roof, 'stroke="rgba(24,14,8,.45)" stroke-width=".8"');
    s += PG([bx - 4, y + 21, bx + bw / 2, y + 5, bx + bw + 4, y + 21, bx + bw / 2, y + 21], 'rgba(0,0,0,.12)');
    s += tiles(bx - 4, bx + bw + 4, y + 6, y + 20, P().roof, 2);
    s += C(bx + bw / 2, y + 14, 4.2, sh(P().roof, 1.3), 'opacity=".9"');
    s += C(bx + bw / 2, y + 14, 2.2, '#e8c86a');
    // 첨탑
    s += R(bx + bw / 2 - 2.4, y - 14, 4.8, 16, sh(P().wall, .92));
    s += PG([bx + bw / 2 - 5.4, y - 13, bx + bw / 2, y - 25, bx + bw / 2 + 5.4, y - 13], sh(P().roof, 1.12), 'stroke="rgba(24,14,8,.4)" stroke-width=".6"');
    s += C(bx + bw / 2, y - 28, 1.8, '#e8c86a');
    // 문
    s += PL('M' + r1(bx + bw / 2 - 7) + ',' + r1(y + h - 14) + ' L' + r1(bx + bw / 2 - 7) + ',' + r1(y + h - 24) + ' Q' + r1(bx + bw / 2) + ',' + r1(y + h - 32) + ' ' + r1(bx + bw / 2 + 7) + ',' + r1(y + h - 24) + ' L' + r1(bx + bw / 2 + 7) + ',' + r1(y + h - 14) + ' Z', sh(P().wood, .6));
    if (NT) s += C(bx + bw / 2, y + h - 18, 15, 'url(#ta-glow)');
    return s;
  }
  function drawMarket(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = shadow(x, y + h + 1, w);
    s += R(x, y + 6, w, h - 6, 'url(#ta-road)', 'stroke="rgba(24,16,10,.28)" stroke-width=".7"');
    var n = 3, cw = (w - 8) / n;
    var cols = ['#a8543c', '#c0a463', '#4f6e62'];
    for (var i = 0; i < n; i++) {
      var tx = x + 4 + i * cw, tw = cw - 3, ty = y + h - 26 - (i % 2) * 4;
      s += PG([tx - 3, ty + 7, tx + tw + 3, ty + 7, tx + tw / 2, ty - 8], cols[i % 3], 'stroke="rgba(24,14,8,.4)" stroke-width=".6"');
      s += PG([tx - 3, ty + 7, tx + tw + 3, ty + 7, tx + tw / 2, ty + 1], sh(cols[i % 3], .84));
      s += R(tx, ty + 7, tw, 12, 'url(#ta-wood)', 'stroke="rgba(18,10,6,.4)" stroke-width=".6"');
      s += R(tx + 1, ty + 9, tw - 2, 3, sh(P().wall, 1.1));
      s += LN(tx + 2, ty + 7, tx + 2, ty + 19, sh(P().wood, .72), 1.2);
      s += LN(tx + tw - 2, ty + 7, tx + tw - 2, ty + 19, sh(P().wood, .72), 1.2);
      s += C(tx + tw * .3, ty + 5, 2.2, ['#b0523a', '#c9a15a', '#7a9a5a'][i % 3]);
      s += C(tx + tw * .6, ty + 5, 2, ['#8a9a5a', '#b0523a', '#c9a15a'][i % 3]);
    }
    if (NT) s += C(x + w / 2, y + h - 12, 22, 'url(#ta-glow)', 'opacity=".5"');
    return s;
  }
  function drawGuild(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = drawHouse({ x: x, y: y, w: w, h: h, roof: sh(P().roof, 1.06) });
    var by = y + cl(w * .42, 12, 26);
    s += LN(x + w * .5, y + 2, x + w * .5, y - 15, sh(P().wood, .7), 1.7);
    s += PG([x + w * .5, y - 15, x + w * .5 + 15, y - 11, x + w * .5, y - 7], '#3f5f8a', 'stroke="rgba(16,20,30,.4)" stroke-width=".6"');
    s += R(x - 13, by + 7, 12, 14, sh(P().wood, .85), 'stroke="rgba(24,16,8,.4)" stroke-width=".6"');
    s += R(x - 11.4, by + 9, 8.6, 10, '#e6d7b4');
    s += LN(x - 10, by + 12, x - 5, by + 12, '#8a7a5a', .7);
    s += LN(x - 10, by + 15, x - 6, by + 15, '#8a7a5a', .7);
    return s;
  }
  function drawTavern(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = drawHouse({ x: x, y: y, w: w, h: h, roof: sh(P().roof, .9) });
    var by = y + cl(w * .42, 12, 26);
    s += RR(x + 2, by + 9, 8, 10, 1.6, 'url(#ta-wood)', 'stroke="rgba(24,16,8,.4)" stroke-width=".6"');
    s += R(x + 2, by + 10, 8, 1.6, '#8a7a5a');
    s += LN(x + w - 6, by - 3, x + w - 6, by + 5, sh(P().wood, .7), 1.2);
    s += C(x + w - 6, by + 7, 3.2, NT ? P().lit : '#d9cfa8', NT ? 'class="tmglow"' : '');
    if (NT) s += C(x + w - 6, by + 7, 12, 'url(#ta-glow)');
    return s;
  }
  function drawWarehouse(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = shadow(x, y + h + 1, w);
    s += plankWall(x, y + 7, w, h - 7);
    s += PG([x - 4, y + 9, x + w + 4, y + 9, x + w, y, x, y], sh(P().roof, .92), 'stroke="rgba(24,14,8,.4)" stroke-width=".7"');
    s += tiles(x, x + w, y + 2, y + 8, sh(P().roof, .92), 2);
    s += R(x + w * .32, y + h - 15, w * .36, 15, sh(P().wood, .74), 'stroke="rgba(20,12,6,.45)" stroke-width=".7"');
    s += LN(x + w * .5, y + h - 15, x + w * .5, y + h, sh(P().wood, .55), 1.1);
    s += R(x + w * .3, y + 13, w * .4, 2.6, sh(P().wood, .7));
    // 자루
    s += E(x + 6, y + h - 4, 5, 4, '#b8a878');
    s += E(x + w - 7, y + h - 4, 5.4, 4, '#c2b284');
    return s;
  }
  function drawBarracks(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = drawHouse({ x: x, y: y, w: w, h: h, wall: sh(P().wall, .92), roof: sh(P().roof, .86) });
    for (var i = 0; i < 4; i++) {
      var sx = x + 5 + i * (w - 10) / 3;
      s += LN(sx, y + h, sx + 2, y + h - 13, '#8a8478', 1.2);
      s += PG([sx + 1.6, y + h - 13, sx + 3.2, y + h - 18, sx + 4.6, y + h - 13], '#c0c4c8');
    }
    s += LN(x + w * .5, y + 2, x + w * .5, y - 14, sh(P().wood, .7), 1.6);
    s += PG([x + w * .5, y - 14, x + w * .5 + 14, y - 10, x + w * .5, y - 6], P().flag);
    return s;
  }
  function drawKeep(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = shadow(x, y + h + 1, w);
    s += brickWall(x, y + 15, w, h - 15, sh(P().wall, .74), Math.max(3, Math.round(h / 11)));
    // 성가퀴
    for (var i = 0; i < 7; i++) s += R(x + 1 + i * (w - 2) / 7, y + 10, (w - 2) / 11, 7, sh(P().wall, .66), 'stroke="rgba(20,12,6,.35)" stroke-width=".5"');
    // 창
    for (var k = 0; k < Math.floor(w / 34); k++) s += win(x + 18 + k * 34, y + 34, 5, 9, NT);
    // 탑
    [[x - 7, 1], [x + w - 15, 0]].forEach(function (t) {
      s += brickWall(t[0], y - 6, 22, h + 3, sh(P().wall, .86), 6);
      for (var k2 = 0; k2 < 3; k2++) s += R(t[0] + 1 + k2 * 7, y - 11, 4.4, 6, sh(P().wall, .72));
      s += win(t[0] + 11, y + 20, 4.6, 8, NT);
      s += PG([t[0] - 3, y - 10, t[0] + 25, y - 10, t[0] + 11, y - 22], sh(P().roof, 1.08), 'stroke="rgba(24,14,8,.45)" stroke-width=".7"');
      s += tiles(t[0], t[0] + 22, y - 18, y - 11, sh(P().roof, 1.08), 2);
    });
    // 성문
    s += PG([x + w / 2 - 12, y + 22, x + w / 2 + 12, y + 22, x + w / 2, y + 9], sh(P().roof, 1.14), 'stroke="rgba(24,14,8,.4)" stroke-width=".6"');
    s += PL('M' + r1(x + w / 2 - 9) + ',' + r1(y + h) + ' L' + r1(x + w / 2 - 9) + ',' + r1(y + h - 13) + ' Q' + r1(x + w / 2) + ',' + r1(y + h - 24) + ' ' + r1(x + w / 2 + 9) + ',' + r1(y + h - 13) + ' L' + r1(x + w / 2 + 9) + ',' + r1(y + h) + ' Z', '#3a2a1c');
    s += LN(x + w * .5, y + 8, x + w * .5, y - 15, sh(P().wood, .7), 1.7);
    s += PG([x + w * .5, y - 15, x + w * .5 + 17, y - 11, x + w * .5, y - 6], '#8a2f2a', 'stroke="rgba(20,10,8,.4)" stroke-width=".6"');
    return s;
  }
  function drawPalace(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = drawKeep({ x: x + 8, y: y + 4, w: w - 34, h: h - 4 });
    s += brickWall(x + w - 28, y + 18, 24, h - 18, sh(P().wall, .9), 4);
    s += PG([x + w - 32, y + 18, x + w - 2, y + 18, x + w - 17, y + 1], P().roof2, 'stroke="rgba(24,14,8,.4)" stroke-width=".7"');
    s += tiles(x + w - 30, x + w - 4, y + 4, y + 17, P().roof2, 2);
    for (var k = 0; k < 3; k++) s += win(x + w - 22 + (k % 2) * 8, y + 30 + k * 12, 4, 6, NT);
    s += PG([x - 9, y + 22, x + 17, y + 22, x + 4, y + 4], P().roof2, 'stroke="rgba(24,14,8,.4)" stroke-width=".7"');
    s += LN(x + w - 17, y + 3, x + w - 17, y - 14, sh(P().wood, .7), 1.6);
    s += PG([x + w - 17, y - 14, x + w - 1, y - 10, x + w - 17, y - 5], '#b8892f', 'stroke="rgba(50,34,10,.4)" stroke-width=".6"');
    return s;
  }
  function drawTower(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = shadow(x, y + h + 1, w);
    s += brickWall(x + w / 2 - w * .3, y + 7, w * .6, h - 7, sh(P().wall, .82), Math.max(4, Math.round(h / 10)));
    for (var i = 0; i < 4; i++) s += R(x + w / 2 - w * .3 + i * w * .6 / 4 + 1, y + 2, w * .6 / 9, 6, sh(P().wall, .7));
    s += PG([x + w / 2 - w * .37, y + 8, x + w / 2 + w * .37, y + 8, x + w / 2, y - 10], sh(P().roof, .92), 'stroke="rgba(24,14,8,.45)" stroke-width=".7"');
    s += tiles(x + w / 2 - w * .3, x + w / 2 + w * .3, y - 4, y + 7, sh(P().roof, .92), 2);
    s += win(x + w / 2, y + h * .5, 5, 8, NT);
    s += PL('M' + r1(x + w / 2 - 4.4) + ',' + r1(y + h) + ' L' + r1(x + w / 2 - 4.4) + ',' + r1(y + h - 6) + ' Q' + r1(x + w / 2) + ',' + r1(y + h - 12) + ' ' + r1(x + w / 2 + 4.4) + ',' + r1(y + h - 6) + ' L' + r1(x + w / 2 + 4.4) + ',' + r1(y + h) + ' Z', sh(P().wood, .7));
    return s;
  }
  function drawGate(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = brickWall(x, y + 5, w, h - 5, sh(P().wall, .78), Math.max(2, Math.round(h / 9)));
    s += R(x - 2, y + 4, w + 4, 4, sh(P().wall, .62));
    for (var i = 0; i < 5; i++) s += R(x + 2 + i * (w - 4) / 5, y + 1, 5, 5, sh(P().wall, .68));
    s += PL('M' + r1(x + w * .22) + ',' + r1(y + h) + ' L' + r1(x + w * .22) + ',' + r1(y + 18) + ' Q' + r1(x + w / 2) + ',' + r1(y + 3) + ' ' + r1(x + w * .78) + ',' + r1(y + 18) + ' L' + r1(x + w * .78) + ',' + r1(y + h) + ' Z', '#171310');
    for (var j = 0; j < 4; j++) s += LN(x + w * .3 + j * w * .14, y + h - 2, x + w * .3 + j * w * .14, y + 18, sh(P().wood, .95), 1.3);
    s += LN(x + w * .22, y + 26, x + w * .78, y + 26, sh(P().wood, .95), 1.5);
    s += R(x + w * .2, y + h - 2, w * .6, 2.4, 'rgba(0,0,0,.3)');
    return s;
  }
  function drawDock(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = '', vert = h > w;
    s += R(x, y, w, h, 'url(#ta-wood)', 'stroke="rgba(20,12,6,.35)" stroke-width=".7"');
    if (vert) {
      for (var i = 0; i < h / 7; i++) s += LN(x, y + i * 7, x + w, y + i * 7, sh(P().wood, .72), .9);
      s += LN(x + 1, y, x + 1, y + h, 'rgba(255,246,226,.2)', .8);
      s += R(x - 3, y + h - 6, 5, 8, sh(P().wood, .68));
      s += R(x + w - 2, y + h - 6, 5, 8, sh(P().wood, .68));
    } else {
      for (var j = 0; j < w / 7; j++) s += LN(x + j * 7, y, x + j * 7, y + h, sh(P().wood, .72), .9);
      s += R(x, y + .6, w, 1, 'rgba(255,246,226,.2)');
    }
    // 밧줄
    s += E(x + w * .3, y + h * .4, 4, 2, '#a89060', 'opacity=".9"');
    return s;
  }
  function drawBoat(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = E(x + w / 2, y + h * .82, w * .44, 3, 'rgba(0,0,0,.28)');
    s += PL('M' + r1(x) + ',' + r1(y + h * .55) + ' Q' + r1(x + w / 2) + ',' + r1(y + h + 3) + ' ' + r1(x + w) + ',' + r1(y + h * .55) + ' L' + r1(x + w * .88) + ',' + r1(y + h * .32) + ' L' + r1(x + w * .12) + ',' + r1(y + h * .32) + ' Z', sh(P().wood, .9), 'rgba(18,10,6,.5)', .9);
    s += PL('M' + r1(x + w * .12) + ',' + r1(y + h * .32) + ' L' + r1(x + w * .88) + ',' + r1(y + h * .32) + ' L' + r1(x + w * .82) + ',' + r1(y + h * .4) + ' L' + r1(x + w * .18) + ',' + r1(y + h * .4) + ' Z', sh(P().wood, 1.12));
    s += LN(x + w / 2, y + h * .38, x + w / 2, y - h * .55, sh(P().wood, .65), 1.9);
    s += PG([x + w / 2 + 1, y - h * .52, x + w / 2 + 1, y + h * .06, x + w * .84, y - h * .12, x + w * .84, y - h * .2], '#e2d6b8', 'stroke="rgba(90,70,40,.35)" stroke-width=".6"');
    s += LN(x + w * .22, y + h * .22, x + w * .78, y + h * .22, sh(P().wood, .78), .9);
    return s;
  }
  function drawLighthouse(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = shadow(x, y + h + 1, w);
    s += PL('M' + r1(x + w * .28) + ',' + r1(y + h) + ' L' + r1(x + w * .34) + ',' + r1(y + 16) + ' L' + r1(x + w * .66) + ',' + r1(y + 16) + ' L' + r1(x + w * .72) + ',' + r1(y + h) + ' Z', 'url(#ta-wall)', 'rgba(22,14,8,.4)', .8);
    for (var i = 0; i < 3; i++) s += PL('M' + r1(x + w * .28 - i * 1.6) + ',' + r1(y + 26 + i * 13) + ' L' + r1(x + w * .72 + i * 1.6) + ',' + r1(y + 26 + i * 13) + ' L' + r1(x + w * .72 + i * 1.6 + 1) + ',' + r1(y + 31 + i * 13) + ' L' + r1(x + w * .28 - i * 1.6 - 1) + ',' + r1(y + 31 + i * 13) + ' Z', P().roof, 'opacity=".9"');
    s += R(x + w * .3, y + 8, w * .4, 9, sh(P().wall, .92));
    s += PG([x + w * .24, y + 8, x + w * .76, y + 8, x + w / 2, y - 5], sh(P().roof, 1.12), 'stroke="rgba(24,14,8,.4)" stroke-width=".6"');
    s += R(x + w * .38, y + 10, w * .24, 6, NT ? P().lit : '#cfe0e8', NT ? 'class="tmglow"' : '');
    if (NT) {
      s += C(x + w / 2, y + 13, 16, 'url(#ta-glow)');
      s += PG([x + w * .5, y + 13, x + w * .5 + 44, y - 8, x + w * .5 + 44, y + 42], '#ffe6a8', 'opacity=".12"');
    }
    return s;
  }
  function drawMine(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = R(x - 2, y - 2, w + 4, h + 4, 'url(#ta-rock)', 'stroke="rgba(18,12,8,.45)" stroke-width=".8"');
    s += PG([x - 1, y + 2, x + w * .3, y - 1, x + w * .5, y + 4, x + w * .74, y - 2, x + w + 1, y + 3], sh(P().rock, 1.2), 'opacity=".7"');
    for (var r2 = 0; r2 < 5; r2++) s += LN(x + 3 + r2 * (w - 6) / 4, y + 4, x + 1 + r2 * (w - 2) / 4, y + h - 1, 'rgba(0,0,0,.14)', .8);
    s += PL('M' + r1(x + w * .16) + ',' + r1(y + h) + ' L' + r1(x + w * .16) + ',' + r1(y + 13) + ' Q' + r1(x + w / 2) + ',' + r1(y - 5) + ' ' + r1(x + w * .84) + ',' + r1(y + 13) + ' L' + r1(x + w * .84) + ',' + r1(y + h) + ' Z', '#120e0a');
    s += R(x + w * .12, y + 8, 3.6, h - 8, 'url(#ta-wood)', 'stroke="rgba(16,10,6,.5)" stroke-width=".6"');
    s += R(x + w * .84, y + 8, 3.6, h - 8, 'url(#ta-wood)', 'stroke="rgba(16,10,6,.5)" stroke-width=".6"');
    s += R(x + w * .1, y + 9, w * .8, 3, sh(P().wood, .86));
    s += R(x + w * .26, y + h - 3, w * .48, 2.4, '#3a3630');
    // 수레
    s += RR(x + w + 1, y + h - 13, 12, 7, 1, 'url(#ta-wood)', 'stroke="rgba(16,10,6,.5)" stroke-width=".6"');
    s += C(x + w + 4, y + h - 4, 2.4, '#2e2a26') + C(x + w + 11, y + h - 4, 2.4, '#2e2a26');
    s += C(x + w + 4.4, y + h - 11, 1.6, '#5a5a62') + C(x + w + 8, y + h - 11, 1.6, '#3a3a42');
    if (NT) s += C(x + w * .5, y + h - 6, 12, 'url(#ta-glow)', 'opacity=".8"');
    return s;
  }
  function drawQuarry(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = R(x, y + 7, w, h - 7, 'url(#ta-rock)', 'stroke="rgba(18,12,8,.4)" stroke-width=".7"');
    s += PG([x, y + 9, x + w * .3, y, x + w * .55, y + 7, x + w * .8, y - 2, x + w, y + 7, x + w, y + 9], sh(P().rock, 1.22), 'opacity=".85"');
    for (var i = 0; i < 4; i++) s += R(x + 3 + i * (w - 8) / 4, y + h - 9, 7, 5, sh(P().rock, .88), 'stroke="rgba(18,12,8,.3)" stroke-width=".5"');
    s += LN(x + w * .2, y + h - 14, x + w * .3, y + 4, 'rgba(255,250,235,.24)', .8);
    return s;
  }
  function drawSmelter(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = shadow(x, y + h + 1, w);
    s += PL('M' + r1(x + w * .16) + ',' + r1(y + h) + ' L' + r1(x + w * .22) + ',' + r1(y + 10) + ' L' + r1(x + w * .78) + ',' + r1(y + 10) + ' L' + r1(x + w * .84) + ',' + r1(y + h) + ' Z', 'url(#ta-rock)', 'rgba(18,12,8,.45)', .8);
    s += PG([x, y + 12, x + w, y + 12, x + w * .72, y + 1, x + w * .28, y + 1], sh(P().rock, .7), 'stroke="rgba(18,12,8,.4)" stroke-width=".6"');
    for (var i = 0; i < 3; i++) s += LN(x + w * .24, y + 20 + i * 9, x + w * .76, y + 20 + i * 9, 'rgba(0,0,0,.14)', .7);
    s += C(x + w * .5, y + h - 6, 7, '#241610');
    s += C(x + w * .5, y + h - 6, 4.6, NT ? '#ff9a4a' : '#c0562a', NT ? 'opacity=".95" class="tmflame"' : 'opacity=".85"');
    s += C(x + w * .5, y + h - 6, 2.2, '#ffd89a', 'opacity=".9"');
    if (NT) s += C(x + w * .5, y + h - 6, 16, 'url(#ta-glow)');
    s += smoke(x + w * .72, y + 2);
    return s;
  }
  function drawField(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = RR(x, y, w, h, 3, 'url(#ta-grass)', 'stroke="rgba(20,26,12,.35)" stroke-width=".7"');
    var rows = Math.max(3, Math.floor(h / 9));
    for (var i = 0; i < rows; i++) {
      var yy = y + 4 + i * (h - 6) / rows;
      s += R(x + 3, yy, w - 6, 3.2, sh(P().grass, .74), 'opacity=".9"');
      if (i % 2 === 0) {
        for (var k = 0; k < Math.floor(w / 9); k++) {
          var gx = x + 6 + k * 9;
          s += PG([gx, yy, gx + 1.6, yy - 4, gx + 3.2, yy], sh(P().grass, 1.34));
        }
      }
    }
    s += R(x, y, w, 2.2, sh(P().wood, .78));
    s += R(x, y + h - 2.2, w, 2.2, sh(P().wood, .78));
    return s;
  }
  function drawWell(o) { P();
    var cx = o.x + o.w / 2, cy = o.y + o.h * .6, r = o.w * .34;
    var s = E(cx, cy + 5, r * 1.4, 3.4, 'url(#ta-shade)');
    s += C(cx, cy, r, 'url(#ta-rock)', 'stroke="rgba(18,12,8,.5)" stroke-width=".8"');
    for (var i = 0; i < 7; i++) {
      var a = i / 7 * Math.PI * 2;
      s += LN(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a + .9) * r, cy + Math.sin(a + .9) * r, 'rgba(30,20,12,.22)', .8);
    }
    s += C(cx, cy, r * .74, '#1d2c36');
    s += C(cx, cy - r * .14, r * .62, '#2b4250', 'opacity=".7"');
    s += R(cx - r - 1, cy - 2, (r + 1) * 2, 3, sh(P().rock, .78));
    s += LN(cx - r * .86, cy - 1, cx - r * .86, cy - 15, sh(P().wood, .72), 1.5);
    s += LN(cx + r * .86, cy - 1, cx + r * .86, cy - 15, sh(P().wood, .72), 1.5);
    s += LN(cx - r * .86, cy - 15, cx + r * .86, cy - 15, sh(P().wood, .62), 1.4);
    s += PG([cx - r - 4, cy - 14, cx + r + 4, cy - 14, cx, cy - 24], sh(P().roof, .96), 'stroke="rgba(20,12,6,.4)" stroke-width=".6"');
    s += tiles(cx - r, cx + r, cy - 20, cy - 14, sh(P().roof, .96), 1);
    s += LN(cx, cy - 14, cx, cy - 8, '#c8b48a', .9);
    s += R(cx - 2.4, cy - 8, 4.8, 4, sh(P().wood, 1.1));
    return s;
  }
  function drawPlaza(o) { P();
    var cx = o.x + o.w / 2, cy = o.y + o.h * .55, r = o.w * .44;
    var s = C(cx, cy, r, 'url(#ta-road)', 'stroke="rgba(24,16,10,.3)" stroke-width=".8"');
    s += C(cx, cy, r * .8, sh(P().road, .9));
    for (var i = 0; i < 10; i++) {
      var a = i / 10 * Math.PI * 2;
      s += E(cx + Math.cos(a) * r * .8, cy + Math.sin(a) * r * .72, r * .1, r * .07, sh(P().rock, 1.08), 'opacity=".7"');
    }
    // 동상
    s += R(cx - 7, cy + 1, 14, 4, sh(P().rock, .92));
    s += R(cx - 4.4, cy - 7, 8.8, 9, sh(P().rock, 1.16), 'stroke="rgba(20,14,8,.35)" stroke-width=".5"');
    s += C(cx, cy - 10.4, 3, sh(P().rock, 1.3));
    s += LN(cx + 3, cy - 6, cx + 7, cy - 14, sh(P().rock, 1.24), 1.5);
    return s;
  }
  function drawBrazier(o) { P();
    var cx = o.x + o.w / 2, cy = o.y + o.h * .65;
    var s = E(cx, cy + 4, o.w * .38, 3, 'rgba(0,0,0,.3)');
    s += R(cx - o.w * .26, cy - 1, o.w * .52, 5, '#3a332c', 'rx="1.4"');
    s += R(cx - o.w * .36, cy + 3, o.w * .72, 2.6, '#2e2823');
    s += PG([cx - 6, cy, cx + 6, cy, cx + 4, cy - 5, cx - 4, cy - 5], '#4a423a');
    s += PG([cx, cy - 16, cx + 4.4, cy - 4, cx - 4.4, cy - 4], '#d4692f', 'class="tmflame"');
    s += PG([cx, cy - 11, cx + 2.4, cy - 4, cx - 2.4, cy - 4], '#ffb066', 'class="tmflame"');
    s += C(cx, cy - 6, 13, 'url(#ta-glow)');
    return s;
  }
  function drawShack(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = shadow(x, y + h + 1, w);
    s += plankWall(x + 1, y + 8, w - 2, h - 8, sh(P().wood, .85));
    s += PG([x - 3, y + 10, x + w + 3, y + 5, x + w + 2, y + 11, x - 2, y + 14], sh(P().roof, .78), 'stroke="rgba(20,12,6,.45)" stroke-width=".7"');
    s += LN(x - 2, y + 12, x + w + 1, y + 8, 'rgba(255,246,226,.16)', 1);
    s += PL('M' + r1(x + w * .4) + ',' + r1(y + h) + ' L' + r1(x + w * .4) + ',' + r1(y + h - 7) + ' Q' + r1(x + w * .5) + ',' + r1(y + h - 11) + ' ' + r1(x + w * .6) + ',' + r1(y + h - 7) + ' L' + r1(x + w * .6) + ',' + r1(y + h) + ' Z', '#171310');
    s += LN(x + 3, y + 12, x + 4, y + h, sh(P().wood, .58), .9);
    s += LN(x + w - 4, y + 11, x + w - 5, y + h, sh(P().wood, .58), .9);
    return s;
  }
  function drawTent(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h, c = o.c || '#8a6a4a';
    var s = shadow(x, y + h + 1, w);
    s += PG([x, y + h, x + w, y + h, x + w / 2, y], c, 'stroke="rgba(20,12,6,.45)" stroke-width=".8"');
    s += PG([x + w / 2, y, x + w, y + h, x + w * .5, y + h], sh(c, .8));
    for (var i = 1; i < 4; i++) s += LN(x + w * i / 8, y + h - 2, x + w / 2, y + 3, sh(c, 1.16), .8, 'opacity=".5"');
    s += PL('M' + r1(x + w * .3) + ',' + r1(y + h) + ' L' + r1(x + w * .3) + ',' + r1(y + h * .68) + ' Q' + r1(x + w * .5) + ',' + r1(y + h * .44) + ' ' + r1(x + w * .7) + ',' + r1(y + h * .68) + ' L' + r1(x + w * .7) + ',' + r1(y + h) + ' Z', '#241c15');
    s += LN(x + w / 2, y, x + w / 2, y - 7, sh(P().wood, .7), 1.2);
    s += LN(x + 1, y + h - 1, x - 5, y + h + 3, '#8a7a5a', .8);
    s += LN(x + w - 1, y + h - 1, x + w + 5, y + h + 3, '#8a7a5a', .8);
    return s;
  }
  function drawStall(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = shadow(x, y + h + 1, w);
    var n = 3, cw = (w + 4) / n;
    for (var i = 0; i < n; i++) {
      s += PG([x - 1 + i * cw, y + 12, x - 1 + (i + 1) * cw, y + 12, x - 1 + (i + 1) * cw, y + 4, x - 1 + i * cw, y + 4], i % 2 ? '#c9b06a' : '#b1593f');
      s += PG([x - 1 + i * cw + cw * .5, y + 12, x - 1 + (i + 1) * cw, y + 12, x - 1 + i * cw + cw * .5, y + 15], i % 2 ? '#b59c58' : '#9a4a36');
    }
    s += R(x, y + 12, w, 5, 'url(#ta-wood)', 'stroke="rgba(18,10,6,.4)" stroke-width=".6"');
    s += R(x + 2, y + 13, w - 4, 2.4, sh(P().wall, 1.12));
    s += LN(x + 2, y + 12, x + 2, y + h, sh(P().wood, .8), 1.3);
    s += LN(x + w - 2, y + 12, x + w - 2, y + h, sh(P().wood, .8), 1.3);
    s += C(x + w * .3, y + 11, 2.4, '#b0523a') + C(x + w * .44, y + 11, 2.2, '#c9a15a') + C(x + w * .58, y + 11, 2.4, '#7a9a5a');
    return s;
  }
  function drawRuinB(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = shadow(x, y + h + 1, w);
    s += brickWall(x, y + 11, w * .4, h - 11, sh(P().wall, .82), 3);
    s += brickWall(x + w * .55, y + 17, w * .42, h - 17, sh(P().wall, .74), 3);
    s += PG([x, y + 12, x + w * .34, y + 5, x + w * .4, y + 12], sh(P().wall, .92));
    s += R(x + w * .18, y + h - 6, w * .5, 4, sh(P().rock, .86));
    for (var i = 0; i < 4; i++) s += C(x + w * (.16 + i * .22), y + h - 2, 1.4 + (i % 2), sh(P().grass, 1.2));
    s += LN(x + w * .1, y + h - 10, x + w * .2, y + 13, 'rgba(0,0,0,.14)', .9);
    return s;
  }
  function drawColumns(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = shadow(x, y + h + 1, w);
    for (var i = 0; i < 4; i++) {
      var cx = x + i * w / 4 + 1, hh = h * (i === 2 ? .48 : .92);
      s += R(cx, y + h - hh, 6, hh, 'url(#ta-wall)', 'stroke="rgba(20,14,8,.3)" stroke-width=".5"');
      s += LN(cx + 1.4, y + h - hh + 2, cx + 1.4, y + h - 2, 'rgba(255,250,235,.22)', .7);
      s += LN(cx + 3.4, y + h - hh + 2, cx + 3.4, y + h - 2, 'rgba(0,0,0,.12)', .6);
      if (i !== 2) s += R(cx - 1.8, y + h - hh - 3.4, 9.6, 3.6, sh(P().wall, .98), 'stroke="rgba(20,14,8,.3)" stroke-width=".5"');
      else s += PG([cx - 1, y + h - hh, cx + 7, y + h - hh, cx + 3, y + h - hh + 4], sh(P().wall, .9));
    }
    s += R(x - 2, y + h - 3, w + 4, 3, sh(P().rock, .92));
    return s;
  }
  function drawTree(o) { P();
    var x = o.x + o.w / 2, y = o.y + o.h, r = o.w * .44;
    var c = o.c || P().leaf, c2 = sh(c, 1.28);
    var s = E(x, y + 1, r * .95, 2.8, 'url(#ta-shade)');
    s += PL('M' + r1(x - 2.6) + ',' + r1(y) + ' L' + r1(x - 1.8) + ',' + r1(y - o.h * .5) + ' L' + r1(x + 1.8) + ',' + r1(y - o.h * .5) + ' L' + r1(x + 2.6) + ',' + r1(y) + ' Z', 'url(#ta-wood)', 'rgba(18,10,6,.45)', .6);
    s += LN(x - .8, y - o.h * .18, x - .4, y - o.h * .46, 'rgba(255,240,210,.22)', .8);
    s += C(x - r * .5, y - o.h * .46, r * .64, sh(c, .9));
    s += C(x + r * .56, y - o.h * .5, r * .6, sh(c, .94));
    s += C(x, y - o.h * .6, r * .86, c);
    s += C(x - r * .28, y - o.h * .74, r * .52, c2, 'opacity=".6"');
    s += C(x + r * .3, y - o.h * .8, r * .34, c2, 'opacity=".5"');
    for (var i = 0; i < 5; i++) {
      var a = i / 5 * Math.PI * 2;
      s += C(x + Math.cos(a) * r * .5, y - o.h * .62 + Math.sin(a) * r * .34, r * .2, sh(c, 1.16), 'opacity=".4"');
    }
    if (SN) s += C(x, y - o.h * .86, r * .56, 'rgba(236,243,250,.92)');
    return s;
  }
  function drawPine(o) { P();
    var x = o.x + o.w / 2, y = o.y + o.h, r = o.w * .48;
    var c = o.c || sh(P().leaf, .92);
    var s = E(x, y + 1, r * .85, 2.6, 'url(#ta-shade)');
    s += R(x - 1.6, y - o.h * .34, 3.2, o.h * .34, 'url(#ta-wood)', 'stroke="rgba(18,10,6,.4)" stroke-width=".5"');
    for (var i = 0; i < 4; i++) {
      var yy = y - o.h * .28 - i * o.h * .17, rr2 = r * (1 - i * .2);
      s += PG([x - rr2, yy, x + rr2, yy, x, yy - o.h * .3], i % 2 ? c : sh(c, .9), 'stroke="rgba(14,24,14,.35)" stroke-width=".5"');
      for (var k = 0; k < 4; k++) s += LN(x - rr2 * .6 + k * rr2 * .4, yy - 1, x - rr2 * .4 + k * rr2 * .4, yy - o.h * .12, sh(c, 1.14), .6, 'opacity=".45"');
    }
    if (SN) s += PG([x - r * .5, y - o.h * .72, x + r * .5, y - o.h * .72, x, y - o.h * .9], 'rgba(235,242,250,.92)');
    return s;
  }
  function drawRock(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = E(x + w / 2, y + h + .6, w * .5, 2.4, 'url(#ta-shade)');
    s += PG([x, y + h, x + w * .2, y + h * .3, x + w * .58, y, x + w, y + h * .38, x + w * .86, y + h], sh(P().rock, o.k2 || 1), 'stroke="rgba(16,12,8,.35)" stroke-width=".6"');
    s += PG([x + w * .2, y + h * .3, x + w * .58, y, x + w * .62, y + h * .42, x + w * .34, y + h * .66], sh(P().rock, (o.k2 || 1) * 1.24), 'opacity=".8"');
    s += LN(x + w * .34, y + h * .66, x + w * .84, y + h * .8, 'rgba(0,0,0,.16)', .8);
    return s;
  }
  function drawCrates(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = RR(x, y, w * .56, h * .62, 1, 'url(#ta-wood)', 'stroke="rgba(18,10,6,.45)" stroke-width=".6"');
    s += LN(x + 1, y + 2, x + w * .54, y + h * .58, 'rgba(20,12,6,.3)', .8);
    s += RR(x + w * .5, y + h * .18, w * .5, h * .7, 1, sh(P().wood, .88), 'stroke="rgba(18,10,6,.45)" stroke-width=".6"');
    s += R(x + w * .1, y + h * .62, w * .8, 2, sh(P().wood, .6));
    return s;
  }
  function drawNet(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = LN(x, y, x + w, y, sh(P().wood, .78), 2);
    for (var i = 1; i < 5; i++) s += LN(x + w * i / 5, y, x + w * i / 5, y + h, '#9a9678', .8, 'opacity=".8"');
    for (var j = 1; j < 4; j++) s += LN(x, y + h * j / 4, x + w, y + h * j / 4, '#9a9678', .8, 'opacity=".8"');
    for (var k = 0; k < 4; k++) s += C(x + w * (.15 + k * .24), y + 1, 1.2, '#c8b48a');
    return s;
  }
  function drawGrave(o) { P();
    var x = o.x + o.w / 2, y = o.y + o.h;
    var s = E(x, y + .6, 5, 1.6, 'rgba(0,0,0,.28)');
    s += PL('M' + r1(x - 3.4) + ',' + r1(y) + ' L' + r1(x - 3.4) + ',' + r1(y - o.h * .55) + ' Q' + r1(x) + ',' + r1(y - o.h * .86) + ' ' + r1(x + 3.4) + ',' + r1(y - o.h * .55) + ' L' + r1(x + 3.4) + ',' + r1(y) + ' Z', sh(P().rock, 1.08), 'stroke="rgba(20,14,8,.4)" stroke-width=".5"');
    s += LN(x, y - o.h * .2, x, y - o.h * .68, sh(P().rock, .68), .8);
    s += LN(x - 2, y - o.h * .5, x + 2, y - o.h * .5, sh(P().rock, .68), .8);
    s += C(x + 2.6, y - 1.2, 1.6, sh(P().grass, 1.2), 'opacity=".8"');
    return s;
  }
  function drawFence(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = '';
    for (var i = 0; i <= 4; i++) s += LN(x + i * w / 4, y + h, x + i * w / 4, y + h - 8, sh(P().wood, .74), 1.3);
    s += LN(x, y + h - 5.4, x + w, y + h - 5.4, sh(P().wood, .84), 1.2);
    s += LN(x, y + h - 2.2, x + w, y + h - 2.2, sh(P().wood, .8), 1);
    s += LN(x, y + h - 5, x + w, y + h - 5, 'rgba(255,246,226,.16)', .6);
    return s;
  }
  function drawBridge(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = R(x, y, w, h, 'url(#ta-wood)', 'stroke="rgba(18,10,6,.45)" stroke-width=".7"');
    for (var i = 0; i < w / 6; i++) s += LN(x + i * 6, y + .6, x + i * 6, y + h - .6, sh(P().wood, .7), .9);
    s += LN(x, y + 1.4, x + w, y + 1.4, sh(P().wood, .55), 1.4);
    s += LN(x, y + h - 1.4, x + w, y + h - 1.4, sh(P().wood, .55), 1.4);
    return s;
  }
  function drawMonster(o) { P();
    var x = o.x, y = o.y, w = o.w, h = o.h;
    var s = E(x + w / 2, y + h, w * .42, 2.2, 'rgba(0,0,0,.35)');
    s += PG([x, y + h, x + w * .2, y + h * .4, x + w * .5, y, x + w * .8, y + h * .4, x + w, y + h], '#3e2620', 'stroke="rgba(12,6,4,.5)" stroke-width=".6"');
    s += PG([x + w * .2, y + h * .4, x + w * .5, y, x + w * .56, y + h * .5, x + w * .3, y + h], 'rgba(120,70,50,.5)');
    s += C(x + w * .35, y + h * .45, 1.8, '#ffcf6a') + C(x + w * .66, y + h * .45, 1.8, '#ffcf6a');
    return s;
  }

  /* ── 사람 ─────────────────────────────────── */
  function tmPersonArt(p, idx) { P();
    var x = p.x, y = p.y;
    var cols = ['#8a6a4a', '#6a5a7a', '#4f6e62', '#8a5a4a', '#5a648a', '#8a7a42', '#4a6a7a'];
    var col = cols[idx % cols.length];
    var skin = ['#e8c9a0', '#dcbb92', '#f0d3ae'][idx % 3];
    var hair = ['#3a2a20', '#2a2018', '#4a3524', '#6a5a4a'][idx % 4];
    var s = '<g class="tmperson" transform="translate(' + r1(x) + ',' + r1(y) + ') scale(1.18) translate(' + r1(-x) + ',' + r1(-y) + ')" data-id="' + es(p.id) + '" data-name="' + es(p.name) + '" data-x="' + r1(x) + '" data-y="' + r1(y) + '">';
    s += E(x, y + 1.2, 6.2, 2.2, 'rgba(0,0,0,.4)');
    // 다리
    s += R(x - 3.2, y - 6.6, 2.6, 6.8, '#3c3026', 'rx="1"');
    s += R(x + .6, y - 6.6, 2.6, 6.8, '#33281f', 'rx="1"');
    // 몸
    s += PL('M' + r1(x - 4.4) + ',' + r1(y - .6) + ' Q' + r1(x - 5) + ',' + r1(y - 9.4) + ' ' + r1(x - 1.8) + ',' + r1(y - 11.2) + ' Q' + r1(x) + ',' + r1(y - 12.4) + ' ' + r1(x + 1.8) + ',' + r1(y - 11.2) + ' Q' + r1(x + 5) + ',' + r1(y - 9.4) + ' ' + r1(x + 4.4) + ',' + r1(y - .6) + ' Q' + r1(x) + ',' + r1(y + 1.4) + ' ' + r1(x - 4.4) + ',' + r1(y - .6) + ' Z', col, 'stroke="rgba(14,8,4,.4)" stroke-width=".5"');
    s += PL('M' + r1(x - 3.2) + ',' + r1(y - 9.6) + ' Q' + r1(x) + ',' + r1(y - 7.4) + ' ' + r1(x + 3.2) + ',' + r1(y - 9.6) + '" fill="none" stroke="' + sh(col, .74) + '" stroke-width="1"');
    s += LN(x, y - 10.6, x, y - 1.4, 'rgba(20,12,8,.18)', .7);
    // 팔
    s += R(x - 5.8, y - 10.2, 2.2, 7, sh(col, .88), 'rx="1"');
    s += R(x + 3.6, y - 10.2, 2.2, 7, sh(col, .82), 'rx="1"');
    s += C(x - 4.7, y - 3, 1.5, skin) + C(x + 4.7, y - 3, 1.5, skin);
    // 머리
    s += R(x - 1.2, y - 13.4, 2.4, 3, sh(skin, .9));
    s += C(x, y - 15.2, 3.9, skin);
    s += C(x - 1.1, y - 16.4, 1.4, sh(skin, 1.1), 'opacity=".55"');
    s += '<path d="M' + r1(x - 4) + ',' + r1(y - 15.6) + ' Q' + r1(x - 4.6) + ',' + r1(y - 19.6) + ' ' + r1(x) + ',' + r1(y - 19.8) + ' Q' + r1(x + 4.6) + ',' + r1(y - 19.6) + ' ' + r1(x + 4) + ',' + r1(y - 15.6) + ' Q' + r1(x + 2.4) + ',' + r1(y - 17.6) + ' ' + r1(x) + ',' + r1(y - 17.4) + ' Q' + r1(x - 2.4) + ',' + r1(y - 17.6) + ' ' + r1(x - 4) + ',' + r1(y - 15.6) + ' Z" fill="' + hair + '"/>';
    // 얼굴
    s += C(x - 1.3, y - 15, .55, '#2b211a') + C(x + 1.3, y - 15, .55, '#2b211a');
    s += LN(x - 1.8, y - 16.6, x - .6, y - 16.9, 'rgba(40,26,16,.6)', .5);
    s += LN(x + .6, y - 16.9, x + 1.8, y - 16.6, 'rgba(40,26,16,.6)', .5);
    s += '<path d="M' + r1(x - 1) + ',' + r1(y - 13.4) + ' q' + r1(1) + ',' + r1(.7) + ' ' + r1(2) + ',0" fill="none" stroke="#a4695a" stroke-width=".6"/>';
    // 앞치마·소매 (상인은 앞치마)
    if (p.shop) s += R(x - 2.6, y - 8.2, 5.2, 7, '#d8ccae', 'rx="1" opacity=".9"');
    s += '<rect class="tmhit" x="' + r1(x - 22) + '" y="' + r1(y - 28) + '" width="44" height="46" onclick="A(\'tmPerson\',\'' + es(p.id) + '\')"/>';
    if (NT) s += C(x, y - 8, 6, 'url(#ta-glow)', 'opacity=".5"');
    s += '</g>';
    return s;
  }
  window.tmPersonArt = tmPersonArt;

  /* ── 걷는 내 모습 ─────────────────────────── */
  function walker(x, y) { P();
    var L = window.tmLook ? window.tmLook() : { cloak: '#b98a5a', head: '#e8c9a0', weapon: '#cfd6dc' };
    var body = L.cloak || '#b98a5a', dark = sh(body, .74), light = sh(body, 1.24);
    var skin = L.head || '#e8c9a0', hair = '#3a2a20', w = L.weapon || '#cfd6dc';
    var T = G.tw || {}, dir = T.dir || 's';
    var s = '<g id="tmMeG" class="twsprite" data-dir="' + dir + '" transform="translate(' + r1(x) + ',' + r1(y) + ')">';
    s += '<ellipse class="twsh" cx="0" cy="1.4" rx="7.4" ry="2.6" fill="rgba(0,0,0,.46)"/>';
    function legs() {
      return '<rect class="twleg twla" x="-3.5" y="-7.2" width="2.9" height="7.6" rx="1.2" fill="#3c3026"/>' +
        '<rect class="twleg twlb" x="0.6" y="-7.2" width="2.9" height="7.6" rx="1.2" fill="#33281f"/>' +
        '<rect x="-3.8" y="-1.2" width="3.3" height="1.8" rx=".8" fill="#241c16"/>' +
        '<rect x="0.5" y="-1.2" width="3.3" height="1.8" rx=".8" fill="#201913"/>';
    }
    function torso(face) {
      var t = '<path d="M-4.8,-1 Q-5.4,-9.6 -1.8,-12 Q0,-13.4 1.8,-12 Q5.4,-9.6 4.8,-1 Q0,1.6 -4.8,-1 Z" fill="' + body + '" stroke="rgba(14,8,4,.4)" stroke-width=".5"/>';
      t += '<path d="M-3.4,-11.2 Q0,-9.2 3.4,-11.2" fill="none" stroke="' + dark + '" stroke-width="1"/>';
      t += '<path d="M-4.4,-8.4 Q0,-6.6 4.4,-8.4" fill="none" stroke="' + dark + '" stroke-width=".8" opacity=".8"/>';
      t += '<path d="M-2.6,-12.6 Q0,-6 -1.2,0" fill="none" stroke="' + light + '" stroke-width=".7" opacity=".35"/>';
      // 팔
      t += '<path d="M-4.6,-11 Q-6.4,-7.6 -5.4,-4.4" fill="none" stroke="' + dark + '" stroke-width="2.6" stroke-linecap="round"/>';
      t += '<path d="M4.6,-11 Q6.4,-7.6 5.4,-4.4" fill="none" stroke="' + sh(body, .84) + '" stroke-width="2.6" stroke-linecap="round"/>';
      t += '<circle cx="-5.3" cy="-3.8" r="1.5" fill="' + skin + '"/><circle cx="5.3" cy="-3.8" r="1.5" fill="' + skin + '"/>';
      if (face) {
        t += '<path d="M-4.6,-14.6 Q-4.9,-18.6 0,-18.9 Q4.9,-18.6 4.6,-14.6 Q2.8,-16.6 0,-16.4 Q-2.8,-16.6 -4.6,-14.6 Z" fill="' + hair + '"/>';
        t += '<ellipse cx="0" cy="-15.4" rx="3.5" ry="3.9" fill="' + skin + '"/>';
        t += '<circle cx="-1.2" cy="-15.3" r=".55" fill="#2b211a"/><circle cx="1.2" cy="-15.3" r=".55" fill="#2b211a"/>';
        t += '<path d="M-.9,-13.6 q.9,.6 1.8,0" fill="none" stroke="#a4695a" stroke-width=".55"/>';
        t += '<path d="M-3.4,-16.8 q1,-.6 2,-.2" fill="none" stroke="rgba(40,26,16,.6)" stroke-width=".5"/>';
      } else {
        t += '<ellipse cx="0" cy="-15.6" rx="3.7" ry="3.9" fill="' + hair + '"/>';
        t += '<path d="M-3.4,-14 Q0,-12.4 3.4,-14" fill="none" stroke="' + sh(hair, .8) + '" stroke-width=".6" opacity=".6"/>';
      }
      return t;
    }
    s += '<g class="twdir twd-s">' + legs() + torso(true) + '<line x1="5.4" y1="-4.4" x2="7" y2="-16" stroke="' + w + '" stroke-width="1.4" stroke-linecap="round"/><line x1="5.4" y1="-4.4" x2="6.2" y2="-9" stroke="' + sh(w, .7) + '" stroke-width="2.6" stroke-linecap="round"/></g>';
    s += '<g class="twdir twd-n">' + legs() + torso(false) +
      '<path d="M-5.2,-1 Q-5.6,-9.6 -1.8,-12 Q0,-13 1.8,-12 Q5.6,-9.6 5.2,-1 Q3,-3.4 0,-3.4 Q-3,-3.4 -5.2,-1 Z" fill="' + sh(body, .72) + '" opacity=".9"/>' +
      '<line x1="5.6" y1="-4.4" x2="5" y2="-16" stroke="' + w + '" stroke-width="1.4" stroke-linecap="round"/></g>';
    var side = '<g class="twdir twd-e">' + legs() +
      '<path d="M-4.2,-1 Q-4.8,-9.6 -1.4,-12 Q1,-13.2 3.4,-11.6 Q5,-9 4.4,-1 Q0,1.4 -4.2,-1 Z" fill="' + body + '" stroke="rgba(14,8,4,.4)" stroke-width=".5"/>' +
      '<path d="M-3.6,-11 Q-5.8,-7 -4.8,-4" fill="none" stroke="' + dark + '" stroke-width="2.6" stroke-linecap="round"/>' +
      '<ellipse cx="1.4" cy="-15.4" rx="3.3" ry="3.8" fill="' + skin + '"/>' +
      '<path d="M-1.8,-15.4 Q-1.6,-19.4 1.6,-19.4 Q4.4,-19.2 4.6,-15.6 Q3,-17 1.4,-16.8 Q-.4,-17 -1.8,-15.4 Z" fill="' + hair + '"/>' +
      '<circle cx="2.6" cy="-15.3" r=".55" fill="#2b211a"/>' +
      '<path d="M2.2,-13.6 q.9,.4 1.6,0" fill="none" stroke="#a4695a" stroke-width=".55"/>' +
      '<line x1="4.6" y1="-4.4" x2="7.4" y2="-16.4" stroke="' + w + '" stroke-width="1.4" stroke-linecap="round"/></g>';
    s += side;
    s += '<g class="twdir twd-w"><g transform="scale(-1,1)">' + side.replace('<g class="twdir twd-e">', '<g>') + '</g></g>';
    s += '</g>';
    return s;
  }
  window.tmWalkFigure = walker;

  /* ── 바꿔 끼우기 ───────────────────────────── */
  var DRAW2 = {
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
  function install() {
    var T = window.TMK; if (!T || !T.DRAW) return;
    for (var k in DRAW2) T.DRAW[k] = DRAW2[k];
    // 팔레트·밤 상태를 지도마다 새로 잡는다
    var old = T.drawMap;
    T.drawMap = function (id) {
      PAL = pal(); NT = P().night; SN = P().snow;
      return old(id);
    };
  }
  install();
  var oldR = render;
  render = function () {
    oldR();
    try {
      if (G && UI.view === 'region' && window.tmIsTown && window.tmIsTown(G.place)) {
        PAL = pal(); NT = P().night; SN = P().snow;
        ensureDefs();
      }
    } catch (e) { }
  };
})();
