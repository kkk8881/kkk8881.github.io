/* ── 세력 운영: 인재·내정·외교·계략·공성·판도 ─────────────── */
(function () {
  var FACTIONS = [
    { id: 'red', name: '붉은 사슴', color: '붉은', ruler: '공작 아셀', trait: '명예를 중히 여긴다' },
    { id: 'blue', name: '푸른 종', color: '푸른', ruler: '왕 리온', trait: '법을 앞세운다' },
    { id: 'gold', name: '황금 수레', color: '황금', ruler: '상단장 마르', trait: '값을 먼저 본다' },
    { id: 'black', name: '검은 강', color: '검은', ruler: '장군 베른', trait: '병사를 소모품으로 본다' },
    { id: 'white', name: '흰 매', color: '흰', ruler: '여왕 노엘', trait: '사람을 아낀다' }
  ];
  var CITIES = [
    ['성문 고을', 'red', 2, 3, 60, 70, 800, 60], ['강가 성', 'blue', 4, 2, 70, 75, 1200, 80],
    ['수레 항', 'gold', 3, 5, 55, 65, 600, 50], ['검은 성', 'black', 3, 2, 80, 60, 1500, 90],
    ['눈의 성', 'white', 2, 4, 65, 80, 700, 70], ['돌다리', 'red', 3, 3, 50, 60, 500, 40],
    ['은빛 항', 'gold', 2, 6, 60, 70, 650, 55], ['높은 성', 'white', 4, 3, 75, 85, 900, 75]
  ];
  var TALENTS = [
    ['장수 아셀', 'red', '기병', 88, '명예', '충성', 60, '아들을 잃었다'], ['참모 마루', 'red', '책략', 82, '실리', '야심', 40, '출신이 낮다'],
    ['장수 베른', 'black', '공성', 90, '공', '충성', 55, '성을 잃은 적 있다'], ['참모 은하', 'black', '첩보', 80, '지식', '냉정', 35, '적과 편지를 주고받았다'],
    ['장수 카이', 'blue', '기병', 84, '야심', '야심', 30, '왕을 노린다'], ['참모 도담', 'blue', '지형', 78, '의리', '충성', 70, '다리를 못 놓았다'],
    ['장수 노엘', 'white', '방어', 86, '사람', '충성', 75, '가족을 잃었다'], ['참모 리아', 'white', '외교', 83, '평화', '충성', 65, '여성이라 무시받는다'],
    ['장수 팔크', 'gold', '유격', 79, '약탈', '야심', 25, '마을을 태웠다'], ['참모 곤', 'gold', '보급', 81, '돈', '충성', 50, '곡식을 비싸게 판다']
  ];
  window.TK_FACTIONS = FACTIONS; window.TK_CITIES = CITIES; window.TK_TALENTS = TALENTS;
  window.tkInit = function () {
    if (!G.tk) G.tk = { cities: {}, talents: {}, diplo: {}, schemes: [], day: 0, player: 'red', log: [] };
    var T = G.tk;
    if (!T.cities) T.cities = {};
    if (!Object.keys(T.cities).length) CITIES.forEach(function (c) { T.cities[c[0]] = { name: c[0], owner: c[1], agri: c[2], commerce: c[3], order: c[4], mood: c[5], troops: c[6], food: c[7], wall: 3 + rnd(3), siegeBonus: 0 }; });
    if (!T.talents) T.talents = {};
    if (!Object.keys(T.talents).length) TALENTS.forEach(function (t) { T.talents[t[0]] = { name: t[0], faction: t[1], type: t[2], skill: t[3], value: t[4], temper: t[5], loyalty: t[6], story: t[7], alive: 1, bond: 20 }; });
    if (!T.diplo) T.diplo = {};
    return T;
  };
  window.tkCity = function (n) { tkInit(); return G.tk.cities[n]; };
  window.tkFactionPower = function (fid) {
    var T = tkInit(), n = 0;
    Object.keys(T.cities).forEach(function (k) { if (T.cities[k].owner === fid) n += T.cities[k].troops + T.cities[k].food * 2 + T.cities[k].agri * 20 + T.cities[k].commerce * 20; });
    return n;
  };
  window.tkIncome = function (fid) {
    var T = tkInit(), n = 0;
    Object.keys(T.cities).forEach(function (k) { var c = T.cities[k]; if (c.owner === fid) n += c.agri * 2 + c.commerce * 3 + Math.round(c.mood / 10); });
    return n;
  };
  /* 내정 */
  window.tkDevelop = function (city, what) {
    var c = tkCity(city); if (!c) return { ok: false, msg: '없는 성' };
    var cost = what === '군량' ? 30 : 40;
    if (G.gold < cost) return { ok: false, msg: cost + '금화가 모자란다' };
    gold(-cost);
    if (what === '농업') c.agri++;
    else if (what === '상업') c.commerce++;
    else if (what === '치안') c.order = clamp(c.order + 5, 0, 100);
    else if (what === '민심') c.mood = clamp(c.mood + 5, 0, 100);
    else if (what === '군량') c.food += 30;
    else if (what === '병력') c.troops += 100;
    return { ok: true, msg: c.name + '의 ' + what + '을(를) 올렸다', city: c };
  };
  /* 인재 등용 */
  window.tkRecruit = function (name, method) {
    var T = tkInit(), t = T.talents[name];
    if (!t) return { ok: false, msg: '그런 인재가 없다' };
    if (t.faction === T.player) return { ok: false, msg: '이미 내 사람이다' };
    var chanceOk = { '설득': .35, '선물': .5, '추천': .55, '포로회유': .45 }[method] || .3;
    chanceOk += (100 - t.loyalty) / 300;
    if (method === '선물') { if (G.gold < 100) return { ok: false, msg: '선물 100금화가 모자란다' }; gold(-100); }
    if (chance(chanceOk)) {
      t.faction = T.player; t.loyalty = 30; t.bond = 25;
      return { ok: true, msg: t.name + '을(를) 데려왔다 · 처음에는 충성이 낮다' };
    }
    t.loyalty = clamp(t.loyalty + 5, 0, 100);
    return { ok: false, msg: t.name + '이(가) 거절했다 · 원래 주인에게 알릴 것이다' };
  };
  window.tkGiftTalent = function (name, amount) {
    var T = tkInit(), t = T.talents[name];
    if (!t || t.faction !== T.player) return { ok: false, msg: '내 사람이 아니다' };
    if (G.gold < amount) return { ok: false, msg: '금화가 모자란다' };
    gold(-amount); t.bond = clamp(t.bond + 8, 0, 100); t.loyalty = clamp(t.loyalty + 5, 0, 100);
    return { ok: true, msg: t.name + '의 충성이 올랐다' };
  };
  window.tkTalentBetray = function () {
    var T = tkInit(), out = [];
    Object.keys(T.talents).forEach(function (k) {
      var t = T.talents[k];
      if (t.faction === T.player && t.loyalty < 25 && chance(.2)) { t.faction = 'blue'; out.push(t.name); }
    });
    return out;
  };
  /* 외교 */
  window.tkDiplo = function (other, type, envoy) {
    var T = tkInit();
    var skill = (envoy && T.talents[envoy] ? T.talents[envoy].skill : 50) / 100;
    var ok = chance(clamp(.3 + skill * .5, .1, .9));
    T.diplo[T.player + '|' + other] = ok ? type : '결렬';
    return { ok: ok, msg: ok ? other + '과(와) ' + type + '을(를) 맺었다' : other + '이(가) 사자를 돌려보냈다' };
  };
  /* 계략 */
  window.tkScheme = function (city, type) {
    var T = tkInit(), c = tkCity(city);
    if (!c) return { ok: false, msg: '없는 성' };
    var ok = chance(type === '성문 열기' ? .35 : type === '매수' ? .5 : .45);
    if (ok) {
      c.siegeBonus = (c.siegeBonus || 0) + (type === '성문 열기' ? 40 : 20);
      T.schemes.push({ city: city, type: type, day: G.day, ok: 1 });
      return { ok: true, msg: c.name + '에서 ' + type + '이(가) 통했다 · 다음 공성이 쉬워진다', bonus: c.siegeBonus };
    }
    c.order = clamp(c.order + 5, 0, 100);
    T.schemes.push({ city: city, type: type, day: G.day, ok: 0 });
    return { ok: false, msg: type + '이(가) 실패했다 · 성의 경계가 세졌다' };
  };
  /* 공성 */
  window.tkSiege = function (city, mode, cmdr) {
    var T = tkInit(), c = tkCity(city);
    if (!c) return { ok: false, msg: '없는 성' };
    if (c.owner === T.player) return { ok: false, msg: '내 성이다' };
    var mine = null;
    Object.keys(T.cities).forEach(function (k) { if (T.cities[k].owner === T.player && (!mine || T.cities[k].troops > mine.troops)) mine = T.cities[k]; });
    if (!mine) return { ok: false, msg: '내 성이 없다' };
    var cm = cmdr && T.talents[cmdr] ? T.talents[cmdr] : null;
    var power = mine.troops * .6 + (cm ? cm.skill * 8 : 0);
    var def = c.troops * .4 + c.wall * 25 + c.order * 2;
    if (mode === '공성') { power *= 1.1; def *= 1.15; }
    if (mode === '야전') { power *= 1.25; def *= .9; }
    power += (c.siegeBonus || 0) * 6;
    var win = power > def * (0.9 + Math.random() * .3);
    advance(3);
    if (win) {
      c.owner = T.player; c.siegeBonus = 0; c.mood = clamp(c.mood - 15, 0, 100);
      c.troops = Math.round(mine.troops * .6);
      mine.troops = Math.round(mine.troops * .4);
      return { ok: true, win: 1, msg: c.name + '을(를) 함락했다 · 판도가 바뀌었다', power: Math.round(power), def: Math.round(def) };
    }
    mine.troops = Math.round(mine.troops * .6);
    c.troops = Math.round(c.troops * .8);
    return { ok: false, win: 0, msg: c.name + '을(를) 함락하지 못했다 · 병력을 잃었다', power: Math.round(power), def: Math.round(def) };
  };
  window.tkHeroDeath = function (name) {
    var T = tkInit(), t = T.talents[name];
    if (!t) return { ok: false, msg: '없는 인재' };
    t.alive = 0;
    var lost = 0;
    Object.keys(T.cities).forEach(function (k) { if (T.cities[k].owner === t.faction) { T.cities[k].mood = clamp(T.cities[k].mood - 15, 0, 100); lost++; } });
    return { ok: true, msg: t.name + '이(가) 죽었다 · ' + lost + '성의 민심과 사기가 흔들린다' };
  };
  window.tkDay = function () {
    var T = tkInit(), lines = [];
    Object.keys(T.cities).forEach(function (k) {
      var c = T.cities[k];
      if (chance(.25)) c.food += 2;
      if (chance(.1)) c.troops += 20;
    });
    // AI: 가장 큰 세력을 견제
    var big = FACTIONS.map(function (f) { return { id: f.id, p: tkFactionPower(f.id) }; }).sort(function (a, b) { return b.p - a.p; })[0];
    if (big && big.id !== T.player && chance(.12)) {
      var target = null;
      Object.keys(T.cities).forEach(function (k) { if (T.cities[k].owner === T.player && (!target || T.cities[k].troops < target.troops)) target = T.cities[k]; });
      if (target) {
        var atk = Math.round(big.p / 100);
        if (chance(.5)) { target.owner = big.id; lines.push(big.id + ' 세력이 ' + target.name + '을(를) 가져갔다'); }
        else { target.troops = Math.max(0, target.troops - atk); lines.push(big.id + ' 세력이 ' + target.name + '을(를) 쳤다'); }
      }
    }
    T.day++;
    if (lines.length) T.log = T.log.concat(lines).slice(-10);
    return lines;
  };
  window.tkFacts = function () {
    var T = tkInit();
    var own = {}; FACTIONS.forEach(function (f) { own[f.id] = 0; });
    Object.keys(T.cities).forEach(function (k) { own[T.cities[k].owner] = (own[T.cities[k].owner] || 0) + 1; });
    return { factions: FACTIONS.length, cities: Object.keys(T.cities).length, talents: Object.keys(T.talents).length, ownership: own, playerCities: own[T.player] || 0, schemes: T.schemes.length };
  };
})();
