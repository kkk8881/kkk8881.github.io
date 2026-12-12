/* ── 새 화면: 바다 · 무리 · 가문 · 상장첩 · 시설 · 삼국 · 전쟁 ───── */
(function () {
  function head(t) { return '<div class="pad"><div class="sechead"><span>' + t + '</span></div>'; }
  function tabs(list, cur, cb) {
    return '<div class="tabrow">' + list.map(function (t) { return '<button class="pill ' + (cur === t ? 'gold' : '') + '" onclick="' + cb + '(\'' + t + '\')">' + t + '</button>'; }).join('') + '</div>';
  }

  /* ── 바다 ─────────────────────────────────── */
  function renderSea(sc) {
    seaInit();
    var tab = UI.seaTab || '항해';
    var ship = activeShip();
    var st = ship ? shipStat(ship) : null;
    var body = '';
    if (tab === '항해') {
      body = '<div class="card"><h3>' + (ship ? ship.name : '배가 없다') + '</h3>' +
        (ship ? '<div class="small">공격 ' + st.atk + ' · 방어 ' + st.def + ' · 빠름 ' + st.spd + ' · 짐 ' + st.cargo + ' · 선원 ' + st.crew + '</div>' : '<div class="warnbox">항구에서 배를 사거나 지어야 한다.</div>') +
        '<div class="row mt10" style="gap:6px;flex-wrap:wrap"><span class="pill">바다 단계 ' + SEA_RANKS[G.sea.rank] + '</span><span class="pill">항해 ' + (G.stats.voyages || 0) + '</span><span class="pill">해전 승 ' + (G.stats.navalWins || 0) + '</span><span class="pill">나포 ' + (G.stats.shipsCaptured || 0) + '</span></div>' +
        '<div class="grid2 mt10"><button class="btn ember" onclick="A(\'seaSail\',1)">가까이 항해한다</button><button class="btn" onclick="A(\'seaSail\',3)">멀리 항해한다</button>' +
        '<button class="btn" onclick="A(\'seaBattlePirate\')">해적과 싸운다</button><button class="btn" onclick="startSeaBattle(\'merchant\',2)">상선을 습격한다</button></div>' +
        '<div class="small mt10">해적질을 하면 바다의 악명이 오르고, 상선 습격은 평판을 떨어뜨린다. 무역은 값 차이로 돈을 번다.</div></div>' +
        '<div class="card"><h3>선원 배치</h3>' + Object.keys(CREW_ROLES).map(function (r) {
          return '<div class="row between mb6"><span>' + CREW_ROLES[r].n + ' <span class="small">' + CREW_ROLES[r].desc + '</span></span><button class="btn sm" onclick="A(\'seaCrew\',\'' + r + '\')">태운다 (' + (G.sea.crew[r] || 0) + ')</button></div>';
        }).join('') + '</div>';
    } else if (tab === '배') {
      body = (G.sea.ships.length ? G.sea.ships.map(function (s) {
        var sp = SHIP[s.shipId], st2 = shipStat(s);
        return '<div class="card"><div class="row between"><h3>' + s.name + ' +' + (s.up || 0) + '</h3><span class="pill ' + (G.sea.active === s.id ? 'ok' : '') + '">' + (G.sea.active === s.id ? '타고 있다' : sp.kind) + '</span></div>' +
          '<div class="small">공격 ' + st2.atk + ' · 방어 ' + st2.def + ' · 짐 ' + st2.cargo + ' · 선원 ' + st2.crew + ' · 배 체력 ' + Math.round(s.hp) + '</div>' +
          '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'seaSetActive\',\'' + s.id + '\')">이 배를 탄다</button><button class="btn sm" onclick="A(\'seaUpgrade\',\'' + s.id + '\')">강화 (금화·목재)</button></div></div>';
      }).join('') : '<div class="empty">배가 없다</div>') +
        '<div class="sechead"><span>배 사기</span></div>' +
        Object.keys(SHIP).filter(function (k) { return SHIP[k].tier <= 4; }).map(function (k) {
          var sp = SHIP[k];
          return '<div class="item"><span class="ic">⛵</span><span class="grow"><span class="nm">' + sp.name + ' · ' + sp.kind + '</span><span class="ds">' + sp.desc + ' · 공격 ' + sp.atk + ' · 방어 ' + sp.def + ' · ' + num(sp.price) + '금화</span></span><button class="btn sm" onclick="A(\'seaBuyShip\',\'' + k + '\')">사기</button></div>';
        }).join('');
    } else if (tab === '항구') {
      body = PORTS.map(function (p) {
        return '<button class="item" style="width:100%" onclick="A(\'seaOffer\',\'' + p.id + '\')"><span class="ic">⚓</span><span class="grow"><span class="nm">' + p.name + '</span><span class="ds">' + p.kind + ' · ' + (REG[p.region] ? REG[p.region].name : '') + ' · 위험 ' + p.danger + '</span></span><span class="ct">' + (G.sea.ports.indexOf(p.id) >= 0 ? '가 봄' : '새 항구') + '</span></button>';
      }).join('');
    } else if (tab === '무역') {
      body = '<div class="card"><h3>싣고 있는 물건</h3>' + (Object.keys(G.sea.goods).filter(function (g) { return G.sea.goods[g] > 0; }).length ? Object.keys(G.sea.goods).filter(function (g) { return G.sea.goods[g] > 0; }).map(function (g) {
        return '<div class="row between mb6"><span>' + itemName(g) + ' ×' + G.sea.goods[g] + '</span><span class="small">평균값 ' + seaPrice(g, 'p0') + '</span></div>';
      }).join('') : '<div class="empty">싣고 있는 것이 없다 · 항구에서 사라</div>') + '</div><div class="small">항구 탭에서 항구를 눌러 교역한다. 값은 날마다 다르다.</div>';
    } else {
      body = '<div class="card"><h3>해적의 길</h3><div class="small">바다 단계 · ' + SEA_RANKS[G.sea.rank] + '</div>' +
        '<div class="meter mt10"><i style="width:' + clamp(G.sea.rank / 6 * 100, 0, 100) + '%"></i></div>' +
        '<div class="small mt6">악명 ' + (G.sea.infamy || 0) + ' · 다음 단계는 항해와 해전 승리로 오른다.</div>' +
        '<div class="grid2 mt10"><button class="btn ember" onclick="A(\'seaBattlePirate\')">해적과 붙는다</button><button class="btn" onclick="startSeaBattle(\'merchant\',3)">상선을 나포한다</button></div>' +
        '<div class="warnbox mt10">나포한 배는 내 배가 된다. 상선을 너무 많이 습격하면 왕도가 함대를 보낸다.</div></div>';
    }
    var top = '<div class="pad" style="padding-bottom:0">' + tabs(['항해', '배', '항구', '무역', '해적'], tab, 'seaTabGo') + '</div>';
    sc.innerHTML = top + head('바다') + body + '<button class="btn ghost wide mt10" onclick="go(\'region\')">지역으로</button></div>';
  }
  ACT.seaTabGo = function (t) { UI.seaTab = t; render(); };
  VIEWS.sea = renderSea;

  /* ── 해전 ─────────────────────────────────── */
  function renderSeabattle(sc) {
    var B = UI.sea; if (!B) { go('sea'); return; }
    var ship = activeShip(), st = ship ? shipStat(ship) : { atk: 1, def: 1 };
    sc.innerHTML = '<div class="battle"><div class="foe"><div class="art"><img class="foeimg" src="' + (window.figUrl ? figUrl('dragon') : 'img/btl/dragon.png') + '" alt="" decoding="async"></div><div class="nm">' + B.foe.name + '</div>' +
      '<div class="tags"><span class="pill hot">바람 ' + B.foe.wind + '</span><span class="pill">진형 ' + B.formation + '</span></div>' +
      '<div class="hpbar"><i style="width:' + clamp(B.foe.hp / B.foe.maxHp * 100, 0, 100) + '%"></i><span>' + Math.max(0, Math.ceil(B.foe.hp)) + ' / ' + B.foe.maxHp + '</span></div></div>' +
      '<div class="combatants"><span class="cb"><b>내 배</b> ' + Math.max(0, Math.round(ship ? ship.hp : 0)) + '</span><span class="cb"><b>나</b> ' + Math.max(0, Math.round(G.hp)) + '</span></div>' +
      '<div class="logbox">' + B.log.slice(-12).map(function (l) { return '<p>' + l + '</p>'; }).join('') + '</div>' +
      (B.done ? '<div class="bactions"><button class="btn gold wide" onclick="A(\'seaBattleEnd\')">항구로</button></div>' :
        '<div class="bactions"><button class="btn ember" onclick="A(\'seaAttack\')">포격</button><button class="btn" onclick="A(\'seaRam\')">충각</button><button class="btn" onclick="A(\'seaFire\')">화공</button><button class="btn gold" onclick="A(\'seaBoard\')">등선</button><button class="btn" onclick="A(\'seaFormation\',\'학익진\')">학익진</button><button class="btn ghost" onclick="A(\'seaFlee\')">도망</button></div>') +
      '</div>';
  }
  VIEWS.seabattle = renderSeabattle;

  /* ── 무리 ─────────────────────────────────── */
  function renderBand(sc) {
    bandInit();
    var tab = UI.bandTab || '무리원';
    var body = '';
    if (tab === '무리원') {
      body = '<div class="card"><div class="row between"><h3>무리 ' + G.band.members.length + ' / ' + G.band.cap + '명</h3><span class="pill">전투력 ' + bandPower() + '</span></div>' +
        '<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><span class="pill">식량 ' + G.band.food + '</span><span class="pill">사기 ' + Math.round(G.band.morale) + '</span><span class="pill">급여 ' + G.band.members.reduce(function (s, m) { return s + m.wage; }, 0) + '금화</span></div>' +
        '<div class="grid2 mt10"><button class="btn" onclick="A(\'bandWage\')">급여를 준다</button><button class="btn" onclick="A(\'bandFood\')">식량을 채운다</button><button class="btn" onclick="A(\'bandExpand\')">인원을 늘린다</button><button class="btn ember" onclick="startBandBattle(\'plain\')">전술 전투</button></div></div>' +
        (G.band.members.length ? G.band.members.map(function (m) {
          var mp = window.portraitFor ? '<div class="ptface" style="float:left;margin:0 10px 6px 0">' + window.portraitFor({ job: m.spec || m.person || '' }) + '</div>' : '';
          return '<div class="card">' + mp + '<div class="row between"><h3>' + m.name + '</h3><span class="pill ' + (m.injury >= 2 ? 'hot' : '') + '">부상 ' + (m.injury || 0) + '</span></div>' +
            '<div class="small">' + m.origin + ' · ' + m.person + ' · 특기 ' + m.spec + ' · 급여 ' + m.wage + '</div>' +
            '<div class="small">공격 ' + m.atk + ' · 방어 ' + m.def + ' · 체력 ' + Math.max(0, Math.round(m.hp)) + ' · 사기 ' + Math.round(m.morale) + ' · 신뢰 ' + Math.round(m.trust) + '</div>' +
            '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'bandTreat\',\'' + m.id + '\')">치료</button><button class="btn sm" onclick="A(\'bandRest\',\'' + m.id + '\')">쉬게 한다</button><button class="btn sm ghost" onclick="A(\'bandRelease\',\'' + m.id + '\')">내보낸다</button></div></div>';
        }).join('') : '<div class="empty">무리가 비었다 · 주점에서 사람을 들여라</div>');
    } else if (tab === '고용') {
      body = '<div class="small mb6">주점과 광장에서 만난 사람들. 급여는 매일 든다.</div>' +
        BAND_POOL.map(function (c, i) {
          var pf = window.portraitFor ? window.portraitFor({ job: c.spec || c.person || '' }) : '';
          return '<div class="item"><span class="ic" style="overflow:hidden;border-radius:2px">' + (pf || '◆') + '</span><span class="grow"><span class="nm">' + c.name + '</span><span class="ds">' + c.origin + ' · ' + c.person + ' · 특기 ' + c.spec + ' · 급여 ' + c.wage + '</span></span><button class="btn sm" onclick="A(\'bandHire\',' + i + ')">고용</button></div>';
        }).join('');
    } else if (tab === '계약') {
      bandMakeContracts();
      body = '<div class="small mb6">계약은 기한이 있다. 기한을 넘기면 평판이 떨어진다.</div>' +
        (G.band.contracts.length ? G.band.contracts.map(function (c) {
          return '<div class="card"><div class="row between"><h3>' + c.type + ' · ' + c.grade + '</h3><span class="pill ' + (c.done ? 'ok' : c.left <= 1 ? 'hot' : '') + '">' + (c.done ? '완료' : c.left + '일 남음') + '</span></div>' +
            '<div class="small">' + c.desc + ' · ' + (c.mode === 'kill' ? (MON[c.target] ? MON[c.target].name : c.target) + ' ' + c.need + '마리' : itemName(c.target) + ' ' + c.need + '개') + ' · ' + (c.n || 0) + '/' + c.need + '</div>' +
            '<div class="small">보상 ' + c.reward.gold + '금화 · 평판 ' + c.reward.rep + ' · 경험 ' + c.reward.exp + '</div>' +
            (c.taken ? (c.done ? '<button class="btn gold wide mt6" onclick="A(\'bandFinish\',\'' + c.id + '\')">보상 받기</button>' : '<button class="btn ghost wide mt6" onclick="A(\'bandAbandon\',\'' + c.id + '\')">계약을 깬다</button>') : '<button class="btn wide mt6" onclick="A(\'bandTake\',\'' + c.id + '\')">계약을 받는다</button>') + '</div>';
        }).join('') : '<div class="empty">계약이 없다 · 하루가 지나면 새 계약이 붙는다</div>');
    } else if (tab === '야영') {
      body = '<div class="card"><h3>야영</h3><p class="small">불을 피우고, 요리하고, 경계를 세운다. 식량과 물이 줄고 무리가 회복한다.</p>' +
        '<div class="row" style="gap:6px;flex-wrap:wrap"><span class="pill">식량 ' + G.band.food + '</span><span class="pill">물 ' + G.band.water + '</span><span class="pill">사기 ' + Math.round(G.band.morale) + '</span></div>' +
        '<div class="grid2 mt10"><button class="btn gold" onclick="A(\'bandCamp\')">야영한다</button><button class="btn" onclick="A(\'bandCampFire\')">불을 피운다 (장작 2)</button><button class="btn" onclick="A(\'bandCook\')">고기를 굽는다 (고기 2)</button>' +
        G.band.members.map(function (m) { return '<button class="btn sm" onclick="A(\'bandCampWatch\',\'' + m.id + '\')">' + m.name + ' 경계</button>'; }).join('') + '</div>' +
        '<div class="small mt10">지형 · ' + Object.keys(TERRAINS).map(function (t) { return '<button class="btn sm ghost" style="margin:2px" onclick="startBandBattle(\'' + t + '\')">' + TERRAINS[t].n + ' 전투</button>'; }).join('') + '</div></div>';
    } else {
      body = '<div class="card"><h3>무리 살림</h3><div class="small">무리의 사기와 신뢰가 전투력을 바꾼다.</div>' +
        '<div class="grid2 mt10"><button class="btn" onclick="A(\'bandWage\')">급여 준다</button><button class="btn" onclick="A(\'bandFood\')">식량 채운다</button></div>' +
        '<div class="small mt10">무리원끼리 친분과 다툼이 생긴다. 다툰 사이는 전투에서 힘을 덜 낸다.</div></div>' +
        Object.keys(G.band.rivals || {}).map(function (k) { var a = bandMember(k), b = bandMember(G.band.rivals[k]); return a && b ? '<div class="warnbox mb6">' + a.name + '과(와) ' + b.name + '이(가) 서로를 경계한다</div>' : ''; }).join('');
    }
    sc.innerHTML = '<div class="pad" style="padding-bottom:0">' + tabs(['무리원', '고용', '계약', '야영', '살림'], tab, 'bandTabGo') + '</div>' + head('무리') + body +
      '<button class="btn ghost wide mt10" onclick="go(\'region\')">지역으로</button></div>';
  }
  ACT.bandTabGo = function (t) { UI.bandTab = t; render(); };
  VIEWS.band = renderBand;

  /* ── 전술 전투 ─────────────────────────────── */
  function renderBandBattle(sc) {
    var B = UI.bandBattle; if (!B) { go('band'); return; }
    var t = TERRAINS[B.terrain];
    sc.innerHTML = '<div class="battle"><div class="combatants">' +
      '<span class="pill">지형 · ' + t.n + '</span><span class="pill">진형 · ' + B.formation + '</span><span class="pill">' + B.round + '번째 수</span>' +
      (t.desc ? '<span class="cb">' + t.desc + '</span>' : '') + '</div>' +
      '<div class="logbox">' + B.log.slice(-16).map(function (l) { return '<p>' + l + '</p>'; }).join('') + '</div>' +
      '<div class="pad">' + B.foes.map(function (f, i) {
        return '<div class="card"><div class="row between"><b>' + (f.hp > 0 ? f.name : f.name + ' (쓰러짐)') + '</b><span class="pill ' + (f.bound ? 'ok' : '') + '">' + f.pos + ' · ' + f.facing + (f.bound ? ' · 묶임' : '') + '</span></div>' +
          '<div class="meter"><i style="width:' + clamp(f.hp / f.maxHp * 100, 0, 100) + '%"></i></div>' +
          (f.hp > 0 ? '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'bbAttack\',' + i + ')">공격</button><button class="btn sm" onclick="A(\'bbPush\',' + i + ')">밀치기</button><button class="btn sm" onclick="A(\'bbBind\',' + i + ')">묶기</button></div>' : '') + '</div>';
      }).join('') + '</div>' +
      (B.done ? '<div class="bactions"><button class="btn gold wide" onclick="A(\'bbEnd\')">무리로 돌아간다</button></div>' :
        '<div class="bactions"><button class="btn" onclick="A(\'bbFormation\',\'학익진\')">학익진</button><button class="btn" onclick="A(\'bbFormation\',\'어린진\')">어린진</button><button class="btn" onclick="A(\'bbFormation\',\'방원진\')">방원진</button><button class="btn ghost" onclick="A(\'bbFlee\')">물러난다</button></div>') +
      '</div>';
  }
  VIEWS.bandbattle = renderBandBattle;

  /* ── 가문 · 후궁 ─────────────────────────────── */
  function renderFamily(sc) {
    homeInit();
    var tab = UI.homeTab || '후궁';
    var body = '';
    if (tab === '후궁') {
      body = '<div class="card"><h3>집안</h3><div class="small">후궁 ' + G.home.consorts.length + ' / ' + homeCap() + '명 · 살림 비용 하루 ' + homeExpense() + '금화</div>' +
        '<div class="small">혼례 ' + G.home.weddings + '번 · 자녀 ' + G.home.children.length + '명</div></div>' +
        (G.home.consorts.length ? G.home.consorts.map(function (c) {
          return '<div class="card"><div class="row between"><h3>' + consortName(c.hid) + '</h3><span class="pill">' + c.title + '</span></div>' +
            '<div class="small">정 ' + Math.round(c.favor) + ' / 100 · ' + c.since + '일째 함께한다</div>' +
            '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'consortFavor\',\'' + c.hid + '\')">저녁을 함께</button><button class="btn sm" onclick="A(\'consortLetter\',\'' + c.hid + '\')">편지를 쓴다</button><button class="btn sm ghost" onclick="A(\'consortLeave\',\'' + c.hid + '\')">집을 떠나게</button></div></div>';
        }).join('') : '<div class="empty">아직 후궁이 없다 · 청혼 탭에서 인연을 맞이하라</div>');
    } else if (tab === '청혼') {
      var cand = consortCandidates();
      body = '<div class="small mb6">연인이 된 사람에게 청혼할 수 있다. 예물 300금화와 집안의 허락이 필요하다.</div>' +
        (cand.length ? cand.map(function (c) {
          return '<div class="item"><span class="ic">♥</span><span class="grow"><span class="nm">' + c.name + '</span><span class="ds">' + c.title + ' · 호감도 ' + ((G.love[c.hid] || {}).a || 0) + '</span></span><button class="btn sm gold" onclick="A(\'propose\',\'' + c.hid + '\')">청혼</button></div>';
        }).join('') : '<div class="empty">아직 청혼할 사람이 없다 · 인연 화면에서 마음을 전하라</div>');
    } else if (tab === '자녀') {
      body = (G.home.children.length ? G.home.children.map(function (c) {
        return '<div class="card"><div class="row between"><h3>' + c.name + ' · ' + c.age + '살</h3><span class="pill ' + (G.home.heir === c.id ? 'ok' : '') + '">' + (G.home.heir === c.id ? '후계' : c.person) + '</span></div>' +
          '<div class="small">어머니 ' + c.motherName + ' · 무예 ' + c.wu + ' · 지모 ' + c.ji + ' · 정치 ' + c.jeong + ' · 인망 ' + c.ren + '</div>' +
          '<div class="small">배움 · 글 ' + (c.edu.글 || 0) + ' · 무예 ' + (c.edu.무예 || 0) + ' · 병법 ' + (c.edu.병법 || 0) + (c.role ? ' · 자리 ' + ({ war: '장수', gov: '관리', tech: '기술' }[c.role] || c.role) : '') + '</div>' +
          '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'childName\',\'' + c.id + '\')">이름</button><button class="btn sm" onclick="A(\'childGrow\',\'' + c.id + '\')">한 살 더</button><button class="btn sm gold" onclick="A(\'nameHeir\',\'' + c.id + '\')">후계로</button></div></div>';
      }).join('') : '<div class="empty">아직 자녀가 없다 · 혼례 뒤 날이 지나면 태어난다</div>') +
        '<button class="btn wide mt10" onclick="A(\'birthChild\')">아이를 본다 (기록용)</button>';
    } else if (tab === '교육') {
      body = '<div class="small mb6">글·무예·병법을 가르친다. 어머니와 성격에 따라 자라는 방향이 다르다.</div>' +
        (G.home.children.length ? G.home.children.map(function (c) {
          return '<div class="card"><h3>' + c.name + ' · ' + c.age + '살</h3><div class="grid3 mt6">' +
            '<button class="btn sm" onclick="A(\'childEdu\',\'' + c.id + '\',\'글\')">글 (40금화)</button>' +
            '<button class="btn sm" onclick="A(\'childEdu\',\'' + c.id + '\',\'무예\')">무예 (40금화)</button>' +
            '<button class="btn sm" onclick="A(\'childEdu\',\'' + c.id + '\',\'병법\')">병법 (40금화)</button></div></div>';
        }).join('') : '<div class="empty">가르칠 아이가 없다</div>');
    } else {
      var hc = byId(G.home.children, G.home.heir, 'id');
      body = '<div class="card"><h3>후계</h3>' + (hc ? '<p class="lead">' + hc.name + ' · ' + hc.age + '살<br>무예 ' + hc.wu + ' · 지모 ' + hc.ji + ' · 정치 ' + hc.jeong + ' · 인망 ' + hc.ren + '</p>' : '<div class="empty">아직 후계를 정하지 않았다</div>') +
        '<div class="grid2 mt10"><button class="btn gold" onclick="A(\'succession\')">은퇴하고 물려준다</button><button class="btn" onclick="go(\'family\')">자녀로 돌아간다</button></div>' +
        '<div class="warnbox mt10">물려주면 이야기가 끝나고, 다음 회차에 자녀의 이름으로 이어진다.</div></div>';
    }
    sc.innerHTML = '<div class="pad" style="padding-bottom:0">' + tabs(['후궁', '청혼', '자녀', '교육', '후계'], tab, 'homeTabGo') + '</div>' + head('가문') + body +
      '<button class="btn ghost wide mt10" onclick="go(\'region\')">지역으로</button></div>';
  }
  ACT.homeTabGo = function (t) { UI.homeTab = t; render(); };
  VIEWS.family = renderFamily;

  /* ── 상장첩 · 칭호 ─────────────────────────── */
  function renderCerts(sc) {
    var got = Object.keys(G.ach);
    var n = got.length;
    var medal = medalOf(n);
    sc.innerHTML = '<div class="pad"><div class="sechead"><span>상장첩</span></div>' +
      '<div class="card"><div class="row between"><h3>' + esc(G.name) + '</h3><span class="pill gold">' + (MEDALS.filter(function (m) { return m.id === medal; })[0] || MEDALS[0]).name + '</span></div>' +
      '<div class="small">업적 ' + n + ' / ' + ACHS.length + ' · 칭호 ' + Object.keys(G.titles || {}).length + ' / ' + TITLES.length + '</div>' +
      '<div class="meter mt10"><i style="width:' + clamp(n / ACHS.length * 100, 0, 100) + '%"></i></div>' +
      '<div class="row mt10" style="gap:6px;flex-wrap:wrap">' + MEDALS.map(function (m) { return '<span class="pill ' + (n >= m.need ? 'gold' : '') + '">' + m.name + ' (' + m.need + ')</span>'; }).join('') + '</div></div>' +
      '<div class="grid2 mb10"><button class="btn" onclick="go(\'ach\')">업적 목록</button><button class="btn" onclick="go(\'titles\')">칭호 고르기</button></div>' +
      (got.length ? got.slice(-40).reverse().map(function (id) {
        var a = byId(ACHS, id); if (!a) return '';
        var rec = G.ach[id]; var day = rec && rec.day ? rec.day : '';
        return '<button class="cert-mini" onclick="A(\'certBig\',\'' + id + '\')"><span class="cm-top">상장</span><span class="cm-name">' + a.name + '</span><span class="cm-day">' + (day ? day + '일째' : '기록됨') + ' · ' + a.medal + '훈장</span></b></button>';
      }).join('') : '<div class="empty">아직 상장이 없다 · 업적을 세우면 상장이 뜬다</div>') +
      '<button class="btn ghost wide mt10" onclick="go(\'quest\')">기록으로</button></div>';
  }
  ACT.certBig = function (id) {
    var a = byId(ACHS, id); if (!a) return;
    var rec = G.ach[id] || {};
    modal('<div class="cert"><div class="cert-top">상 장</div><div class="cert-name">' + a.name + '</div><div class="cert-desc">' + a.desc + '</div>' +
      '<div class="cert-row"><span>' + esc(G.name) + '</span><span>' + (rec.day || G.day) + '일째 · ' + G.season + '</span></div>' +
      '<div class="cert-medal">' + a.medal + '훈장</div><div class="cert-sign">잿불의 서 · 기록의 방</div></div>' +
      '<div class="grid2 mt10"><button class="btn gold" onclick="downloadCert(\'' + id + '\')">그림으로 내려받기</button><button class="btn" onclick="closeModal()">닫는다</button></div>');
  };
  VIEWS.certs = renderCerts;
  function renderTitles(sc) {
    var got = Object.keys(G.titles || {});
    sc.innerHTML = '<div class="pad"><div class="sechead"><span>칭호</span></div>' +
      '<div class="small mb10">하나를 골라 이름 옆에 붙인다. 칭호는 대사·평판·상점 값에 영향을 준다.</div>' +
      '<button class="btn wide mb10 ' + (!G.title ? 'gold' : '') + '" onclick="A(\'setTitle\',\'\')">칭호 없이 산다</button>' +
      (got.length ? got.map(function (id) {
        var t = TITLE_MAP[id]; if (!t) return '';
        var eff = [];
        if (t.eff.rep) eff.push('평판 +' + t.eff.rep);
        if (t.eff.shop) eff.push('값 -' + t.eff.shop + '%');
        if (t.eff.atkTitle) eff.push('공격 +' + t.eff.atkTitle);
        return '<button class="item" style="width:100%" onclick="A(\'setTitle\',\'' + id + '\')"><span class="ic">' + (G.title === id ? '★' : '☆') + '</span><span class="grow"><span class="nm">' + t.name + '</span><span class="ds">' + t.desc + (eff.length ? ' · ' + eff.join(' · ') : '') + '</span></span></button>';
      }).join('') : '<div class="empty">아직 칭호가 없다 · 업적과 살아온 길이 칭호가 된다</div>') +
      '<div class="small mt10">' + got.length + ' / ' + TITLES.length + '개를 얻었다.</div>' +
      '<button class="btn ghost wide mt10" onclick="go(\'certs\')">상장첩으로</button></div>';
  }
  ACT.setTitle = function (id) {
    if (!id) { G.title = ''; toast('칭호를 떼었다'); render(); return; }
    if (!G.titles || !G.titles[id]) { toast('아직 얻지 못한 칭호다'); return; }
    G.title = id; toast('칭호 · ' + TITLE_MAP[id].name); render();
  };
  VIEWS.titles = renderTitles;

  /* ── 시설 ─────────────────────────────────── */
  function renderFacilities(sc) {
    var list = facRegionList();
    sc.innerHTML = '<div class="pad"><div class="sechead"><span>' + (REG[G.place] ? REG[G.place].name : '') + ' 시설</span></div>' +
      '<div class="small mb6">시설 ' + Object.keys(FACIL).length + '종 · 지금 ' + G.hour + '시</div>' +
      list.map(function (id) {
        var f = FACIL[id], st = facState(id), open = facOpenNow(id);
        return '<button class="item" style="width:100%" onclick="A(\'facEnter\',\'' + id + '\')"><span class="ic">' + (open ? '◆' : '◇') + '</span><span class="grow"><span class="nm">' + f.name + ' ' + st.lv + '단계</span><span class="ds">' + f.owner + ' · ' + f.fn + ' · ' + (open ? '영업 중' : '닫힘') + '</span></span><span class="ct">' + (open ? '들어간다' : '닫힘') + '</span></button>';
      }).join('') +
      '<button class="btn ghost wide mt10" onclick="go(\'region\')">지역으로</button></div>';
  }
  VIEWS.facilities = renderFacilities;

  /* ── 삼국: 인재 · 외교 · 계략 ─────────────────── */
  function renderOfficers(sc) {
    threeInit();
    var list = threeOfficers();
    var mine = list.filter(function (o) { return o.mine; });
    var other = list.filter(function (o) { return !o.mine; });
    sc.innerHTML = '<div class="pad"><div class="sechead"><span>인재</span></div>' +
      '<div class="card"><h3>내 사람 ' + mine.length + '명</h3><div class="small">내정·군사·모사·기술에 배치하면 그 방면이 강해진다.</div>' +
      mine.map(function (o) {
        var rec = G.th.off[o.id];
        return '<div class="mb10"><div class="row between"><b>' + o.name + '</b><span class="pill">' + (rec.post ? ({ gov: '내정', war: '군사', mou: '모사', tech: '기술' }[rec.post] || rec.post) : '쉼') + ' · 충성 ' + Math.round(rec.loyalty || 50) + '</span></div>' +
          '<div class="small">무예 ' + o.wu + ' · 지휘 ' + o.ji + ' · 지모 ' + o.mou + ' · 정치 ' + o.jeong + ' · 인망 ' + o.inang + ' · ' + o.person + '</div>' +
          '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'assignPost\',\'' + o.id + '\',\'gov\')">내정</button><button class="btn sm" onclick="A(\'assignPost\',\'' + o.id + '\',\'war\')">군사</button><button class="btn sm" onclick="A(\'assignPost\',\'' + o.id + '\',\'mou\')">모사</button></div>' +
          '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'assignPost\',\'' + o.id + '\',\'tech\')">기술</button><button class="btn sm" onclick="A(\'officerGift\',\'' + o.id + '\')">상 준다 (60)</button><button class="btn sm ghost" onclick="A(\'assignPost\',\'' + o.id + '\',\'none\')">쉬게</button></div></div>';
      }).join('') + '</div>' +
      '<div class="sechead"><span>등용할 사람</span></div>' +
      other.map(function (o) {
        return '<div class="card"><div class="row between"><h3>' + o.name + ' · ' + o.role + '</h3><span class="pill">' + o.person + '</span></div>' +
          '<div class="small">' + o.desc + '</div><div class="small">무예 ' + o.wu + ' · 지휘 ' + o.ji + ' · 지모 ' + o.mou + ' · 정치 ' + o.jeong + ' · 인망 ' + o.inang + '</div>' +
          '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'recruitOfficer\',\'' + o.id + '\',\'talk\')">설득</button><button class="btn sm gold" onclick="A(\'recruitOfficer\',\'' + o.id + '\',\'gift\')">예물 (120)</button><button class="btn sm" onclick="A(\'recruitOfficer\',\'' + o.id + '\',\'invite\')">초빙</button></div></div>';
      }).join('') +
      '<button class="btn ghost wide mt10" onclick="go(\'city\')">영지로</button></div>';
  }
  VIEWS.officers = renderOfficers;
  function renderDiplo(sc) {
    threeInit();
    sc.innerHTML = '<div class="pad"><div class="sechead"><span>외교</span></div>' +
      '<div class="small mb10">세력마다 힘과 신뢰가 있다. 외교는 지도 판도와 전쟁에 실제로 영향을 준다.</div>' +
      FACTIONS.map(function (f) {
        var st = G.th.factions[f.id] || { power: 100, trust: 40, ally: 0, war: 0 };
        return '<div class="card"><div class="row between"><h3>' + f.name + '</h3><span class="pill ' + (st.war ? 'hot' : st.ally ? 'ok' : '') + '">' + (st.war ? '전쟁 중' : st.ally ? '동맹' : '평화') + '</span></div>' +
          '<div class="small">' + f.desc + '</div><div class="small">힘 ' + Math.round(st.power) + ' · 신뢰 ' + Math.round(st.trust) + ' · 도시 ' + (st.cities ? st.cities.length : 0) + '곳</div>' +
          '<div class="grid3 mt6">' + ['envoy', 'ally', 'truce'].map(function (a) { return '<button class="btn sm" onclick="A(\'diploAct\',\'' + f.id + '\',\'' + a + '\')">' + DIPLO_ACTIONS[a].n.replace('한다', '') + '</button>'; }).join('') +
          '</div><div class="grid3 mt6">' + ['intrigue', 'hostage', 'marriage'].map(function (a) { return '<button class="btn sm" onclick="A(\'diploAct\',\'' + f.id + '\',\'' + a + '\')">' + DIPLO_ACTIONS[a].n.replace('한다', '') + '</button>'; }).join('') +
          '</div><div class="mt6"><button class="btn sm ghost wide" onclick="A(\'diploAct\',\'' + f.id + '\',\'war\')">선전포고</button></div></div>';
      }).join('') +
      '<button class="btn ghost wide mt10" onclick="go(\'city\')">영지로</button></div>';
  }
  VIEWS.diplo = renderDiplo;
  function renderStrategy(sc) {
    threeInit();
    var f = byId(FACTIONS, UI.diploTarget || 'arden') || FACTIONS[0];
    sc.innerHTML = '<div class="pad"><div class="sechead"><span>계략과 전쟁</span></div>' +
      '<div class="tabrow">' + FACTIONS.map(function (x) { return '<button class="pill ' + (f.id === x.id ? 'gold' : '') + '" onclick="UI.diploTarget=\'' + x.id + '\';render()">' + x.name + '</button>'; }).join('') + '</div>' +
      '<div class="card"><h3>' + f.name + '</h3><div class="small">힘 ' + factionPowerText(f.id) + ' · 도시 ' + (G.th.factions[f.id] ? G.th.factions[f.id].cities.length : 0) + '곳</div></div>' +
      '<div class="sechead"><span>계략</span></div><div class="grid2">' +
      Object.keys(STRATAGEMS).map(function (k) { var s = STRATAGEMS[k]; return '<button class="btn" onclick="A(\'stratagem\',\'' + k + '\',\'' + f.id + '\')">' + s.n + '</button>'; }).join('') + '</div>' +
      '<div class="small mt6">' + Object.keys(STRATAGEMS).map(function (k) { return STRATAGEMS[k].n + ' — ' + STRATAGEMS[k].desc; }).join('<br>') + '</div>' +
      '<div class="sechead"><span>성 공략</span></div>' +
      '<div class="small mb6">성마다 방어가 다르다. 병력·훈련·병기·지휘관·진형이 함께 작용한다.</div>' +
      Object.keys(CITIES).map(function (id) {
        var ci = CITIES[id];
        return '<div class="card"><div class="row between"><h3>' + ci.name + '</h3><span class="pill ' + (G.city.owned[id] ? 'ok' : 'hot') + '">' + (G.city.owned[id] ? '내 것' : '방어 ' + ci.def) + '</span></div>' +
          '<div class="small">' + ci.desc + '</div>' +
          (G.city.owned[id] ? '' : '<div class="grid3 mt6">' + Object.keys(SIEGE_METHODS).map(function (m) { var s = SIEGE_METHODS[m]; return '<button class="btn sm" onclick="A(\'siege\',\'' + id + '\',\'' + m + '\')">' + s.n + ' (' + s.cost + ')</button>'; }).join('') + '</div>') + '</div>';
      }).join('') +
      '<div class="sechead"><span>진형</span></div><div class="grid3">' +
      Object.keys(FORMATIONS).map(function (k) { return '<button class="btn sm ' + (G.th.formation === k ? 'gold' : '') + '" onclick="A(\'setFormation\',\'' + k + '\')">' + k + '</button>'; }).join('') + '</div>' +
      '<div class="small mt6">' + Object.keys(FORMATIONS).map(function (k) { return FORMATIONS[k].n + ' — ' + FORMATIONS[k].desc; }).join('<br>') + '</div>' +
      '<div class="card mt10"><h3>장수 맞대결</h3><p class="small">적장과 일대일로 붙는다. 이기면 사기가 오르고 병력을 잃지 않는다.</p><button class="btn ember wide mt6" onclick="A(\'duel\')">맞붙는다</button></div>' +
      '<button class="btn ghost wide mt10" onclick="go(\'city\')">영지로</button></div>';
  }
  VIEWS.strategy = renderStrategy;

  /* ── 전쟁 형태 ─────────────────────────────── */
  function renderWarforms(sc) {
    var cur = UI.battle ? (UI.battle.form || warFormOf(UI.battle)) : 'field';
    sc.innerHTML = '<div class="pad"><div class="sechead"><span>전쟁 형태</span></div>' +
      '<div class="small mb10">형태마다 쓸 수 있는 기술이 다르다. 전투 중에는 지금 형태와 쓸 수 있는 기술만 보인다.</div>' +
      Object.keys(WARFORMS).map(function (k) {
        var f = WARFORMS[k];
        return '<div class="card"><div class="row between"><h3>' + f.name + '</h3><span class="pill ' + (cur === k ? 'gold' : '') + '">공격 ×' + f.atk + ' · 방어 ×' + f.def + '</span></div>' +
          '<div class="small">' + f.desc + '</div>' +
          '<div class="small mt6">' + G.skills.map(function (sid) { if (!SKILLS[sid]) return ''; var ok = skillInForm(sid, k); return '<span class="pill ' + (ok ? '' : 'locked') + '" style="margin:2px">' + SKILLS[sid].name + (ok ? '' : ' · 잠김') + '</span>'; }).join('') + '</div>' +
          (UI.battle ? '<button class="btn sm wide mt6" onclick="A(\'pickWarForm\',\'' + k + '\')">이 형태로 싸운다</button>' : '') + '</div>';
      }).join('') +
      '<button class="btn ghost wide mt10" onclick="go(\'region\')">돌아간다</button></div>';
  }
  VIEWS.warforms = renderWarforms;

  /* ── 육성 기록 ─────────────────────────────── */
  function renderGrow(sc) {
    var bs = beastList(), ss = slaveList();
    sc.innerHTML = '<div class="pad"><div class="sechead"><span>육성 기록</span></div>' +
      (bs.length ? bs.map(function (b) {
        var st = beastStat(b), r = beastRank(b);
        return '<div class="card"><div class="row between"><h3>' + beastName(b) + ' · ' + BEASTSP[b.sp].name + '</h3><span class="pill gold">' + r + '</span></div>' +
          '<div class="small">' + b.level + '단계 · 체력 ' + Math.max(0, b.hp) + '/' + st.hp + ' · 배부름 ' + Math.round(b.hunger) + ' · 기분 ' + Math.round(b.mood) + (b.evolved ? ' · 각성함' : '') + '</div>' +
          '<div class="small">훈련 ' + beastTrainTotal(b) + '번 · 역할 ' + (b.role ? ROLES[b.role].n : '없음') + ' · 함께한 전투 ' + (b.fights || 0) + ' · 사냥 ' + (b.hunts || 0) + '</div>' +
          '<div class="grid3 mt6">' + Object.keys(BEAST_TRAIN).map(function (k) { return '<button class="btn sm" onclick="A(\'beastTrain\',\'' + b.id + '\',\'' + k + '\')">' + BEAST_TRAIN[k].n + '</button>'; }).join('') + '</div></div>';
      }).join('') : '<div class="empty">길든 동물이 없다</div>') +
      (ss.length ? '<div class="sechead"><span>노예</span></div>' + ss.map(function (s) {
        var st = slaveStat(s);
        return '<div class="card"><div class="row between"><h3>' + slaveName(s) + ' · ' + SLAVESP[s.sp].name + '</h3><span class="pill">' + (s.role ? ROLES[s.role].n : '역할 없음') + '</span></div>' +
          '<div class="small">' + s.level + '단계 · 강화 +' + (s.up || 0) + ' · 충성 ' + Math.round(s.loyalty) + ' · 체력 ' + Math.max(0, s.hp) + '/' + st.hp + '</div>' +
          '<div class="small">훈련 ' + Object.keys(s.train || {}).reduce(function (a, k) { return a + s.train[k]; }, 0) + '번 · 함께한 전투 ' + (s.fights || 0) + '</div>' +
          '<div class="grid3 mt6">' + Object.keys(SLAVE_TRAIN).map(function (k) { return '<button class="btn sm" onclick="A(\'slaveTrainKind\',\'' + s.id + '\',\'' + k + '\')">' + SLAVE_TRAIN[k].n + '</button>'; }).join('') + '</div></div>';
      }).join('') : '') +
      '<button class="btn ghost wide mt10" onclick="go(\'status\')">돌아간다</button></div>';
  }
  VIEWS.grow = renderGrow;

  /* ── 기록 허브 ─────────────────────────────── */
  function renderHub(sc) {
    var items = [
      ['업적', 'ach', '★'], ['상장첩', 'certs', '📜'], ['칭호', 'titles', '◆'], ['도감', 'codex', '■'],
      ['인재', 'officers', '◈'], ['외교', 'diplo', '◇'], ['계략·전쟁', 'strategy', '⚔'],
      ['바다', 'sea', '⚓'], ['무리', 'band', '▲'], ['가문', 'family', '♥'],
      ['시설', 'facilities', '▣'], ['육성', 'grow', '◆'], ['전쟁 형태', 'warforms', '▤'],
      ['무역', 'trade', '💰'], ['현상금·감옥', 'bounty', '⛓'], ['물건 도감', 'items', '◆'],
      ['전직 나무', 'advance', '◇'], ['큰 지도', 'mapfull', '▩'], ['종족', 'races', '◉'],
      ['치트', 'cheat', '!'], ['가치관', 'values', '◇'], ['음유시인', 'bard', '♪'], ['귀족', 'nobles', '◇'], ['저장', 'save', '▤'], ['설정', 'settings', '⚙'], ['세계', 'world', '▩'],
      ['세계 흐름', 'worldmap', '▤'], ['마을 사람', 'village', '◉'], ['직업', 'jobs4', '▦'], ['생태', 'eco', '♧'], ['마법', 'magic', '✦'],
      ['오크', 'orcs', '▲'], ['왕국', 'realms', '▩'], ['이동', 'travel', '→'], ['광산·땅', 'mines', '⛏'], ['사회', 'society', '◈'], ['영주·신앙', 'faith', '☩'],
      ['범죄·납치', 'crime', '⛓'], ['이야기 서고', 'tales', '▤'], ['영지 관리', 'estate', '▣'], ['내가 세운 일', 'deeds', '★'],
      ['내 마을', 'town', '⌂'], ['마을 발전', 'realmdev', '▤'], ['숨은 마을', 'hidden', '◈'], ['무법지대', 'lawless', '⚑'],
      ['암시장', 'contra', '◈'], ['칸 짓기', 'blocks', '▦'], ['어두운 거리', 'under', '◈'], ['나라 사이', 'relations', '⚑'], ['사람들·종족', 'peoples', '◉'], ['길드', 'guilds', '▦'], ['사는 세계', 'living', '◷'], ['선과 악', 'moral', '◇'], ['여관 운영', 'inn', '▣'], ['가게 장사', 'shop2', '◆'], ['도시 짓기', 'citybuild', '▦'], ['땅속 마을', 'ucity', '▦'], ['농사·가축', 'farm2', '♧'], ['낚시', 'fish2', '≈'], ['바다의 것들', 'seamonsters', '◈'], ['섬·무인도', 'islands', '◈'], ['배·함대', 'fleet', '⚓'], ['몬스터로', 'monster', '◈'], ['몬스터 세력', 'monsterpowers', '⚑'], ['제작 계통', 'craft3', '▦'], ['노비와 신분', 'bonds', '▦'], ['몬스터 노비', 'mbeasts', '▦'], ['종족 나라', 'recog', '⚑'], ['정파·사파', 'sects', '⚔'], ['격자 전장', 'gridbattle', '▦']
    ];
    sc.innerHTML = '<div class="pad"><div class="sechead"><span>기록</span></div>' +
      '<div class="card"><h3>' + esc(G.name) + ' · ' + G.level + '단계' + (titleName() ? ' · ' + titleName() : '') + '</h3>' +
      '<div class="small">' + (REG[G.place] ? REG[G.place].name : '') + ' · ' + G.day + '일째 ' + G.season + ' · 금화 ' + num(G.gold) + '</div>' +
      '<div class="small">업적 ' + Object.keys(G.ach).length + ' · 칭호 ' + Object.keys(G.titles || {}).length + '</div></div>' +
      '<div class="grid3">' + items.map(function (x) { return '<button class="btn" onclick="go(\'' + x[1] + '\')">' + x[2] + ' ' + x[0] + '</button>'; }).join('') + '</div>' +
      '<div class="sechead"><span>의뢰</span></div><button class="btn wide" onclick="go(\'quest\')">의뢰 게시판</button>' +
      '</div>';
  }
  VIEWS.hub = renderHub;

  /* ── 지도·지역·영지 화면에 새 입구 붙이기 ───────── */
  var oldRegion = VIEWS.region;
  VIEWS.region = function (sc) {
    oldRegion(sc);
    var extra = '<div class="pad"><div class="grid2">' +
      '<button class="btn" onclick="go(\'facilities\')">시설 둘러보기</button>' +
      '<button class="btn" onclick="go(\'band\')">무리</button>' +
      (REG[G.place] && (REG[G.place].fish && REG[G.place].fish.length || G.place === 'port' || G.place === 'coast') ? '<button class="btn" onclick="go(\'sea\')">바다로 나간다</button>' : '') +
      (G.city.founded ? '<button class="btn" onclick="go(\'family\')">가문</button>' : '') +
      '<button class="btn" onclick="go(\'warforms\')">전쟁 형태</button>' +
      '<button class="btn" onclick="go(\'world\')">도시·던전</button>' +
      '</div></div>';
    sc.innerHTML = sc.innerHTML.replace(/<button class="btn ghost wide" onclick="go\('map'\)">지도로<\/button>/, extra + '<button class="btn ghost wide" onclick="go(\'map\')">지도로</button>');
  };
  var oldNav = navHtml;
  navHtml = function () {
    var items = [['story', '이야기', ICON.story], ['map', '지도', ICON.map], ['bag', '가방', ICON.bag],
      [G.city.founded || G.flags.taesu ? 'city' : 'status', G.city.founded || G.flags.taesu ? '영지' : '상태', G.city.founded || G.flags.taesu ? ICON.city : ICON.status],
      ['hub', '기록', ICON.record]];
    return items.map(function (it) {
      var on = (UI.view === it[0] || (it[0] === 'hub' && ['quest', 'codex', 'ach', 'save', 'settings', 'certs', 'titles', 'officers', 'diplo', 'strategy', 'sea', 'band', 'family', 'facilities', 'grow', 'warforms', 'world', 'dungeon'].indexOf(UI.view) >= 0) || (it[0] === 'bag' && UI.view === 'bag') || (it[0] === 'city' && ['city', 'camp', 'tower', 'trade', 'jobs'].indexOf(UI.view) >= 0)) ? ' class="on"' : '';
      return '<button' + on + ' onclick="A(\'nav\',\'' + it[0] + '\')">' + it[2] + '<span>' + it[1] + '</span></button>';
    }).join('');
  };
  var oldNavAct = ACT.nav;
  ACT.nav = function (v) {
    if (v === 'hub') { go('hub'); return; }
    if (v === 'record') { go('hub'); return; }
    oldNavAct(v);
  };
  /* 영지 탭 확장 */
  var oldCityBody = cityBody;
  cityBody = function (tab, c) {
    if (tab === '인재') return '<div class="card"><h3>인재</h3><p class="small">초빙·설득·예물로 사람을 들이고 내정·군사·모사에 배치한다.</p><button class="btn gold wide mt6" onclick="go(\'officers\')">인재를 본다</button></div>';
    if (tab === '외교') return '<div class="card"><h3>외교</h3><p class="small">동맹·휴전·협공·이간·인질·혼상. 판도가 실제로 바뀐다.</p><button class="btn gold wide mt6" onclick="go(\'diplo\')">외교를 연다</button></div>';
    if (tab === '계략') return '<div class="card"><h3>계략과 전쟁</h3><div class="grid2 mt6"><button class="btn" onclick="go(\'strategy\')">계략·성 공략</button><button class="btn" onclick="go(\'warforms\')">전쟁 형태</button></div></div>';
    if (tab === '가문') return '<div class="card"><h3>가문</h3><p class="small">후궁을 맞이하고 자녀를 가르쳐 후계를 정한다.</p><button class="btn gold wide mt6" onclick="go(\'family\')">가문을 연다</button></div>';
    if (tab === '시설') return '<div class="card"><h3>시설</h3><p class="small">대장간·시장·신전·도서관 등 시설에서 값을 깎고 기술을 얻는다.</p><button class="btn gold wide mt6" onclick="go(\'facilities\')">시설을 본다</button></div>';
    return oldCityBody(tab, c);
  };
  /* 영지 화면 탭 목록을 넓힌다 */
  var oldCity = VIEWS.city;
  VIEWS.city = function (sc) {
    oldCity(sc);
    var el = sc.querySelector('.tabrow') || sc.querySelector('div[style*="overflow-x"]');
    if (el && el.innerHTML.indexOf('인재') >= 0) {
      el.innerHTML += ['가문', '시설', '계략'].map(function (t) { return '<button class="pill ' + (UI.cityTab === t ? 'gold' : '') + '" style="min-height:34px" onclick="A(\'cityTab\',\'' + t + '\')">' + t + '</button>'; }).join('');
    }
  };
})();
