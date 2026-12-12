/* ── 행동 숙련: 하는 일마다 그 솜씨가 조금씩 는다 ─────────────
   대장간에서 쇠를 두들기면 대장, 부엌에서 손질하면 요리, 광산에서 캐면
   채광이 오른다. 오를수록 성공률·수확·품질·할인·전투력에 실제로 붙는다. */
(function () {
  'use strict';
  var NAME = {
    gather: '채집', mine: '채광', wood: '벌목', fish: '낚시', craft: '제작', cook: '요리',
    smith: '대장', thief: '손재주', sneak: '은신', trade: '흥정', stamina: '지구력',
    combat: '전투', hunt: '사냥'
  };
  var NEED = 10;
  function mOf(k) { if (!G.mastery) G.mastery = {}; return G.mastery[k] || 0; }
  function stageOf(k) { return Math.floor(mOf(k) / NEED) + 1; }
  window.skillName = function (k) { return NAME[k] || k; };
  window.skillVal = mOf;
  window.skillStage = stageOf;
  window.skillNeed = function () { return NEED; };
  window.skillList = function () {
    return Object.keys(NAME).map(function (k) {
      var v = mOf(k);
      return { id: k, name: NAME[k], v: v, stage: stageOf(k), next: NEED - (v % NEED) };
    });
  };
  window.skillUp = function (k, n) {
    if (!G) return;
    if (!NAME[k]) return;
    n = n || 1;
    if (!G.mastery) G.mastery = {};
    G.mastery[k] = (G.mastery[k] || 0) + n;
    var v = G.mastery[k];
    if (v % NEED === 0) {
      toast('★ ' + NAME[k] + ' 솜씨 ' + stageOf(k) + '단계가 되었다');
    } else {
      toast('+ ' + NAME[k] + ' 경험');
    }
    return v;
  };

  /* 기존 숙련 함수를 이 체계로 모은다 */
  if (window.masteryUp) {
    var oldUp = masteryUp;
    masteryUp = function (k) { return skillUp(k, 1); };
  }

  /* 전투 숙련은 공격력에, 지구력은 기력 회복에 붙는다 */
  var _eff = eff;
  eff = function () {
    var e = _eff();
    var c = mOf('combat');
    if (c) { e.atk = (e.atk || 0) + Math.floor(c / 12); e.def = (e.def || 0) + Math.floor(c / 25); }
    return e;
  };

  /* 사냥·전투 */
  if (window.ACT && ACT.bEnd) {
    var oldEnd = ACT.bEnd;
    ACT.bEnd = function () {
      try { if (G && G.hp > 0 && UI.battle && UI.battle.foe && UI.battle.foe.hp <= 0) skillUp('combat', 2); } catch (e) { }
      return oldEnd.apply(this, arguments);
    };
  }
  ['huntShot', 'hfEngage'].forEach(function (n) {
    if (window.ACT && ACT[n]) {
      var old = ACT[n];
      ACT[n] = function () { skillUp('hunt', 1); return old.apply(this, arguments); };
    }
  });

  /* 대장간·부엌 */
  if (window.ACT && ACT.craft) {
    var oldCraft = ACT.craft;
    ACT.craft = function () { skillUp('smith', 2); return oldCraft.apply(this, arguments); };
  }
  if (window.ACT && ACT.enhance) {
    var oldEnh = ACT.enhance;
    ACT.enhance = function () { skillUp('smith', 1); return oldEnh.apply(this, arguments); };
  }
  if (window.ACT && ACT.jobAssistDo) {
    var oldJa = ACT.jobAssistDo;
    ACT.jobAssistDo = function (kind) {
      var map = { cook: 'cook', smith: 'smith', mine: 'mine', fish: 'fish', gather: 'gather', hunt: 'hunt' };
      skillUp(map[kind] || 'gather', 4);
      return oldJa.apply(this, arguments);
    };
  }

  /* 흥정: 살 때 조금 깎이고, 팔 때 조금 더 받는다 */
  if (window.ACT && ACT.buy) {
    var oldBuy = ACT.buy;
    ACT.buy = function (id) {
      var before = G.gold;
      var r = oldBuy.apply(this, arguments);
      if (G.gold < before) {
        var refund = Math.min(before - G.gold - 1, Math.floor((before - G.gold) * Math.min(.18, mOf('trade') * .006)));
        if (refund > 0) { gold(refund); }
        skillUp('trade', 1);
        render();
      }
      return r;
    };
  }
  if (window.ACT && ACT.sell) {
    var oldSell = ACT.sell;
    ACT.sell = function (id) {
      var r = oldSell.apply(this, arguments);
      try {
        var bonus = Math.floor(priceOf(id, false) * Math.min(.22, mOf('trade') * .007));
        if (bonus > 0) gold(bonus);
        skillUp('trade', 1);
      } catch (e) { }
      render();
      return r;
    };
  }

  /* 소매치기 솜씨 */
  if (window.npcPocket) {
    var oldPocket = npcPocket;
    /* npcCaught 쪽에서 올린다 */
  }
  if (window.npcCaught) {
    var oldCaught = npcCaught;
    npcCaught = function (p, steal) {
      if (steal) skillUp('thief', 1);
      return oldCaught.apply(this, arguments);
    };
  }

  /* 오래 걸으면 지구력 */
  var walkAcc = 0;
  window.skillWalk = function (m) {
    walkAcc += m;
    if (walkAcc > 40) { walkAcc = 0; skillUp('stamina', 1); }
  };

  /* ── 상태 창에 능력 표 ─────────────────────── */
  function skillsHtml() {
    var list = skillList();
    return '<div class="card skcard"><div class="row between"><h3>행동 숙련</h3><span class="pill">하는 일마다 는다</span></div>' +
      list.map(function (s) {
        var pct = Math.round((s.v % NEED) / NEED * 100);
        return '<div class="skrow"><span class="nm">' + s.name + '</span>' +
          '<i class="skbar"><b style="width:' + pct + '%"></b></i>' +
          '<em>' + s.stage + '단계</em></div>';
      }).join('') +
      '<div class="small mt6">대장간에서 벼리면 대장, 부엌에서 손질하면 요리, 광산에서 캐면 채광이 오른다. 오를수록 성공·수확·값에 붙는다.</div></div>';
  }
  if (VIEWS.status) {
    var oldStatus = VIEWS.status;
    VIEWS.status = function (sc) {
      oldStatus(sc);
      try {
        var pad = sc.querySelector('.pad') || sc;
        var d = document.createElement('div');
        d.innerHTML = skillsHtml();
        pad.appendChild(d);
      } catch (e) { }
    };
  }
})();
