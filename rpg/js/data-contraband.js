/* ── 금지된 물건과 암시장 · 국경 너머의 값 ─────────────────────
   나라마다 금지하는 것이 다르고 이유도 다르다. 금지된 물건은 정식
   값의 몇 배가 되고, 잡히면 몰수에서 참수까지 간다. */
(function () {
  var CATS = {
    '금서': { items: [['이단의 책', 40], ['금지된 연대기', 70], ['왕실 문서', 120]], why: '국가 안보', mult: 3 },
    '술과 약물': { items: [['독한 술', 15], ['잠의 가루', 45], ['환각 버섯', 30]], why: '신앙', mult: 4 },
    '마법 도구': { items: [['마법 지팡이', 90], ['주문서', 110], ['마력 수정', 70]], why: '신앙', mult: 3.5 },
    '무기': { items: [['강철 검', 80], ['투구', 60], ['석궁', 100]], why: '전쟁 중 통제', mult: 2.5 },
    '신앙 물건': { items: [['다른 신의 성표', 50], ['이단의 향', 25], ['우상', 65]], why: '신앙', mult: 3 },
    '마물 부품': { items: [['마물의 심장', 130], ['용 비늘', 160], ['사람의 증서', 200]], why: '인간 거래 금지', mult: 5 }
  };
  var NODES = [
    { id: 'geomun', n: '검은 문 뒷골목', kingdom: 'geomun', kind: '무법 도시', broker: '장물아비 큰손', guard: 0, patrol: 0 },
    { id: 'portback', n: '소금 항구 뒷골목', kingdom: 'asis', kind: '항구', broker: '중개인 바다손', guard: 2, patrol: 3 },
    { id: 'border', n: '변경의 밤 시장', kingdom: 'beren', kind: '변경', broker: '경계 상인 돌쇠', guard: 1, patrol: 2 },
    { id: 'capunder', n: '왕도 지하 창고', kingdom: 'beren', kind: '수도', broker: '지하 상인 은가락', guard: 3, patrol: 4 },
    { id: 'templeback', n: '신전 뒤편', kingdom: 'has', kind: '신전', broker: '향 상인 남몰래', guard: 2, patrol: 5 }
  ];
  function J(n, k) { return window.josa ? josa(n, k) : n; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function chance(p) { return Math.random() < p; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100000; return h; }

  window.contraInit = function () {
    if (!G.smug) G.smug = { nodes: {}, stash: {}, record: {}, log: [], profit: 0, caught: 0, executed: 0, marks: {}, known: {} };
    if (!G.smug.nodes) G.smug.nodes = {};
    if (!G.smug.stash) G.smug.stash = {};
    if (!G.smug.record) G.smug.record = {};
    if (!G.smug.marks) G.smug.marks = {};
    return G.smug;
  };
  window.CONTRA_NODES = NODES;

  /* ── 나라마다 다른 금지 품목 ───────────────── */
  window.kingdomBans = function (kid) {
    var K = (window.KINGDOMS || []).filter(function (k) { return k.id === kid; })[0];
    if (!K) K = { id: kid, form: '왕국', name: kid };
    var f = K.form, bans = [];
    if (K.id === 'geomun') return { kingdom: K, bans: [], law: '법이 없다', ladder: ['몰수', '벌금'] };
    var base = {
      '신정국가': ['신앙 물건', '마법 도구', '술과 약물'],
      '제국': ['금서', '무기', '마물 부품'],
      '왕국': ['금서', '마물 부품'],
      '공국': ['무기', '금서'],
      '도시국가': ['무기', '마법 도구'],
      '연방': ['금서', '신앙 물건'],
      '부족연맹': ['마법 도구', '마물 부품']
    }[f] || ['금서'];
    // 같은 형태라도 나라마다 조금씩 다르다
    var extra = ['술과 약물', '신앙 물건', '무기', '마법 도구'][hash(kid) % 4];
    if (base.indexOf(extra) < 0 && hash(kid) % 3 === 0) base.push(extra);
    base.forEach(function (c) {
      var C = CATS[c];
      bans.push({ cat: c, items: C.items, why: C.why, mult: C.mult, note: catNote(c, f) });
    });
    var ladder = {
      '신정국가': ['몰수', '벌금', '채찍', '낙인', '투옥', '추방', '노역형', '참수'],
      '제국': ['몰수', '벌금', '채찍', '낙인', '투옥', '추방', '노역형', '참수'],
      '왕국': ['몰수', '벌금', '낙인', '투옥', '추방', '노역형', '참수'],
      '공국': ['몰수', '벌금', '낙인', '투옥', '추방', '노역형'],
      '도시국가': ['몰수', '벌금', '투옥', '추방'],
      '연방': ['몰수', '벌금', '투옥', '추방', '노역형'],
      '부족연맹': ['몰수', '벌금', '채찍', '추방']
    }[f] || ['몰수', '벌금', '투옥'];
    return { kingdom: K, bans: bans, law: K.law, ladder: ladder };
  };
  function catNote(c, f) {
    if (c === '금서') return f === '제국' ? '제국은 통치를 흔드는 글을 가장 두려워한다' : '나라를 흔드는 글로 본다';
    if (c === '술과 약물') return '신정국은 취하게 하는 것을 신을 모독하는 일로 본다';
    if (c === '마법 도구') return '신정국은 마법을 이단으로 여긴다';
    if (c === '무기') return '전쟁 중이거나 길드가 값을 쥐려고 막는다';
    if (c === '신앙 물건') return '다른 신의 물건은 이단의 증거가 된다';
    return '인간 거래와 마물 부품은 어느 나라도 표로는 허락하지 않는다';
  }
  window.contraItemList = function () {
    var out = [];
    for (var c in CATS) CATS[c].items.forEach(function (it) { out.push({ id: c + ':' + it[0], cat: c, n: it[0], price: it[1], mult: CATS[c].mult, why: CATS[c].why }); });
    return out;
  };
  function findItem(id) {
    var out = null;
    if (id.indexOf(':') < 0) return null;
    var c = id.split(':')[0], n = id.split(':')[1];
    if (CATS[c]) CATS[c].items.forEach(function (it) { if (it[0] === n) out = { id: id, cat: c, n: it[0], price: it[1], mult: CATS[c].mult, why: CATS[c].why }; });
    return out;
  }
  window.contraFind = findItem;

  /* ── 시장: 처음엔 아무도 안 판다 ─────────── */
  window.contraNode = function (id) {
    var S = contraInit();
    var N = NODES.filter(function (n) { return n.id === id; })[0];
    if (!N) return null;
    if (!S.nodes[id]) S.nodes[id] = { credit: 0, deals: 0, refused: 0, official: 0, known: 0, heat: 0 };
    var M = S.nodes[id];
    M.def = N;
    M.bans = kingdomBans(N.kingdom);
    return M;
  };
  window.contraIntro = function (id, method) {
    var S = contraInit(), M = contraNode(id);
    if (!M) return { ok: false, msg: '그런 곳이 없다' };
    if (M.known) return { ok: true, msg: '이미 얼굴을 안다' };
    if (method === 'vouch') {
      if ((G.under && G.under.freed > 0) || (G.lawless && G.lawless.rep >= 10)) { M.known = 1; M.credit += 2; return { ok: true, msg: '소개를 받아 얼굴을 알렸다 · 이제 물건을 보여 준다' }; }
      return { ok: false, msg: '소개할 사람이 없다' };
    }
    if (method === 'debt') {
      if (G.gold < 60) return { ok: false, msg: '보증금이 모자란다 · 60 필요' };
      gold(-60); M.known = 1; M.credit += 1;
      return { ok: true, msg: '보증금을 맡기고 단골이 되었다' };
    }
    if (method === 'credit') {
      if (M.deals >= 2) { M.known = 1; return { ok: true, msg: '두 번 거래한 얼굴이라 들여보낸다' }; }
      return { ok: false, msg: '아직 거래한 적이 없다' };
    }
    M.refused++;
    return { ok: false, msg: '문지기가 고개를 저었다. “누구 소개로 왔소?”' };
  };
  window.contraMarket = function (id) {
    var M = contraNode(id);
    if (!M) return { known: 0, goods: [], msg: '그런 곳이 없다' };
    if (!M.known) return { known: 0, goods: [], msg: '아무도 물건을 보여 주지 않는다 · 소개나 보증이 필요하다', M: M };
    var goods = [];
    M.bans.bans.forEach(function (b) {
      b.items.forEach(function (it) {
        var black = Math.round(it[1] * b.mult * (1 + M.heat * .05));
        goods.push({ id: b.cat + ':' + it[0], n: it[0], cat: b.cat, legal: it[1], black: black, why: b.why, note: b.note });
      });
    });
    return { known: 1, goods: goods, M: M, kingdom: M.bans.kingdom, ladder: M.bans.ladder };
  };
  window.contraBribeOfficial = function (id) {
    var M = contraNode(id);
    var cost = Math.round((50 + (M.official || 0) * 30) * (window.relBribeMul ? relBribeMul(M.def.kingdom) : 1));
    if (G.gold < cost) return { ok: false, msg: '금화가 모자란다 · ' + cost + ' 필요' };
    gold(-cost);
    M.official = (M.official || 0) + 1; M.heat = Math.max(0, M.heat - 1);
    return { ok: true, msg: '관리에게 ' + cost + '금화를 건넸다 · 단속이 느슨해졌다 · 다만 그 관리가 커지면 더 달라고 한다' };
  };

  /* ── 사고팔기: 큰 차익 ─────────────────────── */
  window.contraBuy = function (nodeId, itemId, qty) {
    var S = contraInit(), M = contraNode(nodeId), it = findItem(itemId);
    qty = Math.max(1, Math.round(qty || 1));
    if (S.jail || S.deathRow) return { ok: false, msg: '지금은 몸이 묶여 있다' };
    if (!M || !it) return { ok: false, msg: '거래할 수 없다' };
    if (!M.known) return { ok: false, msg: '아무도 물건을 보여 주지 않는다' };
    var price = Math.round(it.price * it.mult * (1 + M.heat * .05)) * qty;
    if (M.credit < 0) return { ok: false, msg: '신용이 바닥나 물건을 내주지 않는다' };
    if (G.gold < price) return { ok: false, msg: '금화가 모자란다 · ' + price + ' 필요' };
    gold(-price);
    S.stash[itemId] = (S.stash[itemId] || 0) + qty;
    M.deals++; M.credit += 1;
    M.heat = clamp(M.heat + 1, 0, 10);
    return { ok: true, msg: it.n + ' ' + qty + '개를 ' + price + '금화에 샀다 · 정식 값의 ' + it.mult + '배', price: price };
  };
  window.contraSell = function (nodeId, itemId, qty) {
    var S = contraInit(), M = contraNode(nodeId), it = findItem(itemId);
    qty = Math.max(1, Math.round(qty || 1));
    if (!M || !it) return { ok: false, msg: '거래할 수 없다' };
    if ((S.stash[itemId] || 0) < qty) return { ok: false, msg: '가진 것이 모자란다' };
    var banned = M.bans.bans.some(function (b) { return b.cat === it.cat; });
    var price = Math.round(it.price * (banned ? it.mult * 1.6 : 1.1)) * qty;
    S.stash[itemId] -= qty; if (!S.stash[itemId]) delete S.stash[itemId];
    gold(price); S.profit += price; M.deals++; M.credit += 1;
    var caught = riskCheck(M, it, qty, 'sell');
    return { ok: true, msg: it.n + ' ' + qty + '개를 ' + price + '금화에 넘겼다' + (banned ? ' · 금지품이라 값이 크다' : '') + (caught ? ' · ' + caught : ''), price: price, caught: caught };
  };
  function riskCheck(M, it, qty, mode) {
    var base = (M.def.patrol || 0) * .03 + (M.def.guard || 0) * .02;
    if (M.official) base *= Math.max(.2, 1 - M.official * .25);
    if (M.def.kingdom === 'geomun') base = 0;
    var risk = clamp(base + qty * .02 + M.heat * .02, 0, .8);
    if (Math.random() < risk) {
      var caught = contraCatch(M.def.kingdom, it, qty);
      return caught.name + (caught.text ? ' · ' + caught.text : '');
    }
    return '';
  }
  window.contraProcure = function (itemId, qty) {
    var it = findItem(itemId); qty = Math.max(1, Math.round(qty || 1));
    if (!it) return { ok: false, msg: '그런 물건이 없다' };
    var stock = G.smug && G.smug.legalStock ? G.smug.legalStock[itemId] : null;
    if (stock === undefined) stock = 5 + (hash(itemId) % 8);
    if (stock < qty) return { ok: false, msg: '정식 시장에 남은 것이 ' + stock + '개뿐이다' };
    var price = it.price * qty;
    if (G.gold < price) return { ok: false, msg: '금화가 모자란다 · ' + price + ' 필요' };
    gold(-price);
    if (!G.smug.legalStock) G.smug.legalStock = {}; G.smug.legalStock[itemId] = stock - qty;
    contraInit().stash[itemId] = (contraInit().stash[itemId] || 0) + qty;
    return { ok: true, msg: it.n + ' ' + qty + '개를 정식 값 ' + price + '금화에 샀다 · 암시장에 넘기면 몇 배가 된다', price: price };
  };
  window.contraPriceTable = function () {
    var out = [];
    ['asis', 'beren', 'has', 'eren', 'geomun'].forEach(function (kid) {
      var B = kingdomBans(kid), rows = [];
      B.bans.forEach(function (b) { b.items.slice(0, 2).forEach(function (it) { rows.push({ n: it[0], legal: it[1], black: Math.round(it[1] * b.mult * 1.6), why: b.why }); }); });
      out.push({ kingdom: B.kingdom.name, form: B.kingdom.form, rows: rows });
    });
    return out;
  };
  window.contraRun = function (fromId, toId, itemId, qty) {
    var S = contraInit(), from = contraNode(fromId), to = contraNode(toId), it = findItem(itemId);
    qty = Math.max(1, Math.round(qty || 1));
    if (!from || !to || !it) return { ok: false, msg: '길이 없다' };
    if ((S.stash[itemId] || 0) < qty) return { ok: false, msg: '가진 것이 모자란다' };
    advance(12);
    var rl = window.relSmuggleMul ? relSmuggleMul(from.def.kingdom, to.def.kingdom) : { priceMul: 1, riskMul: 1 };
    var risk = clamp((.12 + (to.def.patrol || 0) * .03 + qty * .015 - (to.official ? .08 : 0)) * rl.riskMul, .03, .8);
    if (Math.random() < risk) {
      var caught = contraCatch(to.def.kingdom, it, qty);
      S.stash[itemId] = Math.max(0, S.stash[itemId] - qty);
      return { ok: false, msg: '국경에서 잡혔다 · ' + caught.name + (caught.text ? ' · ' + caught.text : ''), caught: caught.name };
    }
    S.stash[itemId] -= qty; if (!S.stash[itemId]) delete S.stash[itemId];
    var price = Math.round(it.price * it.mult * 2.0 * rl.priceMul) * qty;
    gold(price); S.profit += price; to.deals++; to.credit += 2;
    return { ok: true, msg: '국경을 넘어 ' + J(it.n,'을') + ' ' + qty + '개 넘겼다 · ' + price + '금화 · ' + (rl.note || '값 차이가 크다'), price: price, risk: risk, rel: rl.state };
  };

  /* ── 적발과 처벌: 몰수에서 참수까지 ───────── */
  var PENALTY = {
    '몰수': { text: '물건을 모두 압수당했다', gold: 0, take: 1 },
    '벌금': { text: '벌금을 물었다', gold: 80, take: 0 },
    '채찍': { text: '채찍을 맞았다', gold: 40, take: 0, hp: 10 },
    '낙인': { text: '이마에 낙인이 찍혔다', gold: 30, take: 0, mark: '낙인', hp: 4 },
    '투옥': { text: '옥에 갇혔다', gold: 0, take: 0, jail: 1 },
    '추방': { text: '국경 밖으로 쫓겨났다', gold: 0, take: 0, mark: '추방' },
    '노역형': { text: '광산으로 끌려갔다', gold: 0, take: 0, mark: '노역', hp: 15 },
    '참수': { text: '목이 달아났다', gold: 0, take: 0, death: 1 }
  };
  window.contraPenaltyStep = function (kid, item, qty, prior) {
    var B = kingdomBans(kid);
    var ladder = B.ladder;
    var base = 0;
    if (B.kingdom.form === '신정국가' || B.kingdom.form === '제국') base = 1;
    if (B.kingdom.form === '왕국') base = 1;
    if (item) {
      if (item.cat === '마물 부품' || item.cat === '무기') base += 1;
      if (item.cat === '마법 도구' && B.kingdom.form === '신정국가') base += 1;
    }
    var q = qty >= 20 ? 2 : qty >= 8 ? 2 : qty >= 3 ? 1 : 0;
    var idx = clamp(base + q + (prior || 0), 0, ladder.length - 1);
    return { step: idx, name: ladder[idx], ladder: ladder, max: ladder.length - 1 };
  };
  window.contraCatch = function (kid, item, qty) {
    var S = contraInit();
    var rec = S.record[kid] || { n: 0 };
    var p = contraPenaltyStep(kid, item, qty, rec.n);
    var pen = PENALTY[p.name] || PENALTY['몰수'];
    var out = { name: p.name, step: p.step, text: pen.text, death: !!pen.death, kid: kid };
    rec.n++; S.record[kid] = rec; S.caught++;
    if (pen.take) { S.stash = {}; out.took = 1; }
    if (pen.gold && G.gold >= pen.gold) { gold(-pen.gold); }
    if (pen.hp) G.hp = Math.max(1, G.hp - pen.hp);
    if (pen.mark) { S.marks[pen.mark] = (S.marks[pen.mark] || 0) + 1; out.mark = pen.mark; }
    if (pen.jail) { S.jail = { kingdom: kid, day: G.day, release: G.day + 5 }; out.jail = 1; }
    if (pen.death) { S.deathRow = { kingdom: kid, day: G.day, item: item.n }; out.death = 1; }
    S.log.push({ day: G.day, text: (kingdomBans(kid).kingdom.name || kid) + '에서 ' + p.name + ' · ' + pen.text });
    return out;
  };
  window.contraTrial = function (how) {
    var S = contraInit();
    if (!S.jail && !S.deathRow) return { ok: false, msg: '재판받을 일이 없다' };
    var kid = (S.deathRow || S.jail).kingdom, B = kingdomBans(kid);
    var out = '', ok = false;
    if (how === 'bribe') {
      var cost = 100 + (S.record[kid] ? S.record[kid].n * 60 : 0);
      if (G.gold < cost) return { ok: false, msg: '뇌물이 모자란다 · ' + cost + ' 필요' };
      gold(-cost); ok = chance(.55);
      out = ok ? '재판 전에 뇌물을 건네 목숨을 건졌다' : '뇌물을 건넸지만 재판관이 사양했다';
    } else if (how === 'guarantor') {
      ok = (G.under && G.under.freed > 0) || (G.lawless && G.lawless.rep >= 20);
      out = ok ? '보증인이 나서 재판이 미뤄졌다' : '보증인을 찾지 못했다';
    } else if (how === 'jailbreak') {
      ok = chance(clamp(.3 + (G.level || 1) * .02, .2, .7));
      out = ok ? '담을 넘어 빠져나왔다' : '담을 넘다 붙들렸다 · 형이 무거워졌다';
    } else if (how === 'faction') {
      ok = (G.renown && (G.renown['변경'] || 0) >= 15) || (G.lawless && G.lawless.rep >= 30);
      out = ok ? '다른 세력이 나서 재판을 무마했다' : '나를 위해 나설 세력이 없었다';
    } else if (how === 'disguise') {
      ok = !!(G.under && G.under.bag && G.under.bag.pass > 0);
      out = ok ? '신분을 바꿔 빠져나왔다' : '위장이 들켰다';
    } else if (how === 'flee') {
      ok = chance(.6);
      out = ok ? '검은 문으로 달아났다' : '길이 막혀 잡혔다';
      if (ok) { S.jail = null; S.deathRow = null; S.fled = 1; }
    } else if (how === 'pardon') {
      var pc = 250 + (S.record[kid] ? S.record[kid].n * 50 : 0);
      if (G.gold < pc) return { ok: false, msg: '사면 값이 모자란다 · ' + pc + ' 필요' };
      gold(-pc); ok = chance(.5);
      out = ok ? '사면 거래가 이루어져 장부에서 이름이 빠졌다' : '돈은 받고 사면은 없었다';
    } else return { ok: false, msg: '그런 길은 없다' };
    if (ok) {
      if (S.jail) S.jail = null;
      if (S.deathRow) S.deathRow = null;
      S.log.push({ day: G.day, text: '죽을 고비에서 빠져나왔다 · ' + out });
      return { ok: true, msg: out, escaped: 1 };
    }
    S.record[kid] = { n: (S.record[kid] ? S.record[kid].n : 0) + 1 };
    S.log.push({ day: G.day, text: '빠져나가려 했지만 실패했다 · ' + out });
    return { ok: false, msg: out, escaped: 0 };
  };
  window.contraExecute = function () {
    var S = contraInit();
    if (!S.deathRow) return { ok: false, msg: '사형수가 아니다' };
    S.executed = 1; S.dead = 1;
    S.marks['수배 명부'] = (S.marks['수배 명부'] || 0) + 1;
    S.marks['가족이 겪은 일'] = (S.marks['가족이 겪은 일'] || 0) + 1;
    S.log.push({ day: G.day, text: '참수형이 집행되었다 · 이름이 수배 명부에 남았다' });
    return { ok: true, msg: '참수형이 집행되었다 · 다시 살아날 수는 없지만, 남은 기록은 사라지지 않는다', dead: 1 };
  };
  window.contraPenaltyTable = function (kid) {
    var B = kingdomBans(kid);
    return { kingdom: B.kingdom.name, form: B.kingdom.form, ladder: B.ladder, bans: B.bans.map(function (b) { return b.cat; }) };
  };
  window.contraDay = function () {
    var S = contraInit();
    if (S.jail && S.jail.release <= G.day) { S.jail = null; S.log.push({ day: G.day, text: '옥에서 나왔다' }); }
    if (S.deathRow && chance(.25)) { S.deathRow.day++; }
    Object.keys(S.nodes).forEach(function (id) { var M = S.nodes[id]; M.heat = Math.max(0, M.heat - (chance(.5) ? 1 : 0)); });
    S.log = S.log.slice(-30);
  };
  window.contraFacts = function () {
    var S = contraInit(), st = 0; for (var k in S.stash) st += S.stash[k];
    return { nodes: Object.keys(S.nodes).length, stash: st, profit: S.profit, caught: S.caught, executed: S.executed, marks: Object.keys(S.marks), record: S.record };
  };

  /* ── 화면 ─────────────────────────────────── */
  function head(t) { return '<div class="pad"><div class="sechead"><span>' + t + '</span></div>'; }
  VIEWS.contra = function (sc) {
    var S = contraInit();
    var nid = UI.contraNode || 'portback';
    var M = contraNode(nid), mk = contraMarket(nid), B = kingdomBans(M.def.kingdom);
    var stashTxt = Object.keys(S.stash).filter(function (k) { return S.stash[k]; }).map(function (k) { var it = findItem(k); return (it ? it.n : k) + ' ' + S.stash[k]; }).join(' · ') || '없음';
    sc.innerHTML = head('암시장 · 금지된 물건') +
      '<div class="small">나라마다 금지하는 것이 다르고 값도 다르다. 잡히면 몰수에서 참수까지 간다.</div>' +
      '<div class="card"><h3>어느 시장으로 갈까</h3><div class="grid2 mt6">' + NODES.map(function (n) {
        return '<button class="btn sm ' + (nid === n.id ? 'gold' : '') + '" onclick="A(\'contraGo\',\'' + n.id + '\')">' + n.n + '<br><span class="small">' + n.kind + '</span></button>';
      }).join('') + '</div></div>' +
      '<div class="card"><div class="row between"><h3>' + M.def.n + '</h3><span class="pill">' + B.kingdom.name + '</span></div>' +
      '<div class="small">중개인 ' + M.def.broker + ' · 경비 ' + M.def.guard + ' · 순찰 ' + M.def.patrol + ' · 매수한 관리 ' + (M.official || 0) + '</div>' +
      '<div class="small">신용 ' + M.credit + ' · 거래 ' + M.deals + ' · 열기 ' + M.heat + '</div>' +
      '<div class="small">금지 · ' + (B.bans.length ? B.bans.map(function (b) { return b.cat + '(' + b.why + ')'; }).join(' · ') : '없다 · 무법지대') + '</div>' +
      '<div class="small">처벌 단계 · ' + B.ladder.join(' → ') + '</div>' +
      (!M.known ? '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'contraIntroNow\',\'' + nid + '\',\'vouch\')">소개를 댄다</button><button class="btn sm" onclick="A(\'contraIntroNow\',\'' + nid + '\',\'debt\')">보증금을 맡긴다</button><button class="btn sm" onclick="A(\'contraIntroNow\',\'' + nid + '\',\'credit\')">단골이라 한다</button></div>' :
        '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'contraBribeNow\',\'' + nid + '\')">관리에게 돈을 준다</button><button class="btn sm" onclick="A(\'contraTableNow\',\'' + nid + '\')">다른 나라 금지 품목</button></div>') + '</div>' +
      (mk.known ? '<div class="card"><h3>물건</h3>' + mk.goods.map(function (g) {
        return '<div class="row between mt6"><span>' + g.n + '<br><span class="small">' + g.cat + ' · 정식 ' + g.legal + ' · 암시장 ' + g.black + '금화</span></span>' +
          '<span><button class="btn sm" onclick="A(\'contraBuyNow\',\'' + nid + '\',\'' + g.id + '\',1)">하나</button><button class="btn sm" onclick="A(\'contraBuyNow\',\'' + nid + '\',\'' + g.id + '\',10)">열</button></span></div>';
      }).join('') + '</div>' : '<div class="warnbox">아직 아무도 물건을 보여 주지 않는다. 소개·보증·단골이 필요하다.</div>') +
      '<div class="card"><h3>가진 금지품</h3><div class="small">' + stashTxt + '</div><div class="small">번 돈 ' + S.profit + ' · 잡힌 횟수 ' + S.caught + '</div>' +
      (Object.keys(S.stash).length ? '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'contraSellNow\',\'' + nid + '\')">이 시장에 넘긴다</button><button class="btn sm" onclick="A(\'contraRunNow\',\'' + nid + '\')">국경 너머로 넘긴다</button></div>' : '') + '</div>' +
      (S.deathRow ? '<div class="card"><div class="warnbox">사형을 기다리고 있다 · 빠져나갈 길을 찾아야 한다</div>' +
        '<div class="grid2 mt6"><button class="btn" onclick="A(\'contraEscapeNow\',\'bribe\')">재판 전 뇌물</button><button class="btn" onclick="A(\'contraEscapeNow\',\'guarantor\')">보증인</button><button class="btn" onclick="A(\'contraEscapeNow\',\'jailbreak\')">탈옥</button><button class="btn" onclick="A(\'contraEscapeNow\',\'faction\')">세력 개입</button><button class="btn" onclick="A(\'contraEscapeNow\',\'disguise\')">신분 위장</button><button class="btn" onclick="A(\'contraEscapeNow\',\'flee\')">검은 문으로 도피</button><button class="btn" onclick="A(\'contraEscapeNow\',\'pardon\')">사면 거래</button></div>' +
        '<button class="btn ghost wide mt6" onclick="A(\'contraDieNow\')">형을 받아들인다</button></div>' : '') +
      (S.executed ? '<div class="warnbox">참수형이 집행되었다 · 남은 기록 · ' + Object.keys(S.marks).join(', ') + '</div>' : '') +
      '<div class="card"><h3>기록</h3>' + (S.log.length ? S.log.slice(-8).reverse().map(function (l) { return '<div class="small mb6">' + l.day + '일째 · ' + l.text + '</div>'; }).join('') : '<div class="small">아직 없다</div>') + '</div>' +
      '<button class="btn ghost wide mt10" onclick="go(\'village\')">돌아간다</button>';
  };
  ACT.contraGo = function (id) { UI.contraNode = id; render(); };
  ACT.contraIntroNow = function (id, m) { var r = contraIntro(id, m); toast(r.msg); render(); };
  ACT.contraBribeNow = function (id) { var r = contraBribeOfficial(id); toast(r.msg); render(); };
  ACT.contraBuyNow = function (id, item, q) { var r = contraBuy(id, item, q); toast(r.msg); render(); };
  ACT.contraSellNow = function (id) { var S = contraInit(), k = Object.keys(S.stash)[0]; if (!k) { toast('가진 것이 없다'); return; } var r = contraSell(id, k, S.stash[k]); toast(r.msg); render(); };
  ACT.contraRunNow = function (id) { var S = contraInit(), k = Object.keys(S.stash)[0]; if (!k) { toast('가진 것이 없다'); return; } var to = id === 'portback' ? 'border' : 'geomun'; var r = contraRun(id, to, k, S.stash[k]); toast(r.msg); render(); };
  ACT.contraEscapeNow = function (h) { var r = contraTrial(h); toast(r.msg); render(); };
  ACT.contraDieNow = function () { var r = contraExecute(); toast(r.msg); render(); };
  ACT.contraTableNow = function (id) {
    var M = contraNode(id), out = [];
    (window.KINGDOMS || []).slice(0, 8).forEach(function (k) {
      var B = kingdomBans(k.id);
      out.push(k.name + ' · ' + (B.bans.length ? B.bans.map(function (b) { return b.cat; }).join('/') : '없음'));
    });
    modal('<h3>나라마다 다른 금지 품목</h3>' + out.map(function (l) { return '<div class="small mb6">' + l + '</div>'; }).join('') + '<button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>');
  };
})();
