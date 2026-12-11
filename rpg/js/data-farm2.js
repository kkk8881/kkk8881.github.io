/* ── 농사와 가축: 씨앗에서 가공과 품평회까지 ─────────────────
   밭은 계절·토질·물·거름·잡초·병해를 겪고, 짐승은 한 마리마다
   이름·나이·성격·친밀도·혈통을 가진다. 돌본 만큼 산물의 값이 달라진다. */
(function () {
  var CROPS = [
    { id: 'wheat', n: '밀', season: '봄', days: 12, base: 3, value: 6, kind: '곡식', wet: 1 },
    { id: 'barley', n: '보리', season: '봄', days: 10, base: 4, value: 5, kind: '곡식', wet: 1 },
    { id: 'rice', n: '벼', season: '여름', days: 16, base: 5, value: 8, kind: '곡식', wet: 2 },
    { id: 'cabbage', n: '배추', season: '가을', days: 8, base: 6, value: 7, kind: '채소', wet: 1 },
    { id: 'turnip', n: '무', season: '가을', days: 7, base: 5, value: 6, kind: '채소', wet: 1 },
    { id: 'apple', n: '사과', season: '가을', days: 20, base: 8, value: 14, kind: '과일', wet: 1 },
    { id: 'grape', n: '포도', season: '여름', days: 18, base: 7, value: 16, kind: '과일', wet: 1 },
    { id: 'herb', n: '약초', season: '봄', days: 14, base: 4, value: 12, kind: '약초', wet: 0 },
    { id: 'flax', n: '삼', season: '여름', days: 15, base: 5, value: 9, kind: '섬유', wet: 1 },
    { id: 'rape', n: '유채', season: '봄', days: 11, base: 4, value: 8, kind: '기름', wet: 1 },
    { id: 'pumpkin', n: '호박', season: '여름', days: 13, base: 7, value: 8, kind: '채소', wet: 1 },
    { id: 'mushroom', n: '버섯', season: '가을', days: 6, base: 3, value: 10, kind: '약초', wet: 1 }
  ];
  var ANIMALS = [
    { id: 'cow', n: '소', out: '우유', value: 8, food: 3, cold: 1, life: 60 },
    { id: 'horse', n: '말', out: '새끼', value: 20, food: 3, cold: 1, life: 50 },
    { id: 'sheep', n: '양', out: '털', value: 7, food: 2, cold: 2, life: 40 },
    { id: 'goat', n: '염소', out: '젖', value: 6, food: 2, cold: 1, life: 40 },
    { id: 'pig', n: '돼지', out: '고기', value: 9, food: 3, cold: 2, life: 30 },
    { id: 'chicken', n: '닭', out: '알', value: 3, food: 1, cold: 1, life: 20 },
    { id: 'duck', n: '오리', out: '알', value: 4, food: 1, cold: 1, life: 20 },
    { id: 'goose', n: '거위', out: '깃', value: 4, food: 1, cold: 1, life: 25 },
    { id: 'rabbit', n: '토끼', out: '털', value: 3, food: 1, cold: 1, life: 15 },
    { id: 'dog', n: '목장개', out: '지킴', value: 5, food: 2, cold: 1, life: 25 },
    { id: 'cat', n: '고양이', out: '쥐 잡기', value: 3, food: 1, cold: 1, life: 25 },
    { id: 'reindeer', n: '순록', out: '젖', value: 7, food: 2, cold: 0, life: 40 }
  ];
  var NAMES = ['점박이', '검둥이', '누렁이', '흰둥이', '꼬마', '큰놈', '순한놈', '사나운놈', '별이', '달이', '복이', '만이', '덕이', '금이', '은이', '돌이'];
  function J(n, k) { return window.josa ? josa(n, k) : n; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function chance(p) { return Math.random() < p; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function F() {
    if (!G.farm2) G.farm2 = { fields: [], animals: [], goods: {}, day: 0, log: [], shows: 0, rep: 40, sold: 0, value: 0, seeded: 0 };
    if (!G.farm2.fields) G.farm2.fields = [];
    if (!G.farm2.animals) G.farm2.animals = [];
    if (!G.farm2.goods) G.farm2.goods = {};
    if (!G.farm2.log) G.farm2.log = [];
    return G.farm2;
  }
  window.farmInit = F;
  window.CROPS = CROPS; window.FARM_ANIMALS = ANIMALS;
  window.farmField = function (i) { var f = F(); return f.fields[i]; };
  window.farmAddField = function () {
    var f = F(); if (G.gold < 20) return { ok: false, msg: '금화가 모자란다' };
    gold(-20); f.fields.push({ crop: '', planted: 0, growth: 0, soil: 100, water: 50, manure: 0, weeds: 0, disease: 0, last: '' });
    return { ok: true, msg: '밭 한 필지를 일궜다' };
  };
  window.farmPlant = function (i, cropId) {
    var f = F(), p = f.fields[i], c = byId(CROPS, cropId);
    if (!p || !c) return { ok: false, msg: '밭이나 씨앗이 없다' };
    if (p.crop) return { ok: false, msg: '이미 작물이 있다' };
    if (G.gold < 3) return { ok: false, msg: '씨앗 값이 모자란다' };
    gold(-3); p.crop = cropId; p.planted = G.day; p.growth = 0;
    if (p.last === cropId) { p.soil = clamp(p.soil - 8, 0, 100); }
    return { ok: true, msg: c.n + '을(를) 심었다 · ' + c.days + '일 뒤 거둔다' };
  };
  window.farmWork = function (i, what) {
    var f = F(), p = f.fields[i]; if (!p) return { ok: false, msg: '밭이 없다' };
    if (what === 'water') { p.water = clamp(p.water + 30, 0, 100); return { ok: true, msg: '물을 주었다' }; }
    if (what === 'manure') { if (G.gold < 4) return { ok: false, msg: '거름 값이 모자란다' }; gold(-4); p.manure = clamp(p.manure + 30, 0, 100); return { ok: true, msg: '거름을 주었다' }; }
    if (what === 'weed') { p.weeds = Math.max(0, p.weeds - 20); return { ok: true, msg: '잡초를 뽑았다' }; }
    return { ok: false, msg: '그런 일은 없다' };
  };
  window.farmHarvest = function (i) {
    var f = F(), p = f.fields[i]; if (!p || !p.crop) return { ok: false, msg: '거둘 것이 없다' };
    var c = byId(CROPS, p.crop);
    if (p.growth < c.days) return { ok: false, msg: '아직 덜 익었다 (' + p.growth + '/' + c.days + '일)' };
    var quality = clamp(p.soil / 100 * .6 + p.manure / 100 * .3 + (1 - p.weeds / 100) * .3, .2, 1.3);
    if (G.season !== c.season) quality *= .7;
    var n = Math.max(1, Math.round(c.base * quality));
    f.goods[c.id] = (f.goods[c.id] || 0) + n;
    p.last = p.crop;
    p.crop = ''; p.growth = 0; p.planted = 0; p.manure = 0; p.weeds = 0; p.disease = 0;
    p.soil = clamp(p.soil - 5, 0, 100);
    return { ok: true, msg: c.n + ' ' + n + '단을 거뒀다 · 품질 ' + Math.round(quality * 100) + '%', qty: n, quality: Math.round(quality * 100) };
  };
  window.farmAnimal = function (kind) {
    var f = F(), a = byId(ANIMALS, kind);
    if (!a) return { ok: false, msg: '그런 짐승은 없다' };
    if (G.gold < 30) return { ok: false, msg: '값이 모자란다' };
    gold(-30);
    var an = { id: 'a' + f.animals.length, kind: a.id, name: pick(NAMES), age: 1 + rnd(3), health: 70 + rnd(30), mood: 50 + rnd(40), love: 10 + rnd(30), blood: 1 + rnd(3), sick: 0, dead: 0, produce: 0 };
    f.animals.push(an);
    return { ok: true, msg: a.n + ' ' + J(an.name, '을') + ' 들였다 · 혈통 ' + an.blood + ' · 나이 ' + an.age };
  };
  window.farmCare = function (id, what) {
    var f = F(), a = f.animals.filter(function (x) { return x.id === id; })[0]; if (!a) return { ok: false, msg: '짐승이 없다' };
    if (what === 'pet') { a.love = clamp(a.love + 8, 0, 100); a.mood = clamp(a.mood + 5, 0, 100); return { ok: true, msg: a.name + '을(를) 쓰다듬었다 · 친밀도 ' + a.love }; }
    if (what === 'feed') { if (G.gold < 2) return { ok: false, msg: '먹이 값이 모자란다' }; gold(-2); a.health = clamp(a.health + 5, 0, 100); a.mood = clamp(a.mood + 3, 0, 100); return { ok: true, msg: a.name + '에게 먹이를 주었다' }; }
    if (what === 'clean') { a.health = clamp(a.health + 3, 0, 100); a.mood = clamp(a.mood + 2, 0, 100); return { ok: true, msg: a.name + '의 우리를 씻었다' }; }
    if (what === 'warm') { if (G.gold < 3) return { ok: false, msg: '땔감이 모자란다' }; gold(-3); a.mood = clamp(a.mood + 6, 0, 100); return { ok: true, msg: a.name + '의 우리를 따뜻하게 했다' }; }
    if (what === 'graze') { a.mood = clamp(a.mood + 5, 0, 100); a.love = clamp(a.love + 3, 0, 100); return { ok: true, msg: a.name + '을(를) 풀밭에 내보냈다' }; }
    return { ok: false, msg: '그런 일은 없다' };
  };
  window.farmProcess = function (what) {
    var f = F(), recipes = {
      cheese: { from: 'cow', need: 3, n: '치즈', value: 30 }, butter: { from: 'cow', need: 4, n: '버터', value: 24 },
      bread: { from: 'wheat', need: 3, n: '빵', value: 18 }, beer: { from: 'barley', need: 3, n: '술', value: 20 },
      cloth: { from: 'flax', need: 3, n: '천', value: 22 }, wool: { from: 'sheep', need: 3, n: '털실', value: 18 },
      egg: { from: 'chicken', need: 1, n: '알', value: 5 }, meat: { from: 'pig', need: 1, n: '고기', value: 14 },
      leather: { from: 'pig', need: 1, n: '가죽', value: 12 }
    };
    var r = recipes[what]; if (!r) return { ok: false, msg: '그런 가공은 없다' };
    var have = f.goods[r.from] || 0;
    if (have < r.need) return { ok: false, msg: (r.n) + '을(를) 만들 재료가 모자란다' };
    f.goods[r.from] -= r.need; f.goods[what] = (f.goods[what] || 0) + 1;
    return { ok: true, msg: r.n + '을(를) 만들었다 · 값 ' + r.value + '금화' };
  };
  window.farmSell = function (good, n) {
    var f = F(); n = n || 1;
    if ((f.goods[good] || 0) < n) return { ok: false, msg: '가진 것이 모자란다' };
    var val = { wheat: 6, barley: 5, rice: 8, cabbage: 7, turnip: 6, apple: 14, grape: 16, herb: 12, flax: 9, rape: 8, pumpkin: 8, mushroom: 10, cheese: 30, butter: 24, bread: 18, beer: 20, cloth: 22, wool: 18, egg: 5, meat: 14, leather: 12 }[good] || 5;
    f.goods[good] -= n; var got = val * n; gold(got); f.sold += got; f.value += got;
    return { ok: true, msg: '팔아서 ' + got + '금화를 받았다' };
  };
  window.farmBreed = function (aId, bId) {
    var f = F(), a = f.animals.filter(function (x) { return x.id === aId; })[0], b = f.animals.filter(function (x) { return x.id === bId; })[0];
    if (!a || !b || a.kind !== b.kind) return { ok: false, msg: '같은 짐승끼리만 맺을 수 있다' };
    if (a.love < 40 || b.love < 40) return { ok: false, msg: '아직 친밀도가 모자란다' };
    if (!chance(.5)) return { ok: false, msg: '이번에는 새끼를 얻지 못했다' };
    var kid = { id: 'a' + f.animals.length, kind: a.kind, name: pick(NAMES), age: 0, health: 80, mood: 60, love: 20, blood: Math.round((a.blood + b.blood) / 2) + 1, sick: 0, dead: 0, produce: 0 };
    f.animals.push(kid);
    return { ok: true, msg: '새끼가 태어났다 · 이름 ' + kid.name + ' · 혈통 ' + kid.blood };
  };
  window.farmShow = function (id) {
    var f = F(), a = f.animals.filter(function (x) { return x.id === id; })[0]; if (!a) return { ok: false, msg: '짐승이 없다' };
    var score = Math.round((a.health + a.mood + a.love) / 3 + a.blood * 5);
    if (score > 75) { f.shows++; f.rep = clamp(f.rep + 8, 0, 100); gold(60); return { ok: true, msg: a.name + '이(가) 품평회에서 상을 받았다 · 점수 ' + score + ' · 상금 60', score: score }; }
    f.rep = clamp(f.rep + 1, 0, 100);
    return { ok: true, msg: a.name + '은(는) 상을 받지 못했다 · 점수 ' + score, score: score };
  };
  window.farmDay = function () {
    var f = F(); if (f.day === G.day) return [];
    f.day = G.day; var lines = [];
    f.fields.forEach(function (p) {
      if (!p.crop) { p.soil = clamp(p.soil + 1, 0, 100); return; }
      p.growth++;
      p.water = Math.max(0, p.water - (G.weather === '비' ? -10 : 8));
      p.weeds = clamp(p.weeds + 1, 0, 100);
      if (G.weather === '비') p.water = clamp(p.water + 20, 0, 100);
      if (chance(.03 + p.weeds / 1200)) p.disease = 1; else if (p.disease && chance(.4)) p.disease = 0;
      if (p.water < 20) p.growth = Math.max(0, p.growth - 1);
      if (p.disease) p.growth = Math.max(0, p.growth - 1);
      p.soil = clamp(p.soil - (p.manure > 0 ? .2 : .6), 0, 100);
    });
    f.animals.forEach(function (a) {
      if (a.dead) return;
      a.age += 1 / 30;
      var sp = byId(ANIMALS, a.kind);
      a.health = clamp(a.health - (G.season === '겨울' ? sp.cold : 0) * .4, 0, 100);
      a.mood = clamp(a.mood - (a.love < 30 ? 2 : .5), 0, 100);
      if (a.health < 20 && chance(.1)) { a.sick = 1; lines.push(a.name + '이(가) 병들었다'); }
      if (a.sick && chance(.3)) a.health = clamp(a.health - 8, 0, 100);
      if (a.health <= 0 || a.age > sp.life) { a.dead = 1; lines.push(a.name + '이(가) 늙어 죽었다'); }
      if (!a.dead && a.love > 50 && chance(.5)) { a.produce = (a.produce || 0) + 1; }
      if (chance(.02) && G.season === '겨울') { a.health = clamp(a.health - 5, 0, 100); lines.push('폭설로 ' + a.name + '이(가) 얼었다'); }
    });
    if (chance(.02)) { var alive = f.animals.filter(function (x) { return !x.dead; }); if (alive.length) { var a = pick(alive); a.health = clamp(a.health - 20, 0, 100); lines.push('여우가 ' + a.name + '을(를) 물었다'); } }
    f.log = f.log.concat(lines.map(function (l) { return { day: G.day, text: l }; })).slice(-40);
    return lines;
  };
  window.farmFacts = function () {
    var f = F(), alive = f.animals.filter(function (x) { return !x.dead; });
    return { fields: f.fields.length, animals: alive.length, dead: f.animals.length - alive.length, rep: f.rep, shows: f.shows, sold: f.sold, value: f.value, goods: f.goods, log: f.log.slice(-6) };
  };
  window.farmRun = function (days) {
    var before = farmFacts(); for (var i = 0; i < (days || 30); i++) { G.day++; if (window.newDay) newDay(); }
    return { days: days || 30, before: before, after: farmFacts() };
  };

  function head(t) { return '<div class="pad"><div class="sechead"><span>' + t + '</span></div>'; }
  VIEWS.farm2 = function (sc) {
    var f = F(), Fx = farmFacts();
    sc.innerHTML = head('농사와 가축') +
      '<div class="small">밭은 계절·토질·물·거름·잡초·병해를 겪고, 짐승은 한 마리마다 이름·나이·친밀도·혈통을 가진다.</div>' +
      '<div class="card"><h3>밭 ' + Fx.fields + '필지</h3><button class="btn wide mt6" onclick="A(\'farmFieldNow\')">밭을 일군다 (20)</button>' +
      f.fields.map(function (p, i) {
        var c = p.crop ? byId(CROPS, p.crop) : null;
        return '<div class="card mt10"><div class="row between"><h3>밭 ' + (i + 1) + '</h3><span class="pill">' + (c ? c.n + ' ' + p.growth + '/' + c.days : '빈 밭') + '</span></div>' +
          '<div class="small">지력 ' + Math.round(p.soil) + ' · 물 ' + Math.round(p.water) + ' · 거름 ' + Math.round(p.manure) + ' · 잡초 ' + Math.round(p.weeds) + (p.disease ? ' · 병해' : '') + '</div>' +
          (c ? '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'farmWorkNow\',' + i + ',\'water\')">물</button><button class="btn sm" onclick="A(\'farmWorkNow\',' + i + ',\'manure\')">거름</button><button class="btn sm" onclick="A(\'farmWorkNow\',' + i + ',\'weed\')">잡초</button></div><button class="btn gold wide mt6" onclick="A(\'farmHarvestNow\',' + i + ')">거둔다</button>' :
            '<div class="grid3 mt6">' + CROPS.slice(0, 6).map(function (c2) { return '<button class="btn sm" onclick="A(\'farmPlantNow\',' + i + ',\'' + c2.id + '\')">' + c2.n + '<br><span class="small">' + c2.season + '</span></button>'; }).join('') + '</div>') + '</div>';
      }).join('') + '</div>' +
      '<div class="card"><h3>짐승 ' + Fx.animals + '마리</h3><div class="grid3 mt6">' + ANIMALS.slice(0, 8).map(function (a) { return '<button class="btn sm" onclick="A(\'farmAnimalNow\',\'' + a.id + '\')">' + a.n + '<br><span class="small">30금화 · ' + a.out + '</span></button>'; }).join('') + '</div>' +
      f.animals.filter(function (a) { return !a.dead; }).map(function (a) {
        return '<div class="card mt10"><div class="row between"><h3>' + a.name + ' · ' + (byId(ANIMALS, a.kind) || {}).n + '</h3><span class="pill">혈통 ' + a.blood + ' · ' + Math.round(a.age) + '살</span></div>' +
          '<div class="small">건강 ' + Math.round(a.health) + ' · 기분 ' + Math.round(a.mood) + ' · 친밀도 ' + Math.round(a.love) + (a.sick ? ' · 앓는 중' : '') + '</div>' +
          '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'farmCareNow\',\'' + a.id + '\',\'pet\')">쓰다듬기</button><button class="btn sm" onclick="A(\'farmCareNow\',\'' + a.id + '\',\'feed\')">먹이</button><button class="btn sm" onclick="A(\'farmCareNow\',\'' + a.id + '\',\'graze\')">방목</button><button class="btn sm" onclick="A(\'farmCareNow\',\'' + a.id + '\',\'clean\')">청소</button><button class="btn sm" onclick="A(\'farmCareNow\',\'' + a.id + '\',\'warm\')">보온</button><button class="btn sm" onclick="A(\'farmShowNow\',\'' + a.id + '\')">품평회</button></div></div>';
      }).join('') + '</div>' +
      '<div class="card"><h3>가공과 판로</h3><div class="small">우유→치즈·버터, 곡식→빵·술, 털→천. 가공하면 값이 오른다.</div>' +
      '<div class="grid3 mt6">' + [['cheese', '치즈'], ['butter', '버터'], ['bread', '빵'], ['beer', '술'], ['cloth', '천'], ['wool', '털실']].map(function (x) { return '<button class="btn sm" onclick="A(\'farmProcessNow\',\'' + x[0] + '\')">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<div class="small mt6">' + Object.keys(f.goods).filter(function (k) { return f.goods[k] > 0; }).map(function (k) { return k + ' ' + f.goods[k]; }).join(' · ') + '</div>' +
      '<button class="btn wide mt6" onclick="A(\'farmSellAll\')">가진 것을 판다</button></div>' +
      '<div class="card"><h3>기록</h3>' + (Fx.log.length ? Fx.log.slice().reverse().map(function (l) { return '<div class="small mb6">' + l.day + '일째 · ' + l.text + '</div>'; }).join('') : '<div class="small">아직 없다</div>') + '</div>' +
      '<button class="btn wide mt10" onclick="A(\'farmRun30\')">30일 길러 보기</button>' +
      '<button class="btn wide mt6" onclick="A(\'farmRun90\')">90일 길러 보기</button>' +
      '<button class="btn ghost wide mt10" onclick="go(\'village\')">돌아간다</button>';
  };
  ACT.farmFieldNow = function () { var r = farmAddField(); toast(r.msg); render(); };
  ACT.farmPlantNow = function (i, c) { var r = farmPlant(i, c); toast(r.msg); render(); };
  ACT.farmWorkNow = function (i, w) { var r = farmWork(i, w); toast(r.msg); render(); };
  ACT.farmHarvestNow = function (i) { var r = farmHarvest(i); toast(r.msg); render(); };
  ACT.farmAnimalNow = function (k) { var r = farmAnimal(k); toast(r.msg); render(); };
  ACT.farmCareNow = function (id, w) { var r = farmCare(id, w); toast(r.msg); render(); };
  ACT.farmShowNow = function (id) { var r = farmShow(id); toast(r.msg); render(); };
  ACT.farmProcessNow = function (w) { var r = farmProcess(w); toast(r.msg); render(); };
  ACT.farmSellAll = function () {
    var f = F(), got = 0;
    Object.keys(f.goods).forEach(function (k) { if (f.goods[k] > 0) { var r = farmSell(k, f.goods[k]); if (r.ok) got += 1; } });
    toast('가진 것을 팔았다'); render();
  };
  ACT.farmRun30 = function () { var r = farmRun(30); modal('<h3>30일 뒤</h3><div class="small">밭 ' + r.after.fields + ' · 짐승 ' + r.after.animals + ' · 죽은 짐승 ' + r.after.dead + ' · 판 값 ' + r.after.sold + '</div><button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>'); render(); };
  ACT.farmRun90 = function () { var r = farmRun(90); modal('<h3>90일 뒤</h3><div class="small">밭 ' + r.after.fields + ' · 짐승 ' + r.after.animals + ' · 죽은 짐승 ' + r.after.dead + ' · 판 값 ' + r.after.sold + '</div><button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>'); render(); };
})();
