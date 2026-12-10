/* ── 바다: 배 35척 · 항구 42곳 · 항해 사건 60+ · 해전 ───────── */
(function () {
  var SHIP = {};
  function SHP(id, name, kind, atk, def, spd, cargo, crew, price, need, tier, desc) {
    SHIP[id] = { id: id, name: name, kind: kind, atk: atk, def: def, spd: spd, cargo: cargo, crew: crew, price: price, need: need || null, tier: tier, desc: desc };
  }
  SHP('s01', '조각배', '작은 배', 3, 2, 9, 4, 2, 120, null, 1, '나무를 파서 만든 작은 배. 강과 얕은 바다만 간다.');
  SHP('s02', '노 젓는 배', '작은 배', 4, 3, 8, 6, 4, 240, { wood: 6 }, 1, '노를 저어 움직인다. 바람이 없어도 간다.');
  SHP('s03', '고깃배', '작은 배', 4, 4, 7, 10, 4, 320, { wood: 8, cloth: 2 }, 1, '그물을 싣고 나가는 배.');
  SHP('s04', '나룻배', '작은 배', 3, 3, 8, 5, 3, 180, null, 1, '사람을 건너 나르는 배.');
  SHP('s05', '짐배', '상선', 5, 8, 6, 24, 8, 680, { wood: 14, cloth: 4 }, 2, '짐을 많이 싣는 배. 느리다.');
  SHP('s06', '소금배', '상선', 5, 9, 6, 30, 8, 820, { wood: 16, cloth: 5 }, 2, '소금을 실어 나르는 배.');
  SHP('s07', '곡식배', '상선', 6, 9, 6, 34, 10, 900, { wood: 18, cloth: 5 }, 2, '곡식을 가득 싣는다.');
  SHP('s08', '술통배', '상선', 6, 8, 7, 26, 8, 760, { wood: 14, ironbar: 2 }, 2, '술통 냄새가 밴 배.');
  SHP('s09', '은빛 상선', '상선', 8, 14, 7, 40, 14, 1600, { wood: 22, cloth: 8, silver: 2 }, 3, '은을 실은 값비싼 배.');
  SHP('s10', '왕도 무역선', '상선', 9, 16, 7, 48, 16, 2400, { wood: 26, cloth: 10, ironbar: 4 }, 3, '왕도의 깃을 단 큰 무역선.');
  SHP('s11', '바닷길 배', '상선', 9, 15, 9, 44, 14, 2600, { wood: 24, cloth: 10, silver: 3 }, 3, '먼 바다를 건너는 배.');
  SHP('s12', '밤배', '밀수선', 8, 10, 11, 28, 10, 1400, { wood: 16, cloth: 6 }, 3, '밤에만 움직이는 밀수선.');
  SHP('s13', '안개선', '밀수선', 9, 11, 12, 30, 10, 1800, { wood: 18, cloth: 6, silk: 3 }, 3, '안개 속에서 사라진다.');
  SHP('s14', '소리 없는 배', '밀수선', 10, 10, 14, 26, 8, 2200, { wood: 16, silk: 4, ironbar: 3 }, 4, '노에 천을 감아 소리를 없앴다.');
  SHP('s15', '작은 전선', '전선', 14, 12, 10, 14, 16, 1900, { wood: 18, ironbar: 4 }, 3, '작지만 빠른 싸움배.');
  SHP('s16', '검이빨 배', '전선', 16, 14, 10, 16, 20, 2600, { wood: 20, ironbar: 6, cloth: 6 }, 4, '뱃머리에 쇠를 덧댔다.');
  SHP('s17', '화살 배', '전선', 15, 12, 11, 14, 18, 2400, { wood: 18, ironbar: 4, silk: 4 }, 4, '활을 쏘는 병사를 많이 태운다.');
  SHP('s18', '충각선', '전선', 20, 16, 9, 12, 18, 3400, { wood: 22, ironbar: 10 }, 4, '뱃머리로 적선을 들이받는다.');
  SHP('s19', '불화살 배', '전선', 18, 12, 10, 12, 16, 3200, { wood: 18, ironbar: 5, ashdust: 4 }, 4, '불화살을 쏜다.');
  SHP('s20', '사슬 배', '전선', 16, 18, 8, 16, 20, 3000, { wood: 20, ironbar: 8, chain: 2 }, 4, '사슬로 적선을 붙든다.');
  SHP('s21', '거북선', '전선', 24, 26, 8, 18, 26, 5200, { wood: 30, ironbar: 16, plate: 4 }, 5, '등에 판금을 덮은 배. 불에 강하다.');
  SHP('s22', '바람칼 배', '전선', 22, 16, 14, 16, 20, 4800, { wood: 24, ironbar: 8, silk: 6 }, 5, '빠르게 파고들어 벤다.');
  SHP('s23', '큰 전선', '전선', 26, 24, 8, 22, 30, 6000, { wood: 34, ironbar: 18, cloth: 10 }, 5, '바다의 성. 느리지만 강하다.');
  SHP('s24', '해적선', '해적선', 18, 14, 12, 24, 22, 3600, { wood: 20, ironbar: 6, cloth: 8 }, 4, '해적의 깃을 단 배.');
  SHP('s25', '붉은 해적선', '해적선', 22, 16, 12, 28, 26, 4800, { wood: 24, ironbar: 8, cloth: 10 }, 5, '붉은 돛을 단 무서운 배.');
  SHP('s26', '해골선', '해적선', 26, 20, 11, 30, 30, 6200, { wood: 26, ironbar: 10, boneash: 8 }, 5, '해골 깃발을 단 배.');
  SHP('s27', '바다 늑대', '해적선', 30, 22, 13, 26, 32, 7800, { wood: 30, ironbar: 14, stariron: 2 }, 6, '바다의 늑대라 불리는 배.');
  SHP('s28', '등대지기 배', '특수선', 10, 20, 8, 20, 12, 2600, { wood: 20, ironbar: 6, crystal: 4 }, 4, '밤바다를 밝히는 배.');
  SHP('s29', '낚시 명가 배', '특수선', 8, 10, 9, 26, 8, 1500, { wood: 16, cloth: 4, rod1: 1 }, 3, '물고기가 잘 잡히는 배.');
  SHP('s30', '치료선', '특수선', 8, 16, 8, 20, 14, 2800, { wood: 20, cloth: 8, herb: 10 }, 4, '부상자를 싣는 배.');
  SHP('s31', '불새 범선', '마법선', 30, 24, 14, 24, 24, 9000, { wood: 26, stariron: 6, phoenixdown: 2 }, 6, '불새의 깃을 단 범선. 불을 두르고 간다.');
  SHP('s32', '서리 범선', '마법선', 28, 28, 12, 24, 24, 9000, { wood: 26, stariron: 6, iceflower: 8 }, 6, '돛에 서리가 어린다.');
  SHP('s33', '달빛 범선', '마법선', 32, 24, 15, 26, 22, 11000, { wood: 24, stariron: 8, moontear: 2 }, 6, '달이 뜨면 빛난다.');
  SHP('s34', '용비늘 배', '마법선', 36, 30, 12, 28, 28, 14000, { wood: 28, stariron: 8, dragonscale: 3 }, 7, '용비늘로 덮은 배. 거의 가라앉지 않는다.');
  SHP('s35', '바다의 왕', '마법선', 44, 36, 14, 40, 40, 22000, { wood: 40, stariron: 14, dragonscale: 5, heartstone: 2 }, 7, '바다의 왕이라 불리는 배. 앞에 서는 배가 없다.');
  window.SHIP = SHIP;

  /* 항구 42곳 */
  var PORTS = [];
  function PT(name, region, kind, goods, danger, desc) { PORTS.push({ id: 'p' + PORTS.length, name: name, region: region, kind: kind, goods: goods, danger: danger, desc: desc }); }
  PT('소금 항구', 'port', '무역항', ['salt', 'fish', 'silk'], 2, '재가 섞인 바람이 부는 항구. 밀수선이 밤마다 들어온다.');
  PT('서리 항구', 'peaks', '어항', ['fish', 'iceflower', 'fur'], 3, '얼음이 떠다니는 바다. 어부들이 얼음 사이로 나간다.');
  PT('달빛 포구', 'coast', '어항', ['shell', 'fish', 'amber'], 2, '달빛이 물 위에 길을 놓는 포구.');
  PT('붉은 돛 항', 'coast', '해적항', ['salt', 'potion2', 'chain'], 5, '해적들이 값을 매기는 항구. 물건보다 사람이 비싸다.');
  PT('안개 부두', 'forest', '부두', ['wood', 'herb', 'grain'], 2, '안개가 걷히지 않는 강부두.');
  PT('검은 물 항', 'lake', '호숫가', ['lotus', 'moonflower', 'fish'], 4, '호수 건너편의 조용한 항.');
  PT('성탑 포구', 'tower', '폐항', ['ashstone', 'boneash'], 4, '무너진 탑 아래 버려진 포구.');
  PT('광부의 항', 'canyon', '무역항', ['ore', 'silver', 'coal'], 3, '광석을 배에 싣는 항구.');
  PT('수렁 나루', 'swamp', '나루', ['reed', 'fish', 'viperleaf'], 3, '뗏목이 오가는 나루.');
  PT('유적 포구', 'ruins', '폐항', ['jade', 'rune', 'crystal'], 5, '돌기둥 사이로 배가 들어온다.');
  PT('평야 나루', 'plains', '나루', ['ashdust', 'ashweed', 'grain'], 3, '재가 물 위에 내려앉는 나루.');
  PT('신전 포구', 'temple', '신전항', ['phoenixdown', 'emberstone'], 6, '신전에 바치는 배만 들어온다.');
  PT('왕도 부두', 'capital', '왕도항', ['platinum', 'cloth', 'goldore'], 2, '왕도의 깃이 걸린 큰 부두.');
  PT('성채 항', 'fortress', '군항', ['ironbar', 'plate', 'potion3'], 6, '군선만 정박하는 항.');
  PT('안개 마을 나루', 'village', '나루', ['grain', 'herb', 'fish'], 1, '마을 앞 조그만 나루.');
  PT('잿불 골짜기 포구', 'domain', '영지항', ['wood', 'stone', 'grain'], 1, '내 영지의 작은 포구.');
  PT('은빛 섬', 'port', '섬', ['silver', 'shell', 'crystal'], 4, '은빛 모래가 깔린 섬.');
  PT('해골 섬', 'coast', '섬', ['boneash', 'ghostwater', 'goldore'], 6, '해골이 굴러다니는 섬. 해적의 은신처.');
  PT('고래 섬', 'port', '섬', ['fish', 'amber', 'salt'], 3, '고래가 떼로 나타나는 섬.');
  PT('불꽃 섬', 'temple', '섬', ['emberstone', 'firebloom', 'phoenixdown'], 6, '화산이 살아 있는 섬.');
  PT('얼음 섬', 'peaks', '섬', ['iceflower', 'stardust', 'fur'], 5, '얼음으로 덮인 섬.');
  PT('수정 섬', 'ruins', '섬', ['crystal', 'rune', 'jade'], 5, '수정이 자라는 섬.');
  PT('새벽 섬', 'coast', '섬', ['amber', 'moonflower', 'silk'], 3, '해가 가장 먼저 뜨는 섬.');
  PT('안개 섬', 'forest', '섬', ['silverleaf', 'hardwood', 'herb'], 4, '안개가 섬을 감싼다.');
  PT('뼈 섬', 'tomb', '섬', ['bone', 'boneash', 'ghostwater'], 5, '무덤이 늘어선 섬.');
  PT('노래 섬', 'lake', '섬', ['shell', 'moontear', 'silk'], 4, '밤마다 노랫소리가 들린다.');
  PT('바람 섬', 'plains', '섬', ['feather', 'ashwood', 'ashdust'], 3, '바람이 끊이지 않는 섬.');
  PT('돌 섬', 'canyon', '섬', ['stone', 'ore', 'obsidian'], 3, '돌만 있는 섬.');
  PT('초록 섬', 'swamp', '섬', ['reed', 'rootwood', 'mushroom'], 2, '풀이 무성한 섬.');
  PT('별의 항', 'coast', '무역항', ['stardust', 'stariron', 'crystal'], 5, '별이 가장 가까운 항구.');
  PT('은빛 만', 'port', '무역항', ['silver', 'cloth', 'salt'], 3, '은빛 파도가 치는 만.');
  PT('붉은 만', 'coast', '해적항', ['chain', 'potion2', 'snakeskin'], 5, '붉은 물이 도는 만. 해적의 자리.');
  PT('고요한 만', 'lake', '조용한 항', ['lotus', 'fish', 'moonflower'], 2, '파도가 거의 없다.');
  PT('큰 물결 항', 'port', '무역항', ['fish', 'salt', 'amber'], 4, '파도가 높아 배를 가리기 좋다.');
  PT('서쪽 끝 항', 'coast', '변경항', ['driftwood', 'shell', 'stardust'], 4, '서쪽 땅이 끝나는 항.');
  PT('동쪽 끝 항', 'ruins', '변경항', ['jade', 'rune', 'platinum'], 5, '동쪽 땅이 끝나는 항.');
  PT('남쪽 섬 항', 'swamp', '섬', ['viperleaf', 'crab', 'silk'], 3, '남쪽의 따뜻한 섬.');
  PT('북쪽 섬 항', 'peaks', '섬', ['fur', 'iceflower', 'snowroot'], 5, '북쪽의 차가운 섬.');
  PT('용의 항', 'fortress', '군항', ['dragonscale', 'stariron', 'plate'], 7, '용의 뼈가 걸린 항구.');
  PT('왕의 섬', 'capital', '섬', ['goldore', 'platinum', 'cloth'], 4, '왕의 별장이 있는 섬.');
  PT('자유 항', 'port', '자유항', ['silk', 'potion2', 'amber'], 3, '누구의 깃도 걸지 않은 항.');
  PT('끝의 항', 'temple', '신전항', ['phoenixdown', 'moontear', 'dragonscale'], 8, '지도에 끝이라고 적힌 항.');
  window.PORTS = PORTS;
  window.portById = function (id) { return byId(PORTS, id); };

  /* 항해 사건 60+ */
  var EV = [];
  function ev(name, body, kind, fx, choices) { EV.push({ id: 'e' + EV.length, name: name, body: body, kind: kind, fx: fx || {}, choices: choices || null }); }
  ev('잔잔한 바다', '파도가 잔잔하다. 돛이 조용히 부풀었다.', '평온', { food: 0 });
  ev('바람이 바뀐다', '바람이 반대로 불기 시작했다. 배가 조금 느려진다.', '바람', { fatigue: 4 });
  ev('돌풍', '갑자기 돌풍이 덮쳤다. 돛대가 휜다.', '폭풍', { damage: 12, fatigue: 6 }, [
    { t: '돛을 내린다', res: '돛을 내려 배를 지켰다.', fx: { fatigue: 4 } },
    { t: '그대로 간다', res: '빠르지만 배가 상했다.', fx: { damage: 10, speed: 2 } }]);
  ev('큰 파도', '배가 크게 기울었다. 물이 갑판을 쓸었다.', '폭풍', { damage: 16, fatigue: 5 });
  ev('안개', '앞이 보이지 않는다. 뱃고동만 울린다.', '안개', { fatigue: 2 });
  ev('바다 뱀', '물결 아래로 긴 그림자가 지나갔다.', '괴물', { damage: 8 }, [
    { t: '싸운다', res: '뱀을 쫓아냈다. 비늘을 얻었다.', fx: { item: { snakeskin: 1 }, damage: 8 } },
    { t: '조용히 지나간다', res: '숨을 죽여 지나갔다.', fx: {} }]);
  ev('해적선', '멀리 해적 깃이 보인다. 다가온다.', '해적', {}, [
    { t: '맞선다', act: 'seaBattlePirate', res: '해적과 붙었다.' },
    { t: '도망친다', res: '돛을 올려 달아났다.', fx: { fatigue: 6 } }]);
  ev('상선', '값비싼 짐을 실은 상선이 지나간다.', '교역', {}, [
    { t: '교역한다', act: 'seaTradeEvent', res: '물건을 바꿨다.' },
    { t: '지나간다', res: '손을 흔들었다.', fx: {} }]);
  ev('난파선', '반쯤 가라앉은 배가 떠 있다.', '발견', {}, [
    { t: '뒤진다', res: '쓸 만한 것을 건졌다.', fx: { item: { driftwood: 3, potion: 1 } } },
    { t: '지나간다', res: '조용히 지나갔다.', fx: {} }]);
  ev('유령선', '돛이 찢어진 배가 소리 없이 미끄러진다.', '괴물', { fatigue: 4 }, [
    { t: '가까이 간다', res: '유령선에서 망자의 물을 얻었다.', fx: { item: { ghostwater: 1 }, fatigue: 4 } },
    { t: '피한다', res: '피해 갔다.', fx: {} }]);
  ev('고래 떼', '고래가 물을 뿜으며 지나간다.', '발견', { food: 2 });
  ev('돌고래', '돌고래가 뱃머리를 따라 헤엄친다.', '평온', { fatigue: -4 });
  ev('물고기 떼', '바다가 은빛으로 반짝인다.', '발견', { item: { fish: 3 } });
  ev('바닷새', '바닷새가 뱃전에 앉았다.', '평온', { item: { feather: 2 } });
  ev('섬이 보인다', '지도에 없는 섬이 보인다.', '발견', { fatigue: 2 });
  ev('모래톱', '배 밑이 모래에 닿았다.', '폭풍', { damage: 6 });
  ev('조수', '물이 빠져 항구 입구가 드러났다.', '항해', {});
  ev('별자리', '밤하늘의 별이 길을 알려 준다.', '항해', { fatigue: -2 });
  ev('달빛 바다', '물 위에 달빛이 길을 놓았다.', '평온', { fatigue: -3 });
  ev('폭우', '비가 갑판을 때린다.', '폭풍', { damage: 8, fatigue: 7 });
  ev('우박', '우박이 돛을 찢는다.', '폭풍', { damage: 14, fatigue: 8 });
  ev('먹구름', '하늘이 검어진다. 곧 폭풍이다.', '폭풍', { fatigue: 4 });
  ev('바람의 길', '바람이 돛을 가득 채운다.', '바람', { speed: 2, fatigue: -3 });
  ev('무풍', '바람이 완전히 멎었다. 노를 저어야 한다.', '바람', { fatigue: 5 });
  ev('물때', '물때를 잘 만나 항구에 빨리 닿았다.', '항해', {});
  ev('밀수선', '밤에 조용한 배가 따라온다.', '밀수', {}, [
    { t: '물건을 산다', res: '값싼 물건을 샀다.', fx: { gold: -40, item: { potion2: 1, salt: 3 } } },
    { t: '무시한다', res: '배는 사라졌다.', fx: {} }]);
  ev('해적의 유인', '해적이 상선인 척 다가온다.', '해적', {}, [
    { t: '싸운다', act: 'seaBattlePirate' },
    { t: '도망친다', res: '달아났다.', fx: { fatigue: 6 } }]);
  ev('바다의 눈', '물속에서 거대한 눈이 떠졌다.', '괴물', { damage: 10 });
  ev('문어 다리', '배 밑에서 다리가 올라온다.', '괴물', { damage: 12 }, [
    { t: '베어 낸다', res: '다리를 베었다. 문어 고기를 얻었다.', fx: { item: { crab: 2 }, damage: 6 } },
    { t: '도망친다', res: '벗어났다.', fx: { damage: 8 } }]);
  ev('상어', '상어 지느러미가 뱃전을 돈다.', '괴물', { damage: 6 });
  ev('불꽃 섬 근처', '수평선이 붉다. 불꽃 섬이다.', '발견', { fatigue: 3 });
  ev('얼음 조각', '얼음이 배를 스친다.', '바람', { damage: 8 });
  ev('바다 안개', '소금 냄새가 이상하게 달다.', '안개', { fatigue: 3 });
  ev('바다의 노래', '멀리서 노랫소리가 들린다.', '괴물', { fatigue: 4 }, [
    { t: '노래를 듣는다', res: '정신이 아찔했다. 그러나 아름다웠다.', fx: { damage: 5, fatigue: 6 } },
    { t: '귀를 막는다', res: '노래를 피했다.', fx: {} }]);
  ev('항구 소식', '다른 배가 항구 소식을 전한다.', '교역', {});
  ev('전염병', '선원 하나가 열이 난다.', '병', { fatigue: 5 }, [
    { t: '치료한다', res: '약초로 열을 내렸다.', fx: { item: { herb: -2 }, fatigue: 2 } },
    { t: '격리한다', res: '다른 선원을 지켰다.', fx: { fatigue: 4 } }]);
  ev('선원 다툼', '선원 둘이 주먹다짐을 했다.', '무리', { fatigue: 3 }, [
    { t: '말린다', res: '싸움을 말렸다.', fx: { fatigue: 2 } },
    { t: '벌을 준다', res: '규율을 세웠다. 사기가 조금 떨어졌다.', fx: { fatigue: 3 } }]);
  ev('보급 부족', '물과 식량이 줄었다.', '보급', { food: -6 });
  ev('고기잡이', '그물을 던져 물고기를 잡았다.', '보급', { item: { fish: 5 }, food: 4 });
  ev('빗물 받기', '빗물을 받아 물을 채웠다.', '보급', { food: 2 });
  ev('표류자', '넷판에 매달린 사람을 발견했다.', '발견', {}, [
    { t: '구한다', res: '사람을 구했다. 선원이 되겠다고 한다.', fx: { crew: 1 } },
    { t: '지나간다', res: '지나쳤다. 마음이 무겁다.', fx: {} }]);
  ev('밀수품 상자', '물 위에 상자가 떠 있다.', '발견', { item: { silk: 2, amber: 1 } });
  ev('지도 조각', '병 속에서 지도 조각이 나왔다.', '발견', { item: { rune: 1 } });
  ev('낡은 닻', '닻이 걸려 배가 멈췄다.', '폭풍', { fatigue: 4 });
  ev('바람의 정령', '돛 위로 바람의 정령이 앉았다.', '발견', {}, [
    { t: '인사한다', res: '정령이 돛을 밀어 주었다.', fx: { speed: 2, fatigue: -3 } },
    { t: '검을 뽑는다', res: '정령이 사라졌다.', fx: { fatigue: 3 } }]);
  ev('물의 정령', '물결이 손처럼 배를 밀었다.', '발견', { fatigue: -2 });
  ev('불의 정령', '돛 끝에 불꽃이 맺혔다.', '발견', { damage: 4 }, [
    { t: '불을 받는다', res: '따뜻한 불씨를 얻었다.', fx: { item: { emberstone: 1 } } },
    { t: '끈다', res: '불꽃이 꺼졌다.', fx: {} }]);
  ev('해적의 섬', '해적 깃이 여러 개 보인다.', '해적', { fatigue: 4 });
  ev('군선', '왕도의 군선이 검문한다.', '항해', {}, [
    { t: '순순히 검문받는다', res: '무사히 통과했다.', fx: {} },
    { t: '도망친다', res: '달아났지만 평판이 떨어졌다.', fx: { rep: { 항구: -4 }, fatigue: 6 } }]);
  ev('밀수 검문', '세관이 배를 살핀다.', '밀수', {}, [
    { t: '뇌물을 준다', res: '조용히 통과했다.', fx: { gold: -50 } },
    { t: '숨긴다', res: '숨겼다. 위험했다.', fx: { fatigue: 4 } }]);
  ev('바다의 시장', '물 위에 배들이 모여 장을 연다.', '교역', {}, [
    { t: '물건을 산다', res: '싸게 샀다.', fx: { gold: -60, item: { potion2: 2, silk: 2 } } },
    { t: '구경만 한다', res: '구경했다.', fx: {} }]);
  ev('붉은 달', '달이 붉다. 선원들이 조용해졌다.', '평온', { fatigue: 2 });
  ev('별이 떨어진다', '별똥별이 바다로 떨어졌다.', '발견', { item: { stardust: 1 } });
  ev('큰 거북', '거대한 거북이 배 옆을 지나간다.', '발견', { fatigue: -2 });
  ev('바다의 성', '물 위에 성 같은 것이 떠 있다.', '발견', { fatigue: 3 });
  ev('돛이 찢어졌다', '돛이 찢어졌다. 바느질이 필요하다.', '폭풍', { damage: 8, fatigue: 5 });
  ev('닻줄이 끊겼다', '닻줄이 끊어져 떠내려갔다.', '폭풍', { damage: 4, fatigue: 4 });
  ev('키가 흔들린다', '키가 흔들려 배가 옆으로 간다.', '폭풍', { fatigue: 5 });
  ev('구명정', '구명정 하나가 떠 있다.', '발견', { item: { rope: 1, bread2: 1 } });
  ev('항해 일지', '다른 배의 항해 일지가 떠 있다.', '발견', { item: { book: 1 } });
  ev('바람의 노래', '돛이 노래하는 것 같다.', '평온', { fatigue: -3 });
  ev('잿불 바다', '바다 위로 재가 내린다.', '발견', { damage: 2, fatigue: 3 });
  ev('조용한 아침', '바다가 거울처럼 잔잔하다.', '평온', { fatigue: -5, food: 1 });
  ev('먼 항구', '멀리 항구의 불빛이 보인다.', '평온', { fatigue: -2 });
  window.VOYAGE_EVENTS = EV;

  window.SEA_RANKS = ['선원', '갑판장', '키잡이', '항해사', '선장', '해적 선장', '바다의 왕'];
  window.CREW_ROLES = {
    navigator: { n: '키잡이', desc: '항해 사건에서 피해를 줄인다.' },
    gunner: { n: '포수', desc: '해전 포격이 강해진다.' },
    cook: { n: '조리', desc: '항해 중 식량 소모가 줄어든다.' },
    lookout: { n: '망보기', desc: '발견과 도망이 빨라진다.' },
    boatswain: { n: '갑판장', desc: '등선과 나포가 강해진다.' },
    healer: { n: '치료', desc: '부상과 피로가 빨리 낫는다.' }
  };
  window.seaInit = function () {
    if (!G.sea) G.sea = { ships: [], active: '', rank: 0, infamy: 0, ports: [], goods: {}, events: 0, trade: [], wins: 0, built: 0, captured: 0, crew: { navigator: 0, gunner: 0, cook: 0, lookout: 0, boatswain: 0, healer: 0 } };
    if (!G.sea.goods) G.sea.goods = {};
    if (!G.sea.ports) G.sea.ports = [];
    if (!G.sea.crew) G.sea.crew = { navigator: 0, gunner: 0, cook: 0, lookout: 0, boatswain: 0, healer: 0 };
  };
  window.activeShip = function () {
    seaInit();
    var s = byId(G.sea.ships, G.sea.active, 'id');
    return s || G.sea.ships[0] || null;
  };
  window.shipStat = function (s) {
    var sp = SHIP[s.shipId]; if (!sp) return { atk: 0, def: 0, spd: 0, cargo: 0, crew: 0 };
    var u = s.up || 0;
    return { atk: sp.atk + u * 2, def: sp.def + u * 2, spd: sp.spd + Math.floor(u / 2), cargo: sp.cargo + u, crew: sp.crew + u };
  };
  window.seaOpen = function () {
    if (!G.flags.seaOpen) { G.flags.seaOpen = 1; }
    if (!G.sea || !G.sea.ships.length) {
      seaInit();
      if (G.gold >= 240) { /* 안내만; 실제 구매는 화면에서 */ }
    }
    go('sea');
  };
  ACT.seaBuyShip = function (id) {
    seaInit();
    var sp = SHIP[id]; if (!sp) return;
    if (G.sea.ships.length >= 6) { toast('배는 여섯 척까지만 가질 수 있다'); return; }
    if (G.gold < sp.price) { toast('금화가 모자란다'); return; }
    if (sp.need) for (var m in sp.need) if (!hasItem(m, sp.need[m])) { toast(itemName(m) + ' ' + sp.need[m] + '이(가) 필요하다'); return; }
    if (sp.need) for (var m2 in sp.need) takeItem(m2, sp.need[m2]);
    gold(-sp.price);
    var s = { id: 'sh' + Date.now() + rnd(99), shipId: id, name: sp.name, hp: sp.def * 4 + 40, up: 0 };
    G.sea.ships.push(s); if (!G.sea.active) G.sea.active = s.id;
    G.flags.seaOpen = 1;
    G.stats.shipsOwned = G.sea.ships.length; G.stats.shipsBuilt = (G.stats.shipsBuilt || 0) + 1;
    toast(sp.name + '을(를) 샀다'); achCheck(); render();
  };
  ACT.seaBuildShip = function (id) {
    var sp = SHIP[id]; if (!sp) return;
    if (!G.city.founded) { toast('배를 지으려면 항구와 재료가 필요하다'); return; }
    if (G.city.res.wood < 20) { toast('영지 목재 20이 필요하다'); return; }
    G.city.res.wood -= 20;
    var save = G.gold; G.gold = save; // 가격은 재료로 대신
    ACT.seaBuyShip(id);
  };
  ACT.seaSetActive = function (id) { if (G.sea) { G.sea.active = id; render(); } };
  ACT.seaUpgrade = function (id) {
    seaInit();
    var s = byId(G.sea.ships, id, 'id'); if (!s) return;
    var u = s.up || 0;
    if (u >= 6) { toast('더 강화할 수 없다'); return; }
    var cost = 200 + u * 180;
    if (G.gold < cost) { toast('금화 ' + cost + '이 필요하다'); return; }
    if (!hasItem('wood', 4 + u)) { toast('목재가 필요하다'); return; }
    takeItem('wood', 4 + u); gold(-cost); s.up = u + 1;
    toast(s.name + ' 강화 · +' + s.up); render();
  };
  ACT.seaCrew = function (role) {
    seaInit();
    if (G.gold < 120) { toast('금화 120이 필요하다'); return; }
    gold(-120); G.sea.crew[role] = (G.sea.crew[role] || 0) + 1;
    toast(CREW_ROLES[role].n + '을(를) 한 명 더 태웠다'); render();
  };
  ACT.seaSail = function (n) {
    seaInit();
    var ship = activeShip();
    if (!ship) { toast('먼저 배를 구해야 한다'); return; }
    var st = shipStat(ship);
    if (G.food === undefined) { }
    if ((G.bag.fish || 0) < 1 && (G.bag.bread2 || 0) < 1 && (G.bag.bread || 0) < 1 && G.hunger < 20) { toast('먹을 것이 없다 · 항해 전에 식량을 챙겨라'); return; }
    G.stats.voyages = (G.stats.voyages || 0) + 1;
    advance(6);
    G.hunger = clamp(G.hunger - (G.sea.crew.cook ? 4 : 6), 0, 100);
    G.fatigue = clamp(G.fatigue + (G.sea.crew.healer ? 3 : 6), 0, 100);
    if (G.sea.crew.cook) { if ((G.bag.fish || 0) > 0) takeItem('fish', 1); }
    else { if ((G.bag.fish || 0) > 0) takeItem('fish', 1); else if ((G.bag.bread2 || 0) > 0) takeItem('bread2', 1); else if ((G.bag.bread || 0) > 0) takeItem('bread', 1); }
    var evs = [];
    var count = n || 1;
    for (var i = 0; i < count; i++) evs.push(pick(EV));
    G.sea.events += count;
    var out = '<h3>항해</h3>';
    var totalFx = {};
    evs.forEach(function (e) { out += '<p class="lead"><b>' + e.name + '</b><br>' + e.body + '</p>'; applySeaFx(e.fx, totalFx); });
    seaInit();
    if (G.sea.rank < 1 && G.stats.voyages >= 3) { G.sea.rank = 1; toast('갑판장이 되었다'); }
    if (G.sea.rank < 2 && G.stats.voyages >= 8) { G.sea.rank = 2; }
    if (G.sea.rank < 3 && G.stats.voyages >= 15 && G.stats.navalWins >= 2) { G.sea.rank = 3; }
    if (G.sea.rank < 4 && G.stats.voyages >= 30 && G.stats.navalWins >= 5) { G.sea.rank = 4; toast('선장이 되었다'); }
    if (G.sea.rank < 5 && G.stats.navalWins >= 10 && G.stats.shipsCaptured >= 3) { G.sea.rank = 5; }
    if (G.sea.rank < 6 && G.stats.navalWins >= 25 && G.stats.shipsCaptured >= 10) { G.sea.rank = 6; }
    out += '<div class="small">바다 단계 · ' + SEA_RANKS[G.sea.rank] + ' · 항해 ' + G.stats.voyages + '번</div>';
    modal(out + '<button class="btn gold wide mt10" onclick="closeModal();render()">항구로 돌아간다</button>');
    achCheck();
  };
  window.applySeaFx = function (fx, total) {
    if (!fx) return;
    if (fx.damage) { G.hp = Math.max(1, G.hp - Math.round(fx.damage * (G.sea.crew.healer ? .7 : 1))); }
    if (fx.fatigue) G.fatigue = clamp(G.fatigue + fx.fatigue, 0, 100);
    if (fx.item) for (var k in fx.item) { if (fx.item[k] > 0) addItem(k, fx.item[k]); else takeItem(k, -fx.item[k]); }
    if (fx.gold) gold(fx.gold);
    if (fx.rep) for (var r in fx.rep) addRep(r, fx.rep[r]);
    if (fx.crew) { toast('선원이 늘었다'); }
  };
  /* 해전 */
  ACT.seaBattlePirate = function () { startSeaBattle('pirate', 1); };
  window.startSeaBattle = function (kind, tier) {
    seaInit();
    var ship = activeShip(); if (!ship) { toast('배가 없다'); return; }
    var st = shipStat(ship);
    var names = { pirate: '해적선', navy: '군선', monster: '바다 괴물', merchant: '상선' };
    var foe = { name: names[kind] || '적선', hp: 60 + tier * 40, maxHp: 60 + tier * 40, atk: 8 + tier * 5, def: 3 + tier * 2, kind: kind, tier: tier, wind: pick(['순풍', '역풍', '옆바람']), formation: '횡진' };
    UI.sea = { foe: foe, round: 1, log: ['『' + foe.name + '』이(가) 다가온다. 바람은 ' + foe.wind + '.'], done: false, formation: '횡진', boarding: 0, fire: 0 };
    go('seabattle');
  };
  window.seaDmg = function (mult) {
    var ship = activeShip(), st = shipStat(ship), B = UI.sea;
    var wind = B.foe.wind === '순풍' ? 1.15 : B.foe.wind === '역풍' ? .85 : 1;
    var form = B.formation === '학익진' ? 1.15 : B.formation === '어린진' ? 1.25 : B.formation === '방원진' ? .9 : 1;
    var crew = 1 + (G.sea.crew.gunner || 0) * .08;
    var job = jobHas('포술') ? 1.2 : jobHas('항해') ? 1.1 : 1;
    var d = Math.max(1, Math.round((st.atk * mult * wind * form * crew * job) - B.foe.def * .5));
    B.foe.hp = Math.max(0, B.foe.hp - d);
    B.log.push('우리 배의 공격! ' + d + ' 피해.');
    return d;
  };
  ACT.seaAttack = function () { seaTurn(1); };
  ACT.seaRam = function () { seaTurn(1.6); };
  ACT.seaFire = function () {
    var B = UI.sea; if (!B || B.done) return;
    if (!hasItem('ashdust', 1)) { toast('불을 붙일 재의 가루가 없다'); return; }
    takeItem('ashdust', 1); B.fire = 2; seaTurn(1.2);
  };
  ACT.seaBoard = function () {
    var B = UI.sea; if (!B || B.done) return;
    var p = .4 + (G.sea.crew.boatswain || 0) * .1 + (jobHas('약탈') ? .15 : 0) + (G.stats.wins || 0) * .002;
    if (chance(clamp(p, .2, .9))) {
      B.boarding = 1; B.foe.hp = 0;
      B.log.push('등선에 성공했다! 적선을 사로잡았다.');
      finishSea(true);
    } else { B.log.push('등선에 실패했다. 갑판이 흔들린다.'); seaTurn(.5); }
  };
  ACT.seaFormation = function (f) { if (UI.sea) { UI.sea.formation = f; toast('진형 · ' + f); render(); } };
  ACT.seaFlee = function () {
    var B = UI.sea; if (!B || B.done) return;
    var p = .5 + (G.sea.crew.lookout || 0) * .1;
    if (chance(p)) { B.done = true; B.log.push('도망쳤다.'); render(); }
    else { B.log.push('도망치지 못했다.'); seaTurn(0); }
  };
  function seaTurn(mult) {
    var B = UI.sea; if (!B || B.done) return;
    if (mult > 0) seaDmg(mult);
    if (B.foe.hp <= 0) { finishSea(false); return; }
    if (B.fire > 0) { var fd = Math.round(B.foe.maxHp * .08); B.foe.hp = Math.max(0, B.foe.hp - fd); B.log.push('불이 번진다. ' + fd + ' 피해.'); B.fire--; }
    var st = shipStat(activeShip());
    var d = Math.max(1, Math.round(B.foe.atk * (B.formation === '방원진' ? .7 : 1) - st.def * .5));
    G.hp = Math.max(0, G.hp - Math.round(d * .5));
    activeShip().hp = Math.max(0, activeShip().hp - d);
    B.log.push(B.foe.name + '의 공격! 배가 ' + d + ' 피해를 입었다.');
    B.round++;
    if (G.hp <= 0 || activeShip().hp <= 0) { finishSea(false, true); return; }
    render();
  }
  function finishSea(boarded) {
    var B = UI.sea; if (!B || B.done) return;
    B.done = true;
    G.stats.navalWins = (G.stats.navalWins || 0) + 1;
    var loot = 60 + B.foe.tier * 40;
    gold(loot);
    addItem('salt', 2); if (chance(.5)) addItem('silk', 1);
    if (boarded || (B.foe.kind === 'pirate' && chance(.5))) {
      var sp = SHIP[pick(['s02', 's05', 's12', 's15', 's24'])];
      if (G.sea.ships.length < 6 && G.gold >= 0) {
        var s = { id: 'sh' + Date.now() + rnd(99), shipId: sp.id, name: sp.name, hp: sp.def * 4 + 40, up: 0 };
        G.sea.ships.push(s); G.stats.shipsCaptured = (G.stats.shipsCaptured || 0) + 1;
        G.stats.shipsOwned = G.sea.ships.length;
        B.log.push(sp.name + '을(를) 나포했다!');
      }
    }
    if (B.foe.kind === 'pirate') { G.sea.infamy = (G.sea.infamy || 0) + 2; }
    B.log.push('해전에서 이겼다. 금화 ' + loot + '을 얻었다.');
    autoSave(); achCheck(); render();
  }
  ACT.seaBattleEnd = function () {
    UI.sea = null;
    if (G.hp <= 0) { G.hp = 1; go('sea'); return; }
    go('sea');
  };
  ACT.seaTradeBuy = function (good, price) {
    seaInit();
    if (G.gold < price) { toast('금화가 모자란다'); return; }
    gold(-price); G.sea.goods[good] = (G.sea.goods[good] || 0) + 1;
    toast(itemName(good) + '을(를) 샀다'); render();
  };
  ACT.seaTradeSell = function (good, price) {
    seaInit();
    if (!(G.sea.goods[good] > 0)) { toast('팔 물건이 없다'); return; }
    G.sea.goods[good]--; gold(price);
    G.stats.tradeProfit = (G.stats.tradeProfit || 0) + (price - 1);
    toast(itemName(good) + '을(를) ' + price + '금화에 팔았다'); render();
  };
  window.seaPrice = function (good, portId) {
    var base = ITEMS[good] ? ITEMS[good].price : 10;
    var seed = (portId || '').length * 7 + (good || '').length * 13 + G.day;
    var v = base * (0.75 + (Math.sin(seed) + 1) * .25);
    if (G.sea && G.sea.rank >= 3) v *= .95;
    if (jobHas('밀수')) v *= .93;
    return Math.max(1, Math.round(v));
  };
  ACT.seaOffer = function (portId) {
    seaInit();
    var p = portById(portId); if (!p) return;
    if (G.sea.ports.indexOf(portId) < 0) G.sea.ports.push(portId);
    var hs = '<h3>' + p.name + '</h3><p class="lead">' + p.kind + ' · 위험 ' + p.danger + '<br>' + p.desc + '</p>';
    hs += '<div class="small">특산물 · ' + p.goods.map(function (g) { return itemName(g); }).join(' · ') + '</div>';
    hs += '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();A(\'seaSail\',1)">항해한다</button><button class="btn" onclick="closeModal();A(\'seaMarket\',\'' + portId + '\')">교역한다</button></div>';
    hs += '<button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>';
    modal(hs);
  };
  ACT.seaMarket = function (portId) {
    seaInit();
    var p = portById(portId); if (!p) return;
    var goods = p.goods.concat(['grain', 'fish', 'salt', 'silk']);
    var set = {}; goods.forEach(function (g) { set[g] = 1; });
    var list = Object.keys(set);
    var hs = '<h3>' + p.name + ' 교역</h3><p class="lead">값은 날마다 다르다. 싸게 사서 비싼 항구에 팔아라.</p>';
    list.forEach(function (g) {
      var bp = seaPrice(g, portId), sp = Math.round(bp * .8);
      hs += '<div class="row between mb6"><span>' + itemName(g) + ' <span class="small">가진 ' + (G.sea.goods[g] || 0) + '</span></span>' +
        '<span><button class="btn sm" onclick="A(\'seaTradeBuy\',\'' + g + '\',' + bp + ')">사기 ' + bp + '</button> ' +
        '<button class="btn sm ghost" onclick="A(\'seaTradeSell\',\'' + g + '\',' + sp + ')">팔기 ' + sp + '</button></span></div>';
    });
    hs += '<button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>';
    modal(hs);
  };
})();
