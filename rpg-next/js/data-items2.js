/* ── 물건 확장: 1,500종 · 분류 · 품질 · 내구 · 손질 ──────────── */
(function () {
  var QN = ['하급', '보통', '상급', '명품', '전설'];
  window.ITEM_QN = QN;
  function qmult(q) { return [.8, 1, 1.2, 1.5, 1.9][q] || 1; }
  window.itemQMult = qmult;

  /* 무기 하위 분류: [이름, 공격계수, 민첩, 사거리, 특징] */
  var W = [
    ['한손검', 1.0, 0, 1, '균형이 좋다.'], ['두손검', 1.35, -1, 1, '크게 벤다.'], ['단검', .75, 2, 1, '빠르고 급소를 노린다.'],
    ['창', 1.1, 0, 2, '거리를 둔다.'], ['도끼', 1.3, -1, 1, '무겁게 내려친다.'], ['둔기', 1.15, -1, 1, '방어를 부순다.'],
    ['활', 1.0, 1, 3, '멀리 쏜다.'], ['석궁', 1.2, 0, 3, '느리지만 강하다.'], ['지팡이', .9, 0, 2, '마력을 담는다.'],
    ['마도구', .8, 0, 2, '비술을 증폭한다.'], ['채찍', .85, 1, 2, '두 번 때린다.'], ['부채', .7, 2, 1, '가볍고 빠르다.'],
    ['투척도', .8, 2, 3, '던져 맞힌다.'], ['사슬', .9, 0, 2, '묶고 끈다.'], ['도리깨', 1.25, -1, 1, '휘둘러 내려친다.']
  ];
  var WNAME = {
    '한손검': ['무쇠 검', '은빛 검', '별철 검', '잿불 검', '왕도 장검', '밀수 단검', '기사 검', '용비늘 검'],
    '두손검': ['큰 검', '전투 대검', '기사 대검', '별철 대검', '성채 대검', '왕의 대검'],
    '단검': ['사냥 단검', '소매 단검', '그림자 단검', '독니 단검', '암살 단검', '은빛 단검'],
    '창': ['긴 창', '사냥 창', '기병 창', '별철 창', '성벽 창', '왕도 창'],
    '도끼': ['나무 도끼', '전투 도끼', '별철 도끼', '성벽 도끼', '바바리안 도끼'],
    '둔기': ['철퇴', '전투 망치', '별철 망치', '성벽 망치', '재의 망치'],
    '활': ['사냥 활', '긴 활', '바람 활', '별철 활', '왕도 활'],
    '석궁': ['나무 석궁', '쇠 석궁', '별철 석궁', '성벽 석궁'],
    '지팡이': ['나무 지팡이', '은 지팡이', '수정 지팡이', '별철 지팡이', '잿불 지팡이'],
    '마도구': ['마도 서', '수정 구슬', '룬 마도구', '별빛 마도구'],
    '채찍': ['가죽 채찍', '사슬 채찍', '독 채찍', '별철 채찍'],
    '부채': ['대나무 부채', '비단 부채', '철 부채', '달빛 부채'],
    '투척도': ['투척 단검', '표창', '독침', '별철 표창'],
    '사슬': ['철 사슬', '가시 사슬', '별철 사슬', '굴복 사슬'],
    '도리깨': ['나무 도리깨', '철 도리깨', '별철 도리깨', '성벽 도리깨']
  };
  var A = [
    ['투구', 0, 1.1, '머리를 지킨다.'], ['갑옷', 0, 1.6, '몸을 지킨다.'], ['팔보호', 0, .8, '팔을 지킨다.'],
    ['각반', 0, .8, '다리를 지킨다.'], ['방패', 0, 1.4, '막아 선다.'], ['망토', 0, .6, '바람을 막는다.'],
    ['장갑', 0, .5, '손을 지킨다.'], ['신발', 0, .5, '발을 지킨다.']
  ];
  var ANAME = {
    '투구': ['가죽 투구', '철 투구', '기사 투구', '별철 투구', '왕도 투구'],
    '갑옷': ['가죽 조끼', '사슬 갑옷', '판금 갑옷', '별철 판금', '잿불 갑옷'],
    '팔보호': ['가죽 팔보호', '철 팔보호', '별철 팔보호', '기사 팔보호'],
    '각반': ['가죽 각반', '철 각반', '별철 각반', '기사 각반'],
    '방패': ['나무 방패', '철 방패', '탑 방패', '별철 방패', '성벽 방패'],
    '망토': ['여행 망토', '털 망토', '서리 망토', '잿불 망토', '왕도 망토'],
    '장갑': ['가죽 장갑', '철 장갑', '별철 장갑', '사냥 장갑'],
    '신발': ['가죽 신발', '철 신발', '별철 신발', '사냥 신발']
  };
  var C = [['반지', '손가락에 낀다.'], ['목걸이', '목에 건다.'], ['팔찌', '팔목에 찬다.'], ['귀걸이', '귀에 건다.'], ['부적', '품에 지닌다.']];
  var CNAME = {
    '반지': ['은 반지', '잿불 반지', '서리 반지', '달빛 반지', '별가루 반지'],
    '목걸이': ['약초 목걸이', '이빨 목걸이', '뼈 목걸이', '별가루 목걸이', '달의 목걸이'],
    '팔찌': ['은빛 팔찌', '철 팔찌', '수정 팔찌', '별철 팔찌'],
    '귀걸이': ['은 귀걸이', '수정 귀걸이', '달빛 귀걸이', '별빛 귀걸이'],
    '부적': ['사냥꾼 부적', '굴복의 부적', '수호 부적', '행운 부적', '재의 부적']
  };
  var MAT = [
    ['광물', ['철광석', '은광석', '별철', '구리광', '주석광', '금광석', '석탄', '수정', '흑요석', '소금바위', '옥', '월장석', '백금', '심장돌', '성철']],
    ['목재', ['목재', '단단한 목재', '솔가지', '참나무', '물푸레', '떠내려온 나무', '대나무', '가시나무', '검은 나무', '은껍질', '뿌리목', '적송']],
    ['가죽', ['짐승 가죽', '두꺼운 가죽', '비늘 가죽', '털가죽', '들오리 깃', '뿔', '뼈', '이빨', '조개껍데기', '거미줄', '뱀가죽', '곰가죽']],
    ['천', ['천', '비단', '거친 베', '은실', '붉은 천', '검은 천', '깃발천']],
    ['약초', ['약초', '쓴풀', '달빛꽃', '얼음꽃', '불꽃풀', '그늘 이끼', '갈대', '연꽃', '까마귀풀', '은잎', '눈뿌리', '재풀', '독초', '만병초']],
    ['수지', ['송진', '향유', '끈끈한 수지', '붉은 수지', '검은 수지']],
    ['보석', ['수정 조각', '옥 조각', '호박', '진주', '월장석 조각', '별가루', '달의 눈물']],
    ['가루', ['뼛가루', '재의 가루', '별가루', '화약', '약가루', '독가루', '향가루']],
    ['비늘', ['뱀비늘', '용비늘', '물고기비늘', '단단한 비늘']]
  ];
  var MATNAME2 = ['정제된', '오래된', '붉은', '푸른', '하얀', '검은', '빛나는', '마른', '젖은', '굳은', '깨진', '작은', '큰', '희귀한', '전설의'];

  var CONSUM = [
    ['회복약', 'heal', 45, 28], ['큰 회복약', 'heal', 120, 75], ['명약', 'heal', 260, 180], ['마력 물', 'mana', 40, 32], ['큰 마력 물', 'mana', 100, 90],
    ['해독제', 'cure', 1, 18], ['붕대', 'heal', 25, 12], ['연고', 'heal', 60, 40], ['각성제', 'buff', 3, 55], ['독약', 'poison', 1, 65],
    ['횃불', 'torch', 1, 8], ['밧줄', 'rope', 1, 20], ['물통', 'water', 1, 10], ['말린 과일', 'fruit', 1, 14], ['술', 'drink', 1, 18]
  ];

  var TOOLS = [['곡괭이', 'mine'], ['낚싯대', 'fish'], ['톱', 'wood'], ['망치', 'craft'], ['화덕', 'cook'], ['그릇', 'cook'], ['등잔', 'light'], ['밧줄', 'rope'], ['자물쇠', 'lock'], ['채집 바구니', 'gather']];
  var BOOKS = [['기술서', '공격'], ['병법서', '지휘'], ['요리책', '요리'], ['지도', '지도'], ['일기', '기록'], ['편지', '기록']];
  var VALU = [['유물', 'relic'], ['보석', 'gem'], ['인장', 'seal'], ['문서', 'doc'], ['깃발', 'flag'], ['장식', 'deco']];
  var SHIPP = [['돛', 'sail'], ['노', 'oar'], ['닻', 'anchor'], ['장갑판', 'plate'], ['선수충각', 'ram']];
  var PETG = [['사료', 'food'], ['목줄', 'leash'], ['안장', 'saddle'], ['갑옷', 'armor']];
  var LIFE = [['씨앗', 'seed'], ['모종', 'seedling'], ['연료', 'fuel'], ['천막', 'tent'], ['침구', 'bed'], ['약통', 'pot']];

  var seq = 0;
  function add(o) { seq++; if (!o.id) o.id = 'x' + seq; ITEMS[o.id] = o; if (o.mat) MATERIALS.push(o); if (o.gear) GEAR.push(o); return o; }
  function price(tier) { return Math.round(12 * Math.pow(1.7, tier)); }
  /* 무기 15 × 6 = 90 (+ 기존 장비) */
  W.forEach(function (w, wi) {
    var names = WNAME[w[0]];
    names.forEach(function (nm, ni) {
      var tier = Math.min(4, Math.floor(ni * 5 / names.length));
      var baseAtk = Math.round((6 + ni * 4) * w[1]);
      add({ id: 'nw' + wi + '_' + ni, name: nm, kind: '무기', cat: w[0], price: price(tier + 1) * 3, atk: baseAtk, agi: w[2] + (ni >= 3 ? 1 : 0), range: w[3], gear: 1, slot2: 'weapon', desc: w[4] + ' ' + (ni + 1) + '번째 벼림.' + (w[0] === '채찍' ? ' 두 번 공격한다.' : w[0] === '사슬' ? ' 적을 묶는다.' : w[0] === '투척도' ? ' 던져 공격한다.' : ''), hands: (w[0] === '두손검' || w[0] === '창' || w[0] === '활' || w[0] === '석궁' || w[0] === '도리깨') ? 2 : 1, forms: [w[0]] });
    });
  });
  /* 방어구 8 × 5 = 40 */
  A.forEach(function (a, ai) {
    ANAME[a[0]].forEach(function (nm, ni) {
      var tier = Math.min(4, ni);
      add({ id: 'na' + ai + '_' + ni, name: nm, kind: '방어구', cat: a[0], price: price(tier + 1) * 2, def: Math.round((2 + ni * 3) * a[2]), hp: Math.round((4 + ni * 5) * a[2]), gear: 1, slot2: a[0] === '투구' ? 'head' : a[0] === '갑옷' ? 'body' : a[0] === '방패' ? 'shield' : 'extra', desc: a[3] + (a[0] === '방패' ? ' 막아서면 피해를 줄인다.' : a[0] === '망토' ? ' 날씨를 견딘다.' : '') });
    });
  });
  /* 장신구 5 × 5 = 25 */
  C.forEach(function (c, ci) {
    CNAME[c[0]].forEach(function (nm, ni) {
      var tier = Math.min(4, ni);
      add({ id: 'nc' + ci + '_' + ni, name: nm, kind: '장신구', cat: c[0], price: price(tier + 1) * 2, atk: ni === 1 ? 2 : 0, def: ni === 2 ? 2 : 0, agi: ni >= 3 ? 2 : 0, mp: ni >= 2 ? 8 : 0, gear: 1, slot2: 'charm', desc: c[1] + (ni >= 3 ? ' 빛이 어린다.' : '') });
    });
  });
  /* 재료: 9분류 × 15이름 × 4품질 = 540 */
  MAT.forEach(function (m, mi) {
    m[1].forEach(function (nm, ni) {
      for (var q = 0; q < 4; q++) {
        var qn = MATNAME2[(mi + ni + q) % MATNAME2.length];
        add({ id: 'nm' + mi + '_' + ni + '_' + q, name: qn + ' ' + nm, kind: '재료', cat: m[0], price: Math.round((8 + ni * 4) * (1 + q * .5)), sell: Math.round((8 + ni * 4) * (1 + q * .5) * .45), mat: 1, where: m[0] === '광물' ? '광산' : m[0] === '목재' ? '숲' : m[0] === '가죽' ? '사냥' : m[0] === '약초' ? '들' : '여러 곳', desc: m[0] + ' 재료. ' + (q >= 2 ? '품질이 좋다.' : '흔하다.') });
      }
    });
  });
  /* 소모품 15 × 6 = 90 */
  CONSUM.forEach(function (c, ci) {
    for (var t = 0; t < 6; t++) {
      var o = { id: 'nc2' + ci + '_' + t, name: c[0] + (t ? ' ' + ['작은', '큰', '진한', '묽은', '특제', '전설'][t - 1] : ''), kind: '소모품', cat: c[0], price: Math.round(c[3] * (1 + t * .6)), desc: c[0] + '. ' + (c[1] === 'torch' ? '밤 dungeons에서만 밝힌다.' : c[1] === 'rope' ? '절벽과 배에서만 쓴다.' : '쓰면 효과가 난다.') };
      if (c[1] === 'heal') o.heal = Math.round(c[2] * (1 + t * .4));
      if (c[1] === 'mana') o.mana = Math.round(c[2] * (1 + t * .4));
      if (c[1] === 'cure') o.cure = 1;
      if (c[1] === 'buff') o.buff = { atk: 2 + t };
      if (c[1] === 'poison') o.poison = 1;
      if (c[1] === 'torch') { o.torch = 1; o.night = 1; }
      if (c[1] === 'rope') { o.rope = 1; o.cliff = 1; }
      if (c[1] === 'water') o.water = 1;
      if (c[1] === 'fruit') { o.food = 10; o.fruit = 1; }
      if (c[1] === 'drink') o.drink = 1;
      add(o);
    }
  });
  /* 도구 10 × 4 = 40 */
  TOOLS.forEach(function (t, ti) {
    for (var n = 0; n < 4; n++) {
      add({ id: 'nt' + ti + '_' + n, name: ['낡은', '무쇠', '은', '별철'][n] + ' ' + t[0], kind: '도구', cat: t[0], price: 30 + n * 90, tool: t[1], tier: n + 1, desc: t[0] + ' · ' + (n + 1) + '단계. ' + (t[1] === 'light' ? '밤에만 쓴다.' : t[1] === 'rope' ? '절벽과 배에서만 쓴다.' : t[1] === 'lock' ? '잠긴 것을 연다.' : '숙련이 오른다.') });
    }
  });
  /* 책 6 × 8 = 48 */
  BOOKS.forEach(function (b, bi) {
    for (var n = 0; n < 8; n++) add({ id: 'nb' + bi + '_' + n, name: ['낡은', '작은', '오래된', '빛바랜', '값진', '금장', '비밀', '전설의'][n] + ' ' + b[0], kind: '책', cat: b[0], price: 40 + n * 55, book: b[1], desc: b[0] + '. 읽으면 ' + b[1] + '에 관한 것을 알게 된다.' });
  });
  /* 귀중품 6 × 8 = 48 */
  VALU.forEach(function (v, vi) {
    for (var n = 0; n < 8; n++) add({ id: 'nv' + vi + '_' + n, name: ['작은', '오래된', '빛나는', '왕의', '잊힌', '붉은', '푸른', '전설의'][n] + ' ' + v[0], kind: '귀중품', cat: v[0], price: 60 + n * 120, valu: 1, desc: v[0] + '. 값이 나가고 평판에 쓰인다.' });
  });
  /* 배 부품 5 × 6 = 30 */
  SHIPP.forEach(function (s, si) {
    for (var n = 0; n < 6; n++) add({ id: 'ns' + si + '_' + n, name: ['낡은', '튼튼한', '은', '별철', '용', '전설의'][n] + ' ' + s[0], kind: '배 부품', cat: s[0], price: 80 + n * 160, shipPart: s[1], tier: n + 1, desc: s[0] + ' · 배를 강화한다.' });
  });
  /* 씍자리 4 × 5 = 20 */
  PETG.forEach(function (p, pi) {
    for (var n = 0; n < 5; n++) add({ id: 'np' + pi + '_' + n, name: ['마른', '좋은', '값진', '특제', '전설의'][n] + ' ' + p[0], kind: '씍자리', cat: p[0], price: 20 + n * 45, petGear: p[1], desc: p[0] + ' · 동물과 노예에게 쓴다.' });
  });
  /* 생활 6 × 6 = 36 */
  LIFE.forEach(function (l, li) {
    for (var n = 0; n < 6; n++) add({ id: 'nl' + li + '_' + n, name: ['작은', '큰', '좋은', '값진', '특제', '전설의'][n] + ' ' + l[0], kind: '생활', cat: l[0], price: 15 + n * 40, live: l[1], desc: l[0] + ' · 살림에 쓴다.' });
  });

  /* 분류 목록 */
  window.ITEM_KINDS = ['전체', '무기', '방어구', '장신구', '소모품', '재료', '도구', '책', '귀중품', '배 부품', '씍자리', '생활'];
  window.itemKindCount = function (k) {
    var n = 0; for (var id in ITEMS) { if (ITEMS[id].kind === k) n++; } return n;
  };
  window.itemTotal = function () { return Object.keys(ITEMS).length; };
  /* 품질·내구·손질 */
  window.itemQuality = function (id) { return G.qual[id] || '보통'; };
  window.itemDur = function (id) { if (!G.dur) G.dur = {}; if (G.dur[id] === undefined) G.dur[id] = 100; return G.dur[id]; };
  window.useDurability = function (id, n) { if (!G.dur) G.dur = {}; var d = itemDur(id) - (n || 1); G.dur[id] = Math.max(0, d); return d; };
  window.repairItem = function (id) {
    var it = ITEMS[id]; if (!it) return;
    var need = it.gear ? 2 : 1;
    if (!hasItem('ore', 1)) { toast('철광석 1이 필요하다'); return; }
    if (G.gold < 20) { toast('금화 20이 필요하다'); return; }
    takeItem('ore', 1); gold(-20); G.dur[id] = 100;
    toast(it.name + '을(를) 고쳤다'); render();
  };
  window.enhanceItem = function (id) {
    if (!G.enh) G.enh = {};
    var lv = G.enh[id] || 0;
    if (lv >= 10) { toast('더 강화할 수 없다'); return; }
    var cost = 30 + lv * 40;
    if (G.gold < cost) { toast('금화 ' + cost + '이 필요하다'); return; }
    if (!hasItem('ore', 1 + Math.floor(lv / 3))) { toast('철광석이 필요하다'); return; }
    takeItem('ore', 1 + Math.floor(lv / 3)); gold(-cost);
    if (chance(clamp(.92 - lv * .07, .35, .95))) { G.enh[id] = lv + 1; toast(ITEMS[id].name + ' 강화 +' + (lv + 1)); }
    else { toast('강화에 실패했다 · 장비는 무사하다'); }
    render();
  };
  window.craftMark = function (id, kind) {
    if (!G.marks) G.marks = {};
    if (!G.marks[id]) G.marks[id] = {};
    if (G.marks[id][kind]) { toast('이미 되어 있다'); return; }
    var cost = kind === '세공' ? 80 : kind === '각인' ? 120 : 60;
    if (G.gold < cost) { toast('금화 ' + cost + '이 필요하다'); return; }
    gold(-cost); G.marks[id][kind] = 1;
    toast(ITEMS[id].name + ' · ' + kind + ' 완료'); render();
  };
  window.markBonus = function (id) {
    var m = (G.marks || {})[id] || {};
    return { atk: m['세공'] ? 3 : 0, def: m['각인'] ? 3 : 0, agi: m['도포'] ? 2 : 0 };
  };
  /* 조건 있는 물건 */
  window.itemUsable = function (id) {
    var it = ITEMS[id]; if (!it) return { ok: false, why: '없는 물건' };
    if (it.torch && !isNight() && UI.view !== 'dungeon') return { ok: false, why: '밤이나 던전에서만 쓴다' };
    if (it.rope && !(G.place === 'peaks' || G.place === 'canyon' || UI.view === 'sea' || UI.view === 'dungeon')) return { ok: false, why: '절벽이나 배 위에서만 쓴다' };
    if (it.poison && !UI.battle) return { ok: false, why: '전투에서만 쓴다' };
    return { ok: true, why: '' };
  };
})();
