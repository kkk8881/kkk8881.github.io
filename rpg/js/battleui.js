/* ── 전투 화면: 워테일즈식 전장 판 ─────────────────────────
   전장이 화면을 채우고, 적과 아군이 땅 위에 서며,
   머리 위 두 줄(방어구·체력), 아래쪽에 차례 줄·명령 칸·모래시계.
   이 파일은 다른 전투 파일보다 나중에 붙어 VIEWS.battle 을 마지막에 잡는다. */
(function () {
  'use strict';

  /* 몬스터 그림 갈래 → 전신 그림 */
  var FIG = {
    goblin: 'goblin', orc: 'goblin',
    wolf: 'wolf', fox: 'wolf', cat: 'wolf', seal: 'wolf', goat: 'wolf',
    bear: 'bear', snowbear: 'bear',
    boar: 'boar', lizard: 'boar',
    human: 'raider', bandit: 'raider', knight: 'raider', wizard: 'raider', pirate: 'raider',
    skeleton: 'skeleton', graves: 'skeleton',
    ghost: 'ghost', mask: 'ghost', eye: 'ghost', queen: 'ghost', witch: 'ghost', siren: 'ghost', wisp: 'ghost',
    golem: 'golem', ruins: 'golem', gargoyle: 'golem',
    dragon: 'dragon', demon: 'dragon', serpent: 'dragon', snake: 'dragon',
    slime: 'slime', frog: 'slime',
    bug: 'spider', crab: 'spider',
    treant: 'treant', shroom: 'treant',
    deer: 'deer', rabbit: 'hare', bird: 'falcon'
  };
  /* v51: 그림표는 window.V51 한 곳이 진다 — 여기서 사람(raider)으로 떨어지지 않게 */
  function monFig(art) {
    if (window.V51 && window.V51.fig) return window.V51.fig(art);
    return 'img/btl/' + (FIG[art] || 'raider') + '.png';
  }
  function allyFig(a, i) {
    if (a && a.fig) return a.fig;
    /* v51: 짐승·노예도 제 그림으로 (예전에는 모두 사람·늑대였다) */
    if (a && (a.kind === 'beast' || a.kind === 'slave') && a.sp && window.V51 && V51.figOfId) return V51.figOfId(a.sp);
    if (a && a.kind === 'beast') return 'img/btl/wolf.png';
    if (a && a.kind === 'slave') return (window.V51 && V51.fig) ? V51.fig(a.sp) : 'img/btl/' + (FIG[a.sp] || 'raider') + '.png';
    var nm = (a && a.name) || '';
    if (/궁|사냥| Archer|궁수/.test(nm) || i === 1) return 'img/btl/ally-archer.png';
    if (/사제|치유|신부|수도|성직/.test(nm) || i === 2) return 'img/btl/ally-priest.png';
    return 'img/btl/ally-guard.png';
  }
  function pct(v) { return Math.max(0, Math.min(100, v)); }

  /* 전장 바탕 그림 (장소·계절·날씨) */
  var BG = {
    village: 'village', capital: 'village', domain: 'village', town: 'village', camp: 'village',
    forest: 'forest', swamp: 'forest', lake: 'forest',
    port: 'harbor', coast: 'harbor', sea: 'harbor', island: 'harbor',
    tomb: 'dungeon', temple: 'dungeon', tower: 'dungeon', ruins: 'dungeon',
    dungeon: 'dungeon', cave: 'dungeon', under: 'dungeon', ucity: 'dungeon', mine: 'dungeon',
    plains: 'plains', canyon: 'plains', fortress: 'plains', hill: 'plains',
    peaks: 'snow', snow: 'snow'
  };
  var UNDER = { tomb: 1, temple: 1, tower: 1, ruins: 1, dungeon: 1, cave: 1, under: 1, ucity: 1, mine: 1 };
  var WX = { '맑음': 'clear', '흐림': 'cloud', '비': 'rain', '눈': 'snow', '안개': 'fog', '바람': 'wind' };
  function bgArt(B) {
    var p = (G && G.place) || 'plains';
    var id = B && B.tower ? 'tower' : p;
    var a = BG[id] || BG[p] || 'plains';
    if (!UNDER[id] && a !== 'harbor' && G && G.season === '겨울') a = 'snow';
    return a;
  }
  function timeKey() {
    var h = (G && G.hour !== undefined) ? G.hour : 12;
    if (h >= 5 && h < 8) return 'dawn';
    if (h >= 8 && h < 17) return 'day';
    if (h >= 17 && h < 20) return 'dusk';
    return 'night';
  }
  function bgLayer(art) {
    return '<div class="btlbg" aria-hidden="true"><img src="img/bg/' + art + '.jpg" alt="" decoding="async">' +
      '<i class="ovl"></i><i class="hz"></i><i class="wx"></i></div>' +
      '<svg class="btlzone" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
      '<polygon points="7,26 26,13 58,12 87,22 93,56 76,84 40,90 9,72"/></svg>';
  }

  /* ── 타격 기록: pushLog 를 붙잡아 숫자·흔들림을 만든다 ───── */
  var FX = null;
  function fxPush(o) {
    if (!UI.battle) return;
    if (!FX) FX = { at: Date.now(), items: [] };
    if (Date.now() - FX.at > 900) FX = { at: Date.now(), items: [] };
    o.n = FX.items.length;
    FX.items.push(o);
  }
  function noteFx(t, cls) {
    if (!UI.battle) return;
    var m;
    if ((m = /^검을 휘둘렀다! (\d+) 피해( \(급소!\))?/.exec(t))) {
      fxPush({ k: 'slash', who: 'foe', dmg: +m[1], crit: !!m[2] });
      return;
    }
    if ((m = /^(.+?)! (\d+) 피해\.$/.exec(t))) { fxPush({ k: 'spell', who: 'foe', dmg: +m[2] }); return; }
    if ((m = /^(.+?)의 공격! (.+?)에게 (\d+) 피해/.exec(t))) { fxPush({ k: 'slash', who: 'foe', dmg: +m[3], by: m[1] }); return; }
    if ((m = /^(.+?)이\(가\) (.+?)! (\d+) 피해/.exec(t))) { fxPush({ k: 'claw', who: 'foe', dmg: +m[3], by: m[1] }); return; }
    if ((m = /^(.+?)의 (.+?)! ([\d,]+) 피해를 입었다/.exec(t))) {
      fxPush({ k: 'foe', who: 'hero', dmg: +(m[3] || '').replace(/,/g, ''), move: m[2] });
      return;
    }
    if ((m = /^(.+?)의 (.+?)! (.+?)이\(가\) (\d+) 피해를 입었다/.exec(t))) {
      fxPush({ k: 'foe', who: 'ally', name: m[3], dmg: +m[4], move: m[2] });
      return;
    }
    if ((m = /^(.+?) · (\d+) 피해$/.exec(t))) {
      var who = 'hero';
      if (UI.battle && t.indexOf(UI.battle.foe.name) >= 0) who = 'foe';
      else if (UI.battle && (UI.battle.allies || []).some(function (a) { return t.indexOf(a.name) >= 0; })) who = 'ally';
      var nm = '';
      if (who === 'ally' && UI.battle) {
        var hit = (UI.battle.allies || []).filter(function (a) { return t.indexOf(a.name) >= 0; })[0];
        nm = hit ? hit.name : '';
      }
      fxPush({ k: 'rock', who: who, name: nm, dmg: +m[2] });
      return;
    }
    if ((m = /^방어구가 (\d+)만큼 막아냈다/.exec(t))) { fxPush({ k: 'armor', who: 'hero', dmg: +m[1] }); return; }
    if ((m = /^이겼다/.exec(t))) { fxPush({ k: 'win', who: 'foe' }); return; }
    if ((m = /^쓰러졌다/.exec(t))) { fxPush({ k: 'lose', who: 'hero' }); return; }
    if ((m = /^(.+?)이\(가\) 쓰러졌다/.exec(t))) { fxPush({ k: 'down', who: 'ally', name: m[1] }); return; }
  }
  function fxFor(who, name) {
    if (!FX) return null;
    if (Date.now() - FX.at > 1100) return null;
    for (var i = FX.items.length - 1; i >= 0; i--) {
      var it = FX.items[i];
      if (it.who === who && (!name || it.name === name)) return it;
    }
    return null;
  }

  /* ── 상태 ─────────────────────────────────────────── */
  function busy() {
    var B = UI.battle;
    return !!(B && (B._pendingEnemy || B._pendingFoe || B._guestBusy));
  }
  /* 지원 아군(마을 경비병·순찰병처럼 고용한 동료가 아닌 사람)은
     내 손을 기다리지 않고 저희끼리 적을 골라 싸운다. */
  function guestWaiting() {
    var B = UI.battle;
    if (!B || B.done) return [];
    return (B.allies || []).filter(function (a) { return a.kind === 'guest' && a.hp > 0 && !a.acted && !a.retreated; });
  }
  function guestActOnce() {
    var B = UI.battle; if (!B || B.done) return null;
    var left = guestWaiting(); if (!left.length) return null;
    var a = left[0];
    a.acted = 1; B.deployed = 1;
    var pool = (window.aliveFoes ? aliveFoes() : (B.foes || []).filter(function (f) { return f.hp > 0; }));
    if (!pool.length) return a.name;
    /* 가장 약한 적부터, 가끔은 아무나 고른다 */
    var tf = pool.slice().sort(function (x, y) { return x.hp - y.hp; })[Math.random() < .7 ? 0 : Math.floor(Math.random() * pool.length)] || pool[0];
    var fi = (B.foes || []).indexOf(tf);
    if (fi >= 0) B.target = fi;
    if (a.hp <= a.maxHp * .35 && Math.random() < .35) {
      pushLog(josa(a.name, '이') + ' 방패를 세우고 몸을 지킨다.', 'me');
    } else {
      var d = Math.max(1, Math.round((a.atk * 1.05 - tf.def * .4) * (0.9 + Math.random() * .2)));
      hurtFoe(d);
      pushLog(josa(a.name, '이') + ' ' + josa(tf.name, '을') + ' 스스로 공격했다 · ' + d + ' 피해', 'me');
    }
    return a.name;
  }
  function moraleOf(B) {
    var alive = 1 + (B.allies || []).filter(function (a) { return a.hp > 0; }).length;
    var foeP = B.foe.maxHp ? (1 - B.foe.hp / B.foe.maxHp) : 0;
    return pct(28 + alive * 11 + foeP * 34);
  }

  /* ── 머리 위 두 줄 ─────────────────────────────────── */
  function headBars(o) {
    var ar = o.armorMax ? Math.round(o.armor / o.armorMax * 100) : 0;
    var hp = Math.round(o.hp / o.maxHp * 100);
    return '<div class="ubars ' + (o.foe ? 'foe' : 'ally') + '">' +
      '<div class="ub arm"><i style="width:' + pct(ar) + '%"></i></div>' +
      '<div class="ub hp"><i style="width:' + pct(hp) + '%"></i><span class="unum">' + Math.max(0, Math.ceil(o.hp)) + '</span></div></div>';
  }

  function unitHtml(o) {
    var fx = fxFor(o.fxWho, o.fxName);
    var cls = 'unit ' + (o.foe ? 'foe' : 'ally') + (o.down ? ' down' : '') + (o.me ? ' me' : '') + (o.swing ? ' swing' : '') + (o.target ? ' target' : '');
    if (fx) cls += ' hit h-' + fx.k;
    var dmg = '';
    if (fx && fx.dmg) dmg = '<b class="dmg' + (fx.crit ? ' crit' : '') + '">' + fx.dmg + '</b>';
    if (fx && fx.k === 'armor') dmg = '<b class="dmg armor">' + fx.dmg + '</b>';
    if (fx && fx.k === 'win') dmg = '<b class="dmg win">쓰러졌다</b>';
    return '<div class="' + cls + '" style="' + (o.pos || '') + '"' + (o.foe ? ' onclick="A(\'btlTarget\',' + o.idx + ')"' : '') + '>' +
      (o.topName ? '<div class="untop' + (o.target ? ' on' : '') + '">' + o.topName + (o.sub ? ' <em>' + o.sub + '</em>' : '') + '</div>' : '') +
      (o.next ? '<i class="nextmark" title="다음 차례">▼</i>' : '') +
      (o.target && !o.topName ? '<i class="tgtmark">표적</i>' : '') +
      headBars(o) +
      '<div class="figwrap">' + (o.state ? '<i class="stagchip">' + o.state + '</i>' : '') + '<i class="gtile"></i><img class="fig" src="' + o.fig + '" alt=""' + (o.flip ? ' style="transform:scaleX(-1)"' : '') + ' decoding="async">' +
      '<i class="gshadow"></i>' + dmg + '<i class="spark"></i></div>' +
      ((o.topName !== undefined) ? '' : '<div class="unm">' + o.name + (o.sub ? ' <em>' + o.sub + '</em>' : '') + '</div>') +
      (o.tag ? '<div class="utag">' + o.tag + '</div>' : '') +
      '</div>';
  }

  /* ── 차례 줄 ──────────────────────────────────────── */
  function strip(B) {
    var chips = [];
    chips.push('<span class="chip me on" title="내 차례"><i class="mini"><img src="' + (window.heroFigUrl ? heroFigUrl() : 'img/btl/hero.png') + '" alt=""></i><b>나</b></span>');
    (B.allies || []).forEach(function (a, i) {
      var guest = a.kind === 'guest';
      var canAct = !guest && B.waiting && !B.done && a.hp > 0 && !a.acted;
      chips.push('<span class="chip ally' + (a.hp <= 0 ? ' dead' : (a.acted ? ' done' : '')) + (guest ? ' guest' : '') + (canAct ? ' todo' : '') + '"' +
        (canAct ? ' onclick="A(\'allyAct\',' + i + ')" title="' + esc(a.name) + '의 차례"' : '') + '>' +
        '<i class="mini"><img src="' + allyFig(a, i) + '" alt=""></i><b>' + esc(a.name) + '</b>' +
        (guest && a.hp > 0 ? '<i class="auto">스스로</i>' : '') + '</span>');
    });
    (B.foes || [B.foe]).forEach(function (f, i) {
      var on = B.target === i;
      chips.push('<span class="chip foe' + (f.hp <= 0 ? ' dead' : '') + (on && f.hp > 0 ? ' picked' : '') + '" onclick="A(\'btlTarget\',' + i + ')">' +
        '<i class="mini"><img src="' + monFig(f.art) + '" alt=""></i><b>' + esc(f.baseName || f.shortName || f.name) + '</b>' +
        (f.hp > 0 ? '<i class="cfhp"><s style="width:' + Math.round(f.hp / f.maxHp * 100) + '%"></s></i>' : '') + '</span>');
    });
    chips.push('<span class="chip round"><i class="mini rnd">↻</i><b>새 수</b></span>');
    return '<div class="tstrip"><span class="tlabel">차례</span>' + chips.join('<i class="tsep">›</i>') + '</div>';
  }

  /* ── 내 정보 카드 ─────────────────────────────────── */
  function card(B) {
    var e = eff();
    var armorMax = B.armorMax || 1;
    var hpMax1 = hpMax();
    var spirit = Math.round(100 - (G.fatigue || 0));
    var pips = '';
    var pn = Math.max(0, Math.min(5, Math.round(spirit / 20)));
    for (var i = 0; i < 5; i++) pips += '<i class="pip' + (i < pn ? ' on' : '') + '"></i>';
    return '<div class="ucard">' +
      '<div class="uport"><img src="' + (window.heroFigUrl ? heroFigUrl() : 'img/btl/hero.png') + '" alt=""></div>' +
      '<div class="uinfo"><div class="urow"><b>' + esc(G.name) + '</b><span class="usub">' + G.level + '단계 · ' + esc(REG[G.place] ? REG[G.place].name : '') + '</span></div>' +
      '<div class="btlbar small"><i style="width:' + pct(B.armor / armorMax * 100) + '%"></i><span>방어구 ' + Math.max(0, Math.round(B.armor)) + ' / ' + Math.round(armorMax) + '</span></div>' +
      '<div class="btlbar small hp"><i style="width:' + pct(G.hp / hpMax1 * 100) + '%"></i><span>체력 ' + Math.max(0, Math.ceil(G.hp)) + ' / ' + hpMax1 + '</span></div></div>' +
      '<div class="uval"><span>기백</span><div class="pips">' + pips + '</div><span class="mp">마력 <b>' + Math.round(G.mp) + '</b></span></div>' +
      '</div>';
  }

  /* ── 명령 칸 ──────────────────────────────────────── */
  var IC = {
    sword: '<svg viewBox="0 0 24 24"><path d="M4 20l3-1 11-11 1-4-4 1L4 16z"/><path d="M3 21l3-3"/><path d="M13 5l6 6"/></svg>',
    scroll: '<svg viewBox="0 0 24 24"><path d="M6 4h11a2 2 0 012 2v13H8a2 2 0 01-2-2z"/><path d="M6 4a2 2 0 00-2 2v2h4"/><path d="M10 9h6M10 13h6M10 17h4"/></svg>',
    spark: '<svg viewBox="0 0 24 24"><path d="M12 2l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><path d="M18 16l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/></svg>',
    shield: '<svg viewBox="0 0 24 24"><path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',
    bag: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 016 0v2"/></svg>',
    eye: '<svg viewBox="0 0 24 24"><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/></svg>',
    flag: '<svg viewBox="0 0 24 24"><path d="M6 21V4"/><path d="M6 5h11l-2 4 2 4H6z"/></svg>',
    chain: '<svg viewBox="0 0 24 24"><path d="M8 12a4 4 0 014-4h2"/><path d="M16 12a4 4 0 01-4 4h-2"/><path d="M10 8L8 6M14 16l2 2"/></svg>',
    hour: '<svg viewBox="0 0 24 24"><path d="M7 3h10M7 21h10"/><path d="M8 3v3c0 2 4 4 4 6s-4 4-4 6v3M16 3v3c0 2-4 4-4 6s4 4 4 6v3"/></svg>'
  };
  function tiles(B, canCapture) {
    var t = [];
    t.push({ k: 1, ic: IC.sword, n: '공격', c: 'ember', fn: "A('bAttack')", d: '무기로 때린다 · 방어구부터 깎는다' });
    t.push({ k: 2, ic: IC.scroll, n: '비술', fn: "A('bSkill')", d: '마력을 써서 비술을 편다' });
    t.push({ k: 3, ic: IC.spark, n: '마법', fn: "A('openSpellbook',1)", d: '주문서를 펼친다' });
    t.push({ k: 4, ic: IC.shield, n: '방어', fn: "A('bGuard')", d: '몸을 낮춰 받아낸다 · 마력 +5' });
    t.push({ k: 5, ic: IC.bag, n: '가방', fn: "A('bItem')", d: '전투 중에 쓸 것을 꺼낸다' });
    if (B.foe.heads > 1) t.push({ k: 6, ic: IC.eye, n: '머리', fn: "A('headStrike')", d: '머리를 노린다' });
    else if (B.foe.elemWeak && B.foe.elemWeak.length) t.push({ k: 6, ic: IC.eye, n: '약점', fn: "A('weakPrompt')", d: '약한 곳을 노린다 · ' + B.foe.elemWeak.join('·') });
    else t.push({ k: 6, ic: IC.eye, n: '살피기', fn: "A('btlLog')", d: '지난 일을 다시 본다' });
    if (canCapture) t.push({ k: 7, ic: IC.chain, n: '포박', c: 'ember', fn: "A('bCapture')", d: '비틀거리는 것을 사로잡는다 · 몬스터·짐승·사람 모두' });
    else if (B.foe.hp <= B.foe.maxHp * .55) t.push({ k: 7, ic: IC.chain, n: '포박', fn: "A('bCaptureHint')", d: '체력을 더 떨어뜨리거나 비틀거리게 만들면 사로잡을 수 있다' });
    else t.push({ k: 7, ic: IC.flag, n: '도망', fn: "A('bFlee')", d: '싸움을 피한다' });
    var h = t.map(function (x) {
      return '<button class="tile' + (x.c ? ' ' + x.c : '') + '" data-k="' + x.k + '" data-d="' + esc(x.d) + '" onclick="' + x.fn + '">' +
        '<i class="tic">' + x.ic + '</i><b>' + x.n + '</b><s>' + x.k + '</s></button>';
    }).join('');
    h += '<button class="tile hour" data-k="8" data-d="이번 수를 쉰다 · 기백이 조금 돌아온다" onclick="A(\'btlWait\')"><i class="tic">' + IC.hour + '</i><b>한 수<br>쉰다</b><s>8</s></button>';
    return h;
  }

  /* ── 결과 판 ──────────────────────────────────────── */
  function resultPanel(B) {
    var won = !B.lost && (window.aliveFoes ? !aliveFoes().length : (B.foe.hp <= 0)) && G.hp > 0;
    if (B.lost || G.hp <= 0) {
      var p = B.penalty || {};
      var rows = [];
      if (p.gold) rows.push('<div><span>빼앗긴 금화</span><b>-\u00a0' + p.gold + '</b></div>');
      if (p.items && p.items.length) rows.push('<div><span>떨어뜨린 짐</span><b>' + p.items.join(' · ') + '</b></div>');
      var injs = (window.V34 && V34.injFacts) ? V34.injFacts() : [];
      rows.push('<div><span>부상</span><b>' + (injs.length ? injs.map(function (x) { return x.part + '의 ' + x.kind; }).join(' · ') : '큰 상처 없음') + '</b></div>');
      rows.push('<div><span>기력</span><b>' + Math.round(p.fatigue != null ? p.fatigue : (G.fatigue || 0)) + ' / 100 · 푹 쉬어야 한다</b></div>');
      rows.push('<div><span>남은 체력</span><b>' + Math.round(G.hp) + ' / ' + hpMax() + '</b></div>');
      return '<div class="bres"><div class="bressheet lose"><h3>쓰러졌다</h3>' +
        '<p class="bl">정신을 차렸을 때는 싸움이 끝나 있었다. 누군가 나를 질질 끌어 옮겼다.</p>' +
        '<div class="brows">' + rows.join('') + '</div>' +
        '<div class="small" style="margin-top:8px">금화와 짐을 잃었고 부상을 입었다. 여관에서 자거나 치유소에서 치료하면 풀린다.</div>' +
        '<div class="bacts"><button class="btn gold" onclick="A(\'bEnd\')">마을로 돌아간다</button>' +
        '<button class="btn ghost" onclick="A(\'bEnd\')">진지에서 깨어난다</button></div></div></div>';
    }
    if (!won) return '';
    var it = (B.reward.items || []).map(function (x) { return itemName(x[0]) + ' ×' + x[1]; }).join(' · ');
    var party = 1 + (B.allies || []).filter(function (a) { return a.hp > 0; }).length;
    return '<div class="bres"><div class="bressheet win">' +
      '<h3>싸움에서 이겼다</h3>' +
      '<div class="brows"><div><span>경험</span><b>' + B.reward.exp + '</b></div>' +
      '<div><span>금화</span><b>' + B.reward.gold + '</b></div>' +
      '<div><span>살아남은 사람</span><b>' + party + '명</b></div></div>' +
      (it ? '<div class="bloot"><span>전리품</span> <b>' + it + '</b></div>' : '') +
      '<div class="bacts"><button class="btn" onclick="A(\'repairAll\')">모두 수리 (15)</button>' +
      '<button class="btn gold" onclick="A(\'bEnd\')">계속하기</button></div></div></div>';
  }

  /* ── 표적 줄: 적을 직접 골라 때린다 ────────────────── */
  /* 적 이름표는 따로 한 층에 얹어, 앞에 선 적 몸에 가리지 않게 한다 */
  function foeTags(B, NF, slotsN) {
    if (NF.length < 2) return '';
    return '<div class="bfoetags">' + NF.map(function (f, i) {
      var sl = slotsN[i] || [72, 20, .8];
      var on = B.target === i;
      return '<button class="bfoetag' + (on ? ' on' : '') + (f.hp <= 0 ? ' dead' : '') + '" style="left:' + sl[0] + '%;bottom:calc(' + sl[1] + '% + var(--hF) * ' + sl[2] + ' + 22px)" onclick="A(\'btlTarget\',' + i + ')">' +
        esc(f.shortName || f.name) + ' <em>' + f.lv + '단계</em>' + (f.hp <= 0 ? ' <s>쓰러짐</s>' : '') + '</button>';
    }).join('') + '</div>';
  }

  function targetRow(B) {
    if (!B.foes || B.foes.length < 2) return '';
    return '<div class="btarget"><span class="tlabel">표적</span>' +
      B.foes.map(function (f, i) {
        return '<button class="tchip' + (B.target === i ? ' on' : '') + (f.hp <= 0 ? ' dead' : '') + '" onclick="A(\'btlTarget\',' + i + ')">' +
          '<img src="' + monFig(f.art) + '" alt=""><span><b>' + esc(f.shortName || f.name) + '</b><i>' + f.lv + '단계 · ' + Math.max(0, Math.round(f.hp)) + '</i></span></button>';
      }).join('') + '</div>';
  }
  ACT.btlTarget = function (i) {
    var B = UI.battle; if (!B || !B.foes) return;
    var f = B.foes[i]; if (!f) return;
    if (f.hp <= 0) { toast('그 적은 이미 쓰러졌다'); return; }
    B.target = i;
    toast(josa(f.name, '을') + ' 노린다 · ' + f.lv + '단계 · 체력 ' + Math.max(0, Math.round(f.hp)) + '/' + Math.round(f.maxHp));
    render();
  };

  /* ── 화면 ─────────────────────────────────────────── */
  function renderW(sc) {
    var B = UI.battle;
    if (!B) { go('region'); return; }
    var f = (window.foeNow ? foeNow() : B.foe) || B.foe;
    if (B.done) B.waiting = 0;
    if (B.armorMax === undefined) { var e0 = eff(); B.armorMax = Math.max(6, Math.round((e0.def || 0) * 2 + 4)); if (B.armor === undefined) B.armor = B.armorMax; }
    if (!B.slot) B.slot = '가운데';

    /* 포박: 지금 고른 적이 체력이 바닥이거나 기진맥진(비틀거림)하면 잡을 수 있다 */
    var staggered = !!(f.stagger > 0);
    var canCapture = !B.done && f.hp > 0 && (
      (f.hp <= f.maxHp * 0.32 || staggered) && (f.capturable !== false || f.hp <= f.maxHp * 0.12)
    );
    var pos = { '앞': 'p1', '가운데': 'p2', '뒤': 'p3' }[B.slot] || 'p2';
    var slots = '';
    if (!B.deployed && !B.done) {
      slots = '<div class="dslots">' +
        ['앞', '가운데', '뒤'].map(function (s, i) {
          var b = s === '앞' ? '공격 +15%' : s === '뒤' ? '방어 +3' : '균형';
          return '<button class="dslot s' + (i + 1) + (B.slot === s ? ' on' : '') + '" title="' + s + ' · ' + b + '" onclick="A(\'btlDeploy\',\'' + s + '\')"><span class="dtile"><b>' + s.charAt(0) + '</b></span></button>';
        }).join('') + '</div>' +
        '<div class="dhint">전투 전 배치 · <b>' + B.slot + '</b>(' + (B.slot === '앞' ? '공격 +15%' : B.slot === '뒤' ? '방어 +3' : '균형') + ')에 섰다 · 다른 자리를 누르면 옮긴다</div>';
    }

    var heroLeft = { '앞': 48, '가운데': 40, '뒤': 32 }[B.slot] || 40;
    var allies = (B.allies || []).map(function (a, i) {
      var ap = [
        { dx: -10, dy: 16, sc: .70 },
        { dx: -19, dy: 21, sc: .64 },
        { dx: -27, dy: 26, sc: .66 }
      ][i] || { dx: -9 - i * 6, dy: 20 + i * 4, sc: .62 };
      return unitHtml({
        fig: allyFig(a, i), name: esc(a.name), flip: a.kind === 'beast', down: a.hp <= 0, topName: esc(a.name),
        hp: a.hp, maxHp: a.maxHp, armor: 0, armorMax: 0, fxWho: 'ally', fxName: a.name,
        pos: 'left:' + Math.max(9, heroLeft + ap.dx) + '%;bottom:' + ap.dy + '%;--h:calc(var(--hA)*' + ap.sc + ')',
        sub: a.kind === 'beast' ? '짐승' : a.kind === 'slave' ? '노예' : ''
      });
    }).join('');

    var foeFx = fxFor('foe');
    var heroFx = fxFor('hero');
    var foeSwing = !!(heroFx && heroFx.k === 'foe');
    var heroSwing = !!(foeFx && foeFx.k !== 'foe');
    /* 적 여럿: 저마다 자리를 잡고 따로 선다 */
    var NF = B.foes || [B.foe];
    var slotsN = NF.length === 1 ? [[74, 21, 1]] : NF.length === 2 ? [[70, 16, .95], [88, 29, .9]] :
      NF.length === 3 ? [[68, 13, .9], [88, 24, .86], [68, 35, .84]] :
        [[66, 12, .86], [88, 20, .84], [66, 28, .82], [88, 36, .8]];
    var foeUnits = NF.map(function (f, i) {
      var sl = slotsN[i] || [72 + (i % 3) * 6, 12 + i * 4, .8];
      var on = (B.target === i);
      return unitHtml({
        foe: 1, idx: i, fig: monFig(f.art), name: esc(f.shortName || f.name), hp: f.hp, maxHp: f.maxHp,
        armor: f.armor, armorMax: f.armorMax, fxWho: 'foe', fxName: f.uid || f.name,
        down: f.hp <= 0, next: !B.done && f.next && f.hp > 0, target: on && f.hp > 0 && !B.done,
        topName: (NF.length > 1 ? '' : undefined),
        pos: 'left:' + sl[0] + '%;bottom:' + sl[1] + '%;--h:calc(var(--hF)*' + sl[2] + ')',
        sub: f.lv + '단계', swing: foeSwing,
        state: (f.stagger > 0 ? '기진맥진' : (f.hp > 0 && f.hp <= f.maxHp * .32 ? '숨이 차오른다' : '')),
        tag: (NF.length > 1 ? '' : (f.hp <= 0 ? '쓰러짐' : (on && f.next ? '다음 수 · ' + f.next.n : '')))
      });
    });
    var foeUnit = foeUnits.join('');

    var heroUnit = unitHtml({
      fig: (window.heroFigUrl ? heroFigUrl() : 'img/btl/hero.png'), name: esc(G.name), me: 1, hp: G.hp, maxHp: hpMax(),
      armor: B.armor, armorMax: B.armorMax, fxWho: 'hero',
      pos: 'left:' + heroLeft + '%;bottom:12%;--h:calc(var(--hA)*1.08)', swing: heroSwing
    });
    var lastLog = (B.log && B.log.length) ? esc(B.log[B.log.length - 1].t) : '';
    var morale = moraleOf(B);
    var art = bgArt(B);
    var pre = !B.deployed && !B.done;
    if (!B.deployed) UI.btlStartedAt = null;
    else if (!UI.btlStartedAt) UI.btlStartedAt = Date.now();
    var justStarted = UI.btlStartedAt && (Date.now() - UI.btlStartedAt < 900);

    sc.innerHTML = '<div class="battle btl2 t-' + timeKey() + ' w-' + (WX[G.weather] || 'clear') + (B.done ? ' done' : '') + (B.deployed ? ' deployed' : ' prebattle') + (busy() ? ' busy' : '') + (B.waiting ? ' waiting' : '') + (justStarted ? ' start' : '') + (NF.length > 1 ? ' multi' : '') + '">' +
      '<div class="btltop"><span class="btname">' + esc(G.name) + ' · ' + G.level + '단계</span>' +
      '<span class="alive a">아군 <b>' + (1 + (B.allies || []).filter(function (a) { return a.hp > 0; }).length) + '</b></span>' +
      '<span class="btmorale"><i style="width:' + morale + '%"></i><b class="m1" style="left:52%"></b><b class="m2" style="left:78%"></b></span>' +
      '<span class="alive e">적 <b>' + (window.aliveFoes ? aliveFoes().length : (B.foe.hp > 0 ? 1 : 0)) + '</b></span>' +
      '<span class="btgold">금화 ' + num(G.gold) + '</span></div>' +
      '<div class="btlfield"><div class="btlfieldin">' +
      bgLayer(art) +
      '<div class="bunits">' + foeUnit + heroUnit + allies + '</div>' +
      foeTags(B, NF, slotsN) +

      slots +
      '<div class="bturn">' + (B.done ? '싸움 끝' : (B._guestBusy ? '지원 아군이 스스로 싸운다' : (B.waiting && !B.waitingSoft ? '동료 차례 · 누구를 움직일까' : '내 차례 · ' + (B.round || 1) + '번째 수'))) + '</div>' +
      '<div class="bevchip">' + (B.ev ? '<b>' + esc(B.ev.n) + '</b> ' + (B.ev.cd <= 1 ? '이번 수' : B.ev.cd + '수 뒤') : '') + '</div>' +
      '</div></div>' +
      '<div class="btlpanel">' +
      strip(B) +
      (B.done ? '' : card(B)) +
      (B.done ? '' : targetRow(B)) +
      '<div class="hline"><span class="hl" id="btlhelp">' + (lastLog || '기술에 손을 올리면 설명이 나온다') + '</span>' +
      '<button class="hlog" onclick="A(\'btlLog\')">일지</button></div>' +
      '<div class="hgrid">' + (B.done ? '' : tiles(B, canCapture)) + '</div>' +
      '</div>' +
      resultPanel(B) +
      '</div>';

    // 머리 위 막대가 줄어드는 것을 눈으로 보게 한다
    var bars = sc.querySelectorAll('.btlbar.small i');
    var pv = UI.btlPrev || {};
    [['armor', B.armor / (B.armorMax || 1) * 100], ['hp', G.hp / hpMax() * 100]].forEach(function (x, i) {
      var el = bars[i]; if (!el) return;
      var from = pv[x[0]]; pv[x[0]] = x[1];
      if (from === undefined || Math.abs(from - x[1]) < .5) return;
      el.style.transition = 'none'; el.style.width = pct(from) + '%';
      requestAnimationFrame(function () { el.style.transition = 'width .42s ease-out'; el.style.width = pct(x[1]) + '%'; });
    });
    UI.btlPrev = pv;
    if (FX && Date.now() - FX.at > 1200) FX = null;
    keyBind();
  }

  /* ── 입력 ─────────────────────────────────────────── */
  var bound = false;
  function keyBind() {
    var hg = document.querySelector('.btl2 .hgrid');
    if (!hg) return;
    Array.prototype.forEach.call(hg.querySelectorAll('.tile'), function (t) {
      var d = t.getAttribute('data-d'), h = document.getElementById('btlhelp');
      var show = function () { if (h && d) h.textContent = d; };
      t.addEventListener('mouseenter', show);
      t.addEventListener('focus', show);
      t.addEventListener('touchstart', show, { passive: true });
    });
  }
  function clickTile(k) {
    var t = document.querySelector('.btl2 .hgrid .tile[data-k="' + k + '"]');
    if (t) { t.click(); return true; }
    return false;
  }
  if (!window.__btlKeys) {
    window.__btlKeys = 1;
    document.addEventListener('keydown', function (ev) {
      if (!UI.battle || (UI.view !== 'battle' && UI.view !== 'hunt')) return;
      if (document.getElementById('modal') && document.getElementById('modal').innerHTML) return;
      var k = ev.key;
      if (/^[1-8]$/.test(k)) { if (clickTile(k)) ev.preventDefault(); return; }
      if (k === 'Enter') {
        if (UI.battle.done) { A('bEnd'); ev.preventDefault(); return; }
        if (clickTile(1)) ev.preventDefault();
      }
      if (k === 'Escape') { ev.preventDefault(); A('btlLog'); }
      if (k === ' ') { if (!UI.battle.done && clickTile(8)) ev.preventDefault(); }
    });
  }

  /* ── 때리는 사이를 벌려 준다 (한 번에 다 끝나지 않게) ── */
  var _enemyTurn = window.enemyTurn;
  /* 내 차례가 끝나면: 아직 움직이지 않은 동료가 있으면 기다리고,
     모두 움직였으면 상대 차례로 넘긴다. (동료는 저마다 한 번씩만 움직인다) */
  window.turnEnd = function () {
    var B = UI.battle;
    if (!B || B.done) return;
    /* 지원 아군 차례: 누르지 않아도 한 사람씩 스스로 싸우고 다음으로 넘어간다 */
    if (!B._guestBusy && guestWaiting().length) {
      B._guestBusy = 1;
      B.waiting = 0;
      try { render(); } catch (e) { }
      setTimeout(function () {
        B._guestBusy = 0;
        if (UI.battle !== B || B.done) return;
        try { guestActOnce(); } catch (e) { }
        if (window.aliveFoes && !aliveFoes().length) { try { winBattle(); } catch (e) { } return; }
        try { render(); } catch (e) { }
        window.turnEnd();
      }, 420);
      return;
    }
    if (B._guestBusy) return;
    var left = (B.allies || []).filter(function (a) { return a.hp > 0 && !a.acted && a.kind !== 'guest'; });
    if (left.length && !B._allActed) {
      if (!B.waiting) {
        B.waiting = 1; B.waitingSoft = 1;
        try { render(); } catch (e) { }
        setTimeout(function () { B.waitingSoft = 0; try { if (UI.battle === B) render(); } catch (e) { } }, 380);
      } else {
        try { render(); } catch (e) { }
      }
      return;
    }
    B.waiting = 0;
    if (window.aliveFoes ? !aliveFoes().length : B.foe.hp <= 0) { try { winBattle(); } catch (e) { } return; }
    if (B._pendingEnemy) return;
    B._pendingEnemy = 1;
    try { render(); } catch (e) { }
    setTimeout(function () {
      B._pendingEnemy = 0;
      try { _enemyTurn.call(window); } catch (e) { console.error(e); }
    }, 460);
  };
  window.turnEnd.__btl2 = 1;
  if (_enemyTurn && !_enemyTurn.__btl2) {
    window.enemyTurn = function () {
      var B = UI.battle;
      if (B && !B.done && !B._pendingFoe) {
        B._pendingFoe = 1;
        try { render(); } catch (e) { }
        setTimeout(function () {
          B._pendingFoe = 0;
          try { _enemyTurn.apply(null, []); } catch (e) { console.error(e); }
        }, 500);
        return;
      }
      return _enemyTurn.apply(null, arguments);
    };
    window.enemyTurn.__btl2 = 1;
  }

  /* ── 명령을 내리면 배치가 끝난다 (워테일즈와 같다) ── */
  function guard(fn) {
    return function (a, b) {
      var B = UI.battle;
      if (!B) return fn.call(this, a, b);
      if (B.done) return;
      if (busy()) { toast('아직 상대가 움직이는 중이다'); return; }
      if (B.waiting) { toast('동료의 차례다 · 동료를 누르거나 한 수 쉬어라'); return; }
      if (!B.deployed) B.deployed = 1;
      return fn.call(this, a, b);
    };
  }
  ['bAttack', 'bGuard', 'bItem', 'bSkill', 'bCast', 'bUseItem', 'bEnslave', 'bBind', 'bFlee', 'weakA', 'headStrike', 'allyAct'].forEach(function (n) {
    if (ACT[n] && !ACT[n].__btl2) { ACT[n] = guard(ACT[n]); ACT[n].__btl2 = 1; }
  });

  ACT.allyAct = function (i) {
    var B = UI.battle; if (!B || B.done) return;
    if (busy()) { toast('아직 상대가 움직이는 중이다'); return; }
    var a = (B.allies || [])[i];
    if (!a || a.hp <= 0) { toast('그 동료는 쓰러졌다'); return; }
    if (a.kind === 'guest') { toast(josa(a.name, '은') + ' 알아서 싸운다'); return; }
    if (a.acted) { toast('이번 수에 이미 움직였다'); return; }
    B.deployed = 1; a.acted = 1;
    var tf = (window.foeNow ? foeNow() : B.foe);
    var tnm = tf ? tf.name : '적';
    var d = Math.max(2, Math.round((a.atk || 6) * (0.9 + Math.random() * .2)));
    /* v59: 동료를 눌러 직접 싸울 때도 같은 재능(빠른 적응·치명적 일격·무기 전문가)이 붙는다 */
    if (window.V33 && V33.allyK) { try { d = Math.max(1, Math.round(d * V33.allyK(a))); } catch (e59) { } }
    if (window.hurtFoe) hurtFoe(d);
    if (window.pushLog) pushLog(josa(a.name, '이') + ' ' + josa(tnm, '을') + ' 공격했다 · ' + d + ' 피해', 'me');
    if (window.aliveFoes ? !aliveFoes().length : B.foe.hp <= 0) { if (window.winBattle) winBattle(); render(); return; }
    var left = (B.allies || []).filter(function (x) { return x.hp > 0 && !x.acted; });
    render();
    if (!left.length) { B._allActed = 1; turnEnd(); B._allActed = 0; }
  };
  ACT.btlWait = function () {
    var B = UI.battle; if (!B || B.done) return;
    if (busy()) { toast('아직 상대가 움직이는 중이다'); return; }
    B.deployed = 1;
    G.fatigue = clamp((G.fatigue || 0) - 8, 0, 100);
    try { healMp(6); } catch (e) { G.mp = Math.min(eff().mp, G.mp + 6); }
    (B.allies || []).forEach(function (a) { if (a.hp > 0) a.acted = 1; });
    pushLog('숨을 고른다. 기백이 돌아온다.', 'me');
    B._allActed = 1; turnEnd(); B._allActed = 0;
  };
  ACT.btlDeploy = function (slot) {
    var B = UI.battle; if (!B || B.done) return;
    B.slot = slot;
    if (slot === '앞') G.buff = { atk: Math.max(2, Math.round((eff().atk || 4) * .15)), def: 0, agi: 0 };
    else if (slot === '뒤') G.buff = { atk: 0, def: 3, agi: 0 };
    else G.buff = null;
    toast(slot + '줄에 섰다'); render();
  };
  ACT.btlStart = function () {
    var B = UI.battle; if (!B) return;
    B.deployed = 1; render();
  };
  ACT.repairAll = function () {
    var B = UI.battle; if (!B) return;
    if (G.gold < 15) { toast('금화가 모자란다'); return; }
    gold(-15); B.armor = B.armorMax;
    toast('방어구를 모두 수리했다'); render();
  };
  ACT.btlLog = function () {
    var B = UI.battle; if (!B) return;
    var rows = (B.log || []).slice(-24).map(function (x) { return '<p class="' + x.c + '">' + x.t + '</p>'; }).join('');
    modal('<h3>전투 일지</h3><div class="logbox tall">' + (rows || '<p>아직 없다</p>') + '</div>' +
      '<div class="small mt6">1~8 기술 · 엔터 공격 · 에스크로 일지</div>' +
      '<button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>');
  };

  /* pushLog 를 붙잡는다 */
  var _pushLog = window.pushLog;
  if (_pushLog && !_pushLog.__btl2) {
    window.pushLog = function (t, c) {
      try { noteFx(t, c); } catch (e) { }
      return _pushLog.apply(null, arguments);
    };
    window.pushLog.__btl2 = 1;
  }

  VIEWS.battle = renderW;
  window.btl2 = { monFig: monFig, allyFig: allyFig };
})();
