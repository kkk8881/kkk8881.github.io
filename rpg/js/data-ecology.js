/* ── 들짐승과 풀: 지역·계절·때·포식 관계 ─────────────────── */
(function () {
  var A = [
    ['deer', '사슴', ['forest', 'plains', 'village'], '낮', '봄·여름·가을', '무리', '겁이 많다', '풀과 잎', '사냥꾼', ['불'], '가는 다리, 뿔', 'meat', 8],
    ['boar', '멧돼지', ['forest', 'swamp', 'plains'], '밤', '가을·겨울', '무리', '사나움', '뿌리와 도토리', '늑대', ['불'], '두꺼운 살, 엄니', 'meat', 5],
    ['wolf', '늑대', ['forest', 'peaks', 'plains'], '밤', '겨울', '무리', '사나움', '사슴·멧돼지', '없음', ['불', '소리'], '목덜미', 'leather', 3],
    ['bear', '곰', ['peaks', 'forest'], '밤', '봄·여름', '홀로', '사나움', '열매·물고기', '없음', ['불'], '코', 'fur', 1],
    ['eagle', '독수리', ['peaks', 'coast', 'plains'], '낮', '봄·여름', '쌍', '조심', '토끼·물고기', '없음', ['바람'], '날개', 'feather', 3],
    ['rabbit', '토끼', ['plains', 'village', 'forest'], '새벽', '봄·여름', '무리', '겁이 많다', '풀', '여우·독수리', ['소리'], '귀', 'meat', 10],
    ['fox', '여우', ['forest', 'plains'], '밤', '가을', '홀로', '조심', '토끼·꿩', '늑대', ['불'], '꼬리', 'fur', 4],
    ['pheasant', '꿩', ['plains', 'forest'], '아침', '봄·가을', '홀로', '겁이 많다', '씨앗·벌레', '여우', ['소리'], '날개', 'feather', 9],
    ['duck', '들오리', ['lake', 'swamp', 'coast'], '낮', '가을·겨울', '무리', '겁이 많다', '물풀', '독수리', ['소리'], '날개', 'feather', 9],
    ['seal', '물개', ['coast'], '낮', '겨울', '무리', '조심', '물고기', '상어', ['창'], '목', 'fur', 3],
    ['elk', '큰사슴', ['forest', 'peaks'], '새벽', '가을', '홀로', '조심', '풀과 나무껍질', '늑대', ['불'], '뿔', 'horn', 2],
    ['snake', '뱀', ['swamp', 'plains'], '낮', '여름', '홀로', '사나움', '쥐·개구리', '독수리', ['소리'], '머리', 'snakeskin', 4],
    ['frog', '개구리', ['swamp', 'lake'], '밤', '여름', '무리', '겁이 많다', '벌레', '뱀', ['소리'], '피부', 'herb', 8],
    ['owl', '부엉이', ['forest', 'ruins'], '밤', '겨울', '홀로', '조심', '쥐', '없음', ['빛'], '눈', 'feather', 3],
    ['bat', '박쥐', ['ruins', 'canyon'], '밤', '여름', '무리', '겁이 많다', '벌레', '부엉이', ['빛', '소리'], '귀', 'leather', 6],
    ['goat', '산양', ['peaks'], '낮', '봄·여름', '무리', '조심', '풀', '곰', ['소리'], '뿔', 'horn', 4],
    ['otter', '수달', ['lake', 'coast'], '새벽', '봄', '쌍', '조심', '물고기', '늑대', ['소리'], '털', 'fur', 2],
    ['crab', '게', ['coast', 'swamp'], '밤', '여름', '무리', '조심', '조개·죽은 것', '물개', ['소금'], '등껍질', 'crab', 8],
    ['squirrel', '다람쥐', ['forest'], '낮', '가을', '홀로', '겁이 많다', '도토리', '여우', ['소리'], '꼬리', 'fur', 7],
    ['hedgehog', '고슴도치', ['forest', 'plains'], '밤', '여름', '홀로', '조심', '벌레·열매', '여우', ['불'], '가시', 'leather', 3],
    ['crane', '두루미', ['lake', 'swamp'], '낮', '봄·가을', '무리', '겁이 많다', '물고기', '여우', ['소리'], '다리', 'feather', 4],
    ['marten', '담비', ['forest', 'peaks'], '밤', '겨울', '홀로', '사나움', '다람쥐', '늑대', ['불'], '목', 'fur', 2]
  ];
  window.ECO_ANIMALS = A.map(function (x) { return { id: x[0], name: x[1], regions: x[2], time: x[3], season: x[4], social: x[5], temper: x[6], eat: x[7], enemy: x[8], weak: x[9], look: x[10], drop: x[11], base: x[12] }; });
  var P = [
    ['herb', '약초', ['forest', 'plains', 'village', 'peaks'], '봄·여름', '상처와 열을 낫게 한다', '들길과 숲 가장자리', 12],
    ['viperleaf', '독초', ['swamp', 'forest'], '여름', '독을 만든다. 잘못 쓰면 해롭다', '습한 그늘', 6],
    ['mushroom', '버섯', ['forest', 'swamp'], '가을', '먹거나 약으로 쓴다', '썩은 나무 아래', 8],
    ['moonflower', '달꽃', ['lake', 'forest'], '여름', '밤에만 피어 약이 된다', '물가 그늘', 4],
    ['silverleaf', '은빛잎', ['forest', 'peaks'], '봄', '해독과 상처에 쓴다', '오래된 나무 아래', 3],
    ['thornwood', '가시나무', ['plains', 'canyon'], '사계절', '단단해 도구 자루가 된다', '돌밭', 6],
    ['silverbark', '은껍질나무', ['forest'], '가을', '껍질이 은빛이다. 활을 만든다', '깊은 숲', 2],
    ['mandrake', '사람뿌리', ['forest', 'ruins'], '가을', '귀한 약재. 캘 때 소리가 난다', '무덤 근처', 1],
    ['berry', '들열매', ['plains', 'forest', 'village'], '여름', '배고픔을 채운다', '덤불', 10],
    ['nut', '도토리', ['forest'], '가을', '가루로 빻아 먹는다', '참나무 아래', 9],
    ['reed', '갈대', ['swamp', 'lake'], '사계절', '엮어 자리를 만든다', '물가', 8],
    ['moss', '이끼', ['swamp', 'ruins'], '사계절', '상처를 덮는 데 쓴다', '젖은 돌', 7],
    ['gianttree', '거대 나무', ['forest'], '사계절', '큰 목재가 난다. 함부로 베면 숲이 앙갚음한다', '숲 한가운데', 1],
    ['cattail', '부들', ['swamp'], '여름', '불을 붙이는 데 쓴다', '늪 가장자리', 6],
    ['iceflower', '얼음꽃', ['peaks'], '겨울', '추위를 견디게 한다', '눈 그늘', 2],
    ['embeleaf', '잿불잎', ['canyon', 'ruins'], '여름', '불을 오래 붙인다', '따뜻한 돌틈', 4],
    ['saltgrass', '소금풀', ['coast'], '여름', '소금을 만든다', '바닷가', 5],
    ['starfern', '별고사리', ['ruins', 'forest'], '밤', '밤에 빛난다. 마법 재료', '폐허 그늘', 2]
  ];
  window.ECO_PLANTS = P.map(function (x) { return { id: x[0], name: x[1], regions: x[2], season: x[3], use: x[4], where: x[5], base: x[6] }; });
  window.ecoInit = function () {
    if (!G.eco) G.eco = { pop: {}, known: {}, over: {}, taken: 0 };
    var E = G.eco;
    if (!E.pop) E.pop = {};
    if (!E.known) E.known = {};
    if (!E.over) E.over = {};
    Object.keys(REG).forEach(function (rg) {
      if (E.pop[rg]) return;
      E.pop[rg] = {};
      ECO_ANIMALS.forEach(function (a) { if (a.regions.indexOf(rg) >= 0) E.pop[rg][a.id] = a.base; });
      ECO_PLANTS.forEach(function (p) { if (p.regions.indexOf(rg) >= 0) E.pop[rg][p.id] = p.base; });
    });
    return E;
  };
  window.ecoPop = function (rg) { ecoInit(); return G.eco.pop[rg] || {}; };
  window.ecoKnown = function (id) { ecoInit(); return !!G.eco.known[id]; };
  window.ecoName = function (id) {
    var a = byId(ECO_ANIMALS, id); if (!a) return '모르는 짐승';
    return ecoKnown(id) ? a.name : '모르는 짐승';
  };
  window.ecoDay = function () {
    var E = ecoInit();
    Object.keys(E.pop).forEach(function (rg) {
      var pop = E.pop[rg];
      // 늑대가 사슴을 줄이고, 사슴이 약초를 줄인다
      var wolf = pop.wolf || 0, deer = pop.deer || 0, herb = pop.herb || 0;
      if (wolf > 0 && deer > 0) pop.deer = Math.max(0, deer - (chance(.5) ? 1 : 0));
      if (deer > 6 && herb > 0) pop.herb = Math.max(0, herb - (chance(.3) ? 1 : 0));
      // 늑대가 없으면 사슴과 약초가 는다
      if (wolf === 0) { if (chance(.6)) pop.deer = (pop.deer || 0) + 1; if (chance(.5)) pop.herb = (pop.herb || 0) + 1; }
      // 다시 자란다
      Object.keys(pop).forEach(function (k) {
        var a = byId(ECO_ANIMALS, k), p = byId(ECO_PLANTS, k);
        var base = a ? a.base : p ? p.base : 3;
        if (pop[k] < base && chance(k === 'wolf' ? .02 : k === 'bear' ? .06 : .25)) pop[k]++;
      });
      // 계절에 따라
      Object.keys(pop).forEach(function (k) {
        var a = byId(ECO_ANIMALS, k);
        if (a && a.season.indexOf(G.season) < 0 && pop[k] > 0 && chance(.08)) pop[k]--;
      });
    });
  };
  var METHODS = {
    '활': { need: null, bonus: .1, yield: 2, desc: '멀리서 쏜다. 겁 많은 짐승에 좋다' },
    '함정': { need: ['wood', 1], bonus: -.05, yield: 2, desc: '밤에 놓아 두면 사나운 짐승도 잡힌다' },
    '올가미': { need: ['leather', 1], bonus: 0, yield: 1, desc: '무리 짐승을 한 마리만 잡는다' },
    '그물': { need: ['cloth', 1], bonus: -.1, yield: 3, desc: '여럿을 한 번에 잡는다. 새와 물고기에 좋다' },
    '낚시': { need: ['rod0', 1], bonus: .05, yield: 1, desc: '물가에서만 된다' }
  };
  window.ECO_METHODS = METHODS;
  window.ecoHunt = function (animalId, method) {
    ecoInit();
    var a = byId(ECO_ANIMALS, animalId), m = METHODS[method];
    if (!a || !m) return { ok: false, msg: '그런 사냥이 없다' };
    var pop = ecoPop(G.place);
    if ((pop[animalId] || 0) <= 0) return { ok: false, msg: '이 지역에서 사라졌다' };
    if (m.need && !hasItem(m.need[0], m.need[1])) return { ok: false, msg: itemName(m.need[0]) + ' ' + m.need[1] + '이(가) 필요하다' };
    if (method === '낚시' && !(REG[G.place].fish && REG[G.place].fish.length)) return { ok: false, msg: '물가가 아니다' };
    if (m.need) takeItem(m.need[0], m.need[1]);
    advance(2);
    var base = .55 + m.bonus;
    if (a.temper === '겁이 많다' && method === '활') base += .1;
    if (a.temper === '사나움' && method === '함정') base += .1;
    if (a.time === '밤' && isNight()) base += .1;
    if (a.time === '낮' && !isNight()) base += .05;
    if (!chance(clamp(base, .1, .9))) {
      if (chance(.25)) pop[animalId] = Math.max(0, pop[animalId] - 1);
      return { ok: false, msg: '사냥에 실패했다 · ' + (pop[animalId] || 0) + '마리 남았다' };
    }
    var n = Math.min(pop[animalId], m.yield);
    pop[animalId] -= n;
    G.eco.taken += n;
    G.eco.known[animalId] = 1;
    addItem(a.drop, n);
    if (a.drop === 'fur' && ITEMS['leather']) addItem('leather', 1);
    if (pop[animalId] <= 0) G.eco.over[animalId] = G.day;
    return { ok: true, msg: a.name + ' ' + n + '마리를 잡았다 · ' + itemName(a.drop) + ' ' + n + ' · 남은 ' + pop[animalId] + '마리', n: n, left: pop[animalId], name: a.name };
  };
  window.ecoPickPlant = function (plantId) {
    ecoInit();
    var p = byId(ECO_PLANTS, plantId), pop = ecoPop(G.place);
    if (!p) return { ok: false, msg: '그런 풀이 없다' };
    if ((pop[plantId] || 0) <= 0) return { ok: false, msg: '다 캐서 이 지역에는 없다' };
    if (p.season.indexOf(G.season) < 0 && !(p.season === '밤' && isNight())) return { ok: false, msg: '이 계절에는 나지 않는다' };
    advance(1);
    pop[plantId]--;
    G.eco.known[plantId] = 1;
    if (ITEMS[plantId]) addItem(plantId, 1);
    else addItem('herb', 1);
    if (pop[plantId] <= 0) G.eco.over[plantId] = G.day;
    return { ok: true, msg: p.name + '을(를) 캤다 · 남은 ' + pop[plantId], left: pop[plantId] };
  };
  /* 마구 잡으면 값이 오른다 */
  window.ecoPriceMul = function (itemId) {
    var E = ecoInit(), n = 0;
    Object.keys(E.pop).forEach(function (rg) { if ((E.pop[rg][itemId] || 0) <= 0 && E.over[itemId]) n++; });
    return 1 + n * .15;
  };
  window.ecoFacts = function () {
    var E = ecoInit(), gone = [];
    Object.keys(E.over).forEach(function (id) { gone.push((byId(ECO_ANIMALS, id) || byId(ECO_PLANTS, id) || {}).name || id); });
    return { animals: ECO_ANIMALS.length, plants: ECO_PLANTS.length, taken: E.taken, known: Object.keys(E.known).length, gone: gone };
  };
  ACT.ecoHuntA = function (id, method) { var r = ecoHunt(id, method); toast(r.msg); render(); };
  ACT.ecoPickA = function (id) { var r = ecoPickPlant(id); toast(r.msg); render(); };
})();
