/* ── 군사 참모: 유형·사람·조언·파벌 ─────────────────────── */
(function () {
  var TYPES = [
    ['책략', '계략과 함정과 이중첩자를 짠다'], ['지형', '지도와 길과 매복지를 고른다'], ['보급', '식량과 말과 수레와 겨울을 대비한다'],
    ['첩보', '정보와 소문과 밀사와 매수를 맡는다'], ['훈련', '신병과 진형과 사기를 맡는다'], ['공성', '공성병기와 성벽과 기계를 맡는다'],
    ['외교', '동맹과 협상과 인질을 맡는다'], ['기록', '병력 장부와 전후 처리를 맡는다']
  ];
  window.ADVISOR_TYPES = TYPES.map(function (t) { return { name: t[0], work: t[1] }; });
  var PEOPLE = [
    { name: '참모 은하', type: '책략', trait: '충직하다', from: '몰락 귀족', habit: '지도 가장자리에 글을 쓴다', plan: '적의 보급로를 끊고 성문을 열게 한다', success: .68, cost: 20 },
    { name: '참모 마루', type: '지형', trait: '직언하다 미움받는다', from: '산지 사냥꾼', habit: '손으로 땅을 그린다', plan: '좁은 골짜기로 유인해 매복한다', success: .6, cost: 15 },
    { name: '참모 베카', type: '보급', trait: '겁이 많다', from: '서기관', habit: '곡식 자루를 만진다', plan: '성을 오래 둘러싸 굶긴다', success: .55, cost: 40 },
    { name: '참모 시온', type: '첩보', trait: '자기 공을 챙긴다', from: '냉전 병사', habit: '편지를 접어 숨긴다', plan: '적 장수를 매수해 진형을 흐트러뜨린다', success: .62, cost: 60 },
    { name: '참모 한', type: '훈련', trait: '충직하다', from: '훈련 교관', habit: '호루라기를 만지작거린다', plan: '신병을 앞세우고 정예를 뒤에 둔다', success: .5, cost: 5 },
    { name: '참모 도담', type: '공성', trait: '말을 더럽게 한다', from: '석공', habit: '벽을 두드린다', plan: '성벽 아래를 파서 무너뜨린다', success: .58, cost: 45 },
    { name: '참모 리아', type: '외교', trait: '여성 참모라 무시받는다', from: '상단 딸', habit: '상대의 손을 본다', plan: '적의 동맹을 떼어내 고립시킨다', success: .65, cost: 30 },
    { name: '참모 탄', type: '기록', trait: '술에 빠진 천재', from: '수도사', habit: '장부에 술잔을 놓는다', plan: '적의 병력 장부를 위조해 우리를 크게 보인다', success: .52, cost: 10 },
    { name: '참모 율', type: '책략', trait: '적과 내통한다', from: '떠돌이', habit: '밤에 밖에 나간다', plan: '거짓 후퇴로 적을 끌어낸다', success: .4, cost: 15, leak: 1 },
    { name: '참모 봄', type: '지형', trait: '충직하다', from: '목동', habit: '풀을 뜯어 본다', plan: '강을 건너는 적을 중류에서 끊는다', success: .63, cost: 20 },
    { name: '참모 곤', type: '보급', trait: '자기 공을 챙긴다', from: '장삿꾼', habit: '주머니를 두드린다', plan: '곡식을 비싸게 사서 오래 버틴다', success: .48, cost: 70 },
    { name: '참모 별', type: '첩보', trait: '겁이 많다', from: '정보상', habit: '귀를 기울인다', plan: '소문을 퍼뜨려 적을 흔든다', success: .57, cost: 25 }
  ];
  window.ADVISORS = PEOPLE;
  window.advisorInit = function () {
    if (!G.adv2) G.adv2 = { plans: 0, taken: 0, leaked: 0 };
    return G.adv2;
  };
  window.advisorById = function (name) { for (var i = 0; i < PEOPLE.length; i++) if (PEOPLE[i].name === name) return PEOPLE[i]; return null; };
  window.advisorPlans = function () {
    advisorInit();
    return PEOPLE.slice(0, 8).map(function (a) {
      return { name: a.name, type: a.type, plan: a.plan, success: a.success, cost: a.cost, trait: a.trait };
    });
  };
  window.takePlan = function (name) {
    var A = advisorInit(), a = advisorById(name);
    if (!a) return { ok: false, msg: '그런 참모가 없다' };
    if (G.gold < a.cost) return { ok: false, msg: '값 ' + a.cost + '금화가 모자란다' };
    gold(-a.cost); A.taken++; A.plans++;
    advance(1);
    if (a.leak && chance(.45)) { A.leaked++; return { ok: false, msg: '계획이 새어 나갔다 · 적이 미리 알고 기다린다', leaked: 1 }; }
    var ok = chance(a.success);
    if (ok) { G.rep['왕도'] = clamp((G.rep['왕도'] || 0) + 2, -100, 100); return { ok: true, msg: a.name + '의 계획 · ' + a.plan + ' · 성공했다', planSuccess: 1 }; }
    return { ok: false, msg: a.name + '의 계획 · ' + a.plan + ' · 어긋났다', planSuccess: 0 };
  };
  window.advisorClash = function () {
    var A = advisorInit();
    var a = pick(PEOPLE), b = pick(PEOPLE);
    if (a.name === b.name) b = PEOPLE[(PEOPLE.indexOf(a) + 1) % PEOPLE.length];
    return { ok: true, msg: a.name + '이(가) ' + b.name + '을(를) 모함한다 · 파벌이 갈렸다', feud: a.name + '|' + b.name };
  };
  window.advisorBetray = function (name) {
    var A = advisorInit(), a = advisorById(name);
    if (!a) return { ok: false, msg: '그런 참모가 없다' };
    if (a.trait === '충직하다') return { ok: false, msg: a.name + '은(는) 배신하지 않는다' };
    if (a.leak || chance(.3)) { A.leaked++; return { ok: true, msg: a.name + '이(가) 계획서를 적에게 넘겼다 · 계획이 샜다', leaked: 1 }; }
    return { ok: false, msg: '아직 조짐이 없다' };
  };
  window.advisorFacts = function () {
    advisorInit();
    var types = {}; PEOPLE.forEach(function (p) { types[p.type] = (types[p.type] || 0) + 1; });
    return { advisors: PEOPLE.length, types: Object.keys(types).length, taken: G.adv2.taken, leaked: G.adv2.leaked };
  };
})();
