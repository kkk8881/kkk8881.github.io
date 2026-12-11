/* ── 새 화면: 세계·마을·생태·마법·오크·왕국·이동·광산·사회·신앙·범죄 ── */
(function () {
  function head(t) { return '<div class="pad"><div class="sechead"><span>' + t + '</span></div>'; }
  function tabs(list, cur, cb) { return '<div class="tabrow">' + list.map(function (t) { return '<button class="pill ' + (cur === t ? 'gold' : '') + '" onclick="' + cb + '(\'' + t + '\')">' + t + '</button>'; }).join('') + '</div>'; }
  function back(v) { return '<button class="btn ghost wide mt10" onclick="go(\'' + (v || 'hub') + '\')">돌아간다</button></div>'; }

  /* ── 세계 진행 ─────────────────────────────── */
  function renderWorldmap(sc) {
    simInit();
    var S = G.sim;
    var pc = Object.keys(S.prices).slice(0, 8).map(function (g) {
      var d = simPriceChange(g);
      return '<div class="row between mb6"><span>' + itemName(g) + '</span><span class="small ' + (d > 0 ? 'hot' : '') + '">' + simPrice(g) + '금화 ' + (d > 0 ? '+' : '') + d + '%</span></div>';
    }).join('');
    sc.innerHTML = head('세계') +
      '<div class="card"><h3>' + G.day + '일째 · ' + G.season + ' · ' + G.weather + '</h3>' +
      '<div class="small">세계는 내가 들어와 있는 동안에만 조금씩 움직인다. 쉬는 동안은 그대로다.</div>' +
      '<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><span class="pill">작은 변화 ' + S.small + '번</span><span class="pill">큰일 ' + S.big + '번</span><span class="pill">큰일까지 ' + Math.max(0, S.nextBig - S.bigTimer) + '일</span></div>' +
      (S.returned ? '<div class="warnbox mt10">' + S.returned + ' · 오래 쉬었지만 세상은 그대로였다.</div>' : '') +
      '</div>' +
      '<div class="card"><h3>시간 건너뛰기</h3><div class="small">누를 때만 흐른다. 건너뛴 뒤에는 작은 일을 몇 줄 적어 준다.</div>' +
      '<div class="grid3 mt6"><button class="btn" onclick="A(\'skipDays\',1)">하루</button><button class="btn" onclick="A(\'skipDays\',3)">사흘</button><button class="btn" onclick="A(\'skipDays\',7)">이레</button></div>' +
      (S.summary && S.summary.length ? '<div class="okbox mt10">' + S.summary.map(function (l) { return l; }).join('<br>') + '</div>' : '') + '</div>' +
      '<div class="card"><h3>시세</h3>' + pc + '<div class="small">하루에 ±2% 안쪽으로만 움직인다.</div></div>' +
      '<div class="card"><h3>돌아다니는 소문</h3>' + (S.rumors.length ? S.rumors.slice(-5).reverse().map(function (r) { return '<div class="small mb6">' + r.day + '일째 · ' + r.text + '</div>'; }).join('') : '<div class="empty">아직 소문이 없다</div>') + '</div>' +
      '<div class="card"><h3>큰일</h3>' + (S.log.length ? S.log.slice(-4).reverse().map(function (l) { return '<div class="small mb6">' + l.day + '일째 · ' + l.text + '</div>'; }).join('') : '<div class="empty">아직 큰일이 없다</div>') + '</div>' +
      '<div class="grid2"><button class="btn" onclick="go(\'realms\')">왕국들</button><button class="btn" onclick="go(\'deeds\')">내가 세운 일</button></div>' + back('map');
  }
  VIEWS.worldmap = renderWorldmap;
  ACT.skipDays = function (n) { simSkip(n); render(); };

  /* ── 장과 특산품 ───────────────────────────── */
  function renderMarkets(sc) {
    var cities = [];
    for (var i = 0; i < 8; i++) { var c = cityById('c' + (i * 13 + (+G.day % 7))); if (c) cities.push(c); }
    sc.innerHTML = head('장과 특산품') + bgHtml(G.place, '장터') +
      '<div class="small">마을마다 나는 것이 다르고 값도 다르다. 사서 먼 곳에 팔면 이익이 나지만 운반과 위험이 붙는다.</div>' +
      cities.map(function (c) {
        var specs = citySpecs(c);
        return '<div class="card"><div class="row between"><h3>' + c.name + '</h3><span class="pill">' + c.kind + '</span></div>' +
          '<div class="small">' + specs.map(function (n) { return n + ' 사기 ' + goodPrice(c, n, 'buy') + ' · 팔기 ' + goodPrice(c, n, 'sell'); }).join(' / ') + '</div>' +
          '<button class="btn sm mt6" onclick="A(\'cityTrade\',\'' + c.id + '\')">교역한다</button></div>';
      }).join('') + back('village');
  }
  VIEWS.markets = renderMarkets;

  /* ── 마을: 사람들 ───────────────────────────── */
  function renderVillage(sc) {
    var here = npcHereNow(G.place);
    var hr = (G.live && G.live.rumHeard) || [];
    var lines = (G.live && G.live.lastLines) || [];
    sc.innerHTML = head('마을 · ' + (REG[G.place] ? REG[G.place].name : G.place)) +
      bgHtml(G.place, REG[G.place] ? REG[G.place].name : '') +
      '<div class="card"><div class="row between"><div class="grow"><h3>마을의 하루</h3><div class="small">장·품팔이·여관·주점·수리·축제까지, 마을마다 할 일이 다르다.</div></div>' + portraitHtml(PORTRAIT.heroine, '마을 사람') + '</div>' +
      '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'vilWork\',\'운반\')">품팔이</button><button class="btn sm" onclick="A(\'vilInn\')">여관</button><button class="btn sm" onclick="A(\'vilTavern\')">주점</button></div>' +
      '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'vilService\',\'목욕\')">목욕</button><button class="btn sm" onclick="A(\'vilService\',\'수리\')">수리</button><button class="btn sm" onclick="A(\'vilCraft\',\'치료\')">치료</button></div>' +
      '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'vilEvent\')">마을 사건</button><button class="btn sm" onclick="go(\'markets\')">장·특산품</button></div></div>' +
      '<div class="card"><h3>' + G.hour + '시 · ' + (isNight() ? '밤' : G.hour < 10 ? '아침' : G.hour < 17 ? '낮' : '저녁') + ' · ' + G.weather + '</h3><div class="small">' +
      (G.weather === '비' ? '비가 와서 사람들이 처마 밑으로 모였다.' : G.weather === '눈' ? '눈이 쌓여 발자국이 남는다.' : isNight() ? '등불이 몇 개만 켜져 있다.' : '거리에 사람이 오간다.') +
      '</div></div>' +
      '<div class="sechead"><span>지금 이 자리에 있는 사람 ' + here.length + '</span></div>' +
      (here.length ? here.slice(0, 12).map(function (n) {
        return '<button class="item" style="width:100%" onclick="A(\'npcTalk\',\'' + n.id + '\')"><span class="ic">◉</span><span class="grow"><span class="nm">' + n.name + ' · ' + n.job + '</span><span class="ds">' + npcPlace(n) + ' · ' + npcMoodText(n) + ' · ' + npcWealthText(n) + '</span></span></button>';
      }).join('') : '<div class="empty">지금은 사람이 드물다</div>') +
      '<div class="card mt10"><h3>요즘 마을</h3>' + (lines.length ? lines.map(function (l) { return '<div class="small mb6">' + l + '</div>'; }).join('') : '<div class="small">별일 없이 하루가 간다.</div>') +
      (hr.length ? '<div class="small mt6">돌아온 소문 · ' + hr[hr.length - 1].text + '</div>' : '') + '</div>' +
      '<div class="grid3 mt10"><button class="btn" onclick="go(\'jobs4\')">직업 둘러보기</button><button class="btn" onclick="go(\'society\')">사회</button><button class="btn" onclick="go(\'estate\')">영지 관리</button></div>' +
      '<div class="grid3 mt6"><button class="btn" onclick="go(\'blocks\')">칸으로 짓기</button><button class="btn" onclick="go(\'town\')">내 마을</button><button class="btn" onclick="go(\'hidden\')">숨은 마을</button><button class="btn" onclick="go(\'under\')">어두운 거리</button><button class="btn" onclick="go(\'contra\')">암시장</button><button class="btn" onclick="go(\'lawless\')">무법지대</button></div>' + back('region');
  }
  VIEWS.village = renderVillage;

  /* ── 직업 ─────────────────────────────────── */
  function renderJobs4(sc) {
    var g = UI.jobGroup || '전체';
    var groups = ['전체'].concat(Object.keys(jobGroups()));
    var list = JOBS4.filter(function (j) { return g === '전체' || j.group === g; });
    sc.innerHTML = '<div class="pad" style="padding-bottom:0">' + tabs(groups.slice(0, 12), g, 'jobTabGo') + '</div>' + head('직업 ' + JOBS4.length + '종') +
      '<div class="small">하는 일·도구·생산물·버는 법·오르는 길이 저마다 다르다.</div>' +
      list.slice(0, 60).map(function (j) {
        return '<div class="card"><div class="row between"><h3>' + j.name + '</h3><span class="pill">' + j.group + '</span></div>' +
          '<div class="small">' + j.work + '</div><div class="small">도구 · ' + j.tool + ' · 생산 · ' + j.out + '</div>' +
          '<div class="small">버는 법 · ' + j.income + ' · 길 · ' + j.path + '</div></div>';
      }).join('') +
      '<div class="small">보이는 것은 앞 60종. 직업마다 하루 일과가 있다.</div>' + back('village');
  }
  VIEWS.jobs4 = renderJobs4;
  ACT.jobTabGo = function (g) { UI.jobGroup = g; render(); };

  /* ── 생태 ─────────────────────────────────── */
  function renderEco(sc) {
    ecoInit();
    var rg = G.place, pop = ecoPop(rg);
    var animals = ECO_ANIMALS.filter(function (a) { return a.regions.indexOf(rg) >= 0; });
    var plants = ECO_PLANTS.filter(function (p) { return p.regions.indexOf(rg) >= 0; });
    sc.innerHTML = head('들짐승과 풀 · ' + (REG[rg] ? REG[rg].name : rg)) +
      '<div class="card"><h3>' + G.season + ' · ' + timeName() + '</h3><div class="small">' + (isNight() ? '밤에 나오는 것들이 움직인다.' : '낮에 나오는 것들이 보인다.') + '</div>' +
      '<div class="small">사슴 ' + (pop.deer || 0) + ' · 멧돼지 ' + (pop.boar || 0) + ' · 늑대 ' + (pop.wolf || 0) + ' · 약초 ' + (pop.herb || 0) + '</div></div>' +
      '<div class="sechead"><span>짐승</span></div>' +
      animals.map(function (a) {
        var known = ecoKnown(a.id);
        var n = pop[a.id] || 0;
        return '<div class="card"><div class="row between"><h3>' + (known ? a.name : '모르는 짐승') + '</h3><span class="pill ' + (n <= 0 ? 'hot' : '') + '">' + (n <= 0 ? '이 지역에서 사라짐' : n + '마리') + '</span></div>' +
          (known ? '<div class="small">' + a.look + ' · ' + a.temper + ' · ' + a.social + '</div><div class="small">사는 때 · ' + a.time + ' · 먹이 · ' + a.eat + ' · 약한 곳 · ' + a.weak + '</div>' : '<div class="small">아직 이름을 모른다. 가까이서 보거나 사냥해 보아야 한다.</div>') +
          '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'ecoHuntA\',\'' + a.id + '\',\'활\')">활</button><button class="btn sm" onclick="A(\'ecoHuntA\',\'' + a.id + '\',\'함정\')">함정</button><button class="btn sm" onclick="A(\'ecoHuntA\',\'' + a.id + '\',\'올가미\')">올가미</button></div></div>';
      }).join('') +
      '<div class="sechead"><span>풀과 나무</span></div>' +
      plants.map(function (p) {
        return '<div class="card"><div class="row between"><h3>' + (ecoKnown(p.id) ? p.name : '모르는 풀') + '</h3><span class="pill">' + p.season + '</span></div><div class="small">' + p.use + ' · ' + p.where + '</div>' +
          '<button class="btn sm mt6" onclick="A(\'ecoPickA\',\'' + p.id + '\')">캔다</button></div>';
      }).join('') +
      '<div class="small mt10">늑대를 잡으면 사슴과 약초가 늘고, 마구 잡으면 이 지역에서 사라져 값이 오른다.</div>' + back('region');
  }
  VIEWS.eco = renderEco;

  /* ── 마법 ─────────────────────────────────── */
  function renderMagic(sc) {
    magicInit();
    var tab = UI.magicTab || '내 마법';
    var body = '';
    if (tab === '내 마법') {
      var known = knownSpells();
      body = '<div class="card"><h3>익힌 마법 ' + known.length + '</h3><div class="small">법 · ' + magicPolicyHere() + ' · 배운 책 ' + G.magic.booksRead + ' · 실패 ' + G.magic.fail + ' · 소문난 마법사 ' + (G.magic.wanted ? '예' : '아니오') + '</div></div>' +
        (known.length ? known.map(function (s) {
          return '<div class="card"><div class="row between"><h3>' + s.name + '</h3><span class="pill">' + s.school + ' ' + s.tier + '단계</span></div><div class="small">' + s.desc + '</div><div class="small">마력 ' + s.mp + (s.hp ? ' · 핏값 ' + s.hp : '') + (s.mat ? ' · ' + s.mat.map(function (m) { return itemName(m[0]) + ' ' + m[1]; }).join(' ') : '') + ' · 위험 ' + Math.round(s.risk * 100) + '%</div></div>';
        }).join('') : '<div class="empty">아직 익힌 마법이 없다</div>');
    } else if (tab === '배우기') {
      body = '<div class="card"><h3>배우는 길</h3><div class="small">마탑에 들어가거나, 스승을 찾거나, 책을 읽는다. 금서는 값이 크고 위험하다.</div></div>' +
        '<div class="grid2"><button class="btn" onclick="A(\'magicTower\')">마탑에 들어간다</button><button class="btn" onclick="A(\'magicTeacher\')">스승을 찾는다</button></div>' +
        '<div class="sechead"><span>읽을 책</span></div>' +
        bagList(function (it) { return it.kind === '책'; }).slice(0, 10).map(function (x) {
          return '<div class="item"><span class="ic">▤</span><span class="grow"><span class="nm">' + x.it.name + '</span><span class="ds">' + (x.it.book || '기록') + '</span></span><button class="btn sm" onclick="A(\'readBook\',\'' + x.id + '\')">읽는다</button></div>';
        }).join('') +
        '<div class="sechead"><span>갈래 ' + Object.keys(MAG_SCHOOLS).length + '</span></div>' +
        '<div class="small">' + Object.keys(MAG_SCHOOLS).join(' · ') + '</div>';
    } else if (tab === '쓰는 사람') {
      body = MAG_CASTERS.map(function (c) { return '<div class="card"><h3>' + c[0] + '</h3><div class="small">' + c[1] + '</div><div class="small">값 · ' + c[2] + ' · 금기 · ' + c[3] + '</div><div class="small">“' + c[4] + '”</div></div>'; }).join('');
    } else {
      body = '<div class="card"><h3>마법과 법</h3><div class="small">왕국마다 다르다. 금지국에서 쓰면 체포된다.</div></div>' +
        KINGDOMS.slice(0, 12).map(function (k) { return '<div class="row between mb6"><span>' + k.name + '</span><span class="pill ' + (k.magic === '금지' ? 'hot' : '') + '">' + k.magic + '</span></div>'; }).join('');
    }
    sc.innerHTML = '<div class="pad" style="padding-bottom:0">' + tabs(['내 마법', '배우기', '쓰는 사람', '법'], tab, 'magicTabGo') + '</div>' + head('마법') + body + back('hub');
  }
  VIEWS.magic = renderMagic;
  ACT.magicTabGo = function (t) { UI.magicTab = t; render(); };
  ACT.magicTower = function () {
    if (G.gold < 60) { toast('수업료 60금화가 모자란다'); return; }
    gold(-60); advance(3);
    var pool = MAG_SPELLS.filter(function (s) { return s.tier <= 2 && !s.forbidden; });
    var s = pick(pool); learnSpell(s.id);
    render();
  };
  ACT.magicTeacher = function () {
    if (G.gold < 40) { toast('값 40금화가 모자란다'); return; }
    gold(-40); advance(2);
    var s = pick(MAG_SPELLS.filter(function (x) { return x.tier <= 2; }));
    learnSpell(s.id); render();
  };

  /* ── 오크 ─────────────────────────────────── */
  function renderOrcs(sc) {
    orcInit();
    sc.innerHTML = head('오크 부족') + '<div class="small">부족마다 토템·전쟁 방식·인간을 보는 눈이 다르다.</div>' +
      ORC_CLANS.map(function (c) {
        var rep = orcRep(c.id);
        return '<div class="card"><div class="row between"><h3>' + c.name + '</h3><span class="pill ' + (rep < 0 ? 'hot' : rep > 5 ? 'ok' : '') + '">평판 ' + rep + '</span></div>' +
          portraitHtml(c.totem === '뱀' || c.totem === '달' ? PORTRAIT.shaman : PORTRAIT.orc, c.name) +
          '<div class="small">토템 ' + c.totem + ' · ' + c.war + ' · ' + c.attitude + '</div><div class="small">' + c.desc + ' · ' + c.tradition + '</div>' +
          '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'orcMeet\',\'' + c.id + '\')">찾아간다</button><button class="btn sm" onclick="A(\'orcBattle\',\'' + c.id + '\')">싸운다</button><button class="btn sm" onclick="A(\'orcLearnA\')">주술 배우기</button></div></div>';
      }).join('') +
      '<div class="card"><h3>오크 계열 ' + ORC_CLASSES.length + '</h3><div class="small">' + ORC_CLASSES.map(function (c) { return c.name; }).join(' · ') + '</div></div>' + back('hub');
  }
  VIEWS.orcs = renderOrcs;
  ACT.orcLearnA = function () { var r = orcLearn(); toast(r.msg); render(); };

  /* ── 왕국 ─────────────────────────────────── */
  function renderRealms(sc) {
    if (!window.KINGDOMS) { sc.innerHTML = head('왕국') + '<div class="empty">자료가 없다</div>' + back('hub'); return; }
    var f = kingdomFacts();
    sc.innerHTML = head('왕국과 제국 ' + f.total) + '<div class="small">' + Object.keys(f.forms).map(function (k) { return k + ' ' + f.forms[k]; }).join(' · ') + '</div>' +
      KINGDOMS.map(function (k) {
        return '<button class="item" style="width:100%" onclick="A(\'kingdomInfo\',\'' + k.id + '\')"><span class="ic">▩</span><span class="grow"><span class="nm">' + k.name + ' · ' + k.form + '</span><span class="ds">수도 ' + k.capital + ' · ' + k.dynasty + ' · ' + k.religion + ' · 마법 ' + k.magic + '</span></span></button>';
      }).join('') + back('hub');
  }
  VIEWS.realms = renderRealms;

  /* ── 이동 ─────────────────────────────────── */
  function renderTravel(sc) {
    travelInit();
    var r = ROUTES[UI.travelRoute || 0];
    if (!r) r = ROUTES[0];
    var table = travelTable(r.id);
    sc.innerHTML = head('길과 이동 수단') +
      '<div class="tabrow">' + ROUTES.map(function (x, i) { return '<button class="pill ' + (x.id === r.id ? 'gold' : '') + '" onclick="UI.travelRoute=' + i + ';render()">' + (REG[x.from] ? REG[x.from].name : x.from) + '→' + (REG[x.to] ? REG[x.to].name : x.to) + '</button>'; }).join('') + '</div>' +
      '<div class="card"><h3>' + (REG[r.from] ? REG[r.from].name : r.from) + ' → ' + (REG[r.to] ? REG[r.to].name : r.to) + '</h3><div class="small">' + r.km + '리 · 길 종류 ' + r.kinds.join('·') + '</div></div>' +
      table.map(function (t) {
        return '<div class="row between mb6"><span>' + t.mean + '</span><span class="small">' + t.hours + '시간' + (t.cost ? ' · ' + t.cost + '금화' : '') + '</span></div>';
      }).join('') +
      '<div class="sechead"><span>수단 고르기</span></div>' +
      TRAVEL_MEANS.slice(0, 12).map(function (m) {
        var t = travelTime(r.id, m.id);
        return t ? '<button class="item" style="width:100%" onclick="A(\'travelGo\',\'' + r.id + '\',\'' + m.id + '\')"><span class="ic">→</span><span class="grow"><span class="nm">' + m.name + '</span><span class="ds">' + t + '시간 · ' + (m.cost ? m.cost + '금화' : '값 없음') + ' · ' + m.fun + '</span></span></button>' : '';
      }).join('') + back('map');
  }
  VIEWS.travel = renderTravel;

  /* ── 광산 ─────────────────────────────────── */
  function renderMines(sc) {
    miningInit();
    sc.innerHTML = head('광산과 땅') + '<div class="small">채굴권을 사면 광물 수입이 내 것이 된다. 팔면 한 번에 큰 돈이 오고 뒷수입은 끊긴다.</div>' +
      MINES.map(function (m) {
        var st = mineState(m.id), mine = !!G.mine.rights[m.id];
        return '<div class="card"><div class="row between"><h3>' + m.name + '</h3><span class="pill ' + (mine ? 'gold' : '') + '">' + (mine ? '내 채굴권' : '채굴권 ' + num(mineMinePrice(m.id))) + '</span></div>' +
          '<div class="small">' + (REG[m.region] ? REG[m.region].name : '') + ' · ' + m.desc + '</div>' +
          '<div class="small">매장량 ' + st.reserve + ' · 깊이 ' + m.depth + ' · 물 ' + (m.water - st.drain) + ' · 독가스 ' + m.gas + ' · 광부 ' + st.workers + '</div>' +
          '<div class="small">층 ' + mineDepth(m.id) + ' · 장비 ' + MINE_PICKS[(mine2Init().pick || 1) - 1].n + ' · 깊이 위험 ' + mineLayerInfo(m.id).risk + '%</div>' +
          '<div class="grid3 mt6">' +
          (mine ? '<button class="btn sm" onclick="A(\'mineStrikeA\',\'' + m.id + '\')">곡괭이질</button><button class="btn sm" onclick="A(\'mineHire\',\'' + m.id + '\')">광부 고용</button><button class="btn sm" onclick="A(\'mineSellStock\',\'' + m.id + '\')">광물 팔기</button>' :
            '<button class="btn sm gold" onclick="A(\'mineBuy\',\'' + m.id + '\')">채굴권 사기</button>') +
          '</div>' +
          (mine ? '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'mineGearA\',\'pick\')">곡괭이 올리기</button><button class="btn sm" onclick="A(\'mineGearA\',\'pump\')">배수 펌프</button><button class="btn sm" onclick="A(\'mineGearA\',\'rail\')">레일</button></div>' +
            '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'mineProcessA\',\'분쇄\')">분쇄해 팔기</button><button class="btn sm" onclick="A(\'mineProcessA\',\'정련\')">정련해 팔기</button><button class="btn sm" onclick="A(\'mineContractA\',\'' + m.id + '\')">납품 계약</button></div>' +
            '<button class="btn ghost sm wide mt6" onclick="A(\'mineSell\',\'' + m.id + '\')">채굴권 팔기</button>' : '') +
          '</div>';
      }).join('') +
      '<div class="card"><h3>내 땅</h3><div class="small">땅 ' + Object.keys(mineLandInit().plots).length + '필지</div><button class="btn mt6" onclick="A(\'buyLandA\')">이 지역 땅 한 필지 사기</button></div>' +
      '<div class="small">캔 광물은 광물 시세를 따른다. 광부가 다치면 명성이 깎인다.</div>' + back('map');
  }
  VIEWS.mines = renderMines;

  /* ── 사회 ─────────────────────────────────── */
  function renderSociety(sc) {
    var tab = UI.socTab || '영지';
    var body = '';
    if (tab === '영지') {
      fiefInit();
      body = '<div class="card"><h3>내 영지 ' + G.fief.mine.length + '</h3><div class="small">나누면 충성이 오르고 힘이 줄어든다. 합치면 반대다.</div></div>' +
        G.fief.mine.map(function (f) {
          return '<div class="card"><div class="row between"><h3>' + f.name + ' · ' + f.rank + '</h3><span class="pill">힘 ' + fiefPower(f) + '</span></div><div class="small">땅 ' + f.land + ' · 수입 ' + f.income + ' · 군대 ' + f.troops + ' · 충성 ' + f.loyalty + '</div>' +
            '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'fiefSplitA\',\'' + f.id + '\',2)">둘로 나눈다</button><button class="btn sm" onclick="A(\'fiefMergeA\',\'' + f.id + '\',\'' + (G.fief.mine[0] && G.fief.mine[0].id !== f.id ? G.fief.mine[0].id : f.id) + '\',\'혼인\')">혼인으로 합친다</button></div></div>';
        }).join('') +
        '<button class="btn gold wide mt10" onclick="A(\'fiefNewA\')">영지를 새로 받는다 (시험)</button>' +
        '<div class="sechead"><span>가문 상속</span></div>' + NOBLES.slice(0, 5).map(function (n) {
          return '<div class="row between mb6"><span>' + n.name + ' · ' + n.rank + '</span><button class="btn sm" onclick="A(\'fiefInheritA\',\'' + n.id + '\')">상속 규칙</button></div>';
        }).join('');
    } else if (tab === '감옥') {
      prisonInit();
      body = '<div class="card"><h3>감옥 재소자 ' + Object.keys(G.prison.inmates).length + '</h3><div class="small">영주가 이들을 광산·돌·길·늪·노젓기에 부린다. 착취가 심하면 폭동이 난다.</div><div class="small">착취 ' + G.prison.abuse + ' · 폭동 ' + (G.prison.riot ? '일어남' : '없음') + '</div></div>' +
        Object.keys(G.prison.inmates).slice(0, 8).map(function (id) {
          var m = G.prison.inmates[id];
          return '<div class="card"><div class="row between"><h3>' + m.name + '</h3><span class="pill">' + m.crime + '</span></div><div class="small">남은 형기 ' + m.left + ' · 건강 ' + m.health + ' · ' + m.temper + ' · 가족 ' + m.family + '</div>' +
            '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'prisonTalkA\',\'' + id + '\')">말을 섬긴다</button><button class="btn sm" onclick="A(\'prisonHelpA\',\'' + id + '\',\'밥\')">밥</button><button class="btn sm" onclick="A(\'prisonHelpA\',\'' + id + '\',\'약\')">약</button></div>' +
            '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'prisonHelpA\',\'' + id + '\',\'몸값\')">몸값</button><button class="btn sm" onclick="A(\'prisonHelpA\',\'' + id + '\',\'고발\')">고발</button></div></div>';
        }).join('');
    } else if (tab === '농노') {
      serfInit();
      body = '<div class="card"><h3>농노와 관노</h3><div class="small">농노는 영주 땅에서 소출을 바치고, 관노는 관청에 속해 잡무를 한다.</div>' +
        SERF_CLASSES.map(function (c) { return '<div class="small mb6">' + c.name + ' · 소출 ' + Math.round(c.due * 100) + '% · 부역 ' + c.corvee + '일 · 혼인 ' + c.marry + '</div>'; }).join('') + '</div>' +
        '<div class="grid2">' + ['대납', '부역', '탄원', '매입', '새땅', '가담', '말리기'].map(function (h) { return '<button class="btn" onclick="A(\'serfHelpA\',\'' + h + '\')">' + h + '</button>'; }).join('') + '</div>' +
        '<div class="sechead"><span>관노 ' + gwanList().length + '</span></div>' +
        gwanList().slice(0, 6).map(function (w) {
          return '<div class="card"><div class="row between"><h3>' + w.name + (w.free ? ' · 해방됨' : '') + '</h3><span class="pill">' + w.place + '</span></div><div class="small">' + w.from + ' · ' + w.skill + ' · ' + w.want + '</div>' +
            '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'gwanTalkA\',\'' + w.id + '\')">말을 건다</button><button class="btn sm" onclick="A(\'gwanBuyA\',\'' + w.id + '\')">산다</button><button class="btn sm" onclick="A(\'gwanFreeA\',\'' + w.id + '\')">해방</button></div></div>';
        }).join('') +
        '<button class="btn wide mt10" onclick="A(\'gwanReportA\')">관리 착취를 고발한다</button>';
    } else if (tab === '창관') {
      brothelInit();
      body = '<div class="small">사람과 사연, 값과 빚으로 다룬다. 아이는 없다.</div>' +
        BROTHELS.map(function (b) {
          return '<div class="card"><div class="row between"><h3>' + b.name + '</h3><span class="pill">' + b.tier + ' · ' + b.price + '금화</span></div><div class="small">' + b.region + ' · ' + b.desc + ' · 주인 ' + b.owner + ' · 법 ' + b.law + '</div>' +
            '<button class="btn sm mt6" onclick="A(\'brothelVisitA\',\'' + b.id + '\')">찾아간다</button></div>';
        }).join('') +
        '<div class="sechead"><span>사람들</span></div>' +
        Object.keys(G.brothel.people).map(function (id) {
          var w = G.brothel.people[id];
          return '<div class="card"><div class="row between"><h3>' + w.name + ' · ' + w.age + '살' + (w.left ? ' · 떠남' : '') + '</h3><span class="pill ' + (w.debt > 0 ? 'hot' : 'ok') + '">' + (w.debt > 0 ? '빚 ' + Math.round(w.debt) : '빚 없음') + '</span></div><div class="small">' + w.story + ' · 바라는 것 · ' + w.dream + '</div>' +
            '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'brothelHelpA\',\'' + id + '\',\'빚\')">빚을 갚아 준다</button><button class="btn sm" onclick="A(\'brothelHelpA\',\'' + id + '\',\'약\')">약</button><button class="btn sm" onclick="A(\'brothelHelpA\',\'' + id + '\',\'도망\')">도망 돕기</button></div></div>';
        }).join('');
    } else if (tab === '전장') {
      cmdrInit(); advisorInit();
      body = '<div class="card"><h3>장수 ' + COMMANDERS.length + '</h3><div class="small">유형마다 진형·사상·민심이 다르다.</div></div>' +
        COMMANDERS.slice(0, 8).map(function (c) {
          return '<div class="card"><div class="row between"><h3>' + c.name + ' · ' + c.type + '</h3><span class="pill">' + c.trait + '</span></div><div class="small">' + c.from + ' · ' + c.age + '살 · ' + c.wound + '</div>' +
            '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'cmdrBattleA\',\'' + c.name + '\')">지휘하게 한다</button><button class="btn sm" onclick="A(\'cmdrNoticeA\',\'' + c.name + '\')">조짐을 살핀다</button></div></div>';
        }).join('') +
        '<div class="card"><h3>전장의 판단 충돌</h3><div class="small">장수는 밀어붙이자 하고 참모는 다르게 말한다. 내가 어느 손을 들지에 따라 결과가 갈린다.</div>' +
        '<button class="btn gold wide mt6" onclick="A(\'councilStartA\')">같은 전투에서 판단이 갈린다</button>' +
        (G.council && G.council.cur && !G.council.cur.done ? '<button class="btn ghost wide mt6" onclick="A(\'councilLeaveA\')">방치한다</button>' : '') + '</div>' +
        '<div class="card"><h3>참모 ' + ADVISORS.length + '</h3><div class="small">같은 작전에도 계획이 갈린다.</div></div>' +
        advisorPlans().slice(0, 5).map(function (p) {
          return '<div class="card"><h3>' + p.name + ' · ' + p.type + '</h3><div class="small">' + p.plan + '</div><div class="small">성공 ' + Math.round(p.success * 100) + '% · 값 ' + p.cost + '</div><button class="btn sm mt6" onclick="A(\'takePlanA\',\'' + p.name + '\')">계획을 쓴다</button></div>';
        }).join('');
    } else if (tab === '용병단') {
      wbInit();
      body = '<div class="card"><h3>내 용병단 ' + G.wb.members.length + '명 · 전투력 ' + wbPower() + '</h3><div class="small">식량 ' + G.wb.food + ' · 금화 ' + num(G.gold) + '</div>' +
        '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'wbWageA\')">월급 나눠 주기</button><button class="btn sm" onclick="A(\'wbCampA\')">야영한다</button></div>' +
        '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'wbContractA\')">계약을 찾는다</button><button class="btn sm" onclick="A(\'wbRestA\')">하루 쉰다</button></div></div>' +
        G.wb.members.map(function (m) {
          return '<div class="card"><div class="row between"><h3>' + m.name + ' · ' + m.job + '</h3><span class="pill ' + (m.injury ? 'hot' : '') + '">' + (m.injury ? '부상 ' + m.injury : '건강') + '</span></div><div class="small">' + m.trait + ' · ' + m.habit + ' · 바라는 것 ' + m.goal + '</div><div class="small">공격 ' + m.atk + ' · 방어 ' + m.def + ' · 민첩 ' + m.agi + ' · 충성 ' + m.bond + ' · 월급 ' + m.wage + '</div></div>';
        }).join('') +
        '<div class="sechead"><span>고용할 수 있는 사람</span></div>' +
        (window.WB_MEMBERS || []).slice(0, 6).map(function (m) {
          return '<div class="row between mb6"><span>' + m[0] + ' · ' + m[1] + ' <span class="small">' + m[6] + '</span></span><button class="btn sm" onclick="A(\'wbHireA\',\'' + m[0] + '\')">고용</button></div>';
        }).join('') +
        G.wb.contracts.filter(function (c) { return c.state === '제안' || c.state === '진행'; }).map(function (c) {
          return '<div class="card"><div class="row between"><h3>' + c.kind + ' 계약</h3><span class="pill">' + c.state + '</span></div><div class="small">' + c.place + ' · 보상 ' + c.reward + '</div>' +
            (c.state === '제안' ? '<button class="btn sm mt6" onclick="A(\'wbAcceptA\',\'' + c.id + '\')">받는다</button>' : '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'wbTravelA\',\'' + c.id + '\')">길을 나선다</button><button class="btn sm" onclick="A(\'wbFightA\',\'' + c.id + '\',\'방패벽\')">싸운다</button><button class="btn sm" onclick="A(\'wbFightA\',\'' + c.id + '\',\'측면\')">측면으로</button></div>') + '</div>';
        }).join('');
    } else if (tab === '세력') {
      tkInit();
      var f = tkFacts();
      body = '<div class="card"><h3>내 세력 · ' + (TK_FACTIONS.filter(function (x) { return x.id === G.tk.player; })[0] || {}).name + '</h3><div class="small">성 ' + f.playerCities + ' · 인재 ' + f.talents + ' · 계략 ' + f.schemes + '</div></div>' +
        Object.keys(G.tk.cities).map(function (k) {
          var c = G.tk.cities[k], own = c.owner === G.tk.player;
          return '<div class="card"><div class="row between"><h3>' + c.name + '</h3><span class="pill ' + (own ? 'ok' : 'hot') + '">' + (own ? '내 성' : (TK_FACTIONS.filter(function (x) { return x.id === c.owner; })[0] || {}).name) + '</span></div>' +
            '<div class="small">농업 ' + c.agri + ' · 상업 ' + c.commerce + ' · 치안 ' + c.order + ' · 민심 ' + c.mood + ' · 병력 ' + c.troops + ' · 군량 ' + c.food + ' · 성벽 ' + c.wall + '</div>' +
            (own ? '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'tkDevA\',\'' + c.name + '\',\'농업\')">농업</button><button class="btn sm" onclick="A(\'tkDevA\',\'' + c.name + '\',\'상업\')">상업</button><button class="btn sm" onclick="A(\'tkDevA\',\'' + c.name + '\',\'민심\')">민심</button></div>' :
              '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'tkSiegeA\',\'' + c.name + '\',\'공성\')">공성</button><button class="btn sm" onclick="A(\'tkSiegeA\',\'' + c.name + '\',\'야전\')">야전</button><button class="btn sm" onclick="A(\'tkSchemeA\',\'' + c.name + '\')">계략</button></div>') + '</div>';
        }).join('') +
        '<div class="sechead"><span>인재</span></div>' +
        Object.keys(G.tk.talents).slice(0, 6).map(function (k) {
          var t = G.tk.talents[k], mine = t.faction === G.tk.player;
          return '<div class="card"><div class="row between"><h3>' + t.name + ' · ' + t.type + '</h3><span class="pill">' + t.value + ' · 충성 ' + t.loyalty + '</span></div><div class="small">' + t.story + '</div>' +
            (mine ? '<button class="btn sm mt6" onclick="A(\'tkGiftTalentA\',\'' + t.name + '\')">은혜를 준다 (50)</button>' : '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'tkRecruitA\',\'' + t.name + '\',\'설득\')">설득</button><button class="btn sm" onclick="A(\'tkRecruitA\',\'' + t.name + '\',\'선물\')">선물 100</button></div>') + '</div>';
        }).join('');
    } else {
      var tab2 = '영지';
    }
    sc.innerHTML = '<div class="pad" style="padding-bottom:0">' + tabs(['영지', '감옥', '농노', '창관', '전장', '용병단', '세력'], tab, 'socTabGo') + '</div>' + head('사회') + body + back('village');
  }
  VIEWS.society = renderSociety;
  ACT.socTabGo = function (t) { UI.socTab = t; render(); };
  ACT.cmdrBattleA = function (n) { var r = cmdrBattle(n, 100); toast(r.msg); render(); };
  ACT.cmdrNoticeA = function (n) { var r = cmdrNotice(n); toast(r.msg); render(); };
  ACT.takePlanA = function (n) { var r = takePlan(n); toast(r.msg); render(); };
  ACT.councilStartA = function () {
    var r = startCouncil(pick(COMMANDERS).name, pick(ADVISORS).name);
    G.council.n++;
    modal('<h3>판단이 갈렸다 · ' + esc(r.council.name) + '</h3>' + r.lines.map(function (l) { return '<p class="lead">' + esc(l) + '</p>'; }).join('') +
      councilOptions().map(function (o) { return '<button class="btn wide mt6" onclick="closeModal();A(\'councilPickA\',\'' + o.k + '\')">' + o.t + '</button>'; }).join('') +
      '<button class="btn ghost wide mt10" onclick="closeModal();render()">닫기</button>');
  };
  ACT.councilPickA = function (k) {
    var r = resolveCouncil(k);
    toast(r.msg);
    modal('<h3>결과</h3>' + (r.out ? r.out.lines.map(function (l) { return '<p class="lead">' + esc(l) + '</p>'; }).join('') : esc(r.msg)) +
      '<div class="small">승 ' + G.council.wins + ' · 무너짐 ' + G.council.ruins + ' · 쌓인 원한 ' + G.council.grudges + '</div>' +
      '<button class="btn ghost wide mt10" onclick="closeModal();render()">닫기</button>');
  };
  ACT.councilLeaveA = function () { var r = councilLeave(); toast(r.msg); render(); };
  ACT.fiefNewA = function () { fiefInit(); var f = fiefMake('내 새 영지', '남작', 8, G.place); toast(f.name + '을(를) 받았다'); render(); };
  ACT.fiefInheritA = function (id) { var r = fiefInherit(id); toast(r.msg); render(); };
  ACT.gwanTalkA = function (id) { var r = gwanTalk(id); toast(r.msg); render(); };
  ACT.gwanBuyA = function (id) { var r = gwanBuy(id); toast(r.msg); render(); };
  ACT.gwanFreeA = function (id) { var r = gwanFree(id); toast(r.msg); render(); };
  ACT.gwanReportA = function () { var r = gwanReportAbuse(); toast(r.msg); render(); };

  /* ── 신앙 ─────────────────────────────────── */
  function renderFaith(sc) {
    var tab = UI.faithTab || '영주';
    var body = '';
    if (tab === '영주') {
      var l = lordHere(), c = captainHere(), ef = lordEffect(l);
      body = '<div class="card"><h3>' + l.name + ' · ' + l.kind + ' 영주</h3><div class="small">' + l.trait + ' · 바라는 것 ' + l.want + ' · 형편 ' + l.wallet + '</div><div class="small">민심 ' + ef.mood + ' · 치안 ' + ef.order + ' · 세금 ' + ef.tax + ' · ' + ef.line + '</div>' +
        '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'lordPetA\',\'세금\')">세금 탄원</button><button class="btn sm" onclick="A(\'lordPetA\',\'감옥\')">감옥 탄원</button></div><button class="btn sm ember wide mt6" onclick="A(\'lordAccuseA\')">영주를 고발한다</button></div>' +
        '<div class="card"><h3>' + c.name + ' · 경비대장</h3><div class="small">' + c.trait + ' · 순찰 ' + c.patrol + ' · ' + c.ties + '</div><div class="small">뇌물 ' + (c.bribe ? c.bribe + '금화면 눈감아 준다' : '받지 않는다') + '</div>' +
        '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'bribeCapA\',20)">뇌물 20</button><button class="btn sm" onclick="A(\'capPatrolA\')">순찰 살피기</button></div></div>';
    } else if (tab === '성직자') {
      body = CLERGY.map(function (c) { return '<div class="card"><div class="row between"><h3>' + c.name + '</h3><span class="pill">' + c.trait + '</span></div><div class="small">' + c.view + ' · 버는 법 ' + c.money + '</div><div class="small">“' + c.line + '”</div><button class="btn sm mt6" onclick="A(\'prayA\',\'' + c.id + '\')">기도를 청한다</button></div>'; }).join('');
    } else {
      body = ANGELS.map(function (a) { return '<div class="card"><div class="row between"><h3>' + a.name + '</h3><span class="pill">' + a.kind + '</span></div>' + portraitHtml(PORTRAIT.angel, a.name) + '<div class="small">신 ' + a.god + ' · 계명 ' + a.order + '</div><div class="small">말투 ' + a.tone + ' · 날개 ' + a.wing + ' · 능력 ' + a.power + '</div><div class="small">“' + a.view + '”</div><button class="btn sm mt6" onclick="A(\'angelMeetA\',\'' + a.id + '\')">만난다</button></div>'; }).join('') +
        '<div class="grid2 mt10"><button class="btn" onclick="A(\'angelTestA\')">시험을 받는다</button><button class="btn" onclick="A(\'doctrineA\')">교리 충돌 살피기</button></div>';
    }
    sc.innerHTML = '<div class="pad" style="padding-bottom:0">' + tabs(['영주', '성직자', '천사'], tab, 'faithTabGo') + '</div>' + head('영주와 신앙') + body + back('village');
  }
  VIEWS.faith = renderFaith;
  ACT.faithTabGo = function (t) { UI.faithTab = t; render(); };
  ACT.lordPetA = function (i) { var r = lordPetition(i); toast(r.msg); render(); };
  ACT.lordAccuseA = function () { var r = lordAccuse('착취'); toast(r.msg); render(); };
  ACT.bribeCapA = function (n) { var r = bribeCaptain(n); toast(r.msg); render(); };
  ACT.capPatrolA = function () { var r = captainPatrol(); toast(r.msg); render(); };
  ACT.prayA = function (id) { var r = pray(id); toast(r.msg); render(); };
  ACT.angelMeetA = function (id) { var r = angelMeet(id); toast(r.msg); render(); };
  ACT.angelTestA = function () { var r = angelTest(); toast(r.msg); render(); };
  ACT.doctrineA = function () { var r = doctrineClash(); toast(r.msg); render(); };

  /* ── 범죄 ─────────────────────────────────── */
  function renderCrime(sc) {
    crimeInit();
    var tab = UI.crimeTab || '납치';
    var body = '';
    if (tab === '납치') {
      var cases = Object.keys(G.crime.cases).map(function (k) { return G.crime.cases[k]; });
      body = '<div class="small">실종 소문 → 흔적 → 소굴 → 구출. 늦으면 사라진다.</div>' +
        '<button class="btn gold wide mt6" onclick="A(\'kidnapNewA\')">실종 소문을 듣는다</button>' +
        cases.map(function (c) {
          return '<div class="card"><div class="row between"><h3>' + c.victim.name + ' · ' + c.victim.age + '살' + (c.done ? ' · 구출' : c.missed ? ' · 사라짐' : '') + '</h3><span class="pill">' + c.traced + '/4 흔적</span></div>' +
            '<div class="small">' + c.victim.story + ' · 가족 ' + c.victim.family + ' · 꿈 ' + c.victim.dream + '</div>' +
            '<div class="small">' + c.clues.filter(function (x) { return x.found; }).map(function (x) { return x.name + ' · ' + x.text; }).join(' / ') + '</div>' +
            (c.done || c.missed ? '' : '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'kidnapTraceA\',\'' + c.id + '\')">흔적 찾기</button><button class="btn sm" onclick="A(\'kidnapActA\',\'' + c.id + '\',\'습격\')">습격</button><button class="btn sm" onclick="A(\'kidnapActA\',\'' + c.id + '\',\'몸값\')">몸값</button></div><div class="grid2 mt6"><button class="btn sm" onclick="A(\'kidnapActA\',\'' + c.id + '\',\'고발\')">고발</button><button class="btn sm" onclick="A(\'kidnapActA\',\'' + c.id + '\',\'거래\')">거래</button></div>') + '</div>';
        }).join('');
    } else if (tab === '조직') {
      body = GANGS.map(function (g) {
        return '<div class="card"><div class="row between"><h3>' + g.name + '</h3><span class="pill">' + g.kind + '</span></div><div class="small">' + (REG[g.region] ? REG[g.region].name : g.region) + ' · ' + g.desc + ' · 수법 ' + g.method + '</div></div>';
      }).join('') +
        '<div class="sechead"><span>잡아내는 자</span></div>' +
        INVESTIGATORS.map(function (iv) {
          return '<div class="card"><div class="row between"><h3>' + iv.name + ' · ' + iv.kind + '</h3><span class="pill">' + iv.trait + '</span></div><div class="small">' + iv.method + ' · ' + iv.power + '</div>' +
            '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'handCaseA\',\'' + iv.id + '\')">사건을 맡긴다</button><button class="btn sm" onclick="A(\'becomeInvA\',\'' + iv.id + '\')">감찰관이 된다</button></div></div>';
        }).join('') +
        '<button class="btn wide mt10" onclick="A(\'investigateA\')">내가 직접 수사한다</button>' +
        '<div class="sechead"><span>윗선</span></div>' + BACKERS.map(function (b) {
          return '<div class="card"><div class="row between"><h3>' + b.role + ' ' + b.name + '</h3><span class="pill">몫 ' + b.cut + '</span></div><div class="small">' + b.service + ' · ' + b.how + ' · 약점 ' + b.vice + '</div>' +
            '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'ledgerA\')">장부 훔치기</button><button class="btn sm" onclick="A(\'reportBackerA\',\'' + b.id + '\',\'다른 왕국\')">다른 왕국에 고발</button></div></div>';
        }).join('');
    } else {
      body = '<div class="card"><h3>투기장 · ' + arenaRankName() + '</h3><div class="small">승 ' + G.arena.wins + ' · 패 ' + G.arena.losses + ' · 상금 ' + G.arena.purse + '</div><button class="btn gold wide mt6" onclick="A(\'arenaFightA\')">싸운다</button></div>' +
        '<div class="card"><h3>현상금 사냥</h3><div class="small">잡은 수 ' + G.crime.bounty + '</div><button class="btn wide mt6" onclick="A(\'bountyHuntA\')">현상금을 쫓는다</button></div>' +
        '<div class="card"><h3>종교 ' + RELIGIONS.length + '</h3><div class="small">' + RELIGIONS.map(function (r) { return r.name; }).join(' · ') + '</div></div>';
    }
    sc.innerHTML = '<div class="pad" style="padding-bottom:0">' + tabs(['납치', '조직', '투기장'], tab, 'crimeTabGo') + '</div>' + head('범죄와 어두운 곳') + body + back('village');
  }
  VIEWS.crime = renderCrime;
  ACT.crimeTabGo = function (t) { UI.crimeTab = t; render(); };
  ACT.kidnapNewA = function () { var c = kidnapCase(Object.keys(G.crime.cases).length); toast(c.victim.name + '이(가) 사라졌다는 소문을 들었다'); render(); };
  ACT.kidnapTraceA = function (id) { var r = traceClue(id); toast(r.msg); render(); };
  ACT.kidnapActA = function (id, how) { var r = kidnapAct(id, how); toast(r.msg); render(); };
  ACT.handCaseA = function (iv) { var ks = Object.keys(G.crime.cases); var r = handCase(iv, ks[ks.length - 1]); toast(r.msg); render(); };
  ACT.becomeInvA = function (iv) { var r = becomeInvestigator(iv); toast(r.msg); render(); };
  ACT.investigateA = function () { var r = playerInvestigate(); toast(r.msg); render(); };
  ACT.ledgerA = function () { var r = stealLedger(); toast(r.msg); render(); };
  ACT.reportBackerA = function (id, where) { var r = reportBacker(id, where); toast(r.msg); render(); };
  ACT.arenaFightA = function () { var r = arenaFight(); toast(r.msg); render(); };
  ACT.bountyHuntA = function () { var r = bountyHunt(); toast(r.msg); render(); };

  /* ── 내가 세운 일 ───────────────────────────── */
  function renderDeeds(sc) {
    renownInit();
    sc.innerHTML = head('내가 세운 일') +
      Object.keys(G.renown).map(function (r) { return '<span class="pill mb6">' + r + ' 명성 ' + G.renown[r] + '</span>'; }).join(' ') +
      (G.deed.length ? G.deed.slice(-10).reverse().map(function (d) {
        return '<div class="card"><h3>' + esc(d.text) + '</h3><div class="small">' + d.day + '일째 · ' + d.kind + ' · 닿은 곳 ' + Object.keys(d.reached || {}).length + '곳' + (d.covered ? ' · 덮였다(' + d.covered.by + ')' : '') + (d.restored ? ' · 되찾음' : '') + '</div></div>';
      }).join('') : '<div class="empty">아직 세운 일이 없다</div>') +
      '<button class="btn wide mt10" onclick="A(\'deedList\')">자세히</button>' + back('worldmap');
  }
  VIEWS.deeds = renderDeeds;

  /* ── 이야기 서고 ───────────────────────────── */
  function renderTales(sc) {
    var PNAME = { village: '마을', port: '항구', capital: '왕도', domain: '영지', canyon: '협곡', peaks: '봉우리', swamp: '늪', coast: '해안', forest: '숲', lake: '호수', ruins: '폐허', fortress: '성채', plains: '들판', temple: '신전', tomb: '무덤', tower: '탑' };
    function pn(p) { return p === '전체' ? p : (REG[p] ? REG[p].name : (PNAME[p] || '어딘가')); }
    var list = SIDE.slice().sort(function (a, b) { return (a.place || '').localeCompare(b.place || '') || a.id.localeCompare(b.id); });
    var cur = UI.talePlace || '전체';
    var places = ['전체'].concat(Object.keys(list.reduce(function (a, n) { a[n.place || '어딘가'] = 1; return a; }, {})));
    var shown = list.filter(function (n) { return cur === '전체' || (n.place || '어딘가') === cur; });
    sc.innerHTML = '<div class="pad" style="padding-bottom:0">' + tabs(places.slice(0, 10).map(pn), pn(cur), 'taleTabGo') + '</div>' + head('이야기 서고 ' + list.length) +
      '<div class="small">길에서 마주친 곁가지 이야기. 읽은 것은 다시 읽어도 된다.</div>' +
      shown.map(function (n) {
        return '<button class="item" style="width:100%" onclick="A(\'readTale\',\'' + n.id + '\')"><span class="ic">▤</span><span class="grow"><span class="nm">' + n.title + '</span><span class="ds">' + pn(n.place) + ' · ' + n.lines.length + '줄' + (G.seen[n.id] ? ' · 읽음' : '') + '</span></span></button>';
      }).join('') + back('village');
  }
  VIEWS.tales = renderTales;
  ACT.taleTabGo = function (p) { var M = { '마을': 'village', '항구': 'port', '왕도': 'capital', '영지': 'domain', '협곡': 'canyon', '봉우리': 'peaks', '늪': 'swamp', '해안': 'coast', '숲': 'forest', '호수': 'lake', '폐허': 'ruins', '성채': 'fortress', '들판': 'plains', '신전': 'temple', '무덤': 'tomb', '탑': 'tower', '전체': '전체' }; UI.talePlace = M[p] || p; render(); };
  ACT.readTale = function (id) { enterStory(id, { side: true, replay: true }); };

  /* ── 영지 관리 ─────────────────────────────── */
  function renderEstate(sc) {
    estateInit();
    sc.innerHTML = head('영지 관리') + '<div class="small">집사·세리·재판관이 실제로 세금을 걷고 장부를 쓴다. 부정하면 영주 수입과 민심이 함께 상한다.</div>' +
      '<div class="card"><h3>내가 맡을 수 있는 관리직</h3><div class="small">시험·매수·추천·임명으로 오른다. 다른 직업과 함께 가질 수 있다.</div>' +
      OFFICES.slice(0, 8).map(function (o) {
        var held = G.office && G.office.held[o.role];
        return '<div class="row between mb6"><span>' + o.role + ' <span class="small">' + o.work + '</span></span>' +
          (held ? '<span class="pill ok">맡고 있다</span>' : '<button class="btn sm" onclick="A(\'officeApplyA\',\'' + o.role + '\')">자리를 청한다</button>') + '</div>';
      }).join('') +
      (G.office && Object.keys(G.office.held).length ? '<div class="grid3 mt10">' + Object.keys(G.office.held).map(function (r) { return '<button class="btn sm" onclick="A(\'officeActA\',\'' + r + '\',\'걷기\')">' + r + ' 일</button>'; }).join('') + '</div>' : '') + '</div>' +
      estateStaff().map(function (s) {
        return '<div class="card"><div class="row between"><h3>' + s.role + ' ' + s.name + '</h3><span class="pill">' + s.trait + '</span></div><div class="small">' + s.what + ' · 지갑 ' + s.wallet + ' · 충성 ' + s.loyal + '</div>' +
          '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'estateTalkA\',\'' + s.role + '\')">말을 건다</button><button class="btn sm" onclick="A(\'estateBribeA\',\'' + s.role + '\')">뇌물 20</button><button class="btn sm" onclick="A(\'estateExposeA\',\'' + s.role + '\')">고발</button></div></div>';
      }).join('') + back('village');
  }
  VIEWS.estate = renderEstate;
  ACT.wbHireA = function (n) { var r = wbHire(n); toast(r.msg); render(); };
  ACT.wbContractA = function () { var c = wbContract(); toast(c.kind + ' 계약이 들어왔다'); render(); };
  ACT.wbAcceptA = function (id) { var r = wbAccept(id); toast(r.msg); render(); };
  ACT.wbTravelA = function (id) { var r = wbTravel(id); toast(r.msg); render(); };
  ACT.wbFightA = function (id, f) { var r = wbFight(id, f); toast(r.msg); render(); };
  ACT.wbCampA = function () { var r = wbCamp(); toast(r.msg); render(); };
  ACT.wbWageA = function () { var r = wbWage(); toast(r.msg); render(); };
  ACT.wbRestA = function () { var r = wbRest(); toast(r.msg); render(); };
  ACT.tkDevA = function (c, w) { var r = tkDevelop(c, w); toast(r.msg); render(); };
  ACT.tkRecruitA = function (n, m) { var r = tkRecruit(n, m); toast(r.msg); render(); };
  ACT.tkGiftTalentA = function (n) { var r = tkGiftTalent(n, 50); toast(r.msg); render(); };
  ACT.tkSchemeA = function (c) { var r = tkScheme(c, pick(['이간질', '불 지르기', '매수', '성문 열기'])); toast(r.msg); render(); };
  ACT.tkSiegeA = function (c, m) { var r = tkSiege(c, m); toast(r.msg); render(); };
  ACT.officeApplyA = function (r) { var o = officeApply(r); toast(o.msg); render(); };
  ACT.officeActA = function (r, a) { var o = officeAct(r, a); toast(o.msg); render(); };
  ACT.estateTalkA = function (r) { var o = estateTalk(r); toast(o.msg); render(); };
  ACT.estateBribeA = function (r) { var o = estateBribe(r, 20); toast(o.msg); render(); };
  ACT.estateExposeA = function (r) { var o = estateExpose(r); toast(o.msg); render(); };
})();
