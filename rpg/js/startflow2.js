/* ── 새로 시작하기: 큰 갈래 → 직업·기초 개체 → 꾸미기 → 제 거점 ──
   '새로 시작하기'를 누르면 먼저 열 갈래(인간·엘프·드워프·수인족·
   용인족·어인족·자동인형·마인족·몬스터·짐승)가 뜬다. 갈래를 고르면
   그 종족에 맞는 직업(또는 몬스터·짐승의 기초 개체)을 고르고,
   성별·외형 꾸미기를 거쳐 제 종족의 거점에서 눈을 뜬다. */
(function () {
  'use strict';
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function catOf(id) { return (window.sfCat && sfCat(id)) || (window.RACE_CAT && RACE_CAT[0]) || null; }
  function baseOf(id) { return (window.SF_BASE && SF_BASE[id]) || null; }

  /* 직업별 시작 신분(가진 것·거점) */
  var BG_OF = {
    pirate: 'pirate', merchant: 'merchant', thief: 'rogue', mage: 'scholar', alchemist: 'scholar',
    priest: 'scholar', healer: 'scholar', bard: 'scholar', shaman: 'scholar',
    warrior: 'knight', swordsman: 'knight', knight: 'knight', spearman: 'knight',
    hunter: 'hunter', archer: 'hunter'
  };

  /* ══ 1. 갈래 고르기 ═════════════════════════ */
  VIEWS.start = function (sc) {
    if (!G) G = freshState('용', 1);
    var cur = UI.sfCat || '';
    sc.innerHTML = '<div class="stwrap"><div class="sthead"><div class="actline">새 모험</div>' +
      '<h1>어떤 종족으로 살까</h1>' +
      '<p class="lead">큰 갈래를 먼저 고르세요. 갈래마다 사는 곳과 잘하는 것, 걸어갈 길이 다릅니다.<br>' +
      '고르면 다음 화면에서 직업이나 기초 개체를 정합니다.</p></div>' +
      '<div class="catgrid">' + (window.RACE_CAT || []).map(function (c) {
        return '<button class="catc' + (c.id === cur ? ' on' : '') + '" onclick="A(\'sfCatPick\',\'' + c.id + '\')">' +
          '<span class="catfig"><img src="' + c.art + '" alt="" loading="lazy" decoding="async"><i></i></span>' +
          '<span class="catbody"><span class="sttag">' + es(c.sub) + '</span>' +
          '<b class="stname">' + es(c.name) + '</b>' +
          '<span class="stdesc">' + es(c.desc) + '</span>' +
          '<span class="stperks"><em>' + es(c.good) + '</em><em>약함 · ' + es(c.bad) + '</em></span>' +
          '</span></button>';
      }).join('') + '</div>' +
      '<div class="stfoot"><button class="btn ghost" onclick="go(\'v70bg\')">출신 먼저 고른다</button>' +
      '<button class="btn ghost" onclick="go(\'title\')">돌아간다</button>' +
      '<button class="btn ghost" onclick="A(\'sfRandom\')">아무렇게나 정한다</button></div></div>';
  };

  /* ══ 2. 직업·기초 개체 고르기 ═══════════════ */
  VIEWS.startpick = function (sc) {
    var c = catOf(UI.sfCat || 'human');
    if (!c) { go('start'); return; }
    var sub = UI.sfSub || c.races[0] || '';
    var list = (window.SF_PICK && SF_PICK[c.id]) || [];
    var isMon = c.id === 'monster' || c.id === 'beast';
    var h = '<div class="stwrap"><div class="sthead"><div class="actline">' + es(c.name) + ' · ' + es(c.sub) + '</div>' +
      '<h1>' + (isMon ? '무엇으로 깨어날까' : '무엇으로 살까') + '</h1>' +
      '<p class="lead">' + es(c.desc) + '</p>' +
      '<div class="small">잘함 · ' + es(c.good) + ' · 약함 · ' + es(c.bad) + '</div></div>';
    if (!isMon && c.races.length > 1) {
      h += '<div class="pad" style="padding-top:0"><div class="sechead"><span>세부 종족</span></div><div class="segrow">' +
        c.races.map(function (rid) {
          var r = window.raceById ? raceById(rid) : null;
          if (!r) return '';
          return '<button class="pill ' + (rid === sub ? 'gold' : '') + '" onclick="UI.sfSub=\'' + rid + '\';render()">' + es(r.name) + '</button>';
        }).join('') + '</div><div class="small mt4">' +
        (function () { var r = window.raceById ? raceById(sub) : null; return r ? es(r.home + ' · ' + r.look + ' · ' + r.good) : ''; })() + '</div></div>';
    }
    h += '<div class="pad" style="padding-top:4px">' +
      (isMon ? '' : '<div class="small mb6">고른 직업이 주 직업이 되어 스무 번째 전직까지 오른다. 뒤에 부 직업을 두 개까지 익히고, 부 직업은 저마다 열 번째에서 멈춘다.</div>') +
      '<div class="gngrid">';
    if (isMon) {
      h += list.map(function (id) {
        var b = baseOf(id); if (!b) return '';
        var line = window.EVO && EVO.lines[b.line];
        return '<button class="gnc" onclick="A(\'sfPickBase\',\'' + id + '\')">' +
          '<span class="gnfig"><img src="' + b.art + '" alt="" loading="lazy" decoding="async"></span>' +
          '<b>' + es(b.n) + '</b><i>' + es(b.d) + '</i>' +
          (line ? '<u>' + es(line.name) + ' 계통 · 3차까지</u>' : '') + '</button>';
      }).join('');
    } else {
      h += list.map(function (jid) {
        var j = window.JOBS && JOBS[jid]; if (!j) return '';
        var lineKey = (window.evoLineForJob && evoLineForJob(jid)) || '';
        var line = lineKey && window.EVO ? EVO.lines[lineKey] : null;
        var catArt = (!c.races.length || c.id === 'human') ? '' : ((window.raceFigUrl && c.races[0]) ? raceFigUrl(UI.sfSub || c.races[0]) : '');
        return '<button class="gnc" onclick="A(\'sfPickJob\',\'' + jid + '\')">' +
          '<span class="gnfig"><img src="' + (catArt || (window.jobFigUrl ? jobFigUrl(jid) : 'img/btl/hero.png')) + '" alt="" loading="lazy" decoding="async"></span>' +
          '<b>' + es(j.name) + '</b><i>' + es(j.desc) + '</i>' +
          '<u>' + es(j.passive || '') + ' · 첫 기술 ' + es(j.skill || '없음') + (line ? ' · ' + es(line.name) : '') + '</u></button>';
      }).join('');
    }
    h += '</div>' +
      '<button class="btn ghost wide mt10" onclick="go(\'start\')">갈래 다시 고르기</button></div></div>';
    sc.innerHTML = h;
  };

  window.evoLineForJob = function (jid) {
    var M = {
      warrior: 'human_combat', swordsman: 'human_combat', knight: 'human_combat', spearman: 'human_combat',
      archer: 'human_hunt', hunter: 'human_hunt', thief: 'human_shadow',
      mage: 'human_magic', alchemist: 'human_magic', shaman: 'human_magic',
      priest: 'human_faith', healer: 'human_faith', bard: 'human_faith',
      merchant: 'human_trade', wanderer: 'human_trade',
      smith: 'human_craft', cook: 'human_craft', miner: 'human_craft', farmer: 'human_craft', shepherd: 'human_craft', fisher: 'human_craft',
      pirate: 'human_sea'
    };
    return M[jid] || 'human_trade';
  };
  /* 직업별로 어울리는 붓그림 */
  window.jobFigUrl = function (jid) {
    if (jid === 'pirate') return G && G.gender === 'f' ? 'img/btl/pirate-f.png' : 'img/btl/pirate.png';
    if (jid === 'smith') return 'img/btl/smith.png';
    if (jid === 'merchant' || jid === 'wanderer') return 'img/btl/peddler.png';
    if (jid === 'archer' || jid === 'hunter') return 'img/btl/ally-archer.png';
    if (jid === 'priest' || jid === 'healer') return 'img/btl/ally-priest.png';
    if (jid === 'knight' || jid === 'warrior') return 'img/btl/ally-guard.png';
    if (jid === 'mage' || jid === 'alchemist' || jid === 'bard' || jid === 'shaman') return G && G.gender === 'f' ? 'img/iso/hero-f.png' : 'img/btl/hero.png';
    return G && G.gender === 'f' ? 'img/iso/hero-f.png' : 'img/btl/hero.png';
  };

  ACT.sfCatPick = function (id) {
    UI.sfCat = id; UI.sfSub = ''; UI.sfBase = '';
    var c = catOf(id);
    if (c && c.races.length === 1) UI.sfSub = c.races[0];
    go('startpick');
  };
  ACT.sfPickJob = function (jid) {
    if (!window.JOBS || !JOBS[jid]) return;
    UI.crJob = jid;
    UI.startBg = BG_OF[jid] || 'knight';
    var c = catOf(UI.sfCat || 'human');
    UI.crRace = UI.sfSub || (c && c.races[0]) || 'human';
    go('create');
  };
  ACT.sfPickBase = function (id) {
    var b = baseOf(id); if (!b) return;
    UI.sfBase = id;
    var home = (window.sfCat(UI.sfCat) || {}).town || 'monstertown';
    if (!G) G = freshState('용', 1);
    G.monster = {
      id: id, n: b.n, art: b.art, body: b.d, diet: /곰|들개|늑대|매|거미|멧돼지|토끼/.test(b.n) ? '고기' : '잡식',
      home: home === 'monstertown' ? '마물 부락' : '들판', pack: /들개|늑대|멧돼지|거미|매/.test(b.n) ? '무리' : '홀로',
      speech: '조금', climate: '제 나름', stage: 1, hunger: 70, sleep: 70, territory: 1, evolution: 0,
      look: (window.monsterPickMon ? (monsterPickMon(id), G.monster.look) : null) || {}
    };
    G.flags.monster = 1;
    G.race = 'w:' + id;
    G.evo = { line: b.line, node: (EVO.lines[b.line] || {}).base, tier: 1, path: [], bonus: {}, trials: {} };
    go('sfbody');
  };

  /* ══ 3. 몬스터·짐승의 몸 꾸미기 ═════════════ */
  VIEWS.sfbody = function (sc) {
    var m = (G && G.monster) || null;
    if (!m) { go('start'); return; }
    var b = baseOf(UI.sfBase) || { n: m.n, art: m.art, d: '' };
    var line = window.EVO && EVO.lines[m.line_ || (EVO.byId[G.evo && G.evo.node] ? EVO.byId[G.evo.node].line : '')];
    var fields = window.MONSTER_FIELDS || [];
    var look = m.look || {};
    var h = '<div class="stwrap"><div class="sthead"><div class="actline">몸 꾸미기</div>' +
      '<h1>' + es(b.n) + '</h1><p class="lead">' + es(b.d || '') + '</p>' +
      '<div class="small">' + (line ? es(line.name) + ' 계통 · 기초 개체에서 3차까지 자란다' : '') + '</div></div>' +
      '<div class="mnbig"><img src="' + (b.art || 'img/btl/goblin.png') + '" alt="" decoding="async"></div>' +
      '<div class="pad"><div class="sechead"><span>이름</span></div>' +
      '<input id="sfname" maxlength="8" value="' + es(G.name || '용') + '" style="width:100%;padding:12px;border-radius:10px;border:1px solid #5c4433;background:#120e0b;color:#f7eddf;font-size:18px" onchange="ACT.sfName(this.value)">' +
      '<div class="sechead"><span>생김새</span></div><div class="grid2">' +
      fields.slice(0, 8).map(function (f) {
        return '<button class="cvstat" style="text-align:left" onclick="A(\'sfLook\',\'' + f[0] + '\')">' + es(f[1]) +
          '<b style="font-size:13.5px;display:block">' + es(look[f[0]] || f[2][0]) + '</b></button>';
      }).join('') + '</div>' +
      '<div class="small mt6">눌러서 바꾼다. 그림은 계통이 오를 때마다 실제로 달라진다.</div>' +
      '<div class="grid3 mt10"><button class="btn sm" onclick="A(\'sfSex\',\'m\')">수컷</button>' +
      '<button class="btn sm" onclick="A(\'sfSex\',\'f\')">암컷</button>' +
      '<button class="btn sm ghost" onclick="A(\'sfSex\',\'n\')">모름</button></div>' +
      '<button class="btn gold wide mt12" onclick="A(\'sfBegin\')">이 몸으로 세상에 나간다</button>' +
      '<button class="btn ghost wide mt6" onclick="go(\'start\')">갈래 다시 고르기</button></div></div>';
    sc.innerHTML = h;
  };
  ACT.sfName = function (v) { var s = String(v || '').trim(); if (s) G.name = s; };
  ACT.sfLook = function (f) {
    var fields = window.MONSTER_FIELDS || [];
    var x = null; fields.forEach(function (y) { if (y[0] === f) x = y; });
    if (!x || !G.monster) return;
    if (!G.monster.look) G.monster.look = {};
    var cur = x[2].indexOf(G.monster.look[f] || x[2][0]);
    G.monster.look[f] = x[2][(cur + 1) % x[2].length];
    render();
  };
  ACT.sfSex = function (s) {
    G.gender = s === 'f' ? 'f' : (s === 'm' ? 'm' : 'n');
    if (G.monster && G.monster.look) G.monster.look.gender = s === 'f' ? '암컷' : (s === 'm' ? '수컷' : '밝히지 않음');
    toast(s === 'f' ? '암컷으로 정했다' : (s === 'm' ? '수컷으로 정했다' : '밝히지 않기로 했다'));
    render();
  };
  ACT.sfRandom = function () {
    var cats = window.RACE_CAT || [];
    var c = cats[Math.floor(Math.random() * cats.length)] || cats[0];
    UI.sfCat = c.id;
    var list = (window.SF_PICK && SF_PICK[c.id]) || [];
    var pickKey = list[Math.floor(Math.random() * list.length)];
    if (c.id === 'monster' || c.id === 'beast') { ACT.sfPickBase(pickKey); return; }
    UI.sfSub = c.races[Math.floor(Math.random() * Math.max(1, c.races.length))] || 'human';
    ACT.sfPickJob(pickKey);
  };

  /* ══ 4. 세상에 내보내기 ═════════════════════ */
  ACT.sfBegin = function () {
    var c = catOf(UI.sfCat || 'beast');
    var home = (c && c.town) || 'village';
    if (!G) G = freshState('용', 1);
    /* 몬스터·짐승도 처음엔 몸뿐이다: 연장은 없다 */
    G.bag = { meat: 1 };
    G.tools = { mine: 0, wood: 0, fish: 0, gather: 0 };
    G.gold = Math.max(0, Math.round((G.gold || 0) * 0.25));
    if (window.REG && REG[home]) G.place = home;
    G.startBgName = c ? c.name : '짐승';
    G.startPost = (window.REG && REG[home] && REG[home].name) || '들판';
    G.hp = window.hpMax ? hpMax() : G.hp;
    G.mp = window.mpMax ? mpMax() : G.mp;
    try { if (window.unlockRegion) unlockRegion(home); } catch (e) { }
    try { if (window.autoSave) autoSave(); } catch (e) { }
    var sid = (window.SF_STORY && SF_STORY[c ? c.id : 'beast']) || '';
    if (sid) { try { enterStory(sid); return; } catch (e) { } }
    go('region');
  };

  /* ══ 5. 사람·종족의 시작을 갈래에 맞춘다 ═══════ */
  var _crStart = ACT.crStart;
  ACT.crStart = function () {
    var catId = UI.sfCat || 'human';
    var c = catOf(catId);
    var baseId = UI.sfBase || '';
    var base = baseId ? baseOf(baseId) : null;
    var wantRace = UI.crRace || (c && c.races[0]) || 'human';
    var wantPlace = (c && c.town) || null;
    var CAT_LINE = { elf: 'elf', dwarf: 'dwarf', beastkin: 'beastkin', dragonkin: 'dragonkin', merfolk: 'merfolk', automaton: 'automaton', demonkin: 'demonkin' };
    var wantEvo = base ? base.line : (CAT_LINE[catId] || evoLineForJob(UI.crJob || 'wanderer'));
    _crStart();
    if (!G) return;
    /* 종족·거점을 갈래에 맞춘다 */
    if (wantRace && wantRace !== 'human') { G.race = wantRace; var rr = window.raceById ? raceById(wantRace) : null; if (rr) G.raceName = rr.name; }
    if (wantPlace && window.REG && REG[wantPlace]) {
      G.place = wantPlace;
      G.startPost = REG[wantPlace].name;
      try { if (window.unlockRegion) unlockRegion(wantPlace); } catch (e) { }
    }
    if (c) G.startBgName = c.name;
    /* 몬스터·짐승은 몸을 그대로 옮겨 온다 */
    if (base) {
      var look = (G.monster && G.monster.look) || {};
      G.monster = {
        id: baseId, n: base.n, art: base.art, body: base.d, diet: '고기', home: (REG[G.place] && REG[G.place].name) || '들판',
        pack: '홀로', speech: '조금', climate: '제 나름', stage: 1, hunger: 70, sleep: 70, territory: 1, evolution: 0, look: look
      };
      G.flags.monster = 1;
      G.race = 'w:' + baseId;
    }
    /* 계통의 첫 자리 */
    if (window.EVO && EVO.lines[wantEvo]) {
      G.evo = { line: wantEvo, node: EVO.lines[wantEvo].base, tier: 1, path: [], bonus: {}, trials: {} };
      /* 1차 호칭과 첫 기술을 실제로 준다 */
      try { if (window.evoGrant) evoGrant(EVO.lines[wantEvo].nodes[0]); } catch (e) { }
    }
    /* 처음 지급품은 최소만: 연장(도끼·곡괭이·낚싯대·바구니)은 주지 않는다.
       초반 의뢰 보상이나 잡화 상점에서 싼 값에 사서 갖춘다. */
    ['pick0', 'axe0', 'rod0', 'basket0'].forEach(function (k) { delete G.bag[k]; });
    G.tools = { mine: 0, wood: 0, fish: 0, gather: 0 };
    if (!G.bag.bread) G.bag.bread = 1;
    if (!G.bag.potion) G.bag.potion = 1;
    G.hp = window.hpMax ? hpMax() : G.hp;
    G.mp = window.mpMax ? mpMax() : G.mp;
    try { if (window.autoSave) autoSave(); } catch (e) { }
    var sid = (window.SF_STORY && SF_STORY[catId]) || '';
    if (sid) { try { enterStory(sid, { act: 1 }); return; } catch (e) { } }
  };

  /* 옛 '시작 배경' 화면은 갈래 화면으로 바꾼다 */
  var _titleNew = ACT.titleNew;
  ACT.titleNew = function () { UI.sfCat = UI.sfCat || ''; go('start'); };
})();
