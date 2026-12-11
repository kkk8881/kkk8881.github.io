/* ── 추가 화면: 무역 · 현상금/감옥 · 물건 도감 · 전직 · 지도 ───── */
(function () {
  function T(list, cur, cb) { return '<div class="tabrow">' + list.map(function (t) { return '<button class="pill ' + (cur === t ? 'gold' : '') + '" onclick="' + cb + '(\'' + t + '\')">' + t + '</button>'; }).join('') + '</div>'; }

  /* 무역 */
  function renderTrade(sc) {
    landInit();
    var tab = UI.tradeTab || '사고팔기';
    var body = '';
    if (tab === '사고팔기') {
      var goods = TRADE_GOODS.slice(0, 40);
      body = '<div class="card"><h3>짐 ' + carryLoad() + ' / ' + carryCap() + ' · 금화 ' + num(G.gold) + '</h3>' +
        '<div class="small">무거울수록 이동이 느려지고 식량이 더 든다. 지금 ' + (tradeTravelDelay() ? '+' + tradeTravelDelay() + '일 느려짐' : '가볍다') + '</div>' +
        '<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><span class="pill">신용 ' + Math.round(G.trade.credit) + '</span><span class="pill">빚 ' + G.trade.debt + '</span><span class="pill">상인 ' + merchantRankName() + '</span></div>' +
        '<div class="grid2 mt10"><button class="btn" onclick="A(\'buyCart\')">수레 늘리기</button><button class="btn" onclick="A(\'askRumor\',\'p0\')">소문으로 값 알아내기</button><button class="btn" onclick="A(\'borrow\')">돈 빌리기</button><button class="btn" onclick="A(\'repay\')">빚 갚기</button></div></div>' +
        goods.map(function (g) {
          var it = ITEMS[g];
          var known = knownPrice('p0', g);
          return '<div class="item"><span class="ic">◆</span><span class="grow"><span class="nm">' + it.name + '</span><span class="ds">' + it.cat + ' · ' + (known ? '값 ' + known.p + '금화 (알아냄)' : '값을 모른다') + ' · 가진 ' + (G.trade.stock[g] || 0) + '</span></span>' +
            '<button class="btn sm" onclick="A(\'landBuy\',\'' + g + '\')">사기</button><button class="btn sm ghost" onclick="A(\'landSell\',\'' + g + '\')">팔기</button></div>';
        }).join('');
    } else if (tab === '시세판') {
      priceBookInit();
      var keys = Object.keys(G.priceBook);
      body = keys.length ? keys.map(function (pid) {
        return '<div class="card"><h3>' + (byId(PORTS, pid) ? byId(PORTS, pid).name : pid) + '</h3>' +
          Object.keys(G.priceBook[pid]).map(function (g) { var r = G.priceBook[pid][g]; return '<div class="row between mb6"><span>' + (ITEMS[g] ? ITEMS[g].name : g) + '</span><span class="small">' + r.p + '금화 · ' + r.day + '일째' + (r.wrong ? ' · 틀린 소문' : '') + '</span></div>'; }).join('') + '</div>';
      }).join('') : '<div class="empty">아직 알아낸 값이 없다 · 소문을 듣거나 항구에 가 보자</div>';
    } else {
      body = '<div class="card"><h3>육지 무역로</h3>' + LAND_ROUTES.map(function (r) {
        return '<div class="row between mb6"><span>' + r.name + ' · ' + (REG[r.a] ? REG[r.a].name : r.a) + '→' + (REG[r.b] ? REG[r.b].name : r.b) + '</span><span class="small">' + r.days + '일 · 통행료 ' + r.toll + ' · 위험 ' + r.danger + '</span></div>';
      }).join('') + '<div class="small mt10">무역로는 계절과 전쟁에 따라 위험이 오른다. 호위를 붙이면 안전하다.</div></div>';
    }
    sc.innerHTML = '<div class="pad" style="padding-bottom:0">' + T(['사고팔기', '시세판', '무역로'], tab, 'tradeTabGo') + '</div><div class="pad"><div class="sechead"><span>무역</span></div>' + body +
      '<button class="btn ghost wide mt10" onclick="go(\'hub\')">기록으로</button></div>';
  }
  ACT.tradeTabGo = function (t) { UI.tradeTab = t; render(); };
  VIEWS.trade = renderTrade;

  /* 현상금·감옥 */
  function renderBounty(sc) {
    bountyInit(); refreshBounty();
    var tab = UI.bountyTab || '현상금';
    var body = '';
    if (tab === '현상금') {
      body = G.bounty.list.map(function (id) {
        var o = outlawById(id); if (!o) return '';
        return '<div class="card"><div class="row between"><h3>' + o.name + '</h3><span class="pill hot">현상금 ' + o.bounty + '</span></div>' +
          '<div class="small">' + (REG[o.region] ? REG[o.region].name : '') + ' · ' + o.tone + ' · ' + o.person + ' · 위험 ' + o.danger + '</div>' +
          '<div class="small">죄 · ' + o.crime + '</div>' +
          '<div class="grid2 mt6"><button class="btn ember" onclick="A(\'chaseOutlaw\',\'' + o.id + '\')">쫓아간다</button><button class="btn" onclick="A(\'outlawTalk\',\'' + o.id + '\')">이야기를 듣는다</button></div></div>';
      }).join('') || '<div class="empty">현상금이 붙은 자가 없다</div>';
    } else if (tab === '감옥') {
      body = '<div class="card"><h3>감옥 ' + G.bounty.cells.length + ' / ' + jailCells() + '명</h3><div class="small">감옥 단계 ' + (G.bounty.jailLv || 0) + ' · 탈옥 ' + G.bounty.escapes + '번</div>' +
        '<button class="btn wide mt6" onclick="A(\'jailBuild\')">감옥을 넓힌다</button></div>' +
        (G.bounty.cells.length ? G.bounty.cells.map(function (c) {
          return '<button class="item" style="width:100%" onclick="A(\'jailCell\',\'' + c.id + '\')"><span class="ic">▣</span><span class="grow"><span class="nm">' + c.name + '</span><span class="ds">' + c.crime + ' · 신뢰 ' + c.trust + ' · ' + c.days + '일째</span></span><span class="ct">열기</span></button>';
        }).join('') : '<div class="empty">감옥이 비었다</div>');
    } else {
      body = '<div class="small mb6">내가 범법자가 되면 다른 도시에 현상금이 붙는다. 죄 없는 이를 오래 가두면 민심이 떨어진다.</div>' +
        '<div class="card"><h3>명성</h3><div class="small">체포 ' + G.bounty.arrests + ' · 재판 ' + G.bounty.judged + ' · 탈옥 ' + G.bounty.escapes + '</div>' +
        '<div class="grid2 mt6"><button class="btn" onclick="A(\'jailBuild\')">감옥 넓히기</button><button class="btn" onclick="go(\'prisoners\')">포로 보기</button></div></div>';
    }
    sc.innerHTML = '<div class="pad" style="padding-bottom:0">' + T(['현상금', '감옥', '명성'], tab, 'bountyTabGo') + '</div><div class="pad"><div class="sechead"><span>현상금과 감옥</span></div>' + body +
      '<button class="btn ghost wide mt10" onclick="go(\'hub\')">기록으로</button></div>';
  }
  ACT.bountyTabGo = function (t) { UI.bountyTab = t; render(); };
  VIEWS.bounty = renderBounty;

  /* 물건 도감 */
  function renderItems(sc) {
    var kind = UI.itemKind || '전체';
    var q = (UI.itemQ || '').trim();
    var ids = Object.keys(ITEMS).filter(function (id) { return (kind === '전체' || ITEMS[id].kind === kind) && (!q || ITEMS[id].name.indexOf(q) >= 0); });
    var page = UI.itemPage || 1, per = 40;
    var pages = Math.max(1, Math.ceil(ids.length / per)); page = clamp(page, 1, pages);
    var slice = ids.slice((page - 1) * per, page * per);
    sc.innerHTML = '<div class="pad"><div class="sechead"><span>물건 도감</span></div>' +
      '<div class="row" style="gap:6px"><input id="iq" value="' + esc(q) + '" placeholder="이름으로 찾기" style="flex:1;min-height:44px;padding:8px;border-radius:10px;border:1px solid #5c4433;background:#14100d;color:#f7eddf"><button class="btn sm" onclick="UI.itemQ=document.getElementById(\'iq\').value;UI.itemPage=1;render()">찾기</button></div>' +
      '<div class="tabrow">' + ITEM_KINDS.map(function (k) { return '<button class="pill ' + (kind === k ? 'gold' : '') + '" onclick="UI.itemKind=\'' + k + '\';UI.itemPage=1;render()">' + k + ' (' + (k === '전체' ? itemTotal() : itemKindCount(k)) + ')</button>'; }).join('') + '</div>' +
      '<div class="small mb6">' + ids.length + '종 · ' + page + ' / ' + pages + '쪽</div>' +
      slice.map(function (id) {
        var it = ITEMS[id];
        return '<div class="item"><span class="ic">' + (it.gear ? '⚔' : it.mat ? '◆' : '●') + '</span><span class="grow"><span class="nm">' + it.name + '</span><span class="ds">' + it.kind + (it.cat ? ' · ' + it.cat : '') + ' · ' + it.desc + ' · ' + num(it.price || 0) + '금화' + (G.bag[id] ? ' · 보유 ' + G.bag[id] : '') + '</span></span></div>';
      }).join('') +
      '<div class="row between mt10"><button class="btn" onclick="UI.itemPage=Math.max(1,' + (page - 1) + ');render()">이전</button><button class="btn" onclick="UI.itemPage=Math.min(' + pages + ',' + (page + 1) + ');render()">다음</button></div>' +
      '<button class="btn ghost wide mt10" onclick="go(\'hub\')">기록으로</button></div>';
  }
  VIEWS.items = renderItems;

  /* 전직 20차 */
  function renderAdvance(sc) {
    if (!G.job) G.job = { main: 'swordsman', side: '', xp: {} };
    var job = G.job.main, t = advTierOf(job);
    var open = UI.advOpen === undefined ? t : UI.advOpen;
    var rows = '';
    for (var i = 0; i < 20; i++) {
      var name = advTierName(job, i);
      var r = advRequire(i);
      var can = G.level >= r.level && (G.job.xp[job] || 0) >= r.xp;
      if (i > open + 1) { rows += ''; continue; }
      rows += '<div class="advrow ' + (i <= t ? 'done' : can ? 'can' : '') + '"><span class="advn">' + (i + 1) + '차</span><span class="advname">' + name + '</span><span class="advreq">' + (i <= t ? '이름 얻음' : '단계 ' + r.level + ' · 숙련 ' + r.xp) + '</span></div>';
    }
    sc.innerHTML = '<div class="pad"><div class="sechead"><span>전직 나무</span></div>' +
      '<div class="card"><div class="row between"><h3>' + advTitle(job) + '</h3><span class="pill gold">' + (t + 1) + '차</span></div>' +
      '<div class="small">숙련 ' + (G.job.xp[job] || 0) + ' · 단계 ' + G.level + '</div>' +
      '<div class="grid2 mt10"><button class="btn gold" onclick="A(\'advTrain\')">수련한다</button><button class="btn" onclick="A(\'advReset\')">전직 초기화 (800)</button></div></div>' +
      '<div class="card"><h3>갈래</h3>' + rows + '</div>' +
      '<div class="small">20차까지 오르면 종족과 길에 따라 다른 최상위 이름이 붙는다.</div>' +
      '<button class="btn ghost wide mt10" onclick="go(\'jobs\')">직업 화면으로</button></div>';
  }
  VIEWS.advance = renderAdvance;

  /* 지도(큰 지도 + 작은 지도) */
  var MAP_POS = {
    village: [18, 62], forest: [32, 48], tomb: [44, 66], port: [72, 44], canyon: [48, 30], peaks: [66, 14],
    lake: [30, 22], swamp: [14, 40], coast: [84, 66], ruins: [58, 52], fortress: [76, 24], capital: [52, 74],
    plains: [66, 62], temple: [80, 84], tower: [40, 84], domain: [24, 76]
  };
  function renderMapFull(sc) {
    var all = Object.keys(REG);
    var html = '<div class="pad"><div class="sechead"><span>해무 대륙 지도</span></div>' +
      '<div class="bigmap">';
    all.forEach(function (id) {
      var p = MAP_POS[id] || [50, 50];
      var open = id === 'village' || G.flags['rg_' + id];
      var f = null;
      var camps = Object.keys(CITIES).filter(function (c) { return G.city.owned[c]; });
      html += '<button class="mappin ' + (open ? '' : 'fog') + (G.place === id ? ' now' : '') + '" style="left:' + p[0] + '%;top:' + p[1] + '%" onclick="A(\'mapPin\',\'' + id + '\')"><i></i><span>' + REG[id].name + '</span></button>';
    });
    html += '<div class="mapme" style="left:' + ((MAP_POS[G.place] || [50, 50])[0]) + '%;top:' + ((MAP_POS[G.place] || [50, 50])[1]) + '%">나</div>';
    html += '</div><div class="small">점을 누르면 설명과 이동 단추가 뜬다. 흐린 곳은 아직 가 보지 않은 곳이다.</div>' +
      '<div class="card mt10"><h3>표시(깃발)</h3>' + (G.mapFlags && G.mapFlags.length ? G.mapFlags.map(function (f) { return '<span class="pill">' + (REG[f] ? REG[f].name : f) + '</span>'; }).join(' ') : '<div class="small">아직 표시한 곳이 없다. 지역 설명에서 깃발을 꽂을 수 있다.</div>') + '</div>' +
      '<button class="btn ghost wide mt10" onclick="go(\'map\')">지역 목록으로</button></div>';
    sc.innerHTML = html;
  }
  VIEWS.mapfull = renderMapFull;
  ACT.mapPin = function (id) {
    var r = REG[id]; if (!r) return;
    var open = id === 'village' || G.flags['rg_' + id];
    modal('<h3>' + r.name + '</h3><p class="lead">' + r.sub + ' · ' + r.lv + '단계<br>' + r.desc + '</p>' +
      '<div class="small">' + (open ? '갈 수 있다.' : '아직 길을 모른다. 이야기를 이어가면 열린다.') + '</div>' +
      '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();A(\'travel\',\'' + id + '\')">이동한다</button><button class="btn" onclick="A(\'mapFlag\',\'' + id + '\')">깃발을 꽂는다</button></div>' +
      '<button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>');
  };
  ACT.mapFlag = function (id) {
    if (!G.mapFlags) G.mapFlags = [];
    if (G.mapFlags.indexOf(id) < 0) G.mapFlags.push(id);
    toast('지도에 표시했다'); closeModal(); render();
  };
  /* 작은 지도 */
  function miniMapHtml() {
    if (!G || G.settings.mapOff) return '';
    var p = MAP_POS[G.place] || [50, 50];
    var dots = Object.keys(REG).map(function (id) {
      var q = MAP_POS[id] || [50, 50];
      var open = id === 'village' || G.flags['rg_' + id];
      return '<i class="' + (open ? '' : 'fog') + (G.place === id ? ' now' : '') + '" style="left:' + q[0] + '%;top:' + q[1] + '%"></i>';
    }).join('');
    return '<div id="minimap" class="mini' + (UI.miniOpen ? ' open' : '') + '"><button class="minitab" onclick="UI.miniOpen=!UI.miniOpen;render()">' + (UI.miniOpen ? '접기' : '지도') + '</button>' +
      '<div class="minibody" onclick="go(\'mapfull\')">' + dots + '<b style="left:' + p[0] + '%;top:' + p[1] + '%"></b></div></div>';
  }
  window.miniMapHtml = miniMapHtml;
  var _render = render;
  render = function () {
    _render();
    var mm = document.getElementById('minimap');
    if (!mm) {
      var d = document.createElement('div'); d.id = 'minimapHost';
      document.body.appendChild(d);
    }
    var host = document.getElementById('minimapHost');
    var keep = ['map', 'region', 'world', 'dun2', 'hunt', 'blocks', 'wwalk', 'seabattle', 'battle', 'tower', 'camp'];
    if (host && G && keep.indexOf(UI.view) >= 0 && UI.view !== 'title' && UI.view !== 'path') host.innerHTML = miniMapHtml();
    else if (host) host.innerHTML = '';
    else if (host) host.innerHTML = '';
  };
})();
/* ── 던전 탐험(1~1,000층) ───────────────────── */
(function () {
  function renderDun2(sc) {
    dunInit();
    var d = dunById2(G.dun.cur);
    if (!d) { go('world'); return; }
    var f = G.dun.floor, fi = floorInfo(d, f);
    var mp = (G.dun.maps[d.id] && G.dun.maps[d.id][f]) || { cells: [[1, 1]], pos: [1, 1] };
    var grid = '';
    for (var y = 0; y < 5; y++) for (var x = 0; x < 5; x++) {
      var seen = mp.cells.some(function (c) { return c[0] === x && c[1] === y; });
      var here = mp.pos[0] === x && mp.pos[1] === y;
      grid += '<button class="dcell ' + (here ? 'me' : seen ? 'seen' : 'dark') + '" onclick="A(\'dunMove\',0,0)">' + (here ? '나' : seen ? '·' : '') + '</button>';
    }
    sc.innerHTML = '<div class="pad"><div class="sechead"><span>' + d.name + ' · ' + f + '층</span></div>' +
      '<div class="card"><div class="row between"><h3>' + fi.name + '</h3><span class="pill ' + (fi.boss ? 'hot' : '') + '">' + (fi.boss ? '우두머리' : '위험 ' + fi.danger) + '</span></div>' +
      '<div class="small">지형 ' + fi.terrain + ' · 함정 ' + fi.trap + ' · 보물 ' + fi.treasure + (fi.rest ? ' · 쉼터' : '') + '</div>' +
      '<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><span class="pill">등불 ' + G.dun.light + '</span><span class="pill">식량 ' + G.dun.food + '</span><span class="pill">최고 ' + (G.dun.best[d.id] || f) + '층</span></div></div>' +
      '<div class="dgrid">' + grid + '</div>' +
      '<div class="grid3 mt10"><button class="btn" onclick="A(\'dunMove\',0,-1)">▲</button><button class="btn" onclick="A(\'dunMove\',0,1)">▼</button><button class="btn" onclick="A(\'dunMove\',-1,0)">◀</button></div>' +
      '<div class="grid3 mt6"><button class="btn" onclick="A(\'dunMove\',1,0)">▶</button><button class="btn" onclick="A(\'dunSearch2\')">수색</button><button class="btn" onclick="A(\'dunRest2\')">쉼터</button></div>' +
      '<div class="grid2 mt10"><button class="btn ember" onclick="A(\'dunNext2\')">내려간다</button><button class="btn" onclick="A(\'dunUp2\')">올라간다</button></div>' +
      '<div class="grid2 mt6"><button class="btn" onclick="A(\'dunBuyLight\')">등불·식량 채우기</button><button class="btn ghost" onclick="A(\'dunReturn\')">귀환한다</button></div>' +
      '<div class="small mt10">' + (d.endless ? '끝없는 던전 · 지금 ' + G.dun.endlessBest + '층까지 갔다' : d.floors + '층까지 있다') + ' · 10층마다 쉼터</div>' +
      '<button class="btn ghost wide mt10" onclick="go(\'world\')">던전 목록으로</button></div>';
  }
  ACT.dunSearch2 = function () { advance(1); if (chance(.6)) { addItem(pick(['ore', 'silver', 'potion', 'boneash', 'mn18', 'mn19']), 1); } if (chance(.12)) { var fi = floorInfo(dunById2(G.dun.cur), G.dun.floor); toast('보물 · ' + fi.treasure); gold(50); } render(); };
  VIEWS.dun2 = renderDun2;
})();
