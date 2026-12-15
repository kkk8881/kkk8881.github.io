/* ── v49: 군량의 하루 · 무장 강화의 상한 · 독과 화상의 빈도 ──────────
   v48이 성능(바닥 판)과 세 결의 균형을 잡았다면, 이 판은 그 위에
   「영지가 하루하루 돌아가는 결」을 얹는다.
   ① 쌓아 둔 군량이 모병 때만 쓰이지 않고, 병사가 있으면 하루가 지나며
      조금씩 줄어든다. 떨어지면 사기와 전력이 조금 내려간다.
   ② 무장 강화로 훈련도가 상한(100)에 닿으면 더 넣지 않는다 —
      재료를 버리지 않게 그 사실을 먼저 알린다.
   ③ 버티는 결의 독·화상 경감이 실제로 값을 하도록, 독과 화상을 쓰는
      적(독거미·독초 짐승·화염 술사)을 들판에 세우고 그 기술을 더 자주
      쓰게 한다. */

window.V49D = {
  /* ══ 1. 군량의 하루 ════════════════════════════════════════
     병사 하나가 하루에 먹는 군량. 소량이되 쌓아 둔 보람이 있게. */
  UPKEEP: {
    per: 0.2,        /* 병사 한 명당 하루 군량 (20명이면 4) */
    min: 1,          /* 병사가 있으면 적어도 이만큼은 든다 */
    moodDrop: 1,     /* 군량이 떨어져 굶은 날 민심이 내리는 폭 */
    powerK: 0.93     /* 굶는 동안 전력이 이만큼으로 줄어든다 (7% 저하) */
  },

  /* ══ 2. 무장 강화의 상한 ═══════════════════════════════════ */
  TRAIN_CAP: 100,

  /* ══ 3. 독·화상의 빈도 ════════════════════════════════════
     독이나 화상을 거는 기술은 그 적이 가진 기술 중에서도 무게를 더 준다.
     (보통 기술 1 대비 이 배수) */
  DOT_W: 2.4,

  /* 새로 세우는 적 — 독거미 · 독초 짐승 · 화염 술사 */
  NEWMON: [
    {
      id: 'poisonspider', name: '독거미', lv: 2, hp: 34, atk: 7, def: 2, agi: 12, exp: 12, gold: 6,
      art: 'bug', family: '야수', habitat: ['village', 'forest', 'canyon', 'ruins'], time: '밤', group: '무리', weak: ['불'],
      moves: [{ n: '독니', t: 'poison', m: .7 }, { n: '거미줄 묶기', t: 'atk', m: .8 }],
      drops: [['silk', 1, 60], ['viperleaf', 1, 30]],
      desc: '나무 그늘과 바위 틈에 산다. 한 번 물리면 독이 오래 간다.'
    },
    {
      id: 'poisonherb', name: '독초 짐승', lv: 5, hp: 66, atk: 11, def: 5, agi: 4, exp: 28, gold: 13,
      art: 'shroom', family: '마수', habitat: ['forest', 'swamp'], time: '낮', group: '홀로', weak: ['불'],
      moves: [{ n: '독 포자', t: 'poison', m: .7 }, { n: '덩치로 밀기', t: 'heavy', m: 1.4 }],
      drops: [['viperleaf', 2, 60], ['herb', 1, 50]],
      desc: '독초를 잔뜩 삼킨 짐승. 숨결에 독이 섞여 있다.'
    },
    {
      id: 'flameshaman', name: '화염 술사', lv: 8, hp: 74, atk: 15, def: 5, agi: 8, exp: 40, gold: 26,
      art: 'wizard', family: '인간', habitat: ['ruins', 'tower'], time: '밤', group: '무리', weak: ['얼음'],
      moves: [{ n: '불화살', t: 'burn', m: .9 }, { n: '불기둥', t: 'magic', m: 1.3 }, { n: '재의 막', t: 'def', m: 0 }],
      drops: [['ashdust', 1, 50], ['emberstone', 1, 20]],
      desc: '재를 모아 불을 부른다. 옷자락이 그을려 있다.'
    }
  ],

  /* 이 적들이 서는 땅 (기존 몬스터 목록 뒤에 덧붙인다) */
  PUTMON: {
    village: ['poisonspider'],
    forest: ['poisonherb'],
    canyon: ['poisonspider'],
    tower: ['flameshaman'],
    ruins: ['flameshaman']
  }
};
