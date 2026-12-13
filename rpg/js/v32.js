/* ── v32: 동료 영입 조건 · 마을 현상금과 수배 ───────────────────
   1) 동료는 말 한마디로 따라오지 않는다.
      · 그 사람이 내는 부탁(물건 조달·마을 평판)을 먼저 들어주거나
      · 숙련에 맞는 고용금과 사흘치 품삯, 식량을 내야 한다.
      · 종족·성품·평판이 어긋나면 이유를 대고 거절한다.
   2) 경비병·죄 없는 주민을 해치면 그 마을에 현상금과 죄목이 남는다.
      · 관문에서 수배자로 붙잡히고, 마을 안의 상점·여관·대장간이 문을 닫는다.
      · 벌금·사면·감옥으로 풀 수 있고, 다른 인물이 저지른 죄도 똑같이 다룬다.
      · 수배범을 제압해 넘기면 현상금과 마을 평판을 받는다. */
(function () {
  'use strict';
  var V32 = window.V32 = window.V32 || {};
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function es(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function chance(p) { return Math.random() < p; }
  /* 이름 끝소리에 맞춰 조사까지 붙인다 · '새을(를)' 같은 어색한 말이 나오지 않게 */
  function J(name, k) {
    var s = String(name == null ? '' : name);
    if (window.josa) return josa(s, k);
    return s + ({ '이': '이(가)', '을': '을(를)', '은': '은(는)', '와': '와(과)' }[k] || '');
  }
  function day() { return (G && G.day) || 1; }

  /* ══ 1. 동료 영입 조건 ══════════════════════════════════ */
  /* 직업마다 바라는 것: material(물건) · rep(마을 평판) · pay(품삯만) */
  var WANT = {
    hunter: { k: 'item', id: 'meat', n: 2, say: '사냥감을 둘만 가져다주면 내 활을 보태지.' },
    woodman: { k: 'item', id: 'wood', n: 3, say: '목재 세 단을 모아 오면 내 도끼를 믿어도 좋아.' },
    herbalist: { k: 'item', id: 'herb', n: 2, say: '약초 두 줌이면 내가 따라 나서지.' },
    miner: { k: 'item', id: 'ore', n: 2, say: '철광석 두 덩이만 있으면 내 곡괭이가 따라가.' },
    smith: { k: 'item', id: 'ore', n: 3, say: '쓸 만한 쇠가 있어야 내 망치도 값을 해.' },
    cook: { k: 'item', id: 'herb', n: 3, say: '냄새 나는 풀이 필요해. 세 줌이면 되지.' },
    trader: { k: 'rep', n: 3, say: '값을 알고 거래하는 사람이랑 걷지.' },
    adventurer: { k: 'rep', n: 5, say: '이름이 알려진 사람하고만 지도에 없는 길을 걸어.' },
    soldier: { k: 'rep', n: 7, say: '수배자나 이름 없는 자와는 함께 서지 않는다.' },
    archer: { k: 'rep', n: 6, say: '이 길에서 이름을 세운 사람이면 따라가겠네.' },
    priest: { k: 'rep', n: 9, say: '선한 이름이 있어야 이 길에 서겠소.' },
    thief: { k: 'pay', n: 0, say: '무법자한테는 부탁 같은 게 없다. 값만 있으면 움직이지.' }
  };
  function wantOf(p) {
    return WANT[p.job] || { k: 'rep', n: 4, say: '이름을 먼저 알려야 따라갈 수 있지.' };
  }
  function rumorScore(place) {
    try {
      var m = G.mem && G.mem.town && G.mem.town[place || G.place];
      if (m) return (m.good || 0) - (m.bad || 0) * 1.4;
    } catch (e) { }
    return 0;
  }
  V32.rumorScore = rumorScore;
  function mem(uid) { return window.memOf ? memOf(uid) : { good: 0, bad: 0, trade: 0, talk: 0 }; }
  /* 세상살이 기록(도적 무리·들린 사람·수배 명단). world27의 W()는 그 안에서만 쓰는 이름이라
     바깥에서는 V27.world()로 꺼내 쓴다. 없으면 아무 일도 일어나지 않게 null을 돌려준다. */
  function WD() {
    try { return (window.V27 && V27.world) ? V27.world() : null; } catch (e) { return null; }
  }
  function homeFaction() { var w = WD(); return (w && w.home) || ''; }
  function foodCount() {
    var n = 0;
    Object.keys(G.bag || {}).forEach(function (k) {
      var it = ITEMS[k]; if (it && it.kind === '먹이') n += G.bag[k] || 0;
    });
    return n;
  }
  function takeFood(n) {
    var left = n;
    Object.keys(G.bag || {}).forEach(function (k) {
      if (left <= 0) return;
      var it = ITEMS[k]; if (!it || it.kind !== '먹이') return;
      var t = Math.min(left, G.bag[k]);
      if (t > 0 && takeItem(k, t)) left -= t;
    });
    return n - left;
  }
  V32.foodCount = foodCount;
  /* 숙련에 맞는 품삯 */
  V32.terms = function (p) {
    var lv = Math.max(1, (p && p.lv) || 1);
    var fee = Math.round(35 + lv * 23 + (p && p.rank ? 40 : 0));
    var wage = 2 + Math.ceil(lv / 2);
    var days = 3;
    return { fee: fee, wage: wage, days: days, advance: wage * days, food: 3, total: fee + wage * days };
  };
  /* 이 사람이 따라올 수 있는가, 무엇이 모자란가 */
  V32.canJoin = function (uid, p) {
    p = p || (window.V27 && V27.profileOf ? V27.profileOf(uid) : null);
    if (!p) return { ok: false, why: '그런 사람을 알지 못한다' };
    var w = wantOf(p), t = V32.terms(p), mm = mem(uid), out = { want: w, terms: t };
    var isThief = p.job === 'thief';
    try {
      if (isThief && !(homeFaction() && p.faction === homeFaction())) return { ok: false, why: '무법자는 부르는 것이 아니라 거래하는 것 · 값부터 보여라', want: w, terms: t };
    } catch (e) { }
    if (window.isEnemy && p.faction && isEnemy(p.faction, homeFaction()) && !isThief) {
      return { ok: false, why: '적대하는 자다 · 칼을 거두지 않으면 말도 없다', want: w, terms: t };
    }
    /* 수배 중인 마을의 인물 */
    if (V32.wanted(G.place) > 0) return { ok: false, why: '이 마을에서 수배 중인 자와는 한 길을 걷지 않는다', want: w, terms: t };
    /* 종족이 어긋남 */
    if (G.monster) {
      return { ok: false, why: '사람들은 짐승과 한 길을 걷지 않는다 · 먼저 이름을 세워야 한다', want: w, terms: t };
    }
    /* 성품이 까다로움 */
    if (/새침|무뚝뚝|잔소리/.test(p.trait || '') && (mm.good || 0) < 3) {
      return { ok: false, why: '“당신 같은 사람은 싫소.” · ' + (p.trait || '까다로운') + ' 성품이라 말부터 쌓아야 한다', want: w, terms: t };
    }
    if (/잔소리/.test(p.trait || '') && G.gold < t.fee) {
      return { ok: false, why: '“빈손으로 무엇을 하겠소.” · 값부터 마련해 오시오', want: w, terms: t };
    }
    /* 부탁(물건·평판)을 들어줬는가 */
    var done = false, prog = '';
    if (w.k === 'item') {
      var have = G.bag[w.id] || 0;
      prog = itemName(w.id) + ' ' + Math.min(have, w.n) + ' / ' + w.n;
      done = have >= w.n;
    } else if (w.k === 'rep') {
      var sc = rumorScore(G.place);
      prog = '마을 평판 ' + Math.round(sc) + ' / ' + w.n;
      done = sc >= w.n;
    }
    if (done) return { ok: true, how: 'deed', why: w.say, want: w, terms: t, prog: prog };
    /* 값과 품삯을 내는 길 */
    var gold1 = (G.gold || 0), food1 = foodCount();
    if (gold1 >= t.total && food1 >= t.food) {
      return { ok: true, how: 'pay', why: '값을 받고 따라가겠다', want: w, terms: t, prog: prog };
    }
    var lack = [];
    if (gold1 < t.total) lack.push('금화 ' + (t.total - gold1) + ' 모자람 (고용금 ' + t.fee + ' · 사흘 품삯 ' + t.advance + ')');
    if (food1 < t.food) lack.push('식량 ' + (t.food - food1) + ' 모자람');
    return { ok: false, why: (w.say ? '“' + w.say + '” ' : '') + '아직 따라오지 않는다', lack: lack, want: w, terms: t, prog: prog, isThief: isThief };
  };
  /* 부탁 들어주기 (물건을 건넨다) */
  V32.doFavor = function (uid) {
    var p = window.V27 && V27.profileOf ? V27.profileOf(uid) : null;
    if (!p) return;
    var r = V32.canJoin(uid, p), w = r.want;
    if (w.k === 'item') {
      if ((G.bag[w.id] || 0) < w.n) { toast(itemName(w.id) + ' ' + w.n + '이 필요하다'); return; }
      takeItem(w.id, w.n);
      toast(itemName(w.id) + ' ' + w.n + '을(를) 건넸다 · ' + J(p.name || '그 사람', '이') + ' 고개를 끄덕인다');
      if (window.deed) { try { deed('good', 1, uid); } catch (e) { } }
      var mm = mem(uid); mm.good = (mm.good || 0) + 3;
      try { V27.open(uid); } catch (e) { }
      return;
    }
    if (w.k === 'rep') {
      toast('평판 ' + Math.round(rumorScore(G.place)) + ' / ' + w.n + ' · 이 마을에서 이름을 더 세워야 한다');
      return;
    }
    toast('이 사람은 값으로만 움직인다');
  };
  /* 품삯 지급 */
  V32.payHire = function (uid, p) {
    var r = V32.canJoin(uid, p);
    if (!r.ok || r.how !== 'pay') { toast(r.why || '값을 받지 않겠다 한다'); return false; }
    var t = r.terms;
    if ((G.gold || 0) < t.total) { toast('금화가 모자란다 · ' + t.total + ' 필요'); return false; }
    if (foodCount() < t.food) { toast('식량이 모자란다 · ' + t.food + ' 필요'); return false; }
    gold(-t.total);
    takeFood(t.food);
    V32.setWage(uid, p, t);
    return true;
  };
  V32.setWage = function (uid, p, t) {
    if (!G.wages) G.wages = {};
    G.wages[uid] = { per: t.wage, until: day() + t.days, name: (p && p.name) || '', left: t.days, paid: 0 };
  };
  /* 날마다 품삯: 못 주면 떠난다 */
  V32.dayTick = function () {
    if (!G.wages) return;
    var w = G.wages;
    Object.keys(w).forEach(function (uid) {
      var rec = w[uid]; if (!rec) return;
      rec.left = (rec.left || 0) - 1;
      if (rec.left < 0) { delete w[uid]; return; }
      if ((G.gold || 0) >= rec.per) {
        gold(-rec.per); rec.paid = (rec.paid || 0) + rec.per;
        if (rec.left === 0) {
          /* 사흘이 지나면 다시 값을 물어야 한다 */
          var p = window.V27 && V27.profileOf ? V27.profileOf(uid) : null;
          if (p) { var t = V32.terms(p); V32.setWage(uid, p, t); }
        }
      } else {
        delete w[uid];
        /* 품삯을 못 받은 동료는 무리를 떠난다 */
        var cid = 'v27_' + String(uid).replace(/[^a-z0-9]/gi, '_');
        if (G.comps && G.comps[cid]) {
          delete G.comps[cid];
          var pi = (G.party || []).indexOf(cid);
          if (pi >= 0) G.party.splice(pi, 1);
          try { toast(J((rec.name || '동료'), '이') + ' 품삯을 받지 못해 무리를 떠났다'); } catch (e) { }
        }
      }
    });
  };

  /* ══ 2. 현상금 · 수배 ═══════════════════════════════════ */
  function CB() {
    if (!G.bountyRec) G.bountyRec = { by: {}, jailed: [], paid: 0, given: {} };
    if (!G.bountyRec.jailed) G.bountyRec.jailed = [];
    return G.bountyRec;
  }
  V32.book = CB;
  V32.wanted = function (place) {
    var b = CB().by[place || G.place];
    return b ? Math.max(0, Math.round(b.n)) : 0;
  };
  V32.crimes = function (place) {
    var b = CB().by[place || G.place];
    return b ? b.crimes.slice(-6) : [];
  };
  /* 죄를 남긴다. culprit 가 있으면 그 인물의 죄가 된다 */
  V32.crime = function (place, amount, what, culprit) {
    var key = place || G.place;
    var c = CB();
    var r = c.by[key] || (c.by[key] = { n: 0, crimes: [], day: day(), folk: (window.REG && REG[key] ? REG[key].name : key) });
    r.n = Math.round(r.n + amount);
    r.crimes.push({ day: day(), what: what, n: Math.round(amount) });
    while (r.crimes.length > 10) r.crimes.shift();
    if (culprit) return r;
    try { G.flags.wanted = 1; } catch (e) { }
    try { if (window.placeRepKey) addRep(placeRepKey(), -3); } catch (e) { }
    try { if (window.moralInit) { var m = moralInit(); m.evil += 6; m.wanted = Math.min(5, (m.wanted || 0) + 1); m.bounty = (m.bounty || 0) + Math.round(amount); } } catch (e) { }
    try { if (window.deed) deed('bad', 2); } catch (e) { }
    return r;
  };
  V32.fineOf = function (place) { return Math.round(V32.wanted(place) * 1.55) + 8; };
  /* 벌금을 내고 사면 */
  V32.pardon = function (place) {
    place = place || G.place;
    var fine = V32.fineOf(place);
    if ((G.gold || 0) < fine) { toast('벌금 ' + fine + '금화가 모자란다'); return false; }
    gold(-fine);
    var c = CB(); c.paid += fine; delete c.by[place];
    delete G.flags['v32shut|' + place];
    try { if (window.placeRepKey) addRep(placeRepKey(), 2); } catch (e) { }
    try { toast('벌금 ' + fine + '금화를 냈다 · 수배가 풀렸다'); } catch (e) { }
    return true;
  };
  /* 잡혀 들어가 노역으로 갚는다 */
  V32.jail = function (place) {
    place = place || G.place;
    var c = CB();
    c.by[place] = null; delete c.by[place];
    /* v34: 부상은 약초·여관으로 낫는 부상 목록이 맡는다 */
    G.fatigue = cl((G.fatigue || 0) + 20, 0, 100);
    var lostGold = Math.round((G.gold || 0) * .25);
    if (lostGold) gold(-lostGold);
    try { advance(3); } catch (e) { }
    try { if (window.placeRepKey) addRep(placeRepKey(), 1); } catch (e) { }
    try { toast('사흘을 갇혀 노역했다 · 금화 ' + lostGold + '을 몰수당하고 수배가 풀렸다'); } catch (e) { }
    return true;
  };
  /* 수배 중인 마을 서비스가 문을 닫는다 */
  V32.shut = function (place) { return V32.wanted(place) > 0; };

  /* 인물의 수배 */
  V32.npcWanted = function (uid) {
    var w = G.npcWanted && G.npcWanted[uid];
    return w && w.n > 0 ? w : null;
  };
  V32.npcCrime = function (uid, place, amount, what, name) {
    if (!uid) return null;
    if (!G.npcWanted) G.npcWanted = {};
    var w = G.npcWanted[uid] || (G.npcWanted[uid] = { n: 0, place: place || G.place, crimes: [], name: name || '' });
    w.n = Math.round(w.n + amount);
    w.place = place || w.place;
    w.crimes.push({ day: day(), what: what, n: Math.round(amount) });
    if (name) w.name = name;
    try { var mm = memOf(uid); mm.bad = (mm.bad || 0) + 4; } catch (e) { }
    return w;
  };
  /* 이 사람을 잡아 넘기면 받는 값 */
  V32.npcBounty = function (uid) {
    var w = V32.npcWanted(uid);
    return w ? Math.round(w.n * 1.1) + 20 : 0;
  };
  /* 수배범을 제압·포박했을 때 */
  V32.jailNpc = function (uid, how) {
    var w = V32.npcWanted(uid);
    if (!w) return;
    var c = CB();
    var nm = w.name || ((window.V27 && V27.profileOf && V27.profileOf(uid)) ? V27.profileOf(uid).name : '수배자');
    c.jailed.push({ uid: uid, name: nm, place: w.place, n: V32.npcBounty(uid), how: how || '쓰러뜨렸다', day: day() });
    toast('수배자 ' + J(nm, '을') + ' ' + (how || '쓰러뜨렸다') + ' · 관청이나 게시판에 넘기면 값이 나온다');
    delete G.npcWanted[uid];
  };
  /* 넘긴다: 금화와 평판 */
  V32.handIn = function (i) {
    var c = CB(); var j = c.jailed[i];
    if (!j) return;
    var reward = j.n;
    gold(reward);
    try { addRep(j.place === 'village' ? '마을' : '마을', 3); } catch (e) { }
    try { if (window.placeRepKey) addRep(placeRepKey(), 3); } catch (e) { }
    try { if (window.deed) deed('good', 2); } catch (e) { }
    var by = c.by[j.place];
    if (by) { by.n = Math.max(0, by.n - Math.round(j.n * .5)); if (by.n <= 0) delete c.by[j.place]; }
    c.jailed.splice(i, 1);
    toast(J(j.name, '을') + ' 넘겼다 · 현상금 ' + reward + '금화와 마을의 신임을 받았다');
    try { render(); } catch (e) { }
  };

  /* ══ 3. 관문: 수배자를 알아본다 ═══════════════════════ */
  V32.gate = function (place) {
    place = place || G.place;
    var n = V32.wanted(place), fine = V32.fineOf(place);
    var cs = V32.crimes(place);
    var folk = (window.REG && REG[place] ? REG[place].name : '이 마을');
    var who = (window.rtPlaceStyle && rtPlaceStyle(place) && rtPlaceStyle(place).guardName) || '경비병';
    modal('<h3>' + es(folk) + ' 관문 · 수배자</h3>' +
      '<p class="lead">' + es(J(who, '이')) + ' 명부를 펼치다가 손을 멈춘다.<br>“……너군. ' + es(folk) + '에서 사람을 해쳤지.”<br>창끝이 일제히 겨눠진다.</p>' +
      '<div class="warnbox mt8">수배 · 현상금 ' + n + '금화 · 죄목 ' + cs.length + '건</div>' +
      '<div class="small mt6">' + cs.map(function (x) { return x.day + '일째 · ' + es(x.what) + ' (' + x.n + ')'; }).join('<br>') + '</div>' +
      '<div class="grid2 mt10">' +
      '<button class="btn gold" onclick="closeModal();V32.gateFine(\'' + es(place) + '\')">벌금을 내고 사면 · ' + fine + '금화</button>' +
      '<button class="btn" onclick="closeModal();V32.gateJail(\'' + es(place) + '\')">잡혀 들어가 노역한다</button>' +
      '<button class="btn ghost" onclick="closeModal();V32.gateTalk(\'' + es(place) + '\')">말로 풀어 본다</button>' +
      '<button class="btn ember" onclick="closeModal();V32.gateFight(\'' + es(place) + '\')">길을 뚫는다</button>' +
      '</div><button class="btn ghost wide mt6" onclick="closeModal()">돌아선다</button>');
  };
  V32.gateFine = function (place) {
    if (V32.pardon(place)) {
      G.flags['v32grant|' + place + '|' + day()] = 1;
      if (ACT.hfEnterTown) ACT.hfEnterTown();
    }
  };
  V32.gateJail = function (place) {
    V32.jail(place);
    G.flags['v32grant|' + place + '|' + day()] = 1;
    if (ACT.hfEnterTown) ACT.hfEnterTown();
  };
  V32.gateTalk = function (place) {
    var p = cl(.25 + rumorScore(place) * .02 + (G.level || 1) * .01, .1, .8);
    if (chance(p)) {
      toast('“이번 한 번만 눈감아 주지.” · 창이 비켜진다');
      G.flags['v32grant|' + place + '|' + day()] = 1;
      if (ACT.hfEnterTown) ACT.hfEnterTown();
    } else {
      toast('말이 통하지 않는다 · 창끝이 더 가까워진다');
    }
  };
  V32.gateFight = function (place) {
    try {
      startBattle('guard', { back: 'region', raidSide: 'mob' });
      if (window.btlRaidTitle) btlRaidTitle('관문 경비병 무리', 'human');
      if (UI.battle) UI.battle.foe.art = 'human';
      try { addRep(placeRepKey(), -2); } catch (e) { }
      V32.crime(place, 40, '관문에서 경비병과 싸웠다');
    } catch (e) { toast('경비병이 창을 겨눈다'); }
  };
  /* 수배 중인 마을의 시설은 문을 닫는다 */
  V32.shutHtml = function (place, what) {
    var n = V32.wanted(place);
    return '<div class="pad"><div class="card"><h3>문이 닫혀 있다</h3>' +
      '<div class="small">' + es(what || '가게') + ' 주인이 문틈으로 너를 보고 손사래를 친다.<br>“수배자가 와서 물건을 사 가면 우리가 곤란해. 미안하지만 돌아가시오.”</div>' +
      '<div class="warnbox mt8">이 마을 수배 · 현상금 ' + n + '금화</div>' +
      '<div class="small mt6">관청이나 경비대장에게 벌금을 내면 다시 문이 열린다.</div>' +
      '<div class="grid2 mt10"><button class="btn gold" onclick="V32.pardon(\'' + es(place) + '\');render()">벌금을 내고 사면</button>' +
      '<button class="btn ghost" onclick="go(\'village\')">돌아간다</button></div></div></div>';
  };

  /* ══ 4. 들판의 수배자: 경비병이 붙잡으러 간다 ══════════ */
  V32.scan = function () {
    /* v33: 화면 밖에 있어도 마을 안이면 경비병이 찾아 나선다 */
    if (window.V33 && V33.scanWanted) { try { return V33.scanWanted(); } catch (e) { } }
    var sc = window.SCENE;
    var R = sc && sc.__v27;
    if (!R || !R.npcs || !R.npcs.length) return;
    var wanted = [], guards = [];
    R.npcs.forEach(function (w) {
      if (w.gone || w.a.hidden || w.a.w27gone) return;
      var nw = V32.npcWanted(w.p.uid);
      if (nw) { wanted.push(w); return; }
      if (/soldier|archer/.test(w.p.job) && !isHostile(w)) guards.push(w);
    });
    if (!wanted.length || !guards.length) return;
    wanted.forEach(function (w) {
      var g = null, best = 99;
      guards.forEach(function (gg) {
        var d = Math.hypot(gg.a.x - w.a.x, gg.a.y - w.a.y);
        if (d < best) { best = d; g = gg; }
      });
      if (!g || best > 11) return;
      if (w.__v32arrest) return;
      w.__v32arrest = 1;
      try { toast('경비병이 수배자 ' + J(w.p.name, '을') + ' 발견하고 다가간다'); } catch (e) { }
      try { g.a.state = 'engage'; } catch (e) { }
      w.it && (w.it.label = w.it.label + ' · 수배');
      setTimeout(function () {
        try {
          var ww = WD();
          if (!(ww && ww.recruited[w.p.uid]) && !w.a.w27gone && V32.npcWanted(w.p.uid)) {
            w.a.hidden = 1; w.a.w27gone = 1;
            if (w.it) w.it.gone = 1;
            w.gone = 1;
            var nw = V32.npcWanted(w.p.uid);
            /* 경비병이 붙잡아 간 일은 판의 죄목에만 남기고, 내 평판·사기에는 손대지 않는다 */
            V32.crime(nw.place, 6, '경비병에게 붙잡혔다', '(경비병)');
            delete G.npcWanted[w.p.uid];
            toast('경비병이 ' + J(w.p.name, '을') + ' 붙잡아 끌고 갔다 · 현상금은 관청으로 들어갔다');
            try { ISO.burst(w.a.x, w.a.y, '#c9b48c', 8, .3); } catch (e) { }
          }
        } catch (e) { }
      }, 5200);
    });
  };
  function isHostile(w) {
    try { return !!(w.rival || (w.p && window.isEnemy && isEnemy(w.p.faction, homeFaction()))); } catch (e) { return false; }
  }
  /* 나를 겨눈 수배자를 이겼을 때: 사로잡거나 쓰러뜨린 것으로 남긴다 */
  var _win = window.winBattle;
  if (_win && !_win.__v32) {
    window.winBattle = function () {
      var B = UI.battle;
      if (B && B.v27 && !B.__v32crime) {
        B.__v32crime = 1;
        try {
          var p = window.V27 && V27.profileOf ? V27.profileOf(B.v27.uid) : null;
          var captured = (B.foes || []).some(function (f) { return f.captured; });
          var nw = V32.npcWanted(B.v27.uid);
          if (nw) V32.jailNpc(B.v27.uid, captured ? '사로잡았다' : '쓰러뜨렸다');
          else if (p && !/thief/.test(p.job || '')) {
            var guard = /soldier|archer|knight|guard/.test(p.job || '');
            V32.crime(G.place, (guard ? 130 : 90) + (p.lv || 1) * 6,
              (guard ? '경비병 ' : '주민 ') + J(p.name || '', '을') + ' 해쳤다');
          }
        } catch (e) { }
      }
      return _win.apply(null, arguments);
    };
    window.winBattle.__v32 = 1;
  }

  /* 무법자가 마을 사람·경비병을 해쳤을 때 (world27의 교전 결말이 부른다)
     들판에서 벌어진 교전에서 이긴 쪽이 마을 병사·순찰대·주민이면 그 우두머리에게
     이 마을의 수배가 붙는다. 몬스터끼리의 싸움은 수배가 아니다. */
  window.v32ClashCrime = function (win, lose, fallen, place) {
    try {
      if (!win || !lose) return;
      var town = /병사|순찰|경비|주민|민병|수비|초소/;
      var wp = String(win.name || ''), lp = String(lose.name || '');
      if (!town.test(lp) || town.test(wp)) return;
      var u = (win.units || [])[0];
      if (!u || !u.p || !u.p.uid) return;
      var killed = Math.max(1, fallen || 1);
      V32.npcCrime(u.p.uid, place || G.place, 60 + killed * 30,
        lp + ' ' + killed + '명을 해쳤다', u.p.name || wp);
      try {
        var folk = (window.REG && REG[place || G.place]) ? REG[place || G.place].name : '이 마을';
        toast(J(u.p.name || wp, '이') + ' ' + J(lp, '을') + ' 해쳤다 · ' + folk + '에 수배가 붙었다');
      } catch (e) { }
    } catch (e) { }
  };

  /* ══ 5. 화면 갈고리 ══════════════════════════════════ */
  /* 관문에서 수배자를 알아본다 */
  var _enter = window.ACT && ACT.hfEnterTown;
  if (_enter && !_enter.__v32) {
    ACT.hfEnterTown = function () {
      var place = G.place;
      if (V32.wanted(place) > 0 && !G.flags['v32grant|' + place + '|' + day()]) { V32.gate(place); return; }
      return _enter.apply(null, arguments);
    };
    ACT.hfEnterTown.__v32 = 1;
  }
  /* 가게·여관·대장간·부엌·교습은 수배 중이면 문을 닫는다 */
  ['shop', 'shop2', 'inn', 'forge', 'kitchen', 'train', 'tavern'].forEach(function (v) {
    var f = VIEWS[v];
    if (!f || f.__v32) return;
    var names = { shop: '가게', shop2: '가게', inn: '여관', forge: '대장간', kitchen: '부엌', train: '교습소', tavern: '술집' };
    VIEWS[v] = function (sc) {
      if (!G.battle && V32.shut(G.place) && UI.view !== 'battle') {
        sc.innerHTML = V32.shutHtml(G.place, names[v]);
        return;
      }
      return f.apply(null, arguments);
    };
    VIEWS[v].__v32 = 1;
  });
  /* 현상금 게시판: 이 마을 수배와 잡아 온 수배범 */
  var _bounty = VIEWS.bounty;
  if (_bounty && !_bounty.__v32) {
    VIEWS.bounty = function (sc) {
      _bounty.apply(null, arguments);
      try {
        var n = V32.wanted(G.place), c = CB();
        var html = '';
        if (n > 0) {
          html += '<div class="card"><h3>이 마을의 수배</h3><div class="small">현상금 ' + n + '금화 · 벌금 ' + V32.fineOf(G.place) + '금화</div>' +
            '<div class="small mt6">' + V32.crimes(G.place).map(function (x) { return x.day + '일째 · ' + es(x.what); }).join('<br>') + '</div>' +
            '<div class="grid2 mt6"><button class="btn gold sm" onclick="V32.pardon();render()">벌금을 내고 사면</button>' +
            '<button class="btn sm" onclick="V32.jail();go(\'region\')">노역으로 갚는다</button></div></div>';
        }
        if (c.jailed.length) {
          html += '<div class="card"><h3>끌고 온 수배범</h3>' + c.jailed.map(function (j, i) {
            return '<div class="row between"><span>' + es(j.name) + ' · ' + es(j.how) + '</span>' +
              '<button class="btn sm gold" onclick="V32.handIn(' + i + ')">넘긴다 · ' + j.n + '금화</button></div>';
          }).join('') + '</div>';
        }
        if (!html) return;
        sc.insertAdjacentHTML('beforeend', '<div class="pad">' + html + '</div>');
      } catch (e) { }
    };
    VIEWS.bounty.__v32 = 1;
  }
  /* 마을에 들어서면 경비병이 수배자를 찾는다 */
  var _go = window.go;
  if (_go && !_go.__v32) {
    window.go = function (v) {
      var r = _go.apply(null, arguments);
      if (v === 'hunt' || v === 'region' || v === 'field') { try { setTimeout(V32.scan, 2600); } catch (e) { } }
      return r;
    };
    window.go.__v32 = 1;
  }
  window.V32 = V32;
})();
