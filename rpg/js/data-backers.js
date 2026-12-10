/* ── 윗선: 납치·창관·밀수를 뒤에서 돕는 자들 ───────────────── */
(function () {
  var BACKERS = [
    { id: 'b1', role: '영주', name: '영주 덕만', place: 'village', vice: '돈', cut: 30, service: '단속을 눈감아 준다', how: '몫 봉투', expose: '장부와 봉투' },
    { id: 'b2', role: '경비대장', name: '경비대장 곤', place: 'domain', vice: '돈', cut: 20, service: '순찰을 돌리지 않는다', how: '술값으로 준다', expose: '순찰 기록' },
    { id: 'b3', role: '세리', name: '세리 복', place: 'port', vice: '가족이 인질', cut: 15, service: '세금을 낮춰 적는다', how: '장부를 고친다', expose: '장부 대조' },
    { id: 'b4', role: '항구 관리', name: '항구 관리 파도', place: 'port', vice: '돈', cut: 25, service: '배를 검사하지 않는다', how: '뱃삯에 섞는다', expose: '출항 기록' },
    { id: 'b5', role: '사제', name: '사제 담월', place: 'domain', vice: '신념', cut: 0, service: '이단으로 몰아 잡아들인다', how: '신전 재산을 거둔다', expose: '신전 장부' },
    { id: 'b6', role: '주교', name: '주교 하스', place: 'capital', vice: '권력', cut: 40, service: '파문을 미룬다', how: '봉헌으로 받는다', expose: '봉헌 장부' },
    { id: 'b7', role: '수도원장', name: '수도원장 노엘', place: 'peaks', vice: '겁', cut: 10, service: '피해자를 숨겨 준다', how: '기도원에 둔다', expose: '숨은 방' },
    { id: 'b8', role: '귀족가 집사', name: '집사 아셀', place: 'capital', vice: '돈', cut: 35, service: '귀족의 명령을 꾸민다', how: '하인 월급에 섞는다', expose: '하인 명부' },
    { id: 'b9', role: '궁정 관리', name: '궁정 관리 리온', place: 'capital', vice: '돈', cut: 50, service: '조사를 늦춘다', how: '문서를 묶어 둔다', expose: '문서 접수 장부' },
    { id: 'b10', role: '재판관', name: '재판관 엄', place: 'capital', vice: '돈', cut: 45, service: '죄를 다른 사람에게 덮어씌운다', how: '판결 값을 받는다', expose: '판결문 초안' },
    { id: 'b11', role: '군 장교', name: '장교 베른', place: 'fortress', vice: '가족이 인질', cut: 20, service: '군영 뒤 창관을 지켜 준다', how: '군수품으로 돌린다', expose: '군수 장부' },
    { id: 'b12', role: '태수', name: '태수 아르', place: 'capital', vice: '신념', cut: 0, service: '이단 색출을 명분으로 재산을 거둔다', how: '압수품을 판다', expose: '압수 목록' }
  ];
  window.BACKERS = BACKERS;
  window.backerInit = function () {
    if (!G.backer) G.backer = { ledgers: {}, witnesses: {}, exposed: {}, suppressed: 0, paid: 0 };
    var B = G.backer;
    if (!B.ledgers) B.ledgers = {};
    if (!B.witnesses) B.witnesses = {};
    if (!B.exposed) B.exposed = {};
    return B;
  };
  window.backerHere = function () { for (var i = 0; i < BACKERS.length; i++) if (BACKERS[i].place === G.place) return BACKERS[i]; return BACKERS[0]; };
  window.stealLedger = function (orgKind) {
    var B = backerInit();
    advance(2);
    if (chance(.55)) {
      var b = backerHere();
      B.ledgers[b.id] = { day: G.day, cut: b.cut, how: b.how, found: 1 };
      return { ok: true, msg: '장부를 찾았다 · ' + b.name + '의 몫 ' + b.cut + '금화 · ' + b.how, backer: b };
    }
    G.flags.wanted = 1;
    return { ok: false, msg: '장부를 찾지 못했고, 누가 나를 봤다' };
  };
  window.backerPay = function (id, amount) {
    var B = backerInit(), b = byId(BACKERS, id);
    if (!b) return { ok: false, msg: '그런 사람이 없다' };
    if (G.gold < amount) return { ok: false, msg: '금화가 모자란다' };
    gold(-amount); B.paid++;
    if (b.vice === '돈' && amount >= b.cut * 2) return { ok: true, msg: b.name + '이(가) 받았다 · ' + b.service };
    if (b.vice === '돈') return { ok: false, msg: b.name + '이(가) 적다며 돌려주지 않았다' };
    return { ok: false, msg: b.name + '은(는) 돈으로 움직이지 않는다 · ' + b.vice };
  };
  window.reportBacker = function (id, where) {
    var B = backerInit(), b = byId(BACKERS, id);
    if (!b) return { ok: false, msg: '그런 사람이 없다' };
    if (!B.ledgers[id]) return { ok: false, msg: '장부나 증거가 없다' };
    if (where === '같은 나라 재판소') {
      // 윗선과 엮인 재판관이 사건을 무마한다
      if (chance(.65)) { B.suppressed++; return { ok: false, msg: '사건이 무마되었다 · 재판관도 윗선과 엮여 있다', suppressed: 1 }; }
      return { ok: true, msg: '재판이 열렸다 · ' + b.name + '이(가) 조사를 받는다' };
    }
    if (where === '다른 왕국') {
      if (chance(.7)) { B.exposed[id] = G.day; return { ok: true, msg: '다른 왕국에 넘겼다 · 조사단이 왔다', cross: 1 }; }
      return { ok: false, msg: '다른 왕국이 움직이지 않는다' };
    }
    if (where === '다른 신전') {
      if (chance(.65)) { B.exposed[id] = G.day; return { ok: true, msg: '다른 신전이 조사에 나섰다', cross: 1 }; }
      return { ok: false, msg: '다른 신전이 입을 닫았다' };
    }
    if (where === '왕에게 직접') {
      if (chance(.5 + (G.rep['왕도'] || 0) / 300)) { B.exposed[id] = G.day; return { ok: true, msg: '왕이 직접 조사하게 했다' }; }
      G.flags.wanted = 1; return { ok: false, msg: '왕의 귀에 닿기 전에 누가 샜다 · 나를 찾는다' };
    }
    return { ok: false, msg: '그런 길이 없다' };
  };
  window.protectWitness = function (id) {
    var B = backerInit();
    if (G.gold < 30) return { ok: false, msg: '30금화가 모자란다' };
    gold(-30);
    if (chance(.7)) { B.witnesses[id] = 1; return { ok: true, msg: '증인을 안전한 곳에 숨겼다' }; }
    return { ok: false, msg: '증인이 사라졌다' };
  };
  window.blackmailBacker = function (id) {
    var B = backerInit(), b = byId(BACKERS, id);
    if (!B.ledgers[id]) return { ok: false, msg: '잡을 것이 없다' };
    if (b.vice === '겁') return { ok: true, msg: b.name + '이(가) 겁을 먹고 협조하겠다고 했다' };
    if (b.vice === '돈') { var money = 40 + rnd(60); gold(money); return { ok: true, msg: b.name + '이(가) 입을 막으려고 ' + money + '금화를 주었다' }; }
    G.flags.wanted = 1;
    return { ok: false, msg: b.name + '이(가) 나를 없애려 한다' };
  };
  window.backerFacts = function () {
    var B = backerInit();
    return { backers: BACKERS.length, ledgers: Object.keys(B.ledgers).length, suppressed: B.suppressed, exposed: Object.keys(B.exposed).length, witnesses: Object.keys(B.witnesses).length };
  };
})();
