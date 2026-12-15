/* ── v41 · 어부: 물때·미끼 · 줄다리기 손맛 · 전설의 대어 · 인양 ──
   물때와 때, 날씨, 미끼가 어종을 가른다. 물고기가 걸리면 장력과
   기력, 줄의 길이를 저울질하는 줄다리기가 열린다. 당기면 기력이
   줄지만 장력이 오르고, 늦추면 장력이 내려가지만 줄이 풀린다.
   장력 100이면 줄이 끊기고, 줄 100이면 달아난다. */
(function () {
  'use strict';
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }
  var V41 = window.V41;
  function S() { return window.G && G.v41 && G.v41.fish; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  V41.fishInit = function () {
    return {
      tide: 0, bait: { worm: 6, dough: 3, glow: 1, cut: 1 },
      codex: {}, rec: {}, caught: 0, big: 0, legends: 0, wrecks: 0, best: 0,
      fight: null, dive: null, auction: null, monster: null, unlocks: {}
    };
  };
  V41.phase = function () {
    var h = (window.G && G.hour) || 8;
    if (h >= 5 && h <= 7) return '새벽';
    if (h >= 8 && h <= 17) return '낮';
    return '밤';
  };
  function tideN() { var f = S(); return V41D.TIDES[f.tide % 4]; }
  function spotOf(id) { var l = V41D.SPOTS; for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function baitOf(id) { var l = V41D.BAITS; for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function matches(fs, tide, phase, spot, strict) {
    if (fs.spot !== spot) return false;
    if (fs.time.indexOf(phase) < 0) return false;
    if (fs.season.indexOf('언제나') < 0 && fs.season.indexOf(G.season) < 0) return false;
    if (strict === 0) return true;
    if (fs.tide.indexOf(tide) < 0) return false;
    return true;
  }
  V41.fishPool = function (spotId, baitId) {
    var tide = tideN(), phase = V41.phase(), out = [];
    var rank = V41.rankOf('fisher').i;
    V41D.FISH.forEach(function (fs) {
      if (fs.legend && rank < 2) return;
      var tideFit = fs.tide.indexOf(tide) >= 0;
      if (!matches(fs, tide, phase, spotId, fs.legend ? 1 : 0)) return;
      if (fs.legend && !tideFit) return;
      var b = baitOf(baitId) || {};
      var fit = (b.for || []).indexOf(fs.kind) >= 0;
      if (fs.kind === '전설' && !fit) return;
      var w = 10 / (Math.pow(fs.value, 0.42) + 2);
      if (fit) w *= 3.2;
      if (tideFit) w *= 2.2; else w *= 0.75;
      out.push({ f: fs, w: w, fit: fit });
    });
    return out;
  };

  /* ── 하루: 물때가 바뀐다 ──────────────────────────────── */
  V41.fishDay = function () {
    var f = S(); if (!f) return;
    f.tide = (f.tide + 1) % 4;
    if (f.auction) { f.auction.fresh = Math.max(0, (f.auction.fresh || 0) - 25); if (f.auction.fresh <= 0) f.auction = null; }
  };

  /* ── 화면 ─────────────────────────────────────────────── */
  V41.renderers.fisher = function (tab) {
    var f = S();
    var tabs = ['낚시', '미끼', '도감', '인양', '경매'];
    if (tabs.indexOf(tab) < 0) tab = '낚시';
    if (f.fight) { V41.fightView(); return; }
    if (f.dive) { V41.diveView(); return; }
    if (f.monster) { V41.monsterView(); return; }
    var body = '';
    if (tab === '낚시') body = tabCast(f);
    else if (tab === '미끼') body = tabBait(f);
    else if (tab === '도감') body = tabCodex(f);
    else if (tab === '인양') body = tabDive(f);
    else body = tabAuction(f);
    V41.shell('fisher', tab, body, tabs);
  };
  function tabCast(f) {
    var tide = tideN(), ph = V41.phase();
    var h = '<div class="v41sea"><span>물때 <b>' + tide + '</b></span><span>때 <b>' + ph + '</b></span>' +
      '<span>날씨 <b>' + es(G.weather) + '</b></span><span>계절 <b>' + es(G.season) + '</b></span></div>' +
      '<div class="small">물때와 때, 날씨, 미끼가 어종을 가른다. 지금 고른 미끼 · <b>' + es(baitOf(V41._bait || 'worm').n) + '</b> (가진 것 ' + (f.bait[V41._bait || 'worm'] || 0) + ')</div>' +
      '<button class="btn sm ghost wide mt4" onclick="A(\'v41WaitTide\')">물때를 기다린다 (네 시간)</button>';
    h += '<div class="v41spots">' + V41D.SPOTS.map(function (s) {
      var r = V41.rankOf('fisher');
      var open = r.i >= s.rank;
      var pool = open ? V41.fishPool(s.id, V41._bait || 'worm') : [];
      var names = pool.slice(0, 5).map(function (p) { return p.f.n; }).join(' · ');
      return '<div class="v41spot' + (open ? '' : ' off') + '"><div class="row between"><b>' + es(s.n) + '</b><span class="pill">' + (open ? pool.length + '종' : '어부 ' + V41D.RANKS[s.rank].n) + '</span></div>' +
        '<div class="small">' + es(s.line) + '</div>' +
        '<div class="small">' + (open ? (pool.length ? es(names) : '지금은 입질이 없다 · 물때와 때를 바꿔 보자') : '더 나아가면 열린다') + '</div>' +
        (open && pool.length ? '<button class="btn sm gold wide mt4" onclick="A(\'v41Cast\',\'' + s.id + '\',\'' + (V41._bait || 'worm') + '\')">던진다 (일손 1)</button>' : '') + '</div>';
    }).join('') + '</div>';
    var r = V41.rankOf('fisher');
    h += '<div class="sechead"><span>전설의 대어</span></div>';
    if (r.i < 2) h += '<div class="small">어부 ' + V41D.RANKS[2].n + '이 되면 전설의 대어가 미끼를 문다.</div>';
    else {
      h += '<div class="small">낚아 올린 전설 ' + f.legends + '마리. 조건이 맞는 곳에서만 문다.</div><div class="v41legends">' +
        V41D.FISH.filter(function (x) { return x.legend; }).map(function (x) {
          var got = f.codex[x.id];
          var ok = matches(x, tide, ph, x.spot) && (f.bait.glow || 0) > 0;
          return '<div class="v41legend' + (got ? ' done' : '') + '"><b>' + es(x.n) + '</b><div class="small">' + es(spotOf(x.spot).n) + ' · ' + x.tide.join('·') + ' · ' + x.time.join('·') + ' · ' + x.season.join('·') + '</div>' +
            (got ? '<div class="small">낚았다 · 최대 ' + f.rec[x.id] + '치</div>' :
              (ok ? '<button class="btn sm gold wide mt4" onclick="A(\'v41Cast\',\'' + x.spot + '\',\'glow\')">발광 미끼를 던진다</button>' : '<div class="small">조건이 맞지 않는다</div>')) + '</div>';
        }).join('') + '</div>';
    }
    h += '<div class="sechead"><span>바다 괴수</span></div><div class="small">깊은 곳에서 괴수가 배를 두드리면 작살로 맞선다. 약점이 한 수마다 바뀐다.</div>' +
      (r.i >= 2 ? '<button class="btn sm wide mt4" onclick="A(\'v41Monster\')">작살을 든다 (일손 1)</button>' : '<div class="small">어부 명인부터 겨룰 수 있다</div>');
    return h;
  }
  function tabBait(f) {
    return '<div class="small">미끼마다 부르는 물고기가 다르다. 물때와 때에 맞는 미끼를 골라야 헛손질이 없다.</div><div class="v41baits">' +
      V41D.BAITS.map(function (b) {
        return '<div class="v41bait' + ((f.bait[b.id] || 0) ? '' : ' off') + '"><div class="row between"><b>' + es(b.n) + '</b><span class="pill' + ((f.bait[b.id] || 0) ? ' gold' : '') + '">' + (f.bait[b.id] || 0) + '개</span></div>' +
          '<div class="small">' + es(b.desc) + '</div>' +
          '<div class="grid2 mt4"><button class="btn sm" onclick="A(\'v41BaitBuy\',\'' + b.id + '\')">' + b.cost + '금에 산다</button>' +
          '<button class="btn sm' + ((V41._bait || 'worm') === b.id ? ' gold' : '') + '" onclick="A(\'v41BaitPick\',\'' + b.id + '\')">' + ((V41._bait || 'worm') === b.id ? '고른 미끼' : '고른다') + '</button></div></div>';
      }).join('') + '</div>';
  }
  function tabCodex(f) {
    var known = Object.keys(f.codex).length;
    var h = '<div class="small">물고기 도감 ' + known + ' / ' + V41D.FISH.length + '종 · 낚아 올린 것 ' + f.caught + '마리</div>';
    h += V41D.SPOTS.map(function (s) {
      var list = V41D.FISH.filter(function (x) { return x.spot === s.id; });
      return '<div class="sechead"><span>' + es(s.n) + '</span></div><div class="v41codex">' + list.map(function (x) {
        var c = f.codex[x.id];
        return '<div class="v41cx' + (c ? '' : ' off') + '"><b>' + (c ? es(x.n) : '? ? ?') + '</b>' +
          '<s>' + x.tide[0] + ' · ' + x.time[0] + ' · ' + es(x.season.join('·')) + '</s>' +
          (c ? '<u>' + (f.rec[x.id] || 0) + '치 · ' + c.n + '마리</u>' : '<u>모른다</u>') + '</div>';
      }).join('') + '</div>';
    }).join('');
    return h;
  }
  function tabDive(f) {
    var r = V41.rankOf('fisher');
    var h = '<div class="small">가라앉은 배에 내려가 숨을 아끼며 상자를 찾는다. 숨이 다하면 물건을 절반 잃고 떠오른다.</div>';
    h += V41D.WRECKS.map(function (w) {
      var open = r.i >= w.rank;
      return '<div class="v41wreck' + (open ? '' : ' off') + '"><div class="row between"><b>' + es(w.n) + '</b><span class="pill">깊이 ' + w.depth + '</span></div>' +
        '<div class="small">' + es(w.line) + ' · 숨 ' + w.air + '</div>' +
        (open ? '<button class="btn sm gold wide mt4" onclick="A(\'v41DiveStart\',\'' + w.id + '\')">내려간다 (일손 1)</button>' : '<div class="small">어부 ' + V41D.RANKS[w.rank].n + '부터</div>') + '</div>';
    }).join('');
    h += '<div class="small mt6">인양한 배 ' + f.wrecks + '척</div>';
    return h;
  }
  function tabAuction(f) {
    if (f.auction) return auctionView(f);
    var have = G.bag.fish || 0;
    return '<div class="small">새벽 어시장에서는 값이 오르내린다. 신선할 때 팔면 값을 받고, 기다리면 더 받을 수 있지만 상한다.</div>' +
      '<div class="card"><div class="row between"><b>가진 생선</b><span class="pill gold">' + have + '</span></div>' +
      '<div class="small">생선은 낚시로 얻는다. 한 번에 다 내놓으면 값이 눌린다.</div>' +
      (have ? '<button class="btn gold wide mt6" onclick="A(\'v41AuctionStart\')">경매에 낸다</button>' : '<div class="small mt6">낼 생선이 없다</div>') + '</div>' +
      '<div class="small">지금까지 가장 비싸게 판 것 ' + num(f.best) + '금</div>';
  }

  /* ── 물때를 기다린다 ──────────────────────────────────── */
  ACT.v41WaitTide = function () {
    var f = S();
    f.tide = (f.tide + 1) % 4;
    try { if (window.advance) advance(4); } catch (e) { }
    toast('물때가 바뀌었다 · ' + tideN());
    V41.renderers.fisher('낚시');
  };

  /* ── 미끼 ─────────────────────────────────────────────── */
  ACT.v41BaitPick = function (id) { V41._bait = id; V41.renderers.fisher('낚시'); };
  ACT.v41BaitBuy = function (id) {
    var f = S(), b = baitOf(id); if (!b) return;
    if (G.gold < b.cost) { toast('금화가 모자란다'); return; }
    gold(-b.cost); f.bait[id] = (f.bait[id] || 0) + 1;
    V41.renderers.fisher('미끼');
  };

  /* ── 던지기 ───────────────────────────────────────────── */
  ACT.v41Cast = function (spotId, baitId) {
    var f = S(), s = spotOf(spotId); if (!s) return;
    if (V41.rankOf('fisher').i < s.rank) { toast('아직 그 물에 나가지 못한다'); return; }
    if (!(f.bait[baitId] > 0)) { toast('그 미끼가 없다'); return; }
    if (!V41.hand(1)) return;
    f.bait[baitId]--;
    var pool = V41.fishPool(spotId, baitId);
    if (!pool.length) { V41.addXp('fisher', 1); toast('입질이 없다 · 물때와 때를 보자'); V41.renderers.fisher('낚시'); return; }
    var tot = 0; pool.forEach(function (p) { tot += p.w; });
    var x = Math.random() * tot, chosen = pool[0];
    for (var i = 0; i < pool.length; i++) { x -= pool[i].w; if (x <= 0) { chosen = pool[i]; break; } }
    var fs = chosen.f;
    var hook = 0.9 - (chosen.fit ? 0 : 0.34);
    if (Math.random() > hook) {
      V41.addXp('fisher', 1);
      V41.log('미끼만 사라졌다 · ' + s.n);
      toast('미끼만 사라졌다 · 궁합이 맞지 않았다');
      V41.renderers.fisher('낚시');
      return;
    }
    var r = V41.rankOf('fisher');
    f.fight = {
      id: fs.id, spot: spotId, tension: 16, sta: Math.round(fs.sta * (0.9 + r.i * 0.04)), staMax: Math.round(fs.sta * (0.9 + r.i * 0.04)), dist: 26,
      round: 0, log: [es(fs.n) + '이(가) 미끼를 물었다 · 줄을 팽팽하게 당긴다'], hint: '', size: fs.size
    };
    V41.fightView();
  };

  /* ── 줄다리기 ─────────────────────────────────────────── */
  function fishNow(f) { return V41D.fishById(f.fight.id); }
  V41.fightView = function () {
    var f = S(), ft = f.fight, fs = fishNow(f);
    var tension = ft.tension, sta = ft.sta, dist = ft.dist;
    var hint = tension >= 72 ? '줄이 팽팽하다 · 지금은 늦춰야 한다' :
      (dist >= 62 ? '줄이 풀렸다 · 당겨야 한다' : sta <= (ft.staMax || 60) * .3 ? '물고기가 지쳐 있다 · 당길 때' : '아직 여유가 있다 · 버티며 보자');
    if (sta <= 28) hint = '물고기가 지쳐 있다 · 당길 때';
    var html = '<h3>' + es((window.josa ? josa(fs.n, '와') : fs.n + '과(와)') ) + ' 줄다리기</h3>' +
      '<p class="lead">' + (fs.legend ? '전설의 대어다. 줄이 아닌 팔이 먼저 지친다.' : '물속에서 무겁게 버틴다.') + '</p>' +
      '<div class="v41gline"><span class="small">장력</span>' + V41.bar(tension, tension > 70 ? 'danger' : '') + '</div>' +
      '<div class="v41gline"><span class="small">물고기 기력</span>' + V41.bar(sta, 'blue') + '</div>' +
      '<div class="v41gline"><span class="small">풀린 줄</span>' + V41.bar(dist, 'dim') + '</div>' +
      '<div class="v41hint">' + es(hint) + '</div>' +
      '<div class="grid3 mt6"><button class="btn" onclick="A(\'v41Pull\')">당긴다</button>' +
      '<button class="btn" onclick="A(\'v41Give\')">늦춘다</button>' +
      '<button class="btn ghost" onclick="A(\'v41Hold\')">버틴다</button></div>' +
      '<div class="small mt6">당기면 기력이 줄고 장력이 오른다 · 늦추면 장력이 내려가고 줄이 풀린다 · 버티면 조금씩 아낀다</div>' +
      '<div class="v41smallog">' + (ft.log || []).slice(-4).map(function (x) { return '<div>' + es(x) + '</div>'; }).join('') + '</div>';
    modal(html);
  };
  function afterMove(f, ft, fs, line) {
    ft.round++;
    ft.log.push(line);
    if (ft.tension >= 100) { failCatch(f, fs, '줄이 끊겼다'); return; }
    if (ft.dist >= 100) { failCatch(f, fs, '줄이 다 풀려 달아났다'); return; }
    if (ft.sta <= 0) { landCatch(f, fs); return; }
    /* 물고기의 한 수 */
    var str = fs.str;
    if (ft.tension < 55) {
      ft.tension += 11 + str * 0.2; ft.dist += 3;
      ft.log.push('물고기가 돌진한다 · 줄이 감긴다');
    } else {
      ft.sta += 4; ft.log.push('물고기가 잠수한다 · 힘을 아낀다');
    }
    ft.tension = clamp(ft.tension, 0, 120); ft.dist = clamp(ft.dist, 0, 120);
    if (ft.log.length > 30) ft.log.shift();
    V41.fightView();
  }
  ACT.v41Pull = function () {
    var f = S(), ft = f.fight; if (!ft) return;
    var fs = fishNow(f), r = V41.rankOf('fisher');
    var power = 12 + r.i * 3;
    ft.sta -= power; ft.tension += 7 + fs.str * 0.25; ft.dist -= 8;
    ft.sta = clamp(ft.sta, 0, 999); ft.tension = clamp(ft.tension, 0, 120); ft.dist = clamp(ft.dist, 0, 120);
    afterMove(f, ft, fs, '줄을 당겼다 · 기력이 줄고 장력이 오른다');
  };
  ACT.v41Give = function () {
    var f = S(), ft = f.fight; if (!ft) return;
    var fs = fishNow(f);
    ft.tension -= 22; ft.sta += 3; ft.dist += 8;
    ft.tension = clamp(ft.tension, 0, 120); ft.dist = clamp(ft.dist, 0, 120);
    afterMove(f, ft, fs, '줄을 늦췄다 · 장력이 내려간다');
  };
  ACT.v41Hold = function () {
    var f = S(), ft = f.fight; if (!ft) return;
    var fs = fishNow(f);
    ft.tension -= 8; ft.sta -= 4; ft.dist += 2;
    ft.tension = clamp(ft.tension, 0, 120); ft.dist = clamp(ft.dist, 0, 120);
    afterMove(f, ft, fs, '버텼다 · 조금씩 아낀다');
  };
  function landCatch(f, fs) {
    var r = V41.rankOf('fisher');
    var size = Math.round(fs.size[0] + (fs.size[1] - fs.size[0]) * (0.3 + Math.random() * 0.7));
    var big = size >= (fs.size[1] * 0.78);
    var item = fs.legend ? 'v41legendscale' : big ? 'v41bigfish' : 'fish';
    addItem(item, 1);
    if (!fs.legend && !big && Math.random() < .3) addItem('fish', 1);
    f.caught++;
    if (big) f.big++;
    f.codex[fs.id] = { n: (f.codex[fs.id] ? f.codex[fs.id].n + 1 : 1) };
    f.rec[fs.id] = Math.max(f.rec[fs.id] || 0, size);
    if (fs.legend) { f.legends++; V41.rep(25, '전설의 대어 ' + fs.n + '을(를) 낚았다'); }
    var xp = Math.round(fs.value / 6) + (big ? 6 : 3) + (fs.legend ? 30 : 0);
    V41.addXp('fisher', xp);
    V41.log(fs.n + ' ' + size + '치를 낚았다');
    f.fight = null;
    V41.titles();
    modal('<h3>' + es(fs.n) + '을(를) 낚았다</h3>' +
      '<p class="lead">' + size + '치 · ' + (fs.legend ? '전설의 대어다. 손이 떨린다.' : big ? '사람 키만 한 큰 것이다.' : '줄다리기 끝에 올라왔다.') + '</p>' +
      '<div class="v41rrow"><span>크기</span><b>' + size + '치</b></div>' +
      '<div class="v41rrow"><span>도감</span><b>' + Object.keys(f.codex).length + ' / ' + V41D.FISH.length + '종</b></div>' +
      '<div class="v41rrow"><span>얻은 것</span><b>' + es(window.ITEMS[item] ? ITEMS[item].name : '생선') + '</b></div>' +
      (fs.legend ? '<div class="small mt6">전설의 비늘은 요리와 제작의 바탕이 된다.</div>' : '') +
      '<button class="btn gold wide mt10" onclick="A(\'v41Tab\',\'fisher\',\'낚시\')">물가로</button>');
  }
  function failCatch(f, fs, why) {
    f.fight = null;
    V41.addXp('fisher', 2);
    V41.log(fs.n + '을(를) 놓쳤다 · ' + why);
    modal('<h3>놓쳤다</h3><p class="lead">' + es(why) + '.</p>' +
      '<div class="small">당길 때와 늦출 때를 가르는 것이 손맛이다. 장력이 70을 넘으면 먼저 늦춰야 한다.</div>' +
      '<button class="btn gold wide mt10" onclick="A(\'v41Tab\',\'fisher\',\'낚시\')">다시 던진다</button>');
  }

  /* ── 인양 ─────────────────────────────────────────────── */
  ACT.v41DiveStart = function (id) {
    var f = S(), w = null;
    V41D.WRECKS.forEach(function (x) { if (x.id === id) w = x; });
    if (!w) return;
    if (V41.rankOf('fisher').i < w.rank) { toast('아직 그 깊이에 못 간다'); return; }
    if (!V41.hand(1)) return;
    f.dive = { id: id, air: w.air, depth: 0, boxDepth: 1 + rnd(w.depth), found: 0, seen: 0, log: ['물로 들어갔다 · 숨 ' + w.air], done: 0 };
    V41.diveView();
  };
  V41.diveView = function () {
    var f = S(), d = f.dive, w = null;
    V41D.WRECKS.forEach(function (x) { if (x.id === d.id) w = x; });
    var html = '<h3>' + es(w.n) + ' 인양</h3>' +
      '<p class="lead">' + es(w.line) + '</p>' +
      '<div class="v41gline"><span class="small">숨</span>' + V41.bar(d.air, d.air < 30 ? 'danger' : 'blue') + '</div>' +
      '<div class="v41gline"><span class="small">깊이</span>' + V41.bar(d.depth * 100 / w.depth, 'dim') + '</div>' +
      '<div class="small">깊이 ' + d.depth + ' · 상자 ' + (d.seen ? '눈에 띈다' : '보이지 않는다') + ' · 건진 것 ' + d.found + '</div>' +
      '<div class="grid2 mt6"><button class="btn" onclick="A(\'v41DiveDown\')">내려간다</button>' +
      '<button class="btn" onclick="A(\'v41DiveLook\')">둘러본다</button>' +
      '<button class="btn' + (d.seen ? ' gold' : ' ghost') + '" onclick="A(\'v41DiveOpen\')">상자를 연다</button>' +
      '<button class="btn ghost" onclick="A(\'v41DiveUp\')">떠오른다</button></div>' +
      '<div class="small mt6">내려가면 숨이 빨리 준다 · 둘러보면 숨을 조금 쓰고 상자를 찾는다 · 상자는 찾은 곳에서만 열린다</div>' +
      '<div class="v41smallog">' + d.log.slice(-5).map(function (x) { return '<div>' + es(x) + '</div>'; }).join('') + '</div>';
    modal(html);
  };
  function diveTick(d) { if (d.air <= 0) { diveFail(d); return true; } return false; }
  ACT.v41DiveDown = function () {
    var f = S(), d = f.dive; if (!d) return;
    var w = null; V41D.WRECKS.forEach(function (x) { if (x.id === d.id) w = x; });
    if (d.depth >= w.depth) { toast('더 내려갈 수 없다'); V41.diveView(); return; }
    d.depth++; d.air -= 17; d.seen = 0;
    d.log.push(d.depth + '까지 내려갔다 · 숨이 준다');
    if (d.depth === d.boxDepth) d.log.push('바닥에 상자가 반쯤 묻혀 있다');
    if (diveTick(d)) return;
    V41.diveView();
  };
  ACT.v41DiveLook = function () {
    var f = S(), d = f.dive; if (!d) return;
    d.air -= 8;
    if (d.depth === d.boxDepth) { d.seen = 1; d.log.push('상자를 찾았다 · 뚜껑이 반쯤 열려 있다'); }
    else d.log.push('물길만 보인다 · 상자는 더 아래에 있다');
    if (diveTick(d)) return;
    V41.diveView();
  };
  ACT.v41DiveOpen = function () {
    var f = S(), d = f.dive; if (!d) return;
    if (!d.seen) { toast('열 상자가 보이지 않는다'); V41.diveView(); return; }
    d.air -= 10; d.found++; d.seen = 0; d.boxDepth = -1;
    var pool = ['v41pearl', 'v41wreckbox', 'v41relic', 'salt', 'crystal'];
    var it = pool[Math.min(pool.length - 1, Math.floor(Math.random() * (2 + V41.rankOf('fisher').i)))];
    addItem(it, 1);
    d.log.push('상자에서 ' + (ITEMS[it] ? ITEMS[it].name : '물건') + '을(를) 건졌다');
    if (diveTick(d)) return;
    V41.diveView();
  };
  ACT.v41DiveUp = function () {
    var f = S(), d = f.dive; if (!d) return;
    diveEnd(d, false);
  };
  function diveFail(d) {
    var f = S();
    var keep = Math.floor(d.found / 2);
    f.wrecks++;
    d.done = 1;
    f.dive = null;
    V41.addXp('fisher', 3);
    V41.log('숨이 다해 떠올랐다 · 건진 것의 절반을 놓쳤다');
    try { G.hp = Math.max(1, G.hp - 12); } catch (e) { }
    modal('<h3>숨이 다했다</h3><p class="lead">물이 무거워졌다. 겨우 떠올랐다.</p>' +
      '<div class="v41rrow"><span>건진 것</span><b>' + keep + ' / ' + d.found + '</b></div>' +
      '<div class="v41rrow"><span>체력</span><b>-12</b></div>' +
      '<div class="small mt6">깊이보다 숨이 먼저다. 둘러보기는 숨을 적게 쓴다.</div>' +
      '<button class="btn gold wide mt10" onclick="A(\'v41Tab\',\'fisher\',\'인양\')">인양으로</button>');
  }
  function diveEnd(d, lost) {
    var f = S();
    f.wrecks++;
    var goldGain = d.found * 40 + d.depth * 10;
    gold(goldGain);
    f.dive = null;
    V41.addXp('fisher', 6 + d.found * 3);
    V41.log('난파선에서 ' + d.found + '을(를) 건졌다');
    modal('<h3>물 밖으로</h3><p class="lead">숨을 몰아쉬었다. 손에 ' + d.found + '이(가) 남았다.</p>' +
      '<div class="v41rrow"><span>건진 것</span><b>' + d.found + '</b></div>' +
      '<div class="v41rrow"><span>값으로 친 몫</span><b>' + num(goldGain) + '금</b></div>' +
      '<div class="v41rrow"><span>인양한 배</span><b>' + f.wrecks + '척</b></div>' +
      '<button class="btn gold wide mt10" onclick="A(\'v41Tab\',\'fisher\',\'인양\')">인양으로</button>');
  }

  /* ── 새벽 경매 ────────────────────────────────────────── */
  ACT.v41AuctionStart = function () {
    var f = S();
    var have = G.bag.fish || 0;
    if (!have) { toast('낼 생선이 없다'); return; }
    if (!V41.hand(1)) return;
    var lot = Math.min(have, 12);
    takeItem('fish', lot);
    f.auction = { lot: lot, fresh: 100, ask: Math.round(lot * 12), round: 0, log: ['경매대에 ' + lot + '을(를) 올렸다'], done: 0 };
    V41.renderers.fisher('경매');
  };
  function auctionView(f) {
    var a = f.auction;
    return '<h3>새벽 어시장</h3><p class="lead">중매인이 손을 든다. 값과 신선도가 이 경매의 전부다.</p>' +
      '<div class="v41rrow"><span>올린 것</span><b>' + a.lot + '</b></div>' +
      '<div class="v41rrow"><span>부른 값</span><b>' + num(a.ask) + '금</b></div>' +
      '<div class="v41rrow"><span>신선도</span><b>' + Math.round(a.fresh) + '</b></div>' +
      '<div class="grid3 mt6"><button class="btn gold" onclick="A(\'v41AucSell\')">판다</button>' +
      '<button class="btn" onclick="A(\'v41AucWait\')">기다린다</button>' +
      '<button class="btn ghost" onclick="A(\'v41AucRaise\')">값을 부른다</button></div>' +
      '<div class="small mt6">기다리면 값이 오르지만 신선도가 떨어진다 · 값을 부르면 크게 오르지만 사람이 떠날 수 있다</div>' +
      '<div class="v41smallog">' + a.log.slice(-4).map(function (x) { return '<div>' + es(x) + '</div>'; }).join('') + '</div>';
  }
  ACT.v41AucWait = function () {
    var f = S(), a = f.auction; if (!a) return;
    a.round++; a.fresh -= 12; a.ask = Math.round(a.ask * 1.18);
    a.log.push('사람들이 값을 더 부른다 · 신선도가 조금 떨어졌다');
    if (a.fresh <= 0) { a.fresh = 0; a.ask = Math.round(a.ask * .3); a.log.push('생선이 상했다 · 값을 칠 수 없다'); }
    modal(auctionView(f));
  };
  ACT.v41AucRaise = function () {
    var f = S(), a = f.auction; if (!a) return;
    a.round++; a.fresh -= 8; a.ask = Math.round(a.ask * 1.35);
    if (Math.random() < .35) { a.log.push('부른 값이 너무 높았다 · 사람들이 등을 돌린다'); a.ask = Math.round(a.ask * .6); }
    else a.log.push('누군가 값을 받아들였다');
    if (a.fresh <= 0) { a.fresh = 0; a.ask = Math.round(a.ask * .3); a.log.push('생선이 상했다'); }
    modal(auctionView(f));
  };
  ACT.v41AucSell = function () {
    var f = S(), a = f.auction; if (!a) return;
    var fresh = Math.max(0, a.fresh) / 100;
    var total = Math.round(a.ask * (0.55 + fresh * 0.45));
    gold(total);
    if (total > f.best) f.best = total;
    V41.addXp('fisher', 4 + Math.round(total / 40));
    V41.log('어시장에서 ' + total + '금을 받았다');
    f.auction = null;
    modal('<h3>값을 받았다</h3><p class="lead">중매인이 금화를 세어 준다.</p>' +
      '<div class="v41rrow"><span>받은 값</span><b>' + num(total) + '금</b></div>' +
      '<div class="v41rrow"><span>신선도</span><b>' + Math.round(a.fresh) + '</b></div>' +
      '<div class="small mt6">' + (a.fresh >= 80 ? '신선할 때 내놓는 것이 값이다.' : '조금 더 일찍 팔았으면 값을 더 받았다.') + '</div>' +
      '<button class="btn gold wide mt10" onclick="A(\'v41Tab\',\'fisher\',\'경매\')">경매로</button>');
  };

  /* ── 바다 괴수 ────────────────────────────────────────── */
  ACT.v41Monster = function () {
    var f = S();
    if (V41.rankOf('fisher').i < 2) { toast('아직 겨룰 수 없다'); return; }
    if (!V41.hand(1)) return;
    f.monster = { hp: 120, weak: rnd(3), round: 0, log: ['물이 갈라지고 괴수가 올라왔다'], aim: -1 };
    V41.monsterView();
  };
  var WEAK = ['지느러미', '눈', '아가미'];
  V41.monsterView = function () {
    var f = S(), m = f.monster;
    var tell = ['오른쪽 지느러미가 물 밖으로 나온다', '눈이 붉게 빛난다', '아가미가 크게 벌어진다'][m.weak];
    modal('<h3>바다 괴수</h3><p class="lead">배가 기운다. 작살을 쥔 손이 젖는다.</p>' +
      '<div class="v41gline"><span class="small">괴수</span>' + V41.bar(m.hp, 'danger') + '</div>' +
      '<div class="v41hint">' + es(tell) + ' · 지금 노릴 곳이 보인다</div>' +
      '<div class="grid3 mt6">' + WEAK.map(function (w, i) {
        return '<button class="btn" onclick="A(\'v41Strike\',' + i + ')">' + w + '을(를) 노린다</button>';
      }).join('') + '</div>' +
      '<div class="small mt6">괴수는 한 수마다 약점을 바꾼다. 빛나는 곳을 노려야 살이 들어간다.</div>' +
      '<div class="v41smallog">' + m.log.slice(-4).map(function (x) { return '<div>' + es(x) + '</div>'; }).join('') + '</div>');
  };
  ACT.v41Strike = function (i) {
    var f = S(), m = f.monster; if (!m) return;
    m.round++;
    if (i === m.weak) {
      m.hp -= 34; m.log.push(WEAK[i] + '에 작살이 박혔다 · 괴수가 물러선다');
    } else {
      m.hp -= 9; m.log.push('작살이 비늘에 튕겼다 · 괴수가 배를 친다');
      try { G.hp = Math.max(1, G.hp - 6); } catch (e) { }
    }
    if (m.hp <= 0) {
      addItem('v41kraken', 1);
      V41.addXp('fisher', 26); V41.rep(20, '바다 괴수를 작살로 몰아냈다');
      f.monster = null;
      modal('<h3>괴수가 가라앉았다</h3><p class="lead">물이 다시 잔잔해졌다. 살점 한 덩이가 배에 남았다.</p>' +
        '<div class="v41rrow"><span>명성</span><b>+20</b></div>' +
        '<button class="btn gold wide mt10" onclick="A(\'v41Tab\',\'fisher\',\'낚시\')">물가로</button>');
      return;
    }
    m.weak = rnd(3);
    V41.monsterView();
  };

  V41.fishFacts = function () {
    var f = S(); if (!f) return {};
    var tide = tideN(), ph = V41.phase();
    return {
      tide: tide, phase: ph, bait: f.bait, codex: Object.keys(f.codex).length,
      caught: f.caught, big: f.big, legends: f.legends, wrecks: f.wrecks,
      fight: f.fight ? { id: f.fight.id, tension: Math.round(f.fight.tension), sta: Math.round(f.fight.sta), dist: Math.round(f.fight.dist) } : null,
      dive: f.dive ? { air: f.dive.air, depth: f.dive.depth, found: f.dive.found } : null,
      auction: f.auction ? { ask: f.auction.ask, fresh: f.auction.fresh } : null,
      monster: f.monster ? { hp: f.monster.hp, weak: f.monster.weak } : null,
      poolRiver: V41.fishPool('river', V41._bait || 'worm').length
    };
  };
})();
