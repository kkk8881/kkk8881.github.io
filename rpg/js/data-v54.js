/* ── v54: 일반 고장(항구·해안·설원·늪·평야·숲)의 채집물 · 호수의 눈·재의 기사 새 그림 ──
   v53이 특수 고장(지옥·저승·심연·꿈·하늘섬·다른 세계)의 채집물을 그 땅의 것으로
   바꿨다면, 이 판은 남아 있던 **일반 고장**까지 손댄다.

   ① 해안·항구에는 조개더미·해초·유목, 설원에는 설원 약초·얼음 결정,
      늪에는 독버섯·늪 이끼, 잿불 평야에는 재풀·그을린 바위, 안개 숲에는
      안개 버섯·숲 열매덤불·안개 약초가 선다. 거둘 것도 그 땅의 것
      (조개껍데기·미역·떠내려온 나무·눈뿌리·잿돌…)이다.
   ② 호수의 눈과 재의 기사는 빛깔만 바꾼 그림이 아니라 **새로 그린 붓그림**을 쓴다.
   ③ 채집물 그림은 이미 있는 붓그림의 밝기·결을 그대로 두고 빛깔만 갈아 만들었다
      (tools/gen_art54.py). 형태가 따로 필요한 조개더미·해초·유목만 새로 그렸다. */

window.V54D = {
  /* ══ 1. 새로 그린 그림 ═══════════════════════════════════════ */
  FIG: {
    'lakeeye': 'img/btl/lakeeye.png',        /* 호수의 눈 — 물에서 솟은 거대한 눈과 촉수 */
    'knight-ash': 'img/btl/knight-ash.png'   /* 재의 기사 — 붉은 관모·철퇴·잿빛 망토 */
  },
  ART: {
    ashknight: 'knight-ash',
    lakeeye: 'lakeeye'
  },

  /* ══ 2. 일반 고장의 채집물 ═══════════════════════════════════
     prop : 들판에 서는 것 [그림, 이름, 동작, 키]
     get  : 거둘 것 [첫 것, 둘째 것, 둘째가 나올 확률] */
  GATHER: {
    coast: {
      n: 9,
      props: {
        shells: { src: 'img/field/shells.png', n: '조개더미', act: '줍는다', h: .52,
          get: ['shell', 'saltrock', .2] },
        seaweed: { src: 'img/field/seaweed.png', n: '해초', act: '건진다', h: .58,
          get: ['seaweed', 'shell', .25] },
        driftwood: { src: 'img/field/driftwood.png', n: '유목', act: '줍는다', h: .62,
          get: ['driftwood', 'wood', .3] }
      },
      mix: [['shells', .42], ['seaweed', .33], ['driftwood', .25]]
    },
    port: {
      n: 8,
      props: {
        driftwood: { src: 'img/field/driftwood.png', n: '유목', act: '줍는다', h: .62,
          get: ['driftwood', 'wood', .3] },
        shells: { src: 'img/field/shells.png', n: '조개더미', act: '줍는다', h: .52,
          get: ['shell', 'saltrock', .2] },
        seaweed: { src: 'img/field/seaweed.png', n: '해초', act: '건진다', h: .58,
          get: ['seaweed', 'shell', .25] }
      },
      mix: [['driftwood', .44], ['shells', .34], ['seaweed', .22]]
    },
    peaks: {
      n: 9,
      props: {
        snowherb: { src: 'img/field/snowherb.png', n: '설원 약초', act: '캔다', h: .7,
          get: ['snowroot', 'iceflower', .3] },
        icecrystal: { src: 'img/field/icecrystal.png', n: '얼음 결정', act: '캔다', h: .95,
          get: ['crystal', 'iceflower', .35] }
      },
      mix: [['snowherb', .56], ['icecrystal', .44]]
    },
    swamp: {
      n: 9,
      props: {
        bogshroom: { src: 'img/field/bogshroom.png', n: '독버섯', act: '딴다', h: .62,
          get: ['mushroom', 'viperleaf', .35] },
        bogmoss: { src: 'img/field/bogmoss.png', n: '늪 이끼', act: '캔다', h: .6,
          get: ['shadowmoss', 'reed', .3] }
      },
      mix: [['bogshroom', .52], ['bogmoss', .48]]
    },
    plains: {
      n: 9,
      props: {
        ashgrass: { src: 'img/field/ashgrass.png', n: '재풀', act: '벤다', h: .7,
          get: ['ashweed', 'ashdust', .22] },
        ashrock: { src: 'img/field/ashrock.png', n: '그을린 바위', act: '캔다', h: .9,
          get: ['ashstone', 'obsidian', .3] }
      },
      mix: [['ashgrass', .55], ['ashrock', .45]]
    },
    forest: {
      n: 10,
      props: {
        mistshroom: { src: 'img/field/mistshroom.png', n: '안개 버섯', act: '딴다', h: .62,
          get: ['mushroom', 'silverleaf', .22] },
        woodberry: { src: 'img/field/woodberry.png', n: '숲 열매덤불', act: '딴다', h: .78,
          get: ['berry', 'acorn', .3] },
        woodherb: { src: 'img/field/woodherb.png', n: '안개 약초', act: '캔다', h: .72,
          get: ['herb', 'bitter', .3] }
      },
      mix: [['mistshroom', .34], ['woodberry', .33], ['woodherb', .33]]
    }
  },

  /* 덤불·나무가 자라지 않는 땅 — 특수 고장만 */
  BARE: ['hell', 'underworld', 'abyss', 'dream', 'skyisle', 'otherworld']
};
