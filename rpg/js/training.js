/* ── 마을 교습소(훈련장): 금화로 '초급'까지만 배운다 ─────────────
   허수아비와 낡은 무기 걸이가 놓인 연습장. 금화를 내면 초급 기술과
   기초 숙련을 배울 수 있지만, 중급·고급은 여기서 팔지 않는다.
   그 위는 직접 부딪혀 익히거나 숨은 스승·비법서를 찾아야 한다. */
(function () {
  'use strict';
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /* 교습소가 가르치는 것: 모두 '초급' 한 칸 */
  var LESSON = [
    { id: 'sword', n: '초급 검술', gold: 40, m: ['combat', 6], sk: 'wind', use: '검을 쥐고 베는 기본. 공격이 조금 는다.', b: { atk: 1 } },
    { id: 'bow', n: '초급 사격', gold: 40, m: ['hunt', 6], sk: '', use: '활시위를 당기는 기본. 사냥이 쉬워진다.', b: { atk: 1 } },
    { id: 'guard', n: '초급 방어', gold: 35, m: ['combat', 4], sk: 'shield', use: '방패를 세우는 기본. 방어가 는다.', b: { def: 2 } },
    { id: 'smith', n: '초급 대장', gold: 45, m: ['smith', 6], sk: '', use: '쇠를 두드리는 기본. 제작 성공률이 오른다.', b: {} },
    { id: 'cook', n: '초급 요리', gold: 30, m: ['cook', 6], sk: '', use: '불을 다루는 기본. 요리가 잘 된다.', b: {} },
    { id: 'sneak', n: '초급 은신', gold: 55, m: ['thief', 6], sk: '', use: '숨는 기본. 남의 물건을 더 잘 챈다.', b: { agi: 1 } },
    { id: 'gather', n: '초급 채집', gold: 25, m: ['gather', 6], sk: '', use: '약초와 열매를 가려내는 기본.', b: {} },
    { id: 'fish', n: '초급 낚시', gold: 25, m: ['fish', 6], sk: '', use: '찌를 던지고 기다리는 기본.', b: {} },
    { id: 'ride', n: '초급 말몰이', gold: 50, m: ['stamina', 4], sk: '', use: '말을 다루는 기본. 탈것이 조금 빨라진다.', b: { agi: 1 } },
    { id: 'firstaid', n: '초급 응급치료', gold: 35, m: ['gather', 4], sk: 'heal', use: '상처를 싸매는 기본.', b: { hp: 4 } }
  ];
  function S() {
    if (!G.learn2) G.learn2 = { got: {}, tries: 0, gold: 0 };
    if (!G.learn2.got) G.learn2.got = {};
    return G.learn2;
  }
  window.trainFacts = function () { var s = S(); return { lessons: LESSON.length, got: Object.keys(s.got).length, gold: s.gold }; };
  window.trainLesson = function (id) { for (var i = 0; i < LESSON.length; i++) if (LESSON[i].id === id) return LESSON[i]; return null; };
  window.trainDo = function (id) {
    var L = trainLesson(id); if (!L) return { ok: false, msg: '그런 교습은 없다' };
    var s = S();
    if (s.got[id]) return { ok: false, msg: '이미 배웠다' };
    if ((G.gold || 0) < L.gold) return { ok: false, msg: '금화가 모자란다 · ' + L.gold + '금화' };
    /* 이미 그 숙련이 중급을 넘었으면 배울 것이 없다 */
    if (window.skillVal && skillVal(L.m[0]) >= 20) return { ok: false, msg: (window.skillName ? skillName(L.m[0]) : '숙련') + '은(는) 이미 중급을 넘었다 · 교습소에서는 초급까지만 가르친다' };
    gold(-L.gold);
    s.got[id] = 1; s.gold += L.gold; s.tries++;
    if (window.skillUp) { for (var i = 0; i < 4; i++) skillUp(L.m[0], 1); }
    if (L.sk && window.SKILLS && SKILLS[L.sk] && G.skills.indexOf(L.sk) < 0) G.skills.push(L.sk);
    if (L.b && window.G) { G.trainBonus = G.trainBonus || {}; for (var k in L.b) G.trainBonus[k] = (G.trainBonus[k] || 0) + L.b[k]; }
    try { sfx('ui'); } catch (e) { }
    advance(2);
    return { ok: true, msg: L.n + '을(를) 배웠다 · ' + L.use };
  };
  ACT.trainBuy = function (id) { var r = trainDo(id); toast(r.msg); render(); };

  /* 교습소 화면 */
  VIEWS.trainhall = function (sc) {
    var s = S();
    var rows = LESSON.map(function (L) {
      var got = !!s.got[L.id];
      var can = !got && G.gold >= L.gold;
      return '<div class="card"><div class="row between"><b>' + es(L.n) + '</b>' +
        '<span class="pill ' + (got ? 'gold' : '') + '">' + (got ? '배웠다' : L.gold + '금화') + '</span></div>' +
        '<div class="small mt4">' + es(L.use) + '</div>' +
        '<div class="small">초급 · ' + es(window.skillName ? skillName(L.m[0]) : '숙련') + ' 솜씨 +4' + (L.sk && SKILLS[L.sk] ? ' · 기술 ' + es(SKILLS[L.sk].name) : '') + '</div>' +
        (got ? '' : '<button class="btn ' + (can ? 'gold' : 'ghost') + ' wide mt6" onclick="ACT.trainBuy(\'' + L.id + '\')">' + (can ? '배운다' : '금화가 모자란다') + '</button>') +
        '</div>';
    }).join('');
    sc.innerHTML = '<div class="pad" style="padding-bottom:2px"><div class="actline">교습소 · 훈련장</div>' +
      '<h2 style="font-size:20px;color:var(--gold3);margin-top:2px">초급은 여기서, 그 위는 밖에서</h2>' +
      '<div class="small">교관이 허수아비 앞에서 기본을 잡아 준다. 금화를 내면 초급 기술과 기초 숙련을 배운다.</div>' +
      '<div class="warnbox mt8">중급·고급은 교습소에서 팔지 않는다. 직접 부딪혀 익히거나, 숨은 스승과 비법서를 찾아야 한다.</div>' +
      '<div class="small mt6">지금 금화 · ' + (G.gold || 0) + ' · 배운 교습 · ' + Object.keys(s.got).length + ' / ' + LESSON.length + '</div></div>' +
      '<div class="pad">' + rows +
      '<button class="btn ghost wide mt10" onclick="go(\'region\')">마을로 나간다</button></div>';
  };

  /* 마을에 교습소 건물을 세운다 */
  if (window.INSIDE_ROOMS) {
    INSIDE_ROOMS.train = {
      n: '교습소 안', floor: 'dirt', W: 18, H: 12,
      npc: { role: 'villager', name: '교관', src: 'img/btl/ally-guard.png', at: [8.6, 6.4] },
      furn: [
        ['rack', 3.0, 8.8, {}], ['rack', 14.6, 8.6, {}], ['table', 12.0, 5.2, {}],
        ['stool', 5.2, 5.0, {}], ['crate', 2.4, 4.2, {}], ['barrel', 15.4, 4.4, {}],
        ['stall', 9.0, 3.0, { art: 'trophy_rack', w: 2.4, d: 1.0 }]
      ],
      acts: [
        ['rack', '무기를 골라 본다', 'go(\'trainhall\')'],
        ['table', '교관과 이야기한다', 'go(\'trainhall\')'],
        ['stall', '연습 상대를 세운다', 'go(\'trainhall\')']
      ]
    };
  }

  /* 시설 이름·문을 잇는다 */
  var _enter = window.ACT && ACT.tmFacGo;
  ACT.trainEnter = function () { try { sfx('door'); } catch (e) { } UI.insideKind = 'train'; UI.insideName = '교습소'; go('inside'); };
})();
