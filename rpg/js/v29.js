/* ── v29: 몬스터의 몸 · 마물 부락의 얼굴 · 연습은 따로 ─────────
   1) 슬라임·오크·들늑대 같은 몬스터·짐승으로 시작하면 시작 요약·
      들판·마을·전투 어디서든 제 몸 그림으로 나온다. 그림 이름과
      그림 길이가 섞여 사람 그림으로 돌아가던 자리를 바로잡는다.
   2) 암컷과 수컷은 몸집과 빛깔이 실제로 다르게 그려진다. 몸 고치기
      화면에서 성별과 생김새 18가지를 그 자리에서 바꿔 볼 수 있다.
   3) 새로하기는 시작 이야기·소개 화면 없이 곧바로 제 거점에서 걷기
      시작한다. 처음 안내는 저절로 뜨지 않고, 타이틀의 「연습하기」를
      누른 이에게만 열린다.
   4) 마물 부락·오크 부락처럼 종족이 다른 마을에서는 사람 얼굴이
      아니라 그 땅의 주민이 서게 한다(남은 사람 그림도 그 자리에서
      그 땅의 종족 그림으로 바꾼다). */
(function () {
  'use strict';
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  /* ══ 1. 몬스터의 몸 그림 ═════════════════════════════ */
  /* 암컷 전용 붓그림이 있는 몬스터·짐승 */
  var FEM_OK = { goblin: 1, slime: 1, wolf: 1, bear: 1, boar: 1, spider: 1, skeleton: 1, golem: 1, ghost: 1, treant: 1, dragon: 1, falcon: 1, hare: 1, deer: 1, raider: 1 };
  /* 성별 그림이 따로 그려져 있는 종족 */
  var FEM_ALIAS = { 'img/iso/orc-m.png': 'img/iso/orc-f.png' };

  function artPath(art) {
    var a = String(art == null ? '' : art);
    if (!a) return 'img/btl/goblin.png';
    if (/^img\//.test(a)) return a;
    if (/^[a-z]+\//.test(a)) return 'img/' + a + '.png';
    return window.figUrl ? window.figUrl(a) : 'img/btl/goblin.png';
  }
  /* 몸 그림: 성별이 암컷이면 암컷 그림을 고른다 */
  window.monArtUrl2 = function (art, gender) {
    var p = artPath(art);
    if (gender !== 'f') return p;
    if (FEM_ALIAS[p]) return FEM_ALIAS[p];
    var m = p.match(/^img\/btl\/([a-z0-9-]+)\.png$/);
    if (m && FEM_OK[m[1]]) return 'img/btl/' + m[1] + '-f.png';
    return p;
  };
  /* 내 몬스터의 성별('f' 암컷 · 'm' 수컷 · '' 밝히지 않음) */
  window.monGender = function () {
    try {
      if (!window.G || !G || !G.monster) return '';
      var l = G.monster.look || {};
      if (l.gender === '암컷') return 'f';
      if (l.gender === '수컷') return 'm';
      return '';
    } catch (e) { return ''; }
  };
  window.monSelfFig = function () {
    try {
      if (!G || !G.monster) return '';
      var node = (window.evoNode && G.evo) ? evoNode() : null;
      if (node && node.art) return node.art;
      return window.monArtUrl2(G.monster.art, window.monGender());
    } catch (e) { return 'img/btl/goblin.png'; }
  };

  /* 게임의 모든 전신 그림이 지나는 문: 몬스터면 제 몸 그림 */
  if (window.heroFigUrl) {
    var _hero29 = window.heroFigUrl;
    window.heroFigUrl = function () {
      var u = _hero29.apply(this, arguments);
      try {
        if (G && G.monster) {
          var own = window.monSelfFig();
          /* 계통 그림이나 옷 그림으로 바뀐 자리는 건드리지 않고,
             제 몸 그림이 나오는 자리만 성별 그림으로 바꾼다 */
          if (own && (!u || u === artPath(G.monster.art))) return own;
        }
      } catch (e) { }
      return u;
    };
  }

  /* 성별을 바꾸면 그 화면의 큰 그림도 그 자리에서 바뀐다 */
  function fixMonFigs(sc) {
    try {
      if (!window.G || !G || !G.monster || !sc) return;
      if (window.monGender() !== 'f') return;
      var p = artPath(G.monster.art), v = window.monArtUrl2(G.monster.art, 'f');
      if (p === v) return;
      var ims = sc.querySelectorAll('img');
      for (var i = 0; i < ims.length; i++) {
        var s = String(ims[i].getAttribute('src') || '').replace(/\?.*$/, '');
        if (s === p) ims[i].src = v;
      }
    } catch (e) { }
  }
  ['sfbody', 'monster', 'hero', 'monsterlook', 'look', 'status', 'party'].forEach(function (k) {
    if (!window.VIEWS || !VIEWS[k]) return;
    var o = VIEWS[k];
    VIEWS[k] = function (sc) {
      var r = o.apply(this, arguments);
      fixMonFigs(sc);
      return r;
    };
  });

  /* ══ 2. 몸 고치기: 성별과 생김새 18가지 ═════════════ */
  function lookEditor() {
    var m = G.monster;
    var F = window.MONSTER_FIELDS || [];
    var g = window.monGender();
    var rows = F.map(function (f) {
      return '<button class="cvstat" style="text-align:left" onclick="A(\'v29Look\',\'' + f[0] + '\')">' + es(f[1]) +
        '<b style="font-size:13px;display:block">' + es((m.look && m.look[f[0]]) || f[2][0]) + '</b></button>';
    }).join('');
    return '<div class="pad" style="padding-bottom:4px"><div class="actline">내 몸</div>' +
      '<h2 style="font-size:20px;color:var(--gold3);margin-top:2px">' + esc(m.n) + '</h2>' +
      '<div class="small">' + (g === 'f' ? '암컷' : g === 'm' ? '수컷' : '밝히지 않음') + ' · ' + esc(m.body || '') + '</div></div>' +
      '<div class="mnbig"><img src="' + window.monSelfFig() + '" alt="" decoding="async"></div>' +
      '<div class="pad"><div class="sechead"><span>성별</span></div>' +
      '<div class="grid3"><button class="btn sm ' + (g === 'm' ? 'gold' : '') + '" onclick="A(\'v29Sex\',\'m\')">수컷</button>' +
      '<button class="btn sm ' + (g === 'f' ? 'gold' : '') + '" onclick="A(\'v29Sex\',\'f\')">암컷</button>' +
      '<button class="btn sm ghost" onclick="A(\'v29Sex\',\'n\')">밝히지 않음</button></div>' +
      '<div class="small mt4">암컷은 몸집이 가늘고 빛깔이 다르게 그려진다. 고른 대로 들판·마을·전투에 나온다.</div>' +
      '<div class="sechead"><span>생김새 18가지</span></div><div class="grid2">' + rows + '</div>' +
      '<div class="small mt6">눌러서 바꾼다. 몸집·피부·뿔·무늬가 제 몸의 기록으로 남는다.</div></div>';
  }
  if (window.VIEWS && VIEWS.monsterlook) {
    var _ml = VIEWS.monsterlook;
    VIEWS.monsterlook = function (sc) {
      /* 내 몬스터가 있으면 이 화면은 '내 몸 고치기'다.
         다른 몬스터 도감은 버튼을 눌러 따로 본다. */
      try {
        if (window.G && G.monster && !UI.v29Browse) {
          sc.innerHTML = '<div class="v29own">' + lookEditor() +
            '<div class="pad"><button class="btn ghost wide mt8" onclick="UI.v29Browse=1;render()">다른 몬스터 둘러보기</button></div></div>';
          return;
        }
      } catch (e) { }
      _ml.apply(this, arguments);
      if (window.G && G.monster && UI.v29Browse) {
        try {
          var b = document.createElement('div');
          b.className = 'pad';
          b.innerHTML = '<button class="btn gold wide" onclick="UI.v29Browse=0;render()">내 몸 고치기로 돌아간다</button>';
          sc.appendChild(b);
        } catch (e) { }
      }
    };
  }
  ACT.v29Sex = function (s) {
    try {
      G.gender = s === 'f' ? 'f' : (s === 'm' ? 'm' : 'n');
      if (G.monster) { G.monster.look = G.monster.look || {}; G.monster.look.gender = s === 'f' ? '암컷' : (s === 'm' ? '수컷' : '밝히지 않음'); }
      try { autoSave(); } catch (e) { }
      toast(s === 'f' ? '암컷의 몸으로 바꿨다' : (s === 'm' ? '수컷의 몸으로 바꿨다' : '성별을 밝히지 않기로 했다'));
    } catch (e) { }
    render();
  };
  ACT.v29Look = function (f) {
    try {
      var x = (window.MONSTER_FIELDS || []).filter(function (y) { return y[0] === f; })[0];
      if (!x || !G.monster) return;
      G.monster.look = G.monster.look || {};
      var cur = x[2].indexOf(G.monster.look[f] || x[2][0]);
      G.monster.look[f] = x[2][(cur + 1) % x[2].length];
      toast(x[1] + ' · ' + G.monster.look[f]);
    } catch (e) { }
    render();
  };
  function esc(s) { return es(s); }

  /* 몬스터가 쓰러지면 사람 마을이 아니라 제 부락으로 돌아간다 */
  window.deathHome = function () {
    try { if (window.G && G && G.monster && window.MONSTER_HOME) return window.MONSTER_HOME; } catch (e) { }
    return 'village';
  };

  /* ══ 3. 새로하기: 이야기 없이 곧장 제 거점으로 ══════ */
  function intoWorld() {
    if (!window.G || !G) return;
    G.flags = G.flags || {};
    G.flags.guideDone = 1;      /* 처음 안내는 저절로 뜨지 않는다 */
    G.flags.v27free = 1;
    G.guide = (window.GUIDE_STEPS ? GUIDE_STEPS.length : 8);
    G.story = '';
    UI.lineIdx = 0;
    var home = G.place || 'village';
    if (G.monster && (!REG[home] || !(window.tmIsTown && tmIsTown(home)))) home = window.MONSTER_HOME || 'monstertown';
    G.place = home;
    try { if (window.unlockRegion) unlockRegion(home); } catch (e) { }
    try { autoSave(); } catch (e) { }
    /* 짐승은 사람 마을이 아니라 제 사냥터(들판)에서 눈을 뜬다 */
    var beastStart = (UI.sfCat === 'beast');
    var town = !beastStart && !!(window.tmIsTown && tmIsTown(home));
    if (town) { UI.tmEntry = 'gate'; go('region'); }
    else if (beastStart) { go('hunt'); }
    else { go('region'); }
    var nm = (REG[home] && REG[home].name) || '들판';
    toast(G.monster ? ((G.monster.n || '몬스터') + '의 몸으로 ' + nm + '에 섰다') : (nm + '에서 걸음을 뗀다'));
  }
  function wrapStart(k) {
    if (!ACT[k]) return;
    var o = ACT[k];
    ACT[k] = function () {
      var r = o.apply(this, arguments);
      try { intoWorld(); } catch (e) { }
      return r;
    };
  }
  wrapStart('sfBegin');
  wrapStart('crStart');
  wrapStart('monsterEnterWorld');

  /* 연습하는 동안에는 자동 저장을 하지 않는다 (제 기록을 덮지 않게) */
  if (window.autoSave) {
    var _auto29 = window.autoSave;
    window.autoSave = function () {
      if (UI.v29Trial) return;
      return _auto29.apply(this, arguments);
    };
  }

  /* ══ 4. 마을의 얼굴: 종족이 다른 마을의 사람 그림을 바꾼다 ══
     들판·마을에 사람을 세우는 자리가 여럿이라, 화면이 설 때와
     사람이 늘어날 때마다 한 번씩 제 종족 그림으로 바로잡는다. */
  var HUMAN_FIG = {
    'img/btl/villager-m.png': 1, 'img/btl/villager-f.png': 1, 'img/btl/peddler.png': 1, 'img/btl/smith.png': 1,
    'img/npc/npc-guard.png': 1, 'img/btl/ally-guard.png': 1, 'img/btl/ally-archer.png': 1, 'img/btl/ally-priest.png': 1,
    'img/btl/hero.png': 1, 'img/iso/hero-f.png': 1, 'img/btl/raider.png': 1
  };
  var SKIN_T = {
    monster: {
      m: 'img/iso/orc-m.png', f: 'img/iso/orc-f.png', shop: 'img/iso/goblin-vendor.png', guard: 'img/iso/orc-guard.png',
      smith: 'img/iso/ogre-smith.png', bone: 'img/iso/bone-guard.png', child: 'img/iso/goblin-vendor.png',
      word: { '주민': '마물 주민', '마을 사람': '마물 주민', '행상인': '고블린 장사꾼', '약초꾼': '마물 약초꾼', '사냥꾼': '마물 사냥꾼',
        '순찰자': '부락 파수꾼', '여행자': '떠돌이 마물', '아이': '마물 새끼', '노점상': '고블린 좌판', '대장장이 수습': '오거 수습공',
        '도적': '마물 도둑', '경비병': '부락 파수꾼', '마차꾼': '뼈 마부', '순례자': '떠돌이 마물', '촌장': '족장',
        '대장장이': '오거 대장장이', '경비대장': '부락 파수꾼', '약재상': '고블린 약재상', '징집병': '부락 파수꾼' }
    },
    orc: {
      m: 'img/iso/orc-m.png', f: 'img/iso/orc-f.png', shop: 'img/iso/goblin-vendor.png', guard: 'img/iso/orc-guard.png',
      smith: 'img/iso/orc-m.png', bone: 'img/iso/orc-f.png', child: 'img/iso/orc-f.png',
      word: { '주민': '오크 주민', '마을 사람': '오크 주민', '행상인': '오크 장사꾼', '약초꾼': '수인 약초꾼', '사냥꾼': '오크 사냥꾼',
        '순찰자': '오크 경비병', '여행자': '떠돌이 전사', '아이': '오크 새끼', '노점상': '오크 좌판', '대장장이 수습': '오크 수습공',
        '도적': '부족 도둑', '경비병': '오크 경비병', '마차꾼': '부족 마부', '순례자': '수인 순례자', '촌장': '족장',
        '대장장이': '오크 대장장이', '경비대장': '오크 경비병', '약재상': '오크 약재상', '징집병': '오크 경비병' }
    },
    elf: {
      m: 'img/iso/elf-m.png', f: 'img/iso/elf-f.png', shop: 'img/iso/elf-f.png', guard: 'img/iso/elf-guard.png',
      smith: 'img/iso/elf-m.png', bone: 'img/iso/elf-f.png', child: 'img/iso/elf-f.png',
      word: { '주민': '숲엘프 주민', '마을 사람': '숲엘프 주민', '행상인': '엘프 상인', '약초꾼': '엘프 약초꾼', '사냥꾼': '엘프 사냥꾼',
        '순찰자': '엘프 순찰병', '여행자': '떠돌이 순례자', '아이': '엘프 아이', '노점상': '잎새 좌판', '대장장이 수습': '잎새 수습공',
        '도적': '그림자 잎', '경비병': '엘프 순찰병', '마차꾼': '엘프 마차꾼', '순례자': '엘프 순례자', '촌장': '숲의 어른',
        '대장장이': '잎새 대장장이', '경비대장': '엘프 순찰병', '약재상': '엘프 약재상', '징집병': '엘프 순찰병' }
    },
    dwarf: {
      m: 'img/iso/dwarf-m.png', f: 'img/iso/dwarf-m.png', shop: 'img/iso/dwarf-m.png', guard: 'img/iso/dwarf-guard.png',
      smith: 'img/iso/dwarf-guard.png', bone: 'img/iso/dwarf-m.png', child: 'img/iso/dwarf-m.png',
      word: { '주민': '드워프 주민', '마을 사람': '드워프 주민', '행상인': '쇠붙이 상인', '약초꾼': '돌약초꾼', '사냥꾼': '산지기',
        '순찰자': '수문병', '여행자': '지하 나그네', '아이': '드워프 아이', '노점상': '쇠붙이 좌판', '대장장이 수습': '쇠 수습공',
        '도적': '장물아비', '경비병': '수문병', '마차꾼': '산길 마부', '순례자': '불의 순례자', '촌장': '씨족장',
        '대장장이': '큰 대장장이', '경비대장': '수문병', '약재상': '돌약초 상인', '징집병': '수문병' }
    },
    pirate: {
      m: 'img/iso/pirate-sailor.png', f: 'img/btl/pirate-f.png', shop: 'img/btl/peddler.png', guard: 'img/iso/pirate-sailor.png',
      smith: 'img/btl/smith.png', bone: 'img/btl/pirate-f.png', child: 'img/btl/pirate.png',
      word: { '주민': '항구 깡패', '마을 사람': '항구 사람', '행상인': '밀수 상인', '약초꾼': '뱃사람 약초꾼', '사냥꾼': '고래잡이',
        '순찰자': '항구 파수꾼', '여행자': '떠돌이 뱃사람', '아이': '항구 아이', '노점상': '장물 좌판', '대장장이 수습': '뱃수리 수습공',
        '도적': '장물아비', '경비병': '항구 파수꾼', '마차꾼': '짐수레꾼', '순례자': '뱃사람', '촌장': '선장',
        '대장장이': '뱃수리공', '경비대장': '항구 파수꾼', '약재상': '밀수 약재상', '징집병': '항구 파수꾼' }
    },
    gearhall: {
      m: 'img/btl/golem.png', f: 'img/iso/dwarf-m.png', shop: 'img/btl/golem.png', guard: 'img/btl/golem.png',
      smith: 'img/iso/dwarf-m.png', bone: 'img/btl/golem.png', child: 'img/btl/golem.png',
      word: { '주민': '태엽 인형', '마을 사람': '태엽 인형', '행상인': '부품 장수', '약초꾼': '톱니 약초꾼', '사냥꾼': '쇠 사냥개',
        '순찰자': '무쇠 수호기', '여행자': '되감긴 자', '아이': '작은 태엽', '노점상': '부품 좌판', '대장장이 수습': '톱니 수습공',
        '도적': '부품 도둑', '경비병': '무쇠 수호기', '마차꾼': '짐꾼 인형', '순례자': '되감긴 자', '촌장': '옛 공방의 주인',
        '대장장이': '되감기 장인', '경비대장': '무쇠 수호기', '약재상': '부품 장수', '징집병': '무쇠 수호기' }
    },
    blackspire: {
      m: 'img/btl/raider.png', f: 'img/iso/orc-f.png', shop: 'img/btl/raider.png', guard: 'img/btl/raider.png',
      smith: 'img/iso/orc-m.png', bone: 'img/btl/ghost.png', child: 'img/iso/orc-f.png',
      word: { '주민': '마인 주민', '마을 사람': '마인 주민', '행상인': '계약 상인', '약초꾼': '봉인 약초꾼', '사냥꾼': '탑 사냥꾼',
        '순찰자': '탑의 파수꾼', '여행자': '봉인 순례자', '아이': '뿔 난 아이', '노점상': '계약 좌판', '대장장이 수습': '흑철 수습공',
        '도적': '계약 도둑', '경비병': '탑의 파수꾼', '마차꾼': '뿔 마부', '순례자': '봉인 순례자', '촌장': '탑의 어른',
        '대장장이': '흑철 장인', '경비대장': '탑의 파수꾼', '약재상': '봉인 상인', '징집병': '탑의 파수꾼' }
    }
  };
  function skinPick(pal, a, i) {
    var lab = String(a.label || '');
    if (/경비|순찰|파수|병사|문지|수문|징집/.test(lab)) return pal.guard;
    if (/장사|상인|좌판|노점|약재상/.test(lab)) return pal.shop;
    if (/대장|수습|쇠/.test(lab)) return pal.smith;
    if (/사제|주술|신당|성직/.test(lab) && pal.bone) return pal.bone;
    if (/아이|새끼/.test(lab) && pal.child) return pal.child;
    return (i % 2) ? pal.f : pal.m;
  }
  function skinTown(sc) {
    try {
      if (!sc || sc.mode !== 'town' || !window.G || !G) return;
      var style = (window.rtStyleOf && rtStyleOf(G.place)) || 'human';
      var pal = SKIN_T[G.place] || SKIN_T[style];   /* 잊힌 공방·봉인된 탑은 제 얼굴 */
      if (!pal) return;
      var acts = sc.actors || [], items = sc.items || [];
      for (var i = 0; i < acts.length; i++) {
        var a = acts[i];
        if (!a || a.kind !== 'npc') continue;
        var src = String(a.src || '');
        var human = !!HUMAN_FIG[src], w = pal.word[String(a.label || '')];
        if (!human && !w) continue;
        if (human) a.src = skinPick(pal, a, i);
        if (w) {
          a.label = w;
          for (var k = 0; k < items.length; k++) {
            if (items[k] && items[k].kind === 'npc' && (items[k].follow === a || items[k].followKey === a.key)) items[k].label = w;
          }
        }
      }
    } catch (e) { }
  }
  if (window.ISO && ISO.mount) {
    var _mount29 = ISO.mount;
    ISO.mount = function (o) {
      var sc = _mount29.apply(ISO, arguments);
      try {
        skinTown(sc);
        /* 몬스터로 살 때는 사람 동료가 따라다니지 않는다: 제 몸만 선다 */
        if (sc && sc.members && G && G.monster) {
          sc.members = sc.members.filter(function (m) { return m && m.src !== 'img/btl/ally-archer.png'; });
        }
        if (sc && sc.onTick) {
          var _t29 = sc.onTick;
          sc.onTick = function (s, dt) {
            _t29.apply(this, arguments);
            skinTown(s || sc);
          };
        }
      } catch (e) { }
      return sc;
    };
  }

  /* 일행·무리 창의 내 얼굴도 제 몸 그림으로 */
  function fixMyFace(sc) {
    try {
      if (!window.G || !G || !G.monster || !sc) return;
      var ims = sc.querySelectorAll('img');
      for (var i = 0; i < ims.length; i++) {
        var s = String(ims[i].getAttribute('src') || '');
        if (s.indexOf('char-hero.jpg') >= 0) {
          ims[i].src = window.monSelfFig();
          ims[i].style.objectFit = 'contain';
          ims[i].style.objectPosition = '50% 50%';
        }
      }
    } catch (e) { }
  }
  ['party', 'band'].forEach(function (k) {
    if (!window.VIEWS || !VIEWS[k]) return;
    var o = VIEWS[k];
    VIEWS[k] = function (sc) { var r = o.apply(this, arguments); fixMyFace(sc); return r; };
  });

  /* 마을 사람 창의 초상화도 그 땅의 종족 얼굴로 */
  var RACE_FACE = {
    monster: 'img/iso/orc-f.png', orc: 'img/iso/orc-m.png', elf: 'img/iso/elf-f.png', dwarf: 'img/iso/dwarf-m.png',
    pirate: 'img/iso/pirate-sailor.png', blackspire: 'img/btl/raider.png', gearhall: 'img/btl/golem.png'
  };
  function raceFace(src) {
    try {
      var st = (window.rtStyleOf && G && G.place) ? rtStyleOf(G.place) : 'human';
      if (!st || st === 'human' || st === 'free') return null;
      if (!/p_heroine|p_lord|p_captain|p_merchant|p_priest/.test(String(src || ''))) return null;
      return RACE_FACE[G.place] || RACE_FACE[st] || null;
    } catch (e) { return null; }
  }
  if (window.portraitHtml) {
    var _ph29 = window.portraitHtml;
    window.portraitHtml = function (src, name) { return _ph29(raceFace(src) || src, name); };
  }
  if (window.portraitOf) {
    var _po29 = window.portraitOf;
    window.portraitOf = function (n) {
      var u = _po29.apply(this, arguments);
      return raceFace(u) || u;
    };
  }

  /* 이어하기: 이야기 칸이 빈 기록은 빈 이야기 화면 대신 걷던 자리로 */
  if (window.load) {
    var _load29 = window.load;
    window.load = function () {
      var r = _load29.apply(this, arguments);
      try {
        if (r && window.G && G) {
          var node = (window.curNode ? curNode() : null);
          if (!node) {
            G.story = '';
            var home = G.place || 'village';
            if (G.monster && (!REG[home] || !(window.tmIsTown && tmIsTown(home)))) home = window.MONSTER_HOME || 'monstertown';
            G.place = home;
            var town = !!(window.tmIsTown && tmIsTown(home));
            if (town) { UI.tmEntry = UI.tmEntry || 'gate'; go('region'); }
            else if (REG[home]) go('hunt');
            else go('map');
          }
        }
      } catch (e) { }
      return r;
    };
  }

  /* ══ 5. 타이틀의 연습하기 ═════════════════════════ */
  if (window.ACT && ACT.titleTrial && !ACT.titleTrial._v29) {
    /* 본 게임 시작은 연습 표시를 지우고 들어간다 */
    var _tn29 = ACT.titleNew;
    ACT.titleNew = function () { UI.v29Trial = 0; return _tn29.apply(this, arguments); };
    ACT.titleTrial._v29 = 1;
  }
})();
