/* ── v45: 한 줄기 순환 · 처음 삼십 분 · 저장 판본 · 직업 밸런스의 자료 ──
   이 판은 새 기능을 더하지 않는다. 이미 있는 것들이 서로 이어지도록
   잇고, 처음 앉은 사람 앞에 놓이는 것을 줄이고, 저장과 속도를 다진다. */

window.V45D = {
  /* ══ 1. 순환의 다섯 마디 ════════════════════════════════════
     전리품 → 생활의 길 → 영지 → 성장 → 큰 싸움. 화면마다 이 띠가 서고
     지금 어느 마디에 서 있는지와 다음 한 걸음만 말한다. */
  LOOP: [
    { id: 'loot', n: '전리품', d: '싸움에서 쇠·가죽·약초·금화가 쌓인다' },
    { id: 'craft', n: '생활', d: '벼림·요리·교역이 재료를 값과 힘으로 바꾼다' },
    { id: 'estate', n: '영지', d: '곡식·쇠·병력이 저절로 는다' },
    { id: 'body', n: '성장', d: '장비와 동료와 사기가 강해진다' },
    { id: 'war', n: '큰 싸움', d: '더 센 적과 성이 열린다' }
  ],

  /* 재료가 어디로 가는가 — 가방의 재료를 세 갈래로 나눈다 */
  TO: {
    forge: ['ironbar', 'steelbar', 'hardwood', 'oak', 'leather', 'crystal', 'stariron', 'starmetal', 'ore', 'silver', 'wood', 'charcoal', 'bone', 'dragonscale', 'snakeskin'],
    cook: ['meat', 'grain', 'herb', 'berry', 'mushroom', 'acorn', 'fish', 'driedmeat', 'salt', 'honey', 'egg', 'milk', 'carp', 'crucian'],
    trade: ['goldore', 'jade', 'emberstone', 'heartstone', 'moontear', 'stardust', 'seal', 'cloth', 'silk', 'spice']
  },

  /* 여섯 생활의 길이 전투·영지로 이어지는 줄 (생활의 길 화면에 붙는다) */
  BRIDGE: [
    { id: 'farmer', n: '농부', out: '곡식과 군량', to: '영지의 식량과 병력이 굶지 않는다' },
    { id: 'fisher', n: '어부', out: '물고기와 소금', to: '요리 재료가 되고 항구 시세를 흔든다' },
    { id: 'cook', n: '요리사', out: '접시와 야전 취사', to: '전투 전에 사기를 올린다' },
    { id: 'miner', n: '광부', out: '쇠와 보석', to: '벼림의 재료가 되고 영지 광산이 캔다' },
    { id: 'smith', n: '대장장이', out: '명작 장비', to: '공격과 방어, 명품의 특성이 붙는다' },
    { id: 'merchant', n: '상인', out: '시세와 교역', to: '금화가 되어 영지 시설로 들어간다' }
  ],

  /* ══ 2. 처음 삼십 분 — 화면에 무엇을 먼저 놓을까 ═══════════ */
  EARLY: {
    first: { t: '첫걸음', sec: 600, battles: 2 },
    guide: { t: '길라잡이', lv: 4, wins: 5 },
    peopleShown: 3,
    peopleShown2: 6,
    lateBtns: ['칸으로 짓기', '내 마을', '숨은 마을', '어두운 거리', '암시장', '무법지대', '사회'],
    dropCards: 1
  },

  /* ══ 3. 명품 방어구의 특성 — 갑옷에 붙은 결은 몸을 지킨다 ══
     무기 특성(날카로움·방어 관통·기력 절감)과 달리, 갑옷에 붙으면
     맞는 쪽에서 값이 달라진다. */
  ARMOR: {
    guard: { n: '버티는 결', d: '받는 피해 −9%, 방어 +2', hitK: .91, def: 2 },
    pen: { n: '막는 결', d: '방어 +1, 받는 피해 −4%', hitK: .96, def: 1 },
    crit: { n: '가벼운 결', d: '발놀림 +2, 급소를 덜 내준다', agi: 2, critK: .8 }
  },

  /* ══ 4. 지역 경계의 위험 — 1단계가 6단계를 만나는 자리 ═════ */
  RISK: {
    safe: { n: '아직은 안전한 땅', k: 0 },
    watch: { n: '조심할 땅', k: 1 },
    danger: { n: '위험한 땅', k: 2 },
    dead: { n: '들어가면 죽는 땅', k: 3 }
  },

  /* ══ 5. 직업 초반 보정 — 시뮬레이션으로 잰 값 ═══════════════
     각 직업의 1~3단계 싸움에서 이기는 데 드는 합과 잃는 체력을
     재어, 지나치게 약한 쪽만 손본다. 값은 이자리에 적힌 배수만큼
     직업 기본값에 곱해진다(기존 계산은 건드리지 않는다). */
  JOBTUNE: {
    warrior: { addAtk: 0, addDef: 0, addHp: 0, note: '기준 — 정면에서 버틴다' },
    archer: { addAtk: 1, addDef: 0, addHp: 4, note: '한 발이 약해 공격 1, 몸이 얇아 체력 4를 더했다' },
    mage: { addAtk: 1, addDef: 0, addHp: 0, addMp: 0, note: '마력이 마르면 손이 비어 공격을 1 올렸다' },
    thief: { addAtk: 0, addDef: 1, addHp: 8, addAgi: 0, note: '빠르지만 잘 다쳐 방어 1과 체력 8을 더했다' },
    priest: { addAtk: 0, addDef: 1, addHp: 0, note: '오래 버티는 쪽으로 방어를 1 올렸다' },
    swordsman: { addAtk: 0, addDef: 1, addHp: 0, note: '칼을 휘두르다 흘리는 것을 막으려 방어를 1 올렸다' }
  }
};
