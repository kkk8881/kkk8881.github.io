/* ── 의뢰·현상금 게시판: 마을 광장의 나무판 ─────────────────
   채집·채석·낚시·사냥감 재료 모으기, 몬스터 처치, 그리고 주방·대장간·
   창고·부두 일손 돕기까지 붙는다. 현상 수배범은 마지막 목격한 들판에
   실제로 나타나 쫓아가 잡으면 값이 들어온다. */
(function () {
  'use strict';
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }
  function itemName2(id) { return (window.ITEMS && ITEMS[id] && ITEMS[id].name) || id; }

  function boardInit() {
    if (!G.board) G.board = [];
    if (window.refreshBoard) refreshBoard();
  }
  function T(list, cur, cb) {
    return '<div class="tabrow">' + list.map(function (t) {
      return '<button class="pill ' + (cur === t ? 'gold' : '') + '" onclick="' + cb + '(\'' + t + '\')">' + t + '</button>';
    }).join('') + '</div>';
  }
  function typeName(t) {
    return ({ gather: '채집', kill: '처치', hunt: '사냥', job: '일손', slave: '사로잡기', tame: '길들임' })[t] || '의뢰';
  }
  function targetName(q) {
    if (q.type === 'job') {
      return ({ cook: '주방 보조', smith: '대장간 보조', mine: '채석 보조', fish: '부두 일손', gather: '창고 일손', hunt: '사냥 보조' })[q.target] || q.target;
    }
    if (q.type === 'kill' || q.type === 'hunt') {
      var m = window.MON && MON[q.target];
      return m ? m.name : q.target;
    }
    return itemName2(q.target);
  }

  function questCard(b) {
    var pct = Math.round((b.n || 0) / Math.max(1, b.count) * 100);
    var ready = b.done && b.taken;
    return '<div class="bcard' + (ready ? ' ready' : '') + '">' +
      '<div class="row between"><b>' + es(b.name) + '</b><span class="pill ' + (ready ? 'ok' : '') + '">' + es(b.grade || '보통') + '</span></div>' +
      '<div class="small">' + typeName(b.type) + ' · ' + es(targetName(b)) + ' ' + (b.n || 0) + '/' + b.count +
      ' · 보상 ' + num(b.reward.gold) + '금화' + (b.reward.job ? ' · ' + b.reward.job + ' 숙련' : '') + '</div>' +
      '<div class="bbar"><i style="width:' + Math.min(100, pct) + '%"></i></div>' +
      (ready ? '<button class="btn gold wide sm mt6" onclick="ACT.tmBoardReward(\'' + b.id + '\')">보상을 받는다</button>' :
        b.taken ? '<div class="small mt6">받아서 하는 중이다</div>' :
          '<button class="btn wide sm mt6" onclick="ACT.tmTake(\'' + b.id + '\')">수주한다</button>') +
      '</div>';
  }
  function bountyCard(o) {
    var reg = (window.REG && REG[o.region]) || {};
    var mine = G.flags && G.flags.bhunt === o.id;
    return '<div class="bcard' + (mine ? ' ready' : '') + '">' +
      '<div class="row between"><b>' + es(o.name) + '</b><span class="pill hot">현상금 ' + num(o.bounty) + '금화</span></div>' +
      '<div class="small">마지막 목격 · ' + es(reg.name || o.region) + ' 들판 · 위험 ' + o.danger + '단계</div>' +
      '<div class="small">죄 · ' + es(o.crime) + '</div>' +
      (mine ? '<div class="small hot mt4">이미 이 자를 쫓고 있다 · ' + es(reg.name || '') + ' 들판에서 찾아라</div>' :
        '<button class="btn ember wide sm mt6" onclick="ACT.tmHunt(\'' + o.id + '\')">수배를 받는다</button>') +
      '</div>';
  }

  function render(sc) {
    boardInit();
    var tab = UI.tmBoardTab || '마을 의뢰';
    var body = '';
    if (tab === '마을 의뢰') {
      var list = (G.board || []).filter(function (b) { return !b.done || b.taken; });
      body = list.length ? list.map(questCard).join('') : '<div class="empty">게시판이 비었다</div>';
      body += '<button class="btn ghost wide mt8" onclick="refreshBoard();render()">새 의뢰를 받는다</button>';
    } else if (tab === '현상 수배') {
      try { bountyInit(); refreshBounty(); } catch (e) { }
      var bs = (G.bounty && G.bounty.list) || [];
      body = bs.length ? bs.map(function (id) {
        var o = outlawById(id); return o ? bountyCard(o) : '';
      }).join('') : '<div class="empty">지금 수배된 자가 없다. 날이 바뀌면 새로 붙는다.</div>';
      body += '<div class="small mt8">수배범은 알려진 들판에 숨어 있다. 그 땅으로 가서 찾아내면 잡을 수 있다.</div>';
    } else if (tab === '일손 돕기') {
      body = '<div class="card"><h3>일손을 보태면 숙련이 오른다</h3>' +
        '<div class="small">여관 주방·대장간·창고·부두에 가서 손을 보태면 값과 함께 그 직업 숙련이 오른다.</div>' +
        '<div class="grid2 mt8">' +
        [['cook', '주방 보조', '여관 안'], ['smith', '대장간 보조', '대장간 안'], ['gather', '창고 일손', '창고 안'], ['fish', '부두 일손', '부두 창고 안']].map(function (x) {
          return '<button class="btn sm" onclick="closeModal();ACT.jobAssist(\'' + x[0] + '\')">' + x[1] + '<br><span class="small">' + x[2] + '</span></button>';
        }).join('') + '</div></div>' +
        '<div class="card"><h3>내 숙련</h3><div class="small">' +
        Object.keys(G.job && G.job.xp || {}).map(function (k) {
          return ((window.JOBS && JOBS[k] && JOBS[k].name) || k) + ' ' + (G.job.xp[k] || 0);
        }).slice(0, 10).join(' · ') + '</div></div>';
    } else {
      var doing = (G.board || []).filter(function (b) { return b.taken && !b.done; });
      body = doing.length ? doing.map(questCard).join('') : '<div class="empty">받아서 하는 의뢰가 없다</div>';
    }
    sc.innerHTML = '<div class="pad" style="padding-bottom:0">' + T(['마을 의뢰', '현상 수배', '일손 돕기', '하는 중'], tab, 'ACT.tmBoardTabGo') + '</div>' +
      '<div class="pad"><div class="sechead"><span>게시판 · ' + es((REG[G.place] && REG[G.place].name) || '') + '</span></div>' +
      body +
      '<div class="grid2 mt10"><button class="btn ghost" onclick="go(\'region\')">마을로 돌아간다</button>' +
      '<button class="btn ghost" onclick="go(\'bounty\')">현상금 장부</button></div></div>';
  }
  VIEWS.tmboard = render;
  ACT.tmBoardTabGo = function (t) { UI.tmBoardTab = t; render(); };
  ACT.tmTake = function (id) {
    var b = (G.board || []).filter(function (x) { return x.id === id; })[0];
    if (!b || b.taken) return;
    b.taken = 1;
    toast('의뢰를 받았다 · ' + b.name);
    render();
  };
  ACT.tmBoardReward = function (id) {
    var b = (G.board || []).filter(function (x) { return x.id === id; })[0];
    if (!b || !b.done || !b.taken) return;
    if (window.gold) gold(b.reward.gold);
    if (window.gainExp) gainExp(b.reward.exp);
    if (window.addRep) addRep(placeRepKey(), 3);
    if (G.stats) G.stats.quests++;
    /* 직업 숙련 */
    if (b.type === 'job' && b.target && window.ACT && ACT.jobAssistDo) { }
    try {
      var jobMap = { gather: 'farmer', kill: 'hunter', hunt: 'hunter', job: { cook: 'cook', smith: 'smith', mine: 'miner', fish: 'fisher', gather: 'farmer', hunt: 'hunter' }[b.target] };
      var jid = b.type === 'job' ? jobMap.job : (jobMap[b.type] || null);
      if (jid && G.job) {
        var gotJob = window.jobAddXp ? jobAddXp(jid, 6) : (G.job.xp[jid] = (G.job.xp[jid] || 0) + 6, 6);
        if (gotJob) toast('숙련이 올랐다 · ' + ((window.JOBS && JOBS[jid] && JOBS[jid].name) || jid));
        else toast(((window.JOBS && JOBS[jid] && JOBS[jid].name) || '그 직업') + '은(는) 상한에 닿았다');
      }
    } catch (e) { }
    G.board = G.board.filter(function (x) { return x.id !== id; });
    if (window.refreshBoard) refreshBoard();
    if (window.autoSave) autoSave();
    render();
  };

  /* ── 현상 수배: 들판에 실제로 세운다 ───────────── */
  ACT.tmHunt = function (id) {
    var o = outlawById(id);
    if (!o) return;
    G.flags = G.flags || {};
    G.flags.bhunt = id;
    var reg = (REG[o.region] && REG[o.region].name) || o.region;
    toast(o.name + ' · ' + reg + ' 들판에 숨어 있다');
    render();
  };
  /* 들판에서 만났을 때 */
  window.bountyMeet = function (id) {
    var o = outlawById(id);
    if (!o) return;
    modal('<h3>' + es(o.name) + '</h3>' +
      '<p class="lead">' + esc2(o.tone) + ' · ' + esc2(o.person) + ' · 위험 ' + o.danger + '단계</p>' +
      '<p class="small">죄 · ' + esc2(o.crime) + '</p>' +
      '<p class="lead">“' + esc2(o.truth || '') + '”</p>' +
      '<div class="grid2 mt10"><button class="btn ember" onclick="closeModal();ACT.bountyFight(\'' + id + '\')">힘으로 잡는다</button>' +
      '<button class="btn gold" onclick="closeModal();A(\'outlawTalk\',\'' + id + '\')">말을 건다</button></div>' +
      '<button class="btn ghost wide mt10" onclick="closeModal()">물러난다</button>');
  };
  function esc2(s) { return es(s == null ? '' : s); }
  ACT.bountyFight = function (id) {
    G.flags.bhuntFight = id;
    startBattle('bandit', { back: 'hunt' });
  };
  window.bountyWin = function (id) {
    var o = outlawById(id);
    if (!o) return;
    try { bountyInit(); } catch (e) { }
    G.bounty.list = (G.bounty.list || []).filter(function (x) { return x !== id; });
    if (window.gold) gold(o.bounty);
    if (window.addRep) addRep(placeRepKey(), 4);
    G.bounty.arrests = (G.bounty.arrests || 0) + 1;
    G.flags.bhunt = null;
    toast(o.name + '을(를) 잡았다 · 현상금 ' + num(o.bounty) + '금화');
    try { achCheck(); } catch (e) { }
    if (window.autoSave) autoSave();
  };
  /* 전투가 끝났을 때 수배범 처치를 확인한다 */
  if (window.ACT && ACT.bEnd) {
    var oldEnd = ACT.bEnd;
    ACT.bEnd = function () {
      var id = G.flags && G.flags.bhuntFight;
      var won = G && G.hp > 0;
      if (id && window.UI && UI.battle && UI.battle.foe && UI.battle.foe.hp <= 0) {
        G.flags.bhuntFight = null;
        try { bountyWin(id); } catch (e) { }
      }
      return oldEnd.apply(this, arguments);
    };
  }
})();
