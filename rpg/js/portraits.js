/* ── 대화·상점·여관·대장간·신전·길드 창의 인물 초상 ──────────
   가게나 시설을 열면 그 역할과 나라 복식에 맞는 초상을 크게
   보여 준다. 그림은 역할별 한 장을 지연 불러오기(loading="lazy")
   로 쓰고, 나라 색 띠·문장·오늘 옷차림을 함께 적는다. */
(function () {
  'use strict';
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function hh(s) { var x = 2166136261; s = String(s || ''); for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = (x * 16777619) >>> 0; } return x >>> 0; }

  /* 역할: 일 이름 → 그림 */
  var ROLE = {
    merchant: /상인|객주|장수|노점|무기 상인|생선|곡물|소금|잡화|행상/,
    innkeeper: /여관|주막|주점|술/,
    blacksmith: /대장장이|야장|대장간|갑옷장이|무기/,
    priest: /사제|승려|신전|사당|순례|종지기|향지기|성직|대사제/,
    guard: /경비|포졸|포두|병사|군졸|용병|창졸|호위|기사/,
    farmer: /농부|소작|머슴|목동|약초꾼|나무꾼|숯|광부|광꾼|어부|사공|뱃사공|포수|사냥꾼/,
    clerk: /서기|사서|학자|선비|길드|향청|기록|서생|유물|은사|은둔/,
    peddler: /짐꾼|행상|노새|마부/,
    escort: /호위|창졸|용병|경비대장|포두/
  };
  /* 동양풍 얼굴: 서양풍 사람이 섞이지 않게 */
  var EASTFILE = {
    merchant: 'npc-eastmerchant', innkeeper: 'npc-eastmerchant', blacksmith: 'npc-eastmerchant',
    priest: 'npc-monk', guard: 'npc-eastguard', farmer: 'npc-eastwoman', clerk: 'npc-monk',
    peddler: 'npc-eastmerchant', escort: 'npc-eastguard'
  };
  var WESTFILE = {
    merchant: 'npc-merchant', innkeeper: 'npc-innkeeper', blacksmith: 'npc-blacksmith',
    priest: 'npc-priest', guard: 'npc-guard', farmer: 'npc-farmer', clerk: 'npc-clerk',
    peddler: 'npc-peddler', escort: 'npc-escort'
  };
  function roleOf(job, fac) {
    var s = String(job || '') + ' ' + String(fac || '');
    if (/여관|주막|주점|inn|tavern/.test(s)) return 'innkeeper';
    if (/대장|smithy|forge/.test(s)) return 'blacksmith';
    if (/신전|사당|사제|temple|shrine|healer|faith/.test(s)) return 'priest';
    if (/경비|포졸|병사|guard|barracks|guardhouse/.test(s)) return 'guard';
    if (/길드|서기|사서|학자|guild|library|school|escort/.test(s)) return 'clerk';
    if (/행상|짐꾼|peddler/.test(s)) return 'peddler';
    for (var k in ROLE) if (ROLE[k].test(s)) return k;
    return 'merchant';
  }
  var JL = {
    merchant: '값을 붙이고 흥정하는 사람', innkeeper: '잠자리와 술을 내는 사람',
    blacksmith: '쇠를 두들여 무기를 만드는 사람', priest: '신에게 기도하는 사람',
    guard: '길과 문을 지키는 사람', farmer: '땅과 물에서 먹을 것을 얻는 사람',
    clerk: '글과 기록을 맡은 사람', peddler: '길에서 물건을 파는 사람', escort: '길을 지켜 주는 사람'
  };
  var LINE = {
    merchant: ['좋은 물건이 들어왔소. 눈에 드는 게 있소?', '값은 흥정이오. 말해 보시오.'],
    innkeeper: ['따뜻한 자리가 하나 남았소.', '오늘은 국이 잘 끓었소.'],
    blacksmith: ['쇠가 식기 전에 말하시오.', '칼은 날이 전부요.'],
    priest: ['불은 꺼지지 않소. 마음을 놓으시오.', '기도는 짧게, 마음은 길게.'],
    guard: ['수상한 사람은 못 지나가오.', '밤길은 조심하시오.'],
    farmer: ['올해는 곡식이 잘 자랐소.', '흙이 아직 차오.'],
    clerk: ['기록은 남겨야 하는 법이오.', '장부는 정확해야 하오.'],
    peddler: ['길에서 온 물건이오. 값이 싸오.', '짐이 무거워 천천히 가오.'],
    escort: ['이 길은 요즘 위험하오. 같이 가시겠소?', '창을 앞에 두고 걷는 게 좋소.']
  };

  function imgOf(role, east) {
    var f = east ? EASTFILE[role] : WESTFILE[role];
    return 'img/npc/' + f + '.jpg';
  }

  /* 초상 상자: 그림 + 이름 + 역할·나라 + 한마디 */
  window.portCard = function (o) {
    o = o || {};
    var east = o.east != null ? o.east : (window.NAT ? window.NAT.east() : false);
    var s = window.NAT ? window.NAT.of(o.place) : { c1: '#3a3a44', c2: '#c9a227', name: '', emblem: 'shield', mat: '', hat: '' };
    var role = o.role || roleOf(o.job);
    var seed = hh((o.name || '') + role);
    var line = o.line || (LINE[role] || LINE.merchant)[seed % (LINE[role] || LINE.merchant).length];
    var nm = o.name || (east && role === 'priest' ? '승려' : '주인');
    var job = window.NAT ? window.NAT.job(o.job || JL[role], o.place) : (o.job || JL[role]);
    var dress = window.NAT ? window.NAT.todayDress(s.id) : { n: '평상복' };
    return '<div class="portbox">' +
      '<div class="portpic" style="--pc1:' + s.c1 + ';--pc2:' + s.c2 + '">' +
      '<img src="' + imgOf(role, east) + '" alt="" loading="lazy" decoding="async" width="96" height="116">' +
      '<span class="portmark">' + (window.NAT ? window.NAT.mark(s.emblem, s.c2, 9) : '') + '</span></div>' +
      '<div class="porttxt">' +
      '<div class="row between"><b class="portnm">' + es(nm) + '</b><span class="pill sm2">' + es(dress.n) + '</span></div>' +
      '<div class="small">' + es(job) + ' · ' + es(s.name) + '</div>' +
      '<p class="portline">“' + es(line) + '”</p>' +
      '<div class="small">' + es(s.mat) + ' 옷 · ' + es(s.hat) + ' · 문장 ' + (window.NAT ? window.NAT.markName(s.emblem) : '') + '</div>' +
      '</div></div>';
  };
  window.PORT = { roleOf: roleOf, imgOf: imgOf, line: LINE };

  /* ── 1) 가게·대장간·부엌 화면 머리에 초상 ───── */
  function prependPort(sc, o) {
    try {
      var pad = sc.querySelector('.pad'); if (!pad) return;
      var d = document.createElement('div');
      d.innerHTML = window.portCard(o);
      pad.insertBefore(d.firstChild, pad.firstChild);
    } catch (e) { }
  }
  function ownerOf(fac) {
    try { if (window.FACIL && FACIL[fac]) return FACIL[fac].owner; } catch (e) { }
    return '';
  }
  var shop0 = VIEWS.shop;
  if (shop0) VIEWS.shop = function (sc) {
    shop0(sc);
    prependPort(sc, { fac: 'shop', role: 'merchant', name: ownerOf('shop'), job: '상인' });
  };
  var forge0 = VIEWS.forge;
  if (forge0) VIEWS.forge = function (sc) {
    forge0(sc);
    prependPort(sc, { fac: 'smithy', role: 'blacksmith', name: ownerOf('smithy'), job: '대장장이' });
  };
  var kitchen0 = VIEWS.kitchen;
  if (kitchen0) VIEWS.kitchen = function (sc) {
    kitchen0(sc);
    prependPort(sc, { fac: 'kitchen', role: 'innkeeper', name: ownerOf('kitchen'), job: '주방장' });
  };
  var inn0 = VIEWS.inn;
  if (inn0) VIEWS.inn = function (sc) {
    inn0(sc);
    prependPort(sc, { fac: 'inn', role: 'innkeeper', name: '', job: '여관 주인' });
  };
  var faith0 = VIEWS.faith;
  if (faith0) VIEWS.faith = function (sc) {
    faith0(sc);
    prependPort(sc, { fac: 'temple', role: 'priest', name: ownerOf('temple'), job: '사제' });
  };

  /* ── 2) 시설 주인 창(modal) 머리에 초상 ─────── */
  var fac0 = ACT.facEnter;
  if (fac0) ACT.facEnter = function (id) {
    fac0(id);
    try {
      var m = document.getElementById('modal');
      var sheet = m && m.querySelector('.sheet'); if (!sheet) return;
      var f = FACIL[id]; if (!f) return;
      var role = roleOf(f.fn + ' ' + f.name, id);
      var d = document.createElement('div');
      d.innerHTML = window.portCard({ fac: id, role: role, name: f.owner, job: f.name, line: f.line });
      sheet.insertBefore(d.firstChild, sheet.firstChild);
    } catch (e) { }
  };

  /* ── 3) 마을 사람과 이야기할 때 초상 ─────────── */
  var talk0 = ACT.tmPerson;
  if (talk0) ACT.tmPerson = function (id) {
    talk0(id);
    try {
      var m = document.getElementById('modal');
      var sheet = m && m.querySelector('.sheet'); if (!sheet) return;
      if (sheet.querySelector('.portbox')) return;
      var nm = '', job = '';
      var h3 = sheet.querySelector('h3');
      if (h3) { var parts = String(h3.textContent || '').split(' · '); nm = parts[0]; job = parts[1] || ''; }
      var d = document.createElement('div');
      d.innerHTML = window.portCard({ name: nm, job: job, role: roleOf(job) });
      sheet.insertBefore(d.firstChild, sheet.firstChild);
    } catch (e) { }
  };

  /* 경비병과 말할 때도 초상 */
  var gd0 = ACT.gdTalk;
  if (gd0) ACT.gdTalk = function () {
    gd0();
    try {
      var m = document.getElementById('modal');
      var sheet = m && m.querySelector('.sheet'); if (!sheet) return;
      if (sheet.querySelector('.portbox')) return;
      var d = document.createElement('div');
      d.innerHTML = window.portCard({ role: 'guard', name: '', job: (window.NAT && window.NAT.east && window.NAT.east(G.place)) ? '포졸' : '경비병', line: '이 밤에 무슨 일이오.' });
      sheet.insertBefore(d.firstChild, sheet.firstChild);
    } catch (e) { }
  };

  /* ── 4) 실내 화면 카드에 초상 ───────────────── */
  var in0 = VIEWS.inside;
  if (in0) VIEWS.inside = function (sc) {
    in0(sc);
    try {
      var fac = G.inside && G.inside.fac;
      var pad = sc.querySelector('.pad'); if (!pad) return;
      var box = pad.querySelectorAll('.card');
      var card = box[box.length - 1];
      if (!card || !fac) return;
      var F = window.FACIL && FACIL[fac];
      var d = document.createElement('div');
      d.innerHTML = window.portCard({ fac: fac, role: roleOf((F && F.name) || '', fac), name: (F && F.owner) || '', job: (F && F.name) || '' });
      card.parentNode.insertBefore(d.firstChild, card);
    } catch (e) { }
  };
  window.PORT.card = window.portCard;
})();
