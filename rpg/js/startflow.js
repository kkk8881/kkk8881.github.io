/* ── 새로하기: 시작 배경(신분) 고르기 → 성별·종족·모습 꾸미기 ─────
   '새로 시작하기'를 누르면 곧바로 꾸미기가 아니라, 어떤 신분으로
   살아갈지(영주·병사·방랑 기사·상인·도적·학자·사냥꾼·탈출 노예)
   고르는 화면이 먼저 열린다. 배경을 고르면 그다음에 성별(남성/여성)과
   종족·이름·모습·직업을 정하는 꾸미기 화면이 열린다.
   고른 종족의 본고장과 신분에 맞는 거점에서 모험이 시작된다. */
(function () {
  'use strict';

  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  /* ── 시작 배경 8가지 ───────────────────────── */
  var BG = [
    {
      id: 'lord', name: '영주', path: 'lord', region: 'capital', gold: 420, diff: 1,
      img: 'img/bg_castle.jpg', tag: '성채 · 영지', post: '영지',
      desc: '물려받은 성채와 땅이 있다. 사람을 모으고 성벽을 쌓아 영지를 키운다.',
      perks: ['금화 420', '경비병 한 사람', '곡식·목재·돌'],
      give: { item: { bread: 4, potion: 2, wood: 10, stone: 8 }, gold: 420, comp: 'gon' }
    },
    {
      id: 'soldier', name: '병사', path: 'soldier', region: 'fortress', gold: 60, diff: 2,
      img: 'img/bg_castle.jpg', tag: '국경 병영', post: '병영',
      desc: '국경 병영의 졸병. 계급을 올려 장수가 되는 길을 걷는다.',
      perks: ['금화 60', '창과 사슬 갑옷', '전공을 쌓으면 계급이 오른다'],
      give: { item: { potion: 2, bread: 2, ore: 3 }, gold: 60, rank: 1 }
    },
    {
      id: 'pirate', name: '해적', path: 'wander', region: 'port', gold: 120, diff: 3,
      img: 'img/bg_port.jpg', tag: '바다 · 해적 소굴', post: '해적 소굴',
      desc: '항구 밖의 소굴에서 배 한 척을 나눠 가졌다. 약탈과 항해로 산다.',
      perks: ['금화 120', '해적의 곡검', '배와 뱃사람'],
      give: { item: { potion: 2, bread: 3, rope: 2 }, gold: 120, pirate: 1 }
    },
    {
      id: 'sailor', name: '선원 · 항해사', path: 'wander', region: 'port', gold: 90, diff: 2,
      img: 'img/bg_port.jpg', tag: '바다 · 항구', post: '부두',
      desc: '상선의 돛을 올리던 뱃사람. 별과 파도를 읽고 먼 항구까지 간다.',
      perks: ['금화 90', '밧줄과 닻', '뱃길을 잘 안다'],
      give: { item: { potion: 2, bread: 3, fish: 4, rope: 1 }, gold: 90, sail: 1 }
    },
    {
      id: 'knight', name: '방랑 기사', path: 'wander', region: 'village', gold: 140, diff: 2,
      img: 'img/bg_village.jpg', tag: '길 위 · 주막', post: '주막',
      desc: '영토 없이 의뢰를 받아 떠도는 검. 이름과 명성으로 산다.',
      perks: ['금화 140', '말 한 필', '의뢰로 명성을 쌓는다'],
      give: { item: { potion: 3, bread: 3, leather: 2 }, gold: 140, mount: 1 }
    },
    {
      id: 'merchant', name: '상인', path: 'wander', region: 'port', gold: 300, diff: 1,
      img: 'img/bg_port.jpg', tag: '항구 · 교역소', post: '교역소',
      desc: '수레와 장부를 가진 행상. 싸게 사서 멀리 팔아 돈을 불린다.',
      perks: ['금화 300', '수레와 짐', '값을 잘 깎는다'],
      give: { item: { potion: 2, bread: 4, salt: 5, silk: 2 }, gold: 300, comp: 'kyle', trade: 1 }
    },
    {
      id: 'rogue', name: '도적', path: 'wander', region: 'ruins', gold: 45, diff: 3,
      img: 'img/bg_prison.jpg', tag: '무법지 · 소굴', post: '소굴',
      desc: '법이 닿지 않는 폐허의 소굴에서 시작한다. 은밀함과 빠른 손이 무기다.',
      perks: ['금화 45', '단검과 자물쇠따개', '밤에 강하다'],
      give: { item: { potion: 1, bread: 1, dagger: 1 }, gold: 45, stealth: 1 }
    },
    {
      id: 'scholar', name: '학자 · 비술사', path: 'wander', region: 'tower', gold: 170, diff: 2,
      img: 'img/bg/forest.jpg', tag: '탑 · 서고', post: '서고',
      desc: '무너진 탑의 서고에 살았다. 책과 비술로 길을 연다.',
      perks: ['금화 170', '비술 두 가지', '마력 물약'],
      give: { item: { potion: 2, mana: 3, manuscript: 2 }, gold: 170, skill: ['heal', 'frost'] }
    },
    {
      id: 'hunter', name: '사냥꾼', path: 'wander', region: 'forest', gold: 85, diff: 2,
      img: 'img/bg_forest.jpg', tag: '숲 · 사냥막', post: '사냥막',
      desc: '숲의 사냥막에서 자랐다. 짐승의 길을 읽고 활을 쏜다.',
      perks: ['금화 85', '활과 덫', '사냥감을 잘 잡는다'],
      give: { item: { potion: 1, bread: 2, leather: 3, meat: 3 }, gold: 85, hunt: 1 }
    },
    {
      id: 'slave', name: '탈출 노예', path: 'soldier', region: 'swamp', gold: 0, diff: 3,
      img: 'img/bg_prison.jpg', tag: '늪 · 피난처', post: '피난처',
      desc: '쇠사슬을 끊고 늪으로 달아났다. 가진 것도, 이름도, 지킬 것도 적다.',
      perks: ['금화 0', '낡은 곡괭이 하나', '처음부터 몸이 지쳐 있다'],
      give: { item: {}, gold: 0, hp: 0.6, fatigue: 30 }
    }
  ];
  window.START_BG = BG;
  function bgById(id) { for (var i = 0; i < BG.length; i++) if (BG[i].id === id) return BG[i]; return BG[0]; }

  /* ── 종족의 본고장 → 이 세계의 지역 ─────────── */
  var HOME = {
    '안개 숲': 'forest', '바위 협곡': 'canyon', '얼음 봉우리': 'peaks', '검은 호수': 'lake',
    '소금 항구': 'port', '수렁 늪': 'swamp', '달빛 해안': 'coast', '왕도 아르덴': 'capital',
    '잿불 골짜기': 'domain', '옛 유적': 'ruins', '검은 성채': 'fortress', '잿불 평야': 'plains',
    '안개 마을': 'village', '어디에나': 'village',
    '동굴': 'canyon', '땅속 도시': 'tomb', '폐광': 'canyon', '들판': 'plains', '들판 마을': 'plains',
    '도시 지붕': 'capital', '절벽 마을': 'coast', '바다 섬': 'coast', '불꽃 섬': 'plains',
    '땅속': 'canyon', '산속 요새': 'fortress', '사막': 'plains', '사막 교역 도시': 'port',
    '지하 도시': 'tomb', '폐허': 'ruins', '무덤': 'tomb', '산속': 'canyon', '언덕': 'plains',
    '험한 산': 'peaks', '화산': 'plains', '언덕 마을': 'village', '동굴 마을': 'canyon',
    '절벽': 'coast', '바다': 'coast', '폐허 탑': 'tower', '숲': 'forest', '늪': 'swamp',
    '도시': 'capital', '마을': 'village', '도시 지하': 'tomb', '국경': 'fortress', '국경 마을': 'village',
    '국경 초소': 'fortress', '바다 섬': 'coast', '불꽃 섬': 'plains', '폭풍 해안': 'coast'
  };
  function raceRegion(rid) {
    var r = (window.raceById && raceById(rid)) || null;
    var home = r ? r.home : '어디에나';
    return HOME[home] || 'village';
  }
  function startPlace(bgId, rid) {
    var bg = bgById(bgId);
    var rr = raceRegion(rid);
    if (!rid || rid === 'human' || rid === 'halfelf' || rid === 'halfblood' || rr === 'village') {
      /* 사람은 신분이 정한 거점에서, 그 밖의 종족은 본고장에서 */
      if (rid && rid !== 'human' && rr !== 'village') return rr;
      return bg.region;
    }
    return rr;
  }
  function postName(bgId, region) {
    var bg = bgById(bgId);
    var reg = (window.REG && REG[region]) ? REG[region].name : '';
    if (!reg) return bg.post;
    return reg + ' ' + bg.post;
  }
  window.startPlaceOf = startPlace;
  window.startPostOf = postName;

  /* ── 새로하기: 배경 고르기 ─────────────────── */
  VIEWS.start = function (sc) {
    if (!G) G = freshState('용', 1);
    var cur = UI.startBg || '';
    sc.innerHTML = '<div class="stwrap"><div class="sthead"><div class="actline">새 모험</div>' +
      '<h1>어떻게 시작할까</h1>' +
      '<p class="lead">어떤 신분으로 살아갈지 고르세요. 신분마다 가진 것과 시작하는 거점, 난이도가 다릅니다.<br>고르면 다음 화면에서 얼굴과 모습을 꾸밉니다.</p></div>' +
      '<div class="stgrid">' + BG.map(function (b) {
        return '<button class="stcard' + (b.id === cur ? ' on' : '') + '" onclick="A(\'startPick\',\'' + b.id + '\')">' +
          '<span class="stpic"><img src="' + b.img + '" alt="" decoding="async"><i></i></span>' +
          '<span class="stbody"><span class="sttag">' + es(b.tag) + '</span>' +
          '<b class="stname">' + es(b.name) + '</b>' +
          '<span class="stdesc">' + es(b.desc) + '</span>' +
          '<span class="stperks">' + b.perks.map(function (p) { return '<em>' + es(p) + '</em>'; }).join('') + '</span>' +
          '<span class="stdiff">난이도 ' + ['쉬움', '보통', '어려움'][b.diff - 1] + '<i>' + '●●●'.slice(0, b.diff) + '○○○'.slice(0, 3 - b.diff) + '</i></span>' +
          '</span></button>';
      }).join('') + '</div>' +
      '<div class="stfoot"><button class="btn ghost" onclick="go(\'title\')">돌아간다</button>' +
      '<button class="btn ghost" onclick="go(\'monster\')">몬스터로 시작한다</button></div></div>';
  };
  ACT.startPick = function (id) {
    var b = bgById(id);
    UI.startBg = id;
    UI.newPath = b.path;
    if (!G) G = freshState('용', 1);
    if (!UI.crRace) UI.crRace = G.race || 'human';
    go('create');
  };
  var __titleNew = ACT.titleNew;
  ACT.titleNew = function () { UI.startBg = UI.startBg || ''; go('start'); };

  /* ── 꾸미기 화면 (성별 → 종족 → 이름 → 모습 → 직업) ───── */
  function genderFig(g) {
    var rid = (UI.crRace || (G && G.race) || 'human');
    if (UI.crJob === 'pirate') return g === 'f' ? 'img/btl/pirate-f.png' : 'img/btl/pirate.png';
    if (g === 'f') {
      if (/elf$/.test(rid) || rid === 'halfelf') return 'img/iso/elf-f.png';
      if (/dwarf$/.test(rid)) return 'img/iso/dwarf-f.png';
      if (!rid || rid === 'human' || rid === 'halfelf' || rid === 'halfling' || rid === 'gnome') return 'img/iso/hero-f.png';
      if (window.raceFigUrl) return raceFigUrl(rid);
      return 'img/iso/hero-f.png';
    }
    if (window.raceFigUrl && rid) {
      var u = raceFigUrl(rid);
      if (u && u.indexOf('hero.png') < 0) return u;
    }
    return 'img/btl/hero.png';
  }
  window.heroFigUrlG = genderFig;

  /* 성별·종족에 맞는 그림을 게임 전체가 쓰게 한다 */
  var baseHeroFig = window.heroFigUrl;
  window.heroFigUrl = function () {
    if (!G) return 'img/btl/hero.png';
    if (G.monster) return baseHeroFig ? baseHeroFig() : 'img/btl/hero.png';
    var fem = G.gender === 'f';
    if (G.job && G.job.main === 'pirate') return fem ? 'img/btl/pirate-f.png' : 'img/btl/pirate.png';
    if (fem) return genderFig('f');
    return baseHeroFig ? baseHeroFig() : 'img/btl/hero.png';
  };
  var baseRaceBig = window.raceBigUrl;
  window.raceBigUrl = function (id) {
    if (G && G.gender === 'f') {
      if (!id || id === 'human') return 'img/iso/hero-f.png';
      if (/elf$/.test(id) || id === 'halfelf') return 'img/iso/elf-f.png';
      if (/dwarf$/.test(id)) return 'img/iso/dwarf-f.png';
    }
    return baseRaceBig ? baseRaceBig(id) : 'img/map/char-hero.jpg';
  };

  var GROUPS = [
    ['인간', /^human$/], ['엘프', /elf$/], ['드워프', /dwarf$/],
    ['오크·고블린', /orc$|^goblin$|^hobgoblin$|^kobold$/],
    ['수인', /^beast|folk2$|^dogfolk$|^ratfolk$|^ravenfolk$|^boarfolk$|^deerfolk$|^turtlefolk$|^frogfolk$|^crabfolk$|^birdfolk$/],
    ['용인', /^dragon/], ['정령인', /^element/], ['거인', /giant/],
    ['언데드', /^undead$|^revenant$|^wraithfolk$|^shadowfolk$|^spiritfolk$/], ['그 밖', /.*/]
  ];
  function groupOf(id) {
    for (var i = 0; i < GROUPS.length - 1; i++) if (GROUPS[i][1].test(id)) return GROUPS[i][0];
    return '그 밖';
  }
  function curRace() {
    var id = UI.crRace || (G && G.race) || 'human';
    return (window.raceById && raceById(id)) || (RACES && RACES[0]) || { id: 'human', name: '인간', home: '어디에나', good: '적응', bad: '짧은 수명', skills: ['적응'] };
  }
  var JOB_ORDER = ['warrior', 'swordsman', 'pirate', 'spearman', 'archer', 'hunter', 'thief', 'knight', 'mage', 'priest', 'healer', 'shaman', 'alchemist', 'smith', 'cook', 'farmer', 'shepherd', 'fisher', 'miner', 'merchant', 'bard', 'wanderer'];
  var JOB_KIT = { archer: 'w7', hunter: 'w7', spearman: 'w4', knight: 'w4', warrior: 'w3', smith: 'w3', thief: 'w15', swordsman: 'w0', mage: 'w0', priest: 'w0', pirate: 'w20' };
  var JOB_COAT = {
    warrior: ['가죽', '#7a3a32'], knight: ['판금', '#8c99aa'], mage: ['비단', '#7d4f9a'], priest: ['천', '#c9b48a'],
    archer: ['가죽', '#46603f'], hunter: ['가죽', '#4a3524'], thief: ['가죽', '#2c2622'], merchant: ['비단', '#6a3a52']
  };
  function curJob() { var id = UI.crJob || 'wanderer'; return JOBS[id] ? id : 'wanderer'; }

  function lookLine(L) {
    if (!L || !window.LOOK_OPT) return '';
    function f(arr, v) { var o = arr.filter(function (x) { return x[1] === v; })[0]; return o ? o[0] : ''; }
    return f(LOOK_OPT.cloth, L.cloth) + ' · ' + (window.colorName ? colorName(L.clothColor) : '') + '빛 · ' +
      f(LOOK_OPT.weapon, L.weapon) + ' · ' + f(LOOK_OPT.helm, L.helm) + (L.cape !== '없음' ? ' · ' + f(LOOK_OPT.cape, L.cape) + ' 망토' : '');
  }

  VIEWS.create = function (sc) {
    if (!G) G = freshState('용', 1);
    var bg = bgById(UI.startBg || 'knight');
    var job = JOBS[curJob()];
    var L = window.lookGet ? lookGet() : null;
    var race = curRace();
    var fem = G.gender === 'f';
    var place = startPlace(bg.id, race.id);
    var post = postName(bg.id, place);
    var h = '<div class="crw">' +
      '<div class="crleft">' +
      '<div class="crprev2">' +
      '<img id="crFig" src="' + genderFig(fem ? 'f' : 'm') + '" alt="" decoding="async">' +
      '<span class="crglow"></span>' +
      '<span class="crpname">' + es(G.name) + '<i>' + es(bg.name) + ' · ' + es(race.name) + ' · ' + (fem ? '여성' : '남성') + '</i></span>' +
      '</div>' +
      '<div class="crwear" id="crWear">' + es(lookLine(L)) + '</div>' +
      '<div class="crplace"><span class="k">시작하는 곳</span><b>' + es(post) + '</b>' +
      '<em>' + es((REG[place] && REG[place].sub) || '') + (bg.id === 'lord' ? ' · 성채와 땅' : bg.id === 'soldier' ? ' · 국경 병영' : '') + '</em></div>' +
      '<button class="btn gold wide mt8" onclick="A(\'crStart\')">이 모습으로 길을 떠난다</button>' +
      '<div class="grid2 mt6"><button class="btn ghost sm" onclick="go(\'look\')">모습 자세히 꾸미기</button>' +
      '<button class="btn ghost sm" onclick="A(\'crRandLook\')">아무렇게나</button></div>' +
      '<button class="btn ghost wide sm mt6" onclick="go(\'start\')">시작 배경 다시 고르기</button>' +
      '</div>' +
      '<div class="crright">' +
      '<div class="actline">캐릭터 꾸미기</div>' +
      '<div class="sechead"><span>성별</span></div>' +
      '<div class="crsex">' +
      '<button class="' + (!fem ? 'on' : '') + '" onclick="A(\'crGender\',\'m\')"><img src="' + (race.id && race.id !== 'human' ? genderFig('m') : 'img/btl/hero.png') + '" alt=""><b>남성</b></button>' +
      '<button class="' + (fem ? 'on' : '') + '" onclick="A(\'crGender\',\'f\')"><img src="' + genderFig('f') + '" alt=""><b>여성</b></button>' +
      '</div>' +
      '<div class="sechead"><span>종족 · ' + es(race.name) + '</span></div>' +
      '<div class="segrow">' + GROUPS.map(function (g) {
        return '<button class="pill' + ((UI.crGroup || groupOf(race.id)) === g[0] ? ' gold' : '') + '" onclick="A(\'crGroup\',\'' + g[0] + '\')">' + g[0] + '</button>';
      }).join('') + '</div>' +
      '<div class="mngrid sm mt6">' + (RACES || []).filter(function (r) { return groupOf(r.id) === (UI.crGroup || groupOf(race.id)); }).map(function (r) {
        return '<button class="mnc' + (r.id === race.id ? ' on' : '') + '" onclick="A(\'crRace\',\'' + r.id + '\')">' +
          '<span class="mnfig"><img src="' + (window.raceFigUrl ? raceFigUrl(r.id) : 'img/btl/hero.png') + '" alt="" loading="lazy"></span>' +
          '<b>' + es(r.name) + '</b><i>' + es(r.home) + '</i></button>';
      }).join('') + '</div>' +
      '<div class="small mt6">' + es(race.good) + '에 능하고, ' + es(race.bad) + ' · ' + es((race.skills || []).join(' · ')) + '</div>' +
      '<div class="sechead"><span>이름</span></div>' +
      '<input id="crname" maxlength="8" value="' + es(G.name) + '" style="width:100%;padding:12px;border-radius:10px;border:1px solid #5c4433;background:#120e0b;color:#f7eddf;font-size:18px" ' +
      'oninput="UI.crTyping=this.value" onchange="ACT.crName(this.value)">' +
      '<div class="sechead"><span>직업 · ' + es(job.name) + '</span></div>' +
      '<div class="crjobs">' + JOB_ORDER.filter(function (k) { return JOBS[k]; }).map(function (k) {
        return '<button class="crjob' + (k === curJob() ? ' on' : '') + '" onclick="A(\'crJob\',\'' + k + '\')">' + es(JOBS[k].name) + '</button>';
      }).join('') + '</div>' +
      '<div class="card mt8"><div class="row between"><b>' + es(job.name) + '</b><span class="pill">' + es(job.passive || '') + '</span></div>' +
      '<div class="small">' + es(job.desc) + '</div>' +
      '<div class="small">처음 쥐는 것 · ' + es(JOBS[Object.keys(JOBS)[0]] ? (ITEMS[JOB_KIT[job.id] || 'w0'] ? ITEMS[JOB_KIT[job.id] || 'w0'].name : '나무 몽둥이') : '') + ' · 가죽 조끼</div>' +
      '<div class="small">첫 기술 · ' + es(job.skill || '없음') + '</div></div>' +
      '<div class="small mt8">시작 신분 · <b style="color:#e8cf94">' + es(bg.name) + '</b> · ' + es(bg.perks.join(' · ')) + '</div>' +
      '</div></div>';
    sc.innerHTML = h;
  };
  ACT.crGender = function (g) {
    G.gender = (g === 'f') ? 'f' : 'm';
    toast(G.gender === 'f' ? '여성으로 정했다' : '남성으로 정했다');
    render();
  };
  var __crRace = ACT.crRace;
  ACT.crRace = function (id) {
    __crRace(id);
    if (G.gender === 'f') { var f = document.getElementById('crFig'); if (f) f.src = genderFig('f'); }
  };
  var __crGroup = ACT.crGroup;
  ACT.crGroup = function (g) { UI.crGroup = g; render(); };

  /* ── 시작하기 ─────────────────────────────── */
  function prologueFor(bg, race) {
    var place = startPlace(bg.id, race.id);
    var post = postName(bg.id, place);
    var regn = (REG[place] && REG[place].name) || post;
    var lines = {
      lord: post + '의 성문이 열렸다.\n' + race.name + '의 몸으로 나는 이 땅을 물려받았다.\n사람들이 모여들고, 성벽은 아직 낮다.\n스승 무진이 보낸 편지가 책상에 놓여 있었다. “재가 다시 뜬다. 올라오라.”',
      soldier: post + '의 북이 새벽을 갈랐다.\n' + race.name + '인 나는 이 병영의 졸병이다.\n계급장은 아직 하나도 없다.\n스승 무진의 편지가 병영 서기 손에 닿았다. “재가 다시 뜬다. 올라오라.”',
      knight: post + ' 앞길에 안개가 깔렸다.\n' + race.name + '인 나는 영토 없이 검 하나로 산다.\n의뢰를 받아 걷는 것이 하루의 전부다.\n오늘 받은 의뢰서 끝에 스승 무진의 이름이 있었다. “재가 다시 뜬다. 올라오라.”',
      merchant: post + '의 수레에 소금과 천을 실었다.\n' + race.name + '인 나는 값을 붙여 물건을 옮긴다.\n장부에는 아직 검은 한 줄도 없다.\n거래처에서 온 편지에 스승 무진의 이름이 섞여 있었다. “재가 다시 뜬다. 올라오라.”',
      rogue: post + '의 낡은 문이 삐걱였다.\n' + race.name + '인 나는 법이 닿지 않는 곳에서 산다.\n쥐는 것도, 숨는 것도 익숙하다.\n훔친 편지 뭉치 속에 스승 무진의 글씨가 있었다. “재가 다시 뜬다. 올라오라.”',
      scholar: post + '의 먼지 냄새가 좋았다.\n' + race.name + '인 나는 책과 비술로 길을 읽는다.\n촛불이 닳도록 잿불에 대해 적었다.\n마지막 장에 스승 무진의 글씨가 있었다. “재가 다시 뜬다. 올라오라.”',
      hunter: post + '의 불이 아직 꺼지지 않았다.\n' + race.name + '인 나는 짐승의 길을 읽고 걷는다.\n활시위는 매일 밤 손끝을 아프게 했다.\n스승 무진의 전갈이 사냥막 문에 꽂혀 있었다. “재가 다시 뜬다. 올라오라.”',
      pirate: post + '의 물비린내가 옷에 젖었다.\n' + race.name + '인 나는 남의 배를 나눠 타고 바다를 떠돈다.\n닻을 올리면 돌아올 곳은 없다.\n약탈한 편지 뭉치에서 스승 무진의 글씨가 나왔다. “재가 다시 뜬다. 올라오라.”',
      sailor: post + '의 돛이 바람을 받았다.\n' + race.name + '인 나는 별과 파도로 길을 잡는다.\n배 위의 하루는 땅 위의 사흘과 다르다.\n상단주가 건넨 편지 끝에 스승 무진의 이름이 있었다. “재가 다시 뜬다. 올라오라.”',
      slave: post + '의 문턱에서 숨을 골랐다.\n' + race.name + '인 나는 쇠사슬을 끊고 여기까지 왔다.\n가진 것은 곡괭이 하나와 숨 쉬는 몸뿐이다.\n쫓는 자들이 아직 뒤에 있다. 그런데 왜, 스승 무진의 이름이 자꾸 떠오르는가.'
    };
    return {
      place: place,
      title: post + '에서',
      body: (lines[bg.id] || lines.knight) + '\n얼마 뒤, 나는 재가 내려앉은 마을로 향했다.'
    };
  }
  S('start_00', null, '재의 부름', `이야기를 시작한다.`, { next: 'a1_01' });

  ACT.crStart = function () {
    var name = (UI.crTyping || G.name || '용').trim() || '용';
    var look = G.look || null;
    var bg = bgById(UI.startBg || 'knight');
    var pid = bg.path;
    var jid = curJob();
    var race = curRace(), rid = race.id, rname = race.name;
    var gender = G.gender === 'f' ? 'f' : 'm';
    var rstat = (window.raceStat && rid) ? raceStat(rid) : { hp: 0, mp: 0, atk: 0, def: 0, agi: 0 };
    var place = startPlace(bg.id, rid);
    var post = postName(bg.id, place);
    G = freshState(name, 1);
    G.gender = gender;
    G.path = pid;
    G.startBg = bg.id;
    G.startBgName = bg.name;
    G.startPost = post;
    G.race = rid; G.raceName = rname; G.raceSkills = 1;
    if (window.RACE_BONUS) G.raceBonus = RACE_BONUS;
    G.raceStat = rstat;
    if (look) G.look = look;
    G.flags.lordpath = pid === 'lord' ? 1 : 0;
    G.flags.wanderpath = pid === 'wander' ? 1 : 0;
    G.flags.soldierpath = pid === 'soldier' ? 1 : 0;
    if (pid === 'soldier') { G.rank = 0; G.merit = 0; G.trust = 0; }
    var j = JOBS[jid];
    G.job = { main: jid, side: '', xp: {} };
    G.jobName = j.name;
    G.equip.weapon = JOB_KIT[jid] || 'w0';
    G.equip.armor = 'a0';
    if (G.look) {
      var w = ({ archer: '활', hunter: '활', spearman: '창', knight: '창', warrior: '도끼', smith: '도끼', thief: '검' })[jid];
      var hm = ({ knight: '투구', warrior: '가죽모자', archer: '가죽모자', mage: '뚜껑', priest: '없음' })[jid];
      if (w) G.look.weapon = w;
      if (hm) G.look.helm = hm;
    }
    /* 신분이 주는 것 */
    var gv = bg.give || {};
    G.gold = Math.max(0, gv.gold || 0);
    if (gv.item) for (var k in gv.item) { try { addItem(k, gv.item[k]); } catch (e) { } }
    if (gv.skill) gv.skill.forEach(function (s) { try { learnSkill(s); } catch (e) { } });
    if (gv.comp) { try { joinComp(gv.comp); } catch (e) { } }
    if (gv.rank) { G.rank = 0; G.merit = 0; G.trust = 2; }
    if (gv.trade) G.flags.merchantstart = 1;
    if (gv.pirate) { G.flags.pirate = 1; G.flags.sailor = 1; }
    if (gv.sail) { G.flags.sailor = 1; }
    if (gv.stealth) G.flags.roguestart = 1;
    if (gv.hunt) G.flags.hunterstart = 1;
    G.hp = hpMax(); G.mp = mpMax();
    if (gv.hp) G.hp = Math.max(1, Math.round(G.hp * gv.hp));
    if (gv.fatigue) G.fatigue = gv.fatigue;
    G.place = place;
    try { unlockRegion(place); } catch (e) { }
    UI.newPath = null; UI.crJob = null; UI.crTyping = null;
    UI.crRace = rid;
    applySettings();
    if (window.peoplePrefetch) peoplePrefetch();
    autoSave();
    /* 시작 이야기: 고른 거점에서 시작해 재의 마을로 향한다 */
    var pr = prologueFor(bg, race);
    S('start_home', place, pr.title, pr.body, { next: 'start_00', act: 1 });
    toast(bg.name + ' · ' + post + '에서 길을 떠난다');
    enterStory('start_home');
  };

  /* 새로하기·꾸미기 화면에서는 게임 머리판과 곁판을 감춘다 */
  var __render0 = render;
  render = function () {
    var ng = UI.view === 'start' || UI.view === 'create' || UI.view === 'path';
    document.documentElement.classList.toggle('newgame', ng);
    __render0();
  };

  /* 배경 이름을 화면 곳곳에 붙인다 */
  window.startBgLabel = function () {
    if (!G || !G.startBgName) return '';
    return G.startBgName + (G.startPost ? ' · ' + G.startPost : '');
  };
})();
