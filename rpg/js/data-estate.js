/* ── 영지 관리: 집사·세리·재판관·감독관 ─────────────────── */
(function () {
  var ROLES = [
    ['집사', '살림과 사람을 총괄한다', 40], ['세리', '세금을 걷는다', 25], ['회계관', '장부를 쓴다', 20], ['서기관', '문서를 쓴다', 18],
    ['재판관', '영지 재판을 연다', 30], ['집행관', '벌을 집행한다', 15], ['창고지기', '곡식을 세고 나눈다', 12], ['마구간 책임자', '말과 수레를 맡는다', 14],
    ['사냥터 관리인', '사냥터와 밀렵을 맡는다', 16], ['성문 경비 책임자', '문을 지킨다', 18], ['영지 경비대장', '순찰과 치안', 22], ['농사 감독관', '농노를 부린다', 20],
    ['대장간 책임자', '무기와 연장을 맡는다', 20], ['광산 관리', '갱과 광부를 맡는다', 26], ['숲 관리', '벌목과 사냥을 맡는다', 18]
  ];
  var NAMES = ['막쇠', '덕구', '순보', '재만', '옥란', '성칠', '두한', '금동', '만석', '복래', '철웅', '상길', '영달', '보현', '태웅'];
  var TRAIT = ['충직하다', '뇌물을 받는다', '영주 몰래 축낸다', '농노 편에 선다', '겁이 많다', '욕심이 많다', '원칙을 지킨다', '말이 없다'];
  window.ESTATE_ROLES = ROLES;
  window.estateInit = function () {
    if (!G.estate) G.estate = { staff: {}, office: null, caught: 0 };
    var E = G.estate;
    if (!E.staff) E.staff = {};
    if (!Object.keys(E.staff).length) {
      ROLES.forEach(function (r, i) {
        E.staff[r[0]] = { role: r[0], name: NAMES[i % NAMES.length] + (i > 14 ? ' 둘째' : ''), what: r[1], wage: r[2], trait: TRAIT[i % TRAIT.length], wallet: 20 + rnd(80), loyal: 30 + rnd(60), secret: pick(['장부에 없는 곡식이 있다', '영주에게 빚이 있다', '농노 아이를 숨겨 키운다', '뇌물 봉투를 받았다', '영주를 모함할 편지를 썼다']), met: 0 };
      });
    }
    return E;
  };
  window.estateStaff = function () { estateInit(); return ROLES.map(function (r) { return G.estate.staff[r[0]]; }); };
  window.estateTalk = function (role) {
    var E = estateInit(), s = E.staff[role];
    if (!s) return { ok: false, msg: '그런 관리가 없다' };
    s.met++;
    var line = s.name + ': “' + (s.trait === '충직하다' ? '영지 일은 제게 맡기시오.' : s.trait === '뇌물을 받는다' ? '요즘 값이 오르지 않았소?' : s.trait === '영주 몰래 축낸다' ? '장부는 제가 보관하오.' : s.trait === '농노 편에 선다' ? '사람이 먼저요.' : s.trait === '겁이 많다' ? '저는 아는 게 없소.' : s.trait === '욕심이 많다' ? '제 몫도 있어야지요.' : s.trait === '원칙을 지킨다' ? '법대로 하겠소.' : '…') + '”';
    if (s.met >= 2) line += ' · ' + s.what + ' · 형편 ' + (s.wallet > 100 ? '넉넉함' : s.wallet > 40 ? '보통' : '쪼들림');
    return { ok: true, msg: line, staff: s };
  };
  window.estateBribe = function (role, amount) {
    var E = estateInit(), s = E.staff[role];
    if (!s) return { ok: false, msg: '없는 관리' };
    if (G.gold < amount) return { ok: false, msg: '금화가 모자란다' };
    gold(-amount); s.wallet += amount;
    if (s.trait === '원칙을 지킨다') return { ok: false, msg: s.name + '이(가) 돈을 돌려주지 않고 신고했다' };
    s.loyal = clamp(s.loyal + 10, 0, 100);
    E.taxCut = (E.taxCut || 0) + 1;
    return { ok: true, msg: s.name + '이(가) 세금을 조금 덜 적겠다고 했다 · 세금이 줄었다', taxDown: 1 };
  };
  window.estateEmbezzle = function (role) {
    var E = estateInit(), s = E.staff[role];
    if (!s) return { ok: false, msg: '없는 관리' };
    if (s.trait === '충직하다' || s.trait === '원칙을 지킨다') return { ok: false, msg: s.name + '은(는) 축내지 않는다' };
    s.wallet += 30; s.fewer = (s.fewer || 0) + 1;
    E.loss = (E.loss || 0) + 30;
    return { ok: true, msg: s.name + '이(가) 장부에서 곡식 30을 빼돌렸다 · 영주 수입이 줄었다' };
  };
  window.estateExpose = function (role) {
    var E = estateInit(), s = E.staff[role];
    if (!s) return { ok: false, msg: '없는 관리' };
    if (s.fewer || s.trait === '뇌물을 받는다') {
      E.caught++;
      return { ok: true, msg: s.name + '이(가) 숙청되었다 · 영지의 장부가 바로잡혔다', purged: 1 };
    }
    return { ok: false, msg: '아직 잡을 것이 없다' };
  };
  window.estateBuyOffice = function (role) {
    var E = estateInit(), s = E.staff[role];
    if (!s) return { ok: false, msg: '없는 관리' };
    var price = 80 + s.wage * 2;
    if (G.gold < price) return { ok: false, msg: price + '금화가 모자란다' };
    gold(-price); E.office = role;
    return { ok: true, msg: role + ' 자리를 샀다 · 장부와 문서를 볼 수 있게 되었다' };
  };
  window.estateFacts = function () {
    estateInit();
    return { roles: ROLES.length, staff: Object.keys(G.estate.staff).length, caught: G.estate.caught };
  };
})();
