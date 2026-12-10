/* ── 전장의 판단 충돌: 장수 vs 참모 ─────────────────────── */
(function () {
  var ISSUES = [
    { id: 'charge', name: '성을 어떻게 칠까', cmdr: '정면으로 밀어붙이자. 방패벽이면 버틴다', adv: '지구전으로 굶기자. 성 안에 물이 없다' },
    { id: 'flank', name: '어디로 돌까', cmdr: '측면으로 돌아 한 번에 끝내자', adv: '골짜기로 유인해 매복하자. 측면은 미끼다' },
    { id: 'river', name: '강을 어떻게 건널까', cmdr: '말로 먼저 건너 진형을 잡자', adv: '뗏목으로 밤에 나눠 건너자. 말은 나중이다' },
    { id: 'supply', name: '보급이 끊겼다', cmdr: '가까운 마을에서 거둬 오자', adv: '거두면 민심이 떠난다. 성을 버리고 물러서자' },
    { id: 'prisoner', name: '항복한 자들을 어떻게 할까', cmdr: '묶어 두고 몸값을 받자', adv: '풀어 주어 소문을 만들자. 성문이 열릴 것이다' }
  ];
  var REASONS = ['성격이 달라서', '출신이 달라서', '공을 다투어서', '과거의 원한 때문에', '상관에 대한 불만 때문에', '적과 내통하는 자가 있어서'];
  window.COUNCIL_ISSUES = ISSUES;
  window.councilInit = function () {
    if (!G.council) G.council = { n: 0, resolved: 0, wins: 0, ruins: 0, grudges: 0 };
    return G.council;
  };
  window.startCouncil = function (cmdrName, advName) {
    councilInit();
    var c = cmdrById(cmdrName) || COMMANDERS[0];
    var A = window.ADVISORS || [];
    var a = (advName && advisorById(advName)) || A[0];
    var issue = pick(ISSUES);
    var reason = pick(REASONS);
    G.council.cur = { cmdr: c.name, adv: a.name, issue: issue.id, reason: reason, name: issue.name, ctype: c.type, atype: a.type, day: G.day, done: 0 };
    return { ok: true, council: G.council.cur, lines: [
      '장수 ' + c.name + ': “' + issue.cmdr + '.”',
      '참모 ' + a.name + ': “아닙니다. ' + issue.adv + '.”',
      c.name + ': “네가 전장을 아나.”',
      a.name + ': “당신은 늘 그렇게 밀어붙이다 병사를 잃었습니다.”',
      '둘 사이가 ' + reason + ' 벌어졌다. 부하들이 편을 갈랐다.'
    ] };
  };
  window.councilOptions = function () {
    if (!G.council || !G.council.cur) return [];
    return [
      { k: 'cmdr', t: '장수의 손을 들어 준다' },
      { k: 'adv', t: '참모의 손을 들어 준다' },
      { k: 'mediate', t: '중재한다' },
      { k: 'self', t: '둘 다 물리고 내가 지휘한다' }
    ];
  };
  window.resolveCouncil = function (k) {
    var C = councilInit(), cur = C.cur;
    if (!cur || cur.done) return { ok: false, msg: '지금 갈등이 없다' };
    var c = cmdrById(cur.cmdr), a = (window.ADVISORS || []).filter(function (x) { return x.name === cur.adv; })[0];
    var size = 100, out = { choice: k, casualty: 0, win: false, mood: 0, lines: [] };
    if (k === 'cmdr') {
      var t = window.CMDR_TYPES[cur.ctype] || { casualty: 1, mood: 0 };
      out.win = chance(clamp(.55 + (c && c.trait === '병사를 아낀다' ? .05 : 0), .2, .8));
      out.casualty = Math.round(size * (out.win ? .1 : .24) * t.casualty);
      out.mood = t.mood;
      if (a) C.grudges++;
      out.lines.push('장수 ' + cur.cmdr + '이(가) 고개를 끄덕였다. 참모 ' + cur.adv + '은(는) 말없이 물러났다.');
      out.lines.push('진형은 ' + t.formation + '. 사상 ' + out.casualty + '명.');
      if (out.win) { out.lines.push('이겼다. 장수는 공을 자기 것으로 보고했다.'); } else { out.lines.push('밀렸다. 참모는 처음부터 반대했다고 말할 것이다.'); }
    } else if (k === 'adv') {
      var ap = a ? a.success : .6;
      out.win = chance(ap);
      out.casualty = Math.round(size * (out.win ? .06 : .16));
      out.mood = 1;
      C.grudges++;
      out.lines.push('참모 ' + cur.adv + '의 계획을 따랐다. 장수 ' + cur.cmdr + '은(는) 이를 갈았다.');
      out.lines.push('사상 ' + out.casualty + '명. ' + (out.win ? '계획이 맞아 성문이 열렸다.' : '계획이 어긋나 후퇴했다.'));
    } else if (k === 'mediate') {
      var ok = chance(clamp(.45 + (G.rep['왕도'] || 0) / 300 + G.level * .01, .2, .85));
      out.win = ok;
      out.casualty = Math.round(size * (ok ? .05 : .14));
      out.mood = 2;
      out.lines.push('나는 둘을 따로 불러 이야기했다. 장수는 물러서고 참모는 계획을 고쳤다.');
      if (ok) { out.lines.push('진형이 맞물렸다. 사상 ' + out.casualty + '명으로 이겼다.'); } else { out.lines.push('중재가 늦었다. 명령이 엇갈려 사상 ' + out.casualty + '명.'); }
    } else {
      out.win = chance(clamp(.4 + G.level * .02, .2, .8));
      out.casualty = Math.round(size * (out.win ? .07 : .2));
      out.mood = -1;
      C.grudges += 2;
      out.lines.push('나는 둘 다 물렸다. 부하들이 술렁였다.');
      out.lines.push((out.win ? '내 판단이 맞았다. 다만 둘 다 나를 원망한다.' : '내 판단이 틀렸다. 둘 다 그 말을 기다린다.') + ' 사상 ' + out.casualty + '명.');
    }
    cur.done = 1; C.resolved++;
    if (out.win) C.wins++;
    return { ok: true, out: out, msg: out.lines.join(' ') };
  };
  window.councilLeave = function () {
    var C = councilInit(), cur = C.cur;
    if (!cur || cur.done) return { ok: false, msg: '갈등이 없다' };
    cur.done = 1; C.ruins++;
    if (chance(.6)) {
      var cas = 40 + rnd(40);
      return { ok: true, ruin: 1, casualty: cas, msg: '갈등을 방치했다. 전투 중 명령이 엇갈려 부대가 무너졌다 · 사상 ' + cas + '명' };
    }
    return { ok: true, ruin: 0, msg: '갈등을 방치했다. 이번에는 둘이 각자 싸워 버텼다. 다음에는 모른다.' };
  };
  window.councilFacts = function () {
    var C = councilInit();
    return { issues: ISSUES.length, reasons: REASONS.length, started: C.n, resolved: C.resolved, wins: C.wins, ruins: C.ruins, grudges: C.grudges };
  };
})();
