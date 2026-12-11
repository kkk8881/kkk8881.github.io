/* ── 그림: 적 초상 · 사람 모습 ─────────────────────────── */
(function () {
  'use strict';
  /* 몬스터 그림 갈래. 없는 갈래는 가까운 갈래 그림을 쓴다. */
  var MON = {
    goblin: 'goblin', orc: 'goblin',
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
  window.monSvgFallback = window.monSvg || null;
})();
