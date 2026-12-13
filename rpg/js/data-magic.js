/* ── 마법: 갈래 · 값 · 위험 · 배움 · 법 ───────────────────── */
(function () {
  var SCH = [
    ['불', '불꽃을 다룬다. 마르고 타기 쉬운 것에 강하다.', '#c9553a'],
    ['물', '물과 물기를 다룬다. 불을 누르고 숨을 준다.', '#3a7fa0'],
    ['바람', '바람을 밀고 당긴다. 먼 곳에 닿는다.', '#7fa0a8'],
    ['땅', '흙과 돌을 다룬다. 느리지만 단단하다.', '#8a6a46'],
    ['번개', '짧고 빠르다. 여럿을 한 번에 때린다.', '#c8b44a'],
    ['얼음', '멈추고 붙인다. 불에 약하다.', '#6a9ac0'],
    ['빛', '비추고 정화한다. 언데드에 강하다.', '#e0d08a'],
    ['어둠', '가리고 삼킨다. 빛에 약하다.', '#5a4a6a'],
    ['죽음', '시체와 망자를 다룬다. 신전이 금한다.', '#5a5a52'],
    ['생명', '상처를 닫고 기운을 돌린다.', '#6a9a6a'],
    ['정령', '바람·불·물·흙의 정령과 말한다.', '#6a8a8a'],
    ['주술', '뼈·깃·약초로 저주와 축원을 건다.', '#8a6a4a'],
    ['룬', '글자와 마법진에 힘을 새긴다.', '#8a7a5a'],
    ['정신', '환각·최면·기억을 건드린다.', '#7a5a8a'],
    ['시간', '짧게 되돌린다. 값이 무겁다.', '#8a8a9a'],
    ['공간', '자리를 건너뛴다. 어긋나면 몸이 상한다.', '#5a7a8a'],
    ['노래', '소리와 리듬으로 건다. 음유시인의 길.', '#9a7a5a']
  ];
  window.MAG_SCHOOLS = {};
  SCH.forEach(function (s, i) { MAG_SCHOOLS[s[0]] = { id: i, name: s[0], desc: s[1], color: s[2] }; });

  var SP = [];
  function sp(id, name, school, tier, mp, hp, mat, risk, kind, power, elem, desc, extra) {
    var o = { id: id, name: name, school: school, tier: tier, mp: mp, hp: hp || 0, mat: mat || null, risk: risk, kind: kind, power: power, elem: elem || school, desc: desc };
    if (extra) for (var k in extra) o[k] = extra[k];
    SP.push(o);
  }
  /* 불 */
  sp('spark2', '불티', '불', 1, 6, 0, null, .04, 'attack', 14, '불', '손끝에서 불티가 튄다.');
  sp('fireball', '불덩이', '불', 2, 16, 0, [['herb', 1]], .1, 'attack', 38, '불', '작은 불덩이를 던진다.');
  sp('flamewall', '불벽', '불', 3, 30, 0, [['ore', 1]], .18, 'attack', 66, '불', '앞을 불로 막는다.');
  sp('emberrain', '불비', '불', 4, 44, 0, [['ore', 2]], .25, 'attack', 88, '불', '하늘에서 불티가 쏟아진다.');
  /* 물 */
  sp('waterwhip', '물채찍', '물', 1, 7, 0, null, .05, 'attack', 16, '물', '물을 채찍처럼 휘두른다.');
  sp('wave', '물결', '물', 2, 18, 0, null, .1, 'attack', 34, '물', '물결로 밀어낸다.');
  sp('drown', '숨죄기', '물', 3, 28, 0, [['fish', 1]], .2, 'attack', 58, '물', '허파를 물로 채운다.');
  sp('tide', '큰물', '물', 4, 46, 0, [['salt', 1]], .24, 'attack', 86, '물', '발밑을 물로 채운다.');
  /* 바람 */
  sp('gust', '돌풍', '바람', 1, 6, 0, null, .05, 'attack', 12, '바람', '바람으로 밀어낸다.');
  sp('cutwind', '칼바람', '바람', 2, 16, 0, null, .1, 'attack', 36, '바람', '바람을 칼처럼 세운다.');
  sp('stormwall', '폭풍벽', '바람', 3, 32, 0, [['feather', 1]], .2, 'attack', 62, '바람', '바람의 벽을 세운다.');
  sp('fly', '나는 걸음', '바람', 3, 24, 0, [['feather', 2]], .15, 'utility', 0, '바람', '잠시 하늘을 딛는다.', { travel: 3 });
  /* 땅 */
  sp('stone', '돌던지기', '땅', 1, 6, 0, null, .05, 'attack', 15, '땅', '돌을 띄워 던진다.');
  sp('stonewall', '돌벽', '땅', 2, 15, 0, null, .08, 'buff', 10, '땅', '방어가 오른다.', { buff: { def: 10 } });
  sp('quake', '땅울림', '땅', 3, 34, 0, [['stone', 1]], .2, 'attack', 64, '땅', '발밑을 흔든다.');
  sp('grave', '무덤 벌리기', '땅', 4, 40, 0, [['boneash', 2]], .28, 'attack', 80, '땅', '땅을 벌려 삼킨다.');
  /* 번개 */
  sp('static', '정전기', '번개', 1, 7, 0, null, .06, 'attack', 14, '번개', '따끔하게 튄다.');
  sp('bolt2', '번개줄기', '번개', 2, 20, 0, [['ore', 1]], .14, 'attack', 42, '번개', '곧게 내리친다.');
  sp('chain', '연쇄 번개', '번개', 3, 30, 0, [['ore', 1]], .2, 'attack', 56, '번개', '여럿에게 튄다.', { hits: 2 });
  sp('thunder', '천둥', '번개', 4, 48, 0, [['crystal', 1]], .3, 'attack', 92, '번개', '하늘을 울린다.');
  /* 얼음 */
  sp('frost', '서리', '얼음', 1, 6, 0, null, .05, 'attack', 13, '얼음', '서리가 내린다.');
  sp('icewall', '얼음벽', '얼음', 2, 16, 0, null, .1, 'buff', 12, '얼음', '방어가 오른다.', { buff: { def: 12 } });
  sp('freeze2', '얼려 붙이기', '얼음', 3, 24, 0, [['salt', 1]], .16, 'curse', 0, '얼음', '발을 붙인다.', { status: 'freeze' });
  sp('blizzard', '눈보라', '얼음', 4, 42, 0, [['salt', 2]], .26, 'attack', 84, '얼음', '눈보라를 부른다.');
  /* 빛 */
  sp('light', '빛줄기', '빛', 1, 5, 0, null, .04, 'attack', 12, '빛', '빛으로 비춘다. 언데드에 강하다.', { strong: ['언데드', '어둠'] });
  sp('purify', '정화', '빛', 2, 14, 0, [['herb', 1]], .08, 'heal', 30, '빛', '상처와 독을 씻는다.', { cure: 1 });
  sp('sunlance', '햇빛 창', '빛', 3, 30, 0, [['crystal', 1]], .18, 'attack', 64, '빛', '햇빛을 창으로 세운다.', { strong: ['언데드', '어둠'] });
  sp('sanctuary', '성역', '빛', 4, 40, 0, [['silver', 1]], .2, 'buff', 20, '빛', '언데드가 가까이 못 온다.', { buff: { def: 20 }, ward: '언데드' });
  /* 어둠 */
  sp('shadowbind', '그림자 묶기', '어둠', 1, 7, 0, null, .07, 'curse', 0, '어둠', '그림자로 발을 묶는다.', { status: 'freeze' });
  sp('darkbolt', '어둠 화살', '어둠', 2, 18, 0, null, .12, 'attack', 40, '어둠', '어둠을 화살로 만든다.');
  sp('blind', '눈 가리기', '어둠', 2, 15, 0, [['silk', 1]], .12, 'curse', 0, '어둠', '눈을 가린다.', { status: 'blind' });
  sp('nightfall', '밤 내리기', '어둠', 4, 46, 0, [['ghostwater', 1]], .28, 'attack', 90, '어둠', '한낮을 밤으로 만든다.');
  /* 죽음 */
  sp('bonedart', '뼈 화살', '죽음', 2, 16, 0, [['bone', 1]], .14, 'attack', 38, '죽음', '뼈를 뽑아 던진다.');
  sp('drainlife', '숨 빼앗기', '죽음', 2, 18, 0, null, .18, 'attack', 30, '죽음', '상대의 숨을 조금 가져온다.', { drain: 1 });
  sp('corpseburst', '시체 터뜨리기', '죽음', 3, 30, 4, [['boneash', 1]], .24, 'attack', 60, '죽음', '시체의 기운을 터뜨린다.');
  sp('raise1', '해골 부리기', '죽음', 3, 34, 6, [['bone', 2]], .3, 'summon', 0, '죽음', '해골 하나를 세운다.', { summon: 'skeleton' });
  sp('wail', '망자의 울음', '죽음', 4, 40, 8, [['boneash', 2]], .32, 'attack', 84, '죽음', '죽은 자리의 울음이 퍼진다.', { fear: 1 });
  /* 생명 */
  sp('mend', '상처 닫기', '생명', 1, 8, 0, [['herb', 1]], .03, 'heal', 26, '생명', '상처를 닫는다.');
  sp('regen', '기운 돌리기', '생명', 2, 16, 0, [['herb', 2]], .06, 'heal', 48, '생명', '기운을 돌린다.');
  sp('revive', '숨 돌리기', '생명', 4, 60, 15, [['mandrake', 1]], .35, 'revive', 40, '생명', '꺼진 숨을 다시 돌린다. 값이 무겁다.');
  /* 정령 */
  sp('spiritcall', '정령 부르기', '정령', 2, 18, 0, [['feather', 1]], .12, 'attack', 32, '정령', '정령이 대신 때린다.');
  sp('spiritwall', '정령의 벽', '정령', 3, 26, 0, [['herb', 1]], .15, 'buff', 14, '정령', '정령이 막아 선다.', { buff: { def: 14 } });
  sp('elemental', '큰 정령', '정령', 4, 50, 10, [['crystal', 1]], .3, 'attack', 96, '정령', '큰 정령을 부른다.');
  /* 주술 */
  sp('jinx', '액막이', '주술', 1, 6, 0, [['bone', 1]], .08, 'curse', 0, '주술', '작은 액을 건다.', { status: 'weak' });
  sp('cursepain', '아픔 저주', '주술', 2, 14, 2, [['bone', 1], ['feather', 1]], .15, 'attack', 30, '주술', '뼈와 깃으로 아픔을 건다.');
  sp('raincall', '비 부르기', '주술', 2, 18, 0, [['feather', 1]], .1, 'weather', 0, '주술', '비를 부른다.', { weather: '비' });
  sp('sicken', '병 들이기', '주술', 3, 24, 2, [['herb', 1]], .18, 'curse', 0, '주술', '병을 옮긴다.', { status: 'poison' });
  sp('ancestor', '조상의 힘', '주술', 3, 30, 4, [['boneash', 2]], .22, 'buff', 16, '주술', '조상의 힘을 빌린다.', { buff: { atk: 16 } });
  sp('hexkill', '죽음 저주', '주술', 4, 44, 10, [['bone', 3], ['feather', 2]], .35, 'attack', 88, '주술', '이름을 부르고 저주한다.', { forbidden: 1 });
  /* 룬 */
  sp('runeward', '룬 수호', '룬', 2, 16, 0, [['silver', 1]], .08, 'buff', 16, '룬', '룬을 새겨 막는다.', { buff: { def: 16 } });
  sp('runeblast', '룬 터뜨리기', '룬', 3, 28, 0, [['silver', 1]], .18, 'attack', 54, '룬', '새긴 룬을 터뜨린다.');
  sp('seal', '봉인', '룬', 3, 26, 0, [['silver', 2]], .2, 'curse', 0, '룬', '움직임을 봉한다.', { status: 'freeze' });
  sp('gate', '마법진 문', '룬', 4, 46, 0, [['silver', 2], ['crystal', 1]], .3, 'move', 0, '룬', '마법진으로 먼 곳에 선다.', { travel: 12 });
  /* 정신 */
  sp('daze', '정신 흐리기', '정신', 1, 7, 0, null, .08, 'curse', 0, '정신', '정신을 흐린다.', { status: 'weak' });
  sp('hypno', '최면', '정신', 2, 18, 0, [['silk', 1]], .16, 'curse', 0, '정신', '눈을 맞추면 못 움직인다.', { status: 'freeze' });
  sp('memorycut', '기억 자르기', '정신', 4, 40, 6, [['ghostwater', 1]], .3, 'mind', 0, '정신', '기억 한 조각을 자른다.', { forbidden: 1 });
  /* 시간 */
  sp('rewind', '되돌리기', '시간', 4, 50, 12, [['moontear', 1]], .32, 'time', 0, '시간', '짧게 되돌린다. 값이 무겁다.', { rewind: 1 });
  sp('slow', '느리게', '시간', 2, 20, 0, [['silver', 1]], .14, 'curse', 0, '시간', '움직임을 늦춘다.', { status: 'weak' });
  /* 공간 */
  sp('blink', '순간이동', '공간', 3, 30, 0, [['crystal', 1]], .22, 'move', 0, '공간', '가까운 곳으로 건너뛴다.', { travel: 5 });
  sp('rift', '틈 열기', '공간', 4, 46, 8, [['crystal', 2]], .34, 'attack', 90, '공간', '공간을 찢는다.');
  /* 노래 */
  sp('lullaby', '자장가', '노래', 1, 6, 0, null, .05, 'curse', 0, '노래', '잠이 오게 한다.', { status: 'weak' });
  sp('warhymn', '전투가', '노래', 2, 14, 0, null, .06, 'buff', 12, '노래', '동료의 힘을 올린다.', { buff: { atk: 12 } });
  sp('songoflight', '빛의 노래', '노래', 3, 24, 0, [['silver', 1]], .12, 'heal', 36, '노래', '노래로 상처를 감싼다.');
  sp('dirge', '장송가', '노래', 3, 26, 0, null, .16, 'attack', 50, '노래', '죽은 자를 위한 노래가 적을 흔든다.', { strong: ['언데드'] });
  window.MAG_SPELLS = SP;
  window.spellById = function (id) { return byId(SP, id); };

  /* 쓰는 사람: 규칙·값·금기·말투 */
  var CAST = [
    ['마법사', '책과 계산으로 힘을 빌린다. 재료를 아낀다.', '수업료와 재료', '검은 책은 읽지 않는다', '“계산대로 하면 크게 다치지는 않소.”'],
    ['마탑 소속', '탑의 규칙을 따른다. 허가 없이 큰 마법을 쓰면 벌을 받는다.', '탑에 보고와 세금', '탑 밖에서 탑의 비법을 쓰는 것', '“탑의 이름으로 말하오.”'],
    ['떠돌이 마법사', '값을 먼저 받고 일한다. 재료가 떨어지면 빚을 진다.', '은화와 재료', '한 마을에 오래 머무는 것', '“값부터 이야기하지.”'],
    ['주술사', '뼈와 깃으로 부족의 신을 부른다. 값은 몸과 핏값.', '핏값과 제물', '조상의 이름을 함부로 부르기', '“피가 값을 치를 것이다.”'],
    ['사제', '기도로 빌린다. 빌린 것은 갚아야 한다.', '기도와 봉헌', '다른 신의 이름으로 기도하기', '“빛이 너를 재 보신다.”'],
    ['성기사', '맹세로 힘을 얻는다. 맹세를 어기면 힘이 빠진다.', '맹세와 봉사', '맹세를 어기는 것', '“맹세에 걸고 막겠다.”'],
    ['음유시인', '노래와 리듬으로 건다. 관중이 있어야 강하다.', '관중과 노래', '같은 노래를 값 없이 두 번', '“한 소절 들려주지.”'],
    ['연금술사', '재료를 섞는다. 가끔 터진다.', '값비싼 재료', '자기 피를 재료로 쓰기', '“섞기 전에 뒤로 가.”'],
    ['마녀', '숲과 달의 힘을 빌린다. 마을이 두려워한다.', '달빛과 약속', '약속한 것을 안 주기', '“달이 기다린다.”'],
    ['무당', '신을 모시고 액을 푼다. 신이 싫어하면 값이 크다.', '굿과 제물', '신을 시험하기', '“신은 조용히 보고 있어.”'],
    ['룬장이', '드워프의 룬을 새긴다. 글자가 틀리면 돌아온다.', '쇠와 돌', '룬을 반쯤 새기기', '“글자는 거짓말을 안 한다.”'],
    ['노래지기', '엘프의 노래로 나무와 바람을 부른다. 오래 산다.', '노래와 시간', '나무를 베는 것', '“숲이 아직 노래를 기억한다.”']
  ];
  window.MAG_CASTERS = CAST;

  window.magicInit = function () {
    if (!G.magic) G.magic = {};
    var M = G.magic;
    if (!M.known) M.known = {};
    if (!M.skill) M.skill = {};
    if (!M.fail) M.fail = 0;
    if (!M.cast) M.cast = 0;
    if (!M.wanted) M.wanted = 0;
    if (!M.curse) M.curse = null;
    if (M.madness === undefined) M.madness = 0;
    if (!M.booksRead) M.booksRead = 0;
    return M;
  };
  function schoolSkill(s) { var M = magicInit(); return M.skill[s] || 0; }
  window.magicSkill = schoolSkill;
  window.learnSpell = function (id, quiet) {
    var s = spellById(id); if (!s) return false;
    var M = magicInit();
    if (M.known[id]) return false;
    M.known[id] = 1;
    M.skill[s.school] = (M.skill[s.school] || 0) + 1;
    if (!quiet) toast('마법을 익혔다 · ' + s.name + ' (' + s.school + ')');
    return true;
  };
  window.knownSpells = function () {
    var M = magicInit();
    return SP.filter(function (s) { return M.known[s.id]; });
  };
  window.magicLearning = function () {
    var M = magicInit();
    return Object.keys(M.skill).map(function (k) { return { school: k, n: M.skill[k], text: k + ' ' + (M.skill[k] >= 5 ? '익숙함' : M.skill[k] >= 3 ? '조금 앎' : '입문') }; });
  };

  /* 왕국 법: 지금 있는 나라의 마법 규칙 */
  window.magicPolicyHere = function () {
    if (window.kingdomHere) { var k = kingdomHere(); if (k && k.magic) return k.magic; }
    return '허용';
  };
  window.castSpell = function (id, opt) {
    opt = opt || {};
    var s = spellById(id), M = magicInit();
    if (!s) return { ok: false, msg: '없는 마법' };
    if (!M.known[id]) return { ok: false, msg: '아직 배우지 않았다' };
    var e = eff();
    if (G.mp < s.mp) return { ok: false, msg: '마력이 모자란다 (' + s.mp + ' 필요)' };
    if (s.hp && G.hp <= s.hp + 1) return { ok: false, msg: '핏값을 치를 만큼 체력이 없다' };
    if (s.mat) for (var i = 0; i < s.mat.length; i++) if (!hasItem(s.mat[i][0], s.mat[i][1])) return { ok: false, msg: itemName(s.mat[i][0]) + ' ' + s.mat[i][1] + '이(가) 필요하다' };
    // 법
    var policy = magicPolicyHere();
    var banned = (policy === '금지') || (policy === '제한' && s.tier >= 3);
    if (banned && !opt.secret) {
      M.wanted = 1;
      if (window.magicArrest) magicArrest(policy);
      return { ok: false, msg: policy === '금지' ? '이 나라에서는 마법이 금지되어 있다. 신고당했다.' : '이 나라에서는 큰 마법을 금한다. 신고당했다.', crime: 1 };
    }
    // 값
    G.mp -= s.mp;
    if (s.hp) G.hp = Math.max(1, G.hp - s.hp);
    if (s.mat) s.mat.forEach(function (m) { takeItem(m[0], m[1]); });
    M.cast++;
    // 성공 판정
    var bonus = schoolSkill(s.school) * 0.05 + (opt.focus ? 0.1 : 0) - (s.tier - 1) * 0.04;
    var failChance = clamp(s.risk - bonus, 0.01, 0.6);
    if (chance(failChance)) {
      M.fail++;
      var back = magicBacklash(s);
      return { ok: false, backlash: back, msg: '마법이 어긋났다 · ' + back.text, failChance: failChance };
    }
    var out = magicEffect(s, opt);
    out.ok = true; out.msg = out.msg || s.name + '이(가) 일었다.'; out.failChance = failChance;
    return out;
  };
  window.magicBacklash = function (s) {
    var M = magicInit(), e = hpMax();
    var kinds = ['역화', '폭발', '탈진', '저주', '정신'];
    var kind = pick(kinds);
    var text = '';
    if (kind === '역화') { var d = Math.round(e * (.08 + s.tier * .03)); G.hp = Math.max(1, G.hp - d); text = '역화가 얼굴로 되돌아왔다 · ' + d + ' 피해'; }
    else if (kind === '폭발') { var d2 = Math.round(e * .1); G.hp = Math.max(1, G.hp - d2); if (G.gold > 20) gold(-Math.round(G.gold * .05)); text = '손끝이 터졌다 · ' + d2 + ' 피해와 금화를 잃었다'; }
    else if (kind === '탈진') { G.fatigue = clamp(G.fatigue + 25, 0, 100); text = '기운이 쏙 빠졌다 · 몹시 지쳤다'; }
    else if (kind === '저주') { M.curse = { name: '마법의 액', days: 3, atk: -3 }; text = '액이 붙었다 · 사흘 동안 힘이 빠진다'; }
    else { M.madness = clamp(M.madness + 1, 0, 5); text = '정신이 흐려졌다 · 눈앞이 흔들린다'; }
    return { kind: kind, text: text };
  };
  window.magicEffect = function (s, opt) {
    var o = { msg: '', dmg: 0, heal: 0, status: '' };
    if (s.kind === 'attack') {
      var B = UI.battle;
      var power = s.power + Math.round((opt.focus ? 8 : 0)) + (G.level || 1);
      if (B && !B.done) {
        var mult = 1;
        if (s.strong && s.strong.indexOf(B.foe.family) >= 0) mult = 1.8;
        if (B.foe.elemWeak && B.foe.elemWeak.indexOf(s.elem) >= 0) mult = 1.6;
        var d = Math.max(1, Math.round(power * mult * (.9 + Math.random() * .2)) - Math.round(B.foe.def * .3));
        /* v32: 물에 젖은 적·불 곁의 적에게 주문이 어떻게 붙는가 */
        var sm = 1;
        if (window.TAC && TAC.spellMod) { try { sm = TAC.spellMod(s, B); } catch (e2) { } }
        if (sm !== 1) d = Math.max(1, Math.round(d * sm));
        hurtFoe(d);
        pushLog(s.name + '! ' + B.foe.name + '에게 ' + d + ' 피해' + (mult > 1 ? ' (약점을 찔렀다)' : '') +
          (sm < .9 ? ' · 젖은 몸이라 힘이 약해졌다' : sm > 1.2 ? ' · 젖은 몸에 세차게 튀었다' : ''), 'me');
        if (s.drain) { healHp(Math.round(d * .4)); }
        if (s.fear) { B.foeStatus.fear = 2; }
        o.dmg = d;
        if (B.foe.hp <= 0) { winBattle(); return o; }
        turnEnd(); return o;
      }
      o.dmg = power; o.msg = s.name + '이(가) 허공에 일었다 · 전투에서 쓰면 더 세다.';
      return o;
    }
    if (s.kind === 'heal') { var h = s.power + (schoolSkill(s.school) * 2); healHp(h); if (s.cure) { if (UI.battle) UI.battle.status = {}; } o.heal = h; o.msg = '상처가 닫혔다 · 체력 +' + h; return o; }
    if (s.kind === 'buff') {
      if (UI.battle) { UI.battle.spellBuff = s.buff; UI.battle.foeStatus.fear = s.ward ? 1 : 0; }
      o.msg = s.name + '이(가) 몸을 감쌌다'; return o;
    }
    if (s.kind === 'curse') {
      if (UI.battle) {
        UI.battle.foeStatus[s.status] = 3;
        pushLog(s.name + '! ' + UI.battle.foe.name + '이(가) 굳었다.', 'me');
        turnEnd(); return o;
      }
      o.msg = s.name + '이(가) 걸렸다'; return o;
    }
    if (s.kind === 'summon') {
      if (UI.battle) {
        UI.battle.allies.push({ kind: 'comp', id: 'summon', name: '부른 해골', hp: 30, maxHp: 30, atk: 12, def: 4 });
        pushLog('해골이 흙에서 일어났다.', 'me'); turnEnd(); return o;
      }
      o.msg = '해골이 일어났다'; return o;
    }
    if (s.kind === 'weather') { G.weather = s.weather; advance(1); o.msg = '하늘에서 비가 내린다'; return o; }
    if (s.kind === 'move') { advance(1); o.msg = '자리가 어긋났다 · ' + (s.travel || 1) + '시간만큼 걸음이 줄었다'; return o; }
    if (s.kind === 'time') { o.msg = '짧게 되돌렸다 · 상처가 조금 아물었다'; healHp(20); return o; }
    if (s.kind === 'mind') { o.msg = '기억 한 조각이 지워졌다'; if (G.magic) G.magic.madness = clamp(G.magic.madness + 1, 0, 5); return o; }
    if (s.kind === 'revive') { G.hp = Math.max(1, Math.round(hpMax() * .5)); o.msg = '숨이 돌아왔다'; return o; }
    return o;
  };
  /* 비술 전투 단추 */
  ACT.castInBattle = function (id) {
    var r = castSpell(id);
    if (!r.ok && !r.backlash) toast(r.msg);
    else if (r.ok) toast(r.msg);
    render();
  };
  ACT.openSpellbook = function (inBattle) {
    var list = knownSpells();
    if (!list.length) { modal('<h3>마법</h3><p class="lead">아직 익힌 마법이 없다. 마탑이나 스승, 책으로 배울 수 있다.</p><button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>'); return; }
    modal('<h3>익힌 마법</h3>' + list.map(function (s) {
      return '<button class="item" style="width:100%" onclick="closeModal();A(\'castInBattle\',\'' + s.id + '\')"><span class="ic">✦</span><span class="grow"><span class="nm">' + s.name + ' · ' + s.school + ' ' + s.tier + '단계</span><span class="ds">마력 ' + s.mp + (s.hp ? ' · 핏값 ' + s.hp : '') + (s.mat ? ' · ' + s.mat.map(function (m) { return itemName(m[0]) + ' ' + m[1]; }).join(' ') : '') + ' · ' + s.desc + '</span></span></button>';
    }).join('') + '<button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>');
  };
  /* 책으로 배우기 */
  window.readMagicBook = function (itemId) {
    var it = ITEMS[itemId], M = magicInit();
    if (!it) return { ok: false, msg: '없는 책' };
    if (!hasItem(itemId, 1)) return { ok: false, msg: '책이 없다' };
    if (it.bookRead) return { ok: false, msg: '이미 읽었다' };
    var school = it.book;
    var pool = SP.filter(function (s) { return s.school === school; });
    if (!pool.length) pool = SP.filter(function (s) { return s.school === '빛'; });
    var pickS = pool[Math.min(pool.length - 1, rnd(2))];
    advance(2);
    takeItem(itemId, 1);
    it.bookRead = 1;
    M.booksRead++;
    learnSpell(pickS.id, true);
    return { ok: true, spell: pickS.id, msg: it.name + '을(를) 읽고 ' + pickS.name + '을(를) 익혔다' };
  };
  ACT.readBook = function (id) { var r = readMagicBook(id); toast(r.msg); render(); };
  /* 금서 */
  window.forbiddenSpells = function () { return SP.filter(function (s) { return s.forbidden; }); };
  window.magicFacts = function () {
    var M = magicInit();
    return { schools: Object.keys(MAG_SCHOOLS).length, spells: SP.length, known: Object.keys(M.known).length, cast: M.cast, fails: M.fail, wanted: M.wanted, madness: M.madness };
  };
})();
