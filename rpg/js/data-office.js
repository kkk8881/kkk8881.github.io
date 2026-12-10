/* ── 관리직(플레이어) · 감찰관 · 수사 ───────────────────── */
(function () {
  var OFFICES = [
    ['집사', 120, '하인을 부리고 살림을 본다', '하인 관리'], ['세리', 100, '세금을 걷어 영주에게 바친다', '징세'], ['회계관', 90, '장부를 맞춘다', '장부'], ['서기관', 80, '문서를 쓰고 보관한다', '문서'],
    ['영지 재판관', 140, '재판을 열고 판결한다', '재판'], ['집행관', 60, '벌을 집행한다', '집행'], ['창고지기', 50, '곡식을 세고 나눈다', '창고'],
    ['마구간 책임자', 55, '말과 수레를 맡는다', '마구간'], ['사냥터 관리인', 60, '사냥터와 밀렵을 맡는다', '사냥터'], ['성문 경비 책임자', 70, '문을 지키고 검문한다', '성문'],
    ['경비대장', 150, '순찰과 치안과 감옥을 맡는다', '치안'], ['사제', 0, '예배와 탄원을 맡는다', '신전'], ['치유사', 0, '병자를 돌본다', '치유'],
    ['대장장이', 0, '무기와 연장을 맡는다', '대장간'], ['농사 감독관', 70, '농노를 부리고 소출을 센다', '농사'], ['광산 관리', 90, '갱과 광부를 맡는다', '광산']
  ];
  window.OFFICES = OFFICES.map(function (o) { return { role: o[0], wage: o[1], work: o[2], duty: o[3] }; });
  window.officeInit = function () {
    if (!G.office) G.office = { held: {}, rep: 0, strikes: 0, removed: 0 };
    if (!G.office.held) G.office.held = {};
    return G.office;
  };
  window.officeApply = function (role) {
    var O = officeInit(), off = OFFICES.filter(function (x) { return x[0] === role; })[0];
    if (!off) return { ok: false, msg: '그런 자리가 없다' };
    if (O.held[role]) return { ok: false, msg: '이미 그 자리에 있다' };
    var ways = ['시험', '매수', '추천', '임명'];
    var way = pick(ways);
    var ok = way === '매수' ? (G.gold >= off[1] * 2) : way === '추천' ? (G.rep['마을'] > 5 || G.rep['왕도'] > 5) : chance(.5);
    if (!ok) return { ok: false, msg: role + ' 자리에 오르지 못했다 · ' + way };
    if (way === '매수') gold(-off[1] * 2);
    O.held[role] = { day: G.day, way: way, wage: off[1], strikes: 0, duty: off.duty };
    return { ok: true, msg: role + ' 자리에 올랐다 · ' + way + ' · 하는 일 ' + off.work, way: way };
  };
  window.officeAct = function (role, act) {
    var O = officeInit(), h = O.held[role];
    if (!h) return { ok: false, msg: '그 자리에 있지 않다' };
    if (role === '세리') {
      if (act === '걷기') { var tax = 30 + rnd(30); gold(tax); h.collected = (h.collected || 0) + tax; return { ok: true, msg: '세금 ' + tax + '금화를 걷었다 · 영주에게 바칠 몫이 있다' }; }
      if (act === '바치기') { var pay = Math.round((h.collected || 0) * .7); if (pay <= 0) return { ok: false, msg: '바칠 것이 없다' }; h.collected -= pay; G.rep['왕도'] = clamp((G.rep['왕도'] || 0) + 2, -100, 100); return { ok: true, msg: '영주에게 ' + pay + '금화를 바쳤다 · 신임이 올랐다' }; }
      if (act === '조작') { var take = 20 + rnd(20); h.stolen = (h.stolen || 0) + take; gold(take); h.strikes++; return { ok: true, msg: '장부를 조작해 ' + take + '금화를 착복했다 · 언젠가 드러난다' }; }
    }
    if (role === '집사') {
      if (act === '부리기') { advance(1); h.managed = (h.managed || 0) + 1; return { ok: true, msg: '하인들을 불러 일을 나눴다 · 살림이 돌아간다' }; }
      if (act === '축내기') { h.strikes++; gold(15); return { ok: true, msg: '살림 값에서 15금화를 뺐다 · 장부가 어긋난다' }; }
    }
    if (role === '영지 재판관') {
      if (act === '재판') { advance(1); if (chance(.7)) { G.rep['마을'] = clamp((G.rep['마을'] || 0) + 2, -100, 100); return { ok: true, msg: '재판을 열어 판결했다 · 사람들이 납득했다' }; } return { ok: false, msg: '판결에 불만이 나왔다' }; }
      if (act === '뇌물판결') { h.strikes++; gold(40); return { ok: true, msg: '뇌물을 받고 판결을 바꿨다 · 드러나면 파면된다' }; }
    }
    if (role === '경비대장') {
      if (act === '순찰') { advance(1); G.rep['마을'] = clamp((G.rep['마을'] || 0) + 2, -100, 100); return { ok: true, msg: '순찰을 돌았다 · 치안이 올랐다' }; }
      if (act === '뇌물') { h.strikes++; gold(25); return { ok: true, msg: '뇌물을 받고 눈감아 주었다 · 드러나면 파면된다' }; }
    }
    if (role === '광산 관리') {
      if (act === '광부') { advance(1); return { ok: true, msg: '광부를 갱에 들여보냈다 · 광물이 쌓인다' }; }
      if (act === '축내기') { h.strikes++; gold(20); return { ok: true, msg: '광물을 빼돌렸다 · 장부가 어긋난다' }; }
    }
    if (role === '창고지기') {
      if (act === '세기') { advance(1); return { ok: true, msg: '곡식을 세어 장부에 적었다' }; }
      if (act === '축내기') { h.strikes++; gold(18); return { ok: true, msg: '곡식 자루를 뺐다 · 장부가 어긋난다' }; }
    }
    return { ok: true, msg: role + '의 일을 했다' };
  };
  window.officeCheck = function () {
    var O = officeInit(), fired = [];
    Object.keys(O.held).forEach(function (role) {
      var h = O.held[role];
      if (h.strikes >= 2 && chance(.5)) { delete O.held[role]; O.removed++; fired.push(role); }
    });
    return { fired: fired, removed: O.removed };
  };
  /* 감찰관과 수사 */
  var INVEST = [
    { id: 'iv1', name: '왕의 조사관 서한', kind: '왕의 조사관', trait: '청렴하다', power: '영주도 체포할 수 있다', method: '장부 대조와 심문', wallet: 200 },
    { id: 'iv2', name: '관청 감찰관 막', kind: '관청 감찰관', trait: '실적을 위해 아무나 잡는다', power: '관리만 체포한다', method: '잠복과 고발', wallet: 120 },
    { id: 'iv3', name: '재판소 수사관 은', kind: '수사관', trait: '정의에 미쳤다', power: '재판소 영장이 있다', method: '증인 심문', wallet: 150 },
    { id: 'iv4', name: '경비대 수사 담당 철', kind: '경비대 수사', trait: '뇌물로 눈감는다', power: '체포와 압수', method: '현장 급습', wallet: 90 },
    { id: 'iv5', name: '이단 심문관 하스', kind: '신전 심문관', trait: '신념에 차 있다', power: '이단을 잡아 심문한다', method: '고문과 기록', wallet: 180 },
    { id: 'iv6', name: '길드 감찰 마르', kind: '길드 감찰', trait: '셈에 밝다', power: '길드원만 조사한다', method: '장부와 셈', wallet: 110 },
    { id: 'iv7', name: '사설 추적꾼 밤', kind: '추적꾼', trait: '값만 받으면 움직인다', power: '권한은 없지만 빠르다', method: '소문과 발자국', wallet: 70 },
    { id: 'iv8', name: '정보상 까치', kind: '정보상', trait: '입이 가볍다', power: '정보만 판다', method: '거리 소문', wallet: 60 }
  ];
  window.INVESTIGATORS = INVEST;
  window.investInit = function () {
    if (!G.invest) G.invest = { cases: {}, found: {}, playerCase: null, chased: 0 };
    if (!G.invest.cases) G.invest.cases = {};
    return G.invest;
  };
  window.handCase = function (ivId, caseId) {
    var I = investInit(), iv = byId(INVEST, ivId);
    if (!iv) return { ok: false, msg: '그런 사람이 없다' };
    advance(1);
    var ok = chance(iv.trait === '청렴하다' ? .7 : iv.trait === '뇌물로 눈감는다' ? .3 : .5);
    if (ok) { var c = (G.crime && G.crime.cases[caseId]) || null; if (c && !c.done) { c.done = 1; if (G.crime) G.crime.rescued++; } return { ok: true, msg: iv.name + '이(가) 단서를 쫓아 용의자를 잡았다', solved: 1 }; }
    return { ok: false, msg: iv.name + '이(가) 사건을 접수만 하고 움직이지 않는다' };
  };
  window.playerInvestigate = function () {
    var I = investInit();
    I.playerCase = I.playerCase || { clues: [], day: G.day, closed: 0 };
    advance(2);
    var clue = pick(['장부', '봉투', '증언', '시체', '실종자 명부']);
    I.playerCase.clues.push(clue);
    if (I.playerCase.clues.length >= 3 && chance(.6)) { I.playerCase.closed = 1; G.rep['왕도'] = clamp((G.rep['왕도'] || 0) + 5, -100, 100); return { ok: true, msg: '단서 세 개를 맞춰 사건을 풀었다 · 명성이 올랐다', clues: I.playerCase.clues }; }
    return { ok: true, msg: '단서 · ' + clue, clues: I.playerCase.clues };
  };
  window.becomeInvestigator = function (ivId) {
    var I = investInit();
    if (G.gold < 100) return { ok: false, msg: '임명 값 100금화가 모자란다' };
    gold(-100); I.playerCase = { clues: [], day: G.day, closed: 0, office: ivId };
    return { ok: true, msg: '감찰관 자리에 올랐다 · 사건을 맡을 수 있다' };
  };
  window.investigatePlayer = function () {
    var I = investInit();
    var dirty = (G.flags.wanted ? 2 : 0) + (window.backerFacts ? backerFacts().ledgers : 0) + (G.office ? Object.keys(G.office.held).filter(function (r) { return (G.office.held[r].strikes || 0) >= 2; }).length : 0);
    if (dirty >= 2 && chance(.5)) { I.chased++; G.flags.chased = 1; return { ok: true, msg: '감찰관이 내 뒤를 캔다 · 행적이 더러웠다' }; }
    return { ok: false, msg: '아직 나를 쫓지 않는다' };
  };
  window.investFacts = function () {
    var I = investInit();
    return { investigators: INVEST.length, cases: Object.keys(I.cases).length, playerClues: (I.playerCase ? I.playerCase.clues.length : 0), chased: I.chased, offices: (G.office ? Object.keys(G.office.held).length : 0) };
  };
})();
