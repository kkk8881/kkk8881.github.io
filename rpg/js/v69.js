/* ── ?v=69 첫인상 결함 7종 수정 ────────────────────────────────────────
   ① 우측 패널 「불러오는 중…」 빈 상태 — 제목 화면에서도 실제 내용(기록·처음 걸음)을 채운다
   ② 큰 지도 하단 설명이 내비게이션 바에 가리는 문제 — 아래 여백·스크롤 확보(style-v69.css)
   ③ 승리 화면 업적 알림이 「싸움에서 이겼다」 제목을 가리는 문제 — 알림 띠와 결과판을 재어 분리
   ④ 「사냥한다」 단추·「이동함」 문구 가장자리 잘림 — 다가가기 판을 화면 안으로 붙이고 문구 여백 확보
   ⑤ 새 캐릭터 큰 지도 「가 본 곳 122」 — 실제로 가 본 고장(G.visited)만 센다
   ⑥ 제작 목록 전 항목이 같은 ⚒ 문자 — 결과물 갈래별 붓그림 아이콘
   ⑦ 잡화 상점 「약초 목걸이」가 회복약 그림 — 목걸이·반지 전용 그림(ic-charm·ic-ring)

   검사용: V69.facts(), V69.panelFacts(), V69.mapFacts(), V69.iconFacts(), V69.winFacts(),
          V69.engageFacts(), V69.clipFacts() */
(function () {
  'use strict';
  var V = { VER: 69, MOD: '첫인상-결함-7종' };
  window.V69 = V;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function regName(id) { try { return (window.REG && REG[id] && REG[id].name) || id || ''; } catch (e) { return id || ''; } }
  function pname(id) { try { return (window.COMPS && COMPS[id] && COMPS[id].name) || id; } catch (e) { return id; } }
  function num(n) { try { return window.num ? num(n) : String(n); } catch (e) { return String(n); } }

  /* ══ ① 우측 패널 — 실제 내용 ═══════════════════════════════════════ */
  var CFG = {
    /* 제목 화면 첫걸음 — 새로 시작한 이가 무엇을 하면 되는지 한눈에 */
    steps: [
      '이름·성별·직업을 고른다',
      '안개 마을에서 첫 의뢰를 받는다',
      '성문 밖 들판에서 꿩을 사냥한다'
    ]
  };

  function saveLine() {
    var d = null;
    try { d = window.V67 && V67.slotDesc ? V67.slotDesc('auto') : ''; } catch (e) { }
    if (!d) { try { d = V67.slotDesc('slot1'); } catch (e) { } }
    return d || '';
  }

  function todoPlay() {
    if (!window.G) return '';
    var g = G;
    if (g.journey && !g.journey.done) {
      return '가던 길 · ' + Math.max(1, g.journey.day) + '일째 · 남은 ' + (window.fmt ? fmt(g.journey.left * (window.RI || 1)) : '') + '리';
    }
    var q = null;
    try {
      if (g.quests) {
        Object.keys(g.quests).forEach(function (id) {
          if (q) return;
          var st = g.quests[id]; var d = window.QUESTS && QUESTS[id];
          if (d && st && st.state !== '완료') q = { t: '의뢰 · ' + d.name, n: st.n || 0, c: d.count };
        });
      }
    } catch (e) { }
    if (q) return q.t + ' (' + q.n + '/' + q.c + ')';
    var b = null;
    try {
      (g.board || []).forEach(function (x) { if (!b && x && x.taken && !x.done) b = x; });
    } catch (e) { }
    if (b) return '게시판 · ' + b.name + ' (' + b.n + '/' + b.count + ')';
    try {
      if (g.guide != null && window.GUIDE_STEPS && g.guide < GUIDE_STEPS.length) {
        return '첫걸음 · ' + GUIDE_STEPS[g.guide][0];
      }
    } catch (e) { }
    return '들판으로 나가 사냥하거나, 게시판에서 일감을 찾아보라.';
  }

  function playPanel() {
    var r = regName(G.place);
    var hp = Math.round(G.hp), hpm = Math.round(window.hpMax ? hpMax() : 0);
    var wt = 0, cap = 0;
    try { wt = window.bagWeight ? bagWeight() : 0; cap = window.bagCapMax ? bagCapMax() : 0; } catch (e) { }
    var party = [];
    try { party = (G.party || []).map(pname); } catch (e) { }
    var h = '<div class="v69p">' +
      '<div class="sechead"><span>지금</span></div>' +
      '<div class="v69pwhere"><b>' + esc(r) + '</b><span>' + (G.day || 1) + '일째 · ' + esc(G.season || '') + ' · ' + esc(G.weather || '') + '</span></div>' +
      '<div class="small">' + esc(G.name || '이름 없음') + ' · ' + (G.level || 1) + '단계' +
        (G.jobName ? ' · ' + esc(G.jobName) : '') + (window.titleName && titleName() ? ' · ' + esc(titleName()) : '') + '</div>' +
      '<div class="v69pstat"><span>체력 <b>' + hp + '</b> / ' + hpm + '</span><span>금화 <b>' + num(G.gold || 0) + '</b></span></div>' +
      (cap ? '<div class="small">짐 ' + (Math.round(wt * 10) / 10) + ' / ' + cap + '</div>' : '') +
      '<div class="sechead"><span>일행</span></div>' +
      (party.length ? '<div class="small">' + esc(party.slice(0, 5).join(' · ')) + (party.length > 5 ? ' 외 ' + (party.length - 5) + '명' : '') + '</div>'
        : '<div class="small">혼자 걷는다</div>') +
      '<div class="sechead"><span>지금 할 일</span></div>' +
      '<div class="v69ptodo">' + esc(todoPlay()) + '</div>' +
      '<div class="sechead"><span>빠른 길</span></div>' +
      '<div class="grid2 v69pbtns">' +
        '<button class="btn sm" onclick="go(\'bigmap\')">큰 지도</button>' +
        '<button class="btn sm" onclick="go(\'quest\')">기록</button>' +
        '<button class="btn sm" onclick="go(\'bag\')">가방</button>' +
        '<button class="btn sm" onclick="go(\'settings\')">설정</button>' +
      '</div></div>';
    return h;
  }

  function titlePanel() {
    var sv = saveLine();
    var h = '<div class="v69p">' +
      '<div class="sechead"><span>잿불의 서</span></div>' +
      '<div class="v69pwhere"><b>해무 대륙</b><span>불이 꺼진 뒤의 이야기</span></div>' +
      '<div class="v69ptodo">' + (sv
        ? '이어서 할 기록이 있다. 「이어서 하기」를 누르면 그 자리에서 이어진다.'
        : '아직 이야기를 시작하지 않았다. 「새로 시작하기」를 누르면 이 자리에 지금 서 있는 곳·일행·할 일이 뜬다.') + '</div>' +
      (sv ? '<div class="sechead"><span>이어서 할 기록</span></div><div class="v69psave">' + esc(sv) + '</div>' : '') +
      '<div class="sechead"><span>처음이라면</span></div>' +
      '<ol class="v69psteps">' + CFG.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' +
      '<div class="sechead"><span>빠른 길</span></div>' +
      '<div class="grid2 v69pbtns">' +
        (sv ? '<button class="btn sm gold" onclick="ACT.titleContinue()">이어서 하기</button>' : '') +
        '<button class="btn sm" onclick="A(\'titleNew\')">새로 시작하기</button>' +
        '<button class="btn sm" onclick="A(\'titleTrial\')">연습하기</button>' +
      '</div></div>';
    return h;
  }

  V.panel = function () {
    var el = document.getElementById('sidepanel');
    if (!el) return '';
    var onTitle = !window.G || (window.UI && UI.view === 'title');
    var h = onTitle ? titlePanel() : playPanel();
    if (el.getAttribute('data-v69') !== '1' || el.innerHTML !== h) el.innerHTML = h;
    el.setAttribute('data-v69', '1');
    return h;
  };
  V.panelFacts = function () {
    var el = document.getElementById('sidepanel');
    var txt = el ? (el.innerText || '').replace(/\s+/g, ' ').trim() : '';
    return {
      ver: V.VER, mode: (window.G && !(window.UI && UI.view === 'title')) ? 'play' : 'title', ready: !!(el && el.getAttribute('data-v69') === '1'),
      text: txt.slice(0, 400), loading: /불러오는 중/.test(txt), todo: (el && el.querySelector('.v69ptodo') || {}).textContent || '',
      buttons: el ? [].slice.call(el.querySelectorAll('button')).map(function (b) { return b.textContent.trim(); }) : [],
      width: el ? el.offsetWidth : 0
    };
  };

  /* ══ ⑤ 가 본 곳 — 실제로 가 본 고장만 센다 ═════════════════════════ */
  V.markPlace = function () {
    if (!window.G || !G.place) return;
    if (!G.visited) {
      G.visited = {};
      /* 옛 기록: 실제로 옮겨 다닌 발자취(mapTrail)만 되살린다 */
      try { (G.mapTrail || []).forEach(function (id) { if (window.REG && REG[id]) G.visited[id] = { day: G.day || 1 }; }); } catch (e) { }
    }
    if (!G.visited[G.place]) G.visited[G.place] = { day: G.day || 1 };
  };
  V.visitedIds = function () {
    if (!window.G) return [];
    try { return Object.keys(G.visited || {}).filter(function (id) { return window.REG && REG[id]; }); } catch (e) { return []; }
  };
  V.mapFacts = function () {
    var meta = document.querySelector('.bmmeta');
    var t = meta ? (meta.innerText || '').replace(/\s+/g, ' ').trim() : '';
    var m = t.match(/가 본 곳\s*(\d+)/);
    return { ver: V.VER, meta: t, seenCount: m ? Number(m[1]) : null, visited: V.visitedIds().length,
      visitedIds: V.visitedIds().slice(0, 8), place: window.G ? G.place : null };
  };

  /* ══ ② 큰 지도 — 남는 높이를 재어 설명이 단추줄 위에 서게 한다 ════ */
  V.fitMap = function () {
    var bm = document.querySelector('html.mapmode .bmscreen');
    if (!bm) return false;
    var sc = document.getElementById('screen'), nav = document.getElementById('nav');
    if (!sc) return false;
    var top = sc.getBoundingClientRect().top;
    var navTop = nav ? nav.getBoundingClientRect().top : window.innerHeight;
    var h = Math.max(300, Math.round(navTop - top - 6));
    if (bm.style.height !== h + 'px') bm.style.height = h + 'px';
    return true;
  };
  V.mapFitFacts = function () {
    var bm = document.querySelector('.bmscreen'), f = document.querySelector('.bmfoot'), nav = document.getElementById('nav');
    if (!bm || !f || !nav) return { present: false };
    var fr = f.getBoundingClientRect(), nr = nav.getBoundingClientRect();
    var last = f.lastElementChild, lr = last ? last.getBoundingClientRect() : null;
    return { present: true, footBottom: Math.round(fr.bottom), navTop: Math.round(nr.top), lastBottom: lr ? Math.round(lr.bottom) : null,
      hidden: (lr ? lr.bottom : fr.bottom) > nr.top + 1, gap: Math.round(nr.top - (lr ? lr.bottom : fr.bottom)) };
  };

  /* ══ ④ 다가가기 판을 화면 안으로 ═══════════════════════════════════ */
  V.clampEngage = function () {
    var host = document.getElementById('isoEngage');
    if (!host || !host.classList.contains('on')) return false;
    var stage = host.parentElement; if (!stage) return false;
    var sr = stage.getBoundingClientRect(), hr = host.getBoundingClientRect();
    if (!hr.width || !sr.width) return false;
    var left = parseFloat(host.style.left || '0') || 0;
    var top = parseFloat(host.style.top || '0') || 0;
    var pad = 8;
    var dx = 0, dy = 0;
    if (hr.left < sr.left + pad) dx = (sr.left + pad) - hr.left;
    else if (hr.right > sr.right - pad) dx = (sr.right - pad) - hr.right;
    if (hr.top < sr.top + pad) dy = (sr.top + pad) - hr.top;
    if (dx) host.style.left = (left + dx) + 'px';
    if (dy) host.style.top = (top + dy) + 'px';
    if (dx || dy) host.setAttribute('data-v69clamp', '1');
    return !!(dx || dy);
  };
  V.engageFacts = function () {
    var host = document.getElementById('isoEngage'), stage = host && host.parentElement;
    if (!host) return { present: false };
    var hr = host.getBoundingClientRect(), sr = stage ? stage.getBoundingClientRect() : null;
    var go = host.querySelector('.go'), gr = go ? go.getBoundingClientRect() : null;
    return {
      ver: V.VER, on: host.classList.contains('on'), text: (host.innerText || '').replace(/\s+/g, ' ').trim(),
      clamped: host.getAttribute('data-v69clamp') === '1',
      inside: !!(sr && hr.left >= sr.left - .5 && hr.right <= sr.right + .5 && hr.top >= sr.top - .5),
      panel: [Math.round(hr.left), Math.round(hr.top), Math.round(hr.right), Math.round(hr.bottom)],
      stage: sr ? [Math.round(sr.left), Math.round(sr.top), Math.round(sr.right), Math.round(sr.bottom)] : null,
      goClipped: go ? (go.scrollWidth > go.clientWidth + 1 || (gr && sr && (gr.right > sr.right || gr.left < sr.left))) : null
    };
  };

  /* ══ ③ 승리 판과 업적 알림 띠를 떼어 놓는다 ═════════════════════════ */
  function layoutWin() {
    var sheet = document.querySelector('.bressheet.win');
    var bres = sheet ? sheet.closest('.bres') : null;
    if (!sheet) {
      document.body.classList.remove('v69win');
      var old = document.querySelector('.bres');
      if (old) { old.style.paddingTop = ''; old.style.alignItems = ''; }
      return null;
    }
    document.body.classList.add('v69win');
    var t = document.getElementById('toast');
    var h3 = sheet.querySelector('h3');
    if (!bres || !h3) return null;
    bres.style.paddingTop = ''; bres.style.alignItems = '';
    var tr = t ? t.getBoundingClientRect() : null;
    if (!tr || !tr.height || !(t.innerText || '').trim()) return { overlap: false, moved: 0 };
    var hr = h3.getBoundingClientRect(), br = bres.getBoundingClientRect();
    var need = Math.round(tr.bottom + 8 - hr.top);
    var room = Math.max(0, br.height - sheet.offsetHeight - 18);
    if (need > 0) {
      var pad = Math.min(need, room);
      if (pad > 0) {
        bres.style.alignItems = 'flex-start';
        bres.style.paddingTop = pad + 'px';
        hr = h3.getBoundingClientRect();
      }
    }
    var over = !(tr.bottom <= hr.top - 1 || tr.top >= hr.bottom + 1);
    return { overlap: over, moved: Math.round(tr.bottom + 8 - hr.top), toast: [Math.round(tr.top), Math.round(tr.bottom)], h3: [Math.round(hr.top), Math.round(hr.bottom)] };
  }
  V.layoutWin = layoutWin;
  V.winFacts = function () {
    var sheet = document.querySelector('.bressheet.win');
    var h3 = sheet && sheet.querySelector('h3');
    var t = document.getElementById('toast');
    var tr = t ? t.getBoundingClientRect() : null, hr = h3 ? h3.getBoundingClientRect() : null;
    var overlap = !!(tr && hr && tr.height && !(tr.bottom <= hr.top || tr.top >= hr.bottom));
    return { ver: V.VER, win: !!sheet, title: h3 ? h3.innerText : '', toast: t ? (t.innerText || '').trim().slice(0, 80) : '',
      toastBox: tr ? [Math.round(tr.top), Math.round(tr.bottom)] : null, titleBox: hr ? [Math.round(hr.top), Math.round(hr.bottom)] : null,
      overlap: overlap };
  };

  /* ══ ④ 「이동함」 문구가 잘리지 않는지 ═════════════════════════════ */
  V.clipFacts = function () {
    var why = document.querySelector('.v65atkwhy');
    var o = { ver: V.VER, why: why ? (why.innerText || '').replace(/\s+/g, ' ').trim() : null };
    if (why) {
      var r = why.getBoundingClientRect();
      o.whyBox = [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)];
      o.cutX = why.scrollWidth > why.clientWidth + 1;
      o.cutY = r.bottom > window.innerHeight - 1 || r.top < 0;
      o.inside = r.left >= 0 && r.right <= window.innerWidth + .5;
      o.wrap = getComputedStyle(why).whiteSpace;
    }
    var tiles = [].slice.call(document.querySelectorAll('.btl2 .tile'));
    o.tiles = tiles.length;
    o.tileCut = tiles.filter(function (t) { var q = t.getBoundingClientRect(); return q.right > window.innerWidth + .5 || q.left < -.5; }).length;
    return o;
  };

  /* ══ ⑥⑦ 아이콘 — 제작 목록·상점 ═══════════════════════════════════ */
  V.iconFacts = function () {
    function rows(sel) {
      return [].slice.call(document.querySelectorAll(sel)).slice(0, 40).map(function (it) {
        var ic = it.querySelector('.ic'); var img = ic && ic.querySelector('img');
        return { name: ((it.querySelector('.nm') || {}).textContent || '').trim(), glyph: ic ? (ic.textContent || '').trim() : '',
          src: img ? img.getAttribute('src') : '', ok: !!(img && img.naturalWidth > 0) };
      });
    }
    var forge = rows('#screen .item');
    var shop = rows('#screen .item');
    return {
      ver: V.VER, forge: forge, shop: shop,
      forgeGlyph: forge.filter(function (x) { return x.glyph && x.glyph !== ''; }).length,
      forgeImg: forge.filter(function (x) { return x.src; }).length,
      forgeMissing: forge.filter(function (x) { return x.src && !x.ok; }).length
    };
  };

  /* ══ 붙이기 ═══════════════════════════════════════════════════════ */
  function hookRender() {
    if (!window.render || render.__v69) return;
    var _r = render;
    var w = function () {
      var out = _r.apply(this, arguments);
      try { V.markPlace(); } catch (e) { }
      try { V.panel(); } catch (e) { }
      try { V.fitMap(); } catch (e) { }
      try { layoutWin(); } catch (e) { }
      try { V.clampEngage(); } catch (e) { }
      return out;
    };
    w.__v69 = 1;
    render = w;
  }
  hookRender();

  if (window.go && !go.__v69) {
    var _go = go;
    var g2 = function () {
      var out = _go.apply(this, arguments);
      try { V.markPlace(); } catch (e) { }
      try { V.panel(); } catch (e) { }
      return out;
    };
    g2.__v69 = 1;
    go = g2;
  }

  if (window.ACT && ACT.travel && !ACT.travel.__v69) {
    var _tr = ACT.travel;
    var tr2 = function (id) {
      var out = _tr.apply(this, arguments);
      try { if (window.G && G.place === id) V.markPlace(); } catch (e) { }
      return out;
    };
    tr2.__v69 = 1;
    ACT.travel = tr2;
  }

  /* 다가가기 판이 열리는 순간(밖에서 class 가 바뀜)에도 곧바로 자리를 맞춘다 */
  var engEl = document.getElementById('isoEngage');
  if (engEl && window.MutationObserver) {
    try {
      new MutationObserver(function () {
        try { V.clampEngage(); } catch (e) { }
        setTimeout(function () { try { V.clampEngage(); } catch (e) { } }, 60);
      }).observe(engEl, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true });
    } catch (e) { }
  }

  /* 다가가기 판은 render 밖에서 열리므로 잠깐씩 자리를 살핀다 (값싼 검사) */
  setInterval(function () {
    try { V.clampEngage(); } catch (e) { }
    try { layoutWin(); } catch (e) { }
    try { V.fitMap(); } catch (e) { }
  }, 500);
  window.addEventListener('resize', function () { try { V.fitMap(); } catch (e) { } });

  /* 업적 알림(띠)이 늦게 떠도 결과판을 다시 잰다 */
  var toastEl = document.getElementById('toast');
  if (toastEl && window.MutationObserver) {
    try { new MutationObserver(function () { try { layoutWin(); } catch (e) { } }).observe(toastEl, { childList: true, subtree: true, characterData: true }); } catch (e) { }
  }

  /* 처음 한 번 — 부팅이 끝난 뒤 패널을 바로 채운다 */
  function boot() {
    try { V.markPlace(); } catch (e) { }
    try { V.panel(); } catch (e) { }
    try { V.fitMap(); } catch (e) { }
    try { layoutWin(); } catch (e) { }
  }
  if (document.readyState === 'complete' || document.readyState === 'interactive') setTimeout(boot, 0);
  else document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); });
  setTimeout(boot, 700);
  setTimeout(boot, 1800);

  V.facts = function () {
    return { ver: V.VER, panel: V.panelFacts(), map: V.mapFacts(), win: V.winFacts(), clip: V.clipFacts(), engage: V.engageFacts() };
  };
})();
