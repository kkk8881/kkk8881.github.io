/* ── 여정 화면: 비스듬히 내려다보는 길 위 ──────────────────────
   일행이 짐수레를 끌며 길 위를 걷고, 탈것(걸음·말·수레·배·날개)에 따라
   걷는 모습과 빠르기가 달라진다. 길가의 행상인·경비병·여행자·강도·
   짐승도 제 갈 길을 간다. 오른쪽 위 곁지도에 지나온 길과 앞길이 뜬다. */
(function () {
  'use strict';

  var ART = {
    forest: 'forest', plains: 'plains', steppe: 'steppe', snow: 'snow', desert: 'sand',
    swamp: 'swamp', mount: 'canyon', coast: 'coast', ash: 'ash', ruin: 'ruin', lake: 'lake'
  };
  var MEANN = { walk: '걷기', horse: '말', cart: '수레', boat: '배', fly: '날개' };
  var SPD = { walk: 1, horse: 1.58, cart: .82, boat: 1.18, fly: 2.15 };

  function el(id) { return document.getElementById(id); }
  function region(id) { return (window.BIGMAP && BIGMAP.byId) ? BIGMAP.byId[id] : null; }
  function ro(word) {
    var w = String(word || ''), c = w.charCodeAt(w.length - 1);
    if (c < 0xac00 || c > 0xd7a3) return '로';
    return ((c - 0xac00) % 28) === 0 || ((c - 0xac00) % 28) === 8 ? '로' : '으로';
  }
  function num(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }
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

  /* ── 곁지도 ───────────────────────────────── */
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
    var nxt = pts[Math.min(pts.length - 1, (pos.seg || 0) + 1)] || pts[pts.length - 1] || pos;
    var ang = Math.atan2(nxt[1] - pos.y, nxt[0] - pos.x) * 180 / Math.PI + 90;
    out += '<g transform="translate(' + pos.x + ',' + pos.y + ') rotate(' + ang.toFixed(1) + ')">' +
      '<path d="M0,' + (-s * 7) + ' L' + (s * 4.6) + ',' + (s * 5) + ' L0,' + (s * 2.2) + ' L' + (-s * 4.6) + ',' + (s * 5) + ' Z" fill="#ffe0a0" stroke="#5a3f18" stroke-width="' + s * .7 + '"/>' +
      '<circle cx="0" cy="0" r="' + s * 9 + '" fill="none" stroke="#ffd88a" stroke-width="' + s * .9 + '" opacity=".38"/></g>';
    svg.innerHTML = out;
  }

  /* ── 장면 ─────────────────────────────────── */
  function sceneFor(j) {
    var W = 56, H = 130;
    var terr = terrainAt((posAt(Math.max(0, j.km - j.left)) || {}).x || 0, (posAt(Math.max(0, j.km - j.left)) || {}).y || 0);
    var reg = ART[terr] || 'plains';
    var R = rng('jv|' + reg + '|' + (j.mean || 'walk'));
    var actors = [];
    /* 길가 나무·풀 */
    for (var i = 0; i < 46; i++) {
      var side = R() < 0.5 ? -1 : 1;
      var x = W / 2 + side * (7 + R() * 18);
      if (x < 2 || x > W - 2) continue;
      var pine = reg === 'forest' || reg === 'snow' || reg === 'canyon';
      actors.push({ kind: 'tree', src: pine ? 'img/iso/tree-pine.png' : 'img/iso/tree-oak.png', x: x, y: R() * H, h: 4.2 + R() * 3, dir: 1, a: 0.95 });
    }
    for (var b = 0; b < 26; b++) {
      actors.push({ kind: 'bush', src: 'img/iso/bush.png', x: 3 + R() * (W - 6), y: R() * H, h: 0.7 + R() * 0.6, dir: 1, a: 0.9 });
    }
    for (var r2 = 0; r2 < 9; r2++) {
      actors.push({ kind: 'rock', src: 'img/iso/rock.png', x: 3 + R() * (W - 6), y: R() * H, h: 0.6 + R() * 0.7, dir: 1, a: 0.92 });
    }
    /* 길 위의 사람들 */
    var walkers = [
      { src: 'img/npc/sp-pilgrim.png', n: '여행자', h: 1.7, speed: 0.7 },
      { src: 'img/npc/npc-merchant.png', n: '행상인', h: 1.72, speed: 0.62 },
      { src: 'img/npc/npc-guard.png', n: '경비병', h: 1.78, speed: 0.8 }
    ];
    for (var w = 0; w < 6; w++) {
      var wk = walkers[Math.floor(R() * walkers.length)];
      actors.push({
        kind: 'npc', src: wk.src, x: W / 2 + (R() - 0.5) * 5, y: R() * H, h: wk.h,
        wander: 1.6, speed: wk.speed, dir: R() < 0.5 ? -1 : 1, moving: 1, phase: R() * 6
      });
    }
    if (reg === 'forest' || reg === 'steppe' || reg === 'plains') {
      for (var a2 = 0; a2 < 3; a2++) {
        actors.push({ kind: 'npc', src: 'img/btl/deer.png', x: W / 2 + (R() < 0.5 ? -1 : 1) * (9 + R() * 12), y: R() * H, h: 1.5, wander: 3, speed: 0.4, dir: 1, moving: 0, phase: R() * 6 });
      }
    }
    return { W: W, H: H, actors: actors, region: reg };
  }
  function rng(s) { var x = 0; for (var i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) % 2147483647; if (!x) x = 13; return function () { x = x * 16807 % 2147483647; return (x - 1) / 2147483646; }; }

  function tpl() {
    var j = G.journey;
    return '<div class="isowrap jvw">' +
      '<section class="isostage" id="jvStage">' +
      '<div class="isoplate" style="max-width:58%"><span class="k" id="jvK">길 위 · 걷기</span>' +
      '<b id="jvTitle">…</b><span class="d" id="jvSub"></span></div>' +
      (j.night ? '<div class="jvnighttag">밤길</div>' : '') +
      '<div class="jvmini"><div class="jvminitop"><span>가던 길</span><em id="jvMiniKm"></em></div>' +
      '<div class="jvminibox"><div id="jvMap"></div><svg class="jvroute" id="jvRoute" xmlns="http://www.w3.org/2000/svg"></svg>' +
      '<div class="jvcompass">북</div></div></div>' +
      '<div class="jvwxc" id="jvWxc"><b id="jvWxN">맑음</b><i>·</i><span id="jvHour">낮</span><i>·</i><span id="jvTerr">들판</span></div>' +
      '<div class="jvprog2"><div class="jvbar2"><i id="jvBar"></i><b id="jvMark"></b></div>' +
      '<div class="jvtxt2"><span><b id="jvKm">0</b> / <span id="jvKmAll">0</span>킬로미터</span><em id="jvPace">아직 걷기 전</em></div></div>' +
      '<div class="isoctl isoui" id="jvMounts"></div>' +
      '</section>' +
      '<aside class="isoside">' +
      '<div class="isosh"><span class="k">길 위</span><h3 id="jvHeadT">…</h3>' +
      '<div class="isorem"><b id="jvLeft"></b><span>킬로미터 남음</span><em id="jvDayTxt"></em></div></div>' +
      '<div class="isosec">탈것</div><div class="jvmounts2" id="jvMountList"></div>' +
      '<div class="isosec">길과 몸</div><div class="jvstat2" id="jvStats"></div>' +
      '<div class="isobtns2">' +
      '<div class="grid2"><button class="btn gold" id="jvStep" onclick="A(\'bmStep\')">하루 걷기</button>' +
      '<button class="btn" id="jvRun" onclick="A(\'bmRun\')">자동으로 간다</button></div>' +
      '<div class="grid3 mt6"><button class="btn ghost sm" onclick="A(\'jvTrot\')">빠르게</button>' +
      '<button class="btn ghost sm" onclick="A(\'bmNight\')">밤길</button>' +
      '<button class="btn ghost sm" onclick="A(\'bmRest\')">하루 묵기</button></div>' +
      '<div class="grid2 mt6"><button class="btn ghost sm" onclick="A(\'bmBuy\')">보급 5일</button>' +
      '<button class="btn ghost sm" onclick="A(\'bmStop\')">길에서 멈춘다</button></div></div>' +
      '<div class="isosec">기록</div><div class="jvlog2" id="jvLog"></div>' +
      '</aside></div>';
  }

  function mountBar() {
    var j = G.journey, host = el('jvMounts'); if (!host || !j) return;
    var atPort = /port/.test((region(G.place) || {}).kind || '');
    var list = [['walk', '걷기'], ['horse', '말'], ['cart', '수레'], ['fly', '날개']];
    if (atPort || j.mean === 'boat') list.push(['boat', '배']);
    host.innerHTML = list.map(function (m) {
      return '<button class="' + (j.mean === m[0] ? 'on' : '') + '" onclick="A(\'jvMount\',\'' + m[0] + '\')">' + m[1] + '</button>';
    }).join('');
    var lst = el('jvMountList');
    if (lst) lst.innerHTML = list.map(function (m) {
      return '<button class="jvm2' + (j.mean === m[0] ? ' on' : '') + '" onclick="A(\'jvMount\',\'' + m[0] + '\')">' + m[1] + '</button>';
    }).join('');
  }
  function statsHtml() {
    var j = G.journey;
    function bar(label, v, max, cls) {
      var pc = Math.max(0, Math.min(100, Math.round((v || 0) / Math.max(1, max) * 100)));
      return '<div class="isob"><span>' + label + '</span><i><b class="' + (cls || '') + '" style="width:' + pc + '%"></b></i><em>' + Math.round(v || 0) + '</em></div>';
    }
    return bar('식량', j.food, 10) + bar('물', j.water, 10, 'mp') + bar('기력', j.fatigue, 100, 'hg') +
      bar('체력', G.hp, (window.eff ? eff().hp : 100)) + bar('배부름', G.hunger, 100, 'hg');
  }
  function hourName() {
    if (UI.jvCamp) return '밤 · 야영';
    if (G.journey && G.journey.night) return '밤길';
    var f = Math.min(1, Math.max(0, (Date.now() - (UI.jvT || Date.now())) / 21000));
    return f < .14 ? '새벽' : f < .52 ? '낮' : f < .84 ? '해질녘' : '저녁';
  }

  function sync() {
    var j = G.journey; if (!j) return;
    var sc = ISO.scene();
    var walked = Math.max(0, j.km - j.left);
    var to = region(j.to);
    var tname = to ? to.name : '…';
    var known = !!(G.ww && G.ww.seen && G.ww.seen[j.to]);
    var dest = known ? tname : '안개 너머';
    var t1 = el('jvTitle'), h1 = el('jvHeadT'), k1 = el('jvK');
    if (t1) t1.textContent = dest + ro(dest);
    if (h1) h1.textContent = dest + ro(dest);
    if (k1) k1.textContent = '길 위 · ' + (MEANN[j.mean] || '걷기') + (j.run ? ' · 빠르게' : '') + (j.night ? ' · 밤길' : '');
    var sub = el('jvSub');
    if (sub) sub.textContent = G.day + '일째 · ' + hourName() + ' · ' + (G.weather || '맑음');
    var kma = el('jvKmAll'); if (kma) kma.textContent = num(j.km);
    var km = el('jvKm'); if (km) km.textContent = num(walked);
    var bar = el('jvBar'), mark = el('jvMark');
    var pc = j.km ? Math.min(100, walked / j.km * 100) : 0;
    if (bar) bar.style.width = pc.toFixed(1) + '%';
    if (mark) mark.style.left = pc.toFixed(1) + '%';
    var pace = el('jvPace');
    if (pace) pace.innerHTML = j.day > 0 ? ('오늘 <i>' + num(j.today || 0) + '</i>킬로미터 · ' + j.day + '일째') : '아직 걷기 전';
    var lf = el('jvLeft'); if (lf) lf.textContent = num(j.left);
    var dt = el('jvDayTxt'); if (dt) dt.textContent = j.day + '일째';
    var mk = el('jvMiniKm'); if (mk) mk.textContent = num(j.left) + '킬로미터 남음';
    var wn = el('jvWxN'); if (wn) wn.textContent = G.weather || '맑음';
    var hr = el('jvHour'); if (hr) hr.textContent = hourName();
    var st = el('jvStats'); if (st) st.innerHTML = statsHtml();
    var lg = el('jvLog');
    if (lg && !lg.querySelector('.jvrow')) {
      lg.innerHTML = '<div class="isoempty">아직 길에서 남길 말이 없다.<br>하루를 걸으면 여기에 기록이 쌓인다.</div>';
    }
    mountBar();
    if (sc) {
      ISO.setNight(!!j.night || !!UI.jvCamp);
      sc.dusk = !j.night && hourName() === '해질녘';
      ISO.setWeather(G.weather);
      ISO.setMount(j.mean || 'walk');
      ISO.setWalk(!!j.run || !!UI.jRun, ({ walk: 2.2, horse: 3.4, cart: 1.7, boat: 2.4, fly: 4.4 }[j.mean] || 2.2));
    }
    drawMiniRoute();
  }

  /* ── 화면 붙이기 ───────────────────────────── */
  VIEWS.journey = function (sc) {
    var j = G.journey;
    if (!j) { go('bigmap'); return; }
    UI.jvCamp = 0;
    if (!UI.jvT) UI.jvT = Date.now();
    sc.innerHTML = tpl();
    var d = sceneFor(j);
    var S = ISO.mount({
      stage: el('jvStage'), mode: 'journey', region: d.region, w: d.W, h: d.H,
      start: { x: d.W / 2, y: 24 }, actors: d.actors, noMini: true,
      night: !!j.night, weather: G.weather, speed: 2.6,
      party: { mount: j.mean || 'walk', members: (function () {
        var mm = [];
        try {
          (G.party || []).slice(0, 2).forEach(function (id, i) {
            var c = (window.COMPS && COMPS[id]) || null;
            if (c && c.fig) mm.push({ src: c.fig, h: 1.72, gap: 1.1 + i * .9, dir: 1 });
          });
          if (mm.length) mm.push({ src: 'img/npc/sp-handcart.png', h: 0.85, gap: 2.8, dir: 1 });
        } catch (e) { }
        return mm;   /* v59: 실제 동료가 있을 때만 */
      })() },
      road: (function () {
        var pts = [], R = rng('road|' + d.region);
        var x = d.W / 2;
        for (var y = -10; y <= d.H + 10; y += 5) { x += (R() - 0.5) * 3.2; x = Math.max(d.W * 0.3, Math.min(d.W * 0.7, x)); pts.push({ k: 'road', x: x, y: y }); }
        return pts;
      })()
    });
    ISO.setMount(j.mean || 'walk');
    ISO.setWalk(!!j.run || !!UI.jRun, 2.2);
    if (window.BIGMAP && BIGMAP.mountMap) BIGMAP.mountMap('jv');
    fitMini();
    if (window.BIGMAP && BIGMAP.refreshJourney) BIGMAP.refreshJourney(true);
    sync();
    setTimeout(function () { if (UI.view === 'journey') { fitMini(); try { BIGMAP.refreshJourney(true); } catch (e) { } sync(); } }, 260);
    if (UI.jvTimer) clearInterval(UI.jvTimer);
    UI.jvTimer = setInterval(function () { if (UI.view !== 'journey') { clearInterval(UI.jvTimer); UI.jvTimer = null; return; } try { sync(); } catch (e) { } }, 420);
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
    if (ISO.scene()) ISO.setMount(mean);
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
