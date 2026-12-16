/* ── v55: 나머지 일반 고장(마을·무덤·성탑 터·협곡·호수·유적·성채·왕도·신전·영지)의 채집물
       + ?v=54에서 작거나 흐리던 채집물(조개더미·해초·설원 약초) 보강 ──

   v53이 특수 고장 여섯, v54가 일반 고장 여섯(해안·항구·설원·늪·평야·숲)을
   그 땅의 것으로 바꿨다. 이 판은 남은 일반 고장 **열 곳**을 마저 채운다 —
   이제 열여섯 고장 모두 그 땅에 어울리는 채집물이 서고, 거둘 것도 그 땅의 것이다.

   ① 호수=민물조개·연꽃 · 협곡=철광맥·메마른 약초 · 유적=고대 파편·밤이끼 ·
      무덤=묘석 조각·무덤 이끼 · 성채=철편 더미·그을린 관목 ·
      왕도=성벽 화단·과수원 열매 · 신전=향풀·빛돌 · 마을=텃밭 풀·마을 열매그루 ·
      영지=영지 밀밭·골짜기 광맥 · 성탑 터=탑의 잿돌·재든 풀
   ② 그림은 이미 있는 붓그림(herb·mushroom·berry·ore·shells)의 **빛깔만** 갈아
      만들었고(tools/gen_art55.py), 새 형태가 필요한 연꽃만 약초 붓그림의 잎 결을
      오려 붓그림처럼 그렸다. 설원 약초는 빛무리(동그란 테)를 걷어 내고
      **어두운 밑동 + 검은 테두리**로 눈 위에서 읽히게 다시 그렸다.
   ③ 조개더미·해초·유목은 폰 화면에서 너무 작아 이름표가 있어야 알아보았다 —
      키를 한 뼘씩 키웠다. */

window.V55D = {
  /* ══ 1. 나머지 일반 고장의 채집물 ═══════════════════════════
     prop : 들판에 서는 것 { src, n(이름), act(동작), h(키 m), get:[첫 것, 둘째 것, 둘째 확률] } */
  GATHER: {
    village: {
      n: 8,
      props: {
        garden: { src: 'img/field/vill-garden.png', n: '텃밭 풀', act: '캔다', h: .68,
          get: ['herb', 'grain', .28] },
        villfruit: { src: 'img/field/vill-fruit.png', n: '마을 열매그루', act: '딴다', h: .82,
          get: ['berry', 'acorn', .3] }
      },
      mix: [['garden', .55], ['villfruit', .45]]
    },
    tomb: {
      n: 8,
      props: {
        tombslab: { src: 'img/field/tomb-slab.png', n: '묘석 조각', act: '캔다', h: .82,
          get: ['boneash', 'ghostwater', .28] },
        tombmoss: { src: 'img/field/tomb-moss.png', n: '무덤 이끼', act: '캔다', h: .56,
          get: ['shadowmoss', 'boneash', .32] }
      },
      mix: [['tombslab', .5], ['tombmoss', .5]]
    },
    tower: {
      n: 7,
      props: {
        towerrock: { src: 'img/field/tower-ashrock.png', n: '탑의 잿돌', act: '캔다', h: .86,
          get: ['ashstone', 'boneash', .28] },
        drygrass: { src: 'img/field/tower-drygrass.png', n: '재든 풀', act: '벤다', h: .62,
          get: ['ashweed', 'herb', .3] }
      },
      mix: [['towerrock', .52], ['drygrass', .48]]
    },
    canyon: {
      n: 9,
      props: {
        ironvein: { src: 'img/field/canyon-iron.png', n: '철광맥', act: '캔다', h: .9,
          get: ['ore', 'coal', .32] },
        dryherb: { src: 'img/field/canyon-dryherb.png', n: '메마른 약초', act: '캔다', h: .64,
          get: ['bitter', 'mandrake', .2] }
      },
      mix: [['ironvein', .55], ['dryherb', .45]]
    },
    lake: {
      n: 9,
      props: {
        lshell: { src: 'img/field/lake-shell.png', n: '민물조개', act: '줍는다', h: .84,
          get: ['shell', 'moonflower', .2] },
        lotus: { src: 'img/field/lake-lotus.png', n: '연꽃', act: '딴다', h: .8,
          get: ['lotus', 'moontear', .15] }
      },
      mix: [['lshell', .46], ['lotus', .54]]
    },
    ruins: {
      n: 9,
      props: {
        runeshard: { src: 'img/field/ruin-shard.png', n: '고대 파편', act: '캔다', h: .86,
          get: ['rune', 'jade', .25] },
        nightmoss: { src: 'img/field/ruin-nightmoss.png', n: '밤이끼', act: '캔다', h: .56,
          get: ['shadowmoss', 'silverleaf', .25] }
      },
      mix: [['runeshard', .5], ['nightmoss', .5]]
    },
    fortress: {
      n: 8,
      props: {
        ironheap: { src: 'img/field/fort-iron.png', n: '철편 더미', act: '캔다', h: .78,
          get: ['ironflake', 'ore', .3] },
        ashshrub: { src: 'img/field/fort-shrub.png', n: '그을린 관목', act: '벤다', h: .8,
          get: ['ashweed', 'firebloom', .25] }
      },
      mix: [['ironheap', .52], ['ashshrub', .48]]
    },
    capital: {
      n: 8,
      props: {
        flowerbed: { src: 'img/field/cap-bed.png', n: '성벽 화단', act: '캔다', h: .62,
          get: ['herb', 'silverleaf', .25] },
        orchard: { src: 'img/field/cap-orchard.png', n: '과수원 열매', act: '딴다', h: .84,
          get: ['apple', 'grain', .3] }
      },
      mix: [['flowerbed', .5], ['orchard', .5]]
    },
    temple: {
      n: 8,
      props: {
        incense: { src: 'img/field/temple-incense.png', n: '향풀', act: '벤다', h: .66,
          get: ['firebloom', 'ashdust', .3] },
        lightstone: { src: 'img/field/temple-lightstone.png', n: '빛돌', act: '캔다', h: .82,
          get: ['emberstone', 'starmetal', .18] }
      },
      mix: [['incense', .5], ['lightstone', .5]]
    },
    domain: {
      n: 9,
      props: {
        wheat: { src: 'img/field/domain-wheat.png', n: '영지 밀밭', act: '벤다', h: .74,
          get: ['grain', 'apple', .22] },
        gorgeore: { src: 'img/field/domain-ore.png', n: '골짜기 광맥', act: '캔다', h: .88,
          get: ['ore', 'coal', .3] }
      },
      mix: [['wheat', .52], ['gorgeore', .48]]
    }
  },

  /* ══ 2. ?v=54에서 작거나 흐리던 것 손보기 ═══════════════════
     폰(390px)에서 조개더미가 14px, 해초가 16px이라 이름표가 있어야 알아보았다.
     키를 한 뼘씩 키워 한눈에 들어오게 한다(설원 약초는 그림 자체를 다시 그렸다). */
  PROPFIX: {
    coast: { shells: { h: .86 }, seaweed: { h: .96 }, driftwood: { h: .8 } },
    port: { shells: { h: .86 }, seaweed: { h: .96 }, driftwood: { h: .8 } },
    peaks: { snowherb: { h: .78 }, icecrystal: { h: .98 } }
  },

  /* ══ 3. 덤불이 자라지 않는 땅 — v54와 같다(특수 고장 여섯) ═══ */
  BARE: ['hell', 'underworld', 'abyss', 'dream', 'skyisle', 'otherworld'],

  /* ══ 4. 그림 굽기 캐시 — 나무·사람·몬스터 ═══════════════════
     기기 픽셀 크기로 한 번 구워 두고 다음부터 1:1로 붙인다(isofield.js sprBake).
     화면 크기·해상도가 바뀌면 저절로 새로 굽고, 가장 오래 안 쓴 판부터 버려
     정해진 기기픽셀 안에서만 들고 있다. */
  SPRITE: {
    budget: 12000000,     /* 기기 픽셀 (약 48MB) */
    step: 1.032,          /* 크기 눈금 — 3.2%씩 (나무 키는 무작위라 눈에 띄지 않는다) */
    minDev: 26            /* 이보다 작은 그림은 굽지 않는다(굽는 값이 더 크다) */
  }
};
