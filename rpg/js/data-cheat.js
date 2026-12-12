/* ── 치트 화면(정상 플레이와 분리) ───────────────────── */
(function () {
  window.cheatInit = function () {
    if (!G.cheat) G.cheat = { used: 0, invincible: 0, speed: 1, mark: 1 };
    return G.cheat;
  };
  window.cheatMark = function () { cheatInit(); G.cheat.used = 1; if (G.cheat.mark) G.flags.cheatUsed = 1; };
  window.isCheatRun = function () { return !!(G.cheat && G.cheat.used); };
  var ACTS = [
    ['gold', '금화 5,000을 넣는다', '돈이 모자랄 때'],
    ['goldBig', '금화 50,000을 넣는다', '큰 거래를 시험할 때'],
    ['heal', '체력·마력을 모두 채운다', '전투 직전'],
    ['invincible', '무적을 켜고 끈다', '전투에서 쓰러지지 않는다'],
    ['level', '단계를 5 올린다', '전직 시험용'],
    ['jobmax', '지금 직업 숙련을 크게 올린다', '20차 전직 시험용'],
    ['skills', '모든 기술을 배운다', '기술 시험용'],
    ['items', '물건을 골고루 20개씩 준다', '제작·시험용'],
    ['days', '7일을 넘긴다', '계절·사건 시험용'],
    ['season', '계절을 바꾼다', '계절 사건 시험용'],
    ['unlockmap', '지도 안개를 걷는다', '모든 지역을 연다'],
    ['winbattle', '지금 전투에서 이긴다', '전투 시험용'],
    ['rep', '평판을 올린다', '대접·값 시험용'],
    ['mood', '민심·치안을 올린다', '내정 시험용'],
    ['reroll', '의뢰·현상금을 다시 뽑는다', '목록 시험용'],
    ['race', '종족을 바꾼다', '종족 시험용'],
    ['speed', '게임 속도를 바꾼다', '느리게·빠르게'],
    ['mark', '치트 표시를 끄고 켠다', '기본은 켜짐']
  ];
  ACT.cheatGold = function () { cheatMark(); gold(5000); G.gold = Math.min(G.gold, 99999999); toast('금화를 넣었다'); render(); };
  ACT.cheatGoldBig = function () { cheatMark(); gold(50000); G.gold = Math.min(G.gold, 99999999); toast('금화를 크게 넣었다'); render(); };
  ACT.cheatHeal = function () { cheatMark(); G.hp = hpMax(); G.mp = mpMax(); G.hunger = 100; G.fatigue = 0; toast('모두 회복했다'); render(); };
  ACT.cheatInvincible = function () { cheatInit(); cheatMark(); G.cheat.invincible = G.cheat.invincible ? 0 : 1; toast('무적 ' + (G.cheat.invincible ? '켜짐' : '꺼짐')); render(); };
  ACT.cheatLevel = function () { cheatMark(); G.level = Math.min(200, G.level + 5); G.hp = hpMax(); G.mp = mpMax(); toast('단계 ' + G.level); render(); };
  ACT.cheatJobmax = function () { cheatMark(); if (!G.job) G.job = { main: 'swordsman', side: '', sides: [], xp: {} }; if (window.jobAddXp) jobAddXp(G.job.main, 400); else G.job.xp[G.job.main] = (G.job.xp[G.job.main] || 0) + 400; if (typeof grantJobSkills === 'function') grantJobSkills(G.job.main); toast('숙련을 올렸다'); render(); };
  ACT.cheatSkills = function () { cheatMark(); for (var k in SKILLS) if (G.skills.indexOf(k) < 0) G.skills.push(k); toast('기술 ' + G.skills.length + '개'); render(); };
  ACT.cheatItems = function () { cheatMark(); var ids = Object.keys(ITEMS); for (var i = 0; i < 30; i++) { var id = ids[(i * 37) % ids.length]; addItem(id, 5); } toast('물건을 넣었다'); render(); };
  ACT.cheatDays = function () { cheatMark(); for (var i = 0; i < 7; i++) { advance(24); } toast('7일이 지났다 · ' + G.day + '일째'); render(); };
  ACT.cheatSeason = function () { cheatMark(); var i = SEASONS.indexOf(G.season); G.season = SEASONS[(i + 1) % 4]; toast('계절 · ' + G.season); render(); };
  ACT.cheatUnlock = function () { cheatMark(); Object.keys(REG).forEach(function (id) { G.flags['rg_' + id] = 1; }); toast('지도 안개를 걷었다'); render(); };
  ACT.cheatWin = function () { cheatMark(); if (UI.battle) { UI.battle.foe.hp = 0; winBattle(); toast('전투에서 이겼다'); } else toast('전투 중이 아니다'); render(); };
  ACT.cheatRep = function () { cheatMark(); for (var k in G.rep) G.rep[k] = clamp((G.rep[k] || 0) + 20, -100, 100); toast('평판을 올렸다'); render(); };
  ACT.cheatMood = function () { cheatMark(); if (G.city.founded) { G.city.mood = clamp(G.city.mood + 20, 0, 100); G.city.order = clamp(G.city.order + 20, 0, 100); toast('민심·치안을 올렸다'); } render(); };
  ACT.cheatReroll = function () { cheatMark(); if (typeof refreshBoard === 'function') refreshBoard(); if (typeof refreshBounty === 'function') { G.bounty.list = []; refreshBounty(); } toast('목록을 다시 뽑았다'); render(); };
  ACT.cheatRace = function () {
    cheatMark();
    modal('<h3>종족 바꾸기</h3><div class="small">1차 판에서는 인간으로 플레이한다. 다른 종족은 시험용으로 바꿀 수 있다.</div>' +
      '<div class="grid2 mt10">' + RACES.map(function (r) { return '<button class="btn sm" onclick="closeModal();G.race=\'' + r.id + '\';toast(\'' + r.name + '\');render()">' + r.name + '</button>'; }).join('') + '</div>' +
      '<button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>');
  };
  ACT.cheatSpeed = function () { cheatInit(); G.cheat.speed = G.cheat.speed >= 4 ? 1 : G.cheat.speed + 1; toast('속도 ' + G.cheat.speed + '배'); render(); };
  ACT.cheatMarkToggle = function () { cheatInit(); G.cheat.mark = G.cheat.mark ? 0 : 1; if (!G.cheat.mark) delete G.flags.cheatUsed; toast('치트 표시 ' + (G.cheat.mark ? '켜짐' : '꺼짐')); render(); };
  var MAP = { gold: 'cheatGold', goldBig: 'cheatGoldBig', heal: 'cheatHeal', invincible: 'cheatInvincible', level: 'cheatLevel', jobmax: 'cheatJobmax', skills: 'cheatSkills', items: 'cheatItems', days: 'cheatDays', season: 'cheatSeason', unlockmap: 'cheatUnlock', winbattle: 'cheatWin', rep: 'cheatRep', mood: 'cheatMood', reroll: 'cheatReroll', race: 'cheatRace', speed: 'cheatSpeed', mark: 'cheatMarkToggle' };
  function renderCheat(sc) {
    cheatInit();
    var page = UI.cheatPage || 1, per = 8;
    var pages = Math.ceil(ACTS.length / per); page = clamp(page, 1, pages);
    sc.innerHTML = '<div class="pad"><div class="sechead"><span>치트</span></div>' +
      '<div class="warnbox">치트를 쓰면 이 회차 기록에 ‘치트 사용’ 표시가 남는다. 정상 플레이 기록과 구분된다.</div>' +
      '<div class="small mb6">무적 ' + (G.cheat.invincible ? '켜짐' : '꺼짐') + ' · 속도 ' + G.cheat.speed + '배 · 표시 ' + (G.cheat.mark ? '남김' : '안 남김') + '</div>' +
      ACTS.slice((page - 1) * per, page * per).map(function (a) {
        return '<button class="item" style="width:100%" onclick="A(\'' + MAP[a[0]] + '\')"><span class="ic">!</span><span class="grow"><span class="nm">' + a[1] + '</span><span class="ds">' + a[2] + '</span></span></button>';
      }).join('') +
      '<div class="row between mt10"><button class="btn" onclick="UI.cheatPage=Math.max(1,' + (page - 1) + ');render()">이전</button><span class="small">' + page + ' / ' + pages + '</span><button class="btn" onclick="UI.cheatPage=Math.min(' + pages + ',' + (page + 1) + ');render()">다음</button></div>' +
      '<button class="btn ghost wide mt10" onclick="go(\'settings\')">설정으로</button></div>';
  }
  VIEWS.cheat = renderCheat;
  /* 무적: 전투 피해를 막는다 */
  var _hurt = hurtFoe;
  var _enemy = enemyTurn;
  enemyTurn = function () {
    if (G.cheat && G.cheat.invincible && UI.battle) { G.hp = hpMax(); }
    return _enemy.apply(this, arguments);
  };
})();
