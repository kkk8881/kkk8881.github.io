/* ── 몬스터 세력: 영역 · 전쟁 · 성세와 폭망 ─────────────────
   사람 나라와 같은 규칙 위에서 몬스터 무리도 영역을 넓히고 다투고
   무너진다. 강해지면 지도가 바뀌고, 약해지면 쪼개져 사라진다. */
(function () {
  var DEF = [
    ['오크 부족연맹', 'orcfed', 'canyon', '여섯 부족이 모였다', '조상신', '힘과 시험', '카르그'],
    ['고블린 굴락', 'goblinfed', 'ruins', '굴을 이어 만든 지하 마을', '불씨 신', '값과 함정', '톱니'],
    ['늑대인간 무리', '', 'forest', '달이 뜨면 사냥한다', '달', '무리의 첫 이빨', '우르가'],
    ['거인 산맥', '', 'peaks', '산을 넘는 자를 시험한다', '산', '큰 자가 이끈다', '바위주먹'],
    ['슬라임 늪지', '', 'swamp', '녹이고 삼킨다', '늪', '먹은 만큼 큰다', '큰 젤리'],
    ['언데드 왕정', '', 'tomb', '죽은 자가 죽은 자를 다스린다', '죽음', '영원한 왕', '뼈왕'],
    ['드레이크 둥지', '', 'peaks', '하늘을 나는 것이 지배한다', '용', '불과 보물', '잿불날개'],
    ['골렘 유적', '', 'ruins', '옛 주인의 명령이 남았다', '돌', '명령을 따르는 자', '고대 골렘'],
    ['해수 공동체', '', 'coast', '물이 오가는 곳을 지킨다', '바다', '물때를 아는 자', '물결'],
    ['하피 둥지', '', 'peaks', '절벽 위에서 본다', '바람', '높은 자가 이긴다', '폭풍날개'],
    ['곤충 굴', '', 'canyon', '땅속을 파고 번식한다', '여왕', '여왕의 명', '큰 여왕'],
    ['식물 무리', '', 'forest', '뿌리로 이어져 있다', '숲', '천천히 오래', '큰 나무'],
    ['심연의 것', '', 'lake', '이름을 부르면 온다', '심연', '아무도 모른다', '깊은 눈']
  ];
  function J(n, k) { return window.josa ? josa(n, k) : n; }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; } return h >>> 0; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function chance(p) { return Math.random() < p; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function P() {
    if (!G.mpowers) G.mpowers = { powers: {}, rel: {}, day: 0, log: [], found: 0, player: { faction: '', rank: 0, betrayed: 0 } };
    if (!G.mpowers.powers) G.mpowers.powers = {};
    if (!G.mpowers.rel) G.mpowers.rel = {};
    if (!G.mpowers.log) G.mpowers.log = [];
    return G.mpowers;
  }
  window.monsterPowersInit = P;
  window.monsterPowers = function () {
    var S = P();
    if (!Object.keys(S.powers).length) {
      DEF.forEach(function (x, i) {
        var h = hash(x[0] + i);
        S.powers['mp' + i] = {
          id: 'mp' + i, n: x[0], race: x[1], region: x[2], custom: x[3], faith: x[4], rule: x[5], leader: x[6],
          power: 20 + h % 40, food: 30 + (h >> 4) % 50, prestige: 20 + (h >> 8) % 50, territory: 1 + (h >> 12) % 3,
          mood: 40 + (h >> 16) % 40, alive: 1, day: G.day
        };
      });
      var ids = Object.keys(S.powers);
      ids.forEach(function (a) { ids.forEach(function (b) { if (a < b) S.rel[a + '|' + b] = { state: ['동맹', '중립', '영역다툼', '사냥터경쟁', '적대', '전쟁'][rnd(6)], trust: 20 + rnd(60) }; }); });
    }
    return S;
  };
  window.monsterPowerList = function () { var S = monsterPowers(); return Object.keys(S.powers).map(function (k) { return S.powers[k]; }); };
  window.monsterRel = function (a, b) { var S = monsterPowers(); return S.rel[a < b ? a + '|' + b : b + '|' + a]; };
  window.monsterWar = function (a, b) {
    var S = monsterPowers(), A = S.powers[a], B = S.powers[b]; if (!A || !B) return { ok: false, msg: '없는 세력' };
    var ra = A.power + Math.round(A.food / 3) + rnd(15), rb = B.power + Math.round(B.food / 3) + rnd(15);
    var rel = monsterRel(a, b); rel.state = '전쟁'; rel.trust = 0;
    if (ra >= rb) {
      A.territory += 1; B.territory = Math.max(0, B.territory - 1); B.power = Math.max(1, B.power - 10); A.prestige += 10;
      if (B.territory <= 0) { B.territory = 0; B.fallen = 1; B.fallenDay = G.day; B.generations = 0; B.recoveryNeed = B.race === '언데드' ? 2 : B.race === '거인' ? 6 : 3 + rnd(4); B.memory = B.n + '의 잔당이 후손에게 옛 영역을 전한다'; B.power = Math.max(3, B.power - 10); S.log.push({ day: G.day, text: A.n + '이(가) ' + J(B.n, '의 영역을') + ' 빼앗았다 · ' + B.n + '은(는) 숨은 둥지에 남았다' }); }
      return { ok: true, msg: A.n + '이(가) 이겼다 · 영역 ' + A.territory + ' · ' + B.n + ' 약해짐', win: a };
    }
    B.territory += 1; A.territory = Math.max(0, A.territory - 1); A.power = Math.max(1, A.power - 10); B.prestige += 10;
    if (A.territory <= 0) { A.territory = 0; A.fallen = 1; A.fallenDay = G.day; A.generations = 0; A.recoveryNeed = A.race === '언데드' ? 2 : A.race === '거인' ? 6 : 3 + rnd(4); A.memory = A.n + '의 잔당이 후손에게 옛 영역을 전한다'; A.power = Math.max(3, A.power - 10); S.log.push({ day: G.day, text: B.n + '이(가) ' + J(A.n, '의 영역을') + ' 빼앗았다 · ' + A.n + '은(는) 숨은 둥지에 남았다' }); }
    return { ok: true, msg: B.n + '이(가) 이겼다 · 영역 ' + B.territory + ' · ' + A.n + ' 약해짐', win: b };
  };
  window.monsterExpand = function (id) {
    var S = monsterPowers(), A = S.powers[id]; if (!A) return { ok: false, msg: '없는 세력' };
    if (A.food < 20) return { ok: false, msg: '식량이 모자라 영역을 넓히지 못한다' };
    A.food -= 20; A.territory += 1; A.power += 5;
    return { ok: true, msg: A.n + '이(가) 영역을 넓혔다 · ' + A.territory + '곳', territory: A.territory };
  };
  window.mpDay = function () {
    var S = monsterPowers(); if (S.day === G.day) return [];
    S.day = G.day;
    var lines = [], alive = Object.keys(S.powers).filter(function (k) { return S.powers[k].alive; });
    alive.forEach(function (id) {
      var p = S.powers[id];
      p.food = clamp(p.food + rnd(5) - 2, 0, 100);
      p.power = clamp(p.power + (p.food > 50 ? 1 : -1) + rnd(3) - 1, 1, 100);
      p.prestige = clamp(p.prestige + (p.power > 50 ? 1 : -1), 0, 100);
      p.mood = clamp(p.mood + (p.food > 30 ? 1 : -2), 0, 100);
      if (p.food <= 0) { p.power = Math.max(1, p.power - 5); lines.push(p.n + '에 굶주림이 돈다'); }
      if (p.territory <= 0 && !p.fallen) { p.fallen = 1; p.fallenDay = G.day; p.generations = 0; p.recoveryNeed = p.race === '언데드' ? 2 : p.race === '거인' ? 6 : 3 + rnd(4); p.memory = p.n + '의 잔당이 후손에게 옛 영역을 전한다'; p.territory = 0; p.power = Math.max(3, p.power); lines.push(p.n + '이(가) 영역을 잃고 숨었다 · 종족은 남아 있다'); }
      if (p.fallen) { p.hidden = (p.hidden || 0) + 1; if (p.hidden > 8 && chance(.25)) { p.hidden = 0; p.generations = (p.generations || 0) + 1; if (p.generations >= p.recoveryNeed) { p.fallen = 0; p.territory = 1; p.power = 10 + rnd(8); p.prestige = 5; lines.push(p.n + '이(가) ' + p.generations + '세대 만에 숨은 둥지에서 다시 일어섰다'); } else lines.push(p.n + '의 ' + p.generations + '세대가 옛 이야기를 들으며 자란다'); } }
      if (p.power > 70 && chance(.15)) { p.territory += 1; lines.push(p.n + '이(가) 영역을 넓혔다'); }
      if (p.power < 15 && chance(.2)) { p.territory = Math.max(0, p.territory - 1); lines.push(p.n + '의 영역이 줄었다'); }
    });
    // 세력끼리 전쟁
    if (alive.length > 1 && chance(.35)) {
      var a = pick(alive), b = pick(alive); if (a !== b) {
        var r = monsterWar(a, b); if (r.ok) lines.push(r.msg);
      }
    }
    // 사람 나라의 침공
    if (chance(.1)) {
      var victim = pick(alive); if (victim) { var p2 = S.powers[victim]; p2.power = Math.max(1, p2.power - 8); lines.push('사람 나라가 ' + p2.n + '을(를) 쳤다'); }
    }
    // 멸망한 자리에 새 세력
    var dead = Object.keys(S.powers).filter(function (k) { return S.powers[k].fallen; });
    if (dead.length && chance(.15)) {
      var d = S.powers[dead[0]];
      d.alive = 1; d.fallen = 0; d.power = 10 + rnd(15); d.food = 20; d.territory = 1; d.leader = pick(['새 수장', '떠오른 이', '이름 없는 자']);
      d.n = pick(['새 ', '다시 선 ', '작은 ']) + d.n; lines.push(d.n + '이(가) 그 자리에 들어섰다');
    }
    S.log = S.log.concat(lines.map(function (l) { return { day: G.day, text: l }; })).slice(-50);
    return lines;
  };
  window.monsterJoin = function (id) {
    var S = monsterPowers(), p = S.powers[id]; if (!p || !p.alive) return { ok: false, msg: '없는 세력' };
    S.player.faction = id; S.player.rank = 1;
    return { ok: true, msg: J(p.n, '에') + ' 들어갔다 · ' + p.rule + ' · 직위 ' + (p.race ? '무리원' : '무리원') };
  };
  window.monsterBetray = function () {
    var S = monsterPowers(); if (!S.player.faction) return { ok: false, msg: '속한 무리가 없다' };
    var p = S.powers[S.player.faction];
    S.player.betrayed = 1; S.player.faction = ''; p.power = Math.max(1, p.power - 8);
    return { ok: true, msg: '무리를 배신했다 · 쫓기는 몸이 되었다' };
  };
  window.monsterFoundPack = function () {
    var S = monsterPowers(); if (G.gold < 100) return { ok: false, msg: '금화가 모자란다' };
    gold(-100);
    var id = 'mp' + Object.keys(S.powers).length;
    S.powers[id] = { id: id, n: '내 무리', race: '', region: G.place, custom: '내가 정한 규칙', faith: '없음', rule: '내가 이끈다', leader: G.name || '나', power: 10, food: 20, prestige: 5, territory: 1, mood: 50, alive: 1, day: G.day };
    S.player.faction = id; S.player.rank = 3; S.found++;
    return { ok: true, msg: '내 무리를 세웠다 · 영역 1곳 · 사람 나라와 협상할 수 있다' };
  };
  window.monsterPact = function (kid) {
    var S = monsterPowers(); if (!S.player.faction) return { ok: false, msg: '먼저 무리에 속해야 한다' };
    var p = S.powers[S.player.faction];
    if (G.gold < 60) return { ok: false, msg: '조공 값이 모자란다' };
    gold(-60); p.prestige += 5;
    return { ok: true, msg: '사람 나라 ' + (window.relNameOf ? relNameOf(kid) : kid) + '와 밀약을 맺었다 · 조공을 바치고 영역을 인정받았다' };
  };
  window.mpFacts = function () {
    var S = monsterPowers(), alive = 0, terr = 0;
    Object.keys(S.powers).forEach(function (k) { if (S.powers[k].alive) { alive++; terr += S.powers[k].territory; } });
    return { total: Object.keys(S.powers).length, alive: alive, fallen: Object.keys(S.powers).filter(function (k) { return S.powers[k].fallen; }).length, territory: terr, player: S.player, generations: Object.keys(S.powers).filter(function (k) { return S.powers[k].fallen; }).map(function (k) { var p = S.powers[k]; return [p.n, p.generations || 0, p.recoveryNeed || 0]; }), log: S.log.slice(-6) };
  };

  function head(t) { return '<div class="pad"><div class="sechead"><span>' + t + '</span></div>'; }
  VIEWS.monsterpowers = function (sc) {
    var S = monsterPowers(), F = mpFacts(), list = monsterPowerList();
    sc.innerHTML = head('몬스터 세력 · 영역과 전쟁') +
      '<div class="small">사람 나라와 같은 규칙 위에서 몬스터 무리도 영역을 넓히고 다투고 무너진다.</div>' +
      '<div class="card"><h3>세력 ' + F.alive + '곳 · 영역 ' + F.territory + '곳</h3>' +
      (S.player.faction ? '<div class="small">내 무리 · ' + S.powers[S.player.faction].n + ' · 직위 ' + S.player.rank : '<div class="small">아직 무리에 속하지 않았다</div>') + '</div>' +
      list.map(function (p) {
        return '<div class="card ' + (p.alive ? '' : 'warnbox') + '"><div class="row between"><h3>' + p.n + '</h3><span class="pill ' + (p.alive ? '' : 'hot') + '">' + (p.fallen ? '숨음 · 영역 0' : '영역 ' + p.territory) + '</span></div>' +
          '<div class="small">' + (REG[p.region] ? REG[p.region].name : p.region) + ' · ' + p.custom + ' · 신앙 ' + p.faith + '</div>' +
          '<div class="small">수장 ' + p.leader + ' · 힘 ' + p.power + ' · 식량 ' + p.food + ' · 신망 ' + p.prestige + '</div>' +
          (p.alive ? '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'mpJoinNow\',\'' + p.id + '\')">무리에 든다</button><button class="btn sm" onclick="A(\'mpExpandNow\',\'' + p.id + '\')">영역을 넓힌다</button></div>' : '') + '</div>';
      }).join('') +
      '<div class="card"><h3>세력 사이</h3>' + '<div class="small">서로 동맹·영역다툼·사냥터경쟁·전쟁을 한다.</div><button class="btn wide mt6" onclick="A(\'mpWarNow\')">세력끼리 싸우게 한다</button></div>' +
      '<div class="card"><h3>내가 하는 일</h3><div class="grid2 mt6"><button class="btn sm" onclick="A(\'mpFoundNow\')">내 무리를 세운다 (100)</button><button class="btn sm" onclick="A(\'mpBetrayNow\')">무리를 배신한다</button><button class="btn sm" onclick="A(\'mpPactNow\')">사람 나라와 밀약 (60)</button></div></div>' +
      (F.log.length ? '<div class="card"><h3>기록</h3>' + F.log.slice().reverse().map(function (l) { return '<div class="small mb6">' + l.day + '일째 · ' + l.text + '</div>'; }).join('') + '</div>' : '') +
      '<button class="btn ghost wide mt10" onclick="go(\'village\')">돌아간다</button>';
  };
  ACT.mpJoinNow = function (id) { var r = monsterJoin(id); toast(r.msg); render(); };
  ACT.mpExpandNow = function (id) { var r = monsterExpand(id); toast(r.msg); render(); };
  ACT.mpWarNow = function () { var S = monsterPowers(), ids = Object.keys(S.powers).filter(function (k) { return S.powers[k].alive; }); if (ids.length < 2) { toast('싸울 세력이 없다'); return; } var r = monsterWar(pick(ids), pick(ids)); toast(r.msg); render(); };
  ACT.mpFoundNow = function () { var r = monsterFoundPack(); toast(r.msg); render(); };
  ACT.mpBetrayNow = function () { var r = monsterBetray(); toast(r.msg); render(); };
  ACT.mpPactNow = function () { var r = monsterPact('asis'); toast(r.msg); render(); };
})();
