/* ── 여정 화면: 필드를 걷는 큰 화면 + 곁지도 ──────────────────
   MMORPG 필드처럼 일행이 화면 가운데에 있고, 배경과 길가의 것들
   (나무·바위·이정표)이 흘러가며 카메라가 일행을 따라간다.
   한쪽 구석의 작은 지도에 지금 자리 화살표·지나온 길·앞길 점선이 뜬다.
   걷기·말·수레·배·날개로 갈아탈 수 있고, 속도는 bigmap의 MEANS 값과 맞춘다. */
(function () {
  'use strict';

  /* 지형 → 그림 */
  var ART = {
    forest: 'img/bg/forest.jpg', plains: 'img/bg/plains.jpg', steppe: 'img/art/steppe.jpg',
    snow: 'img/bg/snow.jpg', desert: 'img/art/desert.jpg', swamp: 'img/art/swamp.jpg',
    mount: 'img/art/mount.jpg', coast: 'img/art/coast.jpg', ash: 'img/art/ash.jpg',
    ruin: 'img/art/ruin.jpg', lake: 'img/art/lake.jpg'
  };
  /* 지형별로 일행이 서는 자리: [가로 %, 바닥에서 %, 사람 키 %] */
  var SPOT = {
    forest: [50, 14, 27], plains: [45, 14, 27], steppe: [35, 14, 27], snow: [49, 13, 26],
    desert: [38, 14, 27], swamp: [45, 14, 27], mount: [61, 13, 26], coast: [61, 14, 26],
    ash: [41, 14, 27], ruin: [50, 14, 27], lake: [26, 14, 26]
  };
  var WXN = { '맑음': '맑음', '비': '비', '눈': '눈', '안개': '안개', '바람': '바람' };
  var MEANN = { walk: '걷기', horse: '말', cart: '수레', boat: '배', fly: '날개' };
  /* 탈것 속도: bigmap의 MEANS와 같은 값 (날개만 이 화면에서 더한다) */
  var SPD = { walk: 1, horse: 1.58, cart: .82, boat: 1.18, fly: 2.15 };

  function el(id) { return document.getElementById(id); }
  function region(id) { return (window.BIGMAP && BIGMAP.byId) ? BIGMAP.byId[id] : null; }
  function pct(v) { return (Math.round(v * 10) / 10) + '%'; }
  /* 받침에 맞춰 '으로/로' */
  function ro(word) {
    var w = String(word || ''), c = w.charCodeAt(w.length - 1);
    if (c < 0xac00 || c > 0xd7a3) return '로';
    return ((c - 0xac00) % 28) === 0 || ((c - 0xac00) % 28) === 8 ? '로' : '으로';
  }
  function artsOf(terr) { return ART[terr] || ART.plains; }
  function terrainAt(x, y) {
    var best = 'plains', bd = 1e9, L = (window.BIGMAP && BIGMAP.list) || [];
    for (var i = 0; i < L.length; i++) {
      var r = L[i], d = Math.hypot(r.x - x, r.y - y);
      if (d < bd) { bd = d; best = r.terr; }
    }
    return best;
  }
  function posAt(km) {
    var j = G.journey, pts = j && j.pts;
    if (!pts || pts.length < 2) return null;
    if (km <= 0) return { x: pts[0][0], y: pts[0][1] };
    var acc = 0;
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

  /* ── 길가에 흘러가는 것들 ─────────────────────── */
  var PROPS = [
    { src: 'img/art/prop-tree.png', h: 40, b: 2, dur: 30, delay: -4, o: .96 },
    { src: 'img/art/prop-rock.png', h: 13, b: 1, dur: 17, delay: -11, o: .95 },
    { src: 'img/art/prop-post.png', h: 17, b: 2, dur: 22, delay: -18, o: .95 },
    { src: 'img/art/prop-tree.png', h: 26, b: 5, dur: 21, delay: -14, o: .9 },
    { src: 'img/art/prop-rock.png', h: 8, b: 3, dur: 13, delay: -6, o: .9 },
    { src: 'img/art/prop-tree.png', h: 18, b: 8, dur: 16, delay: -2, o: .82 }
  ];
  var NEAR = [
    { src: 'img/art/prop-rock.png', h: 26, b: -6, dur: 11, delay: -3, o: .55 },
    { src: 'img/art/prop-tree.png', h: 62, b: -8, dur: 15, delay: -9, o: .42 }
  ];
  function propHtml(list, cls) {
    return list.map(function (p) {
      return '<img class="' + cls + '" src="' + p.src + '" alt="" style="height:' + p.h + '%;bottom:' + p.b + '%;' +
        'opacity:' + p.o + ';animation-duration:calc(' + p.dur + 's / var(--pace,1));animation-delay:' + p.delay + 's">';
    }).join('');
  }

  /* 발밑 흙먼지·풀 실루엣 */
  function groundSvg(terr) {
    var pal = { forest: '#141b10', plains: '#1a160e', steppe: '#1e1a10', snow: '#20242a', desert: '#241d12', swamp: '#12170f', mount: '#191713', coast: '#141811', ash: '#171310', ruin: '#171712', lake: '#101511' }[terr] || '#16130e';
    var s = 20260911, rand = function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    var g1 = '', g2 = '';
    for (var i = 0; i < 130; i++) {
      var x = rand() * 1600, h = 8 + rand() * 34, w = 2 + rand() * 3.4;
      var lean = (rand() - .5) * 12;
      g1 += 'M' + (x).toFixed(0) + ',150 Q' + (x + lean * .5).toFixed(0) + ',' + (150 - h * .6).toFixed(0) + ' ' + (x + lean).toFixed(0) + ',' + (150 - h).toFixed(0) +
        ' Q' + (x + lean * .4 + w).toFixed(0) + ',' + (150 - h * .5).toFixed(0) + ' ' + (x + w).toFixed(0) + ',150';
    }
    for (var k = 0; k < 24; k++) {
      var bx = rand() * 1600, by = 132 + rand() * 16, rx = 6 + rand() * 20, ry = 2 + rand() * 5;
      g2 += '<ellipse cx="' + bx.toFixed(0) + '" cy="' + by.toFixed(0) + '" rx="' + rx.toFixed(0) + '" ry="' + ry.toFixed(0) + '"/>';
    }
    var grass = '<path d="' + g1 + '" fill="' + pal + '"/>';
    var rocks = '<g fill="' + pal + '">' + g2 + '</g>';
    return '<svg viewBox="0 0 1600 150" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' +
      '<g opacity=".92">' + grass + '</g>' +
      '<g transform="translate(1600,0)" opacity=".92">' + grass + '</g>' +
      rocks + '<g transform="translate(1600,0)">' + rocks + '</g></svg>';
  }

  function wxIcon(w) {
    if (w === '비') return '<svg class="wxi" viewBox="0 0 16 16" fill="none" stroke="#bcd3e0" stroke-width="1.2"><path d="M3.4 9.6a2.6 2.6 0 0 1 .3-5.1A3.4 3.4 0 0 1 9.9 5a2.3 2.3 0 0 1 .4 4.6"/><path d="M5 12.2l-.7 2M8 12.2l-.7 2M11 12.2l-.7 2"/></svg>';
    if (w === '눈') return '<svg class="wxi" viewBox="0 0 16 16" fill="none" stroke="#cfe4ef" stroke-width="1.1"><path d="M8 2v12M2.8 5l10.4 6M13.2 5L2.8 11"/><path d="M8 4.4l1.4-1.2M8 4.4L6.6 3.2M8 11.6l1.4 1.2M8 11.6l-1.4 1.2"/></svg>';
    if (w === '안개') return '<svg class="wxi" viewBox="0 0 16 16" fill="none" stroke="#c3cbc9" stroke-width="1.2"><path d="M2.4 5.4h11.2M3.6 8.2h8.8M2.8 11h10.4"/></svg>';
    if (w === '바람') return '<svg class="wxi" viewBox="0 0 16 16" fill="none" stroke="#cfd8d2" stroke-width="1.2"><path d="M2 6h7.2a2 2 0 1 0-2-2"/><path d="M2.6 9.6h5.6a1.9 1.9 0 1 1-1.9 1.9"/></svg>';
    return '<svg class="wxi" viewBox="0 0 16 16" fill="none" stroke="#f0d79a" stroke-width="1.2"><circle cx="8" cy="8" r="3"/><path d="M8 1.6v1.6M8 12.8v1.6M1.6 8h1.6M12.8 8h1.6M3.5 3.5l1.1 1.1M11.4 11.4l1.1 1.1M12.5 3.5l-1.1 1.1M4.6 11.4l-1.1 1.1"/></svg>';
  }

  function tpl() {
    return '<div class="jv3">' +
      '<section class="jvstage" id="jvStage">' +
        '<div class="jvworld" id="jvWorld"><div class="jvpic" id="jvPicA"></div><div class="jvpic" id="jvPicB"></div></div>' +
        '<div class="jvhaze"></div>' +
        '<div class="jvprops" id="jvProps">' + propHtml(PROPS, 'jvp') + '</div>' +
        '<div class="jvground" id="jvGround"></div>' +
        '<div class="jvwalk" id="jvWalk"></div>' +
        '<div class="jvnear" id="jvNear">' + propHtml(NEAR, 'jvn') + '</div>' +
        '<div class="jvclouds" id="jvClouds"><i style="top:6%;animation-duration:34s;animation-delay:-4s"></i><i style="top:22%;height:18%;animation-duration:46s;animation-delay:-22s"></i><i style="top:40%;height:13%;width:42%;animation-duration:28s;animation-delay:-12s"></i></div>' +
        '<div class="jvlight"></div><div class="jvwarm"></div><div class="jvsun"></div><div class="jvstars"></div>' +
        '<div class="jvwx" id="jvWx"></div>' +
        '<div class="jvplate"><span class="k" id="jvK">길 위 · 걷기</span><b id="jvTitle">…로</b><span class="d" id="jvSub"></span></div>' +
        '<div class="jvwxc" id="jvWxc">' + wxIcon('맑음') + '<b id="jvWxN">맑음</b><i>·</i><span id="jvHour">저녁</span><i>·</i><span id="jvTerr">들판</span></div>' +
        '<div class="jvprog"><div class="jvprogline"><i id="jvBar"></i><b id="jvMark"></b></div>' +
          '<div class="jvprogtxt"><span><b id="jvKm">0</b> / <span id="jvKmAll">0</span>킬로미터</span><em id="jvPace">오늘 0킬로미터</em></div></div>' +
        '<div class="jvact" id="jvAct"></div>' +
        '<div class="jvmini"><div class="jvminitop"><span>가던 길</span><em id="jvMiniKm"></em></div>' +
          '<div class="jvminibox"><div id="jvMap"></div>' +
            '<svg class="jvroute" id="jvRoute" xmlns="http://www.w3.org/2000/svg"></svg>' +
            '<div class="jvcompass">북</div>' +
            '<div class="bmscale"><i id="bmScaleBar"></i><span id="bmScaleTxt"></span></div>' +
          '</div></div>' +
      '</section>' +
      '<aside class="jvside">' +
        '<div class="jvhead"><span class="k">길 위</span><h3 id="jvHeadT">…로</h3><div class="jvrem" id="jvRem"></div></div>' +
        '<div class="jvmounts" id="jvMounts"></div>' +
        '<div class="jvstats" id="jvStats"></div>' +
        '<div class="jvbtns"><div class="grid2"><button class="btn gold" id="jvStep" onclick="A(\'bmStep\')">하루 걷기</button>' +
        '<button class="btn" id="jvRun" onclick="A(\'bmRun\')">자동으로 간다</button></div>' +
        '<div class="grid3 mt6"><button class="btn ghost sm" onclick="A(\'jvTrot\')" id="jvTrot">빠르게</button>' +
        '<button class="btn ghost sm" onclick="A(\'bmNight\')">밤길</button>' +
        '<button class="btn ghost sm" onclick="A(\'bmRest\')">하루 묵기</button></div>' +
        '<div class="grid2 mt6"><button class="btn ghost sm" onclick="A(\'bmBuy\')">보급 5일</button>' +
        '<button class="btn ghost sm" onclick="A(\'bmStop\')">길에서 멈춘다</button></div></div>' +
        '<div class="jvlog" id="jvLog"></div>' +
      '</aside></div>';
  }

  /* ── 곁지도: 길 전체가 들어오게 맞춘다 ─────────────── */
  function fitMini() {
    var j = G.journey, pts = j && j.pts; if (!pts || pts.length < 2) return;
    if (!window.BIGMAP || !BIGMAP.BW) return;
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    pts.forEach(function (p) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]);
      y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    });
    if (x1 < x0) return;
    var b = BIGMAP.mapBox(), BW = BIGMAP.BW;
    var w = Math.max(220, (x1 - x0) * 1.34), h = Math.max(150, (y1 - y0) * 1.34);
    var vw = Math.max(w, h * (b.w / Math.max(1, b.h)));
    UI.bmZoom = Math.max(.28, Math.min(3.2, (BW * 1.06) / vw));
    BIGMAP.centerOn((x0 + x1) / 2, (y0 + y1) / 2);
    var svg = document.querySelector('#jvMap svg.bmmap');
    if (svg && BIGMAP.viewBox) svg.setAttribute('viewBox', BIGMAP.viewBox().map(function (v) { return Math.round(v * 100) / 100; }).join(' '));
  }

  /* 내 자리 화살표가 있는 곁지도 길 */
  function drawMiniRoute() {
    var svg = el('jvRoute'), j = G.journey;
    if (!svg || !j || !window.BIGMAP || !BIGMAP.viewBox) return;
    var vb = BIGMAP.viewBox();
    svg.setAttribute('viewBox', vb.map(function (v) { return Math.round(v * 100) / 100; }).join(' '));
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    var s = 2 * vb[2] / 300;
    var d = '', walked = '', acc = 0;
    var traveled = Math.max(0, j.km - j.left);
    var pts = j.pts || [];
    if (pts.length > 1) {
      d = 'M' + pts[0][0] + ',' + pts[0][1];
      for (var i = 1; i < pts.length; i++) {
        d += ' L' + pts[i][0] + ',' + pts[i][1];
        var seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        if (acc + seg <= traveled) { walked += (walked ? ' L' : 'M') + pts[i][0] + ',' + pts[i][1]; }
        else if (acc < traveled) {
          var t = (traveled - acc) / (seg || 1);
          walked += (walked ? ' L' : 'M') + pts[i - 1][0] + ',' + pts[i - 1][1] + ' L' +
            (pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t) + ',' + (pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t);
        }
        acc += seg;
      }
    }
    var pos = posAt(traveled) || { x: 0, y: 0 };
    var to = region(j.to);
    var out = '<path d="' + d + '" fill="none" stroke="#e7d3a6" stroke-width="' + s * 1.6 + '" stroke-dasharray="' + s * 3 + ' ' + s * 5 + '" opacity=".55" stroke-linecap="round"/>';
    if (walked) out += '<path d="' + walked + '" fill="none" stroke="#f0c987" stroke-width="' + s * 2 + '" opacity=".95" stroke-linecap="round"/>';
    if (to) {
      out += '<circle cx="' + to.x + '" cy="' + to.y + '" r="' + s * 6 + '" fill="none" stroke="#f3dfb4" stroke-width="' + s * 1.2 + '" opacity=".8"/>';
      out += '<circle cx="' + to.x + '" cy="' + to.y + '" r="' + s * 2 + '" fill="#f3dfb4"/>';
    }
    /* 지금 자리 화살표: 가는 쪽을 본다 */
    var nxt = pts[Math.min(pts.length - 1, (pos.seg || 0) + 1)] || pts[pts.length - 1] || pos;
    var ang = Math.atan2(nxt[1] - pos.y, nxt[0] - pos.x) * 180 / Math.PI + 90;
    out += '<g transform="translate(' + pos.x + ',' + pos.y + ') rotate(' + ang.toFixed(1) + ')">' +
      '<path d="M0,' + (-s * 7) + ' L' + (s * 4.6) + ',' + (s * 5) + ' L0,' + (s * 2.2) + ' L' + (-s * 4.6) + ',' + (s * 5) + ' Z" fill="#ffe0a0" stroke="#5a3f18" stroke-width="' + s * .7 + '"/>' +
      '<circle cx="0" cy="0" r="' + s * 9 + '" fill="none" stroke="#ffd88a" stroke-width="' + s * .9 + '" opacity=".38"/></g>';
    svg.innerHTML = out;
  }

  /* ── 그림·사람·탈것 ─────────────────────────────── */
  var curArt = null;
  function paintArt(terr) {
    if (terr === curArt) return;
    var src = artsOf(terr);
    var A = el('jvPicA'), B = el('jvPicB');
    if (!A || !B) return;
    curArt = terr;
    if (!A.classList.contains('on')) {
      A.style.backgroundImage = 'url("' + src + '")'; A.classList.add('on');
      B.style.backgroundImage = 'url("' + src + '")';
    } else {
      B.style.backgroundImage = 'url("' + src + '")';
      B.classList.add('on');
      setTimeout(function () {
        A.style.backgroundImage = 'url("' + src + '")';
        B.classList.remove('on');
      }, 1200);
    }
    var gr = el('jvGround');
    if (gr) gr.innerHTML = groundSvg(terr);
  }

  function walkersHtml(x, by, hh) {
    return '<i class="jvstep" style="left:' + pct(x + 12.6) + ';bottom:' + pct(by + 5.0) + ';width:7%"></i>' +
      '<i class="jvstep" style="left:' + pct(x + 6.2) + ';bottom:' + pct(by + 2.4) + ';width:8.4%"></i>' +
      '<i class="jvstep" style="left:' + pct(x - 3) + ';bottom:' + pct(by - 1.6) + ';width:10%"></i>' +
      '<img class="jvf a" alt="" src="img/btl/ally-archer.png" style="left:' + pct(x + 12.4) + ';bottom:' + pct(by + 6.4) + ';animation-delay:-.55s">' +
      '<img class="jvf g" alt="" src="img/btl/ally-guard.png" style="left:' + pct(x + 5.6) + ';bottom:' + pct(by + 3.6) + ';animation-delay:-.25s">' +
      '<img class="jvf front" alt="" src="' + (window.heroFigUrl ? heroFigUrl() : 'img/btl/hero.png') + '" style="left:' + pct(x - 3) + ';bottom:' + pct(by) + '">';
  }
  function mountHtml(mean, x, by, hh) {
    if (mean === 'horse') {
      return '<i class="jvmshadow" style="left:' + pct(x + 9) + ';bottom:' + pct(by - 2) + ';width:26%"></i>' +
        '<img class="jvm horse2" alt="" src="img/art/mount-horse.png" style="left:' + pct(x + 21) + ';bottom:' + pct(by + 2.2) + ';height:' + pct(hh * .8) + '">' +
        '<img class="jvm horse1" alt="" src="img/art/mount-horse.png" style="left:' + pct(x - 6) + ';bottom:' + pct(by) + ';height:' + pct(hh * 1.18) + '">' +
        '<i class="jvhoof h1" style="left:' + pct(x + 2) + ';bottom:' + pct(by - 1) + '"></i>' +
        '<i class="jvhoof h2" style="left:' + pct(x + 9) + ';bottom:' + pct(by - 1) + '"></i>';
    }
    if (mean === 'cart') {
      return '<i class="jvmshadow" style="left:' + pct(x + 12) + ';bottom:' + pct(by - 2) + ';width:32%"></i>' +
        '<img class="jvm cart" alt="" src="img/art/mount-cart.png" style="left:' + pct(x - 2) + ';bottom:' + pct(by) + ';height:' + pct(hh * 1.02) + '">' +
        '<img class="jvf front" alt="" src="' + (window.heroFigUrl ? heroFigUrl() : 'img/btl/hero.png') + '" style="left:' + pct(x + 15) + ';bottom:' + pct(by - .8) + ';height:' + pct(hh * 1.02) + '">' +
        '<i class="jvhoof h1" style="left:' + pct(x + 4) + ';bottom:' + pct(by - 1) + '"></i>';
    }
    if (mean === 'boat') {
      var bx = 22, bby = 6;
      return '<img class="jvm boat flip" alt="" src="img/art/mount-boat.png" style="left:' + pct(bx) + ';bottom:' + pct(bby) + ';height:' + pct(hh * 1.12) + '">' +
        '<i class="jvwake a" style="left:' + pct(bx - 6) + ';bottom:' + pct(bby + 1) + '"></i>' +
        '<i class="jvwake b" style="left:' + pct(bx + 22) + ';bottom:' + pct(bby + 1) + '"></i>';
    }
    if (mean === 'fly') {
      return '<i class="jvflyshadow" style="left:' + pct(x + 6) + ';bottom:6%"></i>' +
        '<img class="jvm fly flip" alt="" src="img/art/mount-griffin.png" style="left:' + pct(x - 4) + ';bottom:46%;height:' + pct(hh * .95) + '">';
    }
    return walkersHtml(x, by, hh);
  }

  function paintParty(mean, terr) {
    var w = el('jvWalk'); if (!w) return;
    var key = mean + '|' + terr;
    if (w.dataset.k === key) return;
    w.dataset.k = key;
    var spot = SPOT[terr] || SPOT.plains;
    w.innerHTML = mountHtml(mean, spot[0], spot[1], spot[2]);
    var st = el('jvStage');
    if (st) st.setAttribute('data-mean', mean);
  }

  function paintWx(w) {
    var host = el('jvWx'); if (!host) return;
    var key = (w || '맑음') + '|' + (curArt || '');
    if (host.dataset.k === key) return;
    host.dataset.k = key;
    var h = '';
    if (w === '비') h = '<div class="rain"></div><div class="rain b"></div>';
    else if (w === '눈') h = '<div class="snow a"></div><div class="snow b"></div>';
    else if (w === '안개') h = '<div class="fog"></div><div class="fog b"></div>';
    else if (w === '바람') h = '<div class="wind"></div><div class="dust"></div>';
    else h = '<div class="dust"></div>';
    host.innerHTML = h;
    var st = el('jvStage'); if (st) st.setAttribute('data-wx', w || '맑음');
  }

  function lightOf() {
    var j = G.journey;
    if (UI.jvCamp) return 'night';
    if (j.night) return 'night';
    var f = Math.min(1, Math.max(0, (Date.now() - (UI.jvT || Date.now())) / 21000));
    if (f < .14) return 'dawn';
    if (f < .52) return 'day';
    if (f < .84) return 'dusk';
    return 'evening';
  }
  function hourName() {
    if (UI.jvCamp) return '밤 · 야영';
    if (G.journey && G.journey.night) return '밤길';
    var L = lightOf();
    return ({ dawn: '새벽', day: '낮', dusk: '해질녘', evening: '저녁', night: '밤' })[L] || '낮';
  }

  function mountBar() {
    var j = G.journey, host = el('jvMounts'); if (!host || !j) return;
    var atPort = /port/.test((region(G.place) || {}).kind || '');
    var list = [['walk', '걷기'], ['horse', '말'], ['cart', '수레'], ['fly', '날개']];
    if ((atPort || j.mean === 'boat' || j.path && (region(j.to) || {}).kind === 'port') && j.mean !== 'boat') list.push(['boat', '배']);
    else if (j.mean === 'boat') list.push(['boat', '배']);
    host.innerHTML = '<span class="k">탈것</span>' + list.map(function (m) {
      return '<button class="jvmbtn' + (j.mean === m[0] ? ' on' : '') + '" onclick="A(\'jvMount\',\'' + m[0] + '\')">' + m[1] + '</button>';
    }).join('') + '<em>' + (j.mean === 'walk' ? '걸어서 가는 중' : MEANN[j.mean] + ro(MEANN[j.mean]) + ' 가는 중') + '</em>';
  }

  function sync() {
    var j = G.journey; if (!j) return;
    var st = el('jvStage'); if (!st) return;
    var walked = Math.max(0, j.km - j.left);
    var fr = region(j.from) || { x: 0, y: 0 };
    var p = posAt(walked) || { x: fr.x, y: fr.y };
    var terr = terrainAt(p.x, p.y);
    paintArt(terr);
    paintParty(j.mean || 'walk', terr);
    paintWx(G.weather);
    st.setAttribute('data-light', lightOf());
    st.classList.toggle('fast', !!UI.jRun);
    st.classList.toggle('run', !!j.run);
    st.style.setProperty('--pace', ({ walk: 1, horse: 1.7, cart: .82, boat: .95, fly: 2.2 }[j.mean] || 1) * (j.run ? 1.3 : 1));

    var to = region(j.to);
    var tname = to ? to.name : '…';
    var known = !!(G.ww && G.ww.seen && G.ww.seen[j.to]);
    var dest = known ? tname : '안개 너머';
    var tt = el('jvTitle'), ht = el('jvHeadT');
    if (tt) tt.textContent = dest + ro(dest);
    if (ht) ht.textContent = dest + ro(dest);
    var k = el('jvK');
    if (k) k.textContent = '길 위 · ' + (MEANN[j.mean] || '걷기') + (j.run ? ' · 빠르게' : '') + (j.off ? ' · 길 밖' : '');
    var tEl = el('jvTerr'); if (tEl) tEl.textContent = (BIGMAP.terrain[terr] || { n: '들판' }).n;
    var wn = el('jvWxN'); if (wn) wn.textContent = WXN[G.weather] || G.weather || '맑음';
    var wxc = el('jvWxc');
    if (wxc && wxc.dataset.w !== G.weather) {
      wxc.dataset.w = G.weather;
      wxc.innerHTML = wxIcon(G.weather) + '<b id="jvWxN">' + (WXN[G.weather] || G.weather) + '</b><i>·</i><span id="jvHour">' + hourName() + '</span><i>·</i><span id="jvTerr">' + (BIGMAP.terrain[terr] || { n: '들판' }).n + '</span>';
    }
    var hEl = el('jvHour'); if (hEl) hEl.textContent = hourName();

    var pctv = j.km ? Math.min(100, walked / j.km * 100) : 0;
    var bar = el('jvBar'), mark = el('jvMark');
    if (bar) bar.style.width = pctv.toFixed(1) + '%';
    if (mark) mark.style.left = pctv.toFixed(1) + '%';
    var km = el('jvKm'); if (km) km.textContent = Math.round(walked);
    var kma = el('jvKmAll'); if (kma) kma.textContent = Math.round(j.km);
    var pace = el('jvPace');
    if (pace) pace.innerHTML = j.day > 0 ? ('오늘 <i>' + Math.round(j.today || 0) + '</i>킬로미터 · ' + j.day + '일째') : '아직 걷기 전';
    var mkm = el('jvMiniKm'); if (mkm) mkm.textContent = Math.round(j.left) + '킬로미터 남음';
    var act = el('jvAct');
    if (act) {
      act.classList.toggle('on', !!UI.jRun);
      if (UI.jRun) act.innerHTML = (MEANN[j.mean] || '걷기') + '으로 간다 · <i>' + Math.round(walked) + '</i>킬로미터';
    }
    drawMiniRoute();
    mountBar();
    var lg = el('jvLog');
    if (lg && !lg.querySelector('.jvrow')) {
      lg.innerHTML = '<div class="jvempty">아직 길에서 남길 말이 없다.<br>하루를 걸으면 여기에 기록이 쌓인다.</div>';
    }
  }

  function tick() {
    if (UI.view !== 'journey' || !G || !G.journey) { if (UI.jvTimer) { clearInterval(UI.jvTimer); UI.jvTimer = null; } return; }
    try { sync(); } catch (e) { }
  }

  /* ── 화면 ─────────────────────────────────────────── */
  VIEWS.journey = function (sc) {
    var j = G.journey;
    if (!j) { go('bigmap'); return; }
    curArt = null;
    UI.jvCamp = 0;
    if (!UI.jvT) UI.jvT = Date.now();
    sc.innerHTML = tpl();
    if (window.BIGMAP && BIGMAP.mountMap) BIGMAP.mountMap('jv');
    fitMini();
    if (window.BIGMAP && BIGMAP.refreshJourney) BIGMAP.refreshJourney(true);
    sync();
    setTimeout(function () { if (UI.view === 'journey') { fitMini(); try { BIGMAP.refreshJourney(true); } catch (e) { } sync(); } }, 260);
    if (UI.jvTimer) clearInterval(UI.jvTimer);
    UI.jvTimer = setInterval(tick, 320);
  };

  function spdOf(mean) {
    var j = G.journey; if (!j) return 1;
    var s = SPD[mean] || 1;
    if (j.off) s *= .93;
    if (j.night) s *= 1.14;
    if (j.run) s *= 1.22;
    return s;
  }
  ACT.jvMount = function (mean) {
    var j = G.journey; if (!j || !SPD[mean]) return;
    if (j.mean === mean) return;
    if (mean === 'horse' && G.gold < 4) { toast('말을 빌릴 값이 모자란다'); return; }
    j.mean = mean; j.spd = spdOf(mean);
    if (mean === 'fly') j.flyAt = j.day;
    var names = { walk: '걸어서 간다', horse: '말로 갈아탔다', cart: '수레에 실었다', boat: '배로 건넌다', fly: '날개로 떠올랐다' };
    j.log.push({ d: j.day, t: names[mean], k: 'place' });
    toast(names[mean]);
    try { refreshJourney(); } catch (e) { }
    sync();
  };
  ACT.jvTrot = function () {
    var j = G.journey; if (!j) return;
    j.run = j.run ? 0 : 1;
    j.spd = spdOf(j.mean);
    toast(j.run ? '빠르게 걷는다 · 기력이 더 든다' : '보통 걸음으로 돌아왔다');
    if (j.run) { j.fatigue = clamp((j.fatigue || 0) + 2, 0, 100); G.fatigue = j.fatigue; }
    sync();
  };

  /* 하루가 바뀌면 빛을 새로 시작한다(아침 → 낮 → 해질녘) */
  var __bmStep = ACT.bmStep;
  if (__bmStep) ACT.bmStep = function () {
    var before = G.journey ? G.journey.day : 0;
    if (G.journey && G.journey.run) {
      G.journey.fatigue = clamp((G.journey.fatigue || 0) + 3, 0, 100); G.fatigue = G.journey.fatigue;
    }
    var r = __bmStep.apply(this, arguments);
    if (G.journey && G.journey.day !== before) { UI.jvT = Date.now(); UI.jvCamp = 0; }
    setTimeout(function () { try { sync(); } catch (e) { } }, 30);
    return r;
  };
  var __bmRest = ACT.bmRest;
  if (__bmRest) ACT.bmRest = function () {
    var r = __bmRest.apply(this, arguments);
    UI.jvCamp = 1; UI.jvT = Date.now();
    setTimeout(function () { try { sync(); } catch (e) { } }, 30);
    return r;
  };
  var __bmNight = ACT.bmNight;
  if (__bmNight) ACT.bmNight = function () {
    var r = __bmNight.apply(this, arguments);
    if (G.journey) G.journey.spd = spdOf(G.journey.mean);
    setTimeout(function () { try { sync(); } catch (e) { } }, 30);
    return r;
  };
})();
