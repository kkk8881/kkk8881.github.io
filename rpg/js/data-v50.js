/* ── v50: 군량 유지비의 완만한 곡선 · 군량 비축의 값 · 독과 화상의 전 지역 ·
        병력 상한과 훈련(100)이 함께 찼을 때의 한 줄 안내 ─────────────
   v49가 영지에 「하루」를 얹고 독·화상을 드물게 세웠다면, 이 판은 그 셈을
   끝까지 맞춘다.
   ① 병사 한 명당 0.2로 곧게 늘던 유지비를 완만한 곡선으로 바꾼다 —
      열다섯 명까지는 하루 1~3, 예순 명대에도 하루 5~6.
   ② 군량을 한 번 쌓을 때 얻는 양도 보유 병력과 농업 단계에 따라 조금씩 커진다.
   ③ 독·화상을 쓰는 적을 남은 고장(봉우리·항구·왕도·성채·평야·신전…)까지
      고르게 세워, 어느 땅에서도 버티는 결의 저항이 값을 하게 한다.
   ④ 병력 상한과 훈련도(100)가 함께 차면 안내가 둘로 갈라서지 않고 한 줄이 된다. */

window.V50D = {
  /* ══ 1. 군량 유지비 — 완만한 곡선 ═════════════════════════════
     v49: 병사 × 0.2 (열두 명에 2, 예순 명에 12) — 큰 병력이면 비축(20)이
          이틀도 못 갔다.
     v50: √병력 × 0.65 (적어도 1).
          다섯 명 1 · 열 명 2 · 열다섯 명 3 · 스무 명 3 · 서른 명 4 ·
          마흔 명 4 · 쉰 명 5 · 예순 명 5 · 여든 명 6 · 백 명 7.
     작은 병력은 v49와 거의 같고, 큰 병력만 눅는다 — 병력이 두 배가 되어도
     유지비는 √2배(약 1.4배)만 는다. */
  UPKEEP: {
    k: 0.65,          /* 하루 군량 = √병력 × k (반올림) */
    min: 1,           /* 병사가 있으면 적어도 이만큼은 든다 */
    /* 곡선의 기준점 — 검사와 화면 문구가 함께 읽는다 */
    table: [
      [5, 1], [10, 2], [15, 3], [20, 3], [30, 4], [40, 4], [50, 5], [60, 5], [80, 6], [100, 7]
    ]
  },

  /* ══ 2. 군량 비축 — 병력과 농업이 클수록 곳간도 크게 찬다 ══════
     v49·v48: 한 번에 늘 20. 병력 60명이면 하루 5~6이라 사흘치였다.
     v50: 20 + 병력 × 0.25 + 농업(0~100) × 0.15.
          병력 12·농업 40 → 29, 병력 60·농업 50 → 42. */
  FOOD: {
    base: 20,
    perMen: 0.25,     /* 병사 한 명이 더할 몫 */
    perFarm: 0.15     /* 농업 단계 1이 더할 몫 (농업 0~100) */
  },

  /* ══ 3. 병력 상한 + 훈련(100)이 함께 찼을 때의 한 줄 ═══════════
     v47의 「상한이 찼다 · 성벽이나 병영을 먼저 올린다」와 v49의
     「훈련 상한(100)에 닿았다 · 더 넣지 않는다」가 나란히 서지 않게,
     병력 줄은 한 줄로 둘을 함께 적는다. */
  MERGE: {
    line: '병력 상한과 훈련(100)이 모두 찼다 · 성벽이나 병영을 올린다',
    next: '병력 상한과 훈련(100)이 모두 찼다 · 남는 곡식으로 군량을 쌓는다',
    dlg: '병력 상한과 훈련(100)이 모두 찼다 · 남는 곡식은 군량으로 쌓는다'
  },

  /* ══ 4. 독·화상을 쓰는 적 — 남은 고장까지 고르게 ══════════════
     고장의 단계와 그 고장에 이미 서 있는 가장 센 짐승의 단계를 넘지 않게
     잡았다(「여기 짐승은 몇 단계」 위험도가 달라지지 않는다). */
  NEWMON: [
    /* 마을(1단계) — 독은 v49의 독거미가 맡고, 화상을 더한다 */
    {
      id: 'emberwolf', name: '재불 들개', lv: 2, hp: 30, atk: 7, def: 2, agi: 12, exp: 12, gold: 6,
      art: 'wolf', family: '야수', habitat: ['village', 'plains'], time: '밤', group: '무리', weak: ['얼음'],
      moves: [{ n: '불티 물기', t: 'burn', m: .8 }, { n: '물기', t: 'atk', m: 1 }],
      drops: [['fur', 1, 60], ['emberstone', 1, 15]],
      desc: '잿불을 굴러 다녀 털끝이 따뜻하다. 물리면 옷자락에 불이 붙는다.'
    },
    /* 숲(3단계) */
    {
      id: 'embercap', name: '불씨 버섯', lv: 4, hp: 44, atk: 9, def: 4, agi: 4, exp: 20, gold: 10,
      art: 'shroom', family: '마수', habitat: ['forest', 'swamp'], time: '낮', group: '홀로', weak: ['얼음'],
      moves: [{ n: '불씨 포자', t: 'burn', m: .8 }, { n: '머리 흔들기', t: 'atk', m: .9 }],
      drops: [['mushroom', 2, 60], ['emberstone', 1, 12]],
      desc: '갓 아래에 불씨를 품은 버섯. 건드리면 포자가 타들어 간다.'
    },
    /* 무덤(6단계) — 독은 무덤 지네·무덤 고양이가 맡는다 */
    {
      id: 'graveflame', name: '무덤 불나방', lv: 6, hp: 50, atk: 10, def: 3, agi: 13, exp: 26, gold: 12,
      art: 'bat', family: '곤충', habitat: ['tomb', 'ruins'], time: '밤', group: '무리', weak: ['얼음'],
      moves: [{ n: '불가루', t: 'burn', m: .8 }, { n: '날갯짓', t: 'atk', m: .8 }],
      drops: [['boneash', 1, 50], ['silk', 1, 40]],
      desc: '촛농 냄새를 따라 모여든다. 날개에서 재가 떨어진다.'
    },
    /* 성탑 터(8단계) — 화상은 v49의 화염 술사가 맡는다 */
    {
      id: 'ashspider', name: '재독 거미', lv: 6, hp: 56, atk: 12, def: 4, agi: 12, exp: 28, gold: 16,
      art: 'bug', family: '곤충', habitat: ['tower', 'ruins'], time: '밤', group: '무리', weak: ['불'],
      moves: [{ n: '재독니', t: 'poison', m: .7 }, { n: '거미줄', t: 'atk', m: .8 }],
      drops: [['silk', 2, 60], ['ashdust', 1, 30]],
      desc: '탑의 재를 먹고 자랐다. 물린 자리가 검게 번진다.'
    },
    /* 소금 항구(9단계) — 해독뱀·불화살 해적 */
    {
      id: 'seabane', name: '해독뱀', lv: 9, hp: 68, atk: 13, def: 5, agi: 10, exp: 32, gold: 18,
      art: 'snake', family: '야수', habitat: ['port', 'coast'], time: '밤', group: '홀로', weak: ['얼음'],
      moves: [{ n: '독 안개', t: 'poison', m: .7 }, { n: '물기', t: 'atk', m: 1.1 }],
      drops: [['snakeskin', 1, 50], ['viperleaf', 1, 40]],
      desc: '부둣가 짐 틈에 숨어 있다. 숨결에 독이 섞여 있다.'
    },
    {
      id: 'arsonpirate', name: '불화살 해적', lv: 11, hp: 88, atk: 16, def: 7, agi: 9, exp: 44, gold: 38,
      art: 'pirate', family: '인간', habitat: ['port', 'coast'], time: '낮', group: '무리', weak: ['얼음'],
      moves: [{ n: '불화살', t: 'burn', m: .9 }, { n: '곡도', t: 'atk', m: 1.1 }],
      drops: [['potion2', 1, 30], ['salt', 2, 60]],
      desc: '화살촉에 기름을 묻혀 쏜다. 배 위가 잘 탄다.'
    },
    /* 바위 협곡(12단계) — 독은 v49의 독거미가 맡는다 */
    {
      id: 'sulfurlizard', name: '유황 도마뱀', lv: 12, hp: 104, atk: 17, def: 10, agi: 7, exp: 50, gold: 28,
      art: 'lizard', family: '야수', habitat: ['canyon', 'plains'], time: '낮', group: '홀로', weak: ['얼음'],
      moves: [{ n: '유황 숨결', t: 'burn', m: .9 }, { n: '꼬리 휘두르기', t: 'heavy', m: 1.4 }],
      drops: [['coal', 2, 60], ['emberstone', 1, 20]],
      desc: '바위 틈에서 유황을 핥는다. 숨을 내쉬면 돌이 눋는다.'
    },
    /* 달빛 해안(13단계) — 독은 바다 뱀이 맡는다 */
    {
      id: 'sandflame', name: '모래불 정령', lv: 13, hp: 92, atk: 17, def: 6, agi: 11, exp: 50, gold: 26,
      art: 'wisp', family: '정령', habitat: ['coast', 'plains'], time: '밤', group: '홀로', weak: ['얼음'],
      moves: [{ n: '모래불', t: 'burn', m: .9 }, { n: '불티 바람', t: 'magic', m: 1.2 }],
      drops: [['amber', 1, 40], ['shell', 1, 40]],
      desc: '달빛을 받은 모래가 불처럼 일렁인다. 밟으면 발이 뜨겁다.'
    },
    /* 얼음 봉우리(16단계) — 유황 박쥐·서리불 정령 */
    {
      id: 'sulfurbat', name: '유황 박쥐', lv: 16, hp: 96, atk: 19, def: 6, agi: 15, exp: 62, gold: 34,
      art: 'bat', family: '곤충', habitat: ['peaks', 'canyon'], time: '밤', group: '무리', weak: ['불'],
      moves: [{ n: '유황 가루', t: 'poison', m: .7 }, { n: '물기', t: 'atk', m: .9 }],
      drops: [['saltrock', 1, 50], ['viperleaf', 1, 30]],
      desc: '고갯길 굴에 붙어 산다. 날개에 노란 가루가 묻어 있다.'
    },
    {
      id: 'frostflame', name: '서리불 정령', lv: 17, hp: 130, atk: 21, def: 9, agi: 12, exp: 68, gold: 40,
      art: 'wisp', family: '정령', habitat: ['peaks', 'lake'], time: '밤', group: '홀로', weak: ['얼음'],
      moves: [{ n: '서리불', t: 'burn', m: .9 }, { n: '푸른 불꽃', t: 'magic', m: 1.3 }],
      drops: [['iceflower', 1, 50], ['emberstone', 1, 20]],
      desc: '얼어붙은 불. 타는데도 주위가 하얗게 언다.'
    },
    /* 옛 유적(17단계) — 화상은 v49의 화염 술사가 맡는다 */
    {
      id: 'runeblight', name: '독룬 파수병', lv: 17, hp: 150, atk: 22, def: 14, agi: 8, exp: 74, gold: 44,
      art: 'gargoyle', family: '골렘', habitat: ['ruins', 'tower'], time: '밤', group: '홀로', weak: ['불'],
      moves: [{ n: '독룬의 손', t: 'poison', m: .8 }, { n: '돌주먹', t: 'heavy', m: 1.6 }],
      drops: [['rune', 1, 40], ['stone', 2, 60]],
      desc: '새겨진 글자가 초록으로 빛난다. 닿으면 글자가 옮아붙는다.'
    },
    /* 검은 호수(19단계) — 독은 물에 빠진 자가 맡는다 */
    {
      id: 'lakewisp', name: '호수 도깨비불', lv: 14, hp: 110, atk: 18, def: 7, agi: 13, exp: 56, gold: 30,
      art: 'wisp', family: '정령', habitat: ['lake', 'swamp'], time: '밤', group: '홀로', weak: ['얼음'],
      moves: [{ n: '물불', t: 'burn', m: .9 }, { n: '검은 불꽃', t: 'magic', m: 1.3 }],
      drops: [['lotus', 1, 40], ['ghostwater', 1, 30]],
      desc: '수면 위에 뜬 불. 따라가면 물밑으로 끌어내린다.'
    },
    /* 수렁 늪(10단계) — 독은 수렁 뱀·늪 마녀가 맡는다 */
    {
      id: 'bogflame', name: '늪불 도깨비', lv: 10, hp: 84, atk: 14, def: 6, agi: 9, exp: 40, gold: 22,
      art: 'ghost', family: '정령', habitat: ['swamp', 'lake'], time: '밤', group: '홀로', weak: ['얼음'],
      moves: [{ n: '늪불', t: 'burn', m: .9 }, { n: '젖은 손', t: 'atk', m: 1 }],
      drops: [['reed', 2, 50], ['shadowmoss', 1, 40]],
      desc: '썩은 수풀에서 피어오르는 불. 물을 끼얹어도 꺼지지 않는다.'
    },
    /* 검은 성채(23단계) — 화상은 불의 사제·잿불 사냥개가 맡는다 */
    {
      id: 'smokeforge', name: '검은 연기 화로지기', lv: 23, hp: 200, atk: 27, def: 15, agi: 8, exp: 120, gold: 70,
      art: 'human', family: '인간', habitat: ['fortress', 'capital'], time: '낮', group: '홀로', weak: ['얼음'],
      moves: [{ n: '검은 연기', t: 'poison', m: .8 }, { n: '쇠망치', t: 'heavy', m: 1.6 }],
      drops: [['ironflake', 2, 50], ['ashstone', 1, 40]],
      desc: '성채의 화로를 지킨다. 연기에 오래 서 있으면 숨이 가빠진다.'
    },
    /* 왕도 아르덴(21단계) — 연금술사·독암살자 */
    {
      id: 'alchemist', name: '연금술사', lv: 21, hp: 150, atk: 23, def: 11, agi: 10, exp: 90, gold: 60,
      art: 'wizard', family: '인간', habitat: ['capital', 'fortress'], time: '낮', group: '홀로', weak: ['얼음'],
      moves: [{ n: '독 약병', t: 'poison', m: .9 }, { n: '불 약병', t: 'burn', m: .9 }, { n: '재의 연기', t: 'magic', m: 1.2 }],
      drops: [['mana2', 1, 20], ['ashdust', 1, 50]],
      desc: '골목의 약방에서 약병을 던진다. 무엇이 들었는지는 열어 봐야 안다.'
    },
    {
      id: 'poisonblade', name: '독암살자', lv: 22, hp: 140, atk: 26, def: 10, agi: 15, exp: 96, gold: 66,
      art: 'human', family: '인간', habitat: ['capital', 'fortress'], time: '밤', group: '홀로', weak: ['불'],
      moves: [{ n: '독 묻은 단검', t: 'poison', m: .9 }, { n: '급소 찌르기', t: 'atk', m: 1.3 }],
      drops: [['potion2', 1, 30], ['viperleaf', 2, 40]],
      desc: '그림자에서 나온다. 스친 자리가 오래 저리다.'
    },
    /* 잿불 평야(24단계) — 화상은 재의 기사·잿불 사냥개가 맡는다 */
    {
      id: 'ashscorpion', name: '재독 전갈', lv: 24, hp: 190, atk: 28, def: 16, agi: 11, exp: 130, gold: 74,
      art: 'bug', family: '곤충', habitat: ['plains', 'temple'], time: '밤', group: '홀로', weak: ['얼음'],
      moves: [{ n: '재독침', t: 'poison', m: .8 }, { n: '집게', t: 'heavy', m: 1.5 }],
      drops: [['ashdust', 2, 60], ['silk', 1, 40]],
      desc: '검게 탄 모래에 몸을 묻고 있다. 꼬리 끝에 재가 묻어 있다.'
    },
    /* 잿불 신전(27단계) — 화상은 재의 사도·불의 사제가 맡는다 */
    {
      id: 'incensepriest', name: '향독 사제', lv: 26, hp: 230, atk: 31, def: 17, agi: 10, exp: 160, gold: 105,
      art: 'mask', family: '인간', habitat: ['temple', 'fortress'], time: '낮', group: '무리', weak: ['얼음'],
      moves: [{ n: '향독 연기', t: 'poison', m: .9 }, { n: '재의 기도', t: 'magic', m: 1.4 }],
      drops: [['ashdust', 2, 60], ['firebloom', 1, 40]],
      desc: '제단에 향을 피워 연기를 두른다. 그 연기는 사람을 재운다.'
    }
  ],

  /* 이 적들이 서는 고장 — 고장마다 독과 화상이 함께 선다 */
  PUTMON: {
    village: ['emberwolf'],
    forest: ['embercap'],
    tomb: ['graveflame'],
    tower: ['ashspider'],
    port: ['seabane', 'arsonpirate'],
    canyon: ['sulfurlizard'],
    coast: ['sandflame'],
    peaks: ['sulfurbat', 'frostflame'],
    ruins: ['runeblight'],
    lake: ['lakewisp'],
    swamp: ['bogflame'],
    fortress: ['smokeforge'],
    capital: ['alchemist', 'poisonblade'],
    plains: ['ashscorpion'],
    temple: ['incensepriest']
  },

  /* ══ 5. 그 밖에 다니는 곳 — 어울리는 것을 골라 세운다 ═════════
     종족 마을·숲·굴에도 독과 화상이 서야 그 땅에서도 버티는 결이 산다.
     이미 그 고장에 있는 가장 센 짐승의 단계를 넘지 않게 골랐다. */
  PUTMON2: {
    elfhame: ['poisonherb', 'embercap'],
    dwarfhome: ['ashspider', 'sulfurlizard'],
    orccamp: ['poisonspider', 'emberwolf'],
    monstertown: ['ashspider', 'graveflame'],
    freecity: ['ashspider', 'graveflame'],
    piratecove: ['arsonpirate']
  },

  /* ══ 6. 남은 고장(길에서 만나는 마을·폐허, 다른 세계…) ═════════
     손수 고르지 않은 곳은 그 고장의 단계에 가장 가까운 독·화상 짐승을
     빌려 세운다 — 고장마다 짐승을 새로 그리는 대신, 이미 있는 결을
     단계에 맞춰 돌려 쓰는 셈이다. */
  POOL: {
    poison: ['poisonspider', 'poisonherb', 'ashspider', 'seabane', 'bogserpent', 'sulfurbat', 'runeblight', 'ashscorpion', 'incensepriest'],
    burn: ['emberwolf', 'embercap', 'graveflame', 'arsonpirate', 'sulfurlizard', 'sandflame', 'lakewisp', 'frostflame', 'bogflame']
  }
};
