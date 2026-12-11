/* ── 캐릭터 창 새 그림 · 몬스터 모습 · 수중 동굴·지하 마을 지도 ── */
(function () {
  'use strict';
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function r1(n) { return Math.round(n * 10) / 10; }
  function sh(c, k) { var h = String(c).replace('#', ''); var r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16); function f(v) { v = Math.round(cl(v * k, 0, 255)); var s = v.toString(16); return s.length < 2 ? '0' + s : s; } return '#' + f(r) + f(g) + f(b); }

  /* ══ 캐릭터 창 ═════════════════════════════ */
  var DIRN = ['앞', '오른쪽', '뒤', '왼쪽'];
  function renderHero(sc) {
    if (!G) { go('title'); return; }
    var L = window.lookGet ? lookGet() : null;
    var dir = UI.cvDir || 0;
    var e = window.eff ? eff() : { hp: 60, mp: 30, atk: 0, def: 0, agi: 0 };
    var eq = G.equip || {};
    function row(nm, id) {
      var it = ITEMS[id];
      return '<div class="cvrow"><span class="cvslot">' + nm + '</span><span class="grow">' + (it ? esc(it.name) : '비어 있음') +
        (it && G.qual && G.qual[id] ? ' · ' + G.qual[id] : '') + '</span><span class="small">' + (it ? ((it.atk ? '공 ' + it.atk + ' ' : '') + (it.def ? '방 ' + it.def : '')) : '') + '</span></div>';
    }
    var h = '<div class="pad" style="padding-bottom:4px"><div class="actline">내 캐릭터</div>' +
      '<h2 style="font-size:21px;color:var(--gold3);margin-top:2px">' + esc(G.name) + ' · ' + G.level + '단계</h2>' +
      '<div class="small">' + (G.path && PATHS[G.path] ? PATHS[G.path].name : '') + ' · ' + (isNight() ? '밤' : '낮') + ' · ' + DIRN[dir] + '에서 봄</div></div>' +
      '<div class="cvwrap">' +
      (UI.cvMode === '돌리기' ? '' : '<div class="heroart"><img src="img/map/char-hero.jpg" alt="" loading="lazy" decoding="async"><i></i></div>') +
      (UI.cvMode === '돌리기' ? '<svg class="cvsvg" viewBox="55 145 190 235" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><radialGradient id="cvbg2" cx="50%" cy="28%" r="82%"><stop offset="0" stop-color="#2c2218"/><stop offset="1" stop-color="#0d0a08"/></radialGradient>' +
      '<linearGradient id="cvfl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b3025"/><stop offset="1" stop-color="#141010"/></linearGradient></defs>' +
      '<rect width="300" height="400" fill="url(#cvbg2)"/>' +
      '<ellipse cx="150" cy="366" rx="97" ry="18" fill="url(#cvfl)"/>' +
      '<ellipse cx="150" cy="364" rx="66" ry="9" fill="#000" opacity=".42"/>' +
      '<g transform="translate(150,364) scale(1.33)">' + (L && window.lookFigure ? lookFigure(L, dir) : '') + '</g>' +
      '</svg>' : '') +
      '<div class="cvbtns"><button onclick="A(\'cvArt\')">' + (UI.cvMode === '돌리기' ? '그림으로 본다' : '돌려 본다') + '</button><button onclick="go(\'look\')">꾸미기</button></div>' +
      (UI.cvMode === '돌리기' ? '<div class="cvbtns"><button onclick="A(\'cvTurn\',-1)">◀ 돌리기</button><button onclick="A(\'cvTurn\',1)">돌리기 ▶</button><button onclick="A(\'cvZoom\',1)">크게</button></div>' : '') + '</div>' +
      '<div class="pad"><div class="sechead"><span>입은 것</span></div>' +
      row('무기', eq.weapon) + row('갑옷', eq.armor) + row('장신구', eq.charm) +
      '<div class="sechead"><span>능력치</span></div><div class="grid2">' +
      '<div class="cvstat">체력<b>' + Math.ceil(G.hp) + ' / ' + e.hp + '</b></div>' +
      '<div class="cvstat">마력<b>' + Math.round(G.mp) + ' / ' + e.mp + '</b></div>' +
      '<div class="cvstat">공격<b>' + (e.atk || 0) + '</b></div>' +
      '<div class="cvstat">방어<b>' + (e.def || 0) + '</b></div>' +
      '<div class="cvstat">민첩<b>' + (e.agi || 0) + '</b></div>' +
      '<div class="cvstat">명성<b>' + (G.renown || 0) + '</b></div></div>' +
      '<div class="grid2 mt10"><button class="btn" onclick="go(\'party\')">일행으로</button><button class="btn" onclick="go(\'look\')">모습 꾸미기</button></div>' +
      '</div>';
    sc.innerHTML = h;
  }
  ACT.cvArt = function () { UI.cvMode = UI.cvMode === '돌리기' ? '그림' : '돌리기'; render(); };
  VIEWS.hero = renderHero;
  var oldStatus = VIEWS.status;
  VIEWS.status = function (sc) {
    oldStatus(sc);
    sc.innerHTML = '<div class="pad" style="padding-bottom:0"><div class="grid2"><button class="btn gold" onclick="go(\'hero\')">캐릭터를 크게 본다</button><button class="btn" onclick="go(\'look\')">꾸미기</button></div></div>' + sc.innerHTML;
  };

  /* ══ 몬스터 모습: 18가지 생김새 ════════════ */
  var ARTS = {
    goblin: { n: '고블린', c: '#6a8a4a', d: 0 }, wolf: { n: '늑대', c: '#6a7078', d: 1 },
    bear: { n: '곰', c: '#4a3626', d: 2 }, dragon: { n: '용', c: '#8a5a4a', d: 3 },
    demon: { n: '마귀', c: '#8a3a32', d: 4 }, skeleton: { n: '해골', c: '#c9c2ad', d: 5 },
    ghost: { n: '망령', c: '#8aa8c0', d: 6 }, golem: { n: '골렘', c: '#6a6a72', d: 7 },
    slime: { n: '점액', c: '#6a9a6a', d: 8 }, lizard: { n: '도마뱀', c: '#7a8a5a', d: 9 },
    snake: { n: '뱀', c: '#5a7a5a', d: 10 }, bug: { n: '벌레', c: '#7a6a3a', d: 11 },
    bird: { n: '새', c: '#8a94a0', d: 12 }, human: { n: '사람', c: '#9a7f6a', d: 13 },
    knight: { n: '기사', c: '#8f9aa8', d: 14 }, wizard: { n: '마도사', c: '#7a6a9a', d: 15 }
  };
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; } return h >>> 0; }
  function traits(m) {
    var a = ARTS[m.art] || ARTS.demon, h = hash(m.id || (m.name + ''));
    var r = function (n) { return (h >> n) & 7; };
    return {
      horn: r(0) % 3 === 0 ? '없음' : r(0) % 3 === 1 ? '작은 뿔' : '큰 뿔',
      wing: /dragon|demon|ghost|bird/.test(m.art || '') ? '있음' : (r(1) === 0 ? '작은 날개' : '없음'),
      scale: /dragon|lizard|snake/.test(m.art || '') ? '비늘' : '살갗',
      tail: /dragon|lizard|snake|wolf/.test(m.art || '') ? '긴 꼬리' : (r(2) % 3 === 0 ? '짧은 꼬리' : '없음'),
      size: m.lv > 16 ? '집만 함' : m.lv > 10 ? '사람보다 큼' : m.lv > 6 ? '사람만 함' : '작음',
      color: a.c,
      heads: m.heads || (r(3) === 0 ? 2 : 1),
      eyes: 2 + (r(4) % 4 === 0 ? 2 : 0),
      legs: m.art === 'snake' ? 0 : m.art === 'ghost' ? 0 : 2 + (r(5) % 3 === 0 ? 2 : 0),
      arms: m.art === 'wolf' || m.art === 'bear' ? '앞발' : m.art === 'snake' ? '없음' : '두 팔',
      armor: m.def > 10 ? '단단한 껍질' : m.def > 6 ? '가죽' : '없음',
      weapon: /knight|goblin|human|demon/.test(m.art || '') ? '무기' : '발톱',
      fur: /wolf|bear|boar/.test(m.art || '') ? '털' : '없음',
      claws: /wolf|bear|dragon|lizard/.test(m.art || '') ? '날카로움' : '보통',
      ears: /wolf|bear|rabbit/.test(m.art || '') ? '뾰족' : '보통',
      teeth: /wolf|dragon|bear/.test(m.art || '') ? '송곳니' : '보통',
      spike: /dragon|golem/.test(m.art || '') ? '등판 가시' : '없음',
      glow: /ghost|slime|golem/.test(m.art || '') ? '발광' : '없음'
    };
  }
  function monBody(t, dir, big) {
    var c = t.color, dark = sh(c, .68), light = sh(c, 1.3);
    var s = '', cx = 150, base = 330, sc = big ? 1 : .8;
    s += '<ellipse cx="150" cy="' + (base + 8) + '" rx="' + (70 * sc) + '" ry="' + (14 * sc) + '" fill="#000" opacity=".4"/>';
    // 다리
    if (t.legs >= 2) {
      s += '<rect x="' + (cx - 34 * sc) + '" y="' + (base - 62 * sc) + '" width="' + (22 * sc) + '" height="' + (64 * sc) + '" rx="' + (9 * sc) + '" fill="' + dark + '"/>';
      s += '<rect x="' + (cx + 12 * sc) + '" y="' + (base - 62 * sc) + '" width="' + (22 * sc) + '" height="' + (64 * sc) + '" rx="' + (9 * sc) + '" fill="' + sh(c, .58) + '"/>';
      if (t.legs >= 4) s += '<rect x="' + (cx - 58 * sc) + '" y="' + (base - 54 * sc) + '" width="' + (16 * sc) + '" height="' + (56 * sc) + '" rx="' + (7 * sc) + '" fill="' + dark + '"/><rect x="' + (cx + 42 * sc) + '" y="' + (base - 54 * sc) + '" width="' + (16 * sc) + '" height="' + (56 * sc) + '" rx="' + (7 * sc) + '" fill="' + sh(c, .58) + '"/>';
    }
    // 몸통
    s += '<path d="M' + (cx - 52 * sc) + ',' + (base - 56 * sc) + ' q0,-72 ' + (52 * sc) + ',-78 q' + (52 * sc) + ',6 ' + (52 * sc) + ',78 q' + (-52 * sc) + ',' + (16 * sc) + ' ' + (-104 * sc) + ',0 z" fill="' + c + '"/>';
    // 비늘·털
    if (t.scale === '비늘') { for (var i = 0; i < 5; i++) s += '<path d="M' + (cx - 40 * sc + i * 18 * sc) + ',' + (base - 100 * sc) + ' q9,6 18,0" fill="none" stroke="' + light + '" stroke-width="1.4" opacity=".6"/>'; }
    if (t.fur === '털') { for (var f = 0; f < 9; f++) s += '<path d="M' + (cx - 44 * sc + f * 11 * sc) + ',' + (base - 60 * sc) + ' q3,8 0,14" stroke="' + sh(c, .7) + '" stroke-width="2" fill="none" opacity=".6"/>'; }
    if (t.spike === '등판 가시') { for (var sp = 0; sp < 4; sp++) s += '<polygon points="' + (cx - 30 * sc + sp * 20 * sc) + ',' + (base - 118 * sc) + ' ' + (cx - 24 * sc + sp * 20 * sc) + ',' + (base - 136 * sc) + ' ' + (cx - 14 * sc + sp * 20 * sc) + ',' + (base - 118 * sc) + '" fill="' + dark + '"/>'; }
    // 팔
    if (t.arms === '두 팔') {
      s += '<rect x="' + (cx - 70 * sc) + '" y="' + (base - 108 * sc) + '" width="' + (18 * sc) + '" height="' + (62 * sc) + '" rx="' + (8 * sc) + '" fill="' + dark + '"/>';
      s += '<rect x="' + (cx + 52 * sc) + '" y="' + (base - 108 * sc) + '" width="' + (18 * sc) + '" height="' + (62 * sc) + '" rx="' + (8 * sc) + '" fill="' + sh(c, .6) + '"/>';
      if (t.weapon === '무기') s += '<rect x="' + (cx + 66 * sc) + '" y="' + (base - 150 * sc) + '" width="' + (7 * sc) + '" height="' + (96 * sc) + '" rx="' + (3 * sc) + '" fill="#b8c0c8"/>';
      if (t.claws === '날카로움') s += '<path d="M' + (cx - 70 * sc) + ',' + (base - 46 * sc) + ' l-8,10 M' + (cx - 64 * sc) + ',' + (base - 46 * sc) + ' l-6,12" stroke="#e8e0c8" stroke-width="2"/>';
    }
    // 머리
    var heads = t.heads || 1;
    for (var hd = 0; hd < Math.min(2, heads); hd++) {
      var hx = cx + (heads > 1 ? (hd ? 34 : -34) * sc : 0), hy = base - 128 * sc;
      s += '<ellipse cx="' + hx + '" cy="' + hy + '" rx="' + (34 * sc) + '" ry="' + (32 * sc) + '" fill="' + light + '"/>';
      if (t.horn !== '없음') {
        var hs = t.horn === '큰 뿔' ? 1.5 : .9;
        s += '<path d="M' + (hx - 26 * sc) + ',' + (hy - 18 * sc) + ' q-6,-26 ' + (6 * sc) + ',-38 q2,22 ' + (6 * sc) + ',30 z" fill="#d8c8a8"/>';
        s += '<path d="M' + (hx + 26 * sc) + ',' + (hy - 18 * sc) + ' q6,-26 ' + (-6 * sc) + ',-38 q-2,22 ' + (-6 * sc) + ',30 z" fill="#d8c8a8"/>';
      }
      if (t.ears === '뾰족') s += '<polygon points="' + (hx - 30 * sc) + ',' + (hy - 12 * sc) + ' ' + (hx - 20 * sc) + ',' + (hy - 40 * sc) + ' ' + (hx - 8 * sc) + ',' + (hy - 14 * sc) + '" fill="' + c + '"/><polygon points="' + (hx + 30 * sc) + ',' + (hy - 12 * sc) + ' ' + (hx + 20 * sc) + ',' + (hy - 40 * sc) + ' ' + (hx + 8 * sc) + ',' + (hy - 14 * sc) + '" fill="' + c + '"/>';
      if (dir === 2) { s += '<ellipse cx="' + hx + '" cy="' + hy + '" rx="' + (30 * sc) + '" ry="' + (28 * sc) + '" fill="' + sh(c, .82) + '"/>'; }
      else {
        var e2 = t.eyes;
        s += '<circle cx="' + (hx - 11 * sc) + '" cy="' + (hy - 4 * sc) + '" r="' + (4.4 * sc) + '" fill="' + (t.glow === '발광' ? '#ffd88a' : '#1a1410') + '"/>';
        s += '<circle cx="' + (hx + 11 * sc) + '" cy="' + (hy - 4 * sc) + '" r="' + (4.4 * sc) + '" fill="' + (t.glow === '발광' ? '#ffd88a' : '#1a1410') + '"/>';
        if (e2 > 2) { s += '<circle cx="' + (hx - 20 * sc) + '" cy="' + (hy + 8 * sc) + '" r="' + (2.6 * sc) + '" fill="#1a1410" opacity=".8"/><circle cx="' + (hx + 20 * sc) + '" cy="' + (hy + 8 * sc) + '" r="' + (2.6 * sc) + '" fill="#1a1410" opacity=".8"/>'; }
        s += '<path d="M' + (hx - 14 * sc) + ',' + (hy + 16 * sc) + ' q' + (14 * sc) + ',' + (10 * sc) + ' ' + (28 * sc) + ',0" fill="#2a1410" stroke="#1a0c08" stroke-width="1"/>';
        if (t.teeth === '송곳니') s += '<path d="M' + (hx - 9 * sc) + ',' + (hy + 18 * sc) + ' l2,7 M' + (hx + 7 * sc) + ',' + (hy + 18 * sc) + ' l2,7" stroke="#f0e8d0" stroke-width="2.4"/>';
      }
    }
    // 꼬리
    if (t.tail !== '없음') s += '<path d="M' + (cx + 46 * sc) + ',' + (base - 40 * sc) + ' q' + (30 * sc) + ',' + (10 * sc) + ' ' + (36 * sc) + ',' + (-12 * sc) + '" fill="none" stroke="' + c + '" stroke-width="' + (10 * sc) + '" stroke-linecap="round"/>';
    // 날개
    if (t.wing !== '없음') {
      var ww = t.wing === '있음' ? 1 : .6;
      s += '<path d="M' + (cx - 40 * sc) + ',' + (base - 118 * sc) + ' q' + (-60 * ww * sc) + ',' + (10 * sc) + ' ' + (-52 * ww * sc) + ',' + (54 * sc) + ' q' + (30 * sc) + ',' + (-14 * sc) + ' ' + (44 * sc) + ',' + (-26 * sc) + ' z" fill="' + sh(c, .78) + '" opacity=".92"/>';
      s += '<path d="M' + (cx + 40 * sc) + ',' + (base - 118 * sc) + ' q' + (60 * ww * sc) + ',' + (10 * sc) + ' ' + (52 * ww * sc) + ',' + (54 * sc) + ' q' + (-30 * sc) + ',' + (-14 * sc) + ' ' + (-44 * sc) + ',' + (-26 * sc) + ' z" fill="' + sh(c, .72) + '" opacity=".92"/>';
    }
    return s;
  }
  function renderMonster(sc) {
    var ids = Object.keys(MON).filter(function (k) { return !MON[k].hidden; });
    var cur = UI.monId && MON[UI.monId] ? UI.monId : ids[0];
    var m = MON[cur], t = traits(m), dir = UI.monDir || 0;
    var rows = [['뿔', t.horn], ['날개', t.wing], ['비늘', t.scale], ['꼬리', t.tail], ['몸집', t.size], ['머리', t.heads + '개'], ['눈', t.eyes + '개'], ['다리', t.legs + '개'], ['팔', t.arms], ['껍질', t.armor], ['무기', t.weapon], ['털', t.fur], ['발톱', t.claws], ['귀', t.ears], ['이빨', t.teeth], ['등판', t.spike], ['빛', t.glow], ['빛깔', t.color]];
    var h = '<div class="pad" style="padding-bottom:4px"><div class="actline">몬스터 모습</div>' +
      '<h2 style="font-size:20px;color:var(--gold3);margin-top:2px">' + esc(m.name) + ' · ' + m.lv + '단계</h2>' +
      '<div class="small">' + esc(m.family || '') + ' · ' + esc((m.habitat || []).join('·')) + ' · ' + DIRN[dir] + '에서 봄</div></div>' +
      '<div class="cvwrap"><svg class="cvsvg" viewBox="0 0 300 380" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><radialGradient id="mbg" cx="50%" cy="30%" r="80%"><stop offset="0" stop-color="#2a2018"/><stop offset="1" stop-color="#0c0a08"/></radialGradient></defs>' +
      '<rect width="300" height="380" fill="url(#mbg)"/>' + monBody(t, dir, true) + '</svg>' +
      '<div class="cvbtns"><button onclick="A(\'monTurn\',-1)">◀ 돌리기</button><button onclick="A(\'monTurn\',1)">돌리기 ▶</button></div></div>' +
      '<div class="pad"><div class="sechead"><span>생김새 18가지</span></div><div class="grid2">' +
      rows.map(function (x) { return '<div class="cvstat">' + x[0] + '<b style="font-size:13.5px">' + esc(x[1]) + '</b></div>'; }).join('') + '</div>' +
      '<div class="sechead"><span>다른 것 보기</span></div><div class="grid3">' +
      ids.slice(0, 18).map(function (k) {
        return '<button class="btn sm' + (k === cur ? ' gold' : '') + '" onclick="UI.monId=\'' + k + '\';render()">' + esc(MON[k].name) + '</button>';
      }).join('') + '</div><button class="btn ghost wide mt10" onclick="go(\'knowledge\')">지식으로</button></div>';
    sc.innerHTML = h;
  }
  VIEWS.monster = renderMonster;
  ACT.monTurn = function (d) { UI.monDir = ((UI.monDir || 0) + d + 4) % 4; render(); };

  /* ══ 수중 동굴 · 지하 마을 길 ═══════════════ */
  if (window.DUNGEONS) {
    var has = {};
    DUNGEONS.forEach(function (d) { has[d.id] = 1; });
    if (!has['uw1']) DUNGEONS.push({ id: 'uw1', name: '가라앉은 수중 동굴', region: 'lake', kind: '수중 유적', floors: 6, lv: 12, boss: 'lakeeye', seed: 201, story: '물 밑으로 이어진 굴. 숨이 다하면 물 밖으로 끌려 나온다.' });
    if (!has['uc1']) DUNGEONS.push({ id: 'uc1', name: '땅속 마을 길', region: 'canyon', kind: '지하 도시', floors: 5, lv: 8, boss: 'golemking', seed: 202, story: '내가 판 굴과 이어진 옛 지하 마을. 공기와 물길을 살펴야 한다.' });
  }
  function airInit() {
    if (!G.dun) return;
    if (G.dun.air === undefined) G.dun.air = 100;
    if (G.dun.pressure === undefined) G.dun.pressure = 0;
  }
  function isWaterDun() {
    var d = window.dunById2 ? dunById2(G.dun && G.dun.cur) : null;
    return d && /수중|물/.test(d.kind || '');
  }
  var oldDun = VIEWS.dun2;
  VIEWS.dun2 = function (sc) {
    oldDun(sc);
    if (!G || !G.dun) return;
    airInit();
    var d = dunById2(G.dun.cur); if (!d) return;
    var under = /수중/.test(d.kind || ''), city = /지하/.test(d.kind || '');
    var bar = '<div class="pad" style="padding-top:0"><div class="btlhud">' +
      '<div class="row between"><b style="font-size:13.5px;color:#f0dcae">' + esc(d.name) + '</b><span class="small">' + G.dun.floor + '층 / ' + d.floors + '층</span></div>' +
      (under ? '<div class="btlbar" style="margin-top:5px"><i style="width:' + cl(G.dun.air, 0, 100) + '%;background:linear-gradient(180deg,#8fd0e8,#3a7a94)"></i><span>숨 ' + Math.round(G.dun.air) + '</span></div>' +
        '<div class="small">수압 ' + Math.round(G.dun.pressure) + ' · 깊을수록 숨이 빨리 준다 · 공기 구멍에서 회복한다</div>' : '') +
      (city ? '<div class="small">공기 ' + Math.round((G.ucity && G.ucity.air) || 80) + ' · 물길 ' + Math.round((G.ucity && G.ucity.water) || 0) + ' · 버팀목 ' + ((G.ucity && G.ucity.supports) || 0) + '</div>' : '') +
      '<div class="grid2 mt6">' +
      (under ? '<button class="btn sm" onclick="A(\'dunBreath\')">숨 고르기 (금화 5)</button>' : '') +
      (city ? '<button class="btn sm" onclick="go(\'ucity\')">지하 마을 살림</button>' : '') +
      '<button class="btn sm" onclick="go(\'world\')">던전 목록</button></div></div></div>';
    sc.innerHTML = sc.innerHTML.replace(/(<div class="pad"[^>]*>[\s\S]*?던전 목록으로<\/div>)/, function (mm) { return bar; });
    if (sc.innerHTML.indexOf('숨 ') < 0) sc.innerHTML = bar + sc.innerHTML;
  };
  function spendMove() {
    if (!G || !G.dun || !isWaterDun()) return;
    airInit();
    G.dun.air = Math.max(0, G.dun.air - (2 + Math.floor(G.dun.floor / 2)));
    G.dun.pressure += 3;
    if (G.dun.air <= 0) {
      G.hp = Math.max(1, Math.round(G.hp * .5));
      G.dun.air = 40; G.dun.floor = 1;
      toast('숨이 끊겨 정신을 잃었다 · 겨우 물 밖으로 끌려 나왔다');
      go('region');
    }
  }
  var oldDmGo = ACT.dmGo, oldDunMove = ACT.dunMove;
  ACT.dmGo = function (x, y) { oldDmGo(x, y); spendMove(); };
  ACT.dunMove = function (dx, dy) { oldDunMove(dx, dy); spendMove(); };
  ACT.dunBreath = function () {
    if (G.gold < 5) { toast('금화가 모자란다'); return; }
    gold(-5); airInit();
    G.dun.air = Math.min(100, G.dun.air + 35);
    toast('숨을 골랐다 · 숨 ' + Math.round(G.dun.air)); render();
  };
  // 파티·던전 어디서든 수중 동굴로
  var oldWorld = VIEWS.world;
  if (oldWorld) VIEWS.world = function (sc) {
    oldWorld(sc);
    sc.innerHTML = '<div class="pad" style="padding-bottom:0"><div class="grid2">' +
      '<button class="btn gold" onclick="A(\'enterUW\')">수중 동굴로 들어간다</button>' +
      '<button class="btn" onclick="A(\'enterUC\')">지하 마을 길로 들어간다</button></div></div>' + sc.innerHTML;
  };
  ACT.enterUW = function () {
    if (!G.dun) dunInit();
    if (G.dun.floor !== 1) G.dun.air = 100;
    G.dun.air = 100; G.dun.pressure = 0;
    dunEnter2('uw1');
  };
  ACT.enterUC = function () {
    if (!G.dun) dunInit();
    dunEnter2('uc1');
  };
  var oldUcity = VIEWS.ucity;
  VIEWS.ucity = function (sc) {
    oldUcity(sc);
    if (!(G.ucity && G.ucity.start)) return;
    sc.innerHTML = '<div class="pad" style="padding-bottom:0"><button class="btn gold wide" onclick="A(\'enterUC\')">굴 지도로 걸어 다닌다</button></div>' + sc.innerHTML;
  };
})();

/* ── 컴퓨터 키보드·마우스 휠 ─────────────────────── */
(function () {
  'use strict';
  function modalOn() { var m = document.getElementById('modal'); return !!(m && m.classList.contains('on')); }
  function firstModalButton() {
    var m = document.getElementById('modal'); if (!m) return null;
    var b = m.querySelector('button.btn.gold, button.btn.ember, button.btn');
    return b;
  }
  document.addEventListener('keydown', function (e) {
    if (!window.G) return;
    var tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    var k = e.key;
    if (k === 'Escape') {
      if (modalOn()) { closeModal(); e.preventDefault(); return; }
      if (UI.view === 'battle' && window.ACT && ACT.bFlee) { }
      if (['shop', 'forge', 'kitchen', 'inn', 'bag', 'party', 'knowledge', 'codex', 'quest', 'ach', 'tales', 'world'].indexOf(UI.view) >= 0) { go('region'); e.preventDefault(); }
      return;
    }
    if (k === 'Enter' || k === ' ') {
      if (modalOn()) { var b = firstModalButton(); if (b) { b.click(); e.preventDefault(); } return; }
      if (UI.view === 'story' && window.ACT && ACT.nextLine) { ACT.nextLine(); e.preventDefault(); return; }
    }
    // 전투: 숫자키
    if (UI.view === 'battle' && /^[1-9]$/.test(k)) {
      var map = { '1': 'bAttack', '2': 'bSkill', '3': 'openSpellbook', '4': 'bGuard', '5': 'bItem', '6': 'bFlee', '7': 'btlWait' };
      if (map[k] && ACT[map[k]]) { A(map[k]); e.preventDefault(); }
      return;
    }
    // 이동
    var dx = 0, dy = 0;
    if (k === 'ArrowUp') dy = -1; else if (k === 'ArrowDown') dy = 1;
    else if (k === 'ArrowLeft') dx = -1; else if (k === 'ArrowRight') dx = 1;
    if (!dx && !dy) return;
    if (UI.view === 'region' && window.tmIsTown && tmIsTown(G.place)) { A('twStep', dx, dy); e.preventDefault(); }
    else if (UI.view === 'map') { A('wwStep', dx, dy); e.preventDefault(); }
    else if (UI.view === 'dun2') { A('dunMove', dx, dy); e.preventDefault(); }
    else if (UI.view === 'field' || UI.view === 'mine') {
      var h = document.getElementById('bwHost');
      if (h) { h.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
      e.preventDefault();
    } else if (UI.view === 'bigmap') {
      UI.bmPanX = (UI.bmPanX || 0) + dx * 60; UI.bmPanY = (UI.bmPanY || 0) + dy * 60; render(); e.preventDefault();
    }
  });
  // 마우스 휠: 지도 확대·축소
  document.addEventListener('wheel', function (e) {
    if (!window.G) return;
    var t = e.target; if (!t || !t.closest) return;
    if (!t.closest('#tmMap, #bmMap, .tmwrap')) return;
    if (UI.view === 'bigmap') {
      UI.bmZoom = Math.max(.8, Math.min(6, (UI.bmZoom || 1) * (e.deltaY < 0 ? 1.12 : .89)));
      render(); e.preventDefault();
    } else if (UI.view === 'map') {
      UI.wmZoom = Math.max(1, Math.min(4.2, (UI.wmZoom || 1.9) * (e.deltaY < 0 ? 1.1 : .91)));
      render(); e.preventDefault();
    } else if (UI.view === 'region') {
      UI.tmZoom = Math.max(1, Math.min(3.2, (UI.tmZoom || 1) * (e.deltaY < 0 ? 1.1 : .91)));
      render(); e.preventDefault();
    }
  }, { passive: false });
  // 화면 아래 키 안내 (컴퓨터에서만 보인다)
  document.addEventListener('DOMContentLoaded', function () { });
  setInterval(function () {
    try {
      if (!G || UI.view === 'title' || UI.view === 'path') return;
      var sc = document.getElementById('screen'); if (!sc) return;
      var help = document.getElementById('keyhelp');
      if (!help) {
        help = document.createElement('div'); help.id = 'keyhelp'; help.className = 'keyhelp';
        help.innerHTML = '<span><kbd>←↑↓→</kbd>이동</span><span><kbd>Enter</kbd>확인·다음</span>' +
          '<span><kbd>Esc</kbd>닫기</span><span><kbd>1</kbd>~<kbd>7</kbd>전투 기술</span><span>휠로 지도 확대</span>';
        sc.appendChild(help);
      }
    } catch (e) { }
  }, 1500);
})();

/* 첫 손길에 소리를 열어 둔다 */
(function () {
  function unlock() { window.__userAct = 1; }
  document.addEventListener('pointerdown', unlock, { once: true });
  document.addEventListener('keydown', unlock, { once: true });
})();
