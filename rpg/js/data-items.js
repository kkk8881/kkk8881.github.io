/* ── 물건·재료·장비 (80종 재료 / 60종 장비 / 100가지 제작법) ───── */
var RECIPES = [], COOKS = [], ITEMS = {}, MATERIALS = [], GEAR = [];

function IT(o) {
  ITEMS[o.id] = o;
  if (o.mat) MATERIALS.push(o);
  if (o.gear) GEAR.push(o);
  if (o.need) RECIPES.push({ out: o.id, need: o.need, gold: o.fee || 0, kind: o.kind, mastery: o.reqM || 0 });
  return o;
}
/* kind: 재료 / 먹을 것 / 요리 / 도구 / 무기 / 방어구 / 장신구 */

/* ── 재료 80종 ───────────────────────────── */
var MATDEF = [
  ['herb', '약초', '풀', '길가에 흔한 약초. 상처에 붙이면 낫는다.', 6, '들'], ['bitter', '쓴풀', '풀', '혀가 얼얼한 풀. 해독에 쓴다.', 9, '들'],
  ['moonflower', '달빛꽃', '꽃', '밤에만 피는 은빛 꽃.', 22, '밤'], ['iceflower', '얼음꽃', '꽃', '얼음 속에서 피는 꽃. 열을 내린다.', 30, '겨울'],
  ['firebloom', '불꽃풀', '꽃', '만지면 따뜻한 풀. 잿불 근처에서 자란다.', 26, '평야'], ['shadowmoss', '그늘 이끼', '이끼', '축축한 그늘에서 자라는 이끼.', 12, '늪'],
  ['reed', '갈대', '풀', '늪가에 무성한 갈대. 가볍고 질기다.', 7, '늪'], ['lotus', '연꽃', '꽃', '검은 물 위에 피는 연꽃.', 18, '호수'],
  ['mandrake', '까마귀풀', '풀', '뽑으면 비명을 지른다는 풀.', 34, '숲'], ['silverleaf', '은잎', '잎', '잎 뒷면이 은빛인 나무.', 20, '숲'],
  ['thornbriar', '가시덩굴', '덩굴', '가시가 촘촘한 덩굴. 함정에 쓴다.', 10, '숲'], ['honeyblossom', '꿀꽃', '꽃', '벌이 모여드는 단 꽃.', 16, '봄'],
  ['snowroot', '눈뿌리', '뿌리', '눈 밑에서 캐내는 뿌리.', 24, '설원'], ['ashweed', '재풀', '풀', '재 위에서만 자라는 검은 풀.', 14, '평야'],
  ['viperleaf', '독초', '풀', '잘못 쓰면 독이 되는 풀.', 15, '늪'], ['manbyeong', '만병초', '잎', '겨울에도 잎이 지지 않는 나무.', 28, '설원'],

  ['ore', '철광석', '광석', '무쇠를 만드는 돌.', 12, '광산'], ['silver', '은광석', '광석', '푸른빛이 도는 광석. 비술을 담는다.', 26, '광산'],
  ['stariron', '별철', '광석', '하늘에서 떨어진 쇠. 검은 울린다.', 60, '희귀'], ['copper', '구리광', '광석', '붉은 빛의 무른 쇠.', 9, '광산'],
  ['tin', '주석광', '광석', '구리와 섞어 청동을 만든다.', 11, '광산'], ['goldore', '금광석', '광석', '금이 박힌 돌.', 45, '희귀'],
  ['coal', '석탄', '광석', '불을 오래 지피는 검은 돌.', 8, '광산'], ['crystal', '수정', '광석', '빛을 담는 투명한 돌.', 32, '동굴'],
  ['obsidian', '흑요석', '광석', '화산이 만든 유리 같은 돌.', 36, '평야'], ['saltrock', '소금바위', '광석', '바닷가에서 굳은 소금 덩어리.', 10, '해안'],
  ['amber', '호박', '광석', '오래된 나무가 굳어 된 돌.', 40, '해안'], ['jade', '옥', '광석', '푸른 빛이 도는 고운 돌.', 55, '유적'],
  ['ashstone', '잿돌', '광석', '잿불에 데어 검게 변한 돌.', 20, '평야'], ['moonstone', '월장석', '광석', '달빛을 머금은 돌.', 48, '호수'],
  ['ironflake', '철편', '광석', '두들겨 얇게 편 쇠.', 14, '성채'], ['platinum', '백금', '광석', '빛이 바래지 않는 흰 쇠.', 80, '성채'],

  ['wood', '목재', '목재', '건설과 제작의 기본.', 6, '숲'], ['hardwood', '단단한 목재', '목재', '잘 휘지 않는 목재.', 14, '숲'],
  ['pine', '솔가지', '목재', '향이 좋은 솔가지.', 5, '숲'], ['oak', '참나무', '목재', '단단하고 묵직한 나무.', 12, '숲'],
  ['ashwood', '물푸레', '목재', '활을 만드는 나무.', 16, '숲'], ['driftwood', '떠내려온 나무', '목재', '바닷가에 밀려온 나무.', 7, '해안'],
  ['bamboo', '대나무', '목재', '가볍고 곧은 대.', 9, '늪'], ['thornwood', '가시나무', '목재', '가시가 박힌 단단한 나무.', 13, '유적'],
  ['blackwood', '검은 나무', '목재', '잿불에 그을려 검어진 나무.', 22, '평야'], ['silverbark', '은껍질', '목재', '껍질이 은빛인 나무.', 26, '설원'],
  ['rootwood', '뿌리목', '목재', '땅속을 얽은 뿌리.', 11, '늪'], ['redpine', '적송', '목재', '붉은 껍질의 소나무.', 15, '설원'],

  ['leather', '짐승 가죽', '가죽', '말리면 단단해진다.', 10, '사냥'], ['thickleather', '두꺼운 가죽', '가죽', '칼을 튕겨 내는 두꺼운 가죽.', 24, '사냥'],
  ['scale', '비늘 가죽', '가죽', '물고기 비늘처럼 겹친 가죽.', 30, '사냥'], ['fur', '털가죽', '가죽', '눈 속에서도 따뜻한 털가죽.', 18, '설원'],
  ['feather', '들오리 깃', '가죽', '가볍고 따뜻한 깃.', 7, '해안'], ['pheaf', '꿩 깃', '가죽', '길고 고운 꿩의 꽁지깃. 장식과 화살에 쓴다.', 9, '사냥'], ['horn', '뿔', '가죽', '산양의 단단한 뿔.', 20, '산'],
  ['bone', '뼈', '가죽', '짐승의 뼈. 도구가 된다.', 8, '사냥'], ['fang', '이빨', '가죽', '날카로운 짐승의 이빨.', 12, '사냥'],
  ['shell', '조개껍데기', '가죽', '바다의 단단한 껍데기.', 6, '해안'], ['silk', '거미줄', '가죽', '질긴 거미줄. 붕대가 된다.', 17, '동굴'],
  ['snakeskin', '뱀가죽', '가죽', '미끄럽고 질긴 가죽.', 26, '늪'], ['bearhide', '곰가죽', '가죽', '두껍고 따뜻한 곰가죽.', 40, '숲'],

  ['meat', '짐승 고기', '먹이', '구우면 좋은 먹이다.', 10, '사냥'], ['fish', '생선', '먹이', '은빛 물고기.', 8, '해안'],
  ['grain', '곡식', '먹이', '농장에서 거두는 곡식.', 7, '마을'], ['salt', '소금', '먹이', '고기를 오래 두게 한다.', 8, '해안'],
  ['honey', '꿀', '먹이', '달콤한 것. 동물이 환장한다.', 18, '숲'], ['acorn', '도토리', '먹이', '멧돼지가 좋아한다.', 4, '숲'],
  ['berry', '들열매', '먹이', '새콤한 들열매.', 6, '숲'], ['mushroom', '버섯', '먹이', '숲의 버섯.', 9, '숲'],
  ['egg', '알', '먹이', '들새의 알.', 10, '들'], ['milk', '젖', '먹이', '목장에서 짜는 젖.', 12, '목장'],
  ['seaweed', '미역', '먹이', '바다의 나물.', 5, '해안'], ['root', '뿌리', '먹이', '땅을 파면 나오는 뿌리.', 6, '들'],
  ['apple', '사과', '먹이', '아삭한 사과.', 8, '과수원'], ['crab', '게', '먹이', '바위 밑에 숨은 게.', 14, '해안'],

  ['boneash', '뼛가루', '희귀', '무덤에서 긁어낸 가루. 비술의 촉매.', 16, '무덤'], ['ashdust', '재의 가루', '희귀', '잿불에서 나온 재. 노예를 강화한다.', 34, '평야'],
  ['emberstone', '불씨돌', '희귀', '식지 않는 불씨를 품은 돌.', 70, '평야'], ['ghostwater', '망자의 물', '희귀', '무덤 아래 고인 물.', 44, '무덤'],
  ['stardust', '별가루', '희귀', '별이 떨어진 자리의 가루.', 90, '설원'], ['dragonscale', '용비늘', '희귀', '전설의 짐승 비늘.', 150, '성채'],
  ['heartstone', '심장돌', '희귀', '골렘의 심장.', 85, '광산'], ['moontear', '달의 눈물', '희귀', '호수 밑에서 빛나는 물방울.', 110, '호수'],
  ['rune', '고대 문자', '희귀', '옛 비술이 새겨진 돌조각.', 95, '유적'], ['soulgem', '영혼의 보석', '희귀', '영혼이 깃든 보석.', 140, '성채'],
  ['starmetal', '성철', '희귀', '별철의 원석.', 120, '희귀'], ['phoenixdown', '불새의 깃', '희귀', '불 속에서도 타지 않는 깃.', 160, '신전']
];
MATDEF.forEach(function (r) {
  IT({ id: r[0], name: r[1], kind: '재료', cat: r[2], desc: r[3], price: r[4], sell: Math.max(1, Math.round(r[4] * .45)), mat: 1, where: r[5] });
});

IT({ id: 'stone', name: '석재', kind: '재료', desc: '성벽을 쌓는 돌.', price: 8, sell: 4, mat: 1, where: '광산' });

/* ── 먹을 것·약 ───────────────────────────── */
IT({ id: 'bread', name: '보리빵', kind: '먹을 것', desc: '배를 채우는 빵.', price: 5, sell: 2, heal: 12 });
IT({ id: 'potion', name: '회복약', kind: '먹을 것', desc: '체력 45 회복.', price: 28, sell: 12, heal: 45 });
IT({ id: 'potion2', name: '큰 회복약', kind: '먹을 것', desc: '체력 120 회복.', price: 75, sell: 32, heal: 120 });
IT({ id: 'potion3', name: '명약', kind: '먹을 것', desc: '체력 260 회복.', price: 180, sell: 80, heal: 260 });
IT({ id: 'mana', name: '마력 물', kind: '먹을 것', desc: '마력 40 회복.', price: 32, sell: 14, mana: 40 });
IT({ id: 'mana2', name: '큰 마력 물', kind: '먹을 것', desc: '마력 100 회복.', price: 90, sell: 40, mana: 100 });
IT({ id: 'antidote', name: '해독초', kind: '먹을 것', desc: '독과 화상을 씻어 낸다.', price: 18, sell: 8, cure: 1 });
IT({ id: 'elixir', name: '만병약', kind: '먹을 것', desc: '체력·마력을 모두 채운다.', price: 260, sell: 110, heal: 400, mana: 200, cure: 1 });
IT({ id: 'bread2', name: '꿀빵', kind: '요리', desc: '체력 25 회복. 기분이 좋아진다.', price: 22, sell: 10, heal: 25, food: 10 });
IT({ id: 'cookedmeat', name: '구운 고기', kind: '요리', desc: '체력 35 회복. 다음 전투 공격 +3.', price: 30, sell: 14, heal: 35, buff: { atk: 3 } });
IT({ id: 'driedmeat', name: '말린 고기', kind: '요리', desc: '동물이 좋아하는 단단한 먹이.', price: 20, sell: 9, food: 30 });
IT({ id: 'stew', name: '따뜻한 스튜', kind: '요리', desc: '체력 80 회복. 방어 +3.', price: 55, sell: 25, heal: 80, buff: { def: 3 } });
IT({ id: 'honeytea', name: '꿀차', kind: '요리', desc: '마력 45 회복.', price: 40, sell: 18, mana: 45, food: 15 });
IT({ id: 'fishsoup', name: '생선국', kind: '요리', desc: '체력 50 회복. 민첩 +2.', price: 42, sell: 20, heal: 50, buff: { agi: 2 } });
IT({ id: 'herbpie', name: '약초 파이', kind: '요리', desc: '체력 30 회복. 독을 막는다.', price: 34, sell: 16, heal: 30, cure: 1, food: 20 });
IT({ id: 'roastfeast', name: '사냥 잔치', kind: '요리', desc: '체력 150·마력 60 회복.', price: 90, sell: 40, heal: 150, mana: 60, buff: { atk: 4, def: 2 } });
IT({ id: 'berryjam', name: '열매잼', kind: '요리', desc: '체력 20 회복. 동물 먹이로도 좋다.', price: 26, sell: 12, heal: 20, food: 25 });

/* ── 도구 ─────────────────────────────────── */
IT({ id: 'pick0', name: '낡은 곡괭이', kind: '도구', desc: '광석을 캔다. 숙련도가 낮다.', price: 0, sell: 1, tool: 'mine', tier: 1 });
IT({ id: 'pick1', name: '무쇠 곡괭이', kind: '도구', desc: '광석을 잘 캔다.', price: 90, sell: 40, tool: 'mine', tier: 2, need: { ore: 2, wood: 2 } });
IT({ id: 'pick2', name: '은 곡괭이', kind: '도구', desc: '희귀 광석도 캔다.', price: 260, sell: 110, tool: 'mine', tier: 3, need: { silver: 2, hardwood: 2 } });
IT({ id: 'pick3', name: '별철 곡괭이', kind: '도구', desc: '별철도 캐낸다.', price: 620, sell: 260, tool: 'mine', tier: 4, need: { stariron: 2, blackwood: 2 } });
IT({ id: 'axe0', name: '낡은 도끼', kind: '도구', desc: '나무를 벤다.', price: 0, sell: 1, tool: 'wood', tier: 1 });
IT({ id: 'axe1', name: '무쇠 도끼', kind: '도구', desc: '나무를 잘 벤다.', price: 80, sell: 36, tool: 'wood', tier: 2, need: { ore: 2, wood: 1 } });
IT({ id: 'axe2', name: '은 도끼', kind: '도구', desc: '단단한 나무도 벤다.', price: 240, sell: 100, tool: 'wood', tier: 3, need: { silver: 2, oak: 2 } });
IT({ id: 'rod0', name: '낡은 낚싯대', kind: '도구', desc: '물고기를 낚는다.', price: 0, sell: 1, tool: 'fish', tier: 1 });
IT({ id: 'rod1', name: '튼튼한 낚싯대', kind: '도구', desc: '큰 물고기도 낚는다.', price: 70, sell: 30, tool: 'fish', tier: 2, need: { bamboo: 2, silk: 1 } });
IT({ id: 'basket0', name: '채집 바구니', kind: '도구', desc: '약초와 열매를 담는다.', price: 0, sell: 1, tool: 'gather', tier: 1 });
IT({ id: 'basket1', name: '큰 바구니', kind: '도구', desc: '더 많이 담는다.', price: 60, sell: 26, tool: 'gather', tier: 2, need: { reed: 3, leather: 1 } });
IT({ id: 'chain', name: '사슬', kind: '도구', desc: '지친 몬스터를 묶는다. 노예 확률 +5%.', price: 40, sell: 18, cap: 0.05 });
IT({ id: 'seal', name: '굴복의 부적', kind: '도구', desc: '노예 확률 +25%.', price: 130, sell: 60, cap: 0.25, need: { boneash: 2, silver: 1, wood: 1 } });
IT({ id: 'brand', name: '마법진', kind: '도구', desc: '노예 확률 +45%.', price: 320, sell: 150, cap: 0.45, need: { ashdust: 2, stariron: 1, boneash: 2 } });
IT({ id: 'rope', name: '밧줄', kind: '도구', desc: '동물을 묶어 두거나 내려간다.', price: 20, sell: 9, need: { reed: 2, silk: 1 } });

/* ── 장비 60종 ─────────────────────────────── */
var GEARDEF = [
  ['w0', '나무 몽둥이', '무기', 0, 3, 0, 0, '처음 쥐는 몽둥이.', null, 0],
  ['w1', '무쇠 검', '무기', 140, 8, 0, 0, '대장간에서 두들긴 첫 검.', { ore: 3, wood: 2 }, 30],
  ['w2', '사냥꾼의 단검', '무기', 120, 7, 0, 3, '가볍고 빠른 단검.', { ore: 2, leather: 2 }, 25],
  ['w3', '전투 도끼', '무기', 200, 10, 0, -1, '무거운 대신 세게 벤다.', { ore: 4, wood: 3 }, 40],
  ['w4', '긴 창', '무기', 180, 9, 2, 0, '거리를 두고 찌른다.', { ore: 3, oak: 3 }, 40],
  ['w5', '은빛 검', '무기', 380, 13, 0, 1, '은을 섞어 비술을 담은 검.', { silver: 2, ore: 3, hardwood: 2 }, 90],
  ['w6', '쌍단검', '무기', 460, 12, 0, 5, '두 자루를 함께 휘두른다.', { silver: 2, leather: 3, ore: 2 }, 110],
  ['w7', '바람의 활', '무기', 520, 14, 0, 4, '바람을 타고 화살이 날아간다.', { ashwood: 3, silk: 2, silver: 1 }, 120],
  ['w8', '별철 검', '무기', 900, 19, 4, 2, '하늘의 쇠로 벼린 검.', { stariron: 2, silver: 3, hardwood: 3 }, 220],
  ['w9', '별철 도끼', '무기', 980, 22, 2, -2, '성을 부수는 도끼.', { stariron: 3, blackwood: 3 }, 240],
  ['w10', '서리 검', '무기', 1100, 21, 2, 3, '베인 자리가 얼어붙는다.', { stariron: 2, iceflower: 3, silver: 2 }, 260],
  ['w11', '호수의 검', '무기', 1300, 23, 6, 2, '검은 물이 검날에 흐른다.', { stariron: 2, moontear: 1, silver: 3 }, 300],
  ['w12', '잿불 검', '무기', 1800, 27, 10, 1, '잿불을 품은 검. 밤에 붉게 빛난다.', { stariron: 4, emberstone: 2, ashdust: 3 }, 500],
  ['w13', '왕도 장검', '무기', 1500, 25, 8, 0, '왕도 기사단의 제식 검.', { stariron: 3, platinum: 1, silver: 2 }, 380],
  ['w14', '뼈 대공의 검', '무기', 1400, 24, 6, 3, '망자의 뼈로 벼린 검.', { bone: 5, boneash: 4, ghostwater: 1 }, 320],
  ['w15', '밀수업자 단검', '무기', 340, 11, 0, 6, '소매에 숨기는 짧은 칼.', { ore: 2, snakeskin: 2 }, 70],
  ['w16', '대장장이 망치', '무기', 620, 16, 4, -3, '무기를 만드는 망치이자 무기.', { ore: 5, hardwood: 3 }, 120],
  ['w17', '용비늘 검', '무기', 2200, 30, 12, 4, '용비늘을 박은 검.', { dragonscale: 2, stariron: 3, platinum: 1 }, 700],
  ['w18', '새벽의 검', '무기', 0, 34, 20, 6, '이야기의 끝에서만 벼릴 수 있는 검.', { stariron: 4, phoenixdown: 1, moontear: 1 }, 800],
  ['w19', '고대 문자의 검', '무기', 1900, 28, 10, 5, '옛 문자가 새겨진 검.', { rune: 2, stariron: 3, silver: 3 }, 600],
  ['w20', '해적의 곡검', '무기', 320, 11, 0, 3, '배 위에서 휘두르던 짧고 굽은 칼.', { ore: 3, leather: 2 }, 60],

  ['a0', '가죽 조끼', '방어구', 0, 2, 0, 0, '짐승 가죽을 꿰맨 조끼.', null, 0],
  ['a1', '사슬 갑옷', '방어구', 190, 6, 10, 0, '쇠사슬을 엮은 갑옷.', { ore: 3, leather: 2 }, 40],
  ['a2', '비늘 갑옷', '방어구', 420, 10, 20, 0, '물고기 비늘처럼 겹친 갑옷.', { scale: 3, ore: 3, salt: 2 }, 90],
  ['a3', '별철 판금', '방어구', 1000, 15, 35, 0, '별철로 두른 판금.', { stariron: 3, thickleather: 2 }, 240],
  ['a4', '잿불 갑옷', '방어구', 2000, 20, 55, 0, '잿불의 열을 견디는 갑옷.', { stariron: 5, emberstone: 2, ashdust: 3 }, 520],
  ['a5', '뼈 갑옷', '방어구', 760, 12, 28, 0, '뼈를 엮어 만든 갑옷.', { bone: 6, boneash: 3 }, 160],
  ['a6', '서리 망토', '방어구', 880, 11, 30, 2, '눈보라를 막는 망토.', { fur: 4, iceflower: 2, silk: 2 }, 190],
  ['a7', '호수 비늘', '방어구', 1200, 16, 40, 0, '호수의 비늘로 만든 갑옷.', { scale: 5, moontear: 1, salt: 2 }, 300],
  ['a8', '왕도 갑옷', '방어구', 1350, 18, 45, 0, '왕도 기사단의 갑옷.', { stariron: 3, platinum: 2, thickleather: 3 }, 340],
  ['a9', '밀수업자 외투', '방어구', 300, 7, 16, 4, '주머니가 많은 외투.', { leather: 4, silk: 2 }, 60],
  ['a10', '사냥꾼 조끼', '방어구', 280, 6, 14, 4, '숲을 거니는 사냥꾼의 조끼.', { leather: 3, fur: 1 }, 55],
  ['a11', '산양 가죽옷', '방어구', 350, 9, 22, 1, '산길에 맞춘 두꺼운 옷.', { horn: 2, leather: 3 }, 70],
  ['a12', '눈여우 망토', '방어구', 700, 10, 26, 3, '눈여우 털로 지은 망토.', { fur: 4, silverleaf: 2 }, 130],
  ['a13', '은실 두루마기', '방어구', 650, 9, 24, 5, '은실을 짠 가벼운 옷.', { silk: 3, silver: 1, leather: 2 }, 120],
  ['a14', '잿불 망토', '방어구', 1700, 19, 50, 2, '잿불 속에서도 타지 않는다.', { ashdust: 4, emberstone: 2, fur: 2 }, 450],
  ['a15', '뼈 대공의 갑옷', '방어구', 1600, 18, 48, 0, '대공의 뼈를 두른 갑옷.', { bone: 8, boneash: 5, ghostwater: 1 }, 430],
  ['a16', '대장간 앞치마', '방어구', 240, 5, 18, 0, '불꽃을 막는 두꺼운 앞치마.', { leather: 3, ore: 1 }, 45],
  ['a17', '용비늘 갑옷', '방어구', 2400, 24, 65, 0, '용비늘을 겹쳐 만든 갑옷.', { dragonscale: 3, stariron: 2, thickleather: 3 }, 800],
  ['a18', '새벽 갑옷', '방어구', 0, 26, 70, 4, '새벽 빛을 두른 갑옷.', { stariron: 4, phoenixdown: 1, platinum: 2 }, 900],
  ['a19', '고대 수호 갑옷', '방어구', 2100, 22, 60, 0, '옛 수호자의 갑옷.', { rune: 2, stariron: 4, boneash: 3 }, 700],

  ['c1', '약초 목걸이', '장신구', 60, 0, 10, 0, '말린 약초를 꿴 목걸이.', { herb: 3, leather: 1 }, 10],
  ['c2', '은빛 팔찌', '장신구', 220, 0, 0, 0, '마력을 담은 팔찌. 마력 +15.', { silver: 2, moonflower: 2 }, 40, 15],
  ['c3', '굴복의 눈', '장신구', 300, 3, 0, 0, '노예 확률 +10%.', { boneash: 2, silver: 2, ashdust: 1 }, 70],
  ['c4', '산양 뿔 장식', '장신구', 160, 0, 15, 0, '산길에서 힘을 준다.', { horn: 2, leather: 1 }, 30],
  ['c5', '들개 이빨', '장신구', 120, 3, 0, 2, '들개의 이빨을 꿴 목걸이.', { fang: 2, leather: 1 }, 20],
  ['c6', '매의 깃', '장신구', 180, 0, 0, 0, '민첩 +4.', { feather: 3, silk: 1 }, 30, 0, 0, 4],
  ['c7', '살쾡이 발톱', '장신구', 200, 4, 0, 3, '은밀한 발톱.', { fang: 3, silk: 2 }, 35],
  ['c8', '눈여우 꼬리', '장신구', 260, 0, 0, 0, '채집물을 찾는다.', { fur: 2, silverleaf: 2 }, 45],
  ['c9', '멧돼지 엄니', '장신구', 210, 5, 8, -1, '들이받는 힘.', { horn: 3, leather: 2 }, 40],
  ['c10', '뼈 목걸이', '장신구', 240, 2, 12, 0, '망자의 기운이 감돈다.', { bone: 4, boneash: 2 }, 45],
  ['c11', '잿불 반지', '장신구', 520, 6, 10, 0, '불꽃이 손끝에 맺힌다.', { emberstone: 1, ashdust: 2, silver: 1 }, 120],
  ['c12', '서리 반지', '장신구', 480, 4, 12, 1, '손이 차갑다.', { iceflower: 3, silver: 2 }, 110],
  ['c13', '호수 수정', '장신구', 560, 0, 0, 0, '마력 +30.', { moontear: 1, crystal: 2 }, 130, 30],
  ['c14', '왕도 인장', '장신구', 700, 3, 20, 2, '왕도의 이름이 새겨져 있다.', { platinum: 1, jade: 2 }, 160],
  ['c15', '사냥꾼 부적', '장신구', 150, 2, 0, 3, '사냥감을 부른다.', { feather: 2, fang: 1, leather: 1 }, 25],
  ['c16', '대장장이 인장', '장신구', 340, 4, 14, 0, '제작 숙련이 오른다.', { ore: 2, emberstone: 1 }, 60],
  ['c17', '별가루 목걸이', '장신구', 900, 5, 16, 4, '별빛이 감돈다.', { stardust: 2, silver: 2 }, 200],
  ['c18', '달의 눈물', '장신구', 1000, 0, 0, 0, '마력 +40, 민첩 +3.', { moontear: 2, crystal: 3 }, 220, 40, 3],
  ['c19', '전쟁의 깃발', '장신구', 800, 8, 12, 0, '병사들이 힘을 낸다.', { silk: 4, platinum: 1, emberstone: 1 }, 180],
  ['c20', '새벽의 반지', '장신구', 0, 10, 25, 6, '이야기의 끝에서 빛난다.', { phoenixdown: 1, stariron: 2, jade: 2 }, 500]
];
GEARDEF.forEach(function (g) {
  IT({ id: g[0], name: g[1], kind: g[2], price: g[3], atk: g[4], def: g[5], agi: g[6], desc: g[7], need: g[8], fee: g[9], gear: 1, mp: g[11] || 0, hp: g[2] === '방어구' ? (g[5] * 2) : 0 });
});

/* ── 요리 40종 ─────────────────────────────── */
var COOKDEF = [
  ['bread2', '꿀빵', { grain: 2, honey: 1 }], ['cookedmeat', '구운 고기', { meat: 2, salt: 1 }],
  ['driedmeat', '말린 고기', { meat: 2, salt: 2 }], ['stew', '따뜻한 스튜', { meat: 2, grain: 1, herb: 1 }],
  ['honeytea', '꿀차', { honey: 1, herb: 1 }], ['fishsoup', '생선국', { fish: 2, salt: 1 }],
  ['herbpie', '약초 파이', { grain: 2, herb: 2 }], ['roastfeast', '사냥 잔치', { meat: 3, fish: 1, honey: 1, salt: 1 }],
  ['berryjam', '열매잼', { berry: 2, honey: 1 }], ['grilledfish', '숯불 생선', { fish: 2, salt: 1 }],
  ['mushroomsoup', '버섯 수프', { mushroom: 2, milk: 1 }], ['meatpie', '고기 파이', { meat: 2, grain: 2 }],
  ['eggpudding', '알 푸딩', { egg: 2, milk: 1, honey: 1 }], ['seafoodstew', '해물 스튜', { fish: 2, crab: 1, seaweed: 1 }],
  ['crabgrill', '게 구이', { crab: 2, salt: 1 }], ['seaweedsoup', '미역국', { seaweed: 2, meat: 1 }],
  ['fruitpie', '과일 파이', { apple: 2, grain: 2 }], ['rootstew', '뿌리 스튜', { root: 2, meat: 1 }],
  ['spicystew', '매운 스튜', { meat: 2, mandrake: 1, grain: 1 }], ['strongtea', '만병초 차', { manbyeong: 1, honey: 1 }],
  ['icecream', '눈꽃 빙수', { iceflower: 1, milk: 1, honey: 1 }], ['firemeat', '불꽃 구이', { meat: 2, firebloom: 1 }],
  ['lakesoup', '호수 생선탕', { fish: 3, lotus: 1 }], ['mooncake', '달빛 과자', { moonflower: 1, grain: 2, honey: 1 }],
  ['battlemeal', '전투식', { driedmeat: 1, bread2: 1 }], ['huntmeal', '사냥 도시락', { cookedmeat: 1, bread2: 1 }],
  ['kingmeal', '왕의 식탁', { roastfeast: 1, fishsoup: 1, honeytea: 1 }], ['herbbread', '약초 빵', { grain: 1, herb: 2 }],
  ['meatbun', '고기 만두', { meat: 1, grain: 2 }], ['saltfish', '소금 생선', { fish: 1, salt: 2 }],
  ['honeyfruit', '꿀 과일', { apple: 1, honey: 1, berry: 1 }], ['nurseegg', '알탕', { egg: 2, seaweed: 1 }],
  ['deepstew', '묵은지 스튜', { grain: 2, salt: 2, meat: 1 }], ['snowtea', '눈뿌리 차', { snowroot: 1, honey: 1 }],
  ['ashbread', '재풀 빵', { ashweed: 1, grain: 2 }], ['silkcake', '은잎 떡', { silverleaf: 1, grain: 2 }],
  ['crystalwater', '수정수', { crystal: 1, herb: 1 }], ['embertea', '불씨 차', { emberstone: 1, honey: 1 }],
  ['feasttable', '잔치 상', { roastfeast: 1, stew: 1, honeytea: 1, bread2: 1 }], ['beastfeast', '짐승의 잔치', { meat: 4, fish: 2, acorn: 2 }]
];
var COOKINFO = {
  grilledfish: ['숯불 생선', '체력 40 회복.', { heal: 40 }], mushroomsoup: ['버섯 수프', '체력 45 회복. 방어 +2.', { heal: 45, buff: { def: 2 } }],
  meatpie: ['고기 파이', '체력 70 회복.', { heal: 70 }], eggpudding: ['알 푸딩', '마력 30 회복.', { mana: 30 }],
  seafoodstew: ['해물 스튜', '체력 90 회복.', { heal: 90 }], crabgrill: ['게 구이', '체력 60 회복. 공격 +2.', { heal: 60, buff: { atk: 2 } }],
  seaweedsoup: ['미역국', '체력 55 회복.', { heal: 55 }], fruitpie: ['과일 파이', '체력 40 회복. 동물 먹이.', { heal: 40, food: 30 }],
  rootstew: ['뿌리 스튜', '체력 50 회복.', { heal: 50 }], spicystew: ['매운 스튜', '체력 60 회복. 공격 +4.', { heal: 60, buff: { atk: 4 } }],
  strongtea: ['만병초 차', '마력 50 회복. 독 해제.', { mana: 50, cure: 1 }], icecream: ['눈꽃 빙수', '마력 40 회복. 기분 상승.', { mana: 40 }],
  firemeat: ['불꽃 구이', '체력 80 회복. 공격 +5.', { heal: 80, buff: { atk: 5, def: 2 } }], lakesoup: ['호수 생선탕', '체력 110 회복.', { heal: 110 }],
  mooncake: ['달빛 과자', '마력 60 회복.', { mana: 60 }], battlemeal: ['전투식', '체력 60 회복. 공격 +3.', { heal: 60, buff: { atk: 3 } }],
  huntmeal: ['사냥 도시락', '체력 70 회복. 민첩 +3.', { heal: 70, buff: { agi: 3 } }], kingmeal: ['왕의 식탁', '체력 200 회복.', { heal: 200, buff: { atk: 6, def: 4 } }],
  herbbread: ['약초 빵', '체력 25 회복. 독 해제.', { heal: 25, cure: 1 }], meatbun: ['고기 만두', '체력 65 회복.', { heal: 65 }],
  saltfish: ['소금 생선', '체력 30 회복. 보존식.', { heal: 30 }], honeyfruit: ['꿀 과일', '체력 35 회복. 동물 먹이.', { heal: 35, food: 35 }],
  nursegg: ['알탕', '체력 45 회복.', { heal: 45 }], deepstew: ['묵은지 스튜', '체력 75 회복.', { heal: 75 }],
  snowtea: ['눈뿌리 차', '마력 45 회복. 얼음 저항.', { mana: 45 }], ashbread: ['재풀 빵', '체력 40 회복.', { heal: 40 }],
  silkcake: ['은잎 떡', '체력 55 회복.', { heal: 55 }], crystalwater: ['수정수', '마력 80 회복.', { mana: 80 }],
  embertea: ['불씨 차', '체력 30·마력 30 회복.', { heal: 30, mana: 30 }], feasttable: ['잔치 상', '체력 300 회복. 공격·방어 +8.', { heal: 300, buff: { atk: 8, def: 8 } }],
  beastfeast: ['짐승의 잔치', '동물 먹이. 체력 100 회복.', { heal: 100, food: 60 }]
};
COOKDEF.forEach(function (c) {
  var info = COOKINFO[c[0]] || [c[1], '체력 30 회복.', { heal: 30 }];
  IT({ id: c[0], name: info[0], kind: '요리', desc: info[1], price: 30, sell: 12, need: c[2], cook: 1, heal: info[2].heal, mana: info[2].mana, buff: info[2].buff, food: info[2].food, cure: info[2].cure });
  COOKS.push({ out: c[0], need: c[2] });
});

/* 제작법 100가지: 장비 60 + 도구·약·재료 40 */
IT({ id: 'potion', name: '회복약', kind: '먹을 것', desc: '체력 45 회복.', price: 28, sell: 12, heal: 45, need: { herb: 2, bitter: 1 } });
IT({ id: 'potion2', name: '큰 회복약', kind: '먹을 것', desc: '체력 120 회복.', price: 75, sell: 32, heal: 120, need: { herb: 3, honey: 1, crystal: 1 } });
IT({ id: 'potion3', name: '명약', kind: '먹을 것', desc: '체력 260 회복.', price: 180, sell: 80, heal: 260, need: { herb: 4, iceflower: 1, stardust: 1 } });
IT({ id: 'mana', name: '마력 물', kind: '먹을 것', desc: '마력 40 회복.', price: 32, sell: 14, mana: 40, need: { moonflower: 2, crystal: 1 } });
IT({ id: 'mana2', name: '큰 마력 물', kind: '먹을 것', desc: '마력 100 회복.', price: 90, sell: 40, mana: 100, need: { moonflower: 3, silver: 1 } });
IT({ id: 'antidote', name: '해독초', kind: '먹을 것', desc: '독을 씻어 낸다.', price: 18, sell: 8, cure: 1, need: { bitter: 2, herb: 1 } });
IT({ id: 'elixir', name: '만병약', kind: '먹을 것', desc: '모두 회복.', price: 260, sell: 110, heal: 400, mana: 200, cure: 1, need: { potion3: 1, mana2: 1, phoenixdown: 1 } });
IT({ id: 'woodbeam', name: '목재 들보', kind: '재료', desc: '도시 건설에 쓰는 다듬은 목재.', price: 24, sell: 10, need: { wood: 3 } });
IT({ id: 'stoneblock', name: '돌벽돌', kind: '재료', desc: '성벽을 쌓는 다듬은 돌.', price: 30, sell: 12, need: { stone: 3 } });
IT({ id: 'ironbar', name: '쇠덩이', kind: '재료', desc: '병기를 만드는 쇠.', price: 40, sell: 18, need: { ore: 2, coal: 1 } });
IT({ id: 'steelbar', name: '강철덩이', kind: '재료', desc: '단단한 강철.', price: 110, sell: 50, need: { ironbar: 2, coal: 2 } });
IT({ id: 'cloth', name: '천', kind: '재료', desc: '옷과 깃발에 쓰는 천.', price: 18, sell: 8, need: { silk: 2 } });
IT({ id: 'leatherstrap', name: '가죽끈', kind: '재료', desc: '장비를 묶는 끈.', price: 16, sell: 7, need: { leather: 2 } });
IT({ id: 'boneglue', name: '뼈풀', kind: '재료', desc: '뼈를 붙이는 풀.', price: 26, sell: 12, need: { bone: 2, boneash: 1 } });
IT({ id: 'alloy', name: '합금', kind: '재료', desc: '구리와 주석을 섞은 쇠.', price: 34, sell: 15, need: { copper: 2, tin: 1 } });
IT({ id: 'finealloy', name: '정제 합금', kind: '재료', desc: '별철을 섞은 합금.', price: 130, sell: 60, need: { alloy: 2, stariron: 1 } });
IT({ id: 'gemring', name: '보석 반지', kind: '재료', desc: '장신구의 재료.', price: 90, sell: 40, need: { crystal: 1, silver: 2 } });
IT({ id: 'warhorn', name: '전쟁 뿔피리', kind: '재료', desc: '군대의 사기를 올린다.', price: 120, sell: 55, need: { horn: 2, ironbar: 1 } });
IT({ id: 'banner', name: '군기', kind: '재료', desc: '부대의 깃발.', price: 80, sell: 36, need: { cloth: 2, wood: 1 } });
IT({ id: 'arrowbundle', name: '화살 묶음', kind: '재료', desc: '궁병의 화살.', price: 45, sell: 20, need: { wood: 1, feather: 2, ironbar: 1 } });
IT({ id: 'siegepart', name: '공성 부품', kind: '재료', desc: '투석기를 조립하는 부품.', price: 160, sell: 70, need: { woodbeam: 1, ironbar: 2, rope: 1 } });

/* 나머지 제작법은 요리·장비에서 자동으로 채워진다 */
