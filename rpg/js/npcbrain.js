/* ── 살아 있는 사람들: 하루 일과 · 상황 판단 · 기억과 소문 ─────────
   마을과 들판의 사람이 시간대에 따라 일터·장터·여관·집으로 스스로
   걷고, 괴물이 들이닥치거나 칼부림이 나면 성격대로 도망치거나
   경비병을 부르거나 구경하거나 가담한다. 내가 한 선행·범죄·거래·
   대화·종족이 사람마다 기억으로 남고, 마을에 소문이 퍼져 말투와
   값이 달라진다. */
(function () {
  'use strict';
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function hh(s) { var x = 2166136261; s = String(s || ''); for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = (x * 16777619) >>> 0; } return x >>> 0; }
  function rngOf(seed) { var x = (seed || 1) % 2147483647; if (x <= 0) x += 2147483646; return function () { x = x * 16807 % 2147483647; return (x - 1) / 2147483646; }; }

  function M() {
    if (!G.mem) G.mem = { npc: {}, town: {}, deeds: 0 };
    if (!G.mem.npc) G.mem.npc = {};
    if (!G.mem.town) G.mem.town = {};
    return G.mem;
  }
  window.memOf = function (id) {
    var m = M();
    if (!m.npc[id]) m.npc[id] = { good: 0, bad: 0, trade: 0, talk: 0, seen: 0 };
    return m.npc[id];
  };
  window.deed = function (kind, n, who) {
    var m = M(); n = n || 1;
    var t = m.town[G.place] || (m.town[G.place] = { good: 0, bad: 0, trade: 0, talk: 0 });
    if (kind === 'good') { t.good += n; m.deeds += n; }
    else if (kind === 'bad') { t.bad += n; m.deeds -= n; }
    else if (kind === 'trade') t.trade += n;
    else t.talk += n;
    if (who) { var p = memOf(who); if (kind === 'good') p.good += n; else if (kind === 'bad') p.bad += n; else if (kind === 'trade') p.trade += n; else p.talk += n; }
  };
  /* 쫓아낸·제압한 사람은 그날은 다시 서성대지 않는다 */
  window.npcRetire = function (key) {
    if (!G) return;
    if (!G.flags) G.flags = {};
    var pre = 'gone|', day = String(G.day);
    Object.keys(G.flags).forEach(function (k) {
      if (k.indexOf(pre) === 0 && k.slice(pre.length).split('|')[0] !== day) delete G.flags[k];
    });
    G.flags[pre + day + '|' + G.place + '|' + key] = 1;
  };
  window.npcIsRetired = function (key) {
    return !!(G && G.flags && G.flags['gone|' + G.day + '|' + G.place + '|' + key]);
  };
  /* 마을 소문: 무엇이 도는가 · 값과 태도에 얼마나 붙는가 */
  window.rumorOf = function (place) {
    var m = M(); var t = m.town[place || G.place] || { good: 0, bad: 0, trade: 0, talk: 0 };
    var score = t.good - t.bad * 1.4;
    var tag = '조용하다', mul = 1, line = '이 마을은 아직 너를 잘 모른다.';
    if (score >= 12) { tag = '은인이 돌아왔다'; mul = .92; line = '네 이름을 아는 사람이 늘었다. 값도 조금 싸진다.'; }
    else if (score >= 5) { tag = '소문이 좋다'; mul = .96; line = '요즘 네 이야기가 좋게 돈다.'; }
    else if (score <= -12) { tag = '수배자가 돌아왔다'; mul = 1.16; line = '경비병이 너를 본 기억이 있다. 문을 닫는 집도 있다.'; }
    else if (score <= -4) { tag = '말이 안 좋다'; mul = 1.08; line = '누군가 너를 의심하고 있다.'; }
    else if (t.trade >= 10) { tag = '큰손이 왔다'; mul = .97; line = ' 값을 아는 손님이라는 이야기가 돈다.'; }
    else if (t.talk >= 10) { tag = '말이 많은 손님'; mul = .99; line = '사람들이 너와 이야기한 것을 기억한다.'; }
    return { tag: tag, mul: mul, line: line, score: score };
  };
  /* 값에 소문을 붙인다 */
  if (window.priceOf) {
    var _price = priceOf;
    priceOf = function (id, buy) {
      var p = _price(id, buy);
      if (buy) { try { p = Math.max(1, Math.round(p * rumorOf().mul)); } catch (e) { } }
      return p;
    };
  }
  /* 말투도 소문을 따른다 */
  if (window.npcOpen) {
    var _open = npcOpen;
    npcOpen = function (id, o) {
      o = o || {};
      var p = memOf(id), r = rumorOf();
      var tagWord = p.bad > p.good ? '경계' : p.good > 0 ? '반가움' : p.trade > 2 ? '장사꾼' : '낯섦';
      var say = o.line;
      if (p.bad > 1) say = '……당신, 어제 그 일에 있었지. 가까이 오지 마시오.';
      else if (p.good > 2) say = '당신이구려. 마을 사람들이 당신 이야기를 해요.';
      else if (p.trade > 3) say = '또 오셨군요. 오늘은 값이 좋습니다.';
      else if (p.talk > 4) say = '지난번에 하던 이야기, 마저 해 봅시다.';
      else if (r.score <= -4) say = '요즘 마을에 당신 이야기가 안 좋게 돌아요.';
      else if (r.score >= 5) say = '소문 들었어요. 당신 덕에 길이 좀 조용해졌다면서요.';
      o.line = say;
      try { deed('talk', 1, id); } catch (e) { }
      return _open(id, o);
    };
  }

  /* ══ 하루 일과: 사람이 제 발로 일터로 간다 ═══════ */
  function band(h) {
    h = h == null ? G.hour : h;
    if (h < 6) return '밤';
    if (h < 8) return '아침';
    if (h < 12) return '낮';
    if (h < 13) return '점심';
    if (h < 18) return '오후';
    if (h < 21) return '저녁';
    return '밤';
  }
  var SPOT_WORD = { 일터: '일하러', 장터: '장 보러', 여관: '술 한 잔 하러', 집: '집으로', 성문: '성문으로', 광장: '광장으로' };
  function spotFor(b, role, sc) {
    var LX = sc.townSpots || {};
    var sp = {
      일터: LX.work || { x: 12.4, y: 26.4 }, 장터: LX.market || { x: 27.6, y: 14.8 },
      여관: LX.inn || { x: 6.6, y: 22.6 }, 집: LX.home || { x: 31.4, y: 26.4 },
      성문: LX.gate || { x: 23, y: 6.0 }, 광장: LX.plaza || { x: 23, y: 17.4 }
    };
    if (/경비|순찰|병사|수문/.test(role)) return b === '밤' ? sp.성문 : sp.성문;
    if (/상인|장사|행상/.test(role)) return b === '밤' ? sp.여관 : (b === '점심' ? sp.점심 || sp.여관 : sp.장터);
    if (/사제|순례|수도/.test(role)) return b === '밤' ? sp.집 : sp.광장;
    if (/마차|여행|나그네/.test(role)) return b === '밤' ? sp.여관 : sp.장터;
    if (/주민|마을 사람|농부|약초|사냥/.test(role)) {
      if (b === '밤') return sp.집;
      if (b === '점심' || b === '저녁') return sp.여관;
      return sp.일터;
    }
    if (b === '밤') return sp.집;
    return b === '점심' ? sp.여관 : sp.장터;
  }
  var TALKS = {
    일터: ['오늘은 일이 많아. 손이 모자라.', '이 일은 허리가 아파. 그래도 먹고는 살아야지.'],
    장터: ['싸게 사서 비싸게 팔아야지.', '이 값이면 나쁘지 않아.'],
    여관: ['여기 술이 셈이 좋아.', '오늘 하루도 길었다.'],
    집: ['문은 닫아 두게. 밤이야.', '……'],
    성문: ['수상한 것은 없나.', '이 길로는 밤에 다니지 마시오.'],
    광장: ['사람이 많은 날은 소문도 많아.', '전령이 언제 오나 모르겠군.']
  };

  var SAFE = { '겁많음': 1, '용감': 1, '호기심': 1, '탐욕': 1 };
  function seedTown(sc) {
    var R = rngOf(hh('brain|' + G.place));
    var style = (window.rtStyleOf && rtStyleOf(G.place)) || 'human';
    var extra = [
      { role: 'villager', n: '주민', src: 'img/btl/villager-m.png', h: 1.7 },
      { role: 'villager', n: '주민', src: 'img/btl/villager-f.png', h: 1.66 },
      { role: 'merchant', n: '행상인', src: 'img/btl/peddler.png', h: 1.72 },
      { role: 'villager', n: '약초꾼', src: 'img/btl/villager-f.png', h: 1.68 },
      { role: 'villager', n: '사냥꾼', src: 'img/btl/ally-archer.png', h: 1.74 },
      { role: 'guard', n: '순찰자', src: (style === 'elf' ? 'img/iso/elf-guard.png' : style === 'dwarf' ? 'img/iso/dwarf-guard.png' : style === 'orc' || style === 'monster' ? 'img/iso/orc-guard.png' : 'img/npc/npc-guard.png'), h: 1.79 },
      { role: 'traveller', n: '여행자', src: 'img/btl/villager-m.png', h: 1.7 },
      { role: 'villager', n: '아이', src: 'img/btl/villager-m.png', h: 1.25 },
      { role: 'merchant', n: '노점상', src: 'img/btl/peddler.png', h: 1.7 },
      { role: 'villager', n: '대장장이 수습', src: 'img/btl/smith.png', h: 1.7 },
      { role: 'raider', n: '도적', src: 'img/btl/raider.png', h: 1.74 },
      { role: 'guard', n: '경비병', src: (style === 'free' ? 'img/iso/free-warden.png' : 'img/npc/npc-guard.png'), h: 1.78 }
    ];
    var per = ['겁많음', '용감', '호기심', '탐욕'];
    extra.forEach(function (e, i) {
      var key = 'bnpc' + i;
      if (window.npcIsRetired && npcIsRetired(key)) return;
      var home = { x: 8 + R() * 30, y: 10 + R() * 24 };
      var it = {
        key: 'npc|' + key, kind: 'npc', id: key, role: e.role, x: home.x, y: home.y, stand: 1.5,
        label: e.n, sub: '말을 건다', tone: '#dfe8f2', mini: false, w: 1, d: 1, followKey: key
      };
      var ac = {
        kind: 'npc', src: e.src, x: home.x, y: home.y, h: e.h, dir: 1, wander: 0, speed: .52,
        moving: 0, phase: 0, home: home, key: key, role: e.role, label: e.n,
        person: per[i % per.length], wait: R() * 3, spotWord: ''
      };
      it.follow = ac;
      sc.items.push(it); sc.actors.push(ac);
    });
  }
  function seedField(sc) {
    /* 들판에 늘어나는 사람: 사냥꾼·약초꾼·순찰자·도적·여행자·상인 */
    var R = rngOf(hh('bfield|' + G.place + '|' + G.day));
    var pool = [
      { n: '사냥꾼', src: 'img/btl/ally-archer.png', role: 'villager', line: '발자국이 신선해. 여기서 사슴이 지나갔어.' },
      { n: '약초꾼', src: 'img/btl/villager-f.png', role: 'villager', line: '이 근처엔 약초가 많아. 다만 짐승도 많지.' },
      { n: '순찰자', src: 'img/npc/npc-guard.png', role: 'guard', line: '이 길은 우리가 지킨다. 수상한 것은 없나?' },
      { n: '도적', src: 'img/btl/raider.png', role: 'raider', line: '……비켜. 오늘은 일이 없다.' },
      { n: '여행자', src: 'img/btl/villager-m.png', role: 'traveller', line: '먼 길을 걸어왔소. 불 한 줌 나눌 수 있겠소?' },
      { n: '약재상', src: 'img/btl/peddler.png', role: 'merchant', line: '약초를 사겠소. 값은 후하게 쳐 주지.' },
      { n: '징집병', src: 'img/iso/orc-guard.png', role: 'guard', line: '전쟁이 난다더군. 너도 부름받을지 모른다.' },
      { n: '순례자', src: 'img/btl/ally-priest.png', role: 'pilgrim', line: '신전까지 아직 멀구나. 발이 아프다.' }
    ];
    var n = 2 + Math.floor(R() * 3);
    /* 이 땅의 종족에 맞는 경비·징집병 그림을 쓴다 */
    var style = (window.rtStyleOf && rtStyleOf(G.place)) || 'human';
    var GSRC = style === 'elf' ? 'img/iso/elf-guard.png' : style === 'dwarf' ? 'img/iso/dwarf-guard.png' :
      (style === 'orc' || style === 'monster') ? 'img/iso/orc-guard.png' :
        style === 'free' ? 'img/iso/free-warden.png' : 'img/npc/npc-guard.png';
    for (var i = 0; i < n; i++) {
      var p = pool[Math.floor(R() * pool.length)];
      if (/순찰|경비|징집병/.test(p.n)) p = { n: p.n, src: GSRC, role: 'guard', line: p.line };
      var x = 10 + R() * 40, y = 10 + R() * 40;
      var key = 'fnpc' + i;
      var it = { key: 'npc|' + key, kind: 'npc', id: key, role: p.role, x: x, y: y, stand: 1.5, label: p.n, sub: '말을 건다', tone: '#dfe8f2', mini: false, followKey: key };
      var ac = {
        kind: 'npc', src: p.src, x: x, y: y, h: p.role === 'guard' ? 1.8 : 1.72, dir: 1,
        wander: 6, speed: .5, moving: 0, phase: R() * 6, home: { x: x, y: y }, key: key,
        role: p.role, label: p.n, person: ['호기심', '겁많음', '용감'][i % 3]
      };
      it.follow = ac;
      sc.items.push(it); sc.actors.push(ac);
    }
  }

  /* ══ 매 틱: 일과 · 반응 ═════════════════════ */
  function brainTick(sc, dt) {
    if (!G || !sc || !sc.actors) return;
    if (!sc.__brain) {
      sc.__brain = 1;
      if (sc.mode === 'town') seedTown(sc);
      else if (sc.mode === 'field') seedField(sc);
      /* 마을의 일터·장터·여관 자리를 잡아 둔다 */
      if (sc.mode === 'town') {
        sc.townSpots = {
          work: { x: 9.4, y: 28.4 }, market: { x: 26.4, y: 15.6 }, inn: { x: 6.6, y: 23.4 },
          home: { x: 31.4, y: 26.6 }, gate: { x: 23, y: 6.2 }, plaza: { x: 23, y: 17.6 }
        };
      }
    }
    var b = band();
    var alarm = sc.alarm || null;
    if (alarm && Date.now() - alarm.at > 14000) { sc.alarm = null; alarm = null; }
    for (var i = 0; i < sc.actors.length; i++) {
      var a = sc.actors[i];
      if (a.kind !== 'npc') continue;
      /* v33: world27이 스스로 다루는 사람(일하는 장인·들판 사람)은 그쪽에 맡긴다.
         여기서 또 몰면 장인이 일터를 떠나 모루·가마솥 위로 걸어가 겹쳐 선다. */
      if (a.w27) continue;
      if (a.gone || a.hidden) continue;
      if (!a.person) a.person = ['겁많음', '용감', '호기심', '탐욕'][hh(a.key || i) % 4];
      /* 반응: 싸움이 났다 */
      var want = null, sp = .55;
      if (alarm) {
        var dx = alarm.x - a.x, dy = alarm.y - a.y, d = Math.hypot(dx, dy) || .001;
        if (d < 14) {
          if (/경비|순찰|병사/.test(a.role) || a.person === '용감') { want = { x: alarm.x, y: alarm.y + 1.2 }; sp = 1.5; }
          else if (a.person === '겁많음') { want = { x: a.home.x + (dx > 0 ? -4 : 4), y: a.home.y + 3 }; sp = 1.7; }
          else if (a.person === '호기심') { want = { x: alarm.x + (d > 6 ? dx / d * 4 : 0), y: alarm.y + 4 }; sp = 1.0; }
          else { want = { x: alarm.x, y: alarm.y + 2 }; sp = .9; }
          a.spotWord = /경비|순찰|병사/.test(a.role) ? '달려간다' : a.person === '겁많음' ? '도망친다' : '구경하러 간다';
        }
      }
      if (!want && sc.mode === 'town') {
        var s = spotFor(b, a.role, sc);
        /* 사람마다 조금씩 자리를 달리한다 */
        var off = (hh(a.key || 'x') % 60) / 10 - 3;
        want = { x: cl(s.x + off, 4, (sc.W || 46) - 4), y: cl(s.y + off * .5, 4, (sc.H || 42) - 4) };
        a.spotWord = SPOT_WORD[Object.keys(SPOT_WORD).filter(function (k) { var ss = spotFor(b, a.role, sc); return ss === s; })[0]] || '';
      }
      if (want) {
        if (a.wait > 0) { a.wait -= dt; a.moving = 0; }
        else {
          var wx = want.x - a.x, wy = want.y - a.y, wd = Math.hypot(wx, wy);
          if (wd > 0.5) {
            var st = Math.min(wd, sp * dt);
            a.x += wx / wd * st; a.y += wy / wd * st;
            a.moving = 1;
            if (Math.abs(wx - wy) > .06) a.dir = (wx - wy) < 0 ? -1 : 1;
            if (window.GAIT) GAIT.gait(a, st);
          } else { a.moving = 0; a.wait = 1.2 + Math.random() * 3.4; }
        }
      }
      /* 이따금 혼잣말을 남긴다 */
      if (!a.moving && Math.random() < dt * 0.05) {
        var key2 = Object.keys(TALKS).filter(function (k) { return a.spotWord && a.spotWord.indexOf(k.slice(0, 1)) >= 0; })[0];
        var lines = TALKS[key2] || TALKS.장터;
        a.say = lines[Math.floor(Math.random() * lines.length)];
        a.sayAt = Date.now();
      }
    }
  }
  window.npcBrainTick = brainTick;

  /* 엔진이 장면을 열 때 우리가 그 장면을 붙잡는다 */
  if (window.ISO && ISO.mount) {
    var _mount = ISO.mount;
    ISO.mount = function (o) {
      var old = o.onTick;
      o.onTick = function (sc, dt) {
        if (old) { try { old(sc, dt); } catch (e) { } }
        try { brainTick(sc, dt); } catch (e) { }
        if (window.__alarmArmed && Date.now() - window.__alarmArmed > 30) { window.__alarmArmed = 0; }
      };
      var sc = _mount.call(ISO, o);
      window.SCENE = sc;
      return sc;
    };
  }
  /* 싸움·습격이 나면 사람들에게 알린다 */
  window.raiseAlarm = function (x, y) {
    var sc = window.SCENE;
    if (!sc) return;
    sc.alarm = { x: x || sc.party.x, y: y || sc.party.y, at: Date.now() };
  };
  if (window.startBattle) {
    var _sb = startBattle;
    startBattle = function (id, opt) {
      try { var sc = window.SCENE; if (sc && sc.party) raiseAlarm(sc.party.x, sc.party.y); } catch (e) { }
      return _sb.apply(this, arguments);
    };
  }
  /* 나쁜 짓을 하면 마을이 기억한다 */
  ['npcAttack', 'npcSteal'].forEach(function (k) {
    if (window.ACT && ACT[k]) {
      var o = ACT[k];
      ACT[k] = function (id) { try { deed('bad', 1, id); } catch (e) { } return o.apply(this, arguments); };
    }
  });

  /* ══ 들판·숲의 짐승과 사람을 더 채운다 ═══════════
     지역마다 어울리는 새 짐승·몬스터를 더 넣고, 만나는 자리도 늘린다. */
  var MORE = {
    forest: [['elk', '큰사슴', 'hunt'], ['bugbear', '버그베어', 'mob'], ['cavespider', '동굴 거미', 'mob'], ['fox', '들여우', 'hunt'], ['owl2', '부엉이', 'hunt']],
    plains: [['elk', '큰사슴', 'hunt'], ['vulture', '대머리수리', 'hunt'], ['centaur', '켄타우로스', 'mob'], ['starvedbear', '굶주린 곰', 'mob'], ['hare2', '들토끼', 'hunt']],
    village: [['fox', '들여우', 'hunt'], ['badger', '오소리', 'hunt'], ['direwolf', '큰 늑대', 'mob'], ['pheasant', '꿩', 'hunt']],
    peaks: [['goat', '산양', 'hunt'], ['snowhare', '눈토끼', 'hunt'], ['frostgiant', '서리 거인', 'mob'], ['vulture', '대머리수리', 'hunt'], ['icewolf', '서리 늑대', 'mob']],
    lake: [['otter2', '수달', 'hunt'], ['lakeeye', '호수의 눈', 'mob'], ['duck', '들오리', 'hunt'], ['seal', '물개', 'hunt']],
    swamp: [['frog', '개구리', 'hunt'], ['snake', '뱀', 'mob'], ['bogserpent', '수렁 뱀', 'mob'], ['heron', '해오라기', 'hunt'], ['leech', '거머리', 'mob']],
    coast: [['seal', '물개', 'hunt'], ['coastcrab', '바위 게', 'hunt'], ['gull', '갈매기', 'hunt'], ['pirate', '해적', 'mob']],
    port: [['gull', '갈매기', 'hunt'], ['smuggler', '밀수업자', 'mob'], ['drowned', '물에 빠진 자', 'mob']],
    ruins: [['wraith', '망자의 그림자', 'mob'], ['bat', '안개 박쥐', 'mob'], ['ruinsentry', '유적 파수꾼', 'mob'], ['graves', '무덤 도둑', 'mob']],
    tomb: [['bonedragon', '뼈 용', 'mob'], ['ghoul', '구울', 'mob'], ['mummy', '미라', 'mob'], ['tombcat', '무덤 고양이', 'mob']],
    canyon: [['goat', '산양', 'hunt'], ['lizard', '바위 도마뱀', 'mob'], ['stonewolf', '돌 늑대', 'mob'], ['troll', '트롤', 'mob']],
    domain: [['fox', '들여우', 'hunt'], ['bandit', '산적', 'mob'], ['direwolf', '큰 늑대', 'mob'], ['hare2', '들토끼', 'hunt']],
    fortress: [['fortressguard', '성채 수비병', 'mob'], ['gargoyle', '가고일', 'mob'], ['vulture', '대머리수리', 'hunt']],
    capital: [['fox', '들여우', 'hunt'], ['bandit', '산적', 'mob'], ['gull', '갈매기', 'hunt']],
    tower: [['wraith2', '망령', 'mob'], ['ghost', '원혼', 'mob'], ['cavebat', '동굴 박쥐', 'mob']],
    temple: [['APOSTLE', '재의 사도', 'mob'], ['ashwisp', '재불꽃', 'mob'], ['faithbandit', '신전 털이꾼', 'mob']]
  };
  /* 새 짐승 몇 가지를 세계에 더한다 (없는 것만) */
  function addMon(id, name, lv, hp, atk, def, agi, exp, gold, art, fam, extra) {
    if (!window.MON || MON[id]) return;
    var o = { id: id, name: name, lv: lv, hp: hp, atk: atk, def: def, agi: agi, exp: exp, gold: gold, art: art, family: fam, capturable: true, rank: '일반', moves: [{ n: '덤벼들기', t: 'atk', m: 1.1 }], drops: [['meat', 1, 60], ['leather', 1, 40]], desc: '들판에서 만나는 짐승.' };
    if (extra) for (var k in extra) o[k] = extra[k];
    MON[id] = o;
  }
  addMon('owl2', '부엉이', 4, 26, 6, 2, 10, 14, 5, 'falcon', '야수', { moves: [{ n: '날개 치기', t: 'atk', m: 1.0 }], drops: [['feather', 2, 70]] });
  addMon('hare2', '들토끼', 2, 18, 4, 1, 12, 8, 3, 'hare', '야수', { moves: [{ n: '발차기', t: 'atk', m: .9 }], drops: [['meat', 1, 70]] });
  addMon('badger', '오소리', 5, 38, 9, 5, 5, 18, 7, 'boar', '야수', { moves: [{ n: '물어뜯기', t: 'atk', m: 1.2 }], drops: [['fur', 1, 60], ['meat', 1, 60]] });
  addMon('otter2', '수달', 4, 28, 7, 2, 9, 15, 6, 'boar', '야수', { drops: [['fur', 1, 70], ['fish', 1, 50]] });
  addMon('heron', '해오라기', 3, 22, 5, 1, 11, 12, 4, 'falcon', '야수', { drops: [['feather', 2, 70]] });
  addMon('gull', '갈매기', 1, 12, 3, 0, 12, 5, 2, 'falcon', '야수', { drops: [['feather', 1, 60]] });
  addMon('graves', '무덤 도둑', 9, 70, 14, 6, 8, 40, 24, 'raider', '인간', { moves: [{ n: '곡괭이', t: 'atk', m: 1.2 }], drops: [['bone', 2, 60], ['goldring', 1, 10]] });
  addMon('faithbandit', '신전 털이꾼', 12, 90, 17, 7, 9, 52, 30, 'raider', '인간', { drops: [['silk', 1, 40], ['candle', 2, 60]] });

  if (window.huntMapOf) {
    var _map = huntMapOf;
    huntMapOf = function (region) {
      var m = _map(region);
      if (!m || !m.spots) return m;
      /* v42: 하루에 벌어 들인 떠돌이 자리를 다시 깔고, 서로 충분히 떨어뜨려
         놓는다 (겹쳐 서거나 무리지어 길을 막는 일이 없게) */
      m.spots = m.spots.filter(function (p) { return !p.__more; });
      var list = MORE[region] || MORE.plains;
      var R = rngOf(hh('more|' + region + '|' + (G ? G.day : 1)));
      var n = 6 + Math.floor(R() * 5);
      var placed42 = m.spots.map(function (p) { return [p.x, p.y]; });
      function farEnough(px, py) {
        for (var q = 0; q < placed42.length; q++) if (Math.hypot(placed42[q][0] - px, placed42[q][1] - py) < 38) return false;
        return true;
      }
      for (var i = 0; i < n; i++) {
        var e = list[Math.floor(R() * list.length)];
        var id = e[0];
        if (!window.MON || !MON[id]) continue;
        var px = 40 + R() * 280, py = 40 + R() * 250, tries = 0;
        while (tries++ < 20 && !farEnough(px, py)) { px = 40 + R() * 280; py = 40 + R() * 250; }
        placed42.push([px, py]);
        m.spots.push({ k: e[2], id: id, x: px, y: py, __more: 1 });
      }
      /* 사람도 몇 자리 더 (떠돌이 자리와 떨어져) */
      for (var j = 0; j < 2; j++) {
        var nx2 = 60 + R() * 240, ny2 = 60 + R() * 220, tr2 = 0;
        while (tr2++ < 20 && !farEnough(nx2, ny2)) { nx2 = 60 + R() * 240; ny2 = 60 + R() * 220; }
        placed42.push([nx2, ny2]);
        m.spots.push({ k: 'npc', id: '', x: nx2, y: ny2, __more: 1 });
      }
      return m;
    };
  }
  window.MORE_SPECIES = MORE;
})();
