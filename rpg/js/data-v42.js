/* ── v42: 생활의 길과 본편을 잇는 자료 ─────────────────────────
   대장장이의 명작이 진짜 장비가 되고, 상인의 상권이 마을 시세와
   세관 사건이 되고, 의뢰인의 사연이 연쇄로 이어진다.
   계급 「대가」 위에 「전설의 장인」이 있고, 그 자리에 닿으면
   영지 안의 전용 거점(대농장·어선·왕실 대장간…)이 열린다.
   모든 이름은 한국어로만 적는다. */
(function () {
  'use strict';
  var V42D = window.V42D = {};

  /* ══ 1. 대장장이 명작이 낳는 진짜 장비 ═══════════════════════
     주문 제작에서 목표 품을 넘겼을 때 가방에 들어온다. */
  V42D.FORGE_GEAR = {
    c1: { id: 'v42hsword', name: '영웅이 쥐었던 검', kind: '무기', atk: 15, agi: 1, desc: '부러진 검을 다시 세워 다시 이름을 얻은 검. 베는 소리가 노래같다.', price: 900, cat: '검' },
    c2: { id: 'v42plate', name: '성기사의 판금', kind: '방어구', def: 14, hp: 24, desc: '성문을 지키는 이를 위해 두들긴 판금. 칼끝이 미끄러진다.', price: 1100, cat: '판금' },
    c3: { id: 'v42dagger', name: '왕가의 단검', kind: '무기', atk: 9, agi: 6, desc: '왕가의 문장이 새겨진 단검. 소매 안에서도 빛난다.', price: 1300, cat: '단검' },
    c4: { id: 'v42twin', name: '쌍수검 한 쌍', kind: '무기', atk: 18, agi: 2, desc: '같은 무게로 벼린 두 자루. 한 쪽만 쥐면 검이 북심장해 한다.', price: 1900, cat: '검' },
    c5: { id: 'v42ember', name: '잿불의 대검 · 두른 쇠', kind: '무기', atk: 26, def: 6, desc: '불에서 살아 돌아온 쇠로 완성한 대검. 밤이면 여전히 붉다.', price: 3200, cat: '장검' }
  };
  /* 그림에 드는 모양: v40 손 자리 표가 알아보는 무기 이름 */
  V42D.FORGE_SHAPE = { c1: '검', c2: null, c3: '검', c4: '검', c5: '장검' };

  /* ══ 2. 의뢰인의 사연 — 직업마다 세 번 이어지는 이야기 ═════════
     stage 0→1→2→3. 조건은 생활 기록(사실)이 넘으면 열린다. */
  V42D.STORIES = {
    farmer: [
      { who: '곰배 할아버지', title: '씨를 빌려 준 농부', need: function (f) { return f.harvests >= 1; },
        line: '곰배 할아버지가 문간에 서 있었다. "젊은 손이 밭을 얻었단 말이지. 이 씨를 받아라. 내 아들이 죽기 전에 남긴 씨다."', give: { grain: 6 }, gold: 60, xp: 10 },
      { who: '곰배 할아버지', title: '새 품종의 이름', need: function (f) { return f.breeds >= 1; },
        line: '교배에 성공하자 곰배 할아버지가 지팡이로 땅을 쾃다. "이름을 붙여라. 사람들은 네 품종을 네 이름으로 부를 거다."', give: { herb: 4 }, gold: 90, xp: 16 },
      { who: '곰배 할아버지', title: '굶주린 이웃', need: function (f) { return f.delivered >= 30; },
        line: '첫 군량을 실어 보내던 날, 곰배 할아버지가 수레를 따라왔다. "난민들도 챙겨라. 흉년에 밭을 가진 자가 잘못 걸으면 마을이 먼저 안다." 그날 뒤로 밭둑에 낯선 밟힌 풀이 보이기 시작했다.', give: { v41goldwheat: 2 }, gold: 140, xp: 26 }
    ],
    fisher: [
      { who: '뱃고비 아주머니', title: '첫 물고기의 값', need: function (f) { return f.catches >= 1; },
        line: '뱃고비 아주머니가 내 첫 물고기를 들여다보았다. "배가 부실 만하네. 남는 건 팔아라. 바다는 노력한 만큼만 준다." 물때를 가르쳐 주었다.', give: { worm: 5 }, gold: 50, xp: 10 },
      { who: '뱃고비 아주머니', title: '남편의 낚싯대', need: function (f) { return f.big >= 1; },
        line: "큰 물고기를 끌어올리자 뱃고비 아주머니가 부두 끝에 서 있었다. \"그 손맛, 내 남편이랑 같네. 그 사람은 심해로 안 돌아왔어.\" 난파선의 이야기가 처음으로 열렸다.", give: { v41pearl: 1 }, gold: 120, xp: 18 },
      { who: '뱃고비 아주머니', title: '전설이 남은 자리', need: function (f) { return f.legends >= 1; },
        line: '전설을 올린 날 아주머니는 웃지 않았다. "그 물건이 남편 배의 등불을 삼켰다고 하더라. 이제 네가 부두의 이야기가 된 거다."', give: { v41legendscale: 1 }, gold: 200, xp: 30 }
    ],
    cook: [
      { who: '주방 종년 순이', title: '설익은 국의 밤', need: function (f) { return f.served >= 1; },
        line: '첫 그릇을 내놓자 종년 순이가 소매로 국물을 닦았다. "옛날에 나도 솥을 지녔었다. 불이 나를 먼저 알아본단다." 그날부터 솥 온도가 조금 알맞게 읽혔다.', give: { grain: 5, salt: 3 }, gold: 60, xp: 12 },
      { who: '주방 종년 순이', title: '비전의 대가', need: function (f) { return f.found >= 3; },
        line: '비전 셋을 찾자 순이가 작은 병을 내밀었다. "제 어머니의 것. 비전을 아는 혀에는 값이 붙는다." 병 속에는 오래된 향신료가 담겼다.', give: { v41spice: 3 }, gold: 120, xp: 20 },
      { who: '주방 종년 순이', title: '연회의 뒷문', need: function (f) { return f.wins >= 1; },
        line: '연회에서 이긴 날 순이가 뒷문에서 기다렸다. "이기는 손은 많아도, 먹인 손은 드물어." 그래도 상금은 상금이다. 성의 기록에 두 이름이 나란히 남았다.', give: { honey: 4 }, gold: 180, xp: 30 }
    ],
    miner: [
      { who: '갱 반장 돌쇠', title: '갱의 규칙', need: function (f) { return f.ores >= 20; },
        line: '광석 더미 앞에서 갱 반장 돌쇠가 곡괭이를 내밀었다. "캔 만큼은 네 것이다. 그러나 삼십 석쯤 캐면 갱이 너를 알아본다." 그 말의 뜻을 뒤늦게 알았다.', give: { ore: 6 }, gold: 60, xp: 12 },
      { who: '갱 반장 돌쇠', title: '무너진 자리에서', need: function (f) { return f.ores >= 40; },
        line: '광석 마흔 석을 넘기자 돌쇠가 낮게 말했다. "저 붕괴 자리에서 아버지도 이만큼 캐고 나왔다. 갱은 너를 기억한다."', give: { coal: 4 }, gold: 130, xp: 22 },
      { who: '갱 반장 돌쇠', title: '별이 묻힌 층의 문', need: function (f) { return Object.keys(f.gems || {}).length >= 3; },
        line: '보석 셋을 내놓자 돌쇠의 목소리가 낮아졌다. "맨 아래 층에 별이 묻혔다는 게 진짜다. 네가 처음으로 그 말을 믿을 만한 손이다."', give: { v41ruby: 1 }, gold: 200, xp: 32 }
    ],
    smith: [
      { who: '늙은 기사 발렌', title: '부러진 검의 주인', need: function (f) { return f.comm.filter(function (c) { return c.done; }).length >= 1; },
        line: '첫 납품일, 늙은 기사 발렌이 칼집을 쓰다듬었다. "사십 년을 칼로 살았다. 오늘처럼 무게가 맞은 날은 처음이다." 그의 이름이 대장간 장부에 함께 적혔다.', give: { coal: 4 }, gold: 80, xp: 14 },
      { who: '늙은 기사 발렌', title: '명장의 새김', need: function (f) { return f.best >= 88; },
        line: '88점을 넘긴 그날, 발렌이 자루를 잠시 빌려 달라 했다. 돌려줄 때 자루에는 새 날갱이가 생겨 있었다. "명장의 표시다. 대장간이 너를 부르기 시작할 거다."', give: { ironbar: 3 }, gold: 150, xp: 24 },
      { who: '늙은 기사 발렌', title: '왕실의 부름', need: function () { return Object.keys((window.G && G.v42 && G.v42.wornComm) || {}).length >= 1; },
        line: '왕실 대장간의 이야기가 열렸다. "네 장비를 쥔 모습이 사람들 입에 올랐다. 왕실의 벼림은 주문이 아니라 초대다."', give: { v41quartz: 2 }, gold: 220, xp: 34 }
    ],
    merchant: [
      { who: '저자 반장 옥란', title: '첫 장사의 인심', need: function (f) { return f.profit >= 300; },
        line: '번 돈이 삼백금을 넘기자 저자 반장 옥란이 차를 내놓았다. "장사는 손이 아니라 인심이다. 오늘은 내가 산다." 시세가 읽히기 시작했다.', give: { silk: 2 }, gold: 80, xp: 14 },
      { who: '저자 반장 옥란', title: '길 위의 이름', need: function (f) { return f.profit >= 1500; },
        line: '호위를 마치자 옥란이 수레 바퀴를 두드렸다. "이 길에서 네 이름을 아는 자가 늘었다. 그것이 곧 값이다."', give: { v41spice: 2 }, gold: 140, xp: 22 },
      { who: '저자 반장 옥란', title: '세관의 두 눈', need: function (f) { return f.corners >= 1; },
        line: '시세를 두 배로 흔들자 옥란이 문을 닫았다. "축하한다. 그리고 조심하라. 세관의 두 눈이 이제 너를 알아본다."', give: { goldore: 2 }, gold: 220, xp: 32 }
    ]
  };

  /* ══ 3. 전설의 장인 — 전용 거점 ═══════════════════════════ */
  V42D.STORIN = {
    farmer: { n: '대농장', keeper: '농장지기 곰배', act: '대농장의 밭을 둘러본다 (일손 2)', d: '넓은 밭에서 곡식과 값나가는 이삭이 따라 온다', day: '곰배가 밭 일지를 건넨다: "씨는 거짓말을 안 한다."' },
    fisher: { n: '큰 어선', keeper: '선장 뱃고비', act: '어선을 띄워 보낸다 (일손 2)', d: '바깥바다 물고기와 진주가 돌아온다', day: '선장이 돛을 만지며 말한다: "바다는 빚을 안 진다."' },
    cook: { n: '연회 주방', keeper: '종년 순이', act: '연회 주방을 굴린다 (일손 2)', d: '향신료와 꿀이 밀려 온다', day: '순이가 조리도구를 닦아 놓는다: "불은 매일 새 것이다."' },
    miner: { n: '왕실 광산 도급', keeper: '갱 반장 돌쇠', act: '왕실 광맥을 도급받는다 (일손 2)', d: '깊은 광석과 보석 원석이 나온다', day: '돌쇠가 지도를 편다: "별이 묻힌 층까지 허락받았다."' },
    smith: { n: '왕실 대장간', keeper: '늙은 기사 발렌', act: '왕실의 벼림을 받는다 (일손 2)', d: '별철과 수정, 장비의 품이 따라 온다', day: '발렌이 화로를 가운데로 옮긴다: "오늘은 크게 벼리자."' },
    merchant: { n: '왕도 상관', keeper: '저자 반장 옥란', act: '왕도 상관을 연다 (일손 2)', d: '장사 값과 명성이 함께 오른다', day: '옥란이 장부를 편다: "오늘의 값은 내일의 이름이다."' }
  };
  /* 거점의 하루 일손 보수 */
  V42D.STORIN_GAIN = {
    farmer: [{ id: 'grain', n: 30 }, { id: 'v41goldwheat', n: 1, p: .5 }],
    fisher: [{ id: 'v41bigfish', n: 2 }, { id: 'v41pearl', n: 1, p: .55 }],
    cook: [{ id: 'v41spice', n: 3 }, { id: 'honey', n: 3 }],
    miner: [{ id: 'ironbar', n: 4 }, { id: 'v41sapphire', n: 1, p: .4 }],
    smith: [{ id: 'stariron', n: 1 }, { id: 'v41quartz', n: 2, p: .6 }],
    merchant: [{ id: 'gold', n: 320 }]
  };

  /* ══ 4. 길라잡이 — 직업별 첫 임무 ═════════════════════
     새로 시작한 손이 직업의 첫 행동까지 자연히 따라가도록
     단 네 단계의 필수 임무를 내린다. */
  /* 신분: 직업이 정하는 시작 출신 */
  V42D.GUIDE_BG = {
    pirate: '해적 항구의 부두에서 자랐고', merchant: '장사하는 집안에서 자랐고',
    rogue: '뒷골목에서 자랐고', scholar: '서당 뒤뜰에서 자랐고',
    knight: '검과 갑옷 곁에서 자랐고', hunter: '사냥꾼의 오막살이에서 자랐고'
  };
  /* 직업별 첫 행동(check)과 안내 문구 */
  V42D.GUIDE_ACT = {
    warrior: { check: 'win', text: '첫 사냥 · 들판의 짐승과 마주쳐 이긴다', hint: '성문 밖 들판(또는 사냥터)으로 나가 짐승을 짚는다' },
    swordsman: { check: 'win', text: '첫 사냥 · 들판의 짐승과 마주쳐 이긴다', hint: '성문 밖 들판으로 나가 짐승을 짚는다' },
    spearman: { check: 'win', text: '첫 사냥 · 들판의 짐승과 마주쳐 이긴다', hint: '성문 밖 들판으로 나가 짐승을 짚는다' },
    knight: { check: 'win', text: '첫 사냥 · 들판의 짐승과 마주쳐 이긴다', hint: '성문 밖 들판으로 나가 짐승을 짚는다' },
    archer: { check: 'win', text: '첫 사냥 · 멀리서 화살을 꽂는다', hint: '사냥터로 나가 활을 든 손으로 사냥한다' },
    hunter: { check: 'win', text: '첫 사냥 · 들판의 짐승과 마주쳐 이긴다', hint: '사냥터로 나가 짐승을 짚는다' },
    mage: { check: 'win', text: '첫 주문 · 마법을 써 보고 사냥을 마친다', hint: '전투에서 「마법」을 눌러 익힌 주문을 쓴다' },
    priest: { check: 'win', text: '첫 싸움 · 기도와 지팡이로 무리를 지킨다', hint: '성문 밖 들판으로 나가 싸워 본다' },
    healer: { check: 'win', text: '첫 싸움 · 상처를 싸매며 싸워 본다', hint: '성문 밖 들판으로 나가 싸워 본다' },
    shaman: { check: 'win', text: '첫 싸움 · 짐승을 꾸짓으며 힘을 세운다', hint: '성문 밖 들판으로 나가 싸워 본다' },
    thief: { check: 'win', text: '첫 일 · 어둠의 손으로 사냥을 마친다', hint: '성문 밖 들판으로 나가 싸워 본다' },
    bard: { check: 'win', text: '첫 무대 · 들판에서 싸우며 노래를 시험한다', hint: '성문 밖 들판으로 나가 싸워 본다' },
    wanderer: { check: 'win', text: '첫 걸음 · 들판의 짐승과 마주쳐 이긴다', hint: '성문 밖 들판으로 나가 짐승을 짚는다' },
    alchemist: { check: 'win', text: '첫 배합 · 싸우며 약의 힘을 확인한다', hint: '성문 밖 들판으로 나가 싸워 본다' },
    pirate: { check: 'win', text: '첫 약탈 · 들판의 짐승과 마주쳐 이긴다', hint: '성문 밖 들판(또는 부두 밖)으로 나가 싸워 본다' },
    farmer: { check: 'farmer', text: '첫 밭일 · 밭을 갈고 씨앗을 심는다', hint: '기록 맨 위 「생활의 길」 · 농부 · 밭' },
    fisher: { check: 'fisher', text: '첫 낚시 · 미끼를 달고 물고기를 올린다', hint: '생활의 길 · 어부 · 낚시' },
    cook: { check: 'cook', text: '첫 불 · 재료 셋으로 불을 띄운다', hint: '생활의 길 · 요리사 · 조리' },
    miner: { check: 'miner', text: '첫 채광 · 광맥을 골라 곡괭이를 놓는다', hint: '생활의 길 · 광부 · 광맥' },
    smith: { check: 'smith', text: '첫 벼림 · 주문을 받아 쇠를 두드린다', hint: '생활의 길 · 대장장이 · 의뢰' },
    merchant: { check: 'merchant', text: '첫 장사 · 저잣거리에서 물건을 산다', hint: '생활의 길 · 상인 · 시장' },
    shepherd: { check: 'win', text: '첫 일 · 들판에서 짐승을 다뤄 본다', hint: '성문 밖 들판으로 나가 짐승을 짚는다' }
  };
  /* 직업별 첫 문장(사연) — 종족·신분이 뒤에 붙는다 */
  V42D.GUIDE_INTRO = {
    warrior: '주먹이 말보다 빠른 성정에, 칼을 쥐는 손은 태어날 때부터 곧았다',
    swordsman: '칼이 몸보다 빠르다는 말을 듣고 자랐다',
    spearman: '한 걸음 뒤에서 창끝으로 세상을 막아 본 적 있다',
    knight: '말과 갑옷과 맹세 — 빠진 것이 없는 길을 걸었다',
    archer: '멀리 있는 것을 먼저 보는 눈이 사냥꾼의 집안에 두고 온 재산이다',
    hunter: '발자국을 읽는 법을 걸음마와 함께 배웠다',
    mage: '남들이 잠든 시간에 글자와 기운을 함께 외웠다',
    priest: '기도가 먼저고 칼은 다음이라 배웠다',
    healer: '살리고 하는 손을 병원 문턱에서 배웠다',
    shaman: '겁먹은 짐승의 눈을 편안하게 만드는 재주가 있다',
    thief: '닫힌 문은 맛있고, 닫힌 입은 더 맛있다는 속담이 있는 곳에서 자랐다',
    bard: '마당마다 노래를 하나씩 남기고 떠나는 밥을 먹고 자랐다',
    wanderer: '한 곳에 오래 머문 적이 없다. 길이 곧 집이다',
    alchemist: '풀과 돌의 배합이 사람을 살리는 일을 처음 본 날 밤을 새웠다',
    pirate: '파도 소리를 자장가 대신 들었고, 사슬과 도끼가 곧 친구였다',
    farmer: '씨를 뿌리면 하늘이 답하는 것을 믿는 집안의 마지막 손이다',
    fisher: '물때를 읽는 코와 굳은 손아귀가 집으로 물려받았다',
    cook: '불 앞에서만큼은 누구보다 편안한 성정이다',
    miner: '돌의 결이 말을 걸면 답을 듣는 귀가 있다',
    smith: '모루 소리를 자장가로 들고 자랐다',
    merchant: '값을 흥정하는 목소리를 처음 배운 말로 배웠다',
    shepherd: '짐승의 기분을 사람보다 먼저 알아챈다'
  };
  /* 길라잡이 단계 문구 */
  V42D.GUIDE_STEPS = [
    { text: '기록을 펼쳐 본다', hint: '화면 아래 「기록」 단추 — 내 이야기·가방·지도로 가는 문이다' },
    { text: '가방을 열어 쥔 것을 확인한다', hint: '기록에서 「가방」 — 직업이 주는 첫 무기가 들어 있다' },
    { text: '길에서 사람에게 말을 건다', hint: '마을·들판에서 사람을 짚는다 — 어디에 무엇이 있는지 들려 준다' },
    { text: '', hint: '' }
  ];

  window.V42D = V42D;
})();
