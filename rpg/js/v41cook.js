/* ── v41 · 요리사: 비전 레시피 발견 · 불 조절 · 연회 경연 · 야전 취사 ──
   재료 셋을 맞대면 숨은 비법이 열린다. 같은 재료라도 불을 어떻게
   다스렸는가가 한 그릇의 등급을 가른다. 영주 성의 연회에서는 심사
   넷의 입맛을 읽어 세 접시를 내고, 전장에서는 한 솥으로 사기를 뒤집는다. */
(function () {
  'use strict';
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }
  var V41 = window.V41;
  function S() { return window.G && G.v41 && G.v41.cook; }
  function ingOf(id) { return window.V41D.ingById(id); }
  function recipeOf(id) { return window.V41D.recipeById(id); }
  function tagsOf(need) {
    var out = [];
    need.forEach(function (id) { var g = ingOf(id); if (g) g.tag.forEach(function (t) { if (out.indexOf(t) < 0) out.push(t); }); });
    return out;
  }
  function owned(id) { return (G.bag[id] || 0); }

  V41.cookInit = function () {
    return { found: {}, tries: 0, best: 0, wins: 0, heat: null, banquet: null, field: null, plain: 0, served: 0 };
  };
  V41.cookDay = function () { };

  V41.renderers.cook = function (tab) {
    var f = S();
    var tabs = ['조리', '연구', '연회', '야전'];
    if (tabs.indexOf(tab) < 0) tab = '조리';
    if (f.heat) { V41.heatView(); return; }
    if (f.banquet) { V41.banquetView(); return; }
    var body = '';
    if (tab === '조리') body = tabCook(f);
    else if (tab === '연구') body = tabStudy(f);
    else if (tab === '연회') body = tabBanquet(f);
    else body = tabField(f);
    V41.shell('cook', tab, body, tabs);
  };
  V41._pick = V41._pick || [];
  function tabCook(f) {
    var pick = V41._pick.filter(function (id) { return owned(id) > 0; });
    V41._pick = pick;
    var h = '<div class="small">가진 재료 셋을 고른다. 같은 셋이라도 불을 어떻게 다스렸는가가 등급을 가른다.</div>' +
      '<div class="v41pickrow">' + [0, 1, 2].map(function (i) {
        var id = pick[i];
        return '<div class="v41pick' + (id ? '' : ' off') + '">' + (id ? es(ITEMS[id].name) : '빈 자리') + '</div>';
      }).join('') + '</div>';
    var list = V41D.ING.filter(function (g) { return owned(g.id) > 0; });
    h += '<div class="v41ings">' + list.map(function (g) {
      var on = pick.indexOf(g.id) >= 0;
      return '<button class="v41ing' + (on ? ' on' : '') + '" onclick="A(\'v41PickIng\',\'' + g.id + '\')">' +
        '<b>' + es(g.n) + '</b><s>' + owned(g.id) + '</s><i>' + es(g.tag.join('·')) + '</i></button>';
    }).join('') + '</div>';
    if (!list.length) h += '<div class="small">부엌이 비었다. 재료는 밭·물가·사냥에서 오고, 저잣거리에서 사들일 수도 있다.</div>';
    h += '<div class="grid2 mt6"><button class="btn gold" onclick="A(\'v41CookGo\')" ' + (pick.length === 3 ? '' : 'disabled') + '>불을 띄운다 (일손 1)</button>' +
      '<button class="btn ghost" onclick="A(\'v41Pantry\')">재료 꾸러미 산다 (30금)</button></div>' +
      '<div class="small mt6">발견한 비전 ' + Object.keys(f.found).length + ' / ' + V41D.RECIPES.length + ' · 지은 요리 ' + f.served + '그릇</div>';
    return h;
  }
  function tabStudy(f) {
    var h = '<div class="small">비전은 저절로 열리지 않는다. 재료의 성질을 읽고 짐작해 불을 띄워야 한다.</div>';
    h += '<div class="v41recipes">' + V41D.RECIPES.map(function (r) {
      var got = f.found[r.id];
      return '<div class="v41recipe' + (got ? '' : ' off') + '"><div class="row between"><b>' + (got ? es(r.n) : '? ? ?') + '</b>' +
        '<span class="pill">' + (r.tier >= 2 ? '전설' : r.tier === 1 ? '비전' : '기본') + '</span></div>' +
        (got ? '<div class="small">' + es(r.desc) + '</div><div class="small">재료 · ' + r.need.map(function (id) { return es(ITEMS[id] ? ITEMS[id].name : id); }).join(' + ') + '</div>' +
          '<div class="small">성질 · ' + es(tagsOf(r.need).join('·')) + ' · 심사 ' + es(r.judge) + '</div>' :
          '<div class="small">' + es(r.hint) + '</div>') + '</div>';
    }).join('') + '</div>';
    return h;
  }
  function tabBanquet(f) {
    if (f.wins) {
      /* 이미 이긴 뒤에도 다시 겨룰 수 있다 */
    }
    return '<div class="small">영주 성의 연회. 세 접시를 내고 심사 넷의 입맛을 맞힌다. 요리사 ' + V41D.RANKS[1].n + '부터 초대를 받는다.</div>' +
      '<div class="v41judges">' + Object.keys(V41D.JUDGES).map(function (k) {
        var j = V41D.JUDGES[k];
        return '<div class="v41judge"><b>' + es(j.n) + '</b><div class="small">' + es(j.likes.join('·')) + '을(를) 좋아한다</div><div class="small">“' + es(j.line) + '”</div></div>';
      }).join('') + '</div>' +
      (V41.rankOf('cook').i >= 1 ? '<button class="btn gold wide mt8" onclick="A(\'v41BanquetStart\')">연회에 나간다</button>' : '<div class="small">요리사 ' + V41D.RANKS[1].n + '부터 초대를 받는다</div>') +
      '<div class="small mt6">이긴 연회 ' + f.wins + '번</div>';
  }
  function tabField(f) {
    var h = '<div class="small">전장의 야전 취사. 남은 재료로 몇 백을 먹여야 한다. 양과 힘 사이에서 고른다.</div>';
    h += V41D.FIELD_PLANS.map(function (p) {
      var lack = V41.need(p.need);
      return '<div class="v41plan' + (lack ? ' off' : '') + '"><div class="row between"><b>' + es(p.n) + '</b><span class="pill">' + p.men + '명</span></div>' +
        '<div class="small">' + es(p.line) + '</div>' +
        '<div class="small">재료 · ' + Object.keys(p.need).map(function (k) { return es(ITEMS[k] ? ITEMS[k].name : k) + ' ' + p.need[k]; }).join(' · ') + '</div>' +
        '<div class="small">사기 +' + p.morale + (lack ? ' · ' + es(ITEMS[lack] ? ITEMS[lack].name : lack) + '이(가) 모자란다' : '') + '</div>' +
        (lack ? '' : '<button class="btn sm gold wide mt4" onclick="A(\'v41FieldGo\',\'' + p.id + '\')">솥을 걸다</button>') + '</div>';
    }).join('');
    h += '<div class="small mt6">야전 취사에 성공하면 다음 싸움에서 힘이 오른다.</div>';
    return h;
  }

  /* ── 재료 고르기 ──────────────────────────────────────── */
  ACT.v41PickIng = function (id) {
    var pick = V41._pick;
    var i = pick.indexOf(id);
    if (i >= 0) pick.splice(i, 1);
    else if (pick.length < 3) pick.push(id);
    else { pick.shift(); pick.push(id); }
    V41.renderers.cook('조리');
  };
  ACT.v41Pantry = function () {
    if (G.gold < 30) { toast('금화가 모자란다'); return; }
    gold(-30);
    ['grain', 'meat', 'fish', 'salt', 'herb', 'mushroom', 'egg', 'v41spice'].forEach(function (id) { addItem(id, 2); });
    V41.renderers.cook('조리');
  };

  /* ── 불 조절 ──────────────────────────────────────────── */
  ACT.v41CookGo = function () {
    var f = S();
    var ids = V41._pick.slice();
    if (ids.length !== 3) { toast('재료 셋을 골라야 한다'); return; }
    for (var i = 0; i < ids.length; i++) if (!owned(ids[i])) { toast('재료가 모자란다'); return; }
    if (!V41.hand(1)) return;
    ids.forEach(function (id) { takeItem(id, 1); });
    f.tries++;
    var center = 55 + Math.floor(Math.random() * 20);
    f.heat = { mode: 'cook', ids: ids, temp: 34, center: center, turn: 0, score: 0, log: ['불을 띄웠다 · 솥이 데워진다'], recipe: null };
    V41.heatView();
  };
  V41.heatView = function () {
    var f = S(), h = f.heat;
    var far = Math.abs(h.temp - h.center);
    var state = far <= 6 ? '알맞다' : h.temp < h.center ? '불이 약하다' : '불이 세다';
    var html = '<h3>불 조절</h3>' +
      '<p class="lead">' + (h.mode === 'banquet' ? '연회의 솥이다. 심사들이 지켜본다.' : '솥이 ' + state + '.') + '</p>' +
      '<div class="v41gline"><span class="small">불</span>' + V41.bar(h.temp, far <= 6 ? 'blue' : far <= 16 ? '' : 'danger') + '</div>' +
      '<div class="v41small">알맞은 불 · ' + h.center + '도 (지금 ' + Math.round(h.temp) + '도 · ' + state + ')</div>' +
      '<div class="small">남은 손질 ' + (5 - h.turn) + '번</div>' +
      '<div class="grid3 mt6"><button class="btn" onclick="A(\'v41Heat\',\'low\')">약불</button>' +
      '<button class="btn" onclick="A(\'v41Heat\',\'mid\')">중불</button>' +
      '<button class="btn" onclick="A(\'v41Heat\',\'high\')">센불</button></div>' +
      '<div class="small mt6">약불은 크게 식히고, 중불은 조금 올리고, 센불은 크게 올린다. 솥은 저절로 식는다.</div>' +
      '<div class="v41smallog">' + h.log.slice(-3).map(function (x) { return '<div>' + es(x) + '</div>'; }).join('') + '</div>';
    modal(html);
  };
  ACT.v41Heat = function (kind) {
    var f = S(), h = f.heat; if (!h) return;
    var d = kind === 'low' ? -15 : kind === 'mid' ? 3 : 19;
    h.temp = Math.max(0, Math.min(120, h.temp + d - 6));
    var far = Math.abs(h.temp - h.center);
    h.score += Math.max(0, 100 - far * 6);
    h.turn++;
    h.log.push((kind === 'low' ? '약불로 줄였다' : kind === 'mid' ? '중불로 올렸다' : '센불로 끌어올렸다') + ' · ' + (far <= 6 ? '알맞다' : h.temp < h.center ? '아직 약하다' : '너무 세다'));
    if (h.turn >= 5) { finishHeat(f, h); return; }
    V41.heatView();
  };
  function finishHeat(f, h) {
    var q = Math.round(h.score / 5);
    var grade = q >= 86 ? '최상' : q >= 68 ? '좋음' : q >= 45 ? '보통' : '설익음';
    f.heat = null;
    if (h.mode === 'banquet') return banquetCourse(f, h, q, grade);
    var rec = V41D.recipeFor(h.ids);
    var known = rec && f.found[rec.id];
    var dish = rec ? rec.dish : 'd41_plain';
    addItem(dish, 1);
    f.served++;
    if (q > f.best) f.best = q;
    var newFound = false;
    if (rec && !f.found[rec.id]) { f.found[rec.id] = 1; newFound = true; }
    var cured = '';
    if (rec && (rec.tier >= 1 || rec.id === 'r4') && window.G && G.v34 && G.v34.inj && G.v34.inj.length) {
      var gone = G.v34.inj.shift();
      cured = gone ? (gone.part + '의 ' + gone.kind) : '';
    }
    if (newFound) { V41.addXp('cook', 20); V41.rep(5, '비전 요리 ' + rec.n + '을(를) 찾았다'); }
    else V41.addXp('cook', 4 + Math.round(q / 12));
    V41.log((rec ? rec.n : '이름 없는 요리') + '을(를) 지었다 · ' + grade);
    V41.titles();
    modal('<h3>' + (newFound ? '비전 발견 · ' : '') + es(rec ? rec.n : '이름 없는 한 그릇') + '</h3>' +
      '<p class="lead">' + (newFound ? '숨은 비법이 열렸다. 연구 쪽에 적어 두었다.' : rec ? (known ? '아는 비법대로 지었다.' : '') : '재료가 따로 놀았다. 이름을 붙이지 못했다.') + '</p>' +
      '<div class="v41rrow"><span>등급</span><b>' + grade + '</b></div>' +
      '<div class="v41rrow"><span>불의 손길</span><b>' + q + '점</b></div>' +
      '<div class="v41rrow"><span>재료</span><b>' + h.ids.map(function (id) { return es(ITEMS[id].name); }).join(' + ') + '</b></div>' +
      '<div class="v41rrow"><span>발견한 비전</span><b>' + Object.keys(f.found).length + ' / ' + V41D.RECIPES.length + '</b></div>' +
      (cured ? '<div class="v41rrow"><span>부상</span><b>' + es(cured) + '이 나았다</b></div>' : '') +
      (rec ? '' : '<div class="small mt6">힌트 · ' + es(V41D.RECIPES.map(function (r) { return r.hint; })[0]) + ' 같은 조합을 노려 보자.</div>') +
      '<button class="btn gold wide mt10" onclick="A(\'v41Tab\',\'cook\',\'조리\')">부엌으로</button>');
  }

  /* ── 연회 경연 ────────────────────────────────────────── */
  ACT.v41BanquetStart = function () {
    var f = S();
    if (V41.rankOf('cook').i < 1) { toast('아직 초대를 받지 못했다'); return; }
    if (!Object.keys(f.found).length) { toast('먼저 비전 요리를 하나라도 찾아야 한다'); return; }
    if (!V41.hand(1)) return;
    f.banquet = { course: 0, score: 0, rival: 0, log: ['연회장에 들어갔다 · 심사 넷이 앉아 있다'], done: 0 };
    V41.banquetView();
  };
  V41.banquetView = function () {
    var f = S(), b = f.banquet;
    var cur = V41D.BANQUET[b.course];
    var h = '<h3>영주 성의 연회 · ' + es(cur.n) + '</h3>' +
      '<p class="lead">심사 · ' + cur.judges.map(function (k) { return es(V41D.JUDGES[k].n) + '(' + es(V41D.JUDGES[k].likes.join('·')) + ')'; }).join(' · ') + '</p>' +
      '<div class="v41rrow"><span>지금까지</span><b>' + b.score + '점</b></div>' +
      (b.rival ? '<div class="v41rrow"><span>맞은편 요리사</span><b>' + b.rival + '점</b></div>' : '') +
      '<div class="v41menu">' + V41D.RECIPES.filter(function (r) { return f.found[r.id]; }).map(function (r) {
        var tags = tagsOf(r.need);
        var hit = [];
        cur.judges.forEach(function (k) {
          V41D.JUDGES[k].likes.forEach(function (l) { if (tags.indexOf(l) >= 0 && hit.indexOf(l) < 0) hit.push(l); });
        });
        return '<button class="v41dish" onclick="A(\'v41BanquetDish\',\'' + r.id + '\')">' +
          '<b>' + es(r.n) + '</b><s>성질 · ' + es(tags.join('·')) + '</s><u>' + (hit.length ? '겹치는 입맛 · ' + es(hit.join('·')) : '겹치는 입맛 없음') + '</u></button>';
      }).join('') + '</div>' +
      '<div class="small mt6">심사가 좋아하는 성질이 겹칠수록 점수가 오른다. 불 조절이 나머지를 채운다.</div>' +
      '<div class="v41smallog">' + b.log.slice(-3).map(function (x) { return '<div>' + es(x) + '</div>'; }).join('') + '</div>';
    modal(h);
  };
  ACT.v41BanquetDish = function (rid) {
    var f = S(), b = f.banquet; if (!b) return;
    var r = recipeOf(rid); if (!r || !f.found[rid]) return;
    var center = 55 + Math.floor(Math.random() * 20);
    f.heat = { mode: 'banquet', ids: r.need.slice(), recipe: rid, temp: 34, center: center, turn: 0, score: 0, log: ['심사 앞에서 불을 띄웠다'] };
    V41.heatView();
  };
  function banquetCourse(f, h, q, grade) {
    var b = f.banquet, r = recipeOf(h.recipe);
    var cur = V41D.BANQUET[b.course];
    var tags = tagsOf(r.need);
    var fit = cur.judges.filter(function (k) {
      return V41D.JUDGES[k].likes.some(function (l) { return tags.indexOf(l) >= 0; });
    }).length;
    var pts = fit * 26 + Math.round(q * 0.55);
    b.score += pts;
    b.rival += 24 + Math.floor(Math.random() * 46);
    b.log.push(cur.n + ' · ' + r.n + ' · ' + pts + '점 (' + grade + ', 심사 ' + fit + '명이 고개를 끄덕였다)');
    b.course++;
    if (b.course >= V41D.BANQUET.length) { banquetEnd(f, b); return; }
    modal('<h3>' + es(cur.n) + '를 냈다</h3><p class="lead">' + es(r.n) + ' · ' + grade + '</p>' +
      '<div class="v41rrow"><span>이번 접시</span><b>' + pts + '점</b></div>' +
      '<div class="v41rrow"><span>맞은 심사</span><b>' + fit + ' / ' + cur.judges.length + '</b></div>' +
      '<button class="btn gold wide mt10" onclick="A(\'v41BanquetNext\')">다음 접시</button>');
  }
  ACT.v41BanquetNext = function () { V41.banquetView(); };
  function banquetEnd(f, b) {
    var win = b.score > b.rival;
    if (win) {
      f.wins++;
      gold(900);
      V41.addXp('cook', 40); V41.rep(40, '영주 성의 연회에서 이겼다');
    } else {
      V41.addXp('cook', 12);
    }
    f.banquet = null;
    V41.titles();
    modal('<h3>' + (win ? '연회에서 이겼다' : '한 접시가 모자랐다') + '</h3>' +
      '<p class="lead">' + (win ? '영주 대공이 잔을 들었다. 이름이 성의 기록에 남는다.' : '맞은편 요리사가 먼저 인사를 받았다. 다음에는 심사의 입맛을 더 맞혀 보자.') + '</p>' +
      '<div class="v41rrow"><span>내 점수</span><b>' + b.score + '</b></div>' +
      '<div class="v41rrow"><span>맞은편</span><b>' + b.rival + '</b></div>' +
      (win ? '<div class="v41rrow"><span>상금</span><b>900금 · 명성 +40</b></div>' : '<div class="small mt6">심사가 좋아하는 성질을 접시마다 맞추면 점수가 크게 오른다.</div>') +
      '<button class="btn gold wide mt10" onclick="A(\'v41Tab\',\'cook\',\'연회\')">연회로</button>');
  }

  /* ── 야전 취사 ────────────────────────────────────────── */
  ACT.v41FieldGo = function (id) {
    var f = S(), p = null;
    V41D.FIELD_PLANS.forEach(function (x) { if (x.id === id) p = x; });
    if (!p) return;
    var lack = V41.need(p.need);
    if (lack) { toast('재료가 모자란다'); return; }
    if (!V41.hand(2)) return;
    Object.keys(p.need).forEach(function (k) { takeItem(k, p.need[k]); });
    var r = V41.rankOf('cook');
    var ok = Math.random() < (0.72 + r.i * 0.06);
    var morale = ok ? p.morale + r.i * 2 : Math.round(p.morale * .4);
    try {
      G.buff = { atk: 2 + r.i, def: 1 + Math.floor(r.i / 2), agi: 0 };
      G.buffDay = G.day;
    } catch (e) { }
    V41.addXp('cook', 8 + Math.round(p.men / 20));
    V41.rep(ok ? 12 : 3, '야전에서 ' + p.men + '명을 먹였다');
    V41.log('야전 취사 · ' + p.n + ' · 사기 +' + morale);
    modal('<h3>' + (ok ? '솥이 비었다' : '솥이 모자랐다') + '</h3>' +
      '<p class="lead">' + (ok ? p.men + '명이 한 그릇씩 받아 들었다. 함성이 오른다.' : '줄이 길었지만 그릇이 모자랐다. 그래도 굶은 이는 없다.') + '</p>' +
      '<div class="v41rrow"><span>먹인 이</span><b>' + (ok ? p.men : Math.round(p.men * .8)) + '명</b></div>' +
      '<div class="v41rrow"><span>사기</span><b>+' + morale + '</b></div>' +
      '<div class="v41rrow"><span>다음 싸움</span><b>공격 +' + (2 + r.i) + ' · 방어 +' + (1 + Math.floor(r.i / 2)) + '</b></div>' +
      '<div class="small mt6">' + (ok ? '한 솥이 부대를 일으켰다.' : '양을 늘리려면 묽은 죽, 힘을 올리려면 고기 스튜다.') + '</div>' +
      '<button class="btn gold wide mt10" onclick="A(\'v41Tab\',\'cook\',\'야전\')">야전으로</button>');
  };

  V41.cookFacts = function () {
    var f = S(); if (!f) return {};
    return {
      found: Object.keys(f.found).length, tries: f.tries, best: f.best, wins: f.wins, served: f.served,
      heat: f.heat ? { temp: f.heat.temp, center: f.heat.center, turn: f.heat.turn } : null,
      banquet: f.banquet ? { course: f.banquet.course, score: f.banquet.score, rival: f.banquet.rival } : null,
      pick: V41._pick.slice(), buff: window.G && G.buff ? G.buff : null
    };
  };
})();
