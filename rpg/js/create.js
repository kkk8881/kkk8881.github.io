/* ── 새 모험: 캐릭터 만들기 (이름·직업·모습) ──────────────
   길을 고른 뒤 이 화면에서 이름과 직업을 정하고, 꾸미기 화면에서
   생김새·복장·무기를 고른다. 미리 보기는 붓그림 전신이다. */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var JOB_ORDER = ['warrior', 'swordsman', 'spearman', 'archer', 'hunter', 'thief', 'knight', 'mage', 'priest', 'healer',
    'shaman', 'alchemist', 'smith', 'cook', 'farmer', 'shepherd', 'fisher', 'miner', 'merchant', 'bard', 'wanderer'];
  var JOB_KIT = {
    archer: 'w7', hunter: 'w7', spearman: 'w4', knight: 'w4', warrior: 'w3', smith: 'w3',
    thief: 'w15', swordsman: 'w0', mage: 'w0', priest: 'w0'
  };
  var JOB_COAT = {
    warrior: ['가죽', '#7a3a32'], knight: ['판금', '#8c99aa'], mage: ['비단', '#7d4f9a'], priest: ['천', '#c9b48a'],
    archer: ['가죽', '#46603f'], hunter: ['가죽', '#4a3524'], thief: ['가죽', '#2c2622'], merchant: ['비단', '#6a3a52']
  };
  function lookGet2() { return window.lookGet ? lookGet() : null; }
  function curJob() {
    var id = UI.crJob || 'wanderer';
    return JOBS[id] ? id : 'wanderer';
  }

  /* ── 종족 고르기 (RACES 64종) ─────────────────── */
  var GROUPS = [
    ['인간', /^human$/],
    ['엘프', /elf$/],
    ['드워프', /dwarf$/],
    ['오크·고블린', /orc$|^goblin$|^hobgoblin$|^kobold$/],
    ['수인', /^beast|folk2$|^dogfolk$|^ratfolk$|^ravenfolk$|^boarfolk$|^deerfolk$|^turtlefolk$|^frogfolk$|^crabfolk$|^birdfolk$/],
    ['용인', /^dragon/],
    ['정령인', /^element/],
    ['거인', /giant/],
    ['언데드', /^undead$|^revenant$|^wraithfolk$|^shadowfolk$|^spiritfolk$/],
    ['그 밖', /.*/]
  ];
  function groupOf(id) {
    for (var i = 0; i < GROUPS.length - 1; i++) if (GROUPS[i][1].test(id)) return GROUPS[i][0];
    return '그 밖';
  }
  function raceList() { return (window.RACES || []); }
  function curRace() {
    var id = UI.crRace || (G && G.race) || 'human';
    var r = (window.raceById ? raceById(id) : null);
    return r || (raceList()[0] || { id: 'human', name: '인간', good: '적응', bad: '짧은 수명', skills: ['적응'], home: '어디에나' });
  }
  function raceCards(g) {
    return raceList().filter(function (r) { return groupOf(r.id) === g; }).map(function (r) {
      var url = window.raceFigUrl ? raceFigUrl(r.id) : 'img/btl/hero.png';
      return '<button class="mnc' + (r.id === curRace().id ? ' on' : '') + '" onclick="ACT.crRace(\'' + r.id + '\')">' +
        '<span class="mnfig"><img src="' + url + '" alt="" loading="lazy" decoding="async"></span>' +
        '<b>' + esc(r.name) + '</b><i>' + esc(r.home) + '</i></button>';
    }).join('');
  }
  VIEWS.create = function (sc) {
    if (!G) G = freshState('용', 1);
    var pid = UI.newPath || 'wander';
    var path = PATHS[pid] || PATHS.wander;
    var job = JOBS[curJob()];
    var L = lookGet2();
    var h = '<div class="pad"><div class="actline">새 모험</div>' +
      '<h2 style="font-size:22px;color:var(--gold3);margin-top:2px">누구로 살아갈까</h2>' +
      '<div class="small">길 · ' + esc(path.name) + '. 이름과 직업을 정하고 모습을 꾸민 뒤 길을 떠난다.</div>' +
      '<div class="sechead"><span>종족 · ' + esc(curRace().name) + '</span></div>' +
      '<div class="segrow">' + GROUPS.map(function (g) {
        return '<button class="pill' + ((UI.crGroup || '인간') === g[0] ? ' gold' : '') + '" onclick="ACT.crGroup(\'' + g[0] + '\')">' + g[0] + '</button>';
      }).join('') + '</div>' +
      '<div class="mngrid sm mt6">' + raceCards(UI.crGroup || '인간') + '</div>' +
      '<div class="small mt6">' + esc(curRace().good) + '에 능하고, ' + esc(curRace().bad) + ' · ' + esc((curRace().skills || []).join(' · ')) + '</div>' +
      '<div class="sechead"><span>이름</span></div>' +
      '<input id="crname" maxlength="8" value="' + esc(G.name) + '" style="width:100%;padding:12px;border-radius:10px;border:1px solid #5c4433;background:#120e0b;color:#f7eddf;font-size:18px" ' +
      'oninput="UI.crTyping=this.value" onchange="ACT.crName(this.value)">' +
      '<div class="sechead"><span>내 모습</span></div>' +
      '<div class="crprev">' + raceArt(curRace().id, L) + '</div>' +
      '<div class="grid2 mt8"><button class="btn" onclick="go(\'look\')">모습 꾸미기</button>' +
      '<button class="btn ghost" onclick="ACT.crRandLook()">아무렇게나</button></div>' +
      '<div class="sechead"><span>직업 · ' + esc(job.name) + '</span></div>' +
      '<div class="small">' + esc(job.desc) + '</div>' +
      '<div class="crjobs">' + JOB_ORDER.filter(function (k) { return JOBS[k]; }).map(function (k) {
        var j = JOBS[k];
        return '<button class="crjob' + (k === curJob() ? ' on' : '') + '" onclick="ACT.crJob(\'' + k + '\')">' + esc(j.name) + '</button>';
      }).join('') + '</div>' +
      '<div class="card mt8"><div class="row between"><b>' + esc(job.name) + '</b><span class="pill">' + esc(job.passive || '') + '</span></div>' +
      '<div class="small">' + statLine(job) + '</div>' +
      '<div class="small">처음 쥐는 것 · ' + esc(jobKitName(job.id)) + ' · 가죽 조끼</div>' +
      '<div class="small">첫 기술 · ' + esc(job.skill || '없음') + '</div></div>' +
      '<button class="btn gold wide mt10" onclick="A(\'crStart\')">이 모습으로 길을 떠난다</button>' +
      '<div class="grid2 mt6"><button class="btn ghost sm" onclick="go(\'path\')">길 다시 고르기</button>' +
      '<button class="btn ghost sm" onclick="go(\'monster\')">몬스터로 시작</button></div></div>';
    sc.innerHTML = h;
  };

  function raceArt(id, L) {
    var url = window.raceBigUrl ? raceBigUrl(id) : 'img/map/char-hero.jpg';
    var plate = window.raceArtIsPlate ? raceArtIsPlate(id) : false;
    var img = '<img src="' + url + '" alt="" decoding="async">';
    return '<div class="heroart' + (plate ? ' mn' : '') + '">' + img + '<i></i></div>' +
      '<div class="cvwear">' + esc(window.lookLineText ? lookLineText(L) : '내 옷차림') + '</div>';
  }
  ACT.crGroup = function (g) { UI.crGroup = g; render(); };
  ACT.crRace = function (id) {
    var r = window.raceById ? raceById(id) : null;
    if (!r) return;
    UI.crRace = id;
    if (G) { G.race = id; G.raceName = r.name; }
    render();
  };
  function statLine(j) {
    var a = [];
    if (j.hp) a.push('체력 +' + j.hp);
    if (j.mp) a.push('마력 +' + j.mp);
    if (j.atk) a.push('공격 +' + j.atk);
    if (j.def) a.push('방어 +' + j.def);
    if (j.agi) a.push('민첩 +' + j.agi);
    return (a.length ? a.join(' · ') : '고른 능력치 없음') + (j.passive ? ' · ' + j.passive + '에 밝다' : '');
  }
  function jobKitName(id) {
    var it = ITEMS[JOB_KIT[id] || 'w0'];
    return it ? it.name : '나무 몽둥이';
  }
  ACT.crJob = function (id) {
    if (!JOBS[id]) return;
    UI.crJob = id;
    var coat = JOB_COAT[id];
    if (coat && window.lookGet) { var L = lookGet(); L.cloth = coat[0]; L.clothColor = coat[1]; }
    render();
  };
  ACT.crName = function (v) {
    var s = String(v || '').trim();
    if (s) { G.name = s; toast('이름을 ' + s + '(으)로 정했다'); }
  };
  ACT.crRandLook = function () {
    if (!window.lookDef) return;
    var d = lookDef();
    var skins = ['#e8c9a0', '#dcbb92', '#c99a6a', '#b9a894', '#f0dcc4'];
    var hairs = ['#241c18', '#3a2a20', '#5a3a24', '#7a3a24', '#8a8478', '#d8d2c4', '#c9a45a'];
    var cloths = ['#3f5070', '#6a3a52', '#46603f', '#6a4a30', '#5a5a62', '#7a3a32', '#c9b48a'];
    var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
    d.skin = pick(skins); d.hair = pick(hairs); d.clothColor = pick(cloths);
    d.cloth = pick(['평민복', '가죽', '사슬', '판금', '비단']);
    d.weapon = pick(['검', '장검', '창', '활', '지팡이', '도끼']);
    d.cape = pick(['없음', '짧은', '긴']);
    d.build = pick(['보통', '마른', '넓은']);
    G.look = d;
    render();
  };
  ACT.crStart = function () {
    var name = (UI.crTyping || G.name || '용').trim() || '용';
    var look = G.look || null;
    var pid = UI.newPath || 'wander';
    var path = PATHS[pid] || PATHS.wander;
    var jid = curJob();
    var rid = curRace().id, rname = curRace().name;
    var rstat = (window.raceStat && rid) ? raceStat(rid) : { hp: 0, mp: 0, atk: 0, def: 0, agi: 0 };
    G = freshState(name, 1);
    G.path = pid;
    G.race = rid; G.raceName = rname; G.raceSkills = 1;
    if (window.RACE_BONUS) { G.raceBonus = RACE_BONUS; }
    G.raceStat = rstat;
    if (look) G.look = look;
    if (pid === 'lord') G.flags.lordpath = 1;
    if (pid === 'wander') G.flags.wanderpath = 1;
    if (pid === 'soldier') { G.flags.soldierpath = 1; G.rank = 0; G.merit = 0; G.trust = 0; }
    /* 직업: 능력치와 시작 장비 */
    var j = JOBS[jid];
    G.job = { main: jid, side: '', xp: {} };
    G.jobName = j.name;
    G.equip.weapon = JOB_KIT[jid] || 'w0';
    G.equip.armor = 'a0';
    if (G.look) {
      var w = ({ archer: '활', hunter: '활', spearman: '창', knight: '창', warrior: '도끼', smith: '도끼', thief: '검' })[jid];
      var hm = ({ knight: '투구', warrior: '가죽모자', archer: '가죽모자', mage: '뚜껑', priest: '없음' })[jid];
      if (w) G.look.weapon = w;
      if (hm) G.look.helm = hm;
    }
    G.hp = hpMax(); G.mp = mpMax();
    UI.newPath = null; UI.crJob = null; UI.crTyping = null;
    applySettings();
    if (window.peoplePrefetch) peoplePrefetch();
    toast(j.name + ' · ' + path.name + (window.josa ? '' : '') + ' 길을 떠난다');
    enterStory(path.start || 'a1_01');
  };
  /* 꾸미기 화면에서 돌아올 때 */
  ACT.crBackFromLook = function () { go('create'); };
  /* 꾸미기 화면에서 쓰는 한 줄 요약 */
  window.lookLineText = function (L) {
    if (!L || !window.LOOK_OPT) return '내 옷차림';
    var f = function (arr, v) { var o = arr.filter(function (x) { return x[1] === v; })[0]; return o ? o[0] : ''; };
    return f(LOOK_OPT.cloth, L.cloth) + ' · ' + (window.colorName ? colorName(L.clothColor) : '') + '빛 · ' +
      f(LOOK_OPT.weapon, L.weapon) + ' · ' + f(LOOK_OPT.helm, L.helm) +
      (L.cape !== '없음' ? ' · ' + f(LOOK_OPT.cape, L.cape) + ' 망토' : '');
  };
})();
