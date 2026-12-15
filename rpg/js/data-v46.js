/* ── v46: 가방 재료의 투입 · 방어구 관통 경감 · 처음 삼십 분의 마무리 ──
   v45가 「어디로 가면 되는가」를 말했다면, 이 판은 「얼마를 넣으면 무엇이
   되는가」를 말한다. 들판에서 얻은 쇠·목재·곡식·가죽·보석이 영지의
   대장간·성벽·농업·상업·병력으로 실제로 들어간다. */

window.V46D = {
  /* ══ 1. 가방의 재료를 다섯 결로 묶는다 ═══════════════════════
     재료 이름이 여럿이어도 같은 결이면 함께 센다. 쇠덩이가 모자라도
     철광석과 강철덩이가 있으면 넣을 수 있고, 값이 싼 것부터 나간다. */
  GROUPS: {
    iron: {
      n: '쇠덩이', short: '쇠',
      ids: ['ironbar', 'steelbar', 'ironflake', 'ore', 'copper', 'tin', 'stariron', 'starmetal', 'platinum']
    },
    wood: {
      n: '목재', short: '목재',
      ids: ['wood', 'hardwood', 'oak', 'pine', 'ashwood', 'bamboo', 'thornwood', 'blackwood', 'silverbark', 'redpine', 'rootwood', 'driftwood']
    },
    grain: {
      n: '곡식', short: '곡식',
      ids: ['grain', 'acorn', 'root', 'berry', 'apple', 'mushroom']
    },
    hide: {
      n: '가죽', short: '가죽',
      ids: ['leather', 'thickleather', 'fur', 'scale', 'bearhide', 'snakeskin', 'bone', 'horn', 'fang', 'shell', 'feather']
    },
    gem: {
      n: '보석', short: '보석',
      ids: ['crystal', 'jade', 'amber', 'moonstone', 'soulgem', 'emberstone', 'heartstone', 'moontear', 'stardust', 'goldore']
    }
  },

  /* 한 단계 오를 때마다 값이 이만큼 무거워진다 (처음 값 × 1 + 0.5 × 단계) */
  GROW: .5,

  /* ══ 2. 무엇을 넣으면 무엇이 되는가 ═════════════════════════
     need 는 처음(0단계) 값이다. 영지 수치와 수입·방어에 실제로 닿는다. */
  PUT: [
    {
      id: 'forge', n: '대장간', need: { iron: 8, wood: 6 },
      d: '쇠와 목재를 불에 넣어 병기와 연장을 벼린다',
      eff: '훈련도 +3 · 기술 +2 · 병기가 세진다',
      effCity: '대장간 +1단계 · 기술 +3 · 병기 전투력이 오른다',
      word: '대장간'
    },
    {
      id: 'wall', n: '성벽', need: { iron: 4, wood: 8, hide: 3 },
      d: '목재로 틀을 세우고 쇠로 묶어 성벽을 높인다',
      eff: '성벽 +5 · 병력 상한과 방어가 오른다',
      effCity: '성벽 +1단계 · 성의 방어가 크게 오른다',
      word: '성벽'
    },
    {
      id: 'farm', n: '농업', need: { grain: 8, wood: 4 },
      d: '곡식을 풀어 밭을 넓히고 새 땅을 일군다',
      eff: '농업 +5 · 곡식과 번영이 오른다',
      effCity: '농장 +1단계 · 식량 +20 · 하루 거둠이 는다',
      word: '농업'
    },
    {
      id: 'trade', n: '상업', need: { gem: 2, hide: 4 },
      d: '보석과 가죽을 들여 장을 열고 좌판을 세운다',
      eff: '상업 +5 · 하루 세입이 오른다',
      effCity: '시장 +1단계 · 치안과 하루 수입이 오른다',
      word: '상업'
    },
    {
      id: 'troops', n: '병력', need: { iron: 5, hide: 5, grain: 4 },
      d: '무기와 갑옷과 군량을 나눠 주어 병사를 세운다',
      eff: '보병 5명이 들어온다 · 전력이 오른다',
      effCity: '보병 5명이 들어온다 · 성의 전력이 오른다',
      word: '병력'
    }
  ],

  /* ══ 3. 명품 방어구의 결 — 적의 방어구 관통까지 막는다 ═══════
     v45의 결(방어 +1~2 · 피해 −4~9%)에 「관통을 덜어 내는 값」을 더한다.
     우두머리 강타는 방어구를 45% 뚫는데, 결이 있으면 그 뚫림이 줄어
     방어구가 실제로 일을 한다. */
  PIERCE: {
    guard: { k: .30, d: '방어구를 뚫는 일격을 30% 덜어 낸다' },
    pen: { k: .55, d: '방어구를 뚫는 일격을 55% 막는다' },
    crit: { k: .15, d: '방어구를 뚫는 일격을 15% 흘린다' }
  },

  /* ══ 4. 처음 삼십 분 — 조용히 해 둘 것 ═══════════════════════ */
  EARLY: {
    quietEvents: 1,      /* 첫 구간에는 영지의 하루 사건이 저절로 열리지 않는다 */
    mergeGuide: 1        /* 길라잡이 띠를 순환의 띠 안으로 옮겨 한 줄로 만든다 */
  }
};
