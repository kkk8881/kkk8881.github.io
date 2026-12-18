/* ── data-v68: 음성 진단·마을 걷기·커스터마이징·뒤로가기 보호 수치 ──────
   rpg-check68 이 이 값을 그대로 읽어 견준다. */
window.V68D = {
  VER: 68,
  /* 견본: 주인님이 직접 들어 보는 다섯 갈래 (인간 남·여, 오크 남·여, 드워프) */
  SAMPLES: [
    ['human-m', '인간 · 남'],
    ['human-f', '인간 · 여'],
    ['orc-m', '오크 · 남'],
    ['orc-f', '오크 · 여'],
    ['dwarf-m', '드워프 · 남']
  ],
  /* 꾸미기 옷 이름 → 전신 그림 갈래 (dress.js 의 armorFigUrl 과 같은 이름) */
  CLOTH_CLASS: { '평민복': 'cloth', '가죽': 'leather', '사슬': 'chain', '판금': 'plate', '비단': 'robe' },
  /* 키·몸집이 그림에 실제로 반영되는 배율 */
  HEIGHT_SCALE: { '작은': 0.94, '보통': 1, '큰': 1.06 },
  BUILD_SCALE: { '마른': 0.93, '보통': 1, '넓은': 1.09 },
  /* 뒤로가기: 창·패널이면 먼저 닫고, 이 화면들은 저마다 돌아갈 곳이 있다 */
  BACK_TO: {
    look: 'hero', bag: 'region', save: 'region', settings: 'region', hero: 'region',
    party: 'status', status: 'region', jobs: 'region', advance: 'jobs', items: 'bag',
    shop: 'region', forge: 'region', kitchen: 'region', fish: 'region', beasts: 'status',
    slaves: 'status', prisoners: 'status', love: 'region', mapfull: 'region', hub: 'region',
    quest: 'region', record: 'region', cheat: 'settings', trade: 'hub', bounty: 'hub',
    guide: 'region', practice: 'region', worldmap: 'region', village: 'region',
    eco: 'region', magic: 'region', society: 'region', estate: 'region', jobs4: 'region',
    tower: 'region', dungeon: 'region', camp: 'region', city: 'region'
  },
  /* 이 화면들은 게임의 뿌리다 — 뒤로가기로 나가려 하면 이탈 확인을 띄운다 */
  ROOT_VIEWS: ['title', 'start', 'startpick', 'create', 'sfbody', 'region', 'hunt', 'story', 'battle', 'guide', 'practice', 'ending'],
  /* '검객'으로 굳어 부르던 주인공 호칭 — 고른 직업 이름으로 바꾼다 */
  EPITHET: '검객'
};
