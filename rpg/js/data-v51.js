/* ── v51: 이름·종류에 맞는 그림 · 특수 고장의 독·화상 적 · 한 줄 안내 · 곁지도 서명 ──
   v50이 독·화상을 남은 고장까지 세웠다면, 이 판은 그 적들이 **제 이름과 종류에
   맞는 그림으로 서게** 한다. 까닭은 하나다 — 유황 박쥐가 칼과 방패를 든 사람으로,
   연금술사도 사람 전사로 서 있었다. 그림표에 없는 이름은 모두 사람(raider)으로
   떨어졌기 때문이다.

   ① 그림표(FIG)를 전수로 채운다 — 이제 그림표에 없는 이름은 없고, 없으면
      검사가 잡는다. 짐승은 짐승 그림, 술사·연금술사·사제·암살자는 제 역할 그림.
   ② 한 갈래 이름을 여럿이 나눠 쓰던 것(오우거와 마왕, 사람 기사와 사령,
      거미와 전갈)을 하나하나 갈라 준다(ART).
   ③ 그림이 없던 종(박쥐·뱀·도마뱀·전갈·오크·오우거·마법사·연금술사·임프·
      버섯·물개·산양·게·도깨비불)은 붓그림을 새로 그려 넣었다(img/btl/*.png).
   ④ 지옥·저승·하늘섬·다른 세계 같은 특수 고장에 어울리는 독·화상 적을 세우고,
      그곳에 빌려 세웠던 낮은 단계의 짐승과 이름뿐인 괴물(monster id 가 없는
      'demon'·'bird'·'wisp')을 걷어 낸다. */

window.V51D = {
  /* ══ 1. 그림표 — 그림 이름 → 전신 붓그림 ═════════════════════════
     'img/...' 는 그 길 그대로, 'iso/...' 는 img/ 아래로 읽는다.
     이 표에 없는 이름은 이제 없다(검사 V51.unmapped()). */
  FIG: {
    /* ── 짐승·마수 ── */
    wolf: 'wolf', dog: 'wolf', fox: 'wolf', cat: 'wolf', rat: 'wolf',
    bear: 'bear', snowbear: 'bear', boar: 'boar', badger: 'boar', otter: 'boar',
    deer: 'deer', elk: 'deer', hare: 'hare', rabbit: 'hare',
    falcon: 'falcon', bird: 'falcon', owl: 'falcon', heron: 'falcon', gull: 'falcon',
    seal: 'seal', goat: 'goat', crab: 'crab51', centaur: 'centaur', horse: 'centaur',
    bat: 'bat', snake: 'snake', serpent: 'snake', lizard: 'lizard', scorpion: 'scorpion',
    spider: 'spider', bug: 'spider', treant: 'treant', shroom: 'mushroom', mushroom: 'mushroom',
    slime: 'slime', frog: 'slime', dragon: 'dragon', eye: 'ghost',
    /* ── 사람과 그 역할 ── */
    human: 'raider', bandit: 'raider', raider: 'raider', knight: 'raider',
    guard: 'img/btl/ally-guard.png', soldier: 'img/btl/ally-guard.png',
    archer: 'img/btl/ally-archer.png', smith: 'smith', blacksmith: 'smith',
    pirate: 'pirate', peddler: 'peddler',
    priest: 'img/btl/ally-priest.png', monk: 'img/btl/ally-priest.png',
    wizard: 'mage', mage: 'mage', sorcerer: 'mage', alchemist: 'alchemist',
    assassin: 'img/art/ev-shadowlord.png',
    undeadknight: 'img/art/ev-deathknight.png',
    lich: 'img/art/ev-lich.png',
    demonlord: 'img/art/ev-demon.png',
    embersage: 'img/art/ev-embersage.png',
    swordmaster: 'img/art/ev-swordmaster.png',
    /* ── 몬스터 ── */
    goblin: 'goblin', orc: 'orc', ogre: 'ogre', troll: 'ogre', imp: 'imp',
    skeleton: 'skeleton', graves: 'skeleton', undead: 'skeleton', mummy: 'skeleton',
    ghost: 'ghost', wisp: 'wisp', witch: 'ghost', queen: 'ghost', siren: 'ghost', mask: 'ghost',
    golem: 'golem', gargoyle: 'golem', ruins: 'golem', giant: 'golem',
    demon: 'dragon'
  },

  /* ══ 2. 몬스터 하나하나의 그림 ═════════════════════════════════
     같은 이름을 여럿이 나눠 쓰면 종이 뒤섞인다(오우거가 마왕 그림, 사령이
     사람 기사 그림). 갈래가 다른 것만 여기서 갈라 준다. */
  ART: {
    /* 박쥐 — 무덤 불나방도 밤에 나는 날개짐승이라 같은 그림을 쓴다 */
    bat: 'bat', cavebat: 'bat', sulfurbat: 'bat', graveflame: 'bat',
    /* 뱀 — 이무기까지 뱀 그림 */
    snake: 'snake', seabane: 'snake', bogserpent: 'snake', giantserpent: 'snake', leviathan: 'snake',
    /* 도마뱀 — 코볼트만 고블린 계열로 남긴다 */
    lizard: 'lizard', sulfurlizard: 'lizard', basilisk: 'lizard', salamander: 'lizard', lizardman: 'lizard',
    kobold2: 'goblin',
    /* 전갈 */
    ashscorpion: 'scorpion',
    /* 게·물개·산양 */
    coastcrab: 'crab', seal: 'seal', gosling: 'goat', centaur: 'centaur',
    /* 새 */
    owl2: 'falcon', heron: 'falcon', gull: 'falcon',
    /* 버섯·독초 */
    embercap: 'shroom', mushroomman: 'shroom', poisonherb: 'shroom',
    /* 임프 */
    imp2: 'imp',
    /* 오우거·트롤 — 거인은 오우거 그림 */
    ogre: 'ogre', ogre2h: 'ogre', ogrewar: 'ogre', ogrethr: 'ogre', ogrecook: 'ogre',
    ogreelder: 'ogre', ogresmith: 'ogre', swampogre: 'ogre', frostogre: 'ogre',
    troll: 'ogre', minotaur: 'ogre', hillgiant2: 'ogre',
    /* 마왕은 오우거가 아니다 */
    kargon: 'demonlord', vampire: 'mage',
    /* 사람 기사와 죽은 기사 */
    cursedknight: 'undeadknight', skelknight: 'undeadknight', bonesir: 'undeadknight',
    deathknight: 'undeadknight', dullahan: 'undeadknight',
    warlord: 'swordmaster',
    /* 사람 — 대장장이·화로지기·해적·암살자·시체 */
    blacksmith: 'smith', smokeforge: 'smith', pirate: 'pirate', arsonpirate: 'pirate',
    poisonblade: 'assassin',
    mummy: 'skeleton', zombie: 'skeleton', vampspawn: 'skeleton',
    /* 사제 — 향독 사제·불의 사제·재의 사도 */
    incensepriest: 'priest', flamepriest: 'priest', apostle: 'priest',
    /* 술사 — 연금술사·강령술사·화염 술사·리치 */
    alchemist: 'alchemist', necromancer: 'mage', flameshaman: 'embersage', lich: 'lich'
  },

  /* ══ 3. 특수 고장의 독·화상 적 ═════════════════════════════════
     다른 세계로 건너가야 닿는 땅들. 그 땅의 단계(20)에 맞춰 세운다. */
  NEWMON: [
    /* ── 지옥 ── */
    {
      id: 'hellimp', name: '지옥 불임프', lv: 18, hp: 250, atk: 33, def: 14, agi: 17, exp: 150, gold: 90,
      art: 'imp', family: '마수', habitat: ['hell', 'abyss'], time: '밤', group: '무리', weak: ['얼음'],
      moves: [{ n: '불티 할퀴기', t: 'burn', m: .9 }, { n: '할퀴기', t: 'atk', m: 1 }, { n: '불티 뿌리기', t: 'magic', m: 1.1 }],
      drops: [['emberstone', 2, 60], ['ashdust', 1, 40]],
      desc: '지옥의 낮은 곳을 떼로 떠돈다. 손톱에 불티가 묻어 있다.'
    },
    {
      id: 'hellhound', name: '지옥 사냥개', lv: 19, hp: 280, atk: 36, def: 15, agi: 15, exp: 165, gold: 100,
      art: 'wolf', family: '야수', habitat: ['hell', 'underworld'], time: '밤', group: '무리', weak: ['얼음'],
      moves: [{ n: '재 숨결', t: 'burn', m: .85 }, { n: '목덜미 물기', t: 'atk', m: 1.2 }],
      drops: [['emberstone', 2, 50], ['fur', 2, 60]],
      desc: '숨을 쉴 때마다 재가 떨어진다. 발자국이 검게 눌린다.'
    },
    {
      id: 'smokewraith', name: '연기 망령', lv: 19, hp: 240, atk: 34, def: 12, agi: 14, exp: 170, gold: 110,
      art: 'ghost', family: '언데드', habitat: ['hell', 'abyss'], time: '밤', group: '홀로', weak: ['불'],
      moves: [{ n: '검은 연기', t: 'poison', m: .85 }, { n: '젖은 손', t: 'atk', m: .9 }, { n: '재의 한숨', t: 'magic', m: 1.2 }],
      drops: [['ashdust', 2, 60], ['ghostwater', 1, 30]],
      desc: '지옥의 연기가 사람 모습을 빌렸다. 숨을 들이쉬면 목이 잠긴다.'
    },
    /* ── 저승 ── */
    {
      id: 'gravespirit', name: '저승 독령', lv: 18, hp: 230, atk: 32, def: 13, agi: 13, exp: 150, gold: 95,
      art: 'ghost', family: '언데드', habitat: ['underworld', 'tomb'], time: '밤', group: '무리', weak: ['불'],
      moves: [{ n: '독 안개', t: 'poison', m: .9 }, { n: '차가운 손', t: 'atk', m: 1 }],
      drops: [['viperleaf', 2, 50], ['boneash', 2, 50]],
      desc: '죽은 이의 마지막 숨을 거두어 산다. 그 숨에 독이 섞여 있다.'
    },
    {
      id: 'soulflame', name: '망혼불', lv: 19, hp: 210, atk: 35, def: 11, agi: 16, exp: 160, gold: 100,
      art: 'wisp', family: '정령', habitat: ['underworld', 'dream'], time: '밤', group: '홀로', weak: ['얼음'],
      moves: [{ n: '망혼불', t: 'burn', m: .9 }, { n: '푸른 불꽃', t: 'magic', m: 1.3 }],
      drops: [['ghostwater', 2, 40], ['crystal', 1, 20]],
      desc: '저승 길을 밝히는 불. 따라가면 다시 돌아오지 못한다.'
    },
    /* ── 심연 ── */
    {
      id: 'abyssmist', name: '심연 독안개', lv: 18, hp: 260, atk: 33, def: 16, agi: 11, exp: 155, gold: 98,
      art: 'ghost', family: '정령', habitat: ['abyss', 'under'], time: '밤', group: '홀로', weak: ['불'],
      moves: [{ n: '심연 안개', t: 'poison', m: .9 }, { n: '끌어당김', t: 'atk', m: 1.05 }],
      drops: [['shadowmoss', 2, 50], ['ghostwater', 1, 40]],
      desc: '빛이 닿지 않는 곳에 모여 있다. 안개를 마시면 발이 떨린다.'
    },
    {
      id: 'deepember', name: '깊은불', lv: 19, hp: 250, atk: 37, def: 13, agi: 12, exp: 165, gold: 105,
      art: 'wisp', family: '정령', habitat: ['abyss', 'under'], time: '밤', group: '홀로', weak: ['얼음'],
      moves: [{ n: '깊은불', t: 'burn', m: .9 }, { n: '불티 파도', t: 'magic', m: 1.35 }],
      drops: [['emberstone', 2, 50], ['ashstone', 1, 30]],
      desc: '땅 밑에서 타는 불. 물을 부어도 더 세게 탄다.'
    },
    /* ── 꿈의 나라 ── */
    {
      id: 'nightmare', name: '악몽', lv: 18, hp: 220, atk: 34, def: 12, agi: 15, exp: 150, gold: 92,
      art: 'ghost', family: '정령', habitat: ['dream'], time: '밤', group: '홀로', weak: ['불'],
      moves: [{ n: '독몽', t: 'poison', m: .85 }, { n: '깨물기', t: 'atk', m: 1.1 }, { n: '비명', t: 'fear', m: 1 }],
      drops: [['ghostwater', 1, 40], ['moonflower', 2, 50]],
      desc: '자는 이를 눌러 앉힌다. 깨어나도 한동안 손이 저리다.'
    },
    {
      id: 'dreamblaze', name: '꿈불', lv: 19, hp: 215, atk: 35, def: 11, agi: 14, exp: 160, gold: 96,
      art: 'wisp', family: '정령', habitat: ['dream'], time: '밤', group: '홀로', weak: ['얼음'],
      moves: [{ n: '꿈불', t: 'burn', m: .9 }, { n: '잠깨우기', t: 'magic', m: 1.25 }],
      drops: [['moonflower', 2, 50], ['crystal', 1, 20]],
      desc: '꿈속에서만 타는 불. 깨어나면 손등에 화상이 남아 있다.'
    },
    /* ── 하늘섬 ── */
    {
      id: 'skyviper', name: '하늘 독사', lv: 18, hp: 240, atk: 33, def: 13, agi: 17, exp: 155, gold: 95,
      art: 'snake', family: '야수', habitat: ['skyisle', 'peaks'], time: '낮', group: '홀로', weak: ['얼음'],
      moves: [{ n: '독 이빨', t: 'poison', m: .9 }, { n: '감아 조이기', t: 'heavy', m: 1.3 }],
      drops: [['snakeskin', 2, 50], ['viperleaf', 1, 40]],
      desc: '구름 사이를 미끄러진다. 물린 자국이 하늘색으로 번진다.'
    },
    {
      id: 'sunwisp', name: '햇불 정령', lv: 19, hp: 235, atk: 36, def: 12, agi: 15, exp: 165, gold: 100,
      art: 'wisp', family: '정령', habitat: ['skyisle', 'coast'], time: '낮', group: '홀로', weak: ['얼음'],
      moves: [{ n: '햇불', t: 'burn', m: .9 }, { n: '빛줄기', t: 'magic', m: 1.3 }],
      drops: [['amber', 2, 50], ['iceflower', 1, 30]],
      desc: '해를 등지고 떠다니는 불. 눈을 마주치면 눈이 아프다.'
    },
    /* ── 다른 세계 ── */
    {
      id: 'riftslime', name: '틈새 점액', lv: 18, hp: 300, atk: 30, def: 18, agi: 8, exp: 150, gold: 94,
      art: 'slime', family: '마수', habitat: ['otherworld', 'under'], time: '밤', group: '무리', weak: ['불'],
      moves: [{ n: '독 녹이기', t: 'poison', m: .9 }, { n: '몸통 박치기', t: 'atk', m: 1.05 }],
      drops: [['shadowmoss', 2, 50], ['ghostwater', 1, 30]],
      desc: '세계와 세계 사이 틈에서 새어 나온 것. 닿은 것을 천천히 녹인다.'
    },
    {
      id: 'warpflame', name: '문틈불', lv: 19, hp: 245, atk: 36, def: 12, agi: 13, exp: 165, gold: 102,
      art: 'wisp', family: '정령', habitat: ['otherworld', 'ruins'], time: '밤', group: '홀로', weak: ['얼음'],
      moves: [{ n: '문틈불', t: 'burn', m: .9 }, { n: '비틀린 불꽃', t: 'magic', m: 1.35 }],
      drops: [['crystal', 2, 40], ['emberstone', 1, 40]],
      desc: '문이 열릴 때마다 새어 나오는 불. 모양이 자꾸 비틀린다.'
    }
  ],

  /* ══ 4. 특수 고장의 짐승 목록 ══════════════════════════════════
     빌려 세웠던 6단계 짐승과, 몬스터 자료가 없어 이름만 남아 있던
     'demon'·'bird'·'wisp' 를 걷어 내고 그 땅에 어울리는 것만 남긴다. */
  WORLD: {
    hell: ['hellimp', 'hellhound', 'smokewraith'],
    abyss: ['abyssmist', 'deepember', 'wraith'],
    dream: ['nightmare', 'dreamblaze', 'lakewisp'],
    skyisle: ['skyviper', 'sunwisp', 'griffin', 'roc'],
    underworld: ['gravespirit', 'soulflame', 'wraith2'],
    otherworld: ['riftslime', 'warpflame', 'golem']
  },

  /* ══ 7. 떠돌이 짐승 자리 ══════════════════════════════════════
     v42가 고장마다 떠돌이 자리를 여섯~열 칸 더 깐다. 다른 세계는 갈래가 없어
     기본값(들판)을 써서 **지옥에 큰사슴·대머리수리**가 떠다녔다. */
  MORE: {
    hell: [['hellimp', '지옥 불임프', 'mob'], ['hellhound', '지옥 사냥개', 'mob'], ['smokewraith', '연기 망령', 'mob']],
    abyss: [['abyssmist', '심연 독안개', 'mob'], ['deepember', '깊은불', 'mob']],
    dream: [['nightmare', '악몽', 'mob'], ['dreamblaze', '꿈불', 'mob']],
    skyisle: [['skyviper', '하늘 독사', 'mob'], ['sunwisp', '햇불 정령', 'mob'], ['griffin', '그리핀', 'mob']],
    underworld: [['gravespirit', '저승 독령', 'mob'], ['soulflame', '망혼불', 'mob']],
    otherworld: [['riftslime', '틈새 점액', 'mob'], ['warpflame', '문틈불', 'mob'], ['golem', '광석 골렘', 'mob']]
  },

  /* ══ 6. 길들일 짐승의 그림 ══════════════════════════════════════
     'dog'·'cat'·'hawk'·'goat'·'hare'·'spider2' 는 몬스터 자료가 아니라
     길들일 야생 동물이라, 들판에서 이름도 그림도 없이 사람(raider)으로 서 있었다. */
  WILD: {
    dog: { n: '들개', art: 'wolf' },
    cat: { n: '들고양이', art: 'wolf' },
    hawk: { n: '매', art: 'falcon' },
    goat: { n: '산양', art: 'goat' },
    hare: { n: '산토끼', art: 'hare' },
    rabbit: { n: '산토끼', art: 'hare' },
    spider2: { n: '거미', art: 'spider' }
  },

  /* ══ 5. 자료 없는 이름만 남아 있던 고장 ══════════════════════
     'frostwolf'·'icewisp'·'bear'·'orc' 처럼 몬스터 자료가 없어 「모험」에서
     '몬스터를 찾지 못했다'로 끝나던 자리를 제 이름으로 바꾼다. */
  MOBFIX: {
    peaks: { frostwolf: 'icewolf', icewisp: 'frostflame' },
    lake: { icewisp: 'frostflame' },
    /* 오크 야영지의 곰은 자료도 없고 그 자리에 어울리지도 않아 걷어 낸다 */
    orccamp: { bear: null },
    monstertown: { orc: 'orc_boy' }
  },

  /* 몸 높이(들판·곁지도 그림) — 새 그림의 키 */
  H: {
    bat: 1.0, snake: 1.1, lizard: 0.9, scorpion: 0.8, crab: 0.6, crab51: 0.6,
    orc: 1.85, ogre: 2.6, mage: 1.75, alchemist: 1.75, imp: 0.95, mushroom: 1.35,
    seal: 0.8, goat: 1.1, wisp: 1.8, smith: 1.75, pirate: 1.75, centaur: 2.1,
    'ev-lich': 1.95, 'ev-demon': 2.6, 'ev-deathknight': 1.95, 'ev-embersage': 1.85,
    'ev-shadowlord': 1.8, 'ev-swordmaster': 1.8
  },

  /* 울음소리 갈래 — 새 그림의 소리 */
  CRY: {
    bat: 'chirp', snake: 'growl', lizard: 'snort', scorpion: 'rattle', crab: 'rattle',
    crab51: 'rattle', orc: 'goblin', ogre: 'roar', mage: 'wail', alchemist: 'goblin',
    imp: 'goblin', mushroom: 'rumble', seal: 'chirp', goat: 'chirp', wisp: 'wail', centaur: 'snort',
    smith: 'goblin', pirate: 'goblin', priest: 'wail', undeadknight: 'rattle'
  },

  /* 한 줄 안내 — 병력 상한과 훈련(100)이 함께 찼을 때 무장 강화 줄은 걷는다
     (같은 말을 두 줄로 세우지 않는다) */
  ARM_OFF: 1
};
