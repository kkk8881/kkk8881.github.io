/* ── v53: 재의 기사·남은 영혼 다섯의 그림 · 특수 고장의 채집물 · 지옥의 입체 소품 ──
   v52가 한 그림을 여럿이 나눠 쓰던 영혼·사람을 빛깔로 갈랐다면, 이 판은 그 위에
   남은 다섯(재의 기사·늪 마녀·서리 여왕·바다 노래·호수의 눈)을 마저 갈라 세우고,
   **그 땅에 어울리는 채집물**과 **지옥 들판의 입체 소품**을 세운다.

   ① 재의 기사는 잿빛 갑옷의 기사로, 늪 마녀·서리 여왕·바다 노래는 제 빛깔로,
      호수의 눈은 그림이 없어 새로 그렸다(img/btl/lakeeye.png).
   ② 지옥·저승·심연·꿈·하늘섬·다른 세계의 채집물을 그 땅의 것으로 바꾼다 —
      초록 약초밭이 재밭에 돋던 것을 잿불 광석·유황 결정·망혼 버섯…으로.
   ③ 지옥 들판에 화산 바위·뾰족바위·불타는 균열을 입체 소품으로 세운다.
      소품은 화면에 걸칠 때만 그려지고, 불티는 그 자리에서만 튄다. */

window.V53D = {
  /* ══ 1. 새 그림 → 파일 ═══════════════════════════════════════ */
  FIG: {
    'knight-ash': 'img/btl/knight-ash.png',
    'witch-bog': 'img/btl/witch-bog.png',
    'queen-frost': 'img/btl/queen-frost.png',
    'siren-song': 'img/btl/siren-song.png',
    'lakeeye': 'img/btl/lakeeye.png'
  },

  /* ══ 2. 남은 다섯의 제 그림 ══════════════════════════════════
     재의 기사는 가죽 사내(raider)였고, 나머지 넷은 모두 ghost 한 장이었다. */
  ART: {
    ashknight: 'knight-ash',      /* 재의 기사 — 잿빛 판금에 잿불빛 */
    bogwitch: 'witch-bog',        /* 늪 마녀 — 늪 이끼·독의 초록 */
    snowqueen: 'queen-frost',     /* 서리 여왕 — 얼음빛 옷자락 */
    siren: 'siren-song',          /* 바다 노래 — 물빛 비늘 */
    lakeeye: 'lakeeye'            /* 호수의 눈 — 물밑의 눈 (새로 그림) */
  },

  /* ══ 3. 그 땅의 채집물 ═══════════════════════════════════════
     prop  : 들판에 서는 것 [그림, 이름, 동작]
     n     : 몇 자리
     h     : 키(미터)
     get   : 거둘 것 [첫 것, 둘째 것, 둘째가 나올 확률, 기력] */
  GATHER: {
    hell: {
      n: 9,
      props: {
        ashore: { src: 'img/field/ash-ore.png', n: '잿불 광석', act: '캔다', h: .85,
          get: ['emberstone', 'ashdust', .45] },
        sulfur: { src: 'img/field/sulfur.png', n: '유황 결정', act: '캔다', h: .8,
          get: ['ashstone', 'crystal', .3] }
      },
      mix: [['ashore', .58], ['sulfur', .42]]
    },
    underworld: {
      n: 9,
      props: {
        soulshroom: { src: 'img/field/soulshroom.png', n: '망혼 버섯', act: '딴다', h: .62,
          get: ['mushroom', 'boneash', .4] },
        gravmoss: { src: 'img/field/gravmoss.png', n: '묘지 이끼', act: '캔다', h: .55,
          get: ['shadowmoss', 'boneash', .35] }
      },
      mix: [['soulshroom', .5], ['gravmoss', .5]]
    },
    abyss: {
      n: 8,
      props: {
        abysssh: { src: 'img/field/abysssh.png', n: '심연 조각', act: '캔다', h: .85,
          get: ['crystal', 'shadowmoss', .4] },
        abyssmoss: { src: 'img/field/abyssmoss.png', n: '심연 이끼', act: '캔다', h: .5,
          get: ['shadowmoss', 'crystal', .3] }
      },
      mix: [['abysssh', .55], ['abyssmoss', .45]]
    },
    dream: {
      n: 9,
      props: {
        dreambloom: { src: 'img/field/dreambloom.png', n: '꿈꽃', act: '딴다', h: .7,
          get: ['moonflower', 'crystal', .3] },
        dreammoss: { src: 'img/field/dreammoss.png', n: '꿈결 풀', act: '캔다', h: .5,
          get: ['herb', 'moonflower', .45] }
      },
      mix: [['dreambloom', .55], ['dreammoss', .45]]
    },
    skyisle: {
      n: 8,
      props: {
        skycrystal: { src: 'img/field/skycrystal.png', n: '하늘 결정', act: '캔다', h: .85,
          get: ['crystal', 'iceflower', .4] },
        cloudgrass: { src: 'img/field/cloudgrass.png', n: '구름풀', act: '벤다', h: .55,
          get: ['herb', 'iceflower', .25] }
      },
      mix: [['skycrystal', .55], ['cloudgrass', .45]]
    },
    otherworld: {
      n: 9,
      props: {
        riftshard: { src: 'img/field/riftshard.png', n: '틈새 조각', act: '캔다', h: .85,
          get: ['crystal', 'shadowmoss', .4] },
        riftgrass: { src: 'img/field/riftgrass.png', n: '틈새풀', act: '벤다', h: .5,
          get: ['shadowmoss', 'herb', .4] }
      },
      mix: [['riftshard', .55], ['riftgrass', .45]]
    }
  },

  /* ══ 4. 지옥 들판의 입체 소품 ═════════════════════════════════
     바닥에 그린 결(납작한 것)이 아니라 땅에 세우는 그림이다.
     vent 는 불티가 오르는 자리(들판이 그 자리에서만 불티를 튀긴다). */
  HELLPROP: {
    rock: { src: 'img/iso/hell-rock.png', h: [1.1, 2.0], n: 14, solid: 1, solidR: .7, mini: 'rgba(96,74,62,.9)' },
    spire: { src: 'img/iso/hell-spire.png', h: [2.6, 4.0], n: 6, solid: 1, solidR: .8, mini: 'rgba(120,70,52,.95)' },
    vent: { src: 'img/iso/hell-vent.png', h: [0.9, 1.1], n: 8, solid: 0, mini: 'rgba(220,120,60,.95)', vent: 1 }
  }
};
