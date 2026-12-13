/* ── 던전 1,000곳 · 1,000층 · 층 지도 · 함정 · 쉼터 ─────────── */
(function () {
  var KIND = ['무덤', '폐광', '신전 유적', '미궁', '수중 유적', '마탑', '버려진 성', '용의 굴', '동굴', '하수도',
    '지하 도시', '감옥 지하', '저주받은 저택', '모래 아래 신전', '얼음 동굴', '화산 굴', '거미굴', '곰팡이 동굴',
    '유배지', '사라진 배의 배밑', '정령의 못', '망자의 길', '지옥으로 가는 문 앞'];
  var PRE = ['잊힌', '무너진', '봉인된', '저주받은', '오래된', '검은', '얼어붙은', '불탄', '가라앉은', '숨은', '버려진', '별의', '재의', '달의', '뼈의'];
  var TERRAIN = ['돌길', '물길', '모래', '얼음', '재', '풀', '금속', '뼈', '수정', '그을음'];
  var TRAP = ['떨어지는 돌', '독가스', '가시 함정', '물이 차오름', '불길', '얼음 바닥', '거미줄', '잠기는 문', '환영', '소리 함정'];
  var TREA = ['낡은 상자', '금빛 상자', '뼈 상자', '수정 상자', '잠긴 상자', '숨은 벽 뒤의 상자', '제단 위의 보물'];
  var BOSS = ['bonesir', 'golemking', 'snowqueen', 'lakeeye', 'warlord', 'apostle', 'bonedragon', 'kargen'];
  window.DUNGEONS = [];
  function makeDun(i) {
    var deep1000 = i < 6;
    var hand = i < 60;
    var floors = deep1000 ? 1000 : hand ? (10 + (i % 4) * 10) : (3 + (i % 28));
    var kind = KIND[i % KIND.length];
    return {
      id: 'dn' + i, name: (hand ? (PRE[i % PRE.length] + ' ' + kind) : (PRE[(i * 3) % PRE.length] + ' ' + kind + ' ' + (i + 1))),
      region: Object.keys(REG)[i % Object.keys(REG).length], kind: kind, floors: floors,
      endless: i >= 6 && i % 37 === 0, lv: 1 + (i % 40), boss: BOSS[i % BOSS.length],
      hand: hand, story: hand ? (PRE[(i * 5) % PRE.length] + ' 손이 만들었다. ' + kind + ' 아래에 무엇이 잠들었는지는 아무도 모른다.') : '',
      quest: hand ? (kind + '의 비밀을 밝혀라') : '', seed: i
    };
  }
  for (var i = 0; i < 1000; i++) DUNGEONS.push(makeDun(i));
  window.dunById2 = function (id) { return byId(DUNGEONS, id); };
  window.floorInfo = function (d, f) {
    var s = (d.seed * 7919 + f * 104729) % 99991;
    var t = TERRAIN[s % TERRAIN.length];
    var boss = (f % 10 === 0) ? d.boss : null;
    if (f === 100 || f === 500 || f === 1000) boss = f === 1000 ? 'kargen' : (f === 500 ? 'bonedragon' : 'warlord');
    return {
      n: f, terrain: t, trap: TRAP[s % TRAP.length], treasure: TREA[(s >> 3) % TREA.length],
      boss: boss, rest: f % 10 === 0, danger: 1 + Math.floor(f / 20),
      name: (f % 100 === 0 ? '큰 마디 ' : '') + f + '층 · ' + t
    };
  };
  window.dunInit = function () {
    if (!G.dun) G.dun = { cur: '', floor: 1, light: 100, food: 20, visited: {}, maps: {}, best: {}, endlessBest: 0, returns: 0 };
    if (!G.dun.maps) G.dun.maps = {};
    if (!G.dun.visited) G.dun.visited = {};
    return G.dun;
  };
  window.dunEnter2 = function (id) {
    dunInit();
    var d = dunById2(id); if (!d) return;
    G.dun.cur = id; G.dun.floor = 1;
    if (!G.dun.maps[id]) G.dun.maps[id] = {};
    if (!G.dun.maps[id][1]) G.dun.maps[id][1] = { cells: [[1, 1]], pos: [1, 1] };
    G.stats.dungeons = (G.stats.dungeons || 0) + 1;
    go('dun2');
  };
  ACT.dunEnter = function (id) { dunEnter2(id); };
  ACT.dunMove = function (dx, dy) {
    dunInit();
    var d = dunById2(G.dun.cur); if (!d) { go('hub'); return; }
    var mp = G.dun.maps[d.id][G.dun.floor];
    if (!mp) { mp = { cells: [[1, 1]], pos: [1, 1] }; G.dun.maps[d.id][G.dun.floor] = mp; }
    var x = clamp(mp.pos[0] + dx, 0, 4), y = clamp(mp.pos[1] + dy, 0, 4);
    mp.pos = [x, y];
    if (!mp.cells.some(function (c) { return c[0] === x && c[1] === y; })) mp.cells.push([x, y]);
    G.dun.light = Math.max(0, G.dun.light - 1);
    if (G.dun.light <= 0) { toast('불이 꺼졌다 · 더 어두워졌다'); }
    if (chance(.25)) { var fi = floorInfo(d, G.dun.floor); toast('함정 · ' + fi.trap); G.hp = Math.max(1, G.hp - 8); }
    if (chance(.15)) { addItem(pick(['ore', 'silver', 'potion', 'boneash']), 1); toast('보물을 찾았다'); }
    if (G.dun.floor % 10 === 0 && chance(.3)) { var b = floorInfo(d, G.dun.floor).boss; if (b) startBattle(b, { boss: 1, back: 'dun2' }); }
    render();
  };
  ACT.dunNext2 = function () {
    dunInit();
    var d = dunById2(G.dun.cur); if (!d) return;
    if (!d.endless && G.dun.floor >= d.floors) { toast('던전의 끝이다'); go('dun2'); return; }
    G.dun.floor++;
    if (G.dun.floor > (G.dun.best[d.id] || 0)) G.dun.best[d.id] = G.dun.floor;
    if (d.endless && G.dun.floor > G.dun.endlessBest) G.dun.endlessBest = G.dun.floor;
    if (!G.dun.maps[d.id][G.dun.floor]) G.dun.maps[d.id][G.dun.floor] = { cells: [[1, 1]], pos: [1, 1] };
    var fi = floorInfo(d, G.dun.floor);
    G.dun.food = Math.max(0, G.dun.food - 1);
    if (G.dun.food <= 0) { G.hp = Math.max(1, G.hp - 5); toast('배가 고프다 · 던전 안에서 굶고 있다'); }
    if (fi.boss && G.dun.floor % 10 === 0) { toast(fi.name + ' · 우두머리가 있다'); }
    render();
  };
  ACT.dunUp2 = function () { dunInit(); G.dun.floor = Math.max(1, G.dun.floor - 1); render(); };
  ACT.dunRest2 = function () {
    dunInit();
    var d = dunById2(G.dun.cur); var fi = floorInfo(d, G.dun.floor);
    if (!fi.rest && G.dun.floor % 10 !== 0) { toast('여긴 안전하지 않다 · 10층마다 쉼터가 있다'); return; }
    advance(4); G.hp = Math.min(hpMax(), G.hp + 30); G.dun.light = Math.min(100, G.dun.light + 20); G.dun.food = Math.min(30, G.dun.food + 2);
    toast('쉼터에서 숨을 골랐다'); render();
  };
  ACT.dunReturn = function () {
    dunInit();
    if (!hasItem('rope', 1) && G.gold < 60) { toast('귀환하려면 밧줄이나 금화 60이 필요하다'); return; }
    if (hasItem('rope', 1)) takeItem('rope', 1); else gold(-60);
    G.dun.returns++; G.dun.floor = 1; G.place = (window.deathHome ? deathHome() : 'village');
    toast('던전에서 나왔다'); go('region');
  };
  ACT.dunBuyLight = function () {
    dunInit();
    if (!hasItem('oil', 1) && G.gold < 30) { toast('기름이나 금화 30이 필요하다'); return; }
    if (hasItem('oil', 1)) takeItem('oil', 1); else gold(-30);
    G.dun.light = Math.min(100, G.dun.light + 40); G.dun.food = Math.min(30, G.dun.food + 5);
    toast('등불과 식량을 채웠다'); render();
  };
})();
