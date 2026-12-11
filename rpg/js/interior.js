/* ── 실내 화면: 가게·여관·신전·대장간 ───────────────────────
   문 앞에 서서 들어가면 카운터·진열한 물건·주인·손님이 보이는
   방이 열린다. 문으로 나오면 도시로 돌아온다. */
(function () {
  'use strict';
  var IW = 360, IH = 300;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function r1(n) { return Math.round(n * 10) / 10; }
  function K() { return window.TMK; }
  function sh(c, k) { return K() ? K().shade(c, k) : c; }
  function mixc(a, b, t) { return K() ? K().mix(a, b, t) : a; }
  function R(x, y, w, h, f, o) { return '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(Math.max(.4, w)) + '" height="' + r1(Math.max(.4, h)) + '" fill="' + f + '"' + (o ? ' ' + o : '') + '/>'; }
  function C(cx, cy, r, f, o) { return '<circle cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + r1(r) + '" fill="' + f + '"' + (o ? ' ' + o : '') + '/>'; }
  function E(cx, cy, rx, ry, f, o) { return '<ellipse cx="' + r1(cx) + '" cy="' + r1(cy) + '" rx="' + r1(rx) + '" ry="' + r1(ry) + '" fill="' + f + '"' + (o ? ' ' + o : '') + '/>'; }
  function PG(a, f, o) { var s = []; for (var i = 0; i < a.length; i += 2) s.push(r1(a[i]) + ',' + r1(a[i + 1])); return '<polygon points="' + s.join(' ') + '" fill="' + f + '"' + (o ? ' ' + o : '') + '/>'; }
  function LN(x1, y1, x2, y2, st, sw, o) { return '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" stroke="' + st + '" stroke-width="' + sw + '" stroke-linecap="round"' + (o ? ' ' + o : '') + '/>'; }
  function TX(x, y, t, fs, fill, o) { return '<text x="' + r1(x) + '" y="' + r1(y) + '" text-anchor="middle" font-size="' + (fs || 10) + '" font-weight="700" fill="' + (fill || '#f6e8cc') + '" stroke="#160f0a" stroke-width="2.6" paint-order="stroke"' + (o ? ' ' + o : '') + '>' + esc(t) + '</text>'; }

  /* 손님·주인 그림 */
  function figureAt(x, y, s, col, face) {
    var skin = '#e6c49a', hair = '#33251c';
    var s2 = E(x, y + 1.2, 6.4 * s, 2.4 * s, 'rgba(0,0,0,.4)');
    s2 += '<path d="M' + r1(x - 5 * s) + ',' + r1(y - .6 * s) + ' q0,' + r1(-10.5 * s) + ' ' + r1(5 * s) + ',' + r1(-11.4 * s) + ' q' + r1(5 * s) + ',' + r1(.9 * s) + ' ' + r1(5 * s) + ',' + r1(11.4 * s) + ' z" fill="' + col + '"/>';
    s2 += '<path d="M' + r1(x - 5 * s) + ',' + r1(y - 6 * s) + ' q' + r1(5 * s) + ',' + r1(2.2 * s) + ' ' + r1(10 * s) + ',0" fill="none" stroke="' + sh(col, .75) + '" stroke-width="' + r1(1 * s) + '"/>';
    s2 += C(x, y - 14.4 * s, 4.3 * s, skin);
    s2 += '<path d="M' + r1(x - 4.4 * s) + ',' + r1(y - 15.6 * s) + ' q' + r1(-1 * s) + ',' + r1(5 * s) + ' ' + r1(1.4 * s) + ',' + r1(7.6 * s) + ' q' + r1(-4 * s) + ',' + r1(-3.4 * s) + ' ' + r1(-2.6 * s) + ',' + r1(-6.6 * s) + ' z" fill="' + hair + '"/>';
    s2 += '<path d="M' + r1(x - 4 * s) + ',' + r1(y - 17 * s) + ' q' + r1(4 * s) + ',' + r1(-3.2 * s) + ' ' + r1(8 * s) + ',0" fill="' + hair + '"/>';
    if (face !== false) {
      s2 += '<circle cx="' + r1(x - 1.5 * s) + '" cy="' + r1(y - 14.6 * s) + '" r="' + r1(.7 * s) + '" fill="#33251c"/>';
      s2 += '<circle cx="' + r1(x + 1.5 * s) + '" cy="' + r1(y - 14.6 * s) + '" r="' + r1(.7 * s) + '" fill="#33251c"/>';
      s2 += '<path d="M' + r1(x - 1.2 * s) + ',' + r1(y - 12.4 * s) + ' q' + r1(1.2 * s) + ',' + r1(.9 * s) + ' ' + r1(2.4 * s) + ',0" fill="none" stroke="#a4695a" stroke-width="' + r1(.8 * s) + '"/>';
    }
    return s2;
  }

  function kindInfo(fac, k) {
    var map = {
      shop: { t: '잡화 상점', floor: '#6b5438', wall: '#4a3a2a', wood: '#7a5a38', accent: '#c9a15a' },
      smithy: { t: '대장간', floor: '#4a443e', wall: '#3a332e', wood: '#6a4a30', accent: '#d4662a' },
      inn: { t: '여관', floor: '#6a5238', wall: '#4e3c2c', wood: '#8a6440', accent: '#c9964a' },
      temple: { t: '신전', floor: '#5e5244', wall: '#4a3e34', wood: '#8a6a44', accent: '#e0c070' },
      guild: { t: '길드', floor: '#5c4a36', wall: '#40342a', wood: '#7a5a3a', accent: '#6a8aa8' },
      tavern: { t: '주점', floor: '#58422c', wall: '#3e2f22', wood: '#7e5834', accent: '#a8562e' },
      market: { t: '시장', floor: '#5e5644', wall: '#463c2e', wood: '#8a6a44', accent: '#b98a4a' },
      healer: { t: '치유소', floor: '#5e5a4c', wall: '#484238', wood: '#7a6650', accent: '#8ab08a' },
      library: { t: '도서관', floor: '#56483a', wall: '#3c3228', wood: '#6e5238', accent: '#8a6a4a' },
      warehouse: { t: '창고', floor: '#544636', wall: '#3a3028', wood: '#7a5a3a', accent: '#a08a5a' },
      shrine: { t: '사당', floor: '#5a5044', wall: '#443a30', wood: '#7a6046', accent: '#a88ac8' },
      armory: { t: '무기고', floor: '#4e4a44', wall: '#36322e', wood: '#6a4e34', accent: '#8a9aa8' },
      barracks: { t: '병영', floor: '#54483a', wall: '#3a3026', wood: '#6e5236', accent: '#8a7a5a' }
    };
    return map[fac] || map[k] || map.shop;
  }
  function facOf(b) {
    if (b.fac && window.FACIL && FACIL[b.fac]) return b.fac;
    var m = { shop: 'shop', inn: 'inn', temple: 'temple', smithy: 'smithy', guild: 'guild', market: 'market', tavern: 'tavern', healer: 'healer', library: 'library', warehouse: 'warehouse', shrine: 'shrine', armory: 'armory', barracks: 'barracks' };
    return m[b.k] || 'shop';
  }

  function scene(b, info, owner, guests) {
    var night = G.hour >= 20 || G.hour < 6;
    var s = '<svg class="insvg" viewBox="0 0 ' + IW + ' ' + IH + '" xmlns="http://www.w3.org/2000/svg">';
    s += '<defs>' +
      '<linearGradient id="infloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sh(info.floor, 1.15) + '"/><stop offset="1" stop-color="' + sh(info.floor, .72) + '"/></linearGradient>' +
      '<linearGradient id="inwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sh(info.wall, 1.28) + '"/><stop offset="1" stop-color="' + sh(info.wall, .82) + '"/></linearGradient>' +
      '<radialGradient id="inlamp" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient>' +
      '</defs>';
    // 벽과 바닥
    s += R(0, 0, IW, 186, 'url(#inwall)');
    s += R(0, 186, IW, IH - 186, 'url(#infloor)');
    // 벽 널빤지
    for (var i = 0; i < 12; i++) s += LN(i * 32 + 6, 0, i * 32 + 6, 186, 'rgba(0,0,0,.16)', 1.2);
    // 바닥 판자 (원근)
    for (var f = 0; f < 7; f++) {
      var yy = 190 + f * 17;
      s += LN(0, yy, IW, yy, 'rgba(0,0,0,.18)', 1);
    }
    for (var v = 0; v < 9; v++) s += LN(20 + v * 40 - (v - 4) * 3, 186, 20 + v * 46 - (v - 4) * 8, IH, 'rgba(0,0,0,.1)', 1);
    // 천장 들보
    s += R(0, 0, IW, 14, sh(info.wood, .62));
    for (var bm = 0; bm < 5; bm++) s += R(20 + bm * 78, 2, 9, 12, sh(info.wood, .82));
    // 벽 등잔
    var lamps = [[46, 54], [314, 54]];
    lamps.forEach(function (l) {
      s += R(l[0] - 2, l[1], 4, 10, '#3a3026');
      s += PG([l[0] - 5, l[1] + 2, l[0] + 5, l[1] + 2, l[0], l[1] - 7], night ? '#ffd48a' : '#e8d6a8', night ? 'class="tmglow"' : '');
      if (night) s += C(l[0], l[1] - 1, 34, 'url(#inlamp)');
    });

    /* 카운터 */
    var cy = 150;
    s += E(180, 206, 150, 10, 'rgba(0,0,0,.22)');
    s += R(44, cy, 272, 8, sh(info.wood, 1.2));
    s += R(44, cy + 8, 272, 44, sh(info.wood, .92));
    s += R(44, cy + 8, 272, 4, sh(info.wood, .74));
    for (var q = 0; q < 5; q++) s += LN(74 + q * 54, cy + 12, 74 + q * 54, cy + 50, 'rgba(0,0,0,.2)', 1.4);
    s += R(48, cy + 52, 264, 5, sh(info.wood, .66));

    /* 종류별 뒤쪽 */
    if (info.t === '대장간') {
      s += R(58, 96, 96, 58, '#2c2622');
      s += PG([58, 100, 154, 100, 142, 88, 70, 88], '#3a332c');
      s += C(106, 138, 24, night ? '#ff8a3a' : '#c0562a', 'opacity=".85" class="tmflame"');
      s += C(106, 138, 12, '#ffe0a0', 'opacity=".9"');
      s += R(188, 112, 66, 10, '#3c3c42') + R(206, 122, 30, 26, '#33333a');
      for (var ar = 0; ar < 4; ar++) s += LN(276, 92 + ar * 6, 300, 108 + ar * 5, '#b8c0c8', 2, 'opacity=".9"');
      s += R(268, 88, 34, 4, sh(info.wood, .8));
    } else if (info.t === '신전' || info.t === '사당') {
      s += R(96, 74, 168, 76, sh(info.wall, .9));
      s += PG([88, 76, 272, 76, 180, 34], sh(info.wood, .9));
      s += R(140, 86, 80, 62, sh(info.wall, 1.1));
      s += C(180, 78, 15, '#d8c9a4');
      s += '<path d="M165,78 q15,-20 30,0 q-8,10 -15,10 q-7,0 -15,-10 z" fill="#c2b48e"/>';
      for (var cd = 0; cd < 6; cd++) s += R(112 + cd * 26, 140, 4, 12, '#e8dcc0') + C(114 + cd * 26, 138, 2.4, night ? '#ffd48a' : '#f0e6c8', night ? 'class="tmflame"' : '');
    } else if (info.t === '여관') {
      s += R(50, 96, 116, 54, sh(info.wall, .9));
      s += R(56, 100, 104, 46, '#3a2c22');
      s += C(108, 126, 18, night ? '#ff9a4a' : '#8a4a2a', 'opacity=".8" class="tmflame"');
      for (var tb = 0; tb < 3; tb++) {
        s += R(196 + tb * 36, 118, 26, 5, sh(info.wood, 1.1));
        s += LN(200 + tb * 36, 123, 200 + tb * 36, 144, sh(info.wood, .8), 2.4);
        s += LN(218 + tb * 36, 123, 218 + tb * 36, 144, sh(info.wood, .8), 2.4);
      }
      s += R(196, 96, 132, 6, sh(info.wood, .8));
      for (var kr = 0; kr < 7; kr++) s += C(206 + kr * 17, 105, 3.4, '#d8b46a') + R(205 + kr * 17, 108, 2, 6, '#b09050');
    } else if (info.t === '길드' || info.t === '창고' || info.t === '무기고' || info.t === '병영') {
      s += R(58, 88, 110, 62, sh(info.wood, .9));
      s += R(64, 94, 98, 50, '#e0d2b0');
      for (var pp = 0; pp < 4; pp++) s += R(70 + (pp % 2) * 46, 98 + Math.floor(pp / 2) * 22, 36, 16, '#f2e8cc') + LN(74 + (pp % 2) * 46, 104 + Math.floor(pp / 2) * 22, 96 + (pp % 2) * 46, 104 + Math.floor(pp / 2) * 22, '#9a8a70', .9) + LN(74 + (pp % 2) * 46, 108 + Math.floor(pp / 2) * 22, 92 + (pp % 2) * 46, 108 + Math.floor(pp / 2) * 22, '#9a8a70', .8);
      for (var cr = 0; cr < 3; cr++) s += R(196 + cr * 44, 108, 34, 32, sh(info.wood, 1.05)) + R(196 + cr * 44, 108, 34, 4, sh(info.wood, .8)) + LN(213 + cr * 44, 108, 213 + cr * 44, 140, sh(info.wood, .7), 1.2);
    } else if (info.t === '주점') {
      s += R(52, 96, 108, 54, '#3e2f22');
      s += C(106, 124, 17, night ? '#ff8a3a' : '#7a4022', 'opacity=".8" class="tmflame"');
      for (var br = 0; br < 3; br++) s += E(200 + br * 42, 138, 17, 8, sh(info.wood, .95)) + R(185 + br * 42, 120, 30, 18, sh(info.wood, 1.05)) + E(200 + br * 42, 120, 15, 4, sh(info.wood, .8));
      s += R(196, 96, 128, 5, sh(info.wood, .78));
      for (var mg = 0; mg < 5; mg++) s += R(204 + mg * 22, 90, 8, 7, '#c8b48a') + LN(206 + mg * 22, 97, 206 + mg * 22, 101, '#c8b48a', 1.2);
    } else {
      // 상점·시장·치유소·도서관: 진열장
      s += R(52, 92, 256, 56, sh(info.wood, .86));
      s += R(54, 94, 252, 52, sh(info.wall, .72));
      for (var shf = 0; shf < 2; shf++) s += R(56, 116 + shf * 24, 248, 3, sh(info.wood, 1.1));
      var goods = ['#c2743f', '#8a9a5a', '#b8a04a', '#7a6a9a', '#a85a4a', '#5a8a8a', '#c9a15a', '#8a6a4a'];
      for (var gi = 0; gi < 14; gi++) {
        var gx = 64 + (gi % 7) * 34, gy = 96 + Math.floor(gi / 7) * 24;
        var gc = goods[gi % goods.length];
        if (gi % 3 === 0) s += R(gx, gy + 10, 13, 10, gc) + R(gx + 1, gy + 8, 11, 3, sh(gc, 1.2));
        else if (gi % 3 === 1) s += C(gx + 7, gy + 15, 6.4, gc) + C(gx + 4.4, gy + 12.6, 2.2, sh(gc, 1.3), 'opacity=".6"');
        else s += PG([gx, gy + 20, gx + 14, gy + 20, gx + 11, gy + 6, gx + 3, gy + 6], gc);
      }
    }

    /* 진열 물건 이름표 (앞 카운터 위) */
    var gs = guests || [];
    // 주인
    s += figureAt(178, 152, 1.16, info.accent === '#d4662a' ? '#6a4a30' : '#8a5a3a');
    s += R(146, 152, 64, 14, 'rgba(12,9,6,.72)', 'rx="3"');
    s += TX(178, 163, owner || '주인', 10.5, '#ffe6be');
    // 손님
    gs.slice(0, 3).forEach(function (g, i) {
      var gx = 68 + i * 96, gy = 232 + (i % 2) * 14;
      s += figureAt(gx, gy, 1.22, ['#6a7a8a', '#8a6a5a', '#5a7a6a'][i % 3]);
      s += R(gx - 26, gy + 2, 52, 12, 'rgba(12,9,6,.6)', 'rx="3"');
      s += TX(gx, gy + 12, g.name || '손님', 9.4, '#e8d6b4');
    });
    // 문
    s += R(140, 236, 80, 64, '#1a1410');
    s += R(146, 242, 68, 58, '#2a2018');
    s += LN(180, 242, 180, 300, sh(info.wood, .7), 1.6);
    s += C(170, 272, 2.6, '#c9a15a') + C(190, 272, 2.6, '#c9a15a');
    if (night) s += PG([146, 242, 214, 242, 214, 300, 146, 300], '#ffcf7a', 'opacity=".12"');
    s += TX(180, 232, '문', 10, '#e8d6b4');
    s += '</svg>';
    return s;
  }

  /* ── 화면 ─────────────────────────────────── */
  function renderInside(sc) {
    if (!G.inside) { go('region'); return; }
    var b = window.twFindB ? window.twFindB(G.inside.key) : null;
    var fac = G.inside.fac, info = kindInfo(fac, b ? b.k : 'shop');
    var F = window.FACIL && FACIL[fac];
    var owner = F ? F.owner : (b && b.n) || '주인';
    var open = F && window.facOpenNow ? facOpenNow(fac) : (G.hour >= 7 && G.hour < 21);
    var reg = REG[G.place] || {};
    var shopIds = (reg.shop || []).slice(0, 4);
    var gs = [];
    try {
      var ppl = window.twPeople ? window.twPeople() : [];
      gs = ppl.filter(function (p) { return p.id !== 'me'; }).slice(0, 3).map(function (p) { return { name: p.name }; });
    } catch (e) { }
    if (!gs.length) gs = [{ name: '길손' }, { name: '마을 사람' }];
    var h = '<div class="pad" style="padding-bottom:2px">' +
      '<div class="actline">' + esc(reg.name || '') + ' · ' + info.t + '</div>' +
      '<h2 style="font-size:20px;color:var(--gold3);margin-top:2px">' + esc((b && b.n) || info.t) + '</h2>' +
      '<div class="small">' + G.hour + '시 · ' + (open ? '문을 열었다' : '문을 닫았다') + ' · 주인 ' + esc(owner) + '</div></div>' +
      '<div class="inwrap">' + scene(b, info, owner, gs) + '</div>' +
      '<div class="pad" style="padding-top:8px">';
    if (F) {
      h += '<div class="card"><h3>' + esc(F.owner) + '</h3><div class="small">' + esc(F.personality) + '</div>' +
        '<p class="lead" style="margin:6px 0 0">“' + esc(F.line) + '”</p></div>';
    }
    h += '<div class="grid2 mt6">';
    if (F) h += '<button class="btn gold" onclick="A(\'insideTalk\')">말을 건다</button>';
    if (fac === 'shop' || fac === 'market' || fac === 'armory') h += '<button class="btn" onclick="A(\'insideShop\')">물건을 사고판다</button>';
    if (fac === 'smithy') h += '<button class="btn" onclick="A(\'insideForge\')">무기를 맡긴다</button>';
    if (fac === 'inn') h += '<button class="btn" onclick="A(\'insideSleep\')">하룻밤 청한다</button>';
    if (fac === 'temple' || fac === 'shrine') h += '<button class="btn" onclick="A(\'insidePray\')">기도한다</button>';
    if (fac === 'guild') h += '<button class="btn" onclick="A(\'insideQuest\')">의뢰를 본다</button>';
    if (fac === 'tavern') h += '<button class="btn" onclick="A(\'insideDrink\')">한 잔 청한다</button>';
    if (fac === 'healer') h += '<button class="btn" onclick="A(\'insideHeal\')">상처를 치료한다</button>';
    if (fac === 'library') h += '<button class="btn" onclick="A(\'insideRead\')">책을 읽는다</button>';
    h += '<button class="btn ghost" onclick="A(\'insideLeave\')">문으로 나간다</button></div>';
    if (shopIds.length) {
      h += '<div class="sechead"><span>진열한 물건</span></div><div class="grid2">' +
        shopIds.map(function (id) {
          return '<button class="btn sm" onclick="go(\'shop\')">' + esc(itemName(id)) + '</button>';
        }).join('') + '</div>';
    }
    h += '<div class="small mt10">짚어서 걸어온 문 앞에서 들어왔다. 문으로 나가면 다시 거리로 돌아간다.</div></div>';
    sc.innerHTML = h;
  }
  VIEWS.inside = renderInside;

  ACT.enterInside = function (key) {
    var b = window.twFindB ? window.twFindB(key) : null; if (!b) { toast('그런 건물이 없다'); return; }
    var fac = facOf(b);
    if (window.FACIL && FACIL[fac] && window.facOpenNow && !facOpenNow(fac)) {
      toast('문이 닫혀 있다 · 영업 시간이 아니다');
      modal('<h3>' + esc(b.n || fac) + '</h3><p class="lead">문이 굳게 닫혀 있다. 안에서 인기척이 나지 않는다.</p>' +
        '<div class="small">영업 ' + FACIL[fac].open + '시 ~ ' + (FACIL[fac].close > 24 ? (FACIL[fac].close - 24) + '시' : FACIL[fac].close + '시') + ' · 지금 ' + G.hour + '시</div>' +
        '<button class="btn ghost wide mt10" onclick="closeModal()">돌아선다</button>');
      return;
    }
    G.inside = { key: key, fac: fac, place: G.place };
    go('inside');
  };
  ACT.insideLeave = function () {
    var keep = G.inside;
    G.inside = null;
    UI.view = 'region';
    if (keep && keep.key) { var T = G.tw; if (T) { /* 문 앞 그대로 */ } }
    render();
    toast('밖으로 나왔다');
  };
  ACT.insideTalk = function () {
    var fac = G.inside && G.inside.fac;
    if (fac && window.ACT.facEnter) { ACT.facEnter(fac); return; }
    toast('주인이 웃으며 고개를 끄덕였다');
  };
  ACT.insideShop = function () { go('shop'); };
  ACT.insideForge = function () { go('forge'); };
  ACT.insideQuest = function () { go('quest'); };
  ACT.insideSleep = function () {
    var rg = REG[G.place] || {};
    if (!rg.inn) { toast('여기엔 여관이 없다'); return; }
    G.inside = null; ACT.inn();
  };
  ACT.insidePray = function () { G.inside = null; go('faith'); };
  ACT.insideDrink = function () {
    if (G.gold < 3) { toast('금화가 모자란다'); return; }
    gold(-3); G.fatigue = Math.max(0, G.fatigue - 8); advance(1);
    toast('따뜻한 술 한 잔에 기운이 돌아온다'); render();
  };
  ACT.insideHeal = function () {
    if (G.hp >= hpMax()) { toast('다친 곳이 없다'); return; }
    if (G.gold < 12) { toast('금화 12가 필요하다'); return; }
    gold(-12); G.hp = Math.min(hpMax(), G.hp + Math.round(hpMax() * .5));
    toast('상처를 감아 주었다'); render();
  };
  ACT.insideRead = function () { advance(1); toast('책장을 넘기며 시간을 보냈다'); render(); };
})();
