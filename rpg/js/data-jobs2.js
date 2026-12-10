/* ── 직업 확장: 51종 · 단계 · 전용 기술 · 전용 의뢰 ────────────── */
(function () {
  var ADD = {
    paladin: { name: '성기사', desc: '빛의 맹세를 지킨다. 방어와 치유, 민심을 함께 얻는다.', hp: 18, def: 4, mp: 8, passive: '성광', skill: '빛의 맹세' },
    warlock: { name: '흑마법사', desc: '금지된 계약으로 큰 힘을 빌린다. 대신 대가를 치른다.', mp: 25, atk: 4, def: -1, passive: '흑마', skill: '어둠의 손' },
    necromancer: { name: '사령술사', desc: '죽은 자를 부려 전장을 채운다. 노예와 궁합이 좋다.', mp: 22, atk: 3, passive: '사령', skill: '뼈 부르기' },
    barbarian: { name: '바바리안', desc: '분노로 싸운다. 체력이 낮을수록 강해진다.', hp: 30, atk: 5, def: 1, agi: -2, passive: '분노', skill: '광폭' },
    monk: { name: '수도승', desc: '맨몸과 내공으로 싸운다. 회복과 균형에 능하다.', hp: 14, atk: 3, agi: 3, mp: 10, passive: '내공', skill: '정권' },
    pirate: { name: '해적', desc: '바다에서 자란다. 배와 약탈, 등선에 능하다.', hp: 14, atk: 4, agi: 2, passive: '약탈', skill: '등선' },
    dancer: { name: '무희', desc: '춤으로 사람의 마음을 움직인다. 평판과 연애에 능하다.', agi: 4, mp: 8, passive: '매혹', skill: '한 곡의 춤' },
    herbalist: { name: '약초꾼', desc: '풀을 알아보고 약을 만든다. 채집과 치료에 능하다.', hp: 8, mp: 8, passive: '약초', skill: '풀의 노래' },
    elementalist: { name: '정령사', desc: '불·물·바람의 정령과 계약한다. 속성 비술이 강하다.', mp: 26, atk: 3, passive: '정령', skill: '정령 부르기' },
    navigator: { name: '항해사', desc: '별과 파도로 길을 읽는다. 항해와 해전에 능하다.', agi: 2, mp: 6, passive: '항해', skill: '별의 길' },
    lancer: { name: '창술사', desc: '창을 꽃처럼 휘두른다. 사거리와 연격에 능하다.', atk: 4, agi: 2, def: 1, passive: '창술', skill: '연속 찌르기' },
    martialist: { name: '무예가', desc: '맨손과 병장기를 가리지 않는다. 반격에 능하다.', hp: 12, atk: 3, agi: 3, def: 2, passive: '무예', skill: '되받아치기' },
    horsearcher: { name: '궁기병', desc: '말 위에서 쏜다. 이동하며 공격한다.', atk: 3, agi: 4, passive: '기마', skill: '달리며 쏘기' },
    sorcerer: { name: '마도사', desc: '비술을 학문으로 다룬다. 약점을 꿰뚫는다.', mp: 24, atk: 3, passive: '마도', skill: '약점 간파' },
    beastmaster: { name: '사육사', desc: '짐승과 몬스터를 기른다. 육성이 빠르다.', hp: 10, agi: 2, passive: '사육', skill: '채찍과 먹이' },
    architect: { name: '건축가', desc: '성을 짓고 병기를 설계한다. 건설과 기술에 능하다.', def: 2, passive: '건축', skill: '설계도' },
    smuggler: { name: '밀수꾼', desc: '세금 없이 물건을 옮긴다. 값과 은밀함에 밝다.', agi: 3, passive: '밀수', skill: '숨은 길' },
    assassin: { name: '암살자', desc: '한 번에 끝낸다. 급소와 은밀함에 능하다.', atk: 5, agi: 4, def: -1, passive: '암살', skill: '그림자 일격' },
    mercenary: { name: '용병', desc: '계약대로 싸운다. 무리와 계약에 능하다.', atk: 3, def: 3, hp: 12, passive: '계약', skill: '계약 이행' },
    gladiator: { name: '검투사', desc: '관중을 위해 싸운다. 일대일에 강하다.', atk: 5, def: 2, hp: 10, passive: '검투', skill: '관중의 함성' },
    witchdoctor: { name: '주술사', desc: '저주와 부적으로 싸운다. 상태 이상에 능하다.', mp: 18, atk: 2, passive: '주술', skill: '저주 걸기' },
    shieldman: { name: '방패병', desc: '방패로 앞을 막는다. 지휘와 방어에 능하다.', hp: 24, def: 6, agi: -1, passive: '방패', skill: '방패벽' },
    boatman: { name: '사공', desc: '강과 바다를 건넌다. 이동과 낚시에 능하다.', hp: 8, agi: 2, passive: '뱃길', skill: '노 젓기' },
    clown: { name: '광대', desc: '웃음으로 적을 흔든다. 평판과 사기에 능하다.', agi: 3, mp: 6, passive: '익살', skill: '우스개' },
    sailor: { name: '뱃사람', desc: '배 위에서 산다. 항해와 밧줄에 능하다.', hp: 10, def: 2, passive: '항해', skill: '밧줄 묶기' },
    gunner: { name: '포수', desc: '화약으로 쏜다. 해전과 공성에 능하다.', atk: 4, agi: 1, passive: '포술', skill: '포격' },
    veterinarian: { name: '수의사', desc: '짐승의 병을 고친다. 동물 회복과 육성에 능하다.', mp: 10, passive: '수의', skill: '짐승 치료' },
    butcher: { name: '도축사', desc: '짐승을 다룬다. 사냥 획득과 가공에 능하다.', atk: 2, hp: 10, passive: '도축', skill: '정확한 칼' },
    scribe: { name: '서기관', desc: '기록하고 계산한다. 의뢰 보상과 평판에 능하다.', mp: 6, passive: '기록', skill: '장부 정리' },
    judge: { name: '판관', desc: '법과 질서로 다스린다. 민심과 치안에 능하다.', mp: 6, def: 1, passive: '판결', skill: '판결' }
  };
  for (var id in ADD) JOBS[id] = { id: id }.constructor === Object ? Object.assign({ id: id }, ADD[id]) : ADD[id];

  var TIERS = {
    warrior: ['들싸움꾼', '창잡이', '전사', '전장의 노병', '백전의 대가'],
    swordsman: ['검을 쥔 아이', '견습 검객', '검객', '검의 달인', '검성'],
    spearman: ['막대기병', '창병', '창술병', '창의 달인', '창왕'],
    archer: ['돌팔매', '사냥꾼 궁수', '궁수', '백발백중', '신궁'],
    mage: ['비술 견습', '마법사', '비술사', '대마법사', '비술의 대가'],
    priest: ['신전 시종', '사제', '빛의 사제', '대사제', '성자의 길'],
    hero_thief: [], thief: ['좀도둑', '밤손님', '도둑', '대도', '전설의 도둑'],
    merchant: ['행상', '상인', '상단원', '거상', '은빛 저울'],
    smith: ['쇠 두드리는 아이', '대장장이', '숙련 대장장이', '대장장이 대가', '쇠의 주인'],
    cook: ['부엌 조수', '요리사', '숙련 요리사', '궁정 요리사', '맛의 대가'],
    farmer: ['밭지기', '농부', '숙련 농부', '황무지 개척자', '땅의 주인'],
    shepherd: ['풀지기', '목동', '숙련 목동', '목장 주인', '가축의 벗'],
    hunter: ['덫 놓는 아이', '사냥꾼', '숙련 사냥꾼', '추적의 달인', '산의 주인'],
    alchemist: ['약병 조수', '연금술사', '숙련 연금술사', '배합의 달인', '현자의 길'],
    bard: ['떠돌이 노래꾼', '음유시인', '이야기꾼', '노래의 달인', '이름을 남긴 자'],
    miner: ['돌 깨는 아이', '광부', '숙련 광부', '광맥의 달인', '땅속의 눈'],
    fisher: ['낚싯대 아이', '어부', '숙련 어부', '바다의 달인', '물의 벗'],
    shaman: ['부적 조수', '술사', '숙련 술사', '영혼의 달인', '굴복의 대가'],
    knight: ['종자', '기사', '기사단장', '왕의 기사', '기사도의 끝'],
    healer: ['싸매는 아이', '치유사', '숙련 치유사', '생명의 손', '삶의 대가'],
    wanderer: ['길손', '유랑자', '떠돌이', '먼 길의 달인', '끝을 본 자'],
    paladin: ['빛의 종자', '성기사', '성기사단원', '빛의 수호자', '맹세의 끝'],
    warlock: ['계약 견습', '흑마법사', '어둠의 계약자', '심연의 목소리', '대가를 치른 자'],
    necromancer: ['해골 조수', '사령술사', '망자의 부리는 자', '죽음의 서기', '뼈의 왕'],
    barbarian: ['들야만인', '바바리안', '분노의 전사', '광폭의 달인', '폭풍의 아들'],
    monk: ['동자승', '수도승', '무승', '내공의 달인', '깨달은 자'],
    pirate: ['갑판 닦는 아이', '해적', '해적단원', '바다의 늑대', '해적왕'],
    dancer: ['춤 배우는 아이', '무희', '무대의 별', '춤의 달인', '한 곡의 전설'],
    herbalist: ['풀 뽑는 아이', '약초꾼', '숙련 약초꾼', '약초의 달인', '풀의 대가'],
    elementalist: ['정령의 아이', '정령사', '속성의 계약자', '정령의 벗', '네 바람의 주인'],
    navigator: ['뱃머리 견습', '항해사', '숙련 항해사', '별의 길잡이', '바다의 지도'],
    lancer: ['작대기병', '창술사', '창의 무희', '연격의 달인', '창의 끝'],
    martialist: ['품배우', '무예가', '무예의 달인', '되받는 자', '무의 경지'],
    horsearcher: ['말지기', '궁기병', '달리는 궁수', '기마의 달인', '바람의 화살'],
    sorcerer: ['책 읽는 아이', '마도사', '숙련 마도사', '약점의 눈', '마도의 정점'],
    beastmaster: ['우리지기', '사육사', '숙련 사육사', '짐승의 벗', '무리의 주인'],
    architect: ['돌 나르는 아이', '건축가', '숙련 건축가', '성의 설계자', '도시의 손'],
    smuggler: ['짐꾼', '밀수꾼', '숙련 밀수꾼', '그림자 상인', '세금 없는 길'],
    assassin: ['칼 숨기는 아이', '암살자', '그림자', '소리 없는 칼', '이름 없는 끝'],
    mercenary: ['품팔이', '용병', '숙련 용병', '계약의 달인', '무리의 기둥'],
    gladiator: ['모래밭 견습', '검투사', '투기장의 별', '무패의 검투사', '관중의 왕'],
    witchdoctor: ['부적 만드는 아이', '주술사', '숙련 주술사', '저주의 달인', '영혼의 목소리'],
    shieldman: ['방패 든 아이', '방패병', '숙련 방패병', '철벽', '막아서는 자'],
    boatman: ['노 젓는 아이', '사공', '숙련 사공', '뱃길의 달인', '강의 주인'],
    clown: ['구경꾼', '광대', '무대의 광대', '웃음의 달인', '이야기의 왕'],
    sailor: ['갑판 소년', '뱃사람', '숙련 뱃사람', '돛의 달인', '바다의 아들'],
    gunner: ['화약 조수', '포수', '숙련 포수', '포격의 달인', '불의 사수'],
    veterinarian: ['동물 돌보미', '수의사', '숙련 수의사', '짐승의 의사', '생명의 손'],
    butcher: ['칼잡이', '도축사', '숙련 도축사', '정확한 칼', '고기의 대가'],
    scribe: ['글 쓰는 아이', '서기관', '숙련 서기관', '장부의 달인', '기록의 수호자'],
    judge: ['법을 배우는 아이', '판관', '숙련 판관', '정의의 눈', '저울의 주인']
  };
  delete TIERS.hero_thief;

  /* 단계 이름: 직업마다 5개. 없으면 공통. */
  var COMMON = ['견습', '보통', '숙련', '달인', '대가'];
  function tierName(job, i) { var t = TIERS[job]; return (t && t[i]) || COMMON[i]; }

  /* 전용 기술: [이름, 종류, 값, 마력, 필요한 단계] — 종류 power/heal/shield/freeze/hits/pierce/cure/drain/buff */
  var SK = {
    paladin: [['빛의 맹세', 'shield', 3, 8, 0], ['성광 베기', 'power', 1.4, 9, 0], ['수호의 벽', 'shield', 4, 14, 2], ['심판의 빛', 'pierce', 1.9, 18, 3], ['빛의 부활', 'heal', 90, 26, 4]],
    warlock: [['어둠의 손', 'power', 1.5, 8, 0], ['영혼 빼앗기', 'drain', 1.2, 12, 1], ['저주의 응시', 'freeze', .9, 10, 2], ['심연의 불꽃', 'power', 2.2, 20, 3], ['계약의 대가', 'pierce', 2.6, 30, 4]],
    necromancer: [['뼈 부르기', 'power', 1.1, 7, 0], ['망자의 손', 'freeze', 1, 12, 1], ['시체 폭발', 'power', 1.7, 16, 2], ['죽음의 서기', 'heal', 60, 20, 3], ['뼈의 왕', 'power', 2.8, 32, 4]],
    barbarian: [['광폭', 'power', 1.6, 6, 0], ['짓밟기', 'hits', .8, 8, 1], ['분노의 함성', 'buff', 4, 10, 2], ['머리 부수기', 'power', 2.1, 15, 3], ['폭풍의 일격', 'pierce', 2.7, 26, 4]],
    monk: [['정권', 'hits', .85, 4, 0], ['내공 호흡', 'heal', 45, 8, 1], ['되받아치기', 'power', 1.5, 10, 2], ['백열권', 'hits', 1.1, 16, 3], ['깨달음', 'heal', 120, 24, 4]],
    pirate: [['등선', 'power', 1.3, 6, 0], ['곡도 베기', 'hits', .9, 9, 1], ['약탈의 함성', 'buff', 3, 10, 2], ['화약통', 'power', 2, 18, 3], ['해적왕의 일격', 'power', 2.8, 28, 4]],
    dancer: [['한 곡의 춤', 'freeze', .8, 7, 0], ['매혹의 발걸음', 'buff', 4, 10, 1], ['회오리 춤', 'hits', .8, 12, 2], ['무대의 별', 'heal', 55, 16, 3], ['전설의 한 곡', 'power', 2.4, 26, 4]],
    herbalist: [['풀의 노래', 'heal', 35, 5, 0], ['독 풀기', 'cure', 1, 6, 1], ['약초 던지기', 'power', 1.2, 8, 2], ['만병의 잎', 'heal', 80, 15, 3], ['풀의 대가', 'heal', 140, 22, 4]],
    elementalist: [['정령 부르기', 'power', 1.4, 8, 0], ['불의 정령', 'power', 1.7, 12, 1], ['얼음 정령', 'freeze', 1, 14, 2], ['바람의 정령', 'hits', 1, 16, 3], ['네 바람', 'pierce', 2.6, 28, 4]],
    navigator: [['별의 길', 'buff', 3, 6, 0], ['파도 읽기', 'shield', 2, 8, 1], ['뱃머리 돌리기', 'power', 1.4, 10, 2], ['폭풍의 눈', 'freeze', 1, 16, 3], ['바다의 지도', 'heal', 90, 24, 4]],
    lancer: [['연속 찌르기', 'hits', .8, 5, 0], ['관통 창', 'pierce', 1.5, 10, 1], ['창의 춤', 'hits', .95, 14, 2], ['백보 찌르기', 'power', 2, 18, 3], ['창의 끝', 'pierce', 2.7, 26, 4]],
    martialist: [['되받아치기', 'power', 1.3, 6, 0], ['발걸음', 'buff', 3, 8, 1], ['연환타', 'hits', .9, 11, 2], ['무예의 극', 'power', 2.1, 18, 3], ['무의 경지', 'pierce', 2.6, 26, 4]],
    horsearcher: [['달리며 쏘기', 'hits', .85, 5, 0], ['말발굽', 'power', 1.4, 8, 1], ['먼 과녁', 'pierce', 1.6, 12, 2], ['바람의 화살', 'hits', 1, 16, 3], ['기마의 정점', 'power', 2.6, 26, 4]],
    sorcerer: [['약점 간파', 'pierce', 1.5, 7, 0], ['비술 폭발', 'power', 1.7, 12, 1], ['주문 되풀이', 'hits', .9, 13, 2], ['대마도의 불', 'power', 2.2, 19, 3], ['마도의 정점', 'pierce', 2.8, 30, 4]],
    beastmaster: [['채찍과 먹이', 'power', 1.2, 6, 0], ['짐승 부르기', 'hits', .8, 9, 1], ['길들이기', 'freeze', .9, 10, 2], ['무리의 습격', 'power', 1.9, 16, 3], ['무리의 주인', 'power', 2.5, 24, 4]],
    architect: [['설계도', 'shield', 3, 6, 0], ['가설 방벽', 'shield', 5, 12, 1], ['무너뜨리기', 'power', 1.6, 12, 2], ['성벽의 손', 'heal', 70, 18, 3], ['도시의 방패', 'shield', 8, 24, 4]],
    smuggler: [['숨은 길', 'buff', 3, 5, 0], ['소매치기', 'power', 1.2, 7, 1], ['연막', 'freeze', .7, 9, 2], ['밀수품 투척', 'power', 1.8, 15, 3], ['세금 없는 칼', 'pierce', 2.5, 24, 4]],
    assassin: [['그림자 일격', 'pierce', 1.7, 7, 0], ['급소', 'power', 1.9, 12, 1], ['소리 없는 발', 'buff', 4, 9, 2], ['목숨값', 'pierce', 2.6, 20, 3], ['이름 없는 끝', 'pierce', 3.2, 30, 4]],
    mercenary: [['계약 이행', 'power', 1.3, 6, 0], ['전장의 셈', 'buff', 3, 9, 1], ['방패 밀치기', 'power', 1.6, 11, 2], ['품값 받기', 'heal', 60, 16, 3], ['무리의 기둥', 'power', 2.5, 26, 4]],
    gladiator: [['관중의 함성', 'buff', 4, 6, 0], ['모래 뿌리기', 'freeze', .8, 8, 1], ['연속 베기', 'hits', .9, 12, 2], ['일대일', 'pierce', 2.2, 18, 3], ['관중의 왕', 'power', 2.8, 27, 4]],
    witchdoctor: [['저주 걸기', 'freeze', .9, 6, 0], ['독 부리기', 'power', 1.3, 9, 1], ['부적 붙이기', 'shield', 3, 10, 2], ['영혼의 외침', 'power', 1.9, 16, 3], ['대저주', 'pierce', 2.5, 26, 4]],
    shieldman: [['방패벽', 'shield', 4, 5, 0], ['밀치기', 'power', 1.2, 8, 1], ['철벽', 'shield', 6, 13, 2], ['막아서기', 'heal', 70, 16, 3], ['막아서는 자', 'shield', 10, 24, 4]],
    boatman: [['노 젓기', 'power', 1.2, 4, 0], ['뱃길 읽기', 'buff', 3, 7, 1], ['닻 내리기', 'freeze', .9, 10, 2], ['급류 타기', 'hits', .95, 14, 3], ['강의 주인', 'power', 2.4, 22, 4]],
    clown: [['우스개', 'freeze', .7, 5, 0], ['재주 넘기', 'buff', 3, 7, 1], ['풍선 터뜨리기', 'hits', .85, 10, 2], ['관객 부르기', 'heal', 60, 14, 3], ['이야기의 왕', 'power', 2.4, 22, 4]],
    sailor: [['밧줄 묶기', 'freeze', .8, 5, 0], ['돛 올리기', 'buff', 3, 7, 1], ['갑판 싸움', 'power', 1.5, 10, 2], ['닻 사슬', 'power', 1.9, 15, 3], ['바다의 아들', 'power', 2.5, 24, 4]],
    gunner: [['포격', 'power', 1.7, 8, 0], ['화약 연기', 'freeze', .9, 9, 1], ['연발 사격', 'hits', .8, 12, 2], ['성벽 부수기', 'pierce', 2.1, 17, 3], ['불의 사수', 'pierce', 2.9, 28, 4]],
    veterinarian: [['짐승 치료', 'heal', 40, 5, 0], ['진정시키기', 'freeze', .8, 8, 1], ['주사', 'power', 1.3, 9, 2], ['생명의 손', 'heal', 100, 18, 3], ['짐승의 벗', 'heal', 150, 26, 4]],
    butcher: [['정확한 칼', 'power', 1.5, 5, 0], ['뼈 가르기', 'pierce', 1.6, 10, 1], ['고기 던지기', 'hits', .8, 9, 2], ['도축의 손', 'power', 2.1, 16, 3], ['고기의 대가', 'pierce', 2.6, 25, 4]],
    scribe: [['장부 정리', 'buff', 3, 4, 0], ['기록 열람', 'shield', 2, 6, 1], ['문장 베기', 'power', 1.3, 8, 2], ['계약의 문장', 'power', 1.9, 14, 3], ['기록의 수호자', 'heal', 90, 22, 4]],
    judge: [['판결', 'power', 1.4, 6, 0], ['질서', 'buff', 4, 8, 1], ['선고', 'freeze', 1, 11, 2], ['정의의 눈', 'pierce', 1.9, 16, 3], ['저울의 주인', 'pierce', 2.6, 25, 4]]
  };

  /* 전용 의뢰 */
  var JQ = {
    paladin: ['빛의 맹세를 지켜라', 'kill', 'ashknight', 3, '성기사단이 재의 기사를 막아 달라 한다.', { gold: 180, exp: 120 }],
    warlock: ['금지된 계약서를 찾아라', 'gather', 'rune', 2, '어둠의 계약서 조각이 유적에 있다.', { gold: 200, exp: 140 }],
    necromancer: ['뼛가루를 모아라', 'gather', 'boneash', 6, '망자를 부리려면 뼛가루가 필요하다.', { gold: 150, exp: 110 }],
    barbarian: ['멧돼지를 사냥하라', 'hunt', 'boar', 3, '분노를 달랠 싸움이 필요하다.', { gold: 120, exp: 100 }],
    monk: ['마음을 다스려라', 'gather', 'moonflower', 3, '수도승이 명상에 쓸 꽃을 청한다.', { gold: 110, exp: 90 }],
    pirate: ['해적을 쫓아라', 'kill', 'pirate', 4, '바다의 늑대가 항로를 막는다.', { gold: 220, exp: 160 }],
    dancer: ['축제에서 춤을 춰라', 'gather', 'honey', 3, '축제에 쓸 꿀을 구해 오라.', { gold: 90, exp: 80 }],
    herbalist: ['약초를 길러라', 'gather', 'herb', 8, '약초꾼의 밭이 비었다.', { gold: 100, exp: 80 }],
    elementalist: ['정령의 돌을 찾아라', 'gather', 'crystal', 3, '정령과 계약할 수정이 필요하다.', { gold: 170, exp: 130 }],
    navigator: ['길을 밝혀라', 'gather', 'stariron', 2, '별의 길을 잇는 별철이 필요하다.', { gold: 190, exp: 150 }],
    lancer: ['창술 시험을 치러라', 'kill', 'lizard', 3, '창술사가 실력을 시험하려 한다.', { gold: 140, exp: 110 }],
    martialist: ['맨손으로 이겨라', 'kill', 'stonewolf', 2, '무예가의 시험은 무기 없이 치른다.', { gold: 150, exp: 120 }],
    horsearcher: ['달리는 사냥감을 맞혀라', 'hunt', 'deer', 4, '기마 사냥 시험이다.', { gold: 130, exp: 100 }],
    sorcerer: ['옛 문자를 읽어라', 'gather', 'rune', 3, '마도사가 옛 문자의 뜻을 푼다.', { gold: 210, exp: 170 }],
    beastmaster: ['야생 동물을 길들여라', 'tame', 'fox', 1, '사육사가 짐승을 맡아 달라 한다.', { gold: 160, exp: 130 }],
    architect: ['성을 설계하라', 'gather', 'stone', 10, '건축가가 성벽 재료를 모은다.', { gold: 180, exp: 120 }],
    smuggler: ['몰래 물건을 옮겨라', 'gather', 'salt', 6, '밤배에 실을 소금이 필요하다.', { gold: 200, exp: 140 }],
    assassin: ['표적을 처리하라', 'kill', 'smuggler', 3, '어느 의뢰인이 조용한 일을 맡겼다.', { gold: 260, exp: 200 }],
    mercenary: ['한 계약을 끝내라', 'kill', 'bandit', 4, '용병단 이력에 계약 하나를 더한다.', { gold: 190, exp: 150 }],
    gladiator: ['투기장에서 이겨라', 'kill', 'warlord', 1, '관중이 검투사의 다음 상대를 기다린다.', { gold: 300, exp: 240 }],
    witchdoctor: ['저주를 풀어라', 'gather', 'viperleaf', 4, '저주받은 자가 독초를 찾는다.', { gold: 120, exp: 90 }],
    shieldman: ['성문을 막아라', 'kill', 'fortressguard', 3, '방패병이 성문을 지킨다.', { gold: 170, exp: 130 }],
    boatman: ['뱃길을 열어라', 'gather', 'driftwood', 6, '사공이 배를 고칠 나무를 찾는다.', { gold: 100, exp: 80 }],
    clown: ['사람들을 웃겨라', 'gather', 'berry', 5, '광대가 축제에 쓸 열매를 찾는다.', { gold: 90, exp: 70 }],
    sailor: ['돛을 고쳐라', 'gather', 'silk', 4, '뱃사람이 돛을 깁는다.', { gold: 120, exp: 90 }],
    gunner: ['성을 부숴라', 'kill', 'golem', 2, '포수가 공성 시험을 한다.', { gold: 210, exp: 160 }],
    veterinarian: ['다친 짐승을 고쳐라', 'gather', 'herb', 6, '수의사가 약초를 청한다.', { gold: 110, exp: 90 }],
    butcher: ['고기를 마련하라', 'hunt', 'elk', 2, '도축사가 겨울 고기를 준비한다.', { gold: 130, exp: 100 }],
    scribe: ['기록을 정리하라', 'gather', 'silverleaf', 3, '서기관이 잉크를 만들 잎을 찾는다.', { gold: 100, exp: 80 }],
    judge: ['도적을 심문하라', 'kill', 'bandit', 3, '판관이 사건을 마무리한다.', { gold: 160, exp: 120 }]
  };
  var QREW = { paladin: {}, };

  /* 등록: 기술·의뢰·단계 이름 */
  window.JOB_TIER_NAME = tierName;
  window.JOB_SKILLS_OF = function (job) {
    var def = SK[job]; if (!def) return [];
    var out = [];
    def.forEach(function (d, i) {
      var sid = 'js_' + job + '_' + i;
      if (!SKILLS[sid]) {
        var o = { id: sid, name: d[0], mp: d[3], kind: '직업', desc: d[0] + ' — ' + JOBS[job].name + ' 전용 기술.' };
        if (d[1] === 'power') { o.power = d[2]; }
        else if (d[1] === 'pierce') { o.power = d[2]; o.pierce = 1; }
        else if (d[1] === 'hits') { o.power = d[2]; o.hits = 2; }
        else if (d[1] === 'heal') { o.heal = d[2]; }
        else if (d[1] === 'shield') { o.shield = d[2]; }
        else if (d[1] === 'freeze') { o.power = d[2]; o.freeze = 1; }
        else if (d[1] === 'cure') { o.cure = 1; o.heal = 20; }
        else if (d[1] === 'drain') { o.power = d[2]; o.drain = 1; }
        else if (d[1] === 'buff') { o.power = 1; o.buff = { atk: d[2] }; }
        SKILLS[sid] = o;
      }
      out.push({ id: sid, tier: d[4] });
    });
    return out;
  };
  window.JOB_QUESTS = JQ;
  Object.keys(JQ).forEach(function (job) {
    var q = JQ[job];
    QUESTS['jq_' + job] = { id: 'jq_' + job, name: '[' + JOBS[job].name + '] ' + q[0], giver: JOBS[job].name, type: q[1], target: q[2], count: q[3], desc: q[4], reward: q[5] };
  });
  /* 직업 기술 목록을 기존 JOB_SKILLS에 합친다 (숙련 단계에서 열림) */
  Object.keys(SK).forEach(function (job) {
    JOB_SKILLS[job] = JOB_SKILLS[job] || [];
  });
  window.jobSkillDefs = function (job) { return JOB_SKILLS_OF(job); };
  window.grantJobSkills = function (job) {
    var list = JOB_SKILLS_OF(job), rank = jobRankIdx(job), got = 0;
    list.forEach(function (s) { if (rank >= s.tier) { if (G.skills.indexOf(s.id) < 0) { G.skills.push(s.id); got++; } } });
    return got;
  };
})();
