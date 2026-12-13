/* ── 나라별 복식 · 군복 문장 · 동양풍 나라 ───────────────────
   42개 사람 나라와 종족 나라마다 대표 색·옷 재질·모자·경비병
   문장을 정한다. 그중 다섯 나라는 동양풍(기와지붕·목조 누각·
   사찰·논밭·대나무)으로 꾸며, 그 안에서는 서양풍 사람이 섞이지
   않게 한다. 명절과 혼례에는 전통 복식으로 갈아입는다. */
(function () {
  'use strict';
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function h(s) { var x = 2166136261; s = String(s || ''); for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = (x * 16777619) >>> 0; } return x >>> 0; }

  /* ── 문장(경비병 방패·깃발에 새긴다) ───────── */
  var EMB = {
    shield: { n: '방패', d: function (r) { return '<path d="M0,' + (-r) + ' L' + r + ',' + (-r * .5) + ' L' + (r * .72) + ',' + (r * .6) + ' L0,' + r + ' L' + (-r * .72) + ',' + (r * .6) + ' L' + (-r) + ',' + (-r * .5) + ' Z" fill="none" stroke="C" stroke-width="' + (r * .26) + '"/>'; } },
    star: { n: '별', d: function (r) { var p = []; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .46 : r; p.push((Math.cos(a) * rr).toFixed(1) + ',' + (Math.sin(a) * rr).toFixed(1)); } return '<polygon points="' + p.join(' ') + '" fill="C"/>'; } },
    wave: { n: '물결', d: function (r) { return '<path d="M' + (-r) + ',0 q' + (r * .35) + ',' + (-r * .55) + ' ' + (r * .7) + ',0 q' + (r * .35) + ',' + (r * .55) + ' ' + (r * .7) + ',0" fill="none" stroke="C" stroke-width="' + (r * .24) + '"/><path d="M' + (-r) + ',' + (r * .55) + ' q' + (r * .35) + ',' + (-r * .55) + ' ' + (r * .7) + ',0 q' + (r * .35) + ',' + (r * .55) + ' ' + (r * .7) + ',0" fill="none" stroke="C" stroke-width="' + (r * .18) + '" opacity=".7"/>'; } },
    mount: { n: '산', d: function (r) { return '<polygon points="' + (-r) + ',' + (r * .7) + ' ' + (-r * .15) + ',' + (-r * .8) + ' ' + (r * .3) + ',' + (r * .1) + ' ' + (r * .55) + ',' + (-r * .35) + ' ' + r + ',' + (r * .7) + '" fill="C"/>'; } },
    tree: { n: '나무', d: function (r) { return '<rect x="' + (-r * .16) + '" y="' + (-r * .1) + '" width="' + (r * .32) + '" height="' + (r * .85) + '" fill="C"/><polygon points="' + (-r * .8) + ',' + (-r * .05) + ' ' + (r * .8) + ',' + (-r * .05) + ' 0,' + (-r * .95) + '" fill="C"/>'; } },
    flame: { n: '불꽃', d: function (r) { return '<path d="M0,' + r + ' C' + (-r * .9) + ',' + (r * .2) + ' ' + (-r * .35) + ',' + (-r * .1) + ' ' + (-r * .1) + ',' + (-r) + ' C' + (r * .2) + ',' + (-r * .45) + ' ' + (r * .55) + ',' + (-r * .3) + ' ' + (r * .45) + ',' + (r * .15) + ' C' + (r * .4) + ',' + (r * .6) + ' ' + (r * .2) + ',' + r + ' 0,' + r + ' Z" fill="C"/>'; } },
    deer: { n: '사슴', d: function (r) { return '<path d="M' + (-r * .2) + ',' + (r * .8) + ' L' + (-r * .1) + ',' + (-r * .1) + ' M' + (-r * .1) + ',' + (-r * .1) + ' l' + (-r * .5) + ',' + (-r * .55) + ' M' + (-r * .1) + ',' + (-r * .25) + ' l' + (-r * .55) + ',' + (-r * .2) + ' M' + (-r * .1) + ',' + (-r * .1) + ' l' + (r * .45) + ',' + (-r * .6) + ' M' + (-r * .1) + ',' + (-r * .3) + ' l' + (r * .5) + ',' + (-r * .1) + '" stroke="C" stroke-width="' + (r * .2) + '" fill="none"/><circle cx="' + (-r * .1) + '" cy="' + (r * .05) + '" r="' + (r * .18) + '" fill="C"/>'; } },
    falcon: { n: '매', d: function (r) { return '<path d="M' + (-r) + ',' + (-r * .3) + ' Q' + (-r * .3) + ',' + (-r * .6) + ' 0,' + (-r * .1) + ' Q' + (r * .3) + ',' + (-r * .6) + ' ' + r + ',' + (-r * .3) + ' Q' + (r * .25) + ',' + (r * .3) + ' 0,' + (r * .85) + ' Q' + (-r * .25) + ',' + (r * .3) + ' ' + (-r) + ',' + (-r * .3) + ' Z" fill="C"/>'; } },
    bell: { n: '종', d: function (r) { return '<path d="M' + (-r * .7) + ',' + (r * .55) + ' q0,' + (-r * 1.2) + ' ' + (r * .7) + ',' + (-r * 1.2) + ' q' + (r * .7) + ',0 ' + (r * .7) + ',' + (r * 1.2) + ' Z" fill="C"/><circle cx="0" cy="' + (r * .72) + '" r="' + (r * .2) + '" fill="C"/>'; } },
    wheel: { n: '수레바퀴', d: function (r) { return '<circle cx="0" cy="0" r="' + (r * .78) + '" fill="none" stroke="C" stroke-width="' + (r * .2) + '"/><path d="M' + (-r * .6) + ',0 L' + (r * .6) + ',0 M0,' + (-r * .6) + ' L0,' + (r * .6) + ' M' + (-r * .45) + ',' + (-r * .45) + ' L' + (r * .45) + ',' + (r * .45) + ' M' + (r * .45) + ',' + (-r * .45) + ' L' + (-r * .45) + ',' + (r * .45) + '" stroke="C" stroke-width="' + (r * .13) + '"/>'; } },
    moon: { n: '달', d: function (r) { return '<path d="M' + (r * .3) + ',' + (-r) + ' A' + r + ',' + r + ' 0 1 0 ' + (r * .3) + ',' + r + ' A' + (r * .74) + ',' + (r * .74) + ' 0 1 1 ' + (r * .3) + ',' + (-r) + ' Z" fill="C"/>'; } },
    sun: { n: '해', d: function (r) { var s = '<circle cx="0" cy="0" r="' + (r * .52) + '" fill="C"/>'; for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; s += '<line x1="' + (Math.cos(a) * r * .66).toFixed(1) + '" y1="' + (Math.sin(a) * r * .66).toFixed(1) + '" x2="' + (Math.cos(a) * r).toFixed(1) + '" y2="' + (Math.sin(a) * r).toFixed(1) + '" stroke="C" stroke-width="' + (r * .17) + '"/>'; } return s; } },
    horse: { n: '말', d: function (r) { return '<path d="M' + (-r * .8) + ',' + (r * .8) + ' q' + (r * .1) + ',' + (-r * .9) + ' ' + (r * .7) + ',' + (-r * 1.1) + ' l' + (r * .25) + ',' + (-r * .45) + ' l' + (r * .35) + ',' + (r * .2) + ' q' + (r * .3) + ',' + (r * .2) + ' ' + (r * .3) + ',' + (r * .55) + '" fill="none" stroke="C" stroke-width="' + (r * .24) + '"/>'; } },
    bear: { n: '곰', d: function (r) { return '<circle cx="' + (-r * .42) + '" cy="' + (-r * .55) + '" r="' + (r * .24) + '" fill="C"/><circle cx="' + (r * .42) + '" cy="' + (-r * .55) + '" r="' + (r * .24) + '" fill="C"/><circle cx="0" cy="' + (r * .05) + '" r="' + (r * .68) + '" fill="C"/>'; } },
    snake: { n: '뱀', d: function (r) { return '<path d="M' + (-r * .8) + ',' + (r * .7) + ' q' + (r * .8) + ',0 ' + (r * .7) + ',' + (-r * .55) + ' q' + (-r * .1) + ',' + (-r * .5) + ' ' + (r * .5) + ',' + (-r * .6) + '" fill="none" stroke="C" stroke-width="' + (r * .22) + '"/><circle cx="' + (r * .55) + '" cy="' + (-r * .7) + '" r="' + (r * .16) + '" fill="C"/>'; } }
  };
  var MARK_KEYS = Object.keys(EMB);
  window.NAT_EMBLEM_NAMES = MARK_KEYS.map(function (k) { return EMB[k].n; });

  /* 색 이름: 견본(hex)만 있으면 설명글이 '2f4a6a 빛깔'처럼 보인다. 눈에 보이는 말로 바꾼다. */
  function colName(hex) {
    var h = String(hex || '').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16);
    if (isNaN(r) || isNaN(g) || isNaN(b)) return '제 빛';
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    var L = (mx + mn) / 2 / 255, S = mx ? d / mx : 0, hue;
    if (mx === r) hue = ((g - b) / (d || 1) + (g < b ? 6 : 0)) * 60;
    else if (mx === g) hue = ((b - r) / (d || 1) + 2) * 60;
    else hue = ((r - g) / (d || 1) + 4) * 60;
    if (L > .86) return '흰';
    if (L < .14) return '검은';
    if (S < .1) return '잿빛';
    if (S < .3 && L > .62 && hue >= 20 && hue < 80) return '아이보리';
    if (L < .35 && hue >= 195 && hue < 265) return '감청';
    if (hue < 15 || hue >= 330) return '붉은';
    if (hue < 40) return L > .55 ? '주홍' : '밤색';
    if (hue < 65) return L > .42 ? '금빛' : '황갈';
    if (hue < 95) return '연둣빛';
    if (hue < 150) return '풀색';
    if (hue < 185) return '청록';
    if (hue < 250) return L > .6 ? '하늘' : '푸른';
    if (hue < 290) return '남보라';
    return '보라';
  }
  window.NAT = window.NAT || {};
  window.NAT.colName = colName;
  /* '금빛 빛깔'처럼 겹치지 않게 */
  function colAdj(hex) { var n = colName(hex); return /빛$|색$/.test(n) ? n : n + ' 빛깔'; }

  /* 손으로 정한 큰 나라들 */
  var CUR = {
    asis: ['#2f4a6a', '#c9a227', '양모', '깃털 챙모자', 'falcon', '은빛 매'],
    beren: ['#3a3f4a', '#8a2f2a', '사슬', '투구', 'shield', '검은 강'],
    kain: ['#5a2a2a', '#c9a227', '가죽', '사냥모자', 'deer', '붉은 사슴'],
    doro: ['#4a5a2c', '#d8cbaa', '린넨', '짚모자', 'tree', '푸른 종'],
    eren: ['#1f4a5a', '#d8b06a', '비단', '두건', 'wave', '소금길'],
    falk: ['#4a4a6a', '#b8b0c8', '양모', '모직 두건', 'star', '일곱 별'],
    garen: ['#6a4a2a', '#a8401e', '가죽', '늑대 털모자', 'bear', '늑대와 곰'],
    has: ['#c9c4b4', '#8a6a2a', '비단', '사제 관', 'sun', '꺼지지 않는 불'],
    ibel: ['#7a5a2a', '#e8c85a', '비단', '상인의 관', 'wheel', '황금 수레'],
    yorn: ['#3a2a2a', '#c86a2a', '사슬', '투구', 'flame', '옛불'],
    mar: ['#1f3a5a', '#7fa8b8', '린넨', '선원 모자', 'wave', '푸른 물결'],
    noel: ['#5a6a7a', '#eef2f4', '털', '눈모자', 'mount', '눈의 문'],
    sel: ['#6a5a3a', '#a8401e', '가죽', '기마 모자', 'horse', '말과 뱀'],
    jayu: ['#1f5a52', '#e0c060', '린넨', '두건', 'wheel', '열린 문'],
    geomun: ['#2a2420', '#8a2f2a', '가죽', '두건', 'shield', '검은 문']
  };
  var EAST_NAME = { c1: '#26404f', c2: '#c9a227' };

  /* ── 동양풍 나라 다섯 ───────────────────────── */
  var EAST = [
    { id: 'jukrim', name: '죽림국', form: '왕국', capital: '죽림 서당', dynasty: '대나무 왕조', religion: '산신', law: '서당의 약속, 향약', coin: '엽전', army: '포졸 600 · 활수 300', magic: '제한', inherit: '장자', tax: 2, tariff: 4, desc: '대나무 숲과 논밭 사이의 조용한 나라. 서당에서 글과 활을 함께 가르친다.', region: 'forest' },
    { id: 'cheonghae', name: '청해국', form: '도시국가', capital: '청해 포구', dynasty: '객주 회의', religion: '용왕', law: '객주 약속, 뱃길 법', coin: '엽전', army: '수군 400 · 포졸 200', magic: '허용', inherit: '선출', tax: 2, tariff: 3, desc: '물 위에 누각을 세운 포구 나라. 배와 소금, 차를 바꾼다.', region: 'coast' },
    { id: 'seolsan', name: '설산국', form: '신정국가', capital: '설산 암자', dynasty: '동굴 법사', religion: '산신', law: '암자의 계율', coin: '엽전', army: '승병 500', magic: '허용', inherit: '법사 지명', tax: 3, tariff: 6, desc: '눈 덮인 산허리에 암자와 기와집이 겹겹이 붙은 나라. 승병이 길을 지킨다.', region: 'peaks' },
    { id: 'hanrim', name: '한림국', form: '왕국', capital: '한림 폐사', dynasty: '옛 글 왕조', religion: '조상신', law: '옛 법, 서리 재판', coin: '엽전', army: '포졸 300', magic: '금지', inherit: '장자', tax: 2, tariff: 5, desc: '무너진 석탑과 비석이 남은 옛 나라. 글을 아는 서리들이 마을을 맡는다.', region: 'ruins' },
    { id: 'seoho', name: '서호국', form: '공국', capital: '서호 누각', dynasty: '연꽃 가문', religion: '달의 신', law: '공의 판결', coin: '엽전', army: '수군 200 · 포졸 200', magic: '허용', inherit: '여성', tax: 2, tariff: 4, desc: '연못과 호수 위에 다리와 누각을 놓은 나라. 배를 타고 마을을 오간다.', region: 'lake' }
  ];
  EAST.forEach(function (e) {
    if (!window.KINGDOMS) return;
    for (var i = 0; i < KINGDOMS.length; i++) if (KINGDOMS[i].id === e.id) return;
    KINGDOMS.push({ id: e.id, name: e.name, form: e.form, capital: e.capital, dynasty: e.dynasty, religion: e.religion, law: e.law, coin: e.coin, army: e.army, magic: e.magic, inherit: e.inherit, tax: e.tax, tariff: e.tariff, desc: e.desc, east: 1 });
    CUR[e.id] = [EAST_NAME.c1, EAST_NAME.c2, '명주', '갓', e.region === 'temple' ? 'sun' : (e.region === 'coast' || e.region === 'lake' ? 'wave' : 'mount'), e.name.replace(/(국|사)$/, '')];
  });

  /* ── 나라마다 대표 색·옷감·모자·문장 ───────── */
  var STYLE = {};
  var MATS = ['양모', '린넨', '비단', '가죽', '사슬', '털', '삼베'];
  var HATS = ['챙모자', '두건', '투구', '털모자', '사냥모자', '관', '짚모자'];
  var COLS = ['#2f4a6a', '#5a2a2a', '#4a5a2c', '#3a3f4a', '#6a4a2a', '#4a4a6a', '#7a5a2a', '#1f4a5a', '#5a3a5a', '#6a5a3a', '#2a4a3a', '#4a3a2a'];
  function mkStyle(id, name, idx, east) {
    if (CUR[id]) {
      var c = CUR[id];
      return { id: id, name: name, c1: c[0], c2: c[1], mat: east ? '명주' : c[2], hat: east ? c[3] : c[3], emblem: c[4], mark: c[5], east: !!east };
    }
    var hh = h(id + name);
    var k = MARK_KEYS[hh % MARK_KEYS.length];
    return {
      id: id, name: name, c1: COLS[hh % COLS.length], c2: COLS[(hh >> 3) % COLS.length],
      mat: MATS[(hh >> 5) % MATS.length], hat: HATS[(hh >> 7) % HATS.length],
      emblem: k, mark: EMB[k].n + '의 나라', east: !!east
    };
  }
  if (window.KINGDOMS) KINGDOMS.forEach(function (k, i) { STYLE[k.id] = mkStyle(k.id, k.name, i, !!k.east); });

  /* 동양풍 지역: 이 다섯 곳에서는 서양풍 사람이 나오지 않는다 */
  var EAST_REGION = { forest: 'jukrim', coast: 'cheonghae', peaks: 'seolsan', ruins: 'hanrim', lake: 'seoho' };
  var EAST_TOWN_NAME = {
    forest: '죽림 서당 마을', coast: '청해 포구', peaks: '설산 암자 마을',
    ruins: '한림 폐사 마을', lake: '서호 누각 마을'
  };
  if (window.KINGDOM_BY_REGION) for (var er in EAST_REGION) KINGDOM_BY_REGION[er] = EAST_REGION[er];

  window.NAT = {
    style: function (kingdomId) { return STYLE[kingdomId] || STYLE.asis || mkStyle(kingdomId || 'asis', '이름 없는 나라', 0); },
    of: function (place) {
      place = place || (window.G && G.place) || 'village';
      var kid = (window.KINGDOM_BY_REGION && KINGDOM_BY_REGION[place]) || 'asis';
      return window.NAT.style(kid);
    },
    ofKingdom: function (kid) { return window.NAT.style(kid); },
    east: function (place) {
      place = place || (window.G && G.place) || 'village';
      if (EAST_REGION[place]) return true;
      var s = window.NAT.of(place);
      return !!(s && s.east);
    },
    eastPlace: function (place) { return !!EAST_REGION[place]; },
    eastRegionMap: EAST_REGION,
    eastTowns: EAST_TOWN_NAME,
    townName: function (place) { return EAST_TOWN_NAME[place] || ((window.REG && REG[place] && REG[place].name) || place); },
    /* 문장 그림: r은 반지름 */
    mark: function (shape, color, r, extra) {
      var e = EMB[shape] || EMB.shield;
      var b = r + 1.2;
      return '<svg class="natmark" viewBox="' + (-b) + ' ' + (-b) + ' ' + (b * 2) + ' ' + (b * 2) + '" width="100%" height="100%" ' + (extra || '') + '>' + e.d(r).replace(/C/g, color) + '</svg>';
    },
    markName: function (shape) { return (EMB[shape] || EMB.shield).n; },
    /* SVG 안에 바로 끼워 넣는 문장 */
    markG: function (shape, color, r) {
      var e = EMB[shape] || EMB.shield;
      return '<g class="natmarkg">' + e.d(r).replace(/C/g, color) + '</g>';
    },
    /* 지도 사람 스프라이트: 동양풍이면 동양풍 그림만 */
    spriteFor: function (role, east) {
      if (east) {
        var e1 = { merchant: 'eastman', innkeeper: 'eastman', blacksmith: 'eastman', priest: 'eastmonk', guard: 'eastman', farmer: 'eastwoman' };
        return 'img/npc/sp-' + (e1[role] || 'eastman') + '.jpg';
      }
      return 'img/npc/sp-' + role + '.jpg';
    },
    /* 동양풍 직책 이름 */
    job: function (job, place) {
      if (!window.NAT.east(place)) return job;
      var M = {
        '여관 주인': '주막 주인', '대장장이': '야장', '상인': '객주', '사제': '승려', '경비병': '포졸',
        '경비대장': '포두', '영주': '원님', '왕': '임금', '병사': '군졸', '서기': '기록관', '사서': '서생',
        '순례자': '순례객', '신전지기': '종지기', '촛불지기': '향지기', '제물 장수': '제물 장수',
        '학자': '선비', '유물 사냥꾼': '유물꾼', '광부': '광꾼', '약초꾼': '약초꾼', '짐꾼': '짐꾼',
        '생선 장수': '생선 장수', '그물 수선공': '그물 수선공', '등대지기': '등대지기', '어부': '어부',
        '뱃사공': '사공', '사냥꾼': '포수', '나무꾼': '초꾼', '숯쟁이': '숯꾼', '은둔자': '은사',
        '무기 상인': '창수', '용병': '창졸', '밀수꾼': '밀수꾼', '거지': '거지', '아이': '아이',
        '농부': '농부', '소작농': '소작인', '머슴': '머슴', '목동': '목동', '사당지기': '당골'
      };
      return M[job] || job;
    },
    /* 건물 이름 */
    bname: function (b, place) {
      if (!window.NAT.east(place)) return b;
      var M = {
        '여관': '주막', '잡화 상점': '객주', '대장간': '야장간', '신전': '사찰', '사당': '서낭당',
        '길드': '향청', '장터': '저자', '광장': '마당', '우물': '샘', '마을 어귀': '마을 어귀',
        '성문': '문루', '고갯길': '고갯길', '부두': '나루', '낚시터': '나루', '감옥': '옥',
        '학교': '서당', '도서관': '서고', '경매소': '객주 청', '경비대': '포졸막사',
        '대사관': '조정 청', '무기고': '군기고', '창고': '곳간', '병영': '군영', '채석장': '돌방',
        '시련의 탑': '시련 누각', '광산 입구': '광산 어귀', '제련소': '쇠불림터', '밭': '논밭',
        '약초밭': '약초밭', '잡초 밭': '풀밭', '무너진 집': '무너진 기와집', '돌기둥': '석주',
        '무너진 신전': '무너진 사찰', '유물 노점': '유물 노점', '탐사꾼 천막': '유물꾼 천막',
        '숯막': '숯막', '숯가마': '숯가마', '오두막': '오두막', '은거지 상점': '객주',
        '벌목터': '벌목터', '은자의 집': '은사의 집', '사냥꾼 천막': '포수 천막', '숲길': '숲길',
        '영주 성': '원님 관아', '성주 성': '성주 관아', '큰 신전': '대웅전', '영원한 불': '영원한 등불',
        '치유소': '약방', '순례자 천막': '순례객 천막', '제단 광장': '제단 마당', '신전 길': '사찰 길',
        '해안길': '나루길', '생선 장터': '생선 저자', '건어물 창고': '건어물 곳간', '여관 달빛': '주막 달빛',
        '주점': '주막', '판잣집': '움막', '노점': '노점', '천막': '천막', '모닥불': '모닥불',
        '무법 장터': '무법 저자', '성주 성': '성주 관아'
      };
      var out = M[b];
      if (!out) out = b.replace(/여관 /, '주막 ').replace(/대장간/, '야장간').replace(/신전/, '사찰');
      return out;
    },
    /* 전통 복식: 평상복·명절옷·혼례복 */
    dress: function (kid) {
      var s = window.NAT.style(kid);
      if (!s._dress) {
        var e = s.east;
        s._dress = {
          daily: { n: e ? '평상복' : '평상복', d: e ? s.mat + ' 저고리와 통바지, ' + s.hat + '. ' + s.mark + '을 수놓은 허리띠.' : s.mat + ' 웃옷에 ' + s.hat + ', ' + s.mark + '을 새긴 허리띠.' },
          fest: { n: e ? '명절옷' : '명절옷', d: e ? '설과 한가위에 입는 ' + colAdj(s.c1) + ' 명주 두루마기. 소매 끝에 ' + colAdj(s.c2) + ' 고름을 길게 단다.' : '축제일에 입는 ' + colAdj(s.c1) + ' 겉옷. 어깨에 ' + colAdj(s.c2) + ' 리본과 ' + s.mark + ' 표장을 단다.' },
          wed: { n: '혼례복', d: e ? '혼례 때 신랑은 푸른 도포와 갓, 신부는 붉은 원삼에 쪽을 찐 머리. 이레 동안 이 옷을 입는다.' : '혼례 때 신랑은 ' + colAdj(s.c1) + ' 예복에 망토, 신부는 ' + colAdj(s.c2) + ' 드레스와 화관. 성전에서 서약한다.' }
        };
      }
      return s._dress;
    },
    /* 오늘 옷차림 (축제일이면 명절옷) */
    todayDress: function (kid) {
      var d = window.NAT.dress(kid);
      var cal = window.lifeCalendar ? lifeCalendar() : {};
      return cal.festival ? d.fest : d.daily;
    },
    festival: function () { try { return !!(window.lifeCalendar && lifeCalendar().festival); } catch (e) { return false; } },
    /* 옷 색 띠: 사람 그림 위에 겹쳐 입힌다 */
    sash: function (x, y, scale, color) {
      var w = 7 * scale;
      return '<path d="M' + (x - w) + ',' + (y - 12 * scale) + ' q' + w + ',' + (3 * scale) + ' ' + (w * 2) + ',0" fill="none" stroke="' + color + '" stroke-width="' + (2.2 * scale) + '" stroke-linecap="round" opacity=".95"/>' +
        '<path d="M' + (x + w * .5) + ',' + (y - 9 * scale) + ' l' + (1.4 * scale) + ',' + (5 * scale) + '" stroke="' + color + '" stroke-width="' + (1.8 * scale) + '" stroke-linecap="round"/>';
    }
  };
  window.NAT.colName = colName;

  /* ── 지식 화면에 '나라와 옷' 붙이기 ─────────── */
  function dressCard() {
    var s = window.NAT.of(G.place), kid = s.id, d = window.NAT.dress(kid), now = window.NAT.todayDress(kid);
    var east = !!s.east;
    var list = ['jukrim', 'cheonghae', 'seolsan', 'hanrim', 'seoho'].map(function (k) {
      var st = window.NAT.style(k), dd = window.NAT.dress(k);
      return '<div class="row between mb6"><span><b>' + st.name + '</b> <span class="small">' + st.mat + ' · ' + st.hat + ' · ' + window.NAT.markName(st.emblem) + '</span></span>' +
        '<span class="pill">' + dd.fest.n + '</span></div>';
    }).join('');
    var h = '<div class="sechead"><span>나라와 옷</span></div><div class="card">' +
      '<div class="row between"><h3>' + s.name + '</h3><span class="pill ' + (east ? 'gold' : '') + '">' + (east ? '동양풍 나라' : '서양풍 나라') + '</span></div>' +
      '<div class="row" style="gap:8px;align-items:center;margin:6px 0">' +
      '<span style="display:inline-block;width:22px;height:22px;border-radius:5px;background:' + s.c1 + ';border:1px solid rgba(0,0,0,.4)"></span>' +
      '<span style="display:inline-block;width:22px;height:22px;border-radius:5px;background:' + s.c2 + ';border:1px solid rgba(0,0,0,.4)"></span>' +
      '<span class="small">대표 색 · ' + s.mat + ' · ' + s.hat + '</span>' +
      '<span style="margin-left:auto;width:26px;height:26px;display:inline-block">' + window.NAT.mark(s.emblem, s.c2, 11) + '</span></div>' +
      '<div class="small">경비병 방패의 문장은 ' + window.NAT.markName(s.emblem) + '이다.</div>' +
      '<div class="small mt6">오늘 옷차림 · <b>' + now.n + '</b> — ' + now.d + '</div>' +
      '<div class="small">' + d.fest.n + ' — ' + d.fest.d + '</div>' +
      '<div class="small">' + d.wed.n + ' — ' + d.wed.d + '</div>' +
      '<div class="small mt6">동양풍 나라 다섯 · 기와지붕·목조 누각·사찰·논밭·대나무 숲. 이 안에서는 서양풍 사람이 살지 않는다.</div>' +
      list + '</div>';
    return h;
  }
  var ok = VIEWS.knowledge;
  if (ok) {
    VIEWS.knowledge = function (sc) {
      ok(sc);
      try {
        var pad = sc.querySelector('.pad') || sc;
        var add = document.createElement('div');
        add.innerHTML = dressCard();
        pad.appendChild(add);
      } catch (e) { }
    };
  }
  window.NAT.dressCard = dressCard;
})();
