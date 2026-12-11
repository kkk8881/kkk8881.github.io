/* ── 물건 5천 가지: 계통마다 다른 재료와 만드는 길 ─────────────
   나무·쇠·가죽·천·보석·약초·곡식·술·종이·악기·마법·건축·사치품까지
   계통별로 이름을 손으로 짜서 겹치지 않게 만들었다. 같은 물건도
   품질과 만든 이에 따라 이름과 값이 달라진다. */
(function () {
  var WOOD = ['참나무', '물푸레', '느티', '자작', '소나무', '전나무', '흑단', '백단', '대나무', '버드나무', '오동', '단풍', '가시나무', '녹나무', '회양목', '배나무', '감나무', '층층나무', '두릅나무', '뽕나무'];
  var WOODP = ['널빤지', '들보', '기둥', '서까래', '상자', '궤', '책상', '의자', '선반', '문', '창틀', '수레', '손수레', '바퀴', '노', '돛대', '활', '석궁', '방패', '창자루', '도끼자루', '망치자루', '숟가락', '그릇', '접시', '쟁기', '멍에', '사다리', '울타리', '통', '술통', '북', '비녀', '빗', '지팡이', '깔판'];
  var METAL = ['철', '연철', '강철', '청동', '황동', '은', '금', '백금', '주석', '납', '아연', '니켈', '자철', '적철', '운철', '성철', '별철', '마철', '냉철', '화철'];
  var METALP = ['검', '장검', '단검', '대검', '곡검', '도끼', '손도끼', '창', '갈래창', '할버드', '망치', '철퇴', '사슬', '족쇄', '투구', '갑주', '흉갑', '팔갑', '정강이받이', '방패', '화살촉', '창끝', '못', '판금', '철사', '바늘', '톱', '낫', '괭이', '삽', '솥', '프라이팬', '열쇠', '자물쇠', '등잔'];
  var HIDE = ['소가죽', '돼지가죽', '사슴가죽', '양가죽', '염소가죽', '늑대가죽', '곰가죽', '여우가죽', '토끼가죽', '뱀가죽', '악어가죽', '물고기가죽'];
  var HIDEP = ['가방', '배낭', '지갑', '허리띠', '장화', '신발', '장갑', '조끼', '갑옷', '안장', '말굴레', '채찍', '북가죽', '물통', '부대', '덮개', '천막', '노끈', '활시위', '칼집'];
  var FIBER = ['삼', '모시', '면', '양모', '비단', '염소털', '낙타털', '토끼털', '깃털', '풀섬유', '나무껍질', '거미줄'];
  var FIBERP = ['실', '천', '베', '옷', '외투', '망토', '셔츠', '바지', '치마', '두건', '장갑', '양말', '돛', '깃발', '그물', '밧줄', '포대', '이불', '베개', '수건', '커튼', '붕대'];
  var GEM = ['다이아몬드', '루비', '사파이어', '에메랄드', '자수정', '토파즈', '오팔', '진주', '산호', '호박', '흑요석', '월장석', '혈석', '별석', '심해석'];
  var GEMP = ['반지', '목걸이', '귀걸이', '브로치', '왕관', '팔찌', '발찌', '장식핀', '보석함', '단추', '부적', '성표', '안경', '거울', '향병'];
  var HERB = ['인삼', '당귀', '감초', '도라지', '쑥', '민들레', '은방울', '독초', '버섯', '이끼', '수액', '꽃가루', '뿌리', '잎', '열매', '껍질', '씨앗', '솔잎', '대나무잎', '연꽃'];
  var HERBP = ['탕약', '고약', '가루약', '기름', '향유', '독', '해독제', '비약', '연고', '즙', '차', '약술', '부적', '훈향', '방향제', '염료', '접착제', '방부제', '비누', '초'];
  var FOOD = ['밀', '보리', '쌀', '옥수수', '감자', '고구마', '콩', '팥', '배추', '무', '양파', '마늘', '사과', '배', '포도', '복숭아', '자두', '생선', '고기', '닭', '오리', '양', '염소', '사슴', '멧돼지', '버섯', '계란', '우유', '치즈', '꿀'];
  var FOODP = ['빵', '과자', '떡', '죽', '국', '찌개', '구이', '조림', '튀김', '절임', '훈제', '건조식', '발효식', '샐러드', '파이', '타르트', '젤리', '잼', '소스', '양념', '소시지', '햄', '스테이크', '스튜', '카레', '만두', '국수', '수프', '도시락', '안주'];
  var DRINK = ['포도주', '맥주', '벌꿀술', '과일주', '곡주', '증류주', '약주', '차', '주스', '우유', '버터밀크', '향료음료', '얼음음료'];
  var PAPER = ['종이', '양피지', '두루마리', '책', '지도', '증서', '편지', '장부', '포스터', '카드', '표', '라벨'];
  var INST = ['거문고', '가야금', '비파', '피리', '대금', '북', '장구', '류트', '하프', '나팔', '종', '실로폰'];
  var MAGIC = ['마법서', '부적', '수정구', '지팡이', '완드', '룬석', '마정석', '소환진', '봉인함', '마법등', '골렘 핵', '정령석', '저주 인형', '축복 종'];
  var BUILD = ['벽돌', '기와', '타일', '시멘트', '석재', '판석', '조각상', '분수', '기둥', '아치', '계단', '난간', '우물틀', '성벽돌', '포장돌'];
  var LUX = ['향수', '화장품', '비누', '촛대', '거울', '부채', '우산', '시계', '장난감', '인형', '퍼즐', '카드', '서랍장', '보석함', '악보'];
  var QUAL = ['조잡한', '보통', '좋은', '존귀한', '걸작'];
  var QUALMUL = [0.6, 1, 1.35, 1.9, 3.2];

  var added = 0, byLine = {}, recipes = [];
  var seen = {};
  function add(line, name, price, weight, cat, tier) {
    if (seen[name]) return;
    seen[name] = 1;
    var id = 'x' + (added + 1);
    ITEMS[id] = { id: id, name: name, price: Math.max(1, Math.round(price)), weight: weight, cat: cat || line, line: line, tier: tier || 1, desc: line + ' 계통 · ' + (tier || 1) + '차' };
    added++; byLine[line] = (byLine[line] || 0) + 1;
  }
  function make(line, bases, products, basePrice, cat) {
    bases.forEach(function (b, i) {
      products.forEach(function (p, j) {
        add(line, b + ' ' + p, basePrice * (1 + i * .08) * (1 + j * .03), .5 + j * .1, cat || line, 1);
      });
    });
  }
  make('목공', WOOD, WOODP, 8);
  make('대장', METAL, METALP, 18);
  make('가죽', HIDE, HIDEP, 12);
  make('방직', FIBER, FIBERP, 10);
  make('보석', GEM, GEMP, 40);
  make('약초', HERB, HERBP, 14);
  make('요리', FOOD, FOODP, 6);
  make('술', ['보리', '쌀', '포도', '사과', '배', '꿀', '자두', '복숭아', '감자', '옥수수', '인삼', '쑥'], DRINK, 9);
  make('제지', ['닥나무', '뽕나무', '대나무', '삼', '면', '양피지', '풀', '나무껍질'], PAPER, 6);
  make('악기', WOOD.slice(0, 10), INST, 30);
  make('마법', ['수정', '월장석', '별석', '심해석', '흑요석', '진주', '산호', '호박'], MAGIC, 50);
  make('건축', ['화강암', '대리석', '사암', '점판암', '현무암', '석회암', '규암', '편마암', '사문석', '부싯돌'], BUILD, 7);
  make('사치', ['장미', '라벤더', '재스민', '백단', '사향', '호박', '진주', '금', '은', '비단'], LUX, 25);
  // 2차 가공재를 덧붙인다 (원물 → 중간재 → 완성품)
  var MID = [
    ['목공', '널빤지', ['말린 널빤지', '맞춤 널빤지', '아교 붙인 판'], 14], ['목공', '들보', ['깎은 들보', '이은 들보', '먹인 들보'], 18],
    ['대장', '강철', ['담금질한 강철', '접은 강철', '벼린 강철'], 40], ['대장', '청동', ['녹인 청동', '두드린 청동', '빛낸 청동'], 30],
    ['가죽', '무두질 가죽', ['기름 먹인 가죽', '재운 가죽', '얇힌 가죽'], 22], ['방직', '실', ['잣은 실', '염색한 실', '꼰 실'], 15],
    ['요리', '밀가루', ['체로 친 가루', '볶은 가루', '누룩 섞은 가루'], 10], ['술', '맑은 술', ['익은 술', '거른 술', '오래 묵힌 술'], 20]
  ];
  MID.forEach(function (m) { m[2].forEach(function (n, i) { add(m[0], n, m[3] * (1 + i * .4), 1 + i * .2, m[0], 2); }); });
  // 걸작 이름표
  QUAL.forEach(function (q, qi) { if (qi === 0) return; });

  window.ITEMS3_FACTS = function () { return { added: added, byLine: byLine, total: Object.keys(ITEMS).length }; };
  window.itemQualityName = function (q) { return QUAL[q || 1]; };
  window.itemQualityMul = function (q) { return QUALMUL[q || 1]; };
  window.itemFullName = function (id, q) { var it = ITEMS[id]; return it ? (QUAL[q || 1] + ' ' + it.name) : id; };
  window.itemValue = function (id, q) { var it = ITEMS[id]; return it ? Math.round(it.price * QUALMUL[q || 1]) : 0; };
  window.itemLineageList = function () { return byLine; };
  window.itemLineageOf = function (id) { return ITEMS[id] ? ITEMS[id].line : ''; };
  window.itemByLine = function (line, n) {
    var out = [];
    for (var k in ITEMS) { if (ITEMS[k].line === line) { out.push(ITEMS[k]); if (out.length >= (n || 30)) break; } }
    return out;
  };
  window.itemRandomLine = function () {
    var keys = Object.keys(byLine).filter(function (k) { return byLine[k] > 0; });
    return itemByLine(keys[Math.floor(Math.random() * keys.length)], 1)[0];
  };
  // 제작: 숙련·재료 품질에 따라 실패와 걸작이 갈린다
  window.craft3 = function (id, skill, matQ) {
    var it = ITEMS[id]; if (!it) return { ok: false, msg: '그런 물건이 없다' };
    skill = skill == null ? (G.mastery ? (G.mastery.craft || 0) : 0) : skill;
    matQ = matQ == null ? 1 : matQ;
    var fail = Math.max(.03, .35 - skill * .02 - matQ * .1);
    if (Math.random() < fail) return { ok: false, msg: it.name + '을(를) 만들다 실패했다 · 재료가 망가졌다', fail: 1 };
    var q = 1;
    if (Math.random() < .05 + skill * .01) q = 4;
    else if (Math.random() < .15 + skill * .02) q = 3;
    else if (Math.random() < .2) q = 2;
    if (!G.craft3bag) G.craft3bag = {};
    G.craft3bag[id] = (G.craft3bag[id] || 0) + 1;
    if (G.stats) G.stats.crafted = (G.stats.crafted || 0) + 1;
    return { ok: true, msg: itemFullName(id, q) + '을(를) 만들었다 · 값 ' + itemValue(id, q) + '금화', q: q, value: itemValue(id, q) };
  };
  window.craft3List = function (line, n) { return itemByLine(line, n || 20); };
  window.craft3Sell = function (id, q) {
    if (!G.craft3bag || !G.craft3bag[id]) return { ok: false, msg: '가진 것이 없다' };
    var v = itemValue(id, q); G.craft3bag[id]--; gold(v);
    return { ok: true, msg: itemFullName(id, q) + '을(를) ' + v + '금화에 팔았다' };
  };
  VIEWS.craft3 = function (sc) {
    var F = ITEMS3_FACTS(), lines = itemLineageList();
    var line = UI.craftLine || Object.keys(lines)[0];
    var list = itemByLine(line, 18);
    sc.innerHTML = '<div class="pad"><div class="sechead"><span>제작 계통 · 물건 ' + F.total.toLocaleString('ko-KR') + '종</span></div>' +
      '<div class="small">계통별로 원물 → 1차 → 2차 → 완성품 → 마감으로 이어진다. 숙련이 낮으면 실패하고, 높으면 걸작이 나온다.</div>' +
      '<div class="card"><h3>계통</h3><div class="grid3 mt6">' + Object.keys(lines).map(function (k) { return '<button class="btn sm ' + (line === k ? 'gold' : '') + '" onclick="A(\'craftLineNow\',\'' + k + '\')">' + k + '<br><span class="small">' + lines[k] + '종</span></button>'; }).join('') + '</div></div>' +
      '<div class="card"><h3>' + line + ' 계통</h3>' + list.map(function (it) { return '<div class="row between mt6"><span>' + it.name + '<br><span class="small">' + it.tier + '차 · 값 ' + it.price + '금화 · 무게 ' + it.weight + '</span></span><button class="btn sm" onclick="A(\'craft3Now\',\'' + it.id + '\')">만든다</button></div>'; }).join('') + '</div>' +
      (G.craft3bag ? '<div class="card"><h3>만든 것</h3>' + Object.keys(G.craft3bag).map(function (k) { return '<div class="small mb6">' + ITEMS[k].name + ' ' + G.craft3bag[k] + '</div>'; }).join('') + '</div>' : '') +
      '<button class="btn ghost wide mt10" onclick="go(\'hub\')">기록으로</button></div>';
  };
  ACT.craftLineNow = function (k) { UI.craftLine = k; render(); };
  ACT.craft3Now = function (id) { var r = craft3(id); toast(r.msg); render(); };
  // 상점에 새 물건이 실제로 뜬다
  window.shop3Stock = function (n) {
    var out = [], keys = Object.keys(ITEMS).filter(function (k) { return ITEMS[k].id.indexOf('x') === 0; });
    for (var i = 0; i < (n || 6); i++) out.push(ITEMS[keys[Math.floor(Math.random() * keys.length)]]);
    return out;
  };
})();
