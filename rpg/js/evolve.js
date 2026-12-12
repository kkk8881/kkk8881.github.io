/* ── 진화·전직: 조건을 채워 계통을 오른다 ─────────────────────
   캐릭터 창에서 계통도를 열면 지금 내 자리와 앞으로 갈 수 있는
   갈래가 한눈에 보인다. 단계·숙련·전리품·시험·의뢰를 모두 채우면
   그 자리에서 진화·전직하고, 호칭과 붓그림·능력치·고유 기술이
   실제로 바뀐다. */
(function () {
  'use strict';
  var EV = window.EVO;
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /* ── 지금 내 계통 찾기 ─────────────────────── */
  var JOB_LINE = {
    warrior: 'human_combat', swordsman: 'human_combat', knight: 'human_combat', spearman: 'human_combat',
    archer: 'human_hunt', hunter: 'human_hunt',
    thief: 'human_shadow',
    mage: 'human_magic', alchemist: 'human_magic', shaman: 'human_magic',
    priest: 'human_faith', healer: 'human_faith', bard: 'human_faith',
    merchant: 'human_trade', wanderer: 'human_trade',
    smith: 'human_craft', cook: 'human_craft', miner: 'human_craft', farmer: 'human_craft', shepherd: 'human_craft', fisher: 'human_craft',
    pirate: 'human_sea'
  };
  var RACE_LINE = {
    forestelf: 'elf', moonelf: 'elf', snowelf: 'elf', darkelf: 'elf', halfelf: 'elf', sandelf: 'elf',
    hilldwarf: 'dwarf', deepdwarf: 'dwarf', firedwarf: 'dwarf',
    beastwolf: 'beastkin', beastfox: 'beastkin', beastbird: 'beastkin', beastcat: 'beastkin',
    beastbear: 'beastkin', beastrabbit: 'beastkin', beastsnake: 'beastkin', beastturtle: 'beastkin',
    dragonred: 'dragonkin', dragonblue: 'dragonkin', dragongreen: 'dragonkin', dragonwhite: 'dragonkin', dragonblack: 'dragonkin',
    merfolk: 'merfolk',
    automaton: 'automaton', demonkin: 'demonkin',
    halfelf2: 'elf', halfblood: 'human_combat'
  };
  /* 몬스터로 살 때: 고른 몬스터의 갈래를 계통으로 잇는다 */
  var MON_LINE = {
    goblin: 'goblin', hobgoblin: 'goblin', kobold: 'goblin',
    orc: 'orc', swamporc: 'orc', snoworc: 'orc', seaorc: 'orc', halfork: 'orc',
    skeleton: 'skeleton', undead: 'skeleton', revenant: 'skeleton',
    slime: 'slime', imp: 'imp', troll: 'troll', ogre: 'troll',
    dragon: 'whelp', wyvern: 'whelp', drake: 'whelp', whelp: 'whelp',
    wolf: 'wolf', bear: 'bear', boar: 'boar', hare: 'hare', falcon: 'falcon', spider: 'spider'
  };
  function lineForMonster() {
    var m = G.monster; if (!m) return null;
    var id = String(m.id || '').replace('w:', '');
    if (EV.lines[id]) return id;
    var art = String(m.art || '');
    if (EV.lines[art]) return art;
    if (MON_LINE[art]) return MON_LINE[art];
    if (EV.lines[m.n]) return m.n;
    /* 세계의 몬스터: 이름·갈래로 가까운 계통을 고른다 */
    var fam = (MON[id] && MON[id].family) || '';
    if (/언데드/.test(fam)) return 'skeleton';
    if (/용/.test(fam)) return 'whelp';
    if (/고블린/.test(fam)) return 'goblin';
    if (/오크/.test(fam)) return 'orc';
    if (/거인/.test(fam)) return 'troll';
    if (/마수/.test(fam)) return 'imp';
    if (/야수/.test(fam)) return 'wolf';
    if (/인간/.test(fam)) return 'human_combat';
    return 'wolf';
  }
  function baseLine() {
    if (G.monster) return lineForMonster();
    var rid = G.race || '';
    if (RACE_LINE[rid]) return RACE_LINE[rid];
    var job = (G.job && G.job.main) || 'wanderer';
    return JOB_LINE[job] || 'human_trade';
  }
  window.evoLineKey = function () { return (G.evo && G.evo.line && EV.lines[G.evo.line]) ? G.evo.line : baseLine(); };
  window.evoLine = function () { return EV.lines[evoLineKey()] || EV.lines.human_combat; };
  window.evoNode = function () {
    var st = G.evo;
    if (st && st.node && EV.byId[st.node]) return EV.byId[st.node];
    var line = evoLine();
    return EV.byId[line.base];
  };
  window.evoTitle = function () {
    var n = evoNode();
    if (!n) return '';
    if (G.monster && G.monster.n && n.tier === 1) return G.monster.n;
    /* 사람은 지금 직업 이름을 1차 호칭으로 쓴다 */
    if (n.tier === 1 && n.line.indexOf('human_') === 0 && G.job && JOBS[G.job.main]) return JOBS[G.job.main].name;
    return n.name;
  };

  /* ── 조건 ─────────────────────────────────── */
  function have(node) {
    var miss = [], met = [];
    if (node.lv && node.lv > 1) {
      var okL = (G.level || 1) >= node.lv;
      (okL ? met : miss).push('단계 ' + node.lv + (okL ? ' (지금 ' + G.level + ')' : ' · 지금 ' + (G.level || 1)));
    }
    if (node.m) {
      var v = window.skillVal ? skillVal(node.m[0]) : 0, nm = window.skillName ? skillName(node.m[0]) : node.m[0];
      var okM = v >= node.m[1];
      (okM ? met : miss).push(nm + ' 솜씨 ' + node.m[1] + (okM ? '' : ' · 지금 ' + v));
    }
    if (node.st) {
      var e = window.eff ? eff() : {};
      Object.keys(node.st).forEach(function (k) {
        var word = ({ atk: '공격', def: '방어', agi: '민첩', hp: '체력', mp: '마력' })[k] || k;
        var okS = (e[k] || 0) >= node.st[k];
        (okS ? met : miss).push(word + ' ' + node.st[k] + (okS ? '' : ' · 지금 ' + (e[k] || 0)));
      });
    }
    if (node.item) {
      var hn = itemName(node.item[0]), cn = (G.bag[node.item[0]] || 0);
      var okI = cn >= node.item[1];
      (okI ? met : miss).push(hn + ' ' + node.item[1] + '개' + (okI ? '' : ' · 지금 ' + cn));
    }
    if (node.quest) {
      var qn = node.name + '의 의뢰';
      try { if (window.evoQuestName) qn = evoQuestName(node); } catch (e) { }
      var okQ = !!(G.flags && G.flags['evq_' + node.id]);
      (okQ ? met : miss).push('의뢰 · ' + qn);
    }
    if (node.trial) {
      var okT = !!(G.evo && G.evo.trials && G.evo.trials[node.id]);
      (okT ? met : miss).push('시험 · ' + node.trial);
    }
    return { ok: miss.length === 0, miss: miss, met: met };
  }
  window.evoCheck = have;

  /* ── 고유 기술 등록 ───────────────────────── */
  function grantSkill(node) {
    if (!node.sk) return null;
    var id = 'ev_' + node.id;
    if (!SKILLS[id]) {
      var o = { id: id, name: node.sk.n, mp: node.sk.mp || 6, kind: node.sk.k || '비술', desc: node.sk.n + ' — ' + node.name + '의 고유 기술.', power: node.sk.p || 1 };
      ['power', 'heal', 'shield', 'freeze', 'poison', 'pierce', 'hits', 'drain', 'summon', 'fear', 'buff', 'cure'].forEach(function (k) { if (node.sk[k] != null) o[k] = node.sk[k]; });
      if (!o.desc) o.desc = node.sk.n;
      SKILLS[id] = o;
    }
    if (!G.skills) G.skills = [];
    if (G.skills.indexOf(id) < 0) G.skills.push(id);
    return id;
  }
  window.evoGrant = grantSkill;

  /* ── 진화·전직 실행 ───────────────────────── */
  window.evoDo = function (id) {
    var node = EV.byId[id]; if (!node) return { ok: false, msg: '그런 갈래가 없다' };
    if (!G.evo) G.evo = { line: node.line, node: EV.lines[node.line].base, tier: 1, path: [], bonus: {}, trials: {} };
    if (!G.evo.trials) G.evo.trials = {};
    var chk = have(node);
    if (!chk.ok) return { ok: false, msg: '아직 조건이 모자란다 · ' + chk.miss.join(' · ') };
    if (G.evo.node === node.id) return { ok: false, msg: '이미 그 자리에 있다' };
    /* 부모 자리에 있어야 오른다 */
    var cur = G.evo.node;
    var line = EV.lines[node.line];
    if (node.p && cur !== node.p) {
      var curNode = EV.byId[cur];
      var okPath = false;
      if (curNode && curNode.p === node.p) okPath = true;
      if (cur === line.base) okPath = (node.p === line.base || (EV.byId[node.p] && EV.byId[node.p].tier === 1));
      if (!okPath) return { ok: false, msg: '먼저 ' + (EV.byId[node.p] ? EV.byId[node.p].name : '앞 단계') + '이(가) 되어야 한다' };
    }
    G.evo.line = node.line; G.evo.node = node.id; G.evo.tier = node.tier;
    G.evo.path = (G.evo.path || []).concat([node.id]);
    if (!G.evo.bonus) G.evo.bonus = {};
    for (var k in node.b) G.evo.bonus[k] = (G.evo.bonus[k] || 0) + node.b[k];
    grantSkill(node);
    G.hp = window.hpMax ? hpMax() : G.hp;
    G.mp = window.mpMax ? mpMax() : G.mp;
    try { if (window.sfx) sfx('levelup'); } catch (e) { }
    try { toast('★ ' + node.name + '이(가) 되었다 · 호칭과 겉모습이 바뀐다'); } catch (e) { }
    try { if (window.autoSave) autoSave(); } catch (e) { }
    return { ok: true, msg: node.name, node: node };
  };

  /* 능력치에 계통 보탬을 더한다 */
  var _eff = window.eff;
  if (_eff) {
    eff = function () {
      var e = _eff();
      var b = (G && G.evo && G.evo.bonus) || null;
      if (b) for (var k in b) { if (k === 'hp' || k === 'mp') e[k] = (e[k] || 0) + b[k]; else e[k] = (e[k] || 0) + b[k]; }
      return e;
    };
  }

  /* ── 시험: 계통을 오르기 전에 한 번 붙어 본다 ─────── */
  var TRIAL_FOE = {
    goblin: ['hobgob2', 'skelknight'], orc: ['orc_chief', 'orc_gladiator'], skeleton: ['deathknight', 'lich'],
    slime: ['golem', 'bogserpent'], whelp: ['wyvern', 'bonedragon'], imp: ['vampire', 'cursedknight'],
    troll: ['hillgiant2', 'stonewolf'], wolf: ['wolfalpha', 'cursedknight'], dog: ['wolfalpha', 'direwolf'],
    bear: ['snowbear', 'cavebear'], boar: ['ogre', 'starvedbear'], hare: ['gianteagle', 'fox'],
    falcon: ['gianteagle', 'roc'], spider: ['cavespider', 'fleshgolem'],
    beastkin: ['wolfalpha', 'harpy'], dragonkin: ['drg0', 'dragon'], merfolk: ['siren', 'leviathan'],
    automaton: ['runegolem', 'golemking'], demonkin: ['cursedknight', 'kargon'],
    elf: ['treant', 'harpy'], dwarf: ['rockgolem', 'minotaur'],
    human_combat: ['cursedknight', 'fortressguard'], human_hunt: ['bandit', 'gianteagle'],
    human_shadow: ['bandit', 'smuggler'], human_magic: ['necromancer', 'flamepriest'],
    human_faith: ['wraith2', 'banshee'], human_trade: ['bandit', 'pirate'],
    human_craft: ['golem', 'blacksmith'], human_sea: ['pirate', 'drowned']
  };
  window.evoTrialFoe = function (node) {
    var arr = TRIAL_FOE[node.line] || ['wolfalpha', 'troll'];
    var pool = arr.filter(function (id) { return MON[id]; });
    if (!pool.length) pool = ['wolf'];
    return node.tier >= 3 ? pool[pool.length - 1] : pool[0];
  };
  window.evoTrialName = function (node) { return node.trial || (node.name + '의 시험'); };

  ACT.evoTrial = function (id) {
    var node = EV.byId[id]; if (!node) { toast('그런 갈래가 없다'); return; }
    if (!node.trial) { toast('이 갈래에는 시험이 없다'); return; }
    var pre = have(node);
    var onlyTrial = pre.miss.length === 1 && pre.miss[0].indexOf('시험') === 0;
    if (!onlyTrial) { toast('아직 다른 조건이 모자란다 · ' + pre.miss.filter(function (m) { return m.indexOf('시험') !== 0; }).join(' · ')); return; }
    UI.evoTrial = id;
    var foe = evoTrialFoe(node);
    toast(evoTrialName(node) + ' · ' + ((MON[foe] && MON[foe].name) || '시험관') + '과(와) 마주 선다');
    try { if (window.startBattle) startBattle(foe, { back: UI.view === 'evolve' ? 'evolve' : 'region', ambush: 1, trial: 1 }); }
    catch (e) { toast('시험을 열지 못했다'); }
  };

  /* 전투에서 이기면 시험을 통과한 것으로 친다 */
  if (window.ACT && ACT.bEnd) {
    var _bEnd = ACT.bEnd;
    ACT.bEnd = function () {
      var id = UI.evoTrial, won = !!(G && G.hp > 0);
      var r = _bEnd.apply(this, arguments);
      if (id && won) {
        if (!G.evo) G.evo = { line: baseLine(), node: evoLine().base, tier: 1, path: [], bonus: {}, trials: {} };
        if (!G.evo.trials) G.evo.trials = {};
        G.evo.trials[id] = 1;
        toast('시험을 통과했다 · ' + (EV.byId[id] ? EV.byId[id].name + '의 길이 열렸다' : ''));
        if (window.autoSave) autoSave();
      }
      UI.evoTrial = 0;
      return r;
    };
  }

  /* ══ 계통도 화면 ═════════════════════════════ */
  function fine(node) { return have(node).ok; }
  function stateOf(node) {
    var cur = evoNode();
    if (cur && cur.id === node.id) return 'now';
    if (G.evo && G.evo.path && G.evo.path.indexOf(node.id) >= 0) return 'past';
    if (fine(node)) return 'ready';
    return 'locked';
  }
  function tierWord(t) { return ['', '첫째 갈래', '둘째 갈래', '셋째 갈래'][t] || (t + '째 갈래'); }
  function card(node) {
    var st = stateOf(node);
    var cardName = node.name;
    if (node.tier === 1 && node.line.indexOf('human_') === 0 && G.job && JOBS[G.job.main] && st === 'now') cardName = JOBS[G.job.main].name;
    var word = { now: '지금 내 자리', past: '지나온 자리', ready: '오를 수 있다', locked: '조건이 모자란다' }[st];
    var art = window.evoFigUrl ? evoFigUrl(node) : (node.art || evoLine().art);
    var chk = have(node);
    return '<button class="evc ' + st + '" onclick="A(\'evoOpen\',\'' + node.id + '\')">' +
      '<span class="evfig"><img src="' + art + '" alt="" loading="lazy" decoding="async"></span>' +
      '<b>' + es(cardName) + '</b>' +
      '<i>' + word + '</i>' +
      (node.sk ? '<u>' + es(node.sk.n) + '</u>' : '') +
      '<span class="evcbar"><i style="width:' + Math.round((chk.met.length / Math.max(1, chk.met.length + chk.miss.length)) * 100) + '%"></i></span>' +
      '</button>';
  }
  VIEWS.evolve = function (sc) {
    if (!G) { go('title'); return; }
    document.documentElement.classList.add('evmode');
    sc.addEventListener('DOMNodeRemoved', function () { });
    if (!G.evo) G.evo = { line: baseLine(), node: evoLine().base, tier: 1, path: [], bonus: {}, trials: {} };
    var line = evoLine(), cur = evoNode();
    var cats = [];
    EV.order.forEach(function (k) {
      var l = EV.lines[k];
      if (l.cat === line.cat && cats.indexOf(k) < 0) cats.push(k);
    });
    var maxTier = 3;
    var tiers = [[], [], []];
    line.nodes.forEach(function (n) { (tiers[Math.min(2, n.tier - 1)] || tiers[2]).push(n); });
    var h = '<div class="pad" style="padding-bottom:2px"><div class="actline">진화 · 전직</div>' +
      '<h2 style="font-size:20px;color:var(--gold3);margin-top:2px">' + es(evoTitle()) + '</h2>' +
      '<div class="small">' + es(line.name) + ' · ' + G.level + '단계 · ' + tierWord(cur ? cur.tier : 1) + '</div>' +
      '<div class="small mt4">조건을 다 채우면 그 자리에서 오른다. 오르면 호칭·붓그림·능력치·고유 기술이 실제로 바뀐다.</div></div>';
    if (cats.length > 1) {
      h += '<div class="pad" style="padding-top:4px"><div class="segrow">' + cats.map(function (k) {
        var l = EV.lines[k];
        var mine = evoNode() && evoNode().line === k;
        return '<button class="pill ' + (k === line.key ? 'gold' : '') + '" onclick="A(\'evoLinePick\',\'' + k + '\')">' + es(l.name) + (mine ? ' · 내 갈래' : '') + '</button>';
      }).join('') + '</div></div>';
    }
    h += '<div class="evwrap">';
    for (var t = 0; t < 3; t++) {
      h += '<div class="evcol"><div class="evhead">' + tierWord(t + 1) + '</div>' +
        (tiers[t].length ? tiers[t].map(card).join('') : '<div class="evempty">이 갈래에는 더 없다</div>') + '</div>';
    }
    h += '</div>';
    /* 지금 자리 설명 */
    if (cur) {
      var chk = have(cur);
      h += '<div class="pad"><div class="card"><div class="row between"><b>' + es(cur.name) + '</b><span class="pill">' + tierWord(cur.tier) + '</span></div>' +
        '<div class="small mt4">' + es(cur.d || '') + '</div>' +
        (cur.sk ? '<div class="small mt4">고유 기술 · <b>' + es(cur.sk.n) + '</b></div>' : '') +
        (Object.keys(cur.b).length ? '<div class="small">계통 보탬 · ' + Object.keys(cur.b).map(function (k) { return ({ atk: '공격', def: '방어', hp: '체력', mp: '마력', agi: '민첩' }[k] || k) + ' +' + cur.b[k]; }).join(' · ') + '</div>' : '') +
        '</div>' +
        '<div class="small mt8">다음 갈래는 위쪽 카드를 눌러 조건을 확인한다.</div>' +
        '<button class="btn ghost wide mt10" onclick="go(\'hero\')">캐릭터 창으로</button></div>';
    }
    sc.innerHTML = h;
  };
  ACT.evoLinePick = function (k) {
    if (!EV.lines[k]) return;
    if (!G.evo) G.evo = { line: k, node: EV.lines[k].base, tier: 1, path: [], bonus: {}, trials: {} };
    render();
  };
  ACT.evoOpen = function (id) {
    var node = EV.byId[id]; if (!node) return;
    var chk = have(node), st = stateOf(node);
    var art = window.evoFigUrl ? evoFigUrl(node) : (node.art || evoLine().art);
    var cur = evoNode();
    var parent = node.p ? EV.byId[node.p] : null;
    var body = '<div class="evmodal"><div class="evmfig"><img src="' + art + '" alt="" decoding="async"></div>' +
      '<h3>' + es(node.name) + '</h3>' +
      '<div class="small">' + tierWord(node.tier) + ' · ' + es(EV.lines[node.line].name) + '</div>' +
      '<p class="lead mt6">' + es(node.d || '') + '</p>' +
      (node.sk ? '<div class="small">고유 기술 · <b>' + es(node.sk.n) + '</b> (마력 ' + (node.sk.mp || 6) + ')</div>' : '') +
      (Object.keys(node.b).length ? '<div class="small">얻는 것 · ' + Object.keys(node.b).map(function (k) { return ({ atk: '공격', def: '방어', hp: '체력', mp: '마력', agi: '민첩' }[k] || k) + ' +' + node.b[k]; }).join(' · ') + '</div>' : '') +
      '<div class="small">지금 능력치 · 공격 ' + (window.eff ? eff().atk : 0) + ' · 방어 ' + (window.eff ? eff().def : 0) + ' · 민첩 ' + (window.eff ? eff().agi : 0) + '</div>' +
      '<div class="sechead"><span>오를 조건</span></div>' +
      '<div class="evreq">' + chk.met.map(function (m) { return '<div class="ok">✓ ' + es(m) + '</div>'; }).join('') +
      chk.miss.map(function (m) { return '<div class="no">· ' + es(m) + '</div>'; }).join('') +
      (chk.met.length + chk.miss.length ? '' : '<div class="ok">✓ 조건 없음</div>') + '</div>';
    if (st === 'now') body += '<div class="okbox mt8">지금 이 자리에 있다.</div>';
    else if (st === 'past') body += '<div class="small mt8">이미 지나온 자리다.</div>';
    else {
      var onlyTrial = chk.miss.length === 1 && chk.miss[0].indexOf('시험') === 0;
      if (chk.ok) body += '<button class="btn gold wide mt10" onclick="closeModal();A(\'evoGo\',\'' + node.id + '\')">' + es(node.name) + '(으)로 오른다</button>';
      else if (onlyTrial) body += '<button class="btn gold wide mt10" onclick="closeModal();A(\'evoFace\',\'' + node.id + '\')">시험을 받는다 · ' + es(evoTrialName(node)) + '</button>';
      else body += '<button class="btn ghost wide mt10" onclick="closeModal()">조건을 채우고 다시 온다</button>';
      if (node.p && cur && cur.id !== node.p) body += '<div class="small mt6">먼저 ' + es(EV.byId[node.p].name) + '이(가) 되어야 한다.</div>';
    }
    body += '</div>';
    modal(body);
  };
  ACT.evoGo = function (id) {
    var r = evoDo(id);
    toast(r.msg);
    go('evolve');
  };
  ACT.evoFace = function (id) { ACT.evoTrial(id); };

  /* 호칭을 화면 곳곳에 잇는다 */
  if (window.titleName) {
    var _tn = titleName;
    titleName = function () { return (window.evoTitle && evoTitle()) || _tn(); };
  }

  /* 캐릭터 창과 상태 창에 계통도로 가는 길을 둔다 */
  function addBtn(sc, where) {
    if (!sc || !G) return;
    var b = document.createElement('div');
    b.className = 'pad';
    b.style.paddingTop = '0';
    b.innerHTML = '<button class="btn gold wide" onclick="go(\'evolve\')">진화 · 전직 계통도 · ' + es(evoTitle()) + '</button>';
    if (where === 'top') sc.insertBefore(b, sc.firstChild); else sc.appendChild(b);
  }
  var _gone = render;
  render = function () { if (UI.view !== 'evolve') document.documentElement.classList.remove('evmode'); _gone(); };
  var _hero = VIEWS.hero;
  if (_hero) VIEWS.hero = function (sc) { _hero(sc); addBtn(sc, 'top'); };
  var _status = VIEWS.status;
  if (_status) VIEWS.status = function (sc) { _status(sc); addBtn(sc, 'end'); };
})();
