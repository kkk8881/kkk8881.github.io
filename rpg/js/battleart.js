/* ── 그림: 적 초상 · 사람 모습 ─────────────────────────── */
(function () {
  'use strict';
  /* 몬스터 그림 갈래. 없는 갈래는 가까운 갈래 그림을 쓴다. */
  var MON = {
    goblin: 'goblin', orc: 'goblin', bat: 'falcon',
    wolf: 'wolf', fox: 'wolf', cat: 'wolf', seal: 'wolf', goat: 'wolf',
    bear: 'bear', snowbear: 'bear',
    boar: 'boar', lizard: 'boar',
    human: 'raider', bandit: 'raider', knight: 'raider', wizard: 'raider', pirate: 'raider',
    skeleton: 'skeleton', graves: 'skeleton',
    ghost: 'ghost', mask: 'ghost', eye: 'ghost', queen: 'ghost', witch: 'ghost', siren: 'ghost', wisp: 'ghost',
    golem: 'golem', ruins: 'golem', gargoyle: 'golem',
    dragon: 'dragon', demon: 'dragon', serpent: 'dragon', snake: 'dragon',
    slime: 'slime', frog: 'slime',
    bug: 'spider', crab: 'spider',
    treant: 'treant', shroom: 'treant',
    deer: 'deer', rabbit: 'hare', bird: 'falcon'
  };
  window.monArtUrl = function (art) { return 'img/npc/mon-' + (MON[art] || 'raider') + '.jpg'; };
  window.monArtImg = function (art, cls) {
    return '<img class="' + (cls || 'monart') + '" src="' + monArtUrl(art) + '" alt="" loading="lazy" decoding="async">';
  };

  /* 사람 역할 → 그림 */
  var ROLE = {
    '상인': 'merchant', '잡화상': 'merchant', '곡물 상인': 'merchant', '무기 상인': 'merchant', '약재상': 'merchant',
    '전당포 주인': 'merchant', '무역상': 'merchant', '값 매기는 사람': 'merchant',
    '여관 주인': 'innkeeper', '여관주인': 'innkeeper', '주점 주인': 'innkeeper', '요리사': 'innkeeper', '주모': 'innkeeper',
    '대장장이': 'blacksmith', '야금공': 'blacksmith', '갑옷장이': 'blacksmith', '광부': 'blacksmith',
    '사제': 'priest', '주교': 'priest', '신탁관': 'priest', '치유사': 'priest', '수도사': 'priest', '수도승': 'priest',
    '경비병': 'guard', '경비대장': 'guard', '기사': 'guard', '병사': 'guard', '순찰병': 'guard', '문지기': 'guard',
    '농부': 'farmer', '소작농': 'farmer', '머슴': 'farmer', '목동': 'farmer', '사냥꾼': 'farmer', '약초꾼': 'farmer'
  };
  var ORDER = ['merchant', 'innkeeper', 'blacksmith', 'priest', 'guard', 'farmer'];
  function roleArt(role) {
    if (ROLE[role]) return ROLE[role];
    for (var k in ROLE) if (role && role.indexOf(k) >= 0) return ROLE[k];
    /* 이름이 없으면 이름표 글자로 돌려 세운다 */
    var s = String(role || '');
    if (/상인|장사|노점|가게/.test(s)) return 'merchant';
    if (/여관|주점|요리|주모|술/.test(s)) return 'innkeeper';
    if (/대장|쇠|철|광|야금/.test(s)) return 'blacksmith';
    if (/사제|신부|수도|성직|치유|신전/.test(s)) return 'priest';
    if (/경비|기사|병|순찰|문지|호위/.test(s)) return 'guard';
    if (/농|목동|사냥|약초|밭|들/.test(s)) return 'farmer';
    var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 997;
    return ORDER[h % ORDER.length];
  }
  window.npcArtRole = roleArt;
  window.npcArtUrl = function (role) { return 'img/npc/npc-' + roleArt(role) + '.jpg'; };
  window.npcArtImg = function (role, cls) {
    return '<img class="' + (cls || 'npcart') + '" src="' + npcArtUrl(role) + '" alt="" loading="lazy" decoding="async">';
  };

  /* ── 종족(RACES) → 붓그림 ─────────────────────────────
     사람처럼 생긴 종족은 사람 그림, 짐승·용·언데드는 그 계열 그림을 쓴다. */
  var RACE_FIG = {
    human: 'hero', forestelf: 'iso/elf-m', moonelf: 'iso/elf-m', snowelf: 'iso/elf-m',
    darkelf: 'iso/elf-m', halfelf: 'iso/elf-m', sandelf: 'iso/elf-m',
    hilldwarf: 'iso/dwarf-m', deepdwarf: 'iso/dwarf-m', firedwarf: 'iso/dwarf-m',
    swamporc: 'iso/orc-m', snoworc: 'iso/orc-m', seaorc: 'iso/orc-m', halfork: 'iso/orc-m', iceorc: 'iso/orc-m',
    goblin: 'goblin', hobgoblin: 'iso/orc-m', kobold: 'goblin',
    beastwolf: 'wolf', beastbear: 'bear', beastfox: 'wolf', beastcat: 'wolf', beastrabbit: 'hare',
    beastbird: 'falcon', beastsnake: 'dragon', beastturtle: 'boar',
    dragonred: 'dragon', dragonblue: 'dragon', dragongreen: 'dragon', dragonwhite: 'dragon', dragonblack: 'dragon',
    elementfire: 'ghost', elementwater: 'ghost', elementwind: 'ghost', elementearth: 'golem',
    elementbolt: 'ghost', elementice: 'ghost',
    hillgiant: 'golem', mountaingiant: 'golem', frostgiant2: 'golem', firegiant: 'golem',
    halfling: 'raider', gnome: 'raider', merfolk: 'ghost', sandsfolk: 'raider', cavernfolk: 'raider',
    shadowfolk: 'ghost', wraithfolk: 'ghost', stonefolk: 'golem', treefolk: 'treant', mushroomfolk: 'treant',
    insectfolk: 'spider', snakefolk: 'dragon', halfblood: 'raider',
    undead: 'skeleton', revenant: 'skeleton', spiritfolk: 'ghost',
    catfolk2: 'wolf', dogfolk: 'wolf', ratfolk: 'hare', ravenfolk: 'falcon', boarfolk: 'boar',
    deerfolk: 'deer', turtlefolk: 'boar', frogfolk: 'slime', crabfolk: 'spider', birdfolk: 'falcon'
  };
  window.raceFigUrl = function (id) {
    var f = RACE_FIG[id] || 'hero';
    if (f === 'hero') return 'img/btl/hero.png';
    if (f.indexOf('iso/') === 0) return 'img/' + f + '.png';
    return 'img/btl/' + f + '.png';
  };
  /* 큰 그림(캐릭터 창·만들기): 사람은 붓그림 초상, 나머지는 전신 그림 */
  window.raceBigUrl = function (id) {
    if (!id || id === 'human') return 'img/map/char-hero.jpg';
    return window.raceFigUrl(id);
  };
  window.raceArtIsPlate = function (id) { return !!(id && id !== 'human'); };
  window.monSvgFallback = window.monSvg || null;

  /* ── 전신 붓그림 한 곳에서 정하기 ─────────────────────────
     전투·들판·던전·캐릭터 창이 모두 이 표를 쓴다. 조잡한 도형 그림은 쓰지 않는다. */
  window.BTL_FIG = MON;
  /* 그림 이름('goblin')과 그림 길이('img/btl/goblin.png')를 한꺼번에 받는다 */
  window.figUrl = function (art) {
    var f = String(art == null ? '' : art);
    if (/^img\//.test(f)) return f;
    if (/^[a-z]+\//.test(f)) return 'img/' + f + '.png';
    return 'img/btl/' + (MON[f] || 'goblin') + '.png';
  };
  window.monRaceById = function (id) {
    var list = window.MONSTER_RACES || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  };
  /* 몬스터로 살 때 내 몬스터의 그림 */
  window.heroMonArt = function () {
    if (!window.G || !G || !G.monster) return null;
    return G.monster.art || 'goblin';
  };
  window.heroFigUrl = function () {
    var a = window.heroMonArt();
    if (a) return window.figUrl(a);
    var rid = (G && G.race) || '';
    if (rid && rid !== 'human' && window.raceFigUrl) return window.raceFigUrl(rid);
    return 'img/btl/hero.png';
  };
  window.heroFigImg = function (cls, style) {
    return '<img class="' + (cls || '') + '" src="' + window.heroFigUrl() + '" alt=""' + (style ? ' style="' + style + '"' : '') + ' decoding="async">';
  };
  /* 빛깔 이름: 화면에 영문·번호가 새지 않게 우리말로 적는다 */
  var HUE = [[15, '붉은'], [40, '주황'], [65, '노란'], [95, '연두'], [150, '초록'], [190, '푸른'], [230, '남색'], [280, '보라'], [320, '자주'], [345, '분홍'], [361, '붉은']];
  var TONE = [[.18, '검은'], [.34, '어두운'], [.46, '짙은'], [.66, ''], [.82, '옅은'], [1.01, '밝은']];
  window.colorName = function (hex) {
    var h = String(hex || '').replace('#', '');
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return '빛깔 모름';
    var r = parseInt(h.substr(0, 2), 16) / 255, g = parseInt(h.substr(2, 2), 16) / 255, b = parseInt(h.substr(4, 2), 16) / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, lum = (mx + mn) / 2, hue = 0;
    if (d < .06) return lum > .72 ? '흰빛' : lum < .24 ? '검은빛' : '잿빛';
    if (mx === r) hue = 60 * (((g - b) / d) % 6); else if (mx === g) hue = 60 * ((b - r) / d + 2); else hue = 60 * ((r - g) / d + 4);
    if (hue < 0) hue += 360;
    var hn = '붉은';
    for (var i = 0; i < HUE.length; i++) if (hue < HUE[i][0]) { hn = HUE[i][1]; break; }
    var tn = '';
    for (var j = 0; j < TONE.length; j++) if (lum < TONE[j][0]) { tn = TONE[j][1]; break; }
    return tn ? (tn + ' ' + hn) : hn;
  };
})();
