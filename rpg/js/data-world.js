/* ── 세계: 몬스터·지역·동물·노예 ───────────────── */
function M(id, name, lv, hp, atk, def, agi, exp, gold, extra) {
  var o = { id: id, name: name, lv: lv, hp: hp, atk: atk, def: def, agi: agi, exp: exp, gold: gold, moves: [], drops: [], capturable: true, rank: '일반', art: 'slime' };
  if (extra) for (var k in extra) o[k] = extra[k];
  MON[id] = o; return o;
}
var ATK = function (n, m) { return { n: n, t: 'atk', m: m || 1 }; };
var HVY = function (n, m) { return { n: n, t: 'heavy', m: m || 1.7 }; };
var PSN = function (n) { return { n: n, t: 'poison', m: .7 }; };
var FRZ = function (n) { return { n: n, t: 'freeze', m: .8 }; };
var BRN = function (n) { return { n: n, t: 'burn', m: .9 }; };
var MAG = function (n, m) { return { n: n, t: 'magic', m: m || 1.3 }; };
var DFN = function (n) { return { n: n, t: 'def', m: 0 }; };
var SUM = function (n) { return { n: n, t: 'summon', m: 0 }; };
var HEAL = function (n) { return { n: n, t: 'heal', m: 0 }; };

/* ── 일반·강적 ─────────────────────────────── */
M('wolf', '들늑대', 2, 34, 7, 2, 8, 12, 6, { art: 'wolf', drops: [['leather', 1, 70], ['meat', 1, 50]], moves: [ATK('물어뜯기'), { n: '할퀴기', t: 'atk', m: .75, hits: 2 }] });
M('bat', '안개 박쥐', 2, 26, 6, 1, 12, 10, 5, { art: 'bat', drops: [['leather', 1, 40]], moves: [ATK('깨물기', .9), { n: '날갯짓', t: 'atk', m: .6, hits: 2 }] });
M('vine', '덩굴 골렘', 4, 62, 10, 6, 4, 22, 12, { art: 'golem', drops: [['wood', 2, 80], ['herb', 1, 40]], moves: [HVY('휘두르기'), ATK('덩굴 채찍')] });
M('boar', '멧돼지', 3, 46, 9, 3, 6, 16, 8, { art: 'boar', hunt: 1, drops: [['meat', 2, 90], ['leather', 1, 60]], moves: [HVY('들이받기', 1.5)] });
M('deer', '사슴', 3, 32, 6, 2, 12, 14, 6, { art: 'deer', hunt: 1, drops: [['meat', 2, 80], ['leather', 1, 50]], moves: [ATK('발굽 차기')] });
M('rabbit', '산토끼', 1, 18, 4, 1, 15, 8, 3, { art: 'rabbit', hunt: 1, drops: [['meat', 1, 70], ['leather', 1, 30]], moves: [ATK('몸통 박치기', .8)] });
M('duck', '들오리', 2, 24, 5, 1, 11, 10, 4, { art: 'bird', hunt: 1, drops: [['meat', 1, 60], ['feather', 1, 50]], moves: [ATK('부리 쪼기', .9)] });
M('fox', '들여우', 4, 30, 8, 2, 13, 18, 9, { art: 'fox', hunt: 1, drops: [['fur', 1, 60], ['meat', 1, 40]], moves: [ATK('물기', .9), ATK('꼬리 치기', .7)] });
M('pheasant', '꿩', 2, 20, 5, 1, 14, 9, 4, { art: 'bird', hunt: 1, drops: [['meat', 1, 60], ['feather', 1, 70]], moves: [ATK('부리 쪼기', .8)] });
M('elk', '큰사슴', 8, 70, 12, 5, 10, 34, 18, { art: 'deer', hunt: 1, drops: [['meat', 3, 90], ['horn', 1, 50]], moves: [HVY('뿔 들이받기', 1.5)] });
M('seal', '물개', 6, 48, 8, 4, 9, 20, 10, { art: 'seal', hunt: 1, drops: [['fur', 1, 60], ['fish', 1, 50]], moves: [ATK('몸통 박치기')] });
M('skeleton', '뼈 해골병', 6, 54, 11, 6, 6, 26, 14, { art: 'skeleton', drops: [['bone', 1, 60], ['boneash', 1, 40]], moves: [ATK('뼈 검', 1.1), DFN('낡은 방패')] });
M('centipede', '무덤 지네', 6, 48, 9, 3, 10, 24, 12, { art: 'bug', drops: [['boneash', 1, 40], ['silk', 1, 30]], moves: [PSN('독니')] });
M('wraith', '망자의 그림자', 8, 70, 13, 5, 9, 34, 20, { art: 'ghost', drops: [['boneash', 2, 60], ['ghostwater', 1, 20]], moves: [MAG('빙의', 1.2), FRZ('한기')] });
M('tombcat', '무덤 고양이', 7, 44, 12, 3, 14, 28, 14, { art: 'cat', drops: [['bone', 1, 50], ['silk', 1, 40]], moves: [ATK('할퀴기', .8), PSN('독 발톱')] });
M('snake', '바다 뱀', 9, 66, 12, 4, 9, 30, 16, { art: 'snake', drops: [['fish', 2, 70], ['snakeskin', 1, 40]], moves: [PSN('독 분사'), ATK('몸통 박치기', 1.1)] });
M('smuggler', '밀수업자', 10, 72, 14, 5, 8, 34, 30, { art: 'human', drops: [['potion', 1, 40], ['salt', 2, 60]], moves: [ATK('단검'), ATK('모래 뿌리기', .6)] });
M('lizard', '바위 도마뱀', 12, 80, 15, 9, 7, 38, 18, { art: 'lizard', drops: [['thickleather', 1, 50], ['ore', 1, 40]], moves: [ATK('꼬리 채찍', 1.2), ATK('돌 던지기')] });
M('golem', '광석 골렘', 14, 130, 18, 14, 4, 60, 40, { art: 'golem', drops: [['ore', 2, 80], ['stone', 2, 70]], moves: [HVY('주먹 내려치기', 1.8), DFN('돌갑옷')] });
M('cavebat', '동굴 박쥐', 11, 60, 13, 3, 16, 32, 15, { art: 'bat', drops: [['silk', 1, 40], ['leather', 1, 40]], moves: [{ n: '무리 공격', t: 'atk', m: .6, hits: 3 }] });
M('mushroomman', '버섯 인간', 9, 66, 10, 8, 5, 30, 14, { art: 'shroom', drops: [['mushroom', 2, 80], ['herb', 1, 40]], moves: [PSN('포자'), ATK('머리 박치기')] });
M('treant', '나무 정령', 10, 110, 14, 10, 4, 44, 24, { art: 'treant', drops: [['hardwood', 2, 80], ['silverleaf', 1, 40]], moves: [HVY('가지 휘두르기', 1.6), DFN('껍질')] });
M('leech', '거머리', 8, 50, 8, 2, 6, 22, 9, { art: 'bug', drops: [['silk', 1, 40], ['viperleaf', 1, 30]], moves: [{ n: '흡혈', t: 'drain', m: .8 }] });
M('bogserpent', '수렁 뱀', 12, 96, 16, 7, 8, 46, 22, { art: 'snake', drops: [['snakeskin', 1, 60], ['viperleaf', 1, 40]], moves: [PSN('독 안개'), ATK('휘감기', 1.2)] });
M('frogman', '개구리 인간', 11, 84, 13, 6, 10, 40, 20, { art: 'frog', drops: [['silk', 1, 50], ['root', 2, 60]], moves: [ATK('창 찌르기'), { n: '긴 혀', t: 'atk', m: .9, hits: 2 }] });
M('coastcrab', '바위 게', 10, 88, 12, 12, 5, 34, 18, { art: 'crab', drops: [['crab', 2, 80], ['shell', 2, 70]], moves: [HVY('집게', 1.6)] });
M('siren', '바다 노래', 13, 78, 15, 5, 12, 48, 30, { art: 'siren', drops: [['shell', 2, 60], ['silk', 1, 40]], moves: [MAG('노랫소리', 1.2), FRZ('얼음 노래')] });
M('pirate', '해적', 13, 96, 17, 8, 9, 52, 45, { art: 'human', drops: [['potion2', 1, 30], ['salt', 3, 60]], moves: [ATK('곡도'), HVY('권총 개머리판', 1.4)] });
M('drowned', '물에 빠진 자', 14, 104, 16, 7, 7, 50, 24, { art: 'ghost', drops: [['ghostwater', 1, 40], ['seaweed', 2, 60]], moves: [FRZ('차가운 손'), PSN('물독')] });
M('ruinsentry', '유적 파수꾼', 15, 120, 18, 12, 8, 58, 34, { art: 'golem', drops: [['jade', 1, 20], ['stone', 2, 70]], moves: [HVY('석봉', 1.7), DFN('수호')] });
M('runegolem', '문자 골렘', 18, 170, 22, 16, 6, 90, 60, { art: 'golem', drops: [['rune', 1, 30], ['crystal', 1, 40]], moves: [MAG('문자 폭발', 1.4), HVY('주먹', 1.8)] });
M('cursedknight', '저주받은 기사', 19, 190, 24, 15, 10, 100, 70, { art: 'knight', drops: [['skeleton', 1, 0], ['ghostwater', 1, 40]], moves: [HVY('저주 검', 1.8), MAG('원혼', 1.2)] });
M('gargoyle', '가고일', 20, 160, 25, 18, 11, 105, 65, { art: 'gargoyle', drops: [['stone', 3, 70], ['obsidian', 1, 40]], moves: [HVY('돌주먹', 1.7), FRZ('돌의 시선')] });
M('fortressguard', '성채 수비병', 21, 170, 24, 18, 9, 95, 70, { art: 'human', drops: [['ironbar', 1, 40], ['potion2', 1, 30]], moves: [ATK('창', 1.1), DFN('방패벽')] });
M('blacksmith', '검은 대장장이', 22, 210, 28, 16, 10, 130, 90, { art: 'human', drops: [['steelbar', 1, 50], ['emberstone', 1, 20]], moves: [HVY('쇠망치', 1.9), BRN('불꽃')] });
M('icegolem', '얼음 골렘', 18, 180, 21, 15, 5, 85, 55, { art: 'golem', drops: [['iceflower', 2, 60], ['crystal', 1, 40]], moves: [FRZ('얼음 주먹', 1.2), HVY('내려치기', 1.8)] });
M('snowbear', '눈곰', 19, 220, 26, 12, 8, 110, 70, { art: 'bear', hunt: 1, drops: [['bearhide', 1, 70], ['meat', 3, 80]], moves: [HVY('앞발', 1.7), ATK('물기', 1.2)] });
M('windrider', '바람 기수', 22, 150, 26, 11, 18, 115, 80, { art: 'human', drops: [['feather', 3, 60], ['ashwood', 1, 40]], moves: [{ n: '연속 찌르기', t: 'atk', m: .7, hits: 3 }, HVY('돌진', 1.5)] });
M('cinderhound', '잿불 사냥개', 24, 180, 28, 12, 14, 120, 75, { art: 'wolf', drops: [['ashdust', 1, 40], ['fang', 1, 50]], moves: [BRN('불 이빨'), HVY('달려들기', 1.6)] });
M('ashwisp', '재불꽃', 23, 130, 27, 8, 13, 105, 60, { art: 'wisp', drops: [['ashdust', 1, 50], ['emberstone', 1, 15]], moves: [BRN('불티', 1.1), MAG('재의 불길', 1.3)] });
M('flamepriest', '불의 사제', 26, 230, 30, 16, 11, 160, 110, { art: 'mask', drops: [['ashdust', 2, 60], ['phoenixdown', 1, 8]], moves: [BRN('불의 기도', 1.3), HEAL('재의 축복'), MAG('불기둥', 1.5)] });
M('stonewolf', '돌 늑대', 13, 92, 16, 12, 9, 45, 22, { art: 'wolf', drops: [['stone', 2, 70], ['ore', 1, 40]], moves: [HVY('돌니', 1.5)] });
M('bonedragon', '뼈 용', 28, 520, 34, 20, 12, 380, 300, { art: 'dragon', rank: '강적', capRank: 2, drops: [['dragonscale', 1, 30], ['boneash', 5, 100]], moves: [BRN('불 숨결', 1.5), HVY('꼬리', 1.8), MAG('망자의 포효', 1.3)] });
M('bogwitch', '늪 마녀', 16, 140, 18, 9, 11, 70, 45, { art: 'witch', drops: [['ghostwater', 1, 40], ['viperleaf', 2, 60]], moves: [PSN('독 저주'), MAG('늪의 손', 1.4), HEAL('늪의 축복')] });

/* ── 우두머리 ─────────────────────────────── */
M('bonesir', '뼈 대공', 10, 260, 17, 9, 8, 160, 120, { art: 'knight', rank: '중간 우두머리', capRank: 2, drops: [['boneash', 4, 100], ['silver', 2, 80]], moves: [HVY('뼈 창', 1.8), SUM('망자 소환'), ATK('저주의 검', 1.2)] });
M('leviathan', '항구의 이무기', 12, 340, 20, 10, 9, 220, 200, { art: 'serpent', rank: '중간 우두머리', capturable: false, drops: [['snakeskin', 3, 100], ['silver', 2, 90]], moves: [HVY('물기둥', 1.9), PSN('독 안개'), ATK('휘감기', 1.3)] });
M('golemking', '광석 골렘 왕', 16, 420, 24, 16, 5, 300, 260, { art: 'golem', rank: '중간 우두머리', capturable: false, drops: [['stariron', 1, 50], ['heartstone', 1, 40]], moves: [HVY('대지 강타', 2), MAG('광맥 폭발', 1.3), DFN('돌벽')] });
M('snowqueen', '서리 여왕', 20, 520, 27, 15, 13, 420, 380, { art: 'queen', rank: '중간 우두머리', capturable: false, drops: [['iceflower', 5, 100], ['stardust', 2, 60]], moves: [FRZ('얼음 감옥', 1.2), MAG('눈보라', 1.5), HVY('서리 창', 1.9)] });
M('lakeeye', '호수의 눈', 21, 600, 29, 16, 12, 480, 420, { art: 'eye', rank: '중간 우두머리', capturable: false, drops: [['moonflower', 4, 100], ['moontear', 1, 60]], moves: [{ n: '응시', t: 'fear', m: 0 }, MAG('검은 물결', 1.6), { n: '촉수', t: 'atk', m: 1.3, hits: 2 }] });
M('apostle', '재의 사도', 27, 700, 34, 20, 14, 600, 500, { art: 'mask', rank: '우두머리', capturable: false, drops: [['ashdust', 4, 100], ['phoenixdown', 1, 20]], moves: [MAG('재의 손아귀', 1.7), BRN('불길', 1.2), SUM('부름')] });
M('kargon', '마왕 카르곤', 30, 1100, 40, 24, 15, 1200, 1000, { art: 'demon', rank: '우두머리', capturable: false, drops: [], moves: [HVY('잿불의 검', 2), MAG('불의 벽', 1.6), { n: '재의 눈', t: 'fear', m: 0 }, HEAL('회복의 불꽃')] });
M('guard', '왕도 경비병', 22, 140, 24, 14, 10, 70, 50, { art: 'human', drops: [['potion', 1, 50], ['ironbar', 1, 30]], moves: [ATK('창 찌르기', 1.1), HVY('방패 밀치기', 1.5)] });
M('ashknight', '재의 기사', 25, 200, 30, 18, 11, 110, 80, { art: 'knight', drops: [['ashdust', 1, 60], ['stariron', 1, 25]], moves: [HVY('재의 검', 1.8), BRN('불티', .9)] });
M('warlord', '전쟁 군주', 29, 800, 36, 22, 13, 700, 600, { art: 'knight', rank: '중간 우두머리', capturable: false, drops: [['stariron', 3, 80], ['platinum', 1, 40]], moves: [HVY('대검', 2), MAG('전장의 함성', 1.2), DFN('철벽')] });


M('bandit', '산적', 7, 70, 12, 5, 9, 30, 25, { art: 'human', drops: [['goldore', 1, 30], ['potion', 1, 40]], moves: [ATK('단검', 1.1), HVY('몽둥이', 1.5)] });
M('gravewarden', '무덤지기', 11, 110, 15, 10, 6, 48, 26, { art: 'skeleton', drops: [['bone', 2, 70], ['boneash', 1, 50]], moves: [HVY('삽', 1.6), DFN('흙벽')] });
M('frostgiant', '서리 거인', 21, 300, 30, 18, 5, 200, 140, { art: 'golem', rank: '강적', drops: [['iceflower', 2, 60], ['starmetal', 1, 20]], moves: [HVY('주먹', 1.9), FRZ('입김', 1.1)] });
M('firewisp', '불꽃 정령', 25, 160, 29, 10, 15, 140, 90, { art: 'wisp', drops: [['ashdust', 2, 60], ['emberstone', 1, 20]], moves: [BRN('불티', 1.2), MAG('불길', 1.4)] });

/* ── 사냥감 ───────────────────────────────── */
M('gosling', '바위 산양', 13, 92, 16, 10, 11, 46, 24, { art: 'goat', hunt: 1, drops: [['meat', 2, 80], ['horn', 1, 50]], moves: [HVY('뿔 들이받기', 1.6)] });
M('snowhare', '눈토끼', 15, 40, 8, 4, 16, 22, 8, { art: 'rabbit', hunt: 1, drops: [['meat', 1, 60], ['fur', 1, 40]], moves: [ATK('몸통 박치기', .8)] });

/* ── 지역 16곳 ─────────────────────────────── */
function R(id, name, sub, lv, art, extra) {
  var o = { id: id, name: name, sub: sub, lv: lv, art: art, mobs: [], strong: [], hunts: [], wild: [], gathers: {}, nightGathers: {}, shop: [], inn: 0, forge: 0, kitchen: 0, unlock: null, desc: '', fish: [] };
  if (extra) for (var k in extra) o[k] = extra[k];
  REG[id] = o; return o;
}
R('village', '안개 마을', '재가 내려앉은 고향', 1, 'village', {
  desc: '안개가 걷히지 않는 작은 마을. 여관 「잠든 고양이」의 불빛만이 밤을 견딘다.',
  mobs: ['wolf'], hunts: ['rabbit', 'pheasant'], wild: ['dog'], inn: 10, kitchen: 1,
  gathers: { herb: [['herb', 70], ['bitter', 30]], wood: [['wood', 80], ['pine', 20]], food: [['grain', 60], ['acorn', 40]] },
  nightGathers: { herb: [['herb', 45], ['moonflower', 20], ['bitter', 35]], wood: [['wood', 70], ['pine', 30]], food: [['grain', 50], ['acorn', 50]] },
  shop: ['bread', 'potion', 'herb', 'chain', 'c1', 'w2', 'rope', 'basket1'],
  fish: ['crucian', 'carp']
});
R('forest', '안개 숲', '나무 사이로 길이 사라진다', 3, 'forest', {
  desc: '짙은 안개가 나무마다 걸려 있다. 발밑에서 뿌리가 움직이는 소리가 난다.',
  mobs: ['wolf', 'bat', 'vine', 'mushroomman', 'treant', 'fox'], hunts: ['boar', 'deer', 'rabbit', 'pheasant'], wild: ['dog', 'cat'], inn: 0, kitchen: 1, unlock: 'rg_forest',
  gathers: { herb: [['herb', 55], ['bitter', 25], ['moonflower', 10], ['mandrake', 5], ['silverleaf', 5]], wood: [['wood', 50], ['hardwood', 25], ['oak', 15], ['pine', 10]], food: [['acorn', 45], ['berry', 30], ['mushroom', 25]] },
  nightGathers: { herb: [['moonflower', 40], ['herb', 30], ['mandrake', 15], ['bitter', 15]], wood: [['wood', 45], ['hardwood', 30], ['thornwood', 15], ['oak', 10]], food: [['mushroom', 45], ['berry', 30], ['acorn', 25]] },
  shop: ['potion', 'antidote', 'chain', 'leather', 'axe1', 'basket1'], fish: ['carp', 'eel']
});
R('tomb', '잊힌 무덤', '이름이 지워진 자들의 방', 6, 'tomb', {
  desc: '돌문마다 이름이 새겨져 있으나 모두 긁혀 있다. 촛농 냄새와 뼛가루 냄새가 섞여 있다.',
  mobs: ['skeleton', 'centipede', 'wraith', 'tombcat', 'cursedknight'], hunts: [], wild: [], inn: 0, unlock: 'rg_tomb',
  gathers: { herb: [['boneash', 45], ['bitter', 30], ['shadowmoss', 25]], ore: [['ore', 55], ['silver', 25], ['ghostwater', 10], ['jade', 10]] },
  nightGathers: { herb: [['boneash', 65], ['moonflower', 20], ['shadowmoss', 15]], ore: [['silver', 40], ['ghostwater', 30], ['jade', 20], ['ore', 10]] },
  shop: ['potion', 'antidote', 'seal', 'boneash', 'pick1'], fish: ['ghostfish']
});
R('tower', '성탑 터', '무너진 탑의 그늘', 8, 'tower', {
  desc: '작년에 마왕이 쓰러진 탑. 지금은 재만 남았는데, 재가 아직 따뜻하다.',
  mobs: ['bat', 'wraith', 'skeleton'], hunts: [], wild: [], inn: 0, unlock: 'rg_tower',
  gathers: { ore: [['ore', 45], ['silver', 30], ['ashstone', 15], ['boneash', 10]], herb: [['boneash', 40], ['herb', 40], ['ashweed', 20]] },
  shop: ['potion', 'seal'], fish: ['ghostfish']
});
R('port', '소금 항구', '파도가 소금을 남기는 곳', 9, 'port', {
  desc: '바닷바람에 소금기가 묻어 있다. 밀수선과 상선이 밤낮으로 드나든다.',
  mobs: ['snake', 'smuggler', 'coastcrab', 'pirate', 'drowned', 'siren'], hunts: ['duck', 'seal'], wild: ['hawk'], inn: 22, kitchen: 1, forge: 1, unlock: 'rg_port',
  gathers: { food: [['fish', 40], ['salt', 30], ['seaweed', 20], ['crab', 10]], wood: [['driftwood', 60], ['wood', 40]], herb: [['herb', 60], ['reed', 25], ['bitter', 15]] },
  nightGathers: { food: [['fish', 50], ['crab', 25], ['salt', 25]], herb: [['moonflower', 35], ['herb', 35], ['viperleaf', 30]] },
  shop: ['potion', 'potion2', 'mana', 'fish', 'salt', 'chain', 'seal', 'a1', 'w5', 'rod1'], fish: ['mackerel', 'sea bass', 'herring', 'tuna', 'shark']
});
R('canyon', '바위 협곡', '쇠와 돌만이 남은 골짜기', 12, 'canyon', {
  desc: '바람이 바위를 깎아 만든 좁은 길. 멀리 대장간의 쇠 두드리는 소리가 울린다.',
  mobs: ['lizard', 'golem', 'stonewolf', 'cavebat'], hunts: ['gosling'], wild: ['goat'], inn: 26, kitchen: 1, forge: 1, unlock: 'rg_canyon',
  gathers: { ore: [['ore', 45], ['silver', 25], ['coal', 15], ['tin', 10], ['stariron', 5]], wood: [['wood', 60], ['oak', 25], ['blackwood', 15]], stone: [['stone', 80], ['saltrock', 20]] },
  nightGathers: { ore: [['ore', 35], ['silver', 30], ['stariron', 15], ['heartstone', 5], ['coal', 15]], stone: [['stone', 70], ['obsidian', 30]] },
  shop: ['potion', 'potion2', 'ore', 'silver', 'chain', 'seal', 'brand', 'a2', 'w8', 'pick2'], fish: ['cavefish']
});
R('peaks', '얼음 봉우리', '숨이 얼어붙는 고갯길', 16, 'peaks', {
  desc: '눈이 바람에 날린다. 발자국이 곧 지워지니, 길을 아는 자만 넘는다.',
  mobs: ['frostwolf', 'icewisp', 'icegolem', 'snowbear'], hunts: ['snowhare'], wild: ['fox'], inn: 32, kitchen: 1, forge: 1, unlock: 'rg_peaks',
  gathers: { herb: [['iceflower', 35], ['snowroot', 25], ['manbyeong', 20], ['herb', 20]], ore: [['silver', 40], ['stariron', 35], ['crystal', 15], ['stardust', 10]], food: [['grain', 60], ['acorn', 40]] },
  nightGathers: { herb: [['iceflower', 45], ['moonflower', 25], ['snowroot', 20], ['manbyeong', 10]], ore: [['silver', 35], ['stariron', 40], ['stardust', 15], ['crystal', 10]] },
  shop: ['potion2', 'mana', 'iceflower', 'seal', 'a3', 'c4', 'a6'], fish: ['icefish', 'snowtrout']
});
R('lake', '검은 호수', '달이 비치지 않는 물', 19, 'lake', {
  desc: '호숫물이 잉크처럼 검다. 표면 아래에서 누군가 숨을 참고 있는 것 같다.',
  mobs: ['wraith', 'icewisp', 'drowned', 'bogserpent'], hunts: ['duck'], wild: ['cat'], inn: 0, unlock: 'rg_lake',
  gathers: { herb: [['moonflower', 40], ['iceflower', 20], ['lotus', 20], ['bitter', 20]], food: [['fish', 55], ['seaweed', 25], ['crab', 20]] },
  nightGathers: { herb: [['moonflower', 55], ['moontear', 10], ['lotus', 20], ['iceflower', 15]] },
  shop: ['potion2', 'mana', 'seal', 'brand', 'c2', 'c13'], fish: ['blackcarp', 'moonfish', 'lakeeel']
});
R('swamp', '수렁 늪', '발이 빠지는 땅', 10, 'swamp', {
  desc: '물과 흙이 구분되지 않는 땅. 어디를 디뎌도 물소리가 난다.',
  mobs: ['leech', 'frogman', 'bogserpent', 'bogwitch', 'mushroomman'], hunts: ['duck', 'seal'], wild: ['cat', 'boar'], inn: 0, unlock: 'rg_swamp',
  gathers: { herb: [['reed', 30], ['viperleaf', 25], ['shadowmoss', 25], ['lotus', 20]], wood: [['bamboo', 50], ['rootwood', 30], ['driftwood', 20]], food: [['fish', 40], ['crab', 30], ['seaweed', 30]] },
  nightGathers: { herb: [['shadowmoss', 35], ['viperleaf', 30], ['moonflower', 20], ['mandrake', 15]], food: [['fish', 50], ['crab', 50]] },
  shop: ['antidote', 'potion', 'rope', 'seal'], fish: ['swampfish', 'eel', 'catfish']
});
R('coast', '달빛 해안', '달이 물 위에 길을 놓는다', 13, 'coast', {
  desc: '은빛 모래가 밤마다 달빛을 받아 빛난다. 멀리 난파선의 돛대가 보인다.',
  mobs: ['coastcrab', 'siren', 'pirate', 'snake'], hunts: ['seal', 'duck'], wild: ['hawk'], inn: 20, kitchen: 1, unlock: 'rg_coast',
  gathers: { food: [['fish', 35], ['salt', 25], ['shell', 20], ['crab', 20]], wood: [['driftwood', 70], ['bamboo', 30]], ore: [['saltrock', 50], ['amber', 25], ['crystal', 25]] },
  nightGathers: { food: [['fish', 45], ['crab', 30], ['shell', 25]], ore: [['amber', 40], ['crystal', 35], ['saltrock', 25]] },
  shop: ['potion2', 'fish', 'salt', 'seal', 'silk'], fish: ['mackerel', 'tuna', 'shark', 'moonfish']
});
R('ruins', '옛 유적', '문자가 새겨진 돌', 17, 'ruins', {
  desc: '돌기둥마다 옛 문자가 새겨져 있다. 읽을 수 있는 사람은 이제 없다.',
  mobs: ['ruinsentry', 'runegolem', 'gargoyle', 'cursedknight'], hunts: [], wild: ['fox'], inn: 0, unlock: 'rg_ruins',
  gathers: { ore: [['jade', 30], ['crystal', 30], ['obsidian', 20], ['rune', 20]], herb: [['silverleaf', 40], ['mandrake', 30], ['moonflower', 30]] },
  nightGathers: { ore: [['rune', 40], ['jade', 35], ['crystal', 25]], herb: [['mandrake', 40], ['moonflower', 40], ['moontear', 20]] },
  shop: ['potion2', 'mana2', 'brand', 'c3'], fish: []
});
R('fortress', '검은 성채', '함락된 적 없는 성', 23, 'fortress', {
  desc: '성벽이 하늘을 가린다. 성문 위 깃발은 검은 재로 물들어 있다.',
  mobs: ['fortressguard', 'blacksmith', 'cinderhound', 'flamepriest', 'warlord'], hunts: [], wild: [], inn: 0, forge: 1, unlock: 'rg_fortress',
  gathers: { ore: [['ironflake', 30], ['platinum', 25], ['stariron', 25], ['ashstone', 20]], herb: [['ashweed', 40], ['firebloom', 30], ['mandrake', 30]] },
  shop: ['potion3', 'mana2', 'brand', 'a4', 'w13', 'c19'], fish: []
});
R('capital', '왕도 아르덴', '백 개의 탑이 있는 성', 21, 'capital', {
  desc: '돌길이 곧게 뻗고, 비술등이 밤을 밝힌다. 성벽 위의 깃발은 바람 한 점 없이도 흔들린다.',
  mobs: ['guard', 'warlord'], hunts: [], wild: [], inn: 40, kitchen: 1, forge: 1, unlock: 'rg_capital',
  gathers: { herb: [['herb', 50], ['bitter', 30], ['silverleaf', 20]], food: [['grain', 60], ['apple', 25], ['milk', 15]] },
  shop: ['potion2', 'potion3', 'mana2', 'seal', 'brand', 'a3', 'w12', 'c14', 'c17'], fish: []
});
R('plains', '잿불 평야', '불이 지나간 들', 24, 'plains', {
  desc: '풀은 검게 탔고, 바람에 재가 날린다. 멀리 신전의 첨탑이 붉게 서 있다.',
  mobs: ['ashknight', 'cinderhound', 'ashwisp', 'guard'], hunts: ['deer', 'boar'], wild: ['boar'], inn: 0, forge: 1, unlock: 'rg_plains',
  gathers: { herb: [['ashdust', 30], ['ashweed', 30], ['firebloom', 25], ['bitter', 15]], ore: [['obsidian', 30], ['stariron', 25], ['ashstone', 25], ['emberstone', 20]] },
  shop: ['potion2', 'mana', 'ashdust', 'brand', 'a4', 'a14'], fish: []
});
R('temple', '잿불 신전', '불이 꺼지지 않는 제단', 27, 'temple', {
  desc: '신전의 불은 천 년 동안 꺼진 적이 없다고 한다. 오늘 밤에도 붉다.',
  mobs: ['ashknight', 'apostle', 'flamepriest'], hunts: [], wild: [], inn: 0, unlock: 'rg_temple',
  gathers: { herb: [['ashdust', 55], ['phoenixdown', 15], ['firebloom', 30]], ore: [['emberstone', 40], ['stariron', 35], ['starmetal', 25]] },
  shop: ['potion3', 'mana2', 'brand'], fish: []
});
R('domain', '잿불 골짜기', '내가 세운 영지', 1, 'domain', {
  desc: '황폐한 골짜기에 세운 성벽. 사람과 병사, 짐승의 숨소리가 함께 울린다.',
  mobs: [], hunts: ['deer', 'boar'], wild: ['goat', 'boar'], inn: 0, kitchen: 1, forge: 1, unlock: 'rg_domain',
  gathers: { wood: [['wood', 60], ['hardwood', 25], ['oak', 15]], ore: [['ore', 55], ['silver', 30], ['coal', 15]], food: [['grain', 60], ['apple', 20], ['milk', 20]] },
  shop: ['potion2', 'mana', 'chain', 'seal', 'brand', 'a2'], fish: ['carp', 'catfish']
});

/* ── 동물 6종 ─────────────────────────────── */
function B(id, name, ability, desc, extra) {
  var o = { id: id, name: name, ability: ability, desc: desc, hp: 34, atk: 5, def: 3, agi: 8, food: 'meat', fav: 'cookedmeat', skill: '함께 공격' };
  if (extra) for (var k in extra) o[k] = extra[k];
  BEASTSP[id] = o; return o;
}
B('dog', '들개', '냄새 추적', '코가 밝다. 사냥감을 찾아내고 사냥 획득이 는다.', { hp: 38, atk: 7, def: 3, agi: 11, food: 'meat', fav: 'driedmeat', skill: '목덜미 물기' });
B('goat', '뿔산양', '산길 타기', '험한 산길도 걸어 넘는다.', { hp: 46, atk: 6, def: 6, agi: 7, food: 'grain', fav: 'herb', skill: '뿔 들이받기' });
B('hawk', '매', '먼 눈', '높이 떠서 사냥감과 길을 먼저 본다.', { hp: 30, atk: 6, def: 2, agi: 15, food: 'meat', fav: 'fish', skill: '급강하' });
B('boar', '멧돼지', '들이받기', '몸집이 크다. 전투에서 앞장선다.', { hp: 58, atk: 9, def: 6, agi: 5, food: 'acorn', fav: 'grain', skill: '들이받기' });
B('cat', '살쾡이', '은밀한 발', '발소리가 없다. 사냥과 도망에 능하다.', { hp: 34, atk: 8, def: 3, agi: 14, food: 'fish', fav: 'meat', skill: '은밀한 할퀴기' });
B('fox', '눈여우', '보물 찾기', '반짝이는 것을 찾아낸다. 채집물이 는다.', { hp: 32, atk: 5, def: 2, agi: 13, food: 'honey', fav: 'fish', skill: '눈보라 물기' });

/* ── 노예 종 ───────────────────────────────── */
function SL(id, name, rank, skill, desc, extra) {
  var o = { id: id, name: name, rank: rank, skill: skill, desc: desc, hp: 40, atk: 8, def: 3, skillPower: 1.1, elem: '물리' };
  if (extra) for (var k in extra) o[k] = extra[k];
  SLAVESP[id] = o; return o;
}
SL('wolf', '들늑대', '일반', '목덜미 물기', '빠르게 달려들어 목을 문다.', { hp: 38, atk: 9 });
SL('vine', '덩굴 골렘', '일반', '덩굴 채찍', '멀리서 덩굴을 뻗어 때린다.', { hp: 66, atk: 8, def: 6, skillPower: 1.2 });
SL('skeleton', '뼈 해골병', '일반', '뼈 창', '뼈로 만든 창을 던진다.', { hp: 48, atk: 10, def: 5, skillPower: 1.25 });
SL('centipede', '무덤 지네', '일반', '독침', '독을 찔러 넣어 중독시킨다.', { hp: 42, atk: 8, skillPower: .9, status: 'poison' });
SL('tombcat', '무덤 고양이', '일반', '독 발톱', '독이 묻은 발톱으로 할퀸다.', { hp: 40, atk: 10, skillPower: 1.1, status: 'poison' });
SL('wraith', '망자의 그림자', '강적', '한기', '몸을 얼려 움직이지 못하게 한다.', { hp: 58, atk: 12, skillPower: 1, status: 'freeze' });
SL('mushroomman', '버섯 인간', '일반', '포자', '독한 포자를 뿌린다.', { hp: 56, atk: 8, skillPower: .9, status: 'poison' });
SL('leech', '거머리', '일반', '흡혈', '피를 빨아 체력을 회복한다.', { hp: 44, atk: 8, skillPower: .9, drain: 1 });
SL('bonesir', '뼈 대공', '중간 우두머리', '망자 소환', '망자를 불러 함께 싸운다.', { hp: 150, atk: 18, def: 9, skillPower: 1.6, capRank: 2 });
SL('lizard', '바위 도마뱀', '일반', '꼬리 채찍', '단단한 꼬리로 후려친다.', { hp: 62, atk: 12, def: 8, skillPower: 1.2 });
SL('golem', '광석 골렘', '강적', '돌주먹', '돌주먹을 내리친다.', { hp: 110, atk: 15, def: 12, skillPower: 1.5 });
SL('frostwolf', '서리 늑대', '강적', '얼음 이빨', '이빨에 서리를 묻혀 문다.', { hp: 80, atk: 17, def: 6, skillPower: 1.3, status: 'freeze' });
SL('icewisp', '얼음 정령', '강적', '서리 숨결', '숨결로 얼려 붙잡는다.', { hp: 70, atk: 18, skillPower: 1.2, status: 'freeze' });
SL('skeletonknight', '뼈 기사', '강적', '저주의 검', '저주가 깃든 검으로 벤다.', { hp: 84, atk: 15, def: 8, skillPower: 1.5 });
SL('ashknight', '재의 기사', '강적', '재의 검', '재로 벼린 검을 휘두른다.', { hp: 120, atk: 22, def: 12, skillPower: 1.6 });
SL('flamepriest', '불의 사제', '강적', '불의 기도', '불을 불러 적을 태운다.', { hp: 100, atk: 24, skillPower: 1.5, status: 'burn' });
SL('apostle', '재의 사도', '우두머리', '재의 손아귀', '재의 손이 적을 움켜쥔다.', { hp: 200, atk: 28, def: 14, skillPower: 1.8, capRank: 3 });
