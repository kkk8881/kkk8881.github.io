/* ── v52: 빛깔로 갈라 세운 영혼·사람 · 특수 고장의 땅 이름과 바닥 ──
   v51이 그림표를 전수로 채우고 종류에 맞는 그림을 세웠다면, 이 판은 그 위에
   **한 장을 여럿이 나눠 쓰던 자리**를 이름·속성에 맞게 갈라 세운다.

   ① 도깨비불 11가지 · 망령 12가지 — 같은 붓그림에 빛깔만 입혀(화염·냉기·독·
      저승·꿈·모래·햇빛) 이름마다 다른 불·영혼이 서게 한다.
   ② 사람 계열 — 산적은 사내(raider), 밀수업자는 짐꾼(peddler), 왕도 경비병은
      붉은 근위병, 성채 수비병은 푸른 쇠빛 근위병, 바람 기수는 성기사로 갈린다.
   ③ 특수 고장(지옥·저승·심연·꿈의 나라·하늘섬·다른 세계)의 땅 이름과 때를
      그 고장의 말로 적고(「잿불의 낮 · 지옥」), 바닥도 그 땅의 흙으로 바꾼다.
   ④ 지옥 들판에 잿빛 바위·화산 균열·불씨·재더미를 얹는다(한 번 구워 두므로
      프레임 값은 그대로). */

window.V52D = {
  /* ══ 1. 빛깔 변형 그림 → 파일 ═════════════════════════════════ */
  FIG: {
    'wisp-ash': 'img/btl/wisp-ash.png', 'wisp-flame': 'img/btl/wisp-flame.png',
    'wisp-sand': 'img/btl/wisp-sand.png', 'wisp-sun': 'img/btl/wisp-sun.png',
    'wisp-frost': 'img/btl/wisp-frost.png', 'wisp-lake': 'img/btl/wisp-lake.png',
    'wisp-bog': 'img/btl/wisp-bog.png', 'wisp-soul': 'img/btl/wisp-soul.png',
    'wisp-deep': 'img/btl/wisp-deep.png', 'wisp-dream': 'img/btl/wisp-dream.png',
    'wisp-rift': 'img/btl/wisp-rift.png',
    'ghost-shade': 'img/btl/ghost-shade.png', 'ghost-drowned': 'img/btl/ghost-drowned.png',
    'ghost-ghoul': 'img/btl/ghost-ghoul.png', 'ghost-corpse': 'img/btl/ghost-corpse.png',
    'ghost-wraith': 'img/btl/ghost-wraith.png', 'ghost-soul': 'img/btl/ghost-soul.png',
    'ghost-scream': 'img/btl/ghost-scream.png', 'ghost-banshee': 'img/btl/ghost-banshee.png',
    'ghost-smoke': 'img/btl/ghost-smoke.png', 'ghost-poison': 'img/btl/ghost-poison.png',
    'ghost-mist': 'img/btl/ghost-mist.png', 'ghost-nightmare': 'img/btl/ghost-nightmare.png',
    smuggler: 'img/btl/peddler.png', thief: 'img/btl/raider-shade.png',
    garrison: 'img/btl/guard-blue.png', paladin: 'img/art/ev-paladin.png'
  },

  /* ══ 2. 몬스터마다 제 빛깔 — 이름과 속성이 같은 것끼리만 같은 불·영혼 ══ */
  ART: {
    /* 도깨비불·불 정령 */
    ashwisp: 'wisp-ash', firewisp: 'wisp-flame', sandflame: 'wisp-sand',
    sunwisp: 'wisp-sun', frostflame: 'wisp-frost', lakewisp: 'wisp-lake',
    bogflame: 'wisp-bog', soulflame: 'wisp-soul', deepember: 'wisp-deep',
    dreamblaze: 'wisp-dream', warpflame: 'wisp-rift',
    /* 망령·원혼·구울 */
    wraith: 'ghost-shade', drowned: 'ghost-drowned', ghoul: 'ghost-ghoul',
    corpseeater: 'ghost-corpse', wraith2: 'ghost-wraith', specter: 'ghost-soul',
    poltergeist: 'ghost-scream', banshee: 'ghost-banshee', smokewraith: 'ghost-smoke',
    gravespirit: 'ghost-poison', abyssmist: 'ghost-mist', nightmare: 'ghost-nightmare',
    /* 사람 계열 */
    bandit: 'raider', graves: 'thief', faithbandit: 'thief',
    smuggler: 'smuggler', guard: 'guard', fortressguard: 'garrison', windrider: 'paladin'
  },

  /* ══ 3. 특수 고장의 땅 이름과 때 ═══════════════════════════════
     카드 위쪽 작은 줄은 원래 「낮의 들판 · 지옥」이었다. 들판도 낮도 아닌 땅에
     들판이라 적혀 있었다 — 그 땅의 말로 바꾼다. */
  FIELD: {
    hell: { n: '재의 들', day: '잿불의 낮', dawn: '재가 식는 새벽', dusk: '불빛이 기우는 저녁', night: '잿불의 밤' },
    underworld: { n: '죽은 자의 들', day: '흐린 낮', dawn: '안개 내리는 새벽', dusk: '해가 지는 저녁', night: '긴 밤' },
    abyss: { n: '빛 없는 들', day: '빛이 드는 때', dawn: '바닥의 새벽', dusk: '어스름', night: '빛이 사라진 밤' },
    dream: { n: '꿈결 들', day: '꿈의 낮', dawn: '잠이 얕은 새벽', dusk: '꿈이 익는 저녁', night: '꿈의 밤' },
    skyisle: { n: '구름 위 들', day: '해 위의 낮', dawn: '구름의 새벽', dusk: '구름 붉은 저녁', night: '별의 밤' },
    otherworld: { n: '문 너머 들', day: '낯선 낮', dawn: '낯선 새벽', dusk: '낯선 저녁', night: '낯선 밤' }
  },

  /* ══ 4. 그 땅의 바닥 — 흙과 빛깔 ═══════════════════════════════
     지옥은 원래 흙(dirt)을 쓰고 있었다. 재바닥(ash)으로 깔고 잿빛으로 눌러
     준 뒤, 아래 소품을 얹는다. */
  GROUND: {
    hell: 'ash'
  },
  /* 그 땅의 빛깔을 입힌 천(ground-<지역>-d.jpg)이 있는 곳 — tools/gen_ground52.py 로 굽는다 */
  OWN_GROUND: { hell: 1, underworld: 1, abyss: 1, dream: 1, skyisle: 1, otherworld: 1 },

  TINT: {
    hell: [74, 50, 42, .52],           /* 재와 불에 그을린 흙 */
    underworld: [96, 104, 112, .34],   /* 죽은 자의 마른 빛 */
    abyss: [70, 76, 92, .42],
    dream: [112, 96, 128, .30],
    skyisle: [168, 178, 190, .18],
    otherworld: [104, 112, 104, .30]
  },

  /* ══ 5. 바닥에 얹는 것 — 그 땅의 소품 ═════════════════════════
     종류: rock 바위 · crack 갈라진 틈 · ember 불씨 · ash 재더미 · bone 뼈 ·
           mote 떠도는 빛 · shard 조각 · spore 포자 */
  DECO: {
    hell: { cell: 3.6, n: [1, 3], kinds: [['rock', .30], ['crack', .28], ['ash', .24], ['ember', .18]],
      rock: ['#6b6459', '#8b8375', '#413c34'], crack: ['#2a1a14', '#e0682a'], ember: '#ffb04a' },
    underworld: { cell: 4.6, n: [0, 2], kinds: [['bone', .34], ['rock', .26], ['ash', .24], ['crack', .16]],
      rock: ['#6a6a66', '#8a8a84', '#3e3e3a'], crack: ['#20202a', '#7f92a8'], ember: '#b9c7d6' },
    abyss: { cell: 4.0, n: [0, 2], kinds: [['shard', .38], ['rock', .30], ['crack', .32]],
      rock: ['#4e4c52', '#6c6a72', '#2a2830'], crack: ['#14121a', '#6f5aa0'], ember: '#8f7ad0' },
    dream: { cell: 4.4, n: [1, 3], kinds: [['mote', .44], ['rock', .22], ['ash', .34]],
      rock: ['#6c6076', '#8b7fa0', '#403a4c'], crack: ['#241c30', '#9c86d0'], ember: '#c9a6ff' },
    skyisle: { cell: 4.8, n: [0, 2], kinds: [['ash', .46], ['rock', .34], ['mote', .20]],
      rock: ['#9aa2ac', '#c2cad4', '#6a727c'], crack: ['#5a6470', '#e8f0f8'], ember: '#eaf2ff' },
    otherworld: { cell: 4.2, n: [0, 2], kinds: [['shard', .40], ['rock', .30], ['crack', .30]],
      rock: ['#5e6458', '#828a78', '#343a30'], crack: ['#1a1e18', '#88c07a'], ember: '#9fd88a' }
  }
};
