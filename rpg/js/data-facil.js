/* ── 시설 38종: 주인 · 단계 · 영업 시간 · 전용 기능 · 값 흥정 ────── */
(function () {
  function F(id, name, owner, personality, line, open, close, fn, desc) {
    FACIL[id] = { id: id, name: name, owner: owner, personality: personality, line: line, open: open, close: close, fn: fn, desc: desc };
  }
  F('smithy', '대장간', '곤', '무뚝뚝하지만 정 많은 노대장', '“쇠는 거짓말을 안 해. 사람만 하지.”', 6, 21, '제작·강화', '무기와 방어구를 만들고 벼린다.');
  F('armory', '무기고', '베른', '꼼꼼한 무기 관리인', '“칼은 쓰는 사람의 손을 닮는다.”', 7, 20, '병기 제작', '군용 병기를 만들고 보관한다.');
  F('shop', '잡화 상점', '말순', '수다스러운 아주머니', '“어서 와. 오늘은 값이 좋아.”', 7, 21, '사고팔기', '먹을 것과 도구를 판다.');
  F('market', '시장', '장터 사람들', '북적이는 사람들', '“싸게 사서 비싸게 팔아!”', 6, 20, '시세·흥정', '물건 값이 날마다 바뀐다.');
  F('inn', '여관', '잠든 고양이 주인', '조용하고 다정한 여관 주인', '“방은 늘 비어 있어요. 밥도 있어요.”', 0, 24, '휴식·소문', '자고 회복하고 소문을 듣는다.');
  F('tavern', '주점', '붉은 사내', '말 많은 주점 주인', '“한 잔 하면 다 친구야.”', 16, 26, '무리 고용', '용병과 사람을 만나 무리에 든다.');
  F('embassy', '대사관', '사절 라온', '정중한 외교관', '“말은 칼보다 오래 남습니다.”', 8, 18, '외교', '다른 세력과 동맹·휴전을 맺는다.');
  F('alchemy', '연금술 공방', '청록', '호기심 많은 연금술사', '“섞으면 뭐든 되지. 가끔 폭발하고.”', 9, 19, '약 제작', '회복약과 특수 약을 만든다.');
  F('kitchen', '요리 공방', '도담', '넉넉한 요리사', '“배고픈 사람은 못 보내요.”', 6, 22, '요리', '요리를 만들어 회복과 강화를 얻는다.');
  F('leather', '가죽 공방', '가죽쟁이 우람', '거친 손의 가죽 장인', '“가죽은 살아 있어. 다룰 줄 알아야 해.”', 8, 19, '가죽 장비', '가죽 방어구를 만든다.');
  F('weaver', '방직 공방', '실내', '조용한 직조공', '“실 한 가닥도 셈이 있어요.”', 8, 19, '천·망토', '천과 망토를 짠다.');
  F('carpentry', '목공소', '나무지기 소목', '과묵한 목수', '“나무 결을 따라가야 안 부러져.”', 6, 19, '목재 가공', '목재 들보와 활을 만든다.');
  F('smelter', '제련소', '쇠물', '뜨거운 성격의 제련공', '“쇠는 뜨거울 때 두들겨야 해.”', 0, 24, '쇠 가공', '광석을 쇠덩이로 만든다.');
  F('mine', '광산', '광부 두목', '거친 광부 두목', '“땅속에 아직 많이 남았어.”', 5, 20, '채광', '광석과 석재를 캔다.');
  F('quarry', '채석장', '돌깨미', '말수 적은 채석공', '“돌은 무거워. 그래서 오래가.”', 5, 19, '석재', '성벽에 쓸 돌을 캔다.');
  F('lumber', '벌목장', '나무꾼 총각', '밝은 벌목꾼', '“ 큰 나무는 내가.”', 5, 19, '벌목', '목재를 벤다.');
  F('farm', '농장', '밭지기 순이', '부지런한 농부', '“흙 냄새 맡으면 마음이 놓여요.”', 5, 19, '곡식', '곡식과 채소를 거둔다.');
  F('pasture', '목장', '목동 철이', '동물을 사랑하는 목동', '“얘들은 말을 안 해도 알아요.”', 5, 19, '가죽·젖', '가죽과 고기, 젖을 얻는다.');
  F('fishing', '낚시터', '낚시꾼 큰배', '느긋한 낚시꾼', '“기다림이 절반이야.”', 4, 22, '낚시', '물고기를 낚는다.');
  F('barracks', '병영', '백부장', '엄격한 백부장', '“명령은 한 번만 한다.”', 5, 22, '모병·훈련', '병사를 모으고 훈련한다.');
  F('trainfield', '훈련장', '교관', '호탕한 교관', '“한 번 더! 아직 살았잖아!”', 6, 21, '훈련', '노예와 동물을 훈련한다.');
  F('wall', '성벽', '경비대', '졸린 경비병', '“밤에는 조용히 해 주세요.”', 0, 24, '방어', '성을 지킨다. 방어력이 오른다.');
  F('watchtower', '망루', '망보기', '눈 밝은 망보기', '“저기, 먼지가 일어.”', 0, 24, '정찰', '주변을 살핀다. 사건을 미리 안다.');
  F('temple', '신전', '담월', '낮은 목소리의 사제', '“빛이 함께하오.”', 0, 24, '축복·치유', '민심과 충성을 올린다.');
  F('healer', '치유소', '세린', '다정한 치유사', '“다친 사람은 그냥 지나치면 안 돼요.”', 0, 24, '치료', '상처와 부상을 치료한다.');
  F('library', '도서관', '사서 은하', '조용한 사서', '“책은 조용히 읽는 거예요.”', 9, 18, '연구', '기술을 연구한다.');
  F('magiclab', '마법 연구소', '마도사', '괴짜 마도사', '“위험하면 멀리 서 있게.”', 10, 18, '비술 연구', '새 비술을 익힌다.');
  F('school', '학교', '훈장', '엄한 선생', '“글을 알아야 사람을 다스리지.”', 8, 16, '교육', '자녀를 가르친다.');
  F('guardhouse', '경비대 본부', '경비대장', '원칙주의자 경비대장', '“법은 모두에게 같다.”', 0, 24, '치안', '치안을 올리고 도둑을 잡는다.');
  F('prison', '감옥', '간수', '무뚝뚝한 간수', '“조용히 하면 조용히 나가지.”', 0, 24, '수감·설득', '잡은 자를 가두고 설득한다.');
  F('kennel', '동물 우리', '사육사', '짐승을 사랑하는 사육사', '“이 녀석들은 목소리를 알아요.”', 6, 20, '동물 수용', '동물을 기르고 훈련한다.');
  F('slavepen', '노예 우리', '사슬지기', '무서운 사슬지기', '“고개 숙이면 아프지 않아.”', 0, 24, '노예 수용', '노예를 기르고 강화한다.');
  F('warehouse', '창고', '창고지기', '꼼꼼한 창고지기', '“세어 두었으니 틀리면 이야기해.”', 6, 20, '보관·무역', '물건을 보관하고 무역품을 쌓는다.');
  F('tradeoffice', '무역 사무소', '상단 회계사', '셈에 밝은 회계사', '“이익은 숫자로 말해요.”', 8, 19, '무역로', '무역로를 열고 호위를 붙인다.');
  F('guild', '길드', '길드장', '노련한 길드장', '“일은 정직하게, 값은 제대로.”', 7, 20, '의뢰', '의뢰를 받고 평판을 쌓는다.');
  F('auction', '경매소', '경매사', '말 빠른 경매사', '“더 없어요? 한 번, 두 번!”', 10, 19, '경매', '물건을 경매로 높은 값에 판다.');
  F('shrine', '사당', '무당', '신비로운 무당', '“신은 조용히 보고 있어.”', 0, 24, '축복', '운과 평판을 올린다.');
  F('plaza', '광장', '광장 사람들', '사람들', '“오늘도 소식이 많아.”', 0, 24, '축제·소문', '축제를 열고 소문을 듣는다.');
  F('garden', '정원', '정원사', '온화한 정원사', '“꽃은 기다려 주면 피어요.”', 6, 19, '휴식·인연', '쉬고 인연을 만난다.');

  window.facKey = function (id) { return (G.place || 'village') + '/' + id; };
  window.facState = function (id) {
    if (!G.fac) G.fac = {};
    var k = facKey(id);
    if (!G.fac[k]) G.fac[k] = { lv: 1, hag: 0, used: 0 };
    return G.fac[k];
  };
  window.facOpenNow = function (id) {
    var f = FACIL[id]; if (!f) return false;
    var h = G.hour;
    if (f.close > 24) return h >= f.open || h < (f.close - 24);
    return h >= f.open && h < f.close;
  };
  window.facRegionList = function () {
    var r = REG[G.place] || {};
    var base = ['shop', 'inn', 'market', 'plaza'];
    if (r.forge) base.push('smithy', 'smelter');
    if (r.kitchen) base.push('kitchen');
    if (r.fish && r.fish.length) base.push('fishing');
    if (r.inn) base.push('tavern');
    if (r.hunts && r.hunts.length) base.push('pasture');
    if (r.gathers && (r.gathers.ore || r.gathers.stone)) base.push('mine', 'quarry');
    if (r.gathers && r.gathers.wood) base.push('lumber');
    if (r.gathers && r.gathers.food) base.push('farm');
    if (G.place === 'capital') base.push('embassy', 'library', 'school', 'guardhouse', 'prison', 'auction', 'armory', 'tradeoffice', 'magiclab');
    if (G.place === 'domain' || G.place === 'village') base.push('barracks', 'wall', 'watchtower', 'temple', 'healer', 'guild', 'warehouse', 'kennel', 'slavepen', 'trainfield', 'carpentry', 'leather', 'weaver', 'alchemy', 'shrine', 'garden');
    if (G.place === 'port' || G.place === 'coast') base.push('tradeoffice', 'warehouse', 'guild', 'tavern', 'embassy');
    if (G.place === 'temple') base.push('temple', 'shrine', 'healer');
    var seen = {}; return base.filter(function (x) { if (seen[x] || !FACIL[x]) return false; seen[x] = 1; return true; });
  };
  ACT.facEnter = function (id) {
    var f = FACIL[id]; if (!f) return;
    var st = facState(id);
    var open = facOpenNow(id);
    var html = '<div class="actline">' + (REG[G.place] ? REG[G.place].name : '') + ' · ' + f.name + ' ' + st.lv + '단계</div>' +
      '<h3>' + f.owner + ' · ' + f.personality + '</h3>' +
      '<p class="lead">“' + f.line + '”</p>' +
      '<p class="small">' + (typeof traitLine==='function'?traitLine('시설 주인',id,f.owner):'') + '</p><p class="small">' + f.desc + ' · 영업 ' + (f.close > 24 ? f.open + '시~' + (f.close - 24) + '시' : f.open + '시~' + f.close + '시') + (open ? ' · 지금 열려 있다' : ' · 지금은 닫혀 있다') + '</p>';
    if (!open) {
      html += '<div class="warnbox">지금은 문을 닫았다. 영업 시간에 다시 오자.</div>';
      html += '<button class="btn ghost wide mt10" onclick="closeModal()">나간다</button>';
      modal(html); return;
    }
    html += '<div class="grid2 mt10">' + facActions(id).map(function (a) {
      return '<button class="btn ' + (a[2] || '') + '" onclick="closeModal();' + a[1] + '">' + a[0] + '</button>';
    }).join('') + '</div>';
    html += '<button class="btn gold wide mt10" onclick="A(\'facHaggle\',\'' + id + '\')">값을 깎아 본다</button>';
    html += '<button class="btn ghost wide mt10" onclick="closeModal()">나간다</button>';
    modal(html);
  };
  function facActions(id) {
    var f = FACIL[id], A2 = [];
    if (f.fn.indexOf('사고팔기') >= 0) A2.push(['물건 사고팔기', "go('shop')"]);
    if (f.fn.indexOf('제작') >= 0) A2.push(['제작·강화', "go('forge')"]);
    if (f.fn.indexOf('요리') >= 0) A2.push(['요리하기', "go('kitchen')"]);
    if (f.fn.indexOf('휴식') >= 0) A2.push(['하룻밤 잔다', "ACT.inn()"]);
    if (f.fn.indexOf('무리') >= 0) A2.push(['무리에 사람을 들인다', "go('band');UI.bandTab='고용';render()"]);
    if (f.fn.indexOf('외교') >= 0) A2.push(['외교한다', "go('city');UI.cityTab='외교';render()"]);
    if (f.fn.indexOf('모병') >= 0) A2.push(['병사를 모은다', "go('city');UI.cityTab='병력';render()"]);
    if (f.fn.indexOf('훈련') >= 0) A2.push(['훈련한다', "go('grow')"]);
    if (f.fn.indexOf('축복') >= 0) A2.push(['축복을 받는다 (금화 40)', "ACT.facBless('" + id + "')"]);
    if (f.fn.indexOf('치료') >= 0) A2.push(['상처를 치료한다 (약초 3)', "ACT.facHeal('" + id + "')"]);
    if (f.fn.indexOf('연구') >= 0) A2.push(['기술을 연구한다 (금화 80)', "ACT.facResearch('" + id + "')"]);
    if (f.fn.indexOf('비술') >= 0) A2.push(['비술을 익힌다 (금화 120)', "ACT.facMagic('" + id + "')"]);
    if (f.fn.indexOf('교육') >= 0) A2.push(['자녀를 가르친다', "go('family')"]);
    if (f.fn.indexOf('치안') >= 0) A2.push(['순찰을 돌린다', "ACT.patrol()"]);
    if (f.fn.indexOf('의뢰') >= 0) A2.push(['의뢰를 받는다', "go('quest')"]);
    if (f.fn.indexOf('경매') >= 0) A2.push(['물건을 경매한다', "ACT.facAuction('" + id + "')"]);
    if (f.fn.indexOf('시세') >= 0 || f.fn.indexOf('흥정') >= 0) A2.push(['시세를 본다', "go('shop')"]);
    if (f.fn.indexOf('채광') >= 0) A2.push(['광석을 캔다', "ACT.gather('ore')"]);
    if (f.fn.indexOf('석재') >= 0) A2.push(['돌을 캔다', "ACT.gather('stone')"]);
    if (f.fn.indexOf('벌목') >= 0) A2.push(['나무를 벤다', "ACT.gather('wood')"]);
    if (f.fn.indexOf('곡식') >= 0) A2.push(['곡식을 거둔다', "ACT.gather('food')"]);
    if (f.fn.indexOf('가죽') >= 0) A2.push(['가죽을 얻는다', "ACT.gather('food')"]);
    if (f.fn.indexOf('낚시') >= 0) A2.push(['낚시한다', "go('fish')"]);
    if (f.fn.indexOf('무역로') >= 0) A2.push(['무역로를 연다', "ACT.tradeOpen()"]);
    if (f.fn.indexOf('정찰') >= 0) A2.push(['주변을 살핀다', "ACT.facScout('" + id + "')"]);
    if (f.fn.indexOf('축제') >= 0) A2.push(['축제를 연다', "ACT.festival()"]);
    if (f.fn.indexOf('인연') >= 0) A2.push(['인연을 만난다', "go('love')"]);
    if (f.fn.indexOf('수감') >= 0) A2.push(['포로를 설득한다', "go('prisoners')"]);
    if (f.fn.indexOf('보관') >= 0) A2.push(['물건을 팔아 정리한다', "ACT.sellAll()"]);
    if (f.fn.indexOf('동물') >= 0) A2.push(['동물을 기른다', "go('beasts')"]);
    if (f.fn.indexOf('노예') >= 0) A2.push(['노예를 기른다', "go('slaves')"]);
    if (!A2.length) A2.push(['둘러본다', "ACT.facLook('" + id + "')"]);
    return A2.slice(0, 6);
  }
  ACT.facLook = function (id) { toast(FACIL[id].owner + '이(가) 고개를 끄덕였다'); };
  ACT.facBless = function (id) {
    if (G.gold < 40) { toast('금화 40이 필요하다'); return; }
    gold(-40);
    if (G.city.founded) G.city.mood = clamp(G.city.mood + 4, 0, 100);
    G.buff = { atk: 2, def: 2, agi: 1 }; addRep(placeRepKey(), 2);
    toast('축복을 받았다 · 기운이 오른다'); facUsed(id);
  };
  ACT.facHeal = function (id) {
    if (!hasItem('herb', 3)) { toast('약초 3이 필요하다'); return; }
    takeItem('herb', 3); G.hp = hpMax(); G.fatigue = clamp(G.fatigue - 25, 0, 100);
    beastList().forEach(function (b) { b.hp = beastStat(b).hp; b.injury = 0; });
    slaveList().forEach(function (s) { s.hp = slaveStat(s).hp; s.injury = 0; });
    toast('상처를 모두 치료했다'); facUsed(id);
  };
  ACT.facResearch = function (id) {
    if (G.gold < 80) { toast('금화 80이 필요하다'); return; }
    gold(-80); advance(3);
    if (G.city.founded) G.city.tech = (G.city.tech || 0) + 1;
    G.mastery.craft = (G.mastery.craft || 0) + 2;
    toast('기술을 연구했다'); facUsed(id);
  };
  ACT.facMagic = function (id) {
    if (G.gold < 120) { toast('금화 120이 필요하다'); return; }
    var pool = Object.keys(SKILLS).filter(function (k) { return G.skills.indexOf(k) < 0 && k.indexOf('js_') !== 0; });
    if (!pool.length) { toast('더 익힐 비술이 없다'); return; }
    gold(-120); var s = pick(pool); learnSkill(s); facUsed(id);
  };
  ACT.facAuction = function (id) {
    var list = bagList(function (it) { return it.kind === '재료' || it.kind === '장비'; });
    if (!list.length) { toast('팔 물건이 없다'); return; }
    var x = pick(list);
    var price = Math.round((x.it.price || 20) * (1.1 + Math.random() * .8));
    takeItem(x.id, 1); gold(price);
    toast(x.it.name + '을(를) ' + price + '금화에 경매했다'); facUsed(id); render();
  };
  ACT.facScout = function (id) {
    advance(2);
    var r = REG[G.place];
    toast('주변을 살폈다 · ' + (r && r.mobs && r.mobs.length ? MON[r.mobs[0]].name + '이(가) 가까이 있다' : '조용하다'));
    facUsed(id);
  };
  function facUsed(id) { var st = facState(id); st.used++; checkFacLevel(id); render(); }
  function checkFacLevel(id) {
    var st = facState(id);
    var want = 1 + Math.floor(st.used / 4);
    if (want > st.lv && st.lv < 4) {
      st.lv = Math.min(4, want);
      toast(FACIL[id].name + '이(가) ' + st.lv + '단계로 커졌다');
    }
  }
  ACT.facUpgrade = function (id) {
    var st = facState(id);
    if (st.lv >= 4) { toast('더 키울 수 없다'); return; }
    var cost = 60 * st.lv * st.lv;
    if (G.gold < cost) { toast('금화 ' + cost + '이 필요하다'); return; }
    gold(-cost); st.lv++;
    toast(FACIL[id].name + ' ' + st.lv + '단계'); render();
  };
  /* 값 흥정: 손가락으로 1~10 중 숫자를 고른다. 주인의 숨은 숫자와 가까울수록 크게 깎인다. */
  ACT.facHaggle = function (id) {
    var f = FACIL[id]; var st = facState(id);
    var html = '<h3>값 흥정 · ' + f.name + '</h3>' +
      '<p class="lead">' + f.owner + ': “값은 정해져 있어.”<br>숫자를 하나 골라 보자. 주인이 생각한 숫자와 가까우면 깎아 준다.</p>' +
      '<div class="grid3">';
    for (var i = 1; i <= 10; i++) html += '<button class="btn" onclick="closeModal();A(\'facHagglePick\',\'' + id + '\',' + i + ')">' + i + '</button>';
    html += '</div><button class="btn ghost wide mt10" onclick="closeModal()">그만두기</button>';
    modal(html);
  };
  ACT.facHagglePick = function (id, pickN) {
    var f = FACIL[id], st = facState(id);
    var secret = 1 + rnd(10);
    var gap = Math.abs(secret - pickN);
    var owner = f.owner;
    if (gap === 0) {
      st.hag = Math.min(5, (st.hag || 0) + 1); G.stats.haggles = (G.stats.haggles || 0) + 1;
      G.haggleBonus = 15;
      modal('<h3>값 흥정</h3><p class="lead">' + owner + ': “…눈썰미가 있군.”<br>주인이 웃으며 값을 15% 깎아 주었다. 다음 사고팔기에 값이 싸진다.</p><button class="btn gold wide" onclick="closeModal();render()">좋다</button>');
    } else if (gap <= 2) {
      G.haggleBonus = 7; G.stats.haggles = (G.stats.haggles || 0) + 1;
      modal('<h3>값 흥정</h3><p class="lead">' + owner + ': “조금은 깎아 줄게.”<br>값을 7% 깎아 주었다.' + (secret !== pickN ? ' (주인의 숫자는 ' + secret + '이었다)' : '') + '</p><button class="btn wide" onclick="closeModal();render()">좋다</button>');
    } else if (gap >= 7) {
      G.haggleBonus = -5;
      modal('<h3>값 흥정</h3><p class="lead">' + owner + ': “그런 식이면 안 팔아.”<br>값이 5% 올랐다. 주인이 토라졌다. (주인의 숫자는 ' + secret + '이었다)</p><button class="btn ghost wide" onclick="closeModal();render()">그렇구나</button>');
    } else {
      G.haggleBonus = 0;
      modal('<h3>값 흥정</h3><p class="lead">' + owner + ': “애매하네.”<br>값은 그대로다. (주인의 숫자는 ' + secret + '이었다)</p><button class="btn wide" onclick="closeModal();render()">그렇구나</button>');
    }
    achCheck();
  };
  window.facBonusPct = function () { var v = G.haggleBonus || 0; G.haggleBonus = 0; return v; };
})();
