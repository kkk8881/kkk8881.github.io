/* ── v41: 생활 직업의 길 — 자료 ───────────────────────────────
   농부·어부·요리사·광부·대장장이·상인이 저마다의 긴 길을 갖는다.
   품종 교배표, 물고기와 물때·미끼, 비전 레시피, 광맥, 주문 제작, 장사 품목.
   모든 이름은 한국어로만 적는다. */
(function () {
  'use strict';
  var V41D = window.V41D = {};

  /* ══ 생활 직업 여섯 갈래 ═════════════════════════════════════ */
  V41D.JOBS = [
    { id: 'farmer', n: '농부', mark: '♧', line: '땅을 읽고 품종을 빚는다', where: '밭' },
    { id: 'fisher', n: '어부', mark: '≈', line: '물때와 손맛으로 바다를 연다', where: '물가' },
    { id: 'cook', n: '요리사', mark: '♨', line: '불을 다스려 비전을 찾는다', where: '부엌' },
    { id: 'miner', n: '광부', mark: '⛏', line: '지층의 결을 읽고 보석을 캔다', where: '갱' },
    { id: 'smith', n: '대장장이', mark: '⚒', line: '쇠를 벼려 이름난 것을 만든다', where: '대장간' },
    { id: 'merchant', n: '상인', mark: '◆', line: '시세를 흔들어 상권을 쥔다', where: '저잣거리' }
  ];
  V41D.RANKS = [
    { i: 0, n: '첫걸음', xp: 0 },
    { i: 1, n: '익은 손', xp: 40 },
    { i: 2, n: '장인', xp: 120 },
    { i: 3, n: '명인', xp: 300 },
    { i: 4, n: '대가', xp: 650 }
  ];

  /* ══ 1. 농부 — 품종 ═══════════════════════════════════════════
     tier 0은 처음부터 심을 수 있고, tier 1·2는 두 품종을 교배해 얻는다.
     season을 벗어나면 자라지 못하고 시들며, 물·거름·잡초·병해가 수확을 가른다. */
  V41D.VARS = [
    { id: 'wheat', n: '밀', item: 'grain', days: 8, season: ['봄', '가을'], yield: 5, price: 7, tier: 0, gene: '알갱이', seed: 6, desc: '가장 흔하고 든든한 곡식. 군량의 바탕이 된다.' },
    { id: 'barley', n: '보리', item: 'v41barley', days: 6, season: ['봄', '여름'], yield: 4, price: 6, tier: 0, gene: '알갱이', seed: 5, desc: '빨리 여무는 곡식. 굶주린 봄에 쓴다.' },
    { id: 'root', n: '무', item: 'root', days: 5, season: ['가을', '겨울'], yield: 4, price: 6, tier: 0, gene: '뿌리', seed: 4, desc: '서리에도 견디는 뿌리. 저장이 쉽다.' },
    { id: 'herb', n: '약초', item: 'herb', days: 7, season: ['봄', '가을'], yield: 3, price: 6, tier: 0, gene: '약효', seed: 7, desc: '밭에서 기르는 약초. 요리와 약의 바탕.' },
    { id: 'mushroom', n: '버섯', item: 'mushroom', days: 4, season: ['가을', '겨울'], yield: 3, price: 9, tier: 0, gene: '그늘', seed: 6, desc: '짚과 그늘만 있으면 자란다. 향이 세다.' },
    { id: 'berry', n: '들딸기', item: 'berry', days: 6, season: ['여름'], yield: 4, price: 6, tier: 0, gene: '단맛', seed: 5, desc: '아이들이 먼저 따 가는 단 열매.' },

    { id: 'goldwheat', n: '황금밀', item: 'v41goldwheat', days: 12, season: ['여름', '가을'], yield: 6, price: 40, tier: 1, gene: '알갱이', from: ['wheat', 'barley'], hint: '알갱이와 알갱이를 섞으면 이삭이 무거워진다더라', desc: '이삭이 금빛으로 익는다. 값이 밀의 다섯 배.' },
    { id: 'moonherb', n: '달빛약초', item: 'v41moonherb', days: 10, season: ['봄', '가을'], yield: 3, price: 55, tier: 1, gene: '약효', from: ['herb', 'mushroom'], hint: '약효와 그늘을 함께 두면 밤에 빛이 난다더라', desc: '밤에만 잎이 은빛으로 빛난다. 만병의 바탕.' },
    { id: 'sugarbeet', n: '별사탕무', item: 'v41sugar', days: 9, season: ['여름'], yield: 5, price: 26, tier: 1, gene: '단맛', from: ['root', 'berry'], hint: '뿌리에 단맛을 들이면 사탕이 된다더라', desc: '뿌리에서 단물이 나온다. 후식의 바탕.' },
    { id: 'warbarley', n: '강화보리', item: 'v41warbarley', days: 11, season: ['여름', '가을'], yield: 5, price: 34, tier: 1, gene: '알갱이', from: ['wheat', 'herb'], hint: '알갱이에 약효를 들이면 군량이 든든해진다더라', desc: '한 줌이면 병사 하나가 하루를 버틴다.' },
    { id: 'glowcap', n: '발광버섯', item: 'v41glowcap', days: 8, season: ['가을', '겨울'], yield: 4, price: 46, tier: 1, gene: '그늘', from: ['mushroom', 'berry'], hint: '그늘에 단맛을 들이면 버섯이 스스로 빛난다더라', desc: '어둠 속에서 푸르게 빛난다. 등불 대신 쓴다.' },
    { id: 'goldenear', n: '황금 이삭', item: 'v41goldear', days: 16, season: ['봄', '여름', '가을', '겨울'], yield: 4, price: 300, tier: 2, gene: '전설', from: ['goldwheat', 'warbarley'], hint: '황금밀과 강화보리가 만나면 이삭이 계절을 잊는다더라', desc: '사계절을 가리지 않고 익는 전설의 이삭. 대륙의 곡창이라 불리는 이유.' }
  ];
  V41D.varById = function (id) {
    var l = V41D.VARS; for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
    return null;
  };

  /* ══ 2. 농장 수비 — 습격자와 도구의 궁합 ═════════════════════ */
  V41D.RAIDS = [
    { id: 'crow', n: '까마귀 떼', line: '이삭이 익자 까마귀가 하늘을 덮는다', good: ['scarecrow', 'net'], bad: ['dog'], waves: 3 },
    { id: 'boar', n: '멧돼지', line: '밭둑이 무너지고 뿌리가 뽑힌다', good: ['trap', 'dog'], bad: ['scarecrow'], waves: 3 },
    { id: 'bandit', n: '곡식 도둑', line: '낫을 든 자들이 밭을 둘러싼다', good: ['fork', 'dog'], bad: ['net'], waves: 3 },
    { id: 'locust', n: '메뚜기 떼', line: '풀잎이 사라지고 줄기만 남는다', good: ['net', 'fire'], bad: ['trap'], waves: 2 }
  ];
  V41D.TOOLS = {
    scarecrow: { n: '허수아비' },
    net: { n: '그물' },
    trap: { n: '덫' },
    dog: { n: '목장개' },
    fork: { n: '쇠스랑' },
    fire: { n: '횃불' }
  };

  /* ══ 3. 군량 납품처 ══════════════════════════════════════════ */
  V41D.CONTRACTS = [
    { id: 'garrison', n: '성 수비대', who: '성의 병참관', need: 30, gold: 14, rep: 6, xp: 14, rank: 0, line: '성문을 지키는 이들이 겨울을 난다.' },
    { id: 'front', n: '원정군', who: '원정군 병참관', need: 70, gold: 20, rep: 14, xp: 26, rank: 1, line: '국경을 넘는 군대가 곡식을 기다린다.' },
    { id: 'relief', n: '전란의 난민', who: '구호소의 사제', need: 45, gold: 12, rep: 18, xp: 18, rank: 1, line: '불탄 마을에 빵이 필요하다.' },
    { id: 'grand', n: '대륙의 군량 창', who: '왕도의 군량관', need: 180, gold: 26, rep: 40, xp: 60, rank: 3, line: '대륙 전쟁의 판도를 곡식으로 바꾼다.' }
  ];

  /* ══ 4. 어부 — 물때·미끼·물고기 ═════════════════════════════ */
  V41D.TIDES = ['만조', '물러남', '간조', '들어옴'];
  V41D.BAITS = [
    { id: 'worm', n: '지렁이', cost: 8, for: ['흔함', '바닥'], desc: '바닥에 사는 물고기가 물는다' },
    { id: 'dough', n: '떡밥', cost: 12, for: ['풀'], desc: '풀을 먹는 물고기가 모인다' },
    { id: 'glow', n: '발광 미끼', cost: 26, for: ['밤', '깊은', '전설'], desc: '어둠과 깊은 물에서 빛난다 · 전설의 대어도 문다' },
    { id: 'cut', n: '생선살', cost: 30, for: ['사나움', '큼'], desc: '사나운 큰 물고기가 덮친다' }
  ];
  V41D.SPOTS = [
    { id: 'river', n: '개울', rank: 0, line: '발목까지 차는 맑은 물', size: 1 },
    { id: 'port', n: '포구', rank: 0, line: '배들이 드나드는 잔잔한 물', size: 1.3 },
    { id: 'sea', n: '바깥바다', rank: 1, line: '수평선이 열린 거친 물', size: 2 },
    { id: 'wreck', n: '난파 해역', rank: 2, line: '삿대가 솟은 검은 물', size: 2.2 },
    { id: 'deep', n: '심해', rank: 3, line: '빛이 닿지 않는 물', size: 3 }
  ];
  /* kind: 흔함·풀·바닥·사나움·밤·깊은·큼 — 미끼 궁합을 가른다 */
  V41D.FISH = [
    { id: 'pirrami', n: '피라미', spot: 'river', tide: ['간조', '들어옴'], time: ['낮'], season: ['봄', '여름'], kind: '흔함', size: [8, 15], sta: 30, str: 6, value: 4 },
    { id: 'carp', n: '붕어', spot: 'river', tide: ['간조', '만조'], time: ['낮', '새벽'], season: ['봄', '여름', '가을'], kind: '바닥', size: [15, 40], sta: 60, str: 10, value: 8 },
    { id: 'bigcarp', n: '잉어', spot: 'river', tide: ['만조'], time: ['새벽', '낮'], season: ['여름'], kind: '풀', size: [40, 90], sta: 100, str: 16, value: 20 },
    { id: 'catfish', n: '메기', spot: 'river', tide: ['들어옴'], time: ['밤'], season: ['여름', '가을'], kind: '바닥', size: [30, 80], sta: 120, str: 20, value: 26 },
    { id: 'snakehead', n: '가물치', spot: 'river', tide: ['간조'], time: ['밤'], season: ['여름'], kind: '사나움', size: [30, 70], sta: 130, str: 24, value: 28 },
    { id: 'trout', n: '송어', spot: 'river', tide: ['들어옴'], time: ['새벽'], season: ['봄', '겨울'], kind: '흔함', size: [20, 55], sta: 90, str: 18, value: 22 },

    { id: 'mullet', n: '숭어', spot: 'port', tide: ['만조', '들어옴'], time: ['낮'], season: ['가을'], kind: '흔함', size: [25, 60], sta: 80, str: 14, value: 16 },
    { id: 'seabass', n: '농어', spot: 'port', tide: ['들어옴'], time: ['새벽'], season: ['가을', '겨울'], kind: '사나움', size: [40, 100], sta: 140, str: 26, value: 34 },
    { id: 'gizzard', n: '전어', spot: 'port', tide: ['만조'], time: ['낮'], season: ['가을'], kind: '흔함', size: [12, 25], sta: 45, str: 8, value: 10 },
    { id: 'bream', n: '도미', spot: 'port', tide: ['간조'], time: ['낮'], season: ['봄'], kind: '바닥', size: [25, 60], sta: 100, str: 18, value: 26 },
    { id: 'mackerel', n: '고등어', spot: 'port', tide: ['들어옴'], time: ['낮', '밤'], season: ['가을'], kind: '흔함', size: [20, 45], sta: 70, str: 12, value: 14 },
    { id: 'rockfish', n: '우럭', spot: 'port', tide: ['간조'], time: ['낮'], season: ['여름'], kind: '바닥', size: [20, 50], sta: 95, str: 16, value: 22 },

    { id: 'tuna', n: '참치', spot: 'sea', tide: ['만조'], time: ['새벽'], season: ['여름'], kind: '큼', size: [80, 220], sta: 240, str: 40, value: 120 },
    { id: 'marlin', n: '청새치', spot: 'sea', tide: ['들어옴'], time: ['낮'], season: ['여름'], kind: '사나움', size: [100, 280], sta: 260, str: 44, value: 150 },
    { id: 'yellowtail', n: '방어', spot: 'sea', tide: ['만조'], time: ['밤'], season: ['겨울'], kind: '사나움', size: [50, 120], sta: 190, str: 32, value: 70 },
    { id: 'spanish', n: '삼치', spot: 'sea', tide: ['들어옴'], time: ['낮'], season: ['가을'], kind: '사나움', size: [40, 90], sta: 170, str: 28, value: 46 },
    { id: 'hairtail', n: '갈치', spot: 'sea', tide: ['간조'], time: ['밤'], season: ['가을'], kind: '흔함', size: [60, 150], sta: 150, str: 24, value: 38 },
    { id: 'shark', n: '상어', spot: 'sea', tide: ['만조'], time: ['밤'], season: ['여름'], kind: '큼', size: [120, 300], sta: 320, str: 56, value: 180 },

    { id: 'octopus', n: '문어', spot: 'wreck', tide: ['간조', '만조'], time: ['밤'], season: ['가을', '겨울'], kind: '바닥', size: [30, 90], sta: 200, str: 34, value: 60 },
    { id: 'ray', n: '가오리', spot: 'wreck', tide: ['만조'], time: ['밤'], season: ['가을'], kind: '바닥', size: [50, 140], sta: 230, str: 36, value: 78 },
    { id: 'silver', n: '은빛비늘', spot: 'wreck', tide: ['들어옴'], time: ['새벽'], season: ['겨울'], kind: '밤', size: [40, 100], sta: 260, str: 40, value: 120 },
    { id: 'flatfish', n: '광어', spot: 'wreck', tide: ['간조'], time: ['밤'], season: ['가을'], kind: '바닥', size: [30, 80], sta: 180, str: 28, value: 52 },

    { id: 'angler', n: '심해아귀', spot: 'deep', tide: ['만조'], time: ['밤'], season: ['겨울'], kind: '깊은', size: [40, 110], sta: 300, str: 46, value: 140 },
    { id: 'lanternfish', n: '등불고기', spot: 'deep', tide: ['간조'], time: ['밤'], season: ['겨울'], kind: '깊은', size: [10, 30], sta: 120, str: 18, value: 60 },
    { id: 'jelly', n: '유리해파리', spot: 'deep', tide: ['들어옴'], time: ['밤'], season: ['여름'], kind: '깊은', size: [10, 25], sta: 80, str: 10, value: 44 },
    { id: 'seadragon', n: '심해룡', spot: 'deep', tide: ['만조'], time: ['새벽'], season: ['겨울'], kind: '큼', size: [150, 320], sta: 380, str: 60, value: 260 },

    { id: 'leggold', n: '금비늘 잉어', spot: 'river', tide: ['만조'], time: ['새벽'], season: ['봄'], kind: '전설', size: [90, 140], sta: 420, str: 48, value: 600, legend: 1 },
    { id: 'legstorm', n: '폭풍의 왕', spot: 'sea', tide: ['만조'], time: ['밤'], season: ['여름'], kind: '전설', size: [200, 360], sta: 520, str: 66, value: 900, legend: 1 },
    { id: 'legdeep', n: '심해의 눈', spot: 'deep', tide: ['간조'], time: ['밤'], season: ['겨울'], kind: '전설', size: [160, 280], sta: 480, str: 58, value: 800, legend: 1 }
  ];

  /* ══ 5. 인양 — 난파선 ═══════════════════════════════════════ */
  V41D.WRECKS = [
    { id: 'w1', n: '모래톱 난파선', rank: 0, depth: 3, air: 100, line: '모래에 반쯤 묻힌 조운선' },
    { id: 'w2', n: '검은 바위 난파선', rank: 1, depth: 4, air: 92, line: '바위에 걸려 부서진 군선' },
    { id: 'w3', n: '심해의 배', rank: 2, depth: 5, air: 82, line: '빛도 닿지 않는 곳에 가라앉은 왕의 배' }
  ];

  /* ══ 6. 요리사 — 재료·레시피 ═════════════════════════════════ */
  /* tag: 고기·생선·곡식·짠·약·버섯·단·기름·바다·땅 */
  V41D.ING = [
    { id: 'meat', n: '짐승 고기', tag: ['고기'] },
    { id: 'fish', n: '생선', tag: ['생선', '바다'] },
    { id: 'grain', n: '곡식', tag: ['곡식'] },
    { id: 'salt', n: '소금', tag: ['짠'] },
    { id: 'herb', n: '약초', tag: ['약', '땅'] },
    { id: 'mushroom', n: '버섯', tag: ['버섯'] },
    { id: 'honey', n: '꿀', tag: ['단'] },
    { id: 'milk', n: '젖', tag: ['기름'] },
    { id: 'seaweed', n: '미역', tag: ['바다'] },
    { id: 'egg', n: '알', tag: ['고기'] },
    { id: 'berry', n: '들열매', tag: ['단'] },
    { id: 'root', n: '뿌리', tag: ['땅'] },
    { id: 'crab', n: '게', tag: ['바다', '고기'] },
    { id: 'v41spice', n: '향신료', tag: ['짠', '향'] },
    { id: 'v41goldwheat', n: '황금밀', tag: ['곡식'] },
    { id: 'v41moonherb', n: '달빛약초', tag: ['약'] },
    { id: 'v41sugar', n: '별사탕무', tag: ['단'] },
    { id: 'v41warbarley', n: '강화보리', tag: ['곡식'] },
    { id: 'v41glowcap', n: '발광버섯', tag: ['버섯'] },
    { id: 'v41goldear', n: '황금 이삭', tag: ['곡식', '전설'] }
  ];
  V41D.ingById = function (id) { var l = V41D.ING; for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; };
  V41D.RECIPES = [
    { id: 'r1', n: '든든한 고기 스튜', need: ['meat', 'grain', 'salt'], dish: 'd41_1', hint: '기름진 고기와 곡식, 그리고 짠 것을 함께 끓이면 국이 된다', judge: '기사', tier: 0, desc: '병사가 하루를 버티는 한 그릇.' },
    { id: 'r2', n: '향신 생선구이', need: ['fish', 'salt', 'v41spice'], dish: 'd41_2', hint: '생선에 짠 것과 향을 입혀 구우면 손이 멈추지 않는다', judge: '상인', tier: 0, desc: '향이 코를 치고 살이 살아 있다.' },
    { id: 'r3', n: '꿀과자', need: ['grain', 'honey', 'milk'], dish: 'd41_3', hint: '곡식에 단맛과 기름진 것을 부으면 후식이 된다', judge: '대공', tier: 0, desc: '손끝이 붙는 달콤한 것.' },
    { id: 'r4', n: '약초탕', need: ['herb', 'mushroom', 'root'], dish: 'd41_4', hint: '약효와 버섯, 땅의 것을 끓이면 상처가 낫는다', judge: '사제', tier: 0, desc: '쓴맛 뒤에 힘이 남는다.' },
    { id: 'r5', n: '야전 죽', need: ['grain', 'meat', 'salt'], dish: 'd41_5', hint: '곡식을 불려 고기와 짠 것만 넣으면 많은 이를 먹인다', judge: '기사', tier: 0, desc: '한 솥으로 백 명을 먹인다.' },
    { id: 'r6', n: '바다국', need: ['fish', 'seaweed', 'salt'], dish: 'd41_6', hint: '바다의 것 둘에 짠 것을 더하면 속이 뜨끈해진다', judge: '상인', tier: 0, desc: '국물이 맑고 짠맛이 깊다.' },
    { id: 'r7', n: '과일 단과', need: ['berry', 'honey', 'grain'], dish: 'd41_7', hint: '단 열매와 꿀을 곡식에 묻히면 아이들이 좋아한다', judge: '대공', tier: 0, desc: '새콤달콤해 입이 가볍다.' },
    { id: 'r8', n: '게탕', need: ['crab', 'herb', 'salt'], dish: 'd41_8', hint: '게와 약초를 짠물에 끓이면 국물이 붉게 우러난다', judge: '사제', tier: 1, desc: '붉은 국물이 몸을 데운다.' },
    { id: 'r9', n: '달빛 만찬', need: ['v41moonherb', 'fish', 'honey'], dish: 'd41_9', hint: '달빛약초를 생선과 단맛에 얹으면 잔에 빛이 돈다', judge: '대공', tier: 2, desc: '먹으면 밤이 길어지는 만찬.' },
    { id: 'r10', n: '황금 만찬', need: ['v41goldwheat', 'milk', 'honey'], dish: 'd41_10', hint: '황금밀을 기름진 것과 단맛으로 반죽하면 금빛이 오른다', judge: '대공', tier: 2, desc: '한 접시에 금화 열닷이 오간다.' },
    { id: 'r11', n: '등불 버섯구이', need: ['v41glowcap', 'mushroom', 'salt'], dish: 'd41_11', hint: '발광버섯은 같은 버섯과 짠 것에만 향을 내놓는다', judge: '사제', tier: 2, desc: '어둠 속에서도 길을 밝히는 구이.' },
    { id: 'r12', n: '강화 군량', need: ['v41warbarley', 'meat', 'salt'], dish: 'd41_12', hint: '강화보리를 고기와 짠 것에 볶으면 병사가 일어난다', judge: '기사', tier: 2, desc: '한 줌으로 오 리를 간다.' },
    { id: 'r13', n: '황금 이삭 만찬', need: ['v41goldear', 'honey', 'milk'], dish: 'd41_13', hint: '황금 이삭은 단맛과 기름진 것만 받는다', judge: '대공', tier: 3, desc: '대륙의 곡창이 차린 마지막 한 상.' }
  ];
  V41D.JUDGES = {
    기사: { n: '기사단장', likes: ['고기', '곡식'], line: '양이 든든해야 칼이 든다' },
    사제: { n: '대사제', likes: ['약', '땅', '바다'], line: '몸을 살리는 것이 참된 요리다' },
    상인: { n: '상단주', likes: ['향', '단', '바다'], line: '값이 나가는 맛이라야 한다' },
    대공: { n: '영주 대공', likes: ['고기', '버섯', '단'], line: '처음 보는 맛이라야 부르지' }
  };
  V41D.BANQUET = [
    { n: '전채', judges: ['상인', '사제'] },
    { n: '주요리', judges: ['대공', '기사'] },
    { n: '후식', judges: ['대공', '상인'] }
  ];
  V41D.FIELD_PLANS = [
    { id: 'porridge', n: '묽은 죽', need: { grain: 12, salt: 2 }, men: 260, morale: 8, line: '양으로 밀어붙인다. 배는 부르나 힘이 덜 오른다.' },
    { id: 'stew', n: '고기 스튜', need: { grain: 8, meat: 6, salt: 2 }, men: 160, morale: 20, line: '고기를 넣어 사기를 끌어올린다.' },
    { id: 'feast', n: '섞은 만찬', need: { grain: 8, meat: 4, herb: 3, salt: 2 }, men: 190, morale: 30, line: '약초까지 넣은 한 상. 부상자도 일어난다.' }
  ];

  /* ══ 7. 광부 — 지층·광맥·보석 ═══════════════════════════════ */
  V41D.LAYERS = [
    { id: 'l1', n: '얕은 갱', rank: 0, hardness: 2, ores: ['ore', 'stone', 'copper'], gems: ['v41quartz'], day: 1 },
    { id: 'l2', n: '깊은 갱', rank: 1, hardness: 3, ores: ['ironbar', 'coal', 'silver'], gems: ['v41quartz', 'v41ruby'], day: 2 },
    { id: 'l3', n: '땅속 성벽', rank: 2, hardness: 4, ores: ['silver', 'goldore', 'crystal'], gems: ['v41ruby', 'v41sapphire'], day: 3 },
    { id: 'l4', n: '별이 묻힌 바닥', rank: 3, hardness: 5, ores: ['stariron', 'goldore'], gems: ['v41sapphire', 'v41heartgem'], day: 4 }
  ];
  V41D.ROCK = [
    { id: 'soft', n: '무른 결', force: 'light', hint: '돌이 부슬부슬 흩어진다' },
    { id: 'mid', n: '고른 결', force: 'even', hint: '맥이 가지런히 뻗어 있다' },
    { id: 'hard', n: '단단한 결', force: 'hard', hint: '맥이 돌에 단단히 박혀 있다' }
  ];

  /* ══ 8. 대장장이 — 주문 제작 ════════════════════════════════ */
  V41D.COMMS = [
    { id: 'c1', n: '영웅의 검 복원', who: '늙은 기사', rank: 0, steps: 3, target: 62, gold: 420, rep: 22, xp: 30, need: { ironbar: 2, coal: 2 }, line: '부러진 검을 다시 세우면 이름이 돌아온다.' },
    { id: 'c2', n: '성기사의 판금 갑옷', who: '성의 무기관', rank: 1, steps: 3, target: 70, gold: 640, rep: 28, xp: 40, need: { ironbar: 4, leather: 2 }, line: '성문을 지키는 이의 갑옷.' },
    { id: 'c3', n: '왕가의 단검', who: '왕도의 시종', rank: 2, steps: 4, target: 76, gold: 980, rep: 36, xp: 55, need: { steelbar: 2, silver: 3 }, line: '왕가의 문장을 새긴 단검.' },
    { id: 'c4', n: '쌍수검 한 쌍', who: '검객 조합', rank: 3, steps: 4, target: 82, gold: 1500, rep: 46, xp: 70, need: { steelbar: 3, crystal: 2 }, line: '같은 무게의 두 자루.' },
    { id: 'c5', n: '전설의 대검 · 잿불', who: '잿불의 후계자', rank: 4, steps: 5, target: 90, gold: 2800, rep: 80, xp: 120, need: { stariron: 2, steelbar: 3 }, line: '불에서 살아 돌아온 쇠로만 만든다.' }
  ];
  V41D.FORCE = {
    hard: { n: '힘껏 두드린다', line: '쇠가 크게 울린다' },
    even: { n: '고르게 두드린다', line: '쇠가 가지런히 늘어난다' },
    light: { n: '가볍게 다듬는다', line: '쇠가 조용히 숨을 고른다' }
  };

  /* ══ 9. 상인 — 품목과 시세 ══════════════════════════════════ */
  V41D.GOODS = [
    { id: 'salt', n: '소금', base: 8, stock: 160, need: '식탁에 없으면 안 되는 것', place: '항구' },
    { id: 'grain', n: '곡식', base: 7, stock: 240, need: '군대와 도시를 먹이는 것', place: '평야' },
    { id: 'ironbar', n: '쇠덩이', base: 40, stock: 60, need: '무기와 갑옷의 바탕', place: '광산' },
    { id: 'silk', n: '비단', base: 34, stock: 50, need: '귀족의 옷과 깃발', place: '동방' },
    { id: 'v41spice', n: '향신료', base: 20, stock: 45, need: '부잔집 부엌의 필수품', place: '남쪽' }
  ];
  V41D.CONVOYS = [
    { id: 'v1', n: '소금길', need: { salt: 30 }, gold: 260, rep: 12, risk: 0.3 },
    { id: 'v2', n: '곡식길', need: { grain: 60 }, gold: 300, rep: 14, risk: 0.35 },
    { id: 'v3', n: '비단길', need: { silk: 15, v41spice: 10 }, gold: 520, rep: 20, risk: 0.45 }
  ];

  /* ══ 10. 새 물건 ════════════════════════════════════════════ */
  function IT2(o) { if (!ITEMS[o.id] && window.IT) IT(o); return ITEMS[o.id]; }
  [
    { id: 'v41barley', name: '보리', kind: '먹이', desc: '빨리 여무는 곡식. 봄의 밥이 된다.', price: 6, sell: 3, mat: 1 },
    { id: 'v41goldwheat', name: '황금밀', kind: '먹이', desc: '이삭이 금빛인 밀. 값이 몇 배다.', price: 40, sell: 18, mat: 1 },
    { id: 'v41moonherb', name: '달빛약초', kind: '재료', desc: '밤에 은빛으로 빛나는 약초.', price: 55, sell: 25, mat: 1 },
    { id: 'v41sugar', name: '별사탕무', kind: '먹이', desc: '뿌리에서 단물이 나온다.', price: 26, sell: 11, mat: 1 },
    { id: 'v41warbarley', name: '강화보리', kind: '먹이', desc: '병사 하나를 하루 먹이는 곡식.', price: 34, sell: 15, mat: 1 },
    { id: 'v41glowcap', name: '발광버섯', kind: '재료', desc: '어둠에서 푸르게 빛나는 버섯.', price: 46, sell: 20, mat: 1 },
    { id: 'v41goldear', name: '황금 이삭', kind: '재료', desc: '사계절을 가리지 않는 전설의 이삭.', price: 300, sell: 140, mat: 1 },
    { id: 'v41spice', name: '향신료', kind: '먹이', desc: '부잔집 부엌에서 귀하게 쓰는 향.', price: 20, sell: 9, mat: 1 },
    { id: 'v41pearl', name: '진주', kind: '재료', desc: '난파선 조개에서 나온 진주.', price: 90, sell: 42, mat: 1 },
    { id: 'v41wreckbox', name: '난파선 상자', kind: '재료', desc: '물에 젖지 않은 단단한 상자.', price: 120, sell: 55, mat: 1 },
    { id: 'v41relic', name: '옛 유물', kind: '재료', desc: '가라앉은 배의 주인이 남긴 것.', price: 220, sell: 100, mat: 1 },
    { id: 'v41bigfish', name: '은빛 대어', kind: '먹이', desc: '사람 키만 한 큰 물고기.', price: 120, sell: 56, mat: 1 },
    { id: 'v41legendscale', name: '전설의 비늘', kind: '재료', desc: '전설의 대어에게서만 나오는 비늘.', price: 400, sell: 190, mat: 1 },
    { id: 'v41kraken', name: '바다 괴수 살점', kind: '재료', desc: '썰어도 다시 붙는다는 살점.', price: 180, sell: 84, mat: 1 },
    { id: 'v41quartz', name: '수정 원석', kind: '재료', desc: '빛을 머금은 맑은 원석.', price: 60, sell: 28, mat: 1 },
    { id: 'v41ruby', name: '홍옥 원석', kind: '재료', desc: '붉게 타오르는 원석.', price: 110, sell: 52, mat: 1 },
    { id: 'v41sapphire', name: '푸른옥 원석', kind: '재료', desc: '깊은 바다빛 원석.', price: 160, sell: 76, mat: 1 },
    { id: 'v41heartgem', name: '심장 보석', kind: '재료', desc: '땅속 성벽에만 박힌 보석.', price: 320, sell: 150, mat: 1 },

    { id: 'd41_1', name: '든든한 고기 스튜', kind: '요리', desc: '체력 90 회복. 방어 +2.', price: 60, sell: 28, heal: 90, buff: { def: 2 } },
    { id: 'd41_2', name: '향신 생선구이', kind: '요리', desc: '체력 55 회복. 공격 +3.', price: 58, sell: 27, heal: 55, buff: { atk: 3 } },
    { id: 'd41_3', name: '꿀과자', kind: '요리', desc: '체력 40 회복. 민첩 +2.', price: 44, sell: 20, heal: 40, buff: { agi: 2 } },
    { id: 'd41_4', name: '약초탕', kind: '요리', desc: '체력 70 회복. 독을 씻는다.', price: 52, sell: 24, heal: 70, cure: 1 },
    { id: 'd41_5', name: '야전 죽', kind: '요리', desc: '체력 75 회복. 배가 든든하다.', price: 40, sell: 18, heal: 75 },
    { id: 'd41_6', name: '바다국', kind: '요리', desc: '체력 65 회복. 마력 25 회복.', price: 56, sell: 26, heal: 65, mana: 25 },
    { id: 'd41_7', name: '과일 단과', kind: '요리', desc: '체력 45 회복. 피로가 가신다.', price: 40, sell: 18, heal: 45, food: 20 },
    { id: 'd41_8', name: '게탕', kind: '요리', desc: '체력 100 회복.', price: 78, sell: 36, heal: 100 },
    { id: 'd41_9', name: '달빛 만찬', kind: '요리', desc: '체력 120·마력 80 회복. 공격 +2.', price: 180, sell: 84, heal: 120, mana: 80, buff: { atk: 2 } },
    { id: 'd41_10', name: '황금 만찬', kind: '요리', desc: '체력 300 회복. 모든 힘이 오른다.', price: 420, sell: 200, heal: 300, buff: { atk: 3, def: 3, agi: 2 } },
    { id: 'd41_11', name: '등불 버섯구이', kind: '요리', desc: '체력 90 회복. 민첩 +3.', price: 120, sell: 56, heal: 90, buff: { agi: 3 } },
    { id: 'd41_12', name: '강화 군량', kind: '요리', desc: '체력 140 회복. 공격 +2.', price: 150, sell: 70, heal: 140, buff: { atk: 2 } },
    { id: 'd41_13', name: '황금 이삭 만찬', kind: '요리', desc: '체력 400 회복. 모든 힘이 크게 오른다.', price: 800, sell: 380, heal: 400, buff: { atk: 4, def: 4, agi: 3 } },
    { id: 'd41_plain', name: '그럴듯한 요리', kind: '요리', desc: '체력 30 회복. 이름을 붙이지 못한 한 그릇.', price: 18, sell: 8, heal: 30 }
  ].forEach(IT2);

  V41D.recipeById = function (id) { var l = V41D.RECIPES; for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; };
  V41D.recipeFor = function (ids) {
    var key = ids.slice().sort().join('+');
    var l = V41D.RECIPES;
    for (var i = 0; i < l.length; i++) { if (l[i].need.slice().sort().join('+') === key) return l[i]; }
    return null;
  };
  V41D.fishById = function (id) { var l = V41D.FISH; for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; };
  V41D.goodById = function (id) { var l = V41D.GOODS; for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; };
  V41D.commById = function (id) { var l = V41D.COMMS; for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; };
  window.V41D = V41D;
})();
