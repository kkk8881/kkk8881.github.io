/* ── v28: 주 직업 하나는 끝까지, 부 직업 둘은 중간까지 ─────────────
   주 직업은 하나뿐이고 전직 스무 번째 칸까지 오른다.
   부 직업은 두 개까지 익힐 수 있지만 열 번째 칸에서 멈춘다.
   (스무 칸의 한가운데) 화면에도 그 상한이 늘 함께 적힌다.
   쌓인 숙련은 상한에 닿으면 더 오르지 않고, 상한을 넘긴 옛 기록도
   불러올 때 그 자리에서 잘라 둔다. */
(function () {
  'use strict';
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }

  var MAIN_TIER = 20;     /* 주 직업: 스무 번째 전직까지 */
  var SIDE_TIER = 10;     /* 부 직업: 열 번째 전직까지 (한가운데) */
  var SIDE_SLOTS = 2;
  function eul(n) { var t = String(n || ''), c = t.charCodeAt(t.length - 1); if (!(c >= 0xAC00 && c <= 0xD7A3)) return '을(를)'; return ((c - 0xAC00) % 28) ? '을' : '를'; }
  function eun(n) { var t = String(n || ''), c = t.charCodeAt(t.length - 1); if (!(c >= 0xAC00 && c <= 0xD7A3)) return '은(는)'; return ((c - 0xAC00) % 28) ? '은' : '는'; }
  function capWord(c) { return c === MAIN_TIER ? '스무 번째' : c === SIDE_TIER ? '열 번째' : c + '번째'; }

  /* ── 직업 상태 ─────────────────────────────── */
  function st() {
    if (!window.G) return { main: 'swordsman', side: '', sides: [], xp: {} };
    if (!G.job) G.job = { main: (window.UI && UI.crJob) || 'wanderer', side: '', sides: [], xp: {} };
    var j = G.job;
    if (!j.xp) j.xp = {};
    if (!Array.isArray(j.sides)) j.sides = [];
    /* 옛 기록(G.job.side 하나)을 두 자리 목록으로 옮긴다 */
    if (j.side && j.sides.indexOf(j.side) < 0) j.sides.unshift(j.side);
    j.sides = j.sides.filter(function (id, i, a) {
      return id && JOBS[id] && id !== j.main && a.indexOf(id) === i;
    }).slice(0, SIDE_SLOTS);
    j.side = j.sides[0] || '';
    if (!JOBS[j.main]) j.main = 'swordsman';
    return j;
  }
  window.jobState = st;
  window.jobSides = function () { return st().sides.slice(); };
  window.jobSideSlots = SIDE_SLOTS;
  window.JOB_MAIN_TIER = MAIN_TIER;
  window.JOB_SIDE_TIER = SIDE_TIER;

  function tierXp(t) { return (window.advTierXp ? advTierXp(t) : t * 30 + t * t * 8); }
  window.jobXpCap = function (id) {
    var j = st();
    if (j.main === id) return tierXp(MAIN_TIER - 1);
    return tierXp(SIDE_TIER - 1);
  };
  window.jobIsMain = function (id) { return st().main === id; };
  window.jobIsSide = function (id) { return st().sides.indexOf(id) >= 0; };
  window.jobTierCap = function (id) { return jobIsMain(id) ? MAIN_TIER : SIDE_TIER; };

  /* 숙련을 더한다: 상한에 닿으면 그 자리에서 멈춘다 */
  window.jobAddXp = function (id, n) {
    var j = st();
    if (!window.G || !id || !JOBS[id] || !(n > 0)) return 0;
    var cap = jobXpCap(id), cur = j.xp[id] || 0;
    if (cur >= cap) { j.xp[id] = cap; return 0; }
    var add = Math.min(n, cap - cur);
    j.xp[id] = cur + add;
    try { jobSkillCheck(id); } catch (e) { }
    return add;
  };
  window.jobAtCap = function (id) { return (st().xp[id] || 0) >= jobXpCap(id); };
  function jobSkillCheck(id) {
    var sk = (window.JOB_SKILLS && JOB_SKILLS[id]) || [];
    if (!sk.length) return;
    if (jobRankIdx(id) < 2) return;
    if (!window.SKILLS || !window.learnSkill) return;
    sk.forEach(function (s) { if (SKILLS[s] && G.skills.indexOf(s) < 0) learnSkill(s); });
  }
  window.jobSkillCheck = jobSkillCheck;

  /* ── 직업 혜택: 주 직업 + 부 직업 둘 다 센다 ───────── */
  jobHas = function (passive) {
    if (!G.job) return false;
    var j = st();
    if (JOBS[j.main] && JOBS[j.main].passive === passive) return true;
    return j.sides.some(function (id) { return JOBS[id] && JOBS[id].passive === passive; });
  };
  jobMult = function (kind) {
    var j = st(), m = 1;
    var r = jobRankIdx(j.main);
    if (j.main && JOBS[j.main] && JOBS[j.main].passive === kind) m += .15 + r * .08;
    j.sides.forEach(function (id) {
      if (JOBS[id] && JOBS[id].passive === kind) m += .08 + Math.min(2, jobRankIdx(id)) * .045;
    });
    return m;
  };
  jobBase = function () {
    var o = { hp: 0, mp: 0, atk: 0, def: 0, agi: 0 };
    var j = st();
    [j.main].concat(j.sides).forEach(function (id) {
      var jb = JOBS[id]; if (!jb) return;
      var f = .5 + jobRankIdx(id) * .12;
      ['hp', 'mp', 'atk', 'def', 'agi'].forEach(function (k) { if (jb[k]) o[k] += Math.round(jb[k] * f); });
    });
    return o;
  };

  /* ── 등급: 부 직업은 숙련에서 멈춘다 ─────────────── */
  var _rankIdx = jobRankIdx, _rank = jobRank;
  jobRankIdx = function (id) {
    var i = _rankIdx(id);
    if (window.G && !jobIsMain(id)) i = Math.min(i, 2);
    return i;
  };
  jobRank = function (id) {
    var i = _rankIdx(id);
    if (window.G && !jobIsMain(id)) i = Math.min(i, 2);
    return JOB_RANKS[i][0];
  };

  /* ── 전직 차수: 부 직업은 열 번째에서 멈춘다 ────────── */
  var _tierOf = advTierOf;
  advTierOf = function (job) {
    var t = _tierOf(job);
    if (window.G && !jobIsMain(job)) t = Math.min(t, SIDE_TIER - 1);
    return t;
  };
  var _tierName = advTierName;
  advTierName = function (job, tier) {
    var cap = jobIsMain(job) ? MAIN_TIER : SIDE_TIER;
    if (tier >= cap) tier = cap - 1;
    return _tierName(job, tier);
  };
  window.jobTierName = function (id) {
    var t = advTierOf(id);
    return advTierName(id, t);
  };

  /* 옛 기록에 남은 넘친 숙련을 잘라 둔다 */
  function trimAll() {
    var j = st();
    Object.keys(j.xp).forEach(function (id) {
      if (!JOBS[id]) return;
      var cap = jobXpCap(id);
      if ((j.xp[id] || 0) > cap) j.xp[id] = cap;
    });
  }

  /* ── 직업 바꾸기: 주 하나 · 부 둘 ────────────────── */
  ACT.changeJob = function (id, slot) {
    if (!JOBS[id]) return;
    var j = st();
    var nm = JOBS[id].name;
    if (slot === 'side') {
      if (j.main === id) { toast(nm + eun(nm) + ' 이미 주 직업이다'); return; }
      if (j.sides.indexOf(id) >= 0) { toast(nm + eun(nm) + ' 이미 부 직업이다'); render(); return; }
      if (j.sides.length >= SIDE_SLOTS) {
        toast('부 직업은 두 개까지다 · 먼저 하나를 놓아야 한다');
        render(); return;
      }
      j.sides.push(id); j.side = j.sides[0];
      if (!j.xp[id]) j.xp[id] = 0;
      trimAll();
      toast(nm + eul(nm) + ' 부 직업으로 익혔다 · 열 번째 전직에서 멈춘다');
    } else {
      if (j.main === id) { toast(nm + eun(nm) + ' 이미 주 직업이다'); render(); return; }
      var k = j.sides.indexOf(id);
      if (k >= 0) j.sides.splice(k, 1);
      j.main = id; j.side = j.sides[0] || '';
      if (!j.xp[id]) j.xp[id] = 0;
      try {
        var sk = JOB_SKILLS[id] || [];
        sk.forEach(function (s) { if (jobRankIdx(id) >= 2) learnSkill(s); });
      } catch (e) { }
      toast(nm + '으로 전직했다 · 이 직업은 스무 번째 전직까지 오른다');
    }
    trimAll();
    G.flags['job_' + id] = 1;
    try { if (window.applyJobLook) applyJobLook(j.main); } catch (e) { }
    G.hp = Math.min(G.hp, hpMax()); G.mp = Math.min(G.mp, mpMax());
    render();
  };
  ACT.dropSideJob = function (id) {
    var j = st(), k = j.sides.indexOf(id);
    if (k < 0) return;
    j.sides.splice(k, 1); j.side = j.sides[0] || '';
    toast(JOBS[id] ? JOBS[id].name + eul(JOBS[id].name) + ' 부 직업에서 놓았다' : '부 직업을 놓았다');
    render();
  };

  /* ── 숙련 올리기: 상한을 지키며 ───────────────── */
  ACT.jobTrain = function () {
    var j = st(), id = j.main;
    if (jobAtCap(id)) { toast(jobTierName(id) + ' · 주 직업도 여기가 끝이다'); return; }
    if (G.gold < 30) { toast('금화 30이 필요하다'); return; }
    gold(-30); advance(3);
    var got = jobAddXp(id, 8);
    jobSkillCheck(id);
    toast(JOBS[id].name + ' 숙련 ' + jobRank(id) + (got ? '' : ' · 이미 끝까지 올랐다'));
    render();
  };
  ACT.jobTrainSide = function (id) {
    var j = st();
    if (j.sides.indexOf(id) < 0) { toast('부 직업이 아니다'); return; }
    if (jobAtCap(id)) { toast(JOBS[id].name + ' · 부 직업은 ' + capWord(SIDE_TIER) + ' 전직이 끝이다'); return; }
    if (G.gold < 30) { toast('금화 30이 필요하다'); return; }
    gold(-30); advance(3);
    var got = jobAddXp(id, 8);
    jobSkillCheck(id);
    toast(JOBS[id].name + ' 숙련 ' + jobRank(id) + (got ? '' : ' · 상한에 닿았다'));
    render();
  };
  ACT.advTrainSel = function (id) {
    var j = st();
    if (id === j.main) { ACT.jobTrain(); return; }
    ACT.jobTrainSide(id);
  };

  /* ── 화면: 직업 ─────────────────────────────── */
  function meter(cur, cap) {
    return '<div class="meter mt10"><i style="width:' + cl(cap ? cur / cap * 100 : 0, 0, 100).toFixed(1) + '%"></i></div>';
  }
  function tierLine(id) {
    var t = advTierOf(id), cap = jobTierCap(id);
    var name = advTierName(id, t);
    var atCap = jobAtCap(id) || (t >= cap - 1 && (st().xp[id] || 0) >= jobXpCap(id));
    var nextXp = (t + 1 < cap) ? tierXp(t + 1) : 0;
    var cur = st().xp[id] || 0;
    var html = '<div class="small mt6">' + (t + 1) + '번째 전직 · ' + es(name) + ' · 상한 ' + capWord(cap) + '</div>';
    if (nextXp) html += '<div class="small">다음 전직까지 숙련 ' + Math.max(0, nextXp - cur) + '</div>' + meter(cur, nextXp);
    else html += '<div class="small">' + (jobIsMain(id) ? '여기가 주 직업의 끝이다' : '부 직업은 여기서 멈춘다 · 더는 주 직업으로만 오른다') + '</div>' + meter(1, 1);
    return html;
  }
  function sideCard(id, slot) {
    var j = st();
    if (!id) {
      return '<div class="card"><div class="row between"><h3>부 직업 ' + slot + ' · 빈 자리</h3><span class="pill">열 번째까지</span></div>' +
        '<div class="small">아래 목록에서 부 직업을 고르면 이 자리에 들어온다. 부 직업은 ' + capWord(SIDE_TIER) + ' 전직에서 멈춘다.</div></div>';
    }
    var o = JOBS[id];
    return '<div class="card"><div class="row between"><h3>' + es(o.name) + ' · ' + jobRank(id) + '</h3><span class="pill hot">부 직업 ' + slot + '</span></div>' +
      '<div class="small">' + es(o.desc) + '</div>' + tierLine(id) +
      '<div class="grid2 mt10"><button class="btn sm" onclick="A(\'jobTrainSide\',\'' + id + '\')">수련한다 (30금화)</button>' +
      '<button class="btn sm ghost" onclick="A(\'dropSideJob\',\'' + id + '\')">놓는다</button></div></div>';
  }
  function roleRows() {
    var out = '';
    try {
      if (window.beastList) out += beastList().map(function (b) {
        return '<div class="row between mb6"><span>' + beastName(b) + '</span><span class="small">' + (b.role ? ROLES[b.role].n : '정해지지 않음') + '</span></div>' +
          '<div class="grid3">' + Object.keys(ROLES).map(function (r) { return '<button class="btn sm" onclick="A(\'setBeastRole\',\'' + b.id + '\',\'' + r + '\')">' + ROLES[r].n + '</button>'; }).join('') + '</div>';
      }).join('');
      if (window.slaveList) out += slaveList().map(function (s) {
        return '<div class="row between mb6 mt10"><span>' + slaveName(s) + '</span><span class="small">' + (s.role ? ROLES[s.role].n : '정해지지 않음') + '</span></div>' +
          '<div class="grid3">' + Object.keys(ROLES).map(function (r) { return '<button class="btn sm" onclick="A(\'setSlaveRole\',\'' + s.id + '\',\'' + r + '\')">' + ROLES[r].n + '</button>'; }).join('') + '</div>';
      }).join('');
    } catch (e) { }
    return out;
  }
  function renderJobs28(sc) {
    var j = st();
    var main = j.main, m = JOBS[main];
    var mt = advTierOf(main);
    sc.innerHTML = '<div class="pad"><div class="sechead"><span>직업</span></div>' +
      '<div class="card"><div class="row between"><h3>' + es(m.name) + ' · ' + jobRank(main) + '</h3><span class="pill gold">주 직업</span></div>' +
      '<div class="small">' + es(m.desc) + '</div>' + tierLine(main) +
      '<div class="grid2 mt10"><button class="btn" onclick="A(\'jobTrain\')">수련한다 (30금화)</button><button class="btn" onclick="A(\'jobSkill\')">전용 기술 익히기</button></div>' +
      '<button class="btn ghost wide mt6" onclick="go(\'advance\')">전직 나무 보기</button></div>' +
      '<div class="sechead"><span>부 직업 ' + j.sides.length + ' / ' + SIDE_SLOTS + '</span></div>' +
      '<div class="small mb6">부 직업은 두 개까지 익히고, 저마다 ' + capWord(SIDE_TIER) + ' 전직에서 멈춘다. 주 직업만 스무 번째까지 오른다.</div>' +
      sideCard(j.sides[0], 1) + sideCard(j.sides[1], 2) +
      '<div class="sechead"><span>직업 고르기</span></div>' +
      '<div class="small mb6">주 직업은 하나 · 끝까지 오른다. 부 직업은 둘 · 중간까지. 주 직업을 바꾸면 전용 기술과 혜택도 함께 바뀐다.</div>' +
      Object.keys(JOBS).map(function (id) {
        var o = JOBS[id];
        var isM = id === main, isS = j.sides.indexOf(id) >= 0;
        var mark = isM ? '★' : isS ? '◆' : '';
        return '<div class="item"><span class="ic">' + mark + '</span><span class="grow"><span class="nm">' + es(o.name) + ' · ' + jobRank(id) + '</span><span class="ds">' + es(o.desc) + '</span></span>' +
          (isM ? '<span class="pill gold">주</span>' : '<button class="btn sm" onclick="A(\'changeJob\',\'' + id + '\',\'main\')">주</button>') +
          (isM ? '' : isS ? '<button class="btn sm ghost" onclick="A(\'dropSideJob\',\'' + id + '\')">놓기</button>' : '<button class="btn sm ghost" onclick="A(\'changeJob\',\'' + id + '\',\'side\')">부</button>') + '</div>';
      }).join('') +
      '<div class="card mt10"><h3>노예·동물 역할</h3><p class="small">맡긴 역할에 따라 성장 방향이 달라진다.</p>' + roleRows() + '</div>' +
      '<button class="btn ghost wide mt10" onclick="go(\'status\')">돌아간다</button></div>';
  }
  VIEWS.jobs = renderJobs28;

  /* ── 화면: 전직 나무 (주 직업 · 부 직업) ──────────── */
  function renderAdvance28(sc) {
    var j = st();
    var sel = UI.advJob && JOBS[UI.advJob] ? UI.advJob : j.main;
    if (sel !== j.main && j.sides.indexOf(sel) < 0) sel = j.main;
    var isMain = sel === j.main;
    var cap = isMain ? MAIN_TIER : SIDE_TIER;
    var t = advTierOf(sel);
    var job = sel;
    var xp = j.xp[sel] || 0;
    var rows = '';
    for (var i = 0; i < cap; i++) {
      var name = advTierName(job, i);
      var r = advRequire(i);
      var can = G.level >= r.level && xp >= r.xp;
      if (i > t + 1) continue;
      rows += '<div class="advrow ' + (i <= t ? 'done' : can ? 'can' : '') + '"><span class="advn">' + (i + 1) + '번째</span>' +
        '<span class="advname">' + es(name) + '</span><span class="advreq">' + (i <= t ? '이름 얻음' : '단계 ' + r.level + ' · 숙련 ' + r.xp) + '</span></div>';
    }
    if (!isMain) {
      rows += '<div class="advrow"><span class="advn">끝</span><span class="advname">부 직업의 상한</span><span class="advreq">' + capWord(SIDE_TIER) + '에서 멈춘다</span></div>';
    }
    var tabs = '<div class="tabrow">' +
      '<button class="pill ' + (isMain ? 'gold' : '') + '" onclick="UI.advJob=\'' + j.main + '\';render()">주 직업 · ' + es(JOBS[j.main].name) + '</button>' +
      j.sides.map(function (id) {
        return '<button class="pill ' + (sel === id ? 'gold' : '') + '" onclick="UI.advJob=\'' + id + '\';render()">부 직업 · ' + es(JOBS[id].name) + '</button>';
      }).join('') + '</div>';
    sc.innerHTML = '<div class="pad"><div class="sechead"><span>전직 나무</span></div>' + tabs +
      '<div class="card"><div class="row between"><h3>' + es(advTitle(job)) + '</h3><span class="pill ' + (isMain ? 'gold' : 'hot') + '">' + (t + 1) + ' / ' + cap + '</span></div>' +
      '<div class="small">' + (isMain ? '주 직업 · 스무 번째 전직까지 오른다' : '부 직업 · ' + capWord(SIDE_TIER) + ' 전직에서 멈춘다') + '</div>' +
      '<div class="small">숙련 ' + xp + ' / ' + jobXpCap(job) + ' · 단계 ' + G.level + '</div>' + meter(xp, jobXpCap(job)) +
      (isMain ? '<div class="grid2 mt10"><button class="btn gold" onclick="A(\'advTrainSel\',\'' + job + '\')">수련한다</button><button class="btn" onclick="A(\'advReset\')">전직 초기화 (800)</button></div>' : '<button class="btn gold wide mt10" onclick="A(\'advTrainSel\',\'' + job + '\')">수련한다</button>') +
      (jobAtCap(job) ? '<div class="small mt6">' + (isMain ? '주 직업도 여기가 끝이다' : '부 직업은 여기서 멈춘다 · 더 오르려면 주 직업으로 삼아야 한다') + '</div>' : '') +
      '</div>' +
      '<div class="card"><h3>갈래</h3>' + rows + '</div>' +
      '<div class="small">' + (isMain ? '스무 번째까지 오르면 종족과 길에 따라 다른 최상위 이름이 붙는다.' : '부 직업은 열 번째에서 이름이 멈춘다.') + '</div>' +
      '<div class="grid2 mt10"><button class="btn ghost" onclick="go(\'jobs\')">직업 화면으로</button><button class="btn ghost" onclick="go(\'status\')">캐릭터로</button></div></div>';
  }
  VIEWS.advance = renderAdvance28;

  /* ── 캐릭터 화면에 직업 두 줄을 더한다 ───────────── */
  if (VIEWS.status) {
    var _st = VIEWS.status;
    VIEWS.status = function (sc) {
      _st.apply(this, arguments);
      try {
        var j = st();
        var pads = sc.querySelectorAll('.pad');
        var host = pads.length ? pads[pads.length - 1] : sc;
        var box = document.createElement('div');
        box.className = 'card';
        box.innerHTML = '<h3>직업</h3>' +
          '<div class="row between mb6"><span>주 직업</span><span class="pill gold">' + es(JOBS[j.main].name) + ' · ' + jobRank(j.main) + ' · ' + (advTierOf(j.main) + 1) + ' / ' + MAIN_TIER + '</span></div>' +
          j.sides.map(function (id, i) {
            return '<div class="row between mb6"><span>부 직업 ' + (i + 1) + '</span><span class="pill hot">' + es(JOBS[id].name) + ' · ' + jobRank(id) + ' · ' + (advTierOf(id) + 1) + ' / ' + SIDE_TIER + '</span></div>';
          }).join('') +
          (j.sides.length < SIDE_SLOTS ? '<div class="row between mb6"><span>부 직업 ' + (j.sides.length + 1) + '</span><span class="small">빈 자리</span></div>' : '') +
          '<div class="small">주 직업은 스무 번째 전직까지, 부 직업은 ' + capWord(SIDE_TIER) + '까지 오른다.</div>' +
          '<button class="btn ghost wide mt8" onclick="go(\'jobs\')">직업 관리</button>';
        host.appendChild(box);
      } catch (e) { }
    };
  }

  /* ── 숙련이 오르는 자리마다 상한을 지킨다 ─────────── */
  if (window.ACT && ACT.advTrain) {
    ACT.advTrain = function () {
      var job = st().main;
      var got = jobAddXp(job, 12);
      var t = advTierOf(job);
      if (G.job.tier === undefined || t > (G.job.tier || 0)) {
        G.job.tier = t;
        try { grantJobSkills(job); } catch (e) { }
        toast('전직 · ' + advTitle(job) + ' (' + (t + 1) + '번째)');
        try { checkTitles(); } catch (e) { }
      } else if (!got) toast('주 직업도 여기가 끝이다');
      else toast('숙련이 올랐다 · ' + (G.job.xp[job] || 0));
      advance(3); render();
    };
  }

  /* 옛 기록에 남은 넘친 숙련을 잘라 둔다 (모험을 시작할 때) */
  window.jobTrim = trimAll;
  var _crStart28 = window.ACT && ACT.crStart;
  if (_crStart28) {
    ACT.crStart = function () { var r = _crStart28.apply(this, arguments); try { st(); trimAll(); } catch (e) { } return r; };
  }
  var _load28 = window.loadSlot;
  if (_load28) {
    window.loadSlot = function () { var r = _load28.apply(this, arguments); try { st(); trimAll(); } catch (e) { } return r; };
  }
})();
