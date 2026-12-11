/* ── 노비와 신분: 자녀는 평민, 가계는 잇지 않는다 ─────────────
   노비가 되는 길은 빚·전쟁 포로·범법 처벌뿐이다. 그 아이는 평민으로
   태어나고, 노비라는 신분이 가계의 시작이 되지 못한다. */
(function () {
  function J(n, k) { return window.josa ? josa(n, k) : n; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  var NAMES = ['돌이', '순이', '막동', '복녀', '덕수', '금례', '상돌', '옥분', '기철', '순임', '병구', '정례', '태식', '화심', '봉수'];
  var REASON = { debt: '빚을 갚지 못해', war: '전쟁에서 사로잡혀', crime: '범법의 벌로' };
  function B() {
    if (!G.bonds) G.bonds = { people: {}, seq: 0, births: [], freed: 0, log: [] };
    if (!G.bonds.people) G.bonds.people = {};
    if (!G.bonds.log) G.bonds.log = [];
    return G.bonds;
  }
  window.bondsInit = B;
  window.bondMake = function (reason) {
    var b = B(); reason = reason || pick(['debt', 'war', 'crime']);
    b.seq++;
    var id = 'b' + b.seq;
    b.people[id] = {
      id: id, name: pick(NAMES), age: 18 + rnd(40), reason: reason, status: '노비',
      surname: '', family: '', inheritance: 0, freed: 0, children: [],
      origin: pick(['북쪽 마을', '항구', '산골', '국경', '폐허 근처'])
    };
    b.log.push({ day: G.day, text: NAMES[0] + '이(가) ' + REASON[reason] + ' 노비가 되었다' });
    return { ok: true, msg: b.people[id].name + '이(가) ' + REASON[reason] + ' 노비가 되었다 · 성도 가계도 없다', id: id };
  };
  window.bondChild = function (id) {
    var b = B(), p = b.people[id];
    if (!p) return { ok: false, msg: '그런 사람이 없다' };
    b.seq++;
    var cid = 'b' + b.seq;
    var child = {
      id: cid, name: pick(NAMES), age: 0, reason: 'born', status: '평민', surname: '', family: '',
      inheritance: 1, freed: 0, children: [], parent: id, origin: p.origin,
      note: '노비의 아이로 태어났지만 신분은 평민이다'
    };
    b.people[cid] = child; p.children.push(cid); b.births.push({ day: G.day, parent: id, child: cid });
    b.log.push({ day: G.day, text: p.name + '의 아이 ' + child.name + '이(가) 평민으로 태어났다' });
    return { ok: true, msg: p.name + '의 아이 ' + child.name + '이(가) 평민으로 태어났다 · 노비 신분은 물려지지 않는다', child: child };
  };
  window.bondFree = function (id) {
    var b = B(), p = b.people[id];
    if (!p) return { ok: false, msg: '그런 사람이 없다' };
    if (p.status !== '노비') return { ok: false, msg: '이미 평민이다' };
    p.status = '평민'; p.freed = 1; p.freedDay = G.day; p.inheritance = 1; b.freed++;
    b.log.push({ day: G.day, text: p.name + '을(를) 풀어 평민이 되었다' });
    return { ok: true, msg: p.name + '을(를) 풀어 평민이 되었다 · 이후 낳는 아이도 평민이다', status: p.status };
  };
  window.bondLineage = function (id) {
    var b = B(), p = b.people[id]; if (!p) return { ok: false, msg: '그런 사람이 없다' };
    if (p.status === '노비') return { ok: true, msg: p.name + '은(는) 가계를 잇지 않는다 · 성을 물려주지 않고 가문 명부에도 오르지 않는다 · 상속 자리가 없다', lineage: 0 };
    return { ok: true, msg: p.name + '은(는) 평민이다 · 가계를 이을 수 있다', lineage: 1 };
  };
  window.bondCustom = function (kid) {
    var K = (window.KINGDOMS || []).filter(function (k) { return k.id === kid; })[0] || { form: '왕국', name: kid };
    var f = K.form;
    if (f === '제국') return { mode: '노비', text: '제국은 포로를 오래 노비로 쓴다 · 값이 싼 일손으로 본다' };
    if (f === '신정국가') return { mode: '노비', text: '신정국은 이교도를 노비로 두는 것을 당연히 여긴다' };
    if (f === '도시국가') return { mode: '몸값', text: '도시국가는 몸값을 받고 돌려보낸다' };
    if (f === '부족연맹') return { mode: '평민', text: '부족연맹은 포로를 받아들여 무리에 넣는다' };
    if (f === '연방') return { mode: '평민', text: '연방은 인구를 늘리려 포로를 평민으로 받는다' };
    return { mode: '노비', text: '왕국은 포로를 노비로 삼거나 몸값을 받는다' };
  };
  window.bondCapture = function (kid, choice) {
    var b = B(), C = bondCustom(kid);
    b.seq++; var id = 'b' + b.seq;
    var p = { id: id, name: pick(NAMES), age: 18 + rnd(40), reason: 'war', status: '노비', surname: '', family: '', inheritance: 0, freed: 0, children: [], origin: (window.relNameOf ? relNameOf(kid) : kid) + ' 출신' };
    if (choice === 'free') { p.status = '평민'; p.inheritance = 1; p.reason = 'war_free'; }
    b.people[id] = p;
    if (choice === 'free') { b.log.push({ day: G.day, text: p.name + '을(를) 평민으로 받아들였다' }); if (G.town && G.town.found) G.town.pop += 1; if (window.doDeed) doDeed('전쟁 포로를 평민으로 받아들였다', 1); return { ok: true, msg: p.name + '을(를) 평민으로 받아들였다 · 인구와 명성이 오르지만 일손은 느리다', custom: C, status: '평민' }; }
    b.log.push({ day: G.day, text: p.name + '을(를) 노비로 삼았다' }); if (window.doDeed) doDeed('전쟁 포로를 노비로 삼았다', 1);
    return { ok: true, msg: p.name + '을(를) 노비로 삼았다 · 공짜 일손이 늘지만 명성과 평민 반응이 나빠진다', custom: C, status: '노비' };
  };
  window.bondSentence = function (crime, kid, punishment) {
    var b = B(), C = bondCustom(kid), opt = ['벌금', '태형', '귀양', '노비', '참수'];
    if (opt.indexOf(punishment) < 0) return { ok: false, msg: '그런 벌은 없다' };
    if (punishment === '참수' && C.mode === '평민') return { ok: false, msg: '이 나라 법은 참수를 두지 않는다 · 노비형으로 낮춘다' };
    b.seq++; var id = 'b' + b.seq;
    if (punishment === '노비') { b.people[id] = { id: id, name: pick(NAMES), age: 18 + rnd(40), reason: 'crime', status: '노비', surname: '', family: '', inheritance: 0, freed: 0, children: [], origin: '재판정' }; b.log.push({ day: G.day, text: '죄인을 노비로 내렸다 · 참수 대신 살려 일을 거둔다' }); return { ok: true, msg: '죄인을 노비로 내렸다 · 참수 대신 살려 일을 거둔다', sentence: '노비' }; }
    if (punishment === '참수') return { ok: true, msg: '죄인을 참수했다 · 법은 무겁고 사람은 줄었다', sentence: '참수' };
    b.log.push({ day: G.day, text: '죄인에게 ' + punishment + '을(를) 내렸다' });
    return { ok: true, msg: '죄인에게 ' + J(punishment, '을') + ' 내렸다', sentence: punishment };
  };
  window.bondRansom = function (id) { if (G.gold < 60) return { ok: false, msg: '몸값 60금화가 모자란다' }; gold(-60); return bondFree(id); };
  window.bondMeritFree = function (id) { if ((G.level || 1) < 5) return { ok: false, msg: '공훈이 모자란다' }; return bondFree(id); };
  window.bondSelfSale = function () { var b = B(); b.seq++; var id = 'b' + b.seq; b.people[id] = { id: id, name: pick(NAMES), age: 18 + rnd(40), reason: 'self', status: '노비', surname: '', family: '', inheritance: 0, freed: 0, children: [], origin: '스스로 팔림' }; return { ok: true, msg: '스스로 몸을 팔아 노비가 된 사람이다' }; };
  window.bondFacts = function () {
    var b = B(), slaves = 0, commoners = 0, bornFree = 0;
    Object.keys(b.people).forEach(function (k) {
      var p = b.people[k];
      if (p.status === '노비') slaves++; else commoners++;
      if (p.reason === 'born') bornFree++;
    });
    return { people: Object.keys(b.people).length, slaves: slaves, commoners: commoners, bornFree: bornFree, freed: b.freed, births: b.births.length, log: b.log.slice(-6) };
  };

  function head(t) { return '<div class="pad"><div class="sechead"><span>' + t + '</span></div>'; }
  VIEWS.bonds = function (sc) {
    var b = B(), F = bondFacts();
    sc.innerHTML = head('노비와 신분') +
      '<div class="small">노비가 되는 길은 빚·전쟁 포로·범법 처벌뿐이다. 노비의 아이는 평민으로 태어나고, 노비 신분은 가계로 이어지지 않는다.</div>' +
      '<div class="card"><h3>' + F.people + '명 · 노비 ' + F.slaves + ' · 평민 ' + F.commoners + '</h3><div class="small">노비로 태어난 아이 ' + F.bornFree + '명 · 해방 ' + F.freed + '명 · 출생 ' + F.births + '건</div>' +
      '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'bondMakeNow\',\'debt\')">빚으로 노비</button><button class="btn sm" onclick="A(\'bondMakeNow\',\'war\')">전쟁 포로</button><button class="btn sm" onclick="A(\'bondMakeNow\',\'crime\')">범법 처벌</button></div>' +
      '<div class="sechead"><span>포로를 어떻게 할까</span></div><div class="grid2 mt6"><button class="btn sm" onclick="A(\'bondCaptureNow\',\'asis\',\'slave\')">노비로 삼는다</button><button class="btn sm" onclick="A(\'bondCaptureNow\',\'asis\',\'free\')">평민으로 받는다</button></div>' +
      '<div class="small mt6">제국·신정국은 노비, 도시국가는 몸값, 부족연맹·연방은 평민으로 받는다.</div>' +
      '<div class="sechead"><span>범법자의 벌</span></div><div class="grid3 mt6"><button class="btn sm" onclick="A(\'bondSentenceNow\',\'절도\',\'asis\',\'벌금\')">벌금</button><button class="btn sm" onclick="A(\'bondSentenceNow\',\'절도\',\'asis\',\'태형\')">태형</button><button class="btn sm" onclick="A(\'bondSentenceNow\',\'절도\',\'asis\',\'귀양\')">귀양</button><button class="btn sm" onclick="A(\'bondSentenceNow\',\'살인\',\'asis\',\'노비\')">노비형</button><button class="btn sm" onclick="A(\'bondSentenceNow\',\'살인\',\'asis\',\'참수\')">참수</button></div></div>' +
      Object.keys(b.people).map(function (k) {
        var p = b.people[k];
        return '<div class="card"><div class="row between"><h3>' + p.name + ' · ' + p.status + '</h3><span class="pill">' + (p.reason === 'born' ? '평민 출생' : REASON[p.reason] || p.reason) + '</span></div>' +
          '<div class="small">나이 ' + (p.age ? Math.round(p.age) + '세' : '갓 태어남') + ' · 태어난 곳 ' + p.origin + (p.parent ? ' · 부모 ' + (b.people[p.parent] || {}).name : '') + '</div>' +
          '<div class="small">성 ' + (p.surname || '없음') + ' · 가문 ' + (p.family || '없음') + ' · 상속 ' + (p.inheritance ? '있음' : '없음') + '</div>' +
          (p.note ? '<div class="small">' + p.note + '</div>' : '') +
          '<div class="grid3 mt6">' + (p.status === '노비' ? '<button class="btn sm" onclick="A(\'bondFreeNow\',\'' + p.id + '\')">풀어 준다</button><button class="btn sm" onclick="A(\'bondChildNow\',\'' + p.id + '\')">아이를 낳는다</button>' : '') + '<button class="btn sm" onclick="A(\'bondLineNow\',\'' + p.id + '\')">가계를 본다</button></div></div>';
      }).join('') +
      '<button class="btn ghost wide mt10" onclick="go(\'village\')">돌아간다</button>';
  };
  ACT.bondCaptureNow = function (kid, c) { var x = bondCapture(kid, c); toast(x.msg); render(); };
  ACT.bondSentenceNow = function (crime, kid, p) { var x = bondSentence(crime, kid, p); toast(x.msg); render(); };
  ACT.bondMakeNow = function (r) { var x = bondMake(r); toast(x.msg); render(); };
  ACT.bondChildNow = function (id) { var x = bondChild(id); toast(x.msg); render(); };
  ACT.bondFreeNow = function (id) { var x = bondFree(id); toast(x.msg); render(); };
  ACT.bondLineNow = function (id) { var x = bondLineage(id); modal('<h3>가계</h3><div class="small">' + x.msg + '</div><button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>'); };
})();
