/* ── 캐릭터를 크게 보는 창 ─────────────────────────────
   머리부터 발끝까지 한 번에 보이고, 손가락으로 돌려 가며
   앞·뒤·옆을 본다. 입은 갑옷·망토·무기가 몸에 붙어 보인다. */
(function () {
  'use strict';
  var CW = 300, CH = 400;
  function k() { return window.TMK; }
  function itemOf(id) { return (window.ITEMS && ITEMS[id]) || null; }
  function part(id) { var it = itemOf(id); return it ? (it.name || '') : ''; }

  /* 입은 것의 생김새 */
  function wear() {
    var eq = (G && G.equip) || {};
    var ar = part(eq.armor), wp = part(eq.weapon), ch = part(eq.charm);
    var arm = { name: ar, kind: '천', color: '#6f7a52' };
    if (/비단|명주|비취/.test(ar)) arm = { name: ar, kind: '비단', color: '#7d4f9a' };
    else if (/판금|강철|미스릴|철/.test(ar)) arm = { name: ar, kind: '판금', color: '#8c99aa' };
    else if (/사슬/.test(ar)) arm = { name: ar, kind: '사슬', color: '#9aa1a3' };
    else if (/가죽|모피/.test(ar)) arm = { name: ar, kind: '가죽', color: '#8a6540' };
    else if (/천|베|옷|두루마기/.test(ar)) arm = { name: ar, kind: '천', color: '#5f7a58' };
    var wep = { name: wp, kind: '둔기', color: '#9a8250' };
    if (/대검|장검|검|칼|도/.test(wp)) wep = { name: wp, kind: '검', color: '#ccd4dc' };
    else if (/창|작살/.test(wp)) wep = { name: wp, kind: '창', color: '#b9a888' };
    else if (/활|궁/.test(wp)) wep = { name: wp, kind: '활', color: '#8a6a3a' };
    else if (/지팡이|홀|杖/.test(wp)) wep = { name: wp, kind: '지팡이', color: '#7a5aa8' };
    var helm = /투구|모자|관/.test(ar);
    return { arm: arm, wep: wep, charm: ch, helm: helm, cloak: /망토|외투/.test(ch) ? '#7a4a4a' : '' };
  }

  /* 몸 그리기 */
  function body(w, dir, sc, lv) {
    var s = '', cx = CW / 2, base = 362, h = 150 * sc;
    var skin = '#e8c39c', hair = '#3a2a20';
    var ac = w.arm.color;
    function sh(c, v) { return k().shade(c, v); }
    // 그림자
    s += '<ellipse cx="' + cx + '" cy="' + (base + 8) + '" rx="' + (46 * sc) + '" ry="' + (11 * sc) + '" fill="#000" opacity=".38"/>';
    // 다리
    s += '<rect x="' + (cx - 20 * sc) + '" y="' + (base - 78 * sc) + '" width="' + (17 * sc) + '" height="' + (78 * sc) + '" rx="' + (6 * sc) + '" fill="#4a3a2c"/>';
    s += '<rect x="' + (cx + 3 * sc) + '" y="' + (base - 78 * sc) + '" width="' + (17 * sc) + '" height="' + (78 * sc) + '" rx="' + (6 * sc) + '" fill="#42342a"/>';
    // 신발
    s += '<rect x="' + (cx - 24 * sc) + '" y="' + (base - 12 * sc) + '" width="' + (24 * sc) + '" height="' + (12 * sc) + '" rx="' + (5 * sc) + '" fill="#2e251e"/>';
    s += '<rect x="' + (cx + 1 * sc) + '" y="' + (base - 12 * sc) + '" width="' + (24 * sc) + '" height="' + (12 * sc) + '" rx="' + (5 * sc) + '" fill="#2a221c"/>';
    // 몸통 (옷)
    s += '<path d="M' + (cx - 30 * sc) + ',' + (base - 80 * sc) + ' q0,-30 ' + (12 * sc) + ',-38 q' + (18 * sc) + ',-6 ' + (36 * sc) + ',0 q' + (12 * sc) + ',8 ' + (12 * sc) + ',38 q' + (-6 * sc) + ',' + (10 * sc) + ' ' + (-60 * sc) + ',0 z" fill="' + ac + '"/>';
    // 갑옷 결
    if (w.arm.kind === '판금') {
      s += '<path d="M' + (cx - 22 * sc) + ',' + (base - 104 * sc) + ' q' + (22 * sc) + ',-10 ' + (44 * sc) + ',0" fill="none" stroke="' + sh(ac, 1.25) + '" stroke-width="' + (2.4 * sc) + '"/>';
      s += '<path d="M' + (cx - 18 * sc) + ',' + (base - 84 * sc) + ' q' + (18 * sc) + ',-8 ' + (36 * sc) + ',0" fill="none" stroke="' + sh(ac, .82) + '" stroke-width="' + (1.8 * sc) + '"/>';
      s += '<circle cx="' + cx + '" cy="' + (base - 96 * sc) + '" r="' + (3.4 * sc) + '" fill="' + sh(ac, 1.3) + '"/>';
    } else if (w.arm.kind === '사슬') {
      for (var r0 = 0; r0 < 5; r0++) s += '<path d="M' + (cx - 24 * sc + r0 * 2 * sc) + ',' + (base - 100 * sc + r0 * 9 * sc) + ' q' + (22 * sc) + ',' + (4 * sc) + ' ' + (44 * sc - r0 * 4 * sc) + ',0" fill="none" stroke="' + sh(ac, .78) + '" stroke-width="' + (1.2 * sc) + '"/>';
    } else if (w.arm.kind === '가죽') {
      s += '<path d="M' + (cx - 26 * sc) + ',' + (base - 92 * sc) + ' L' + (cx + 24 * sc) + ',' + (base - 88 * sc) + '" stroke="' + sh(ac, .7) + '" stroke-width="' + (2 * sc) + '"/>';
      s += '<circle cx="' + (cx - 6 * sc) + '" cy="' + (base - 90 * sc) + '" r="' + (3 * sc) + '" fill="' + sh(ac, 1.2) + '"/>';
    } else {
      s += '<path d="M' + cx + ',' + (base - 116 * sc) + ' L' + cx + ',' + (base - 82 * sc) + '" stroke="' + sh(ac, .8) + '" stroke-width="' + (1.6 * sc) + '"/>';
    }
    // 망토
    if (w.cloak && dir !== 0) {
      s += '<path d="M' + (cx - 30 * sc) + ',' + (base - 112 * sc) + ' q' + (-6 * sc) + ',' + (54 * sc) + ' ' + (4 * sc) + ',' + (76 * sc) + ' L' + (cx + 26 * sc) + ',' + (base - 36 * sc) + ' q' + (10 * sc) + ',' + (-22 * sc) + ' ' + (2 * sc) + ',' + (-76 * sc) + ' z" fill="' + w.cloak + '" opacity=".92"/>';
    }
    // 팔
    s += '<rect x="' + (cx - 37 * sc) + '" y="' + (base - 110 * sc) + '" width="' + (13 * sc) + '" height="' + (54 * sc) + '" rx="' + (6 * sc) + '" fill="' + sh(ac, .92) + '"/>';
    s += '<rect x="' + (cx + 24 * sc) + '" y="' + (base - 110 * sc) + '" width="' + (13 * sc) + '" height="' + (54 * sc) + '" rx="' + (6 * sc) + '" fill="' + sh(ac, .92) + '"/>';
    // 손
    s += '<circle cx="' + (cx - 30.5 * sc) + '" cy="' + (base - 56 * sc) + '" r="' + (7 * sc) + '" fill="' + skin + '"/>';
    s += '<circle cx="' + (cx + 30.5 * sc) + '" cy="' + (base - 56 * sc) + '" r="' + (7 * sc) + '" fill="' + skin + '"/>';
    // 무기
    if (w.wep.kind === '검') {
      s += '<rect x="' + (cx + 36 * sc) + '" y="' + (base - 128 * sc) + '" width="' + (5 * sc) + '" height="' + (70 * sc) + '" rx="' + (2 * sc) + '" fill="' + w.wep.color + '"/>';
      s += '<rect x="' + (cx + 30 * sc) + '" y="' + (base - 62 * sc) + '" width="' + (17 * sc) + '" height="' + (4 * sc) + '" rx="' + (2 * sc) + '" fill="#b8892f"/>';
      s += '<rect x="' + (cx + 36 * sc) + '" y="' + (base - 58 * sc) + '" width="' + (5 * sc) + '" height="' + (12 * sc) + '" fill="#4a3320"/>';
      s += '<rect x="' + (cx + 39 * sc) + '" y="' + (base - 128 * sc) + '" width="' + (1.6 * sc) + '" height="' + (66 * sc) + '" fill="#fff" opacity=".45"/>';
    } else if (w.wep.kind === '창') {
      s += '<rect x="' + (cx + 37 * sc) + '" y="' + (base - 150 * sc) + '" width="' + (3.4 * sc) + '" height="' + (100 * sc) + '" fill="#6a4a2c"/>';
      s += '<polygon points="' + (cx + 38.7 * sc) + ',' + (base - 166 * sc) + ' ' + (cx + 43 * sc) + ',' + (base - 148 * sc) + ' ' + (cx + 34.4 * sc) + ',' + (base - 148 * sc) + '" fill="#c9d2d8"/>';
    } else if (w.wep.kind === '활') {
      s += '<path d="M' + (cx + 40 * sc) + ',' + (base - 130 * sc) + ' q' + (22 * sc) + ',' + (40 * sc) + ' 0,' + (80 * sc) + '" fill="none" stroke="' + w.wep.color + '" stroke-width="' + (3.4 * sc) + '"/>';
      s += '<line x1="' + (cx + 40 * sc) + '" y1="' + (base - 130 * sc) + '" x2="' + (cx + 40 * sc) + '" y2="' + (base - 50 * sc) + '" stroke="#d8cbaa" stroke-width="' + (1 * sc) + '"/>';
    } else if (w.wep.kind === '지팡이') {
      s += '<rect x="' + (cx + 38 * sc) + '" y="' + (base - 140 * sc) + '" width="' + (3.6 * sc) + '" height="' + (92 * sc) + '" fill="#4a3524"/>';
      s += '<circle cx="' + (cx + 39.8 * sc) + '" cy="' + (base - 145 * sc) + '" r="' + (7 * sc) + '" fill="#8a6ac8" opacity=".85"/>';
      s += '<circle cx="' + (cx + 39.8 * sc) + '" cy="' + (base - 145 * sc) + '" r="' + (12 * sc) + '" fill="#a98ae8" opacity=".2"/>';
    } else {
      s += '<rect x="' + (cx + 36 * sc) + '" y="' + (base - 96 * sc) + '" width="' + (7 * sc) + '" height="' + (46 * sc) + '" rx="' + (3 * sc) + '" fill="' + w.wep.color + '"/>';
    }
    // 목·머리
    s += '<rect x="' + (cx - 7 * sc) + '" y="' + (base - 128 * sc) + '" width="' + (14 * sc) + '" height="' + (14 * sc) + '" fill="' + sh(skin, .92) + '"/>';
    s += '<circle cx="' + cx + '" cy="' + (base - 146 * sc) + '" r="' + (21 * sc) + '" fill="' + skin + '"/>';
    // 머리카락 / 투구
    if (w.helm) {
      s += '<path d="M' + (cx - 22 * sc) + ',' + (base - 148 * sc) + ' q' + (22 * sc) + ',-26 ' + (44 * sc) + ',0 L' + (cx + 20 * sc) + ',' + (base - 138 * sc) + ' L' + (cx - 20 * sc) + ',' + (base - 138 * sc) + ' z" fill="' + sh(w.arm.color, 1.05) + '"/>';
      s += '<rect x="' + (cx - 22 * sc) + '" y="' + (base - 150 * sc) + '" width="' + (44 * sc) + '" height="' + (5 * sc) + '" fill="' + sh(w.arm.color, .8) + '"/>';
      s += '<rect x="' + (cx - 2.4 * sc) + '" y="' + (base - 166 * sc) + '" width="' + (4.8 * sc) + '" height="' + (18 * sc) + '" fill="' + sh(w.arm.color, .9) + '"/>';
    } else if (dir === 2) {
      s += '<path d="M' + (cx - 22 * sc) + ',' + (base - 146 * sc) + ' q' + (22 * sc) + ',-28 ' + (44 * sc) + ',0 L' + (cx + 22 * sc) + ',' + (base - 128 * sc) + ' q' + (-22 * sc) + ',' + (8 * sc) + ' ' + (-44 * sc) + ',0 z" fill="' + hair + '"/>';
    } else {
      s += '<path d="M' + (cx - 21 * sc) + ',' + (base - 152 * sc) + ' q' + (21 * sc) + ',-22 ' + (42 * sc) + ',0 q' + (-6 * sc) + ',-16 ' + (-21 * sc) + ',-16 q' + (-15 * sc) + ',0 ' + (-21 * sc) + ',16 z" fill="' + hair + '"/>';
      s += '<path d="M' + (cx - 21 * sc) + ',' + (base - 150 * sc) + ' q' + (-2 * sc) + ',' + (10 * sc) + ' ' + (2 * sc) + ',' + (16 * sc) + '" fill="none" stroke="' + hair + '" stroke-width="' + (5 * sc) + '"/>';
    }
    // 얼굴
    if (dir === 0) {
      s += '<circle cx="' + (cx - 7 * sc) + '" cy="' + (base - 148 * sc) + '" r="' + (2.2 * sc) + '" fill="#2a201a"/>';
      s += '<circle cx="' + (cx + 7 * sc) + '" cy="' + (base - 148 * sc) + '" r="' + (2.2 * sc) + '" fill="#2a201a"/>';
      s += '<path d="M' + (cx - 5 * sc) + ',' + (base - 138 * sc) + ' q' + (5 * sc) + ',' + (4 * sc) + ' ' + (10 * sc) + ',0" fill="none" stroke="#8a5a4a" stroke-width="' + (1.6 * sc) + '"/>';
      s += '<path d="M' + (cx - 12 * sc) + ',' + (base - 152 * sc) + ' q' + (5 * sc) + ',-3 ' + (10 * sc) + ',0" fill="none" stroke="' + hair + '" stroke-width="' + (2 * sc) + '"/>';
      s += '<path d="M' + (cx + 2 * sc) + ',' + (base - 152 * sc) + ' q' + (5 * sc) + ',-3 ' + (10 * sc) + ',0" fill="none" stroke="' + hair + '" stroke-width="' + (2 * sc) + '"/>';
    } else if (dir === 1) {
      s += '<circle cx="' + (cx + 9 * sc) + '" cy="' + (base - 148 * sc) + '" r="' + (2.2 * sc) + '" fill="#2a201a"/>';
      s += '<path d="M' + (cx + 2 * sc) + ',' + (base - 138 * sc) + ' q' + (5 * sc) + ',' + (3 * sc) + ' ' + (7 * sc) + ',0" fill="none" stroke="#8a5a4a" stroke-width="' + (1.6 * sc) + '"/>';
    } else if (dir === 3) {
      s += '<circle cx="' + (cx - 9 * sc) + '" cy="' + (base - 148 * sc) + '" r="' + (2.2 * sc) + '" fill="#2a201a"/>';
      s += '<path d="M' + (cx - 2 * sc) + ',' + (base - 138 * sc) + ' q' + (-5 * sc) + ',' + (3 * sc) + ' ' + (-7 * sc) + ',0" fill="none" stroke="#8a5a4a" stroke-width="' + (1.6 * sc) + '"/>';
    }
    // 목걸이
    if (w.charm) {
      s += '<path d="M' + (cx - 12 * sc) + ',' + (base - 124 * sc) + ' q' + (12 * sc) + ',' + (14 * sc) + ' ' + (24 * sc) + ',0" fill="none" stroke="#d9b168" stroke-width="' + (1.6 * sc) + '"/>';
      s += '<circle cx="' + cx + '" cy="' + (base - 112 * sc) + '" r="' + (4 * sc) + '" fill="#c9a45a"/>';
    }
    return s;
  }

  var DIRNAME = ['앞', '오른쪽', '뒤', '왼쪽'];
  function renderHero(sc) {
    if (!G) { go('title'); return; }
    var w = wear(), sc2 = UI.cvZoom || 1.55, dir = UI.cvDir || 0;
    var e = window.eff ? eff() : { hp: 60, mp: 30 };
    var eq = G.equip || {};
    function row(nm, id) {
      var it = itemOf(id);
      return '<div class="cvrow"><span class="cvslot">' + nm + '</span><span class="grow">' + (it ? esc(it.name) : '비어 있음') +
        (it && G.qual && G.qual[id] ? ' · ' + G.qual[id] : '') + (it && G.enh && G.enh[id] ? ' · ' + G.enh[id] + '벼림' : '') +
        '</span><span class="small">' + (it ? ((it.atk ? '공 ' + it.atk + ' ' : '') + (it.def ? '방 ' + it.def : '')) : '') + '</span></div>';
    }
    var html = '<div class="pad" style="padding-bottom:4px">' +
      '<div class="actline">내 캐릭터</div>' +
      '<h2 style="font-size:21px;color:var(--gold3);margin-top:2px">' + esc(G.name) + ' · ' + G.level + '단계</h2>' +
      '<div class="small">' + (G.path && PATHS[G.path] ? PATHS[G.path].name : '') + ' · ' + (isNight() ? '밤' : '낮') + '</div></div>' +
      '<div class="cvwrap"><svg class="cvsvg" viewBox="0 40 ' + CW + ' ' + (CH - 40) + '" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><radialGradient id="cvbg" cx="50%" cy="30%" r="80%"><stop offset="0" stop-color="#2a2118"/><stop offset="1" stop-color="#0e0b09"/></radialGradient></defs>' +
      '<rect width="' + CW + '" height="' + CH + '" fill="url(#cvbg)"/>' +
      '<ellipse cx="' + (CW / 2) + '" cy="' + (CH - 34) + '" rx="86" ry="18" fill="#000" opacity=".35"/>' +
      body(w, dir, sc2, G.level) + '</svg>' +
      '<div class="cvbtns"><button onclick="A(\'cvTurn\',-1)">◀ 돌리기</button><button onclick="A(\'cvTurn\',1)">돌리기 ▶</button></div>' +
      '<div class="cvbtns"><button onclick="A(\'cvZoom\',-1)">작게</button><button onclick="A(\'cvZoom\',1)">크게</button>' +
      '<button onclick="go(\'bag\')">장비 바꾸기</button></div>' +
      '<div class="small" style="text-align:center;margin-top:4px">' + DIRNAME[dir] + '에서 본 모습 · ' + Math.round(sc2 * 100) + '%</div></div>' +
      '<div class="pad"><div class="sechead"><span>입은 것</span></div>' +
      row('무기', eq.weapon) + row('갑옷', eq.armor) + row('장신구', eq.charm) +
      '<div class="sechead"><span>능력치</span></div>' +
      '<div class="grid2">' +
      '<div class="cvstat">체력<b>' + Math.ceil(G.hp) + ' / ' + e.hp + '</b></div>' +
      '<div class="cvstat">마력<b>' + Math.round(G.mp) + ' / ' + e.mp + '</b></div>' +
      '<div class="cvstat">공격<b>' + (e.atk || 0) + '</b></div>' +
      '<div class="cvstat">방어<b>' + (e.def || 0) + '</b></div>' +
      '<div class="cvstat">민첩<b>' + (e.agi || 0) + '</b></div>' +
      '<div class="cvstat">명성<b>' + (G.renown || 0) + '</b></div>' +
      '</div>' +
      '<div class="small mt10">' + (G.qual && G.qual[eq.weapon] ? '무기의 품은 ' + G.qual[eq.weapon] + '이다. ' : '') +
      (G.qual && G.qual[eq.armor] ? '갑옷의 품은 ' + G.qual[eq.armor] + '이다.' : '') + '</div>' +
      '<button class="btn ghost wide mt10" onclick="A(\'nav\',\'status\')">상태로 돌아간다</button></div>';
    sc.innerHTML = html;
  }
  ACT.cvTurn = function (d) { UI.cvDir = ((UI.cvDir || 0) + d + 4) % 4; render(); };
  ACT.cvZoom = function (d) { UI.cvZoom = Math.max(.8, Math.min(2.2, Math.round(((UI.cvZoom || 1) + d * 0.15) * 100) / 100)); render(); };
  VIEWS.hero = renderHero;

  /* 상태 화면에서 들어가는 단추 */
  var oldStatus = VIEWS.status;
  VIEWS.status = function (sc) {
    oldStatus(sc);
    sc.innerHTML = '<div class="pad" style="padding-bottom:0"><button class="btn wide" onclick="go(\'hero\')">캐릭터를 크게 본다</button></div>' + sc.innerHTML;
  };
})();
