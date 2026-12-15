/* ── v41 · 농부: 밭 일구기 · 품종 교배 · 농장 수비 · 군량 대부호 ──
   하루 여섯 번의 일손을 여섯 밭에 나눠 쓴다. 물·거름·잡초·병해가
   수확의 양과 등급을 가르고, 두 품종을 교배해 새 품종을 발견한다.
   밭을 노리는 습격자는 도구의 궁합으로 막고, 거둔 곡식으로 성과
   원정군에 군량을 대어 대륙의 판도를 바꾼다. */
(function () {
  'use strict';
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }
  var V41 = window.V41;
  function S() { return window.G && G.v41 && G.v41.farm; }
  var PT = 6;

  V41.farmInit = function () {
    var plots = [];
    for (var i = 0; i < PT; i++) plots.push({ v: '', growth: 0, water: 55, soil: 70, weed: 0, pest: 0, out: 0, planted: 0 });
    return {
      plots: plots,
      seeds: { wheat: 4, barley: 3, root: 2, herb: 2, mushroom: 2, berry: 2 },
      found: { wheat: 1, barley: 1, root: 1, herb: 1, mushroom: 1, berry: 1 },
      manure: 4,
      raid: null,
      defense: { scarecrow: 1, net: 1, trap: 2, dog: 1, fire: 1 },
      market: { stock: 300, price: 7, base: 7 },
      delivered: 0, raidsWon: 0, breeds: 0, harvests: 0, best: 0, contracts: {}, tierHint: {}
    };
  };
  function varOf(id) { return window.V41D.varById(id); }
  function priceOf(f) {
    var m = f.market;
    var p = m.base * (320 / Math.max(40, m.stock));
    return Math.max(3, Math.min(30, Math.round(p)));
  }
  V41.farmPrice = function () { var f = S(); return f ? priceOf(f) : 7; };

  /* ── 하루 ─────────────────────────────────────────────── */
  V41.farmDay = function () {
    var f = S(); if (!f) return;
    var rain = (G.weather === '비' || G.weather === '눈');
    var mist = (G.weather === '안개');
    f.plots.forEach(function (p, i) {
      if (!p.v) { p.weed = Math.max(0, p.weed - 6); p.water = Math.max(0, p.water - 4); p.soil = Math.min(100, p.soil + 1); return; }
      var v = varOf(p.v); if (!v) { p.v = ''; return; }
      var inSeason = v.season.indexOf(G.season) >= 0;
      if (!inSeason) {
        p.out = (p.out || 0) + 1;
        if (p.out >= 2) {
          V41.log('밭 ' + (i + 1) + '의 ' + v.n + '이(가) 계절을 벗어나 시들었다');
          p.v = ''; p.growth = 0; p.out = 0;
        }
      } else {
        p.out = 0;
        var ok = p.weed < 75 && p.pest < 75;
        if (p.water >= 25 && ok) p.growth = (p.growth || 0) + 1;
        else if (p.water >= 10 && ok) p.growth = (p.growth || 0) + 0.5;
      }
      p.water = Math.max(0, p.water + (rain ? 28 : mist ? 6 : -13));
      p.weed = Math.min(100, p.weed + (rain ? 7 : 4));
      p.pest = Math.min(100, p.pest + (rain || mist ? 5 : 2));
      p.soil = Math.max(15, p.soil - 1);
    });
    /* 날씨의 몫: 가뭄과 장마 */
    if (!f.wxLogged) f.wxLogged = '';
    if (G.season === '여름' && G.weather === '맑음' && Math.random() < .22) {
      f.plots.forEach(function (p) { if (p.v) p.water = Math.max(0, p.water - 18); });
      V41.log('가뭄이 들었다 · 밭의 물이 마른다');
      f.wxLogged = G.day;
    } else if (G.weather === '비' && Math.random() < .3) {
      f.plots.forEach(function (p) { if (p.v) p.pest = Math.min(100, p.pest + 8); });
      V41.log('장마에 병해가 돈다 · 잎을 걷어야 한다');
    }
    /* 시세는 제자리를 찾는다 */
    var m = f.market;
    m.stock = Math.round(m.stock + (300 - m.stock) * 0.12);
    m.price = priceOf(f);
    /* 익은 밭이 있으면 습격이 붙을 수 있다 */
    if (!f.raid) {
      var ready = f.plots.filter(function (p) { return p.v && p.growth >= varOf(p.v).days; }).length;
      if (ready && Math.random() < 0.32 + ready * 0.05) {
        var kids = V41D.RAIDS;
        V41.startRaid(kids[Math.floor(Math.random() * kids.length)].id);
      }
    }
  };

  /* ── 화면 ─────────────────────────────────────────────── */
  V41.renderers.farmer = function (tab) {
    var f = S();
    var tabs = ['밭', '씨앗', '교배', '수비', '군량'];
    if (tabs.indexOf(tab) < 0) tab = '밭';
    var body = '';
    if (tab === '밭') body = tabPlots(f);
    else if (tab === '씨앗') body = tabSeeds(f);
    else if (tab === '교배') body = tabBreed(f);
    else if (tab === '수비') body = tabGuard(f);
    else body = tabSupply(f);
    V41.shell('farmer', tab, body, tabs);
  };

  function plotCard(f, p, i) {
    var v = p.v ? varOf(p.v) : null;
    var ready = v && p.growth >= v.days;
    var prog = v ? Math.min(100, Math.round((p.growth / v.days) * 100)) : 0;
    var chips = '<div class="v41chips"><span class="' + (p.water >= 25 ? 'ok' : 'low') + '">물 ' + Math.round(p.water) + '</span>' +
      '<span class="' + (p.soil >= 55 ? 'ok' : 'low') + '">흙 ' + Math.round(p.soil) + '</span>' +
      '<span class="' + (p.weed < 40 ? 'ok' : 'low') + '">잡초 ' + Math.round(p.weed) + '</span>' +
      '<span class="' + (p.pest < 40 ? 'ok' : 'low') + '">병해 ' + Math.round(p.pest) + '</span></div>';
    if (!v) {
      return '<div class="v41plot empty"><div class="row between"><b>밭 ' + (i + 1) + '</b><span class="pill">빈 밭</span></div>' +
        chips + '<button class="btn sm wide mt4" onclick="A(\'v41Till\',' + i + ')">일군다 (일손 1)</button>' +
        '<button class="btn sm ghost wide mt4" onclick="A(\'v41Tab\',\'farmer\',\'씨앗\')">씨앗 고르기</button></div>';
    }
    return '<div class="v41plot' + (ready ? ' ready' : '') + '"><div class="row between"><b>밭 ' + (i + 1) + ' · ' + es(v.n) + '</b>' +
      '<span class="pill' + (ready ? ' gold' : '') + '">' + (ready ? '거둘 때' : Math.round(p.growth) + '/' + v.days + '일') + '</span></div>' +
      '<div class="v41bar sm"><i style="width:' + prog + '%"></i></div>' + chips +
      (p.out ? '<div class="small hot">계절이 맞지 않아 시들고 있다 · 하루 더 두면 죽는다</div>' : '') +
      (ready ? '<button class="btn gold sm wide mt4" onclick="A(\'v41Harvest\',' + i + ')">거둔다</button>' :
        '<div class="grid4 mt4"><button class="btn sm" onclick="A(\'v41Water\',' + i + ')">물</button>' +
        '<button class="btn sm" onclick="A(\'v41Manure\',' + i + ')">거름</button>' +
        '<button class="btn sm" onclick="A(\'v41Weed\',' + i + ')">잡초</button>' +
        '<button class="btn sm" onclick="A(\'v41Pest\',' + i + ')">병해</button></div>') + '</div>';
  }
  function tabPlots(f) {
    var ready = f.plots.filter(function (p) { return p.v && p.growth >= varOf(p.v).days; }).length;
    return '<div class="small">밭 여섯. 물이 25 아래로 떨어지면 자라지 않고, 잡초·병해가 75를 넘으면 멈춘다. 계절이 맞지 않는 품종은 이틀 만에 죽는다.</div>' +
      (ready ? '<div class="v41note">거둘 것이 ' + ready + '밭 있다</div>' : '') +
      '<div class="v41plots">' + f.plots.map(function (p, i) { return plotCard(f, p, i); }).join('') + '</div>' +
      '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'v41TillAll\')">빈 밭 모두 일군다</button>' +
      '<button class="btn sm" onclick="A(\'v41WaterAll\')">모두에 물 준다</button>' +
      '<button class="btn sm" onclick="A(\'v41ManureBuy\')">거름 산다 (6금)</button></div>' +
      '<div class="small">거름 ' + f.manure + '개 남음</div>' +
      '<button class="btn sm wide mt4" onclick="A(\'v41Tab\',\'farmer\',\'수비\')">밭을 지킨다</button>';
  }
  function tabSeeds(f) {
    var h = '<div class="small">씨앗은 값을 주고 사거나 거둔 밭에서 다시 얻는다. 계절 표시를 보고 심어야 한다.</div><div class="v41seeds">';
    V41D.VARS.forEach(function (v) {
      var have = f.seeds[v.id] || 0;
      var known = f.found[v.id];
      if (!known && v.tier > 0) return;
      h += '<div class="v41seed' + (have ? '' : ' off') + '"><div class="row between"><b>' + es(v.n) + '</b><span class="pill' + (have ? ' gold' : '') + '">씨앗 ' + have + '</span></div>' +
        '<div class="small">' + es(v.season.join('·')) + ' · ' + v.days + '일 · ' + es(v.gene) + '</div>' +
        '<div class="small">' + es(v.desc) + '</div>' +
        '<div class="grid2 mt4"><button class="btn sm" onclick="A(\'v41SeedBuy\',\'' + v.id + '\')" ' + (have >= 9 ? 'disabled' : '') + '>산다 (' + v.seed + '금)</button>' +
        '<button class="btn sm gold" onclick="A(\'v41SowPick\',\'' + v.id + '\')">심는다</button></div></div>';
    });
    return h + '</div>';
  }
  function tabBreed(f) {
    var h = '<div class="small">거둔 것을 둘씩 맞대어 새 품종을 본다. 같은 성질끼리, 다른 성질끼리 만나면 무엇이 나올지 아무도 모른다. 성공하면 씨앗 둘을 얻는다.</div>' +
      '<div class="small mt4">품종 발견 ' + Object.keys(f.found).length + ' / ' + V41D.VARS.length + ' · 교배 ' + f.breeds + '번</div>';
    var known = V41D.VARS.filter(function (v) { return f.found[v.id]; });
    h += '<div class="v41breedgrid">' + known.map(function (v) {
      var n = G.bag[v.item] || 0;
      return '<button class="v41breed' + (n >= 2 ? '' : ' off') + '" onclick="A(\'v41BreedPick\',\'' + v.id + '\')">' +
        '<b>' + es(v.n) + '</b><s>' + es(v.gene) + ' · 가진 것 ' + n + '</s></button>';
    }).join('') + '</div>';
    var hintList = V41D.VARS.filter(function (v) { return v.tier > 0; });
    h += '<div class="sechead"><span>아직 모르는 품종의 기미</span></div><div class="v41hints">' +
      hintList.map(function (v) {
        var got = f.found[v.id];
        return '<div class="' + (got ? 'done' : '') + '">' + (got ? '✓ ' + es(v.n) : '? ' + (f.tierHint && f.tierHint[v.id] ? es(v.hint) : '교배를 거듭하면 기미가 보인다')) + '</div>';
      }).join('') + '</div>';
    return h;
  }
  function tabGuard(f) {
    var h = '';
    if (f.raid) {
      var rd = f.raid, kind = V41D.RAIDS.filter(function (r) { return r.id === rd.kind; })[0];
      h += '<div class="v41raid"><div class="row between"><b>' + es(kind.n) + ' · ' + (rd.wave + 1) + '/' + kind.waves + ' 물결</b>' +
        '<span class="pill hot">거리 ' + rd.dist + '</span></div>' +
        '<div class="small">' + es(kind.line) + '</div>' +
        '<div class="v41bar danger"><i style="width:' + Math.min(100, rd.dist * 17) + '%"></i></div>' +
        '<div class="small">' + (rd.dist >= 4 ? '밭 가까이 왔다. 지금 막지 못하면 곡식을 잃는다.' : '조금씩 밀려나고 있다.') + '</div>';
      var tools = Object.keys(rd.uses);
      h += '<div class="v41tools">' + tools.map(function (t) {
        var u = rd.uses[t];
        return '<button class="btn sm' + (u <= 0 ? ' off' : '') + '" ' + (u <= 0 ? 'disabled' : '') + ' onclick="A(\'v41Defend\',\'' + t + '\')">' +
          es(V41D.TOOLS[t].n) + '<br><span class="small">' + (u >= 9 ? '여러 번' : u + '번') + '</span></button>';
      }).join('') + '</div>';
      h += '<div class="small mt6">궁합이 맞는 도구는 한 번에 둘씩 밀어낸다. 맞지 않는 도구는 오히려 가까워진다.</div>' +
        '<div class="v41smallog">' + (rd.log || []).slice(-4).map(function (x) { return '<div>' + es(x) + '</div>'; }).join('') + '</div>';
      return h;
    }
    h += '<div class="small">밭을 노리는 것은 까마귀·멧돼지·곡식 도둑·메뚜기다. 도구마다 잘 듣는 것이 다르다. 수비에 이기면 곡식을 지키고 명성을 얻는다.</div>';
    var defs = V41D.RAIDS.map(function (r) {
      return '<div class="v41raidcard"><b>' + es(r.n) + '</b><div class="small">' + es(r.line) + '</div>' +
        '<div class="small">잘 듣는 것 · ' + r.good.map(function (g) { return es(V41D.TOOLS[g].n); }).join(', ') + ' / 맞지 않는 것 · ' + es(V41D.TOOLS[r.bad[0]].n) + '</div>' +
        '<button class="btn sm wide mt4" onclick="A(\'v41Raid\',' + '\'' + r.id + '\')">맞아 본다 (일손 1)</button></div>';
    }).join('');
    h += '<div class="sechead"><span>막아 둔 도구</span></div><div class="v41defrow">' +
      Object.keys(f.defense).map(function (k) {
        return '<span class="pill' + (f.defense[k] ? ' gold' : '') + '">' + es(V41D.TOOLS[k].n) + ' ' + (f.defense[k] || 0) + '</span>';
      }).join('') + '</div>' +
      '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'v41BuyTool\',\'trap\')">덫 산다 (12금)</button>' +
      '<button class="btn sm" onclick="A(\'v41BuyTool\',\'net\')">그물 산다 (10금)</button>' +
      '<button class="btn sm" onclick="A(\'v41BuyTool\',\'fire\')">횃불 산다 (6금)</button>' +
      '<button class="btn sm" onclick="A(\'v41BuyTool\',\'dog\')">목장개 고른다 (40금)</button></div>' +
      '<div class="small mt6">지금까지 막아 낸 습격 ' + f.raidsWon + '번</div>';
    return h + '<div class="sechead"><span>어떤 습격이 오는가</span></div>' + defs;
  }
  function tabSupply(f) {
    var p = priceOf(f);
    var h = '<div class="small">거둔 곡식은 저잣거리 값과 군량 납품 두 길로 나간다. 한 번에 많이 풀면 값이 떨어지고, 쌓아 두면 오른다.</div>' +
      '<div class="card v41mkt"><div class="row between"><b>곡식 시세</b><span class="pill gold">' + p + '금</span></div>' +
      '<div class="small">저잣거리 곡식 ' + num(f.market.stock) + '섬 · 기준값 ' + f.market.base + '금</div>' +
      '<div class="small">가진 곡식 ' + (G.bag.grain || 0) + '</div>' +
      '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'v41Sell\',10)">10 판다</button>' +
      '<button class="btn sm" onclick="A(\'v41Sell\',50)">50 판다</button>' +
      '<button class="btn sm" onclick="A(\'v41Sell\',-1)">전부 판다</button></div>' +
      '<div class="grid2 mt4"><button class="btn sm ghost" onclick="A(\'v41BuyGrain\',20)">20 사들인다</button>' +
      '<button class="btn sm ghost" onclick="A(\'v41BuyGrain\',60)">60 사들인다</button></div></div>' +
      '<div class="sechead"><span>군량 납품</span></div>' +
      '<div class="small">납품하면 곡식이 사라지지만 값이 저잣거리보다 좋고 명성이 크게 오른다. 지금까지 담은 군량 ' + num(f.delivered) + '</div>';
    h += V41D.CONTRACTS.map(function (c) {
      var r = V41.rankOf('farmer');
      var open = r.i >= c.rank;
      return '<div class="v41contract' + (open ? '' : ' off') + '"><div class="row between"><b>' + es(c.n) + '</b><span class="pill' + (open ? ' gold' : '') + '">곡식 ' + c.need + '</span></div>' +
        '<div class="small">' + es(c.who) + ' · ' + es(c.line) + '</div>' +
        '<div class="small">보수 ' + num(c.need * c.gold) + '금 · 명성 +' + c.rep + '</div>' +
        (open ? '<button class="btn sm gold wide mt4" onclick="A(\'v41Deliver\',\'' + c.id + '\')">납품한다</button>' :
          '<div class="small">농부 ' + V41D.RANKS[c.rank].n + '부터 열린다</div>') + '</div>';
    }).join('');
    return h;
  }

  /* ── 밭일 ─────────────────────────────────────────────── */
  ACT.v41Till = function (i) {
    var f = S(), p = f.plots[i]; if (!p || p.v) return;
    if (!V41.hand(1)) return;
    p.soil = Math.min(100, p.soil + 14); p.weed = 0; p.water = Math.max(p.water, 40);
    toast('밭 ' + (i + 1) + '을(를) 일궜다'); V41.renderers.farmer('밭');
  };
  ACT.v41TillAll = function () {
    var f = S(), n = 0;
    for (var i = 0; i < f.plots.length; i++) {
      if (f.plots[i].v) continue;
      if (V41.handsLeft() <= 0) break;
      V41.hand(1); var p = f.plots[i];
      p.soil = Math.min(100, p.soil + 14); p.weed = 0; p.water = Math.max(p.water, 40); n++;
    }
    toast(n ? n + '밭을 일궜다' : '일굴 밭이 없거나 일손이 모자란다');
    V41.renderers.farmer('밭');
  };
  ACT.v41WaterAll = function () {
    var f = S(), n = 0;
    for (var i = 0; i < f.plots.length; i++) {
      if (!f.plots[i].v || f.plots[i].water >= 85) continue;
      if (V41.handsLeft() <= 0) break;
      V41.hand(1); f.plots[i].water = Math.min(100, f.plots[i].water + 38); n++;
    }
    toast(n ? n + '밭에 물을 주었다' : '물을 줄 밭이 없거나 일손이 모자란다');
    V41.renderers.farmer('밭');
  };
  ACT.v41Water = function (i) {
    var f = S(), p = f.plots[i]; if (!p || !p.v) return;
    if (!V41.hand(1)) return;
    p.water = Math.min(100, p.water + 38); toast('물을 주었다'); V41.renderers.farmer('밭');
  };
  ACT.v41Manure = function (i) {
    var f = S(), p = f.plots[i]; if (!p || !p.v) return;
    if (!f.manure) { toast('거름이 없다'); return; }
    if (!V41.hand(1)) return;
    f.manure--; p.soil = Math.min(100, p.soil + 20); toast('거름을 주었다 · 흙이 살아난다');
    V41.renderers.farmer('밭');
  };
  ACT.v41Weed = function (i) {
    var f = S(), p = f.plots[i]; if (!p || !p.v) return;
    if (!V41.hand(1)) return;
    p.weed = Math.max(0, p.weed - 45); toast('잡초를 뽑았다'); V41.renderers.farmer('밭');
  };
  ACT.v41Pest = function (i) {
    var f = S(), p = f.plots[i]; if (!p || !p.v) return;
    if (!V41.hand(1)) return;
    p.pest = Math.max(0, p.pest - 50); toast('병든 잎을 걷어 냈다'); V41.renderers.farmer('밭');
  };
  ACT.v41ManureBuy = function () {
    var f = S(); if (G.gold < 6) { toast('금화가 모자란다'); return; }
    gold(-6); f.manure += 1; toast('거름 하나를 샀다'); V41.renderers.farmer('밭');
  };
  ACT.v41SeedBuy = function (vid) {
    var f = S(), v = varOf(vid); if (!v || !f.found[vid]) return;
    if (G.gold < v.seed) { toast('금화가 모자란다'); return; }
    gold(-v.seed); f.seeds[vid] = (f.seeds[vid] || 0) + 1; toast(v.n + ' 씨앗을 샀다');
    V41.renderers.farmer('씨앗');
  };
  ACT.v41SowPick = function (vid) {
    var f = S(), v = varOf(vid), idx = -1;
    if (!f.found[vid] || !(f.seeds[vid] > 0)) { toast('그 씨앗이 없다'); return; }
    for (var i = 0; i < f.plots.length; i++) if (!f.plots[i].v) { idx = i; break; }
    if (idx < 0) { toast('빈 밭이 없다'); return; }
    if (!V41.hand(1)) return;
    f.seeds[vid]--; var p = f.plots[idx];
    p.v = vid; p.growth = 0; p.out = 0; p.planted = G.day; p.weed = Math.min(30, p.weed);
    if (v.season.indexOf(G.season) < 0) toast(v.n + '은(는) ' + G.season + '에 맞지 않는 품종이다 · 이틀 뒤 시든다');
    else toast('밭 ' + (idx + 1) + '에 ' + v.n + '을(를) 심었다');
    V41.renderers.farmer('밭');
  };
  ACT.v41Harvest = function (i) {
    var f = S(), p = f.plots[i]; if (!p || !p.v) return;
    var v = varOf(p.v);
    if (p.growth < v.days) { toast('아직 여물지 않았다 · ' + Math.round(p.growth) + '/' + v.days + '일'); return; }
    if (!V41.hand(1)) return;
    var r = V41.rankOf('farmer');
    var season = v.season.indexOf(G.season) >= 0 ? 1 : .8;
    var qty = Math.round(v.yield * (0.55 + p.soil / 160) * (p.water >= 25 ? 1.15 : .8) * season) + (v.tier || 0);
    var score = p.soil * .42 + Math.min(100, p.water) * .24 + (100 - p.weed) * .13 + (100 - p.pest) * .13 + r.i * 5;
    var grade = score >= 86 ? '최상' : score >= 66 ? '좋음' : '보통';
    var bonus = grade === '최상' ? 2 : grade === '좋음' ? 1 : 0;
    addItem(v.item, qty + bonus);
    f.harvests++;
    if (score > f.best) f.best = Math.round(score);
    /* 씨앗을 남긴다 */
    if (Math.random() < (v.tier ? .55 : .8)) f.seeds[v.id] = (f.seeds[v.id] || 0) + 1;
    V41.addXp('farmer', 4 + Math.round(qty / 2) + (grade === '최상' ? 4 : 0));
    V41.log('밭 ' + (i + 1) + '에서 ' + v.n + ' ' + (qty + bonus) + '을(를) 거뒀다 · ' + grade);
    /* 교배 힌트가 조금씩 열린다 */
    f.tierHint = f.tierHint || {};
    V41D.VARS.forEach(function (x) {
      if (x.tier && !f.found[x.id] && !f.tierHint[x.id] && Math.random() < .18) f.tierHint[x.id] = 1;
    });
    p.v = ''; p.growth = 0; p.water = Math.max(0, p.water - 20); p.soil = Math.max(20, p.soil - 8);
    modal('<h3>' + es(v.n) + '을(를) 거뒀다</h3>' +
      '<p class="lead">' + es(G.season) + '의 밭에서 ' + esc2(grade) + ' 것이 나왔다.</p>' +
      '<div class="v41rrow"><span>거둔 것</span><b>' + es(v.n) + ' ' + (qty + bonus) + '</b></div>' +
      '<div class="v41rrow"><span>등급</span><b>' + grade + '</b></div>' +
      '<div class="v41rrow"><span>흙 · 물 · 잡초 · 병해</span><b>' + Math.round(p.soil) + ' · ' + Math.round(p.water) + ' · ' + Math.round(p.weed) + ' · ' + Math.round(p.pest) + '</b></div>' +
      (f.tierHint && Object.keys(f.tierHint).length ? '<div class="small mt6">품종의 기미가 하나 보인다 · 교배 쪽에 적어 두었다</div>' : '') +
      '<button class="btn gold wide mt10" onclick="A(\'v41Tab\',\'farmer\',\'밭\')">밭으로</button>');
  };
  function esc2(s) { return es(s); }

  /* ── 교배 ─────────────────────────────────────────────── */
  V41._breed = null;
  ACT.v41Breed = function (a, b) { return V41.breed(a, b); };
  ACT.v41BreedPick = function (vid) {
    var f = S();
    if ((G.bag[varOf(vid).item] || 0) < 2) { toast('그 품종을 둘 이상 거둬야 한다'); return; }
    if (!V41._breed) { V41._breed = vid; }
    else if (V41._breed === vid) { V41._breed = null; }
    else { V41.breed(V41._breed, vid); V41._breed = null; return; }
    V41.renderers.farmer('교배');
  };
  V41.breed = function (a, b) {
    var f = S(), va = varOf(a), vb = varOf(b);
    if (!va || !vb) return false;
    if ((G.bag[va.item] || 0) < 2 || (G.bag[vb.item] || 0) < 2) { toast('재료가 모자란다 · 각 둘씩 필요하다'); return false; }
    if (!V41.hand(1)) return false;
    takeItem(va.item, 2); takeItem(vb.item, 2);
    f.breeds++;
    var key = [a, b].sort().join('+');
    var found = null;
    V41D.VARS.forEach(function (v) {
      if (!v.from) return;
      if (v.from.slice().sort().join('+') === key) found = v;
    });
    var r = V41.rankOf('farmer');
    var p = 0.62 + r.i * 0.08 + (va.season.join() === vb.season.join() ? .1 : 0);
    if (found && f.found[found.id]) {
      /* 이미 아는 품종: 씨앗만 다시 얻는다 */
      if (Math.random() < .5) f.seeds[found.id] = (f.seeds[found.id] || 0) + 1;
      V41.addXp('farmer', 2);
      modal('<h3>' + es(found.n) + '의 씨앗</h3><p class="lead">아는 품종이 다시 나왔다. 씨앗을 골라 두었다.</p>' +
        '<button class="btn gold wide mt10" onclick="A(\'v41Tab\',\'farmer\',\'교배\')">교배로</button>');
      return true;
    }
    if (found && Math.random() < p) {
      f.found[found.id] = 1;
      f.seeds[found.id] = (f.seeds[found.id] || 0) + 2;
      V41.addXp('farmer', 12); V41.rep(3, '새 품종 ' + found.n + '을(를) 빚었다');
      modal('<h3>새 품종 · ' + es(found.n) + '</h3>' +
        '<p class="lead">' + es(va.n) + '과(와) ' + es(vb.n) + '이(가) 만나 ' + es(found.n) + '이(가) 되었다.</p>' +
        '<div class="v41rrow"><span>계절</span><b>' + es(found.season.join('·')) + '</b></div>' +
        '<div class="v41rrow"><span>여무는 날</span><b>' + found.days + '일</b></div>' +
        '<div class="v41rrow"><span>값</span><b>' + found.price + '금</b></div>' +
        '<div class="small mt6">' + es(found.desc) + '</div>' +
        '<div class="small mt6">씨앗 둘과 기미가 열렸다.</div>' +
        '<button class="btn gold wide mt10" onclick="A(\'v41Tab\',\'farmer\',\'교배\')">교배로</button>');
      return true;
    }
    V41.addXp('farmer', 3);
    V41.log(va.n + '과 ' + vb.n + '을(를) 맞대었지만 아무것도 나오지 않았다');
    if (!found) f.tierHint = f.tierHint || {};
    modal('<h3>아무것도 나오지 않았다</h3>' +
      '<p class="lead">' + es(va.n) + '과(와) ' + es(vb.n) + '을(를) 맞대었지만 흙으로 돌아갔다.</p>' +
      '<div class="small">' + (found ? '기미는 잡았다. 한 번 더 밀어 보면 될 것 같다. (성공 ' + Math.round(p * 100) + '%)' : '두 품종의 성질이 맞지 않았다. 다른 성질끼리 맞대 보자.') + '</div>' +
      '<button class="btn gold wide mt10" onclick="A(\'v41Tab\',\'farmer\',\'교배\')">교배로</button>');
    return false;
  };

  /* ── 수비 ─────────────────────────────────────────────── */
  V41.startRaid = function (kind) {
    var f = S(), k = V41D.RAIDS.filter(function (r) { return r.id === kind; })[0];
    if (!k) return;
    f.raid = {
      kind: kind, wave: 0, dist: 3, dmg: 0,
      uses: { scarecrow: f.defense.scarecrow || 0, net: f.defense.net || 0, trap: f.defense.trap || 0, dog: f.defense.dog || 0, fork: 9, fire: f.defense.fire || 0 },
      log: []
    };
    if (!f.raid.uses.scarecrow && !f.raid.uses.net && !f.raid.uses.trap && !f.raid.uses.dog) f.raid.uses.fork = 9;
    V41.log('밭에 ' + k.n + '이(가) 들었다');
    return f.raid;
  };
  ACT.v41Raid = function (kind) {
    if (!V41.hand(1)) return;
    V41.startRaid(kind);
    V41.renderers.farmer('수비');
  };
  ACT.v41BuyTool = function (k) {
    var f = S(), cost = { trap: 12, net: 10, fire: 6, dog: 40 }[k];
    if (!cost) return;
    if (G.gold < cost) { toast('금화가 모자란다'); return; }
    gold(-cost); f.defense[k] = (f.defense[k] || 0) + 1;
    toast(V41D.TOOLS[k].n + '을(를) 갖췄다'); V41.renderers.farmer('수비');
  };
  ACT.v41Defend = function (tool) {
    var f = S(), rd = f.raid; if (!rd) return;
    var k = V41D.RAIDS.filter(function (r) { return r.id === rd.kind; })[0];
    if (!rd.uses[tool] || rd.uses[tool] <= 0) { toast('그 도구는 다 썼다'); return; }
    rd.uses[tool]--;
    var good = k.good.indexOf(tool) >= 0, bad = k.bad.indexOf(tool) >= 0;
    if (good) {
      rd.dist -= 2; rd.log.push(V41D.TOOLS[tool].n + '이(가) 제 몫을 했다 · 한 걸음 물러난다');
    } else if (bad) {
      rd.dist += 1; rd.dmg += 10; rd.log.push(V41D.TOOLS[tool].n + '은(는) 오히려 놈을 부추겼다 · 밭이 상한다');
    } else {
      rd.dist -= 1; rd.log.push(V41D.TOOLS[tool].n + '으로 밀어냈다 · 조금 물러난다');
    }
    if (rd.dist <= 0) {
      rd.wave++;
      if (rd.wave >= k.waves) { winRaid(f, rd, k); return; }
      rd.dist = 3; rd.log.push('한 물결을 막았다 · 다음 물결이 온다');
    } else if (rd.dist >= 6) { loseRaid(f, rd, k); return; }
    V41.renderers.farmer('수비');
  };
  function winRaid(f, rd, k) {
    var r = V41.rankOf('farmer');
    var grain = 6 + r.i * 2 - Math.round(rd.dmg / 20);
    grain = Math.max(2, grain);
    addItem('grain', grain);
    V41.addXp('farmer', 10); V41.rep(5, k.n + '을(를) 밭에서 몰아냈다');
    f.raidsWon++;
    f.raid = null;
    modal('<h3>밭을 지켰다</h3>' +
      '<p class="lead">' + es(k.n) + '이(가) 물러났다. 이삭이 그대로 남았다.</p>' +
      '<div class="v41rrow"><span>지킨 곡식</span><b>' + grain + '</b></div>' +
      '<div class="v41rrow"><span>밭이 상한 정도</span><b>' + rd.dmg + '</b></div>' +
      '<div class="v41rrow"><span>막아 낸 습격</span><b>' + f.raidsWon + '번</b></div>' +
      '<div class="small mt6">도구의 궁합을 읽는 것이 수비의 전부다. 맞는 도구는 둘씩, 아닌 도구는 하나씩 밀어낸다.</div>' +
      '<button class="btn gold wide mt10" onclick="A(\'v41Tab\',\'farmer\',\'밭\')">밭으로</button>');
  }
  function loseRaid(f, rd, k) {
    var lost = 0;
    f.plots.forEach(function (p, i) {
      if (!p.v || p.growth < 4) return;
      lost += Math.round(p.growth);
      p.growth = Math.max(0, p.growth * 0.4); p.pest = Math.min(100, p.pest + 20);
    });
    f.raid = null;
    V41.addXp('farmer', 2);
    V41.log(k.n + '에게 밭을 내줬다 · 곡식이 상했다');
    modal('<h3>밭을 내줬다</h3>' +
      '<p class="lead">' + es(k.n) + '이(가) 밭을 휩쓸고 갔다. 익은 것이 상했다.</p>' +
      '<div class="v41rrow"><span>상한 밭</span><b>' + f.plots.filter(function (p) { return p.v; }).length + '곳</b></div>' +
      '<div class="small mt6">다음에는 그놈이 무서워하는 도구를 먼저 세워 두자.</div>' +
      '<button class="btn gold wide mt10" onclick="A(\'v41Tab\',\'farmer\',\'수비\')">수비로</button>');
  }

  /* ── 시장·군량 ────────────────────────────────────────── */
  ACT.v41Sell = function (n) {
    var f = S();
    var have = G.bag.grain || 0;
    if (!have) { toast('팔 곡식이 없다'); return; }
    n = (n < 0) ? have : Math.min(n, have);
    if (n <= 0) return;
    var p = priceOf(f);
    var total = Math.round(n * p);
    /* 한 번에 많이 풀면 값이 내려간다 */
    var drop = n > 60 ? .55 : n > 25 ? .8 : 1;
    gold(total);
    takeItem('grain', n);
    f.market.stock = Math.round(f.market.stock + n * drop);
    f.market.price = priceOf(f);
    V41.addXp('farmer', Math.max(1, Math.round(n / 8)));
    V41.log('곡식 ' + n + '을(를) ' + total + '금에 팔았다');
    if (n > 60) toast('한 번에 너무 많이 풀었다 · 값이 내려앉았다');
    V41.renderers.farmer('군량');
  };
  ACT.v41BuyGrain = function (n) {
    var f = S();
    var p = priceOf(f);
    var total = Math.round(n * p);
    var have = f.market.stock;
    if (have < n) { toast('저잣거리에 그만큼 없다'); return; }
    if (G.gold < total) { toast('금화가 모자란다 · ' + num(total) + '금 필요'); return; }
    gold(-total); addItem('grain', n);
    f.market.stock = Math.max(40, f.market.stock - n);
    f.market.price = priceOf(f);
    V41.log('곡식 ' + n + '을(를) 사들였다 · 시세가 올랐다');
    V41.renderers.farmer('군량');
  };
  ACT.v41Deliver = function (id) {
    var f = S(), c = null;
    V41D.CONTRACTS.forEach(function (x) { if (x.id === id) c = x; });
    if (!c) return;
    var r = V41.rankOf('farmer');
    if (r.i < c.rank) { toast('아직 그 자리에 닿지 못했다'); return; }
    if ((G.bag.grain || 0) < c.need) { toast('곡식이 모자란다 · ' + c.need + ' 필요'); return; }
    takeItem('grain', c.need);
    var g = c.need * c.gold;
    gold(g);
    f.delivered += c.need;
    V41.addXp('farmer', c.xp); V41.rep(c.rep, c.n + '에 군량을 댔다');
    f.contracts[id] = (f.contracts[id] || 0) + 1;
    V41.titles();
    modal('<h3>' + es(c.n) + '에 담았다</h3>' +
      '<p class="lead">' + es(c.who) + '이(가) 곡식 섬을 세며 고개를 숙였다.<br>“' + es(c.line) + '”</p>' +
      '<div class="v41rrow"><span>담은 곡식</span><b>' + c.need + '섬</b></div>' +
      '<div class="v41rrow"><span>보수</span><b>' + num(g) + '금</b></div>' +
      '<div class="v41rrow"><span>명성</span><b>+' + c.rep + '</b></div>' +
      '<div class="v41rrow"><span>여태 담은 군량</span><b>' + num(f.delivered) + '섬</b></div>' +
      '<div class="small mt6">' + (f.delivered >= 250 ? '대륙의 곡창이라 불린다. 이제 값이 아니라 이름이 곡식을 부른다.' : '담을수록 곡식이 전장의 판도를 바꾼다.') + '</div>' +
      '<button class="btn gold wide mt10" onclick="A(\'v41Tab\',\'farmer\',\'군량\')">군량으로</button>');
  };

  V41.farmFacts = function () {
    var f = S(); if (!f) return {};
    return {
      plots: f.plots.length,
      planted: f.plots.filter(function (p) { return !!p.v; }).length,
      seeds: f.seeds, found: Object.keys(f.found).length,
      raid: f.raid ? { kind: f.raid.kind, dist: f.raid.dist, wave: f.raid.wave } : null,
      price: priceOf(f), stock: f.market.stock, delivered: f.delivered,
      raidsWon: f.raidsWon, breeds: f.breeds, harvests: f.harvests, best: f.best
    };
  };
})();
