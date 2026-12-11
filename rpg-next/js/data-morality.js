/* ── 선과 악: 어느 쪽으로 살아도 된다 ─────────────────────
   게임은 도덕을 강요하지 않는다. 보탬이 되는 일과 악당의 일이 똑같이
   굴러가고, 세상과 사람이 그 결과를 실제로 기억한다. */
(function () {
  function J(n, k) { return window.josa ? josa(n, k) : n; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function chance(p) { return Math.random() < p; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  window.moralInit = function () {
    if (!G.moral) G.moral = { good: 0, evil: 0, wanted: 0, bounty: 0, deeds: [], consequences: [], redeemed: 0, fallen: 0, misunderstood: 0, witnesses: {}, day: 0 };
    if (!G.moral.deeds) G.moral.deeds = [];
    if (!G.moral.consequences) G.moral.consequences = [];
    return G.moral;
  };
  window.moralName = function () {
    var m = moralInit();
    if (m.evil >= 30 && m.good >= 30) return '이름이 갈린 자';
    if (m.evil >= 30) return '악당';
    if (m.good >= 30) return '선인';
    if (m.good > m.evil + 10) return '선한 편';
    if (m.evil > m.good + 10) return '악한 편';
    return '중간';
  };
  window.moralPrice = function () {
    var m = moralInit();
    if (m.evil >= 30) return { mul: 1.3, note: '악당이라 값을 더 부르거나 팔지 않는다' };
    if (m.good >= 30) return { mul: .9, note: '선인이라 값을 깎아 준다' };
    return { mul: 1, note: '보통 값을 부른다' };
  };
  window.moralAttitude = function (n) {
    var m = moralInit(), aff = window.npcTalkDeep ? 0 : 0;
    if (m.evil >= 40) return { tone: '두려움', text: '사람들이 눈을 피하고 아이를 안고 집으로 들어간다' };
    if (m.evil >= 20) return { tone: '경계', text: '경비병이 따라오고 상인은 값을 더 부른다' };
    if (m.good >= 40) return { tone: '신임', text: '사람들이 길을 비켜 주고 이름을 부른다' };
    return { tone: '보통', text: '낯선 사람을 대하듯 한다' };
  };

  function placeOf(place) { return window.lifePlace ? lifePlace(place || G.place) : null; }
  function record(kind, text, extra) {
    var m = moralInit();
    var d = { day: G.day, kind: kind, text: text };
    if (extra) for (var k in extra) d[k] = extra[k];
    m.deeds.push(d); m.deeds = m.deeds.slice(-60);
    if (window.doDeed) doDeed(text, kind === '악' ? 2 : 1);
    if (window.queueRumor) queueRumor(text, kind === '악' ? 2 : 1, { from: G.name });
    return d;
  }
  window.moralAct = function (kind, opt) {
    var m = moralInit(), p = placeOf(opt && opt.place);
    opt = opt || {};
    if (kind === 'feed') {
      if (G.gold < 25) return { ok: false, msg: '금화가 모자란다' };
      gold(-25); if (p) { p.food += 18; p.mood = clamp(p.mood + 5, 0, 100); p.prices = clamp(p.prices - 2, 80, 220); }
      m.good += 5; record('선', '굶는 사람들에게 곡식을 나눠 주었다');
      return { ok: true, msg: '곡식을 나눠 주었다 · 사람들이 이름을 외운다', good: m.good };
    }
    if (kind === 'heal') {
      if (G.gold < 30) return { ok: false, msg: '금화가 모자란다' };
      gold(-30); if (p) { p.sick = Math.max(0, p.sick - 4); p.mood = clamp(p.mood + 4, 0, 100); }
      m.good += 6; record('선', '병든 사람을 치료했다');
      return { ok: true, msg: '병든 사람을 치료했다 · 장례가 줄었다', good: m.good };
    }
    if (kind === 'bandits') {
      var win = Math.random() < clamp(.45 + (G.level || 1) * .02, .3, .8);
      advance(2);
      if (win) { if (p) p.mood = clamp(p.mood + 7, 0, 100); m.good += 8; record('선', '도적을 쫓아 밤길을 지켰다'); return { ok: true, msg: '도적을 쫓았다 · 밤길이 조금 밝아졌다', good: m.good }; }
      G.hp = Math.max(1, G.hp - 6);
      return { ok: false, msg: '도적에게 당했다 · 다쳤다' };
    }
    if (kind === 'bridge') {
      if (G.gold < 80) return { ok: false, msg: '금화가 모자란다' };
      gold(-80); if (p) { p.prices = clamp(p.prices - 6, 80, 220); p.mood = clamp(p.mood + 4, 0, 100); }
      m.good += 10; record('선', '다리를 놓아 길을 이었다');
      return { ok: true, msg: '다리를 놓았다 · 값이 내리고 장이 커진다', good: m.good };
    }
    if (kind === 'raid') {
      var gain = 30 + rnd(50); gold(gain);
      if (p) { p.food = Math.max(0, p.food - 12); p.mood = clamp(p.mood - 8, 0, 100); p.houses = Math.max(3, p.houses - 1); }
      m.evil += 8; m.wanted = clamp(m.wanted + 1, 0, 5); m.bounty += 20;
      record('악', '마을을 습격해 곡식과 돈을 빼앗았다', { place: G.place });
      m.consequences.push({ day: G.day, text: '빼앗긴 집에 빚이 남았다', kind: '빚' });
      return { ok: true, msg: '습격해 ' + gain + '금화를 얻었다 · 현상금 ' + m.bounty, evil: m.evil, bounty: m.bounty };
    }
    if (kind === 'burn') {
      if (p) { p.houses = Math.max(2, p.houses - 2); p.pop = Math.max(10, p.pop - 4); p.mood = clamp(p.mood - 20, 0, 100); p.graves += 1; }
      m.evil += 20; m.wanted = clamp(m.wanted + 2, 0, 5); m.bounty += 50;
      record('악', '마을에 불을 질렀다', { place: G.place });
      m.consequences.push({ day: G.day, text: '불에 집을 잃은 가족이 거리로 나왔다', kind: '가족' });
      return { ok: true, msg: '마을에 불을 질렀다 · 집과 사람이 탔다 · 현상금 ' + m.bounty, evil: m.evil };
    }
    if (kind === 'sell') {
      var wage = 60 + rnd(60); gold(wage);
      if (p) p.pop = Math.max(10, p.pop - 2);
      m.evil += 15; m.wanted = clamp(m.wanted + 1, 0, 5); m.bounty += 35;
      record('악', '사람을 사고팔았다', { place: G.place });
      m.consequences.push({ day: G.day, text: '팔려 간 사람의 가족이 이름을 부르며 찾아다닌다', kind: '가족' });
      return { ok: true, msg: '사람을 넘겨 ' + wage + '금화를 받았다 · 이름이 소문에 올랐다', evil: m.evil };
    }
    if (kind === 'betray') {
      m.evil += 12; m.bounty += 25; m.wanted = clamp(m.wanted + 1, 0, 5);
      record('악', '믿는 이의 셈을 배신했다');
      if (G.guilds && G.guilds.join) { G.guilds.join = null; }
      m.consequences.push({ day: G.day, text: '배신으로 길드와 신용을 잃었다', kind: '신용' });
      return { ok: true, msg: '배신했다 · 신용이 무너지고 길드에서 쫓겨났다', evil: m.evil };
    }
    if (kind === 'killLord') {
      if ((G.level || 1) < 10) return { ok: false, msg: '아직 영주를 상대할 힘이 없다 (10단계 필요)' };
      m.evil += 25; m.bounty += 80; m.wanted = clamp(m.wanted + 3, 0, 5);
      if (window.devCity) { var d = devCity('c' + (G.day % 20)); if (d) { d.lord.name = '새 영주'; d.order = clamp(d.order - 20, 0, 100); d.mood = clamp(d.mood - 15, 0, 100); } }
      record('악', '영주를 죽였다', { place: G.place });
      m.consequences.push({ day: G.day, text: '영주가 죽어 그 땅에 사병이 들어왔다', kind: '전쟁' });
      return { ok: true, msg: '영주를 죽였다 · 현상금 ' + m.bounty + ' · 사병이 쫓아온다', evil: m.evil };
    }
    if (kind === 'inform') {
      m.evil += 10; m.bounty += 15;
      record('악', '숨은 마을을 관청에 고했다');
      if (G.hidden && G.hidden.met) {
        var id = Object.keys(G.hidden.met)[0];
        if (id && window.hiddenExpose) { G.hidden.active = id; hiddenExpose('tell'); }
      }
      m.consequences.push({ day: G.day, text: '고발로 마을 사람들이 쫓겨났다', kind: '마을' });
      return { ok: true, msg: '숨은 마을을 고했다 · 관청이 움직인다', evil: m.evil };
    }
    return { ok: false, msg: '그런 일은 없다' };
  };
  window.moralRedeem = function () {
    var m = moralInit();
    if (m.evil < 10) return { ok: false, msg: '되돌릴 악이 없다' };
    if (m.good < m.evil) return { ok: false, msg: '아직 선한 일이 모자란다 · 악보다 선이 많아야 한다' };
    m.redeemed = 1; m.wanted = Math.max(0, m.wanted - 2); m.bounty = Math.floor(m.bounty * .6);
    record('선', '지난 잘못을 갚으며 회개했다');
    return { ok: true, msg: '회개했다 · 수배가 풀리고 현상금이 줄었다 · 다만 scars는 남는다', wanted: m.wanted };
  };
  window.moralClearName = function () {
    var m = moralInit();
    if (G.gold < 100) return { ok: false, msg: '금화가 모자란다' };
    gold(-100); m.misunderstood = 1; m.bounty = Math.floor(m.bounty * .5); m.wanted = Math.max(0, m.wanted - 1);
    record('선', '누명을 벗기려 사방에 사정했다');
    return { ok: true, msg: '누명을 벗기 시작했다 · 모든 이가 믿지는 않는다' };
  };
  window.moralFall = function () {
    var m = moralInit();
    if (m.good < 10) return { ok: false, msg: '떨어질 만큼 선하지 않다' };
    m.fallen = 1;
    record('악', '선하던 이름을 버리고 악한 길로 들어섰다');
    return { ok: true, msg: '선하던 이름을 버렸다 · 사람들이 배신감을 품는다' };
  };
  window.moralDay = function () {
    var m = moralInit(); m.day = G.day;
    if (m.wanted > 0 && chance(.12)) {
      if (window.devCity) { var d = devCity('c' + (G.day % 20)); if (d) d.order = clamp(d.order + 2, 0, 100); }
    }
    return [];
  };
  window.moralFacts = function () {
    var m = moralInit();
    return { good: m.good, evil: m.evil, name: moralName(), wanted: m.wanted, bounty: m.bounty, redeemed: m.redeemed, fallen: m.fallen, misunderstood: m.misunderstood, deeds: m.deeds.slice(-6), consequences: m.consequences.slice(-6), price: moralPrice(), attitude: moralAttitude() };
  };

  /* 화면 */
  function head(t) { return '<div class="pad"><div class="sechead"><span>' + t + '</span></div>'; }
  VIEWS.moral = function (sc) {
    var F = moralFacts();
    sc.innerHTML = head('어떻게 살 것인가') +
      '<div class="small">게임은 도덕을 강요하지 않는다. 보탬이 되는 길과 악당의 길이 똑같이 굴러가고, 세상이 그 결과를 기억한다.</div>' +
      '<div class="card"><div class="row between"><h3>' + F.name + '</h3><span class="pill ' + (F.evil >= 30 ? 'hot' : F.good >= 30 ? 'ok' : '') + '">선 ' + F.good + ' · 악 ' + F.evil + '</span></div>' +
      '<div class="small">수배 ' + F.wanted + '단계 · 현상금 ' + F.bounty + '금화 · ' + F.attitude.tone + ' · ' + F.attitude.text + '</div>' +
      '<div class="small">값 · ' + F.price.note + ' (정가의 ' + Math.round(F.price.mul * 100) + '%)</div></div>' +
      '<div class="sechead"><span>보탬이 되는 길</span></div>' +
      '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'moralDo\',\'feed\')">곡식을 나눈다 (25)</button><button class="btn sm" onclick="A(\'moralDo\',\'heal\')">병자를 치료한다 (30)</button><button class="btn sm" onclick="A(\'moralDo\',\'bandits\')">도적을 쫓는다</button><button class="btn sm" onclick="A(\'moralDo\',\'bridge\')">다리를 놓는다 (80)</button></div>' +
      '<div class="sechead"><span>악당의 길</span></div>' +
      '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'moralDo\',\'raid\')">마을을 습격한다</button><button class="btn sm" onclick="A(\'moralDo\',\'burn\')">마을에 불을 낸다</button><button class="btn sm" onclick="A(\'moralDo\',\'sell\')">사람을 판다</button><button class="btn sm" onclick="A(\'moralDo\',\'betray\')">믿는 이를 배신한다</button><button class="btn sm" onclick="A(\'moralDo\',\'killLord\')">영주를 죽인다</button><button class="btn sm" onclick="A(\'moralDo\',\'inform\')">숨은 마을을 고한다</button></div>' +
      '<div class="card"><h3>중간과 전환</h3><div class="grid3 mt6"><button class="btn sm" onclick="A(\'moralRedeemNow\')">회개한다</button><button class="btn sm" onclick="A(\'moralFallNow\')">타락한다</button><button class="btn sm" onclick="A(\'moralClearNow\')">누명을 벗는다 (100)</button></div></div>' +
      '<div class="card"><h3>내가 남긴 것</h3>' + (F.deeds.length ? F.deeds.slice().reverse().map(function (d) { return '<div class="small mb6">' + d.day + '일째 · [' + d.kind + '] ' + d.text + '</div>'; }).join('') : '<div class="small">아직 아무것도 남기지 않았다</div>') +
      (F.consequences.length ? '<div class="sechead"><span>남에게 남은 것</span></div>' + F.consequences.slice().reverse().map(function (c) { return '<div class="small mb6">' + c.day + '일째 · ' + c.text + '</div>'; }).join('') : '') + '</div>' +
      '<button class="btn ghost wide mt10" onclick="go(\'village\')">돌아간다</button>';
  };
  ACT.moralDo = function (k) { var r = moralAct(k); toast(r.msg); render(); };
  ACT.moralRedeemNow = function () { var r = moralRedeem(); toast(r.msg); render(); };
  ACT.moralFallNow = function () { var r = moralFall(); toast(r.msg); render(); };
  ACT.moralClearNow = function () { var r = moralClearName(); toast(r.msg); render(); };
})();
