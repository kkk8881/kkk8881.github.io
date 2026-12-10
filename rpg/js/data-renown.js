/* ── 명성: 소문의 발자국 · 공적 가로채기 · 덮기와 되찾기 ───────── */
(function () {
  var SPREAD = { '수도': 3, '항구': 2.4, '교역로': 1.9, '마을': 1, '산골': 0.45, '변경': 0.35, '섬': 0.6 };
  var REGIONS = ['마을', '항구', '왕도', '골짜기', '광산촌', '변경', '섬'];
  function regionKind(r) {
    if (r === 'capital') return '수도';
    if (r === 'port' || r === 'coast') return '항구';
    if (r === 'village' || r === 'domain') return '마을';
    if (r === 'canyon' || r === 'peaks' || r === 'mine') return '산골';
    if (r === 'border') return '변경';
    return '교역로';
  }
  function spreadMul() {
    var m = 1;
    if (G.flags && G.flags.festival) m *= 1.5;
    if (window.simInit && G.sim && G.sim.bigDay === G.day) m *= 1.3;
    if (G.weather === '눈') m *= 0.7;
    return m;
  }
  window.renownInit = function () {
    if (!G.deed) G.deed = [];
    if (!G.renown) G.renown = {};
    return G.deed;
  };
  window.renownOf = function (region) { renownInit(); return G.renown[region] || 0; };
  window.doDeed = function (text, weight, opt) {
    renownInit(); opt = opt || {};
    var here = opt.region || G.place;
    var kind = regionKind(here);
    var base = SPREAD[kind] || 1;
    var spread = {}, step = [];
    REGIONS.forEach(function (r) {
      if (chance(.18)) return; // 어떤 곳에는 닿지 않는다
      var mul = r === regionKind(here) ? base : base * (SPREAD[r] || 1) * .55;
      var d = Math.max(1, Math.round((1 + rnd(9)) / (mul * spreadMul())));
      if (r !== regionKind(here) && chance(.3)) d += rnd(6);
      spread[r] = G.day + d;
      step.push({ region: r, due: G.day + d });
    });
    var deed = { id: 'd' + (G.deed.length + 1), text: text, day: G.day, where: here, kind: kind, weight: weight || 1, spread: spread, step: step, reached: {}, covered: null, restored: 0 };
    G.deed.push(deed);
    if (G.deed.length > 60) G.deed.shift();
    return deed;
  };
  window.deedReach = function (deed) {
    var out = {};
    for (var r in deed.spread) if (deed.reached[r]) out[r] = deed.spread[r];
    return out;
  };
  window.renownDay = function () {
    renownInit();
    var fresh = [];
    G.deed.forEach(function (d) {
      if (d.covered && !d.restored) return;
      for (var r in d.spread) {
        if (d.reached[r]) continue;
        if (d.spread[r] <= G.day) {
          d.reached[r] = G.day;
          G.renown[r] = (G.renown[r] || 0) + Math.round((d.weight || 1) * 2);
          fresh.push({ deed: d, region: r });
        }
      }
    });
    if (fresh.length) {
      G.deedNews = fresh.map(function (f) { return f.region + '에 ' + (f.deed.covered ? '다른 이야기가' : '내 이야기가') + ' 퍼졌다'; });
    }
    return fresh;
  };
  /* 공적을 덮는 자 */
  var COVER_METHODS = ['소문을 반대로 퍼뜨린다', '증인을 매수한다', '기록을 고친다', '노래를 자기 것으로 만든다', '나를 가둔다'];
  window.coverDeed = function (deedId, byName, method) {
    renownInit();
    var d = G.deed.filter(function (x) { return x.id === deedId; })[0];
    if (!d) return { ok: false, msg: '그런 공적이 없다' };
    var m = method || pick(COVER_METHODS);
    d.covered = { by: byName, method: m, day: G.day };
    d.stealerGain = 4 + (d.weight || 1) * 2;
    var region = d.where;
    G.renown[region] = Math.max(0, (G.renown[region] || 0) - (d.weight || 1) * 2);
    if (!G.stealLog) G.stealLog = [];
    G.stealLog.push({ day: G.day, deed: d.id, by: byName, method: m });
    return { ok: true, msg: byName + '이(가) ' + m + ' … 공이 그의 것이 되었다', method: m };
  };
  window.findCover = function () {
    renownInit();
    var covered = G.deed.filter(function (d) { return d.covered && !d.restored; });
    if (!covered.length) {
      // 모르고 지나갈 수도 있다: 절반은 알려 준다
      if (chance(.4)) return { known: false, msg: '요즘 이상하게 상이 내게 오지 않는다' };
      return { known: false, msg: '아직 아무것도 모른다' };
    }
    return { known: true, list: covered };
  };
  window.exposeCover = function (deedId, how) {
    renownInit();
    var d = G.deed.filter(function (x) { return x.id === deedId; })[0];
    if (!d || !d.covered) return { ok: false, msg: '덮인 공적이 아니다' };
    var chanceOk = { '증인': .7, '문서': .65, '노래': .75, '결투': .55, '고발': .5, '거래': .8, '복수': .4 }[how] || .5;
    if (G.rep && G.rep.왕도) chanceOk += Math.min(.15, G.rep.왕도 / 500);
    if (chance(chanceOk)) {
      d.restored = G.day;
      d.covered = null;
      var r = d.where;
      G.renown[r] = (G.renown[r] || 0) + (d.weight || 1) * 3;
      queueRumor(d.text + ' · 그 공은 사실 그의 것이었다', Math.max(2, d.weight || 1), { from: '노래' });
      return { ok: true, msg: '공을 되찾았다 · ' + r + '의 명성이 돌아왔다', chance: chanceOk };
    }
    // 실패하면 모함
    if (chance(.5)) {
      G.renown[d.where] = Math.max(0, (G.renown[d.where] || 0) - 4);
      d.smeared = 1;
      return { ok: false, msg: '되찾기에 실패했고, 도리어 모함을 받았다', chance: chanceOk };
    }
    return { ok: false, msg: '되찾지 못했다', chance: chanceOk };
  };
  /* NPC끼리 공을 가로채 원수가 된다 */
  window.npcSteal = function () {
    livingInit();
    var list = Object.keys(G.live.npc).map(function (id) { return G.live.npc[id]; }).filter(function (n) { return !n.gone; });
    if (list.length < 2) return null;
    var a = pick(list), b = pick(list);
    if (a.id === b.id) return null;
    a.rel[b.id] = '원수'; b.rel[a.id] = '원수';
    a.mood = clamp(a.mood + 5, 5, 95); b.mood = clamp(b.mood - 8, 5, 95);
    b.mem.push({ day: G.day, what: a.name + '이(가) 내 공을 가로챘다' });
    return { a: a.name, b: b.name };
  };
  window.renownFacts = function () {
    renownInit();
    return {
      deeds: G.deed.length,
      covered: G.deed.filter(function (d) { return d.covered && !d.restored; }).length,
      restored: G.deed.filter(function (d) { return d.restored; }).length,
      renown: G.renown
    };
  };
  ACT.deedList = function () {
    renownInit();
    modal('<h3>내가 세운 일</h3>' + (G.deed.length ? G.deed.slice(-8).reverse().map(function (d) {
      var reach = Object.keys(d.reached || {}).length;
      return '<div class="card"><h3>' + esc(d.text) + '</h3><div class="small">' + d.day + '일째 · ' + d.kind + ' · 닿은 곳 ' + reach + '곳' + (d.covered ? ' · 덮였다(' + d.covered.by + ')' : '') + (d.restored ? ' · 되찾았다' : '') + '</div>' +
        (d.covered && !d.restored ? '<button class="btn sm mt6" onclick="closeModal();A(\'exposePrompt\',\'' + d.id + '\')">되찾는다</button>' : '') + '</div>';
    }).join('') : '<div class="empty">아직 세운 일이 없다</div>') + '<button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>');
  };
  ACT.exposePrompt = function (id) {
    modal('<h3>어떻게 되찾겠는가</h3>' + ['증인', '문서', '노래', '결투', '고발', '거래', '복수'].map(function (h) {
      return '<button class="btn wide mt6" onclick="closeModal();var r=exposeCover(\'' + id + '\',\'' + h + '\');toast(r.msg);render()">' + h + '로 되찾는다</button>';
    }).join('') + '<button class="btn ghost wide mt10" onclick="closeModal()">그만두기</button>');
  };
})();
