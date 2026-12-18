/* ── 내 모습 꾸미기 │ 얼굴·머리·몸·옷·장비 ─────────────────
   고른 모습은 캐릭터 창(앞·뒤·옆), 마을 지도 위, 전투 화면에
   똑같이 나타난다. 값은 저장되고 처음 모습으로 되돌릴 수 있다. */
(function () {
  'use strict';

  var SKIN = [['살구', '#e8c9a0'], ['밀', '#dcbb92'], ['구릿빛', '#c99a6a'], ['잿빛', '#b9a894'], ['창백', '#f0dcc4']];
  var HAIR = [['검정', '#241c18'], ['진갈색', '#3a2a20'], ['밤색', '#5a3a24'], ['붉은밤', '#7a3a24'], ['잿빛', '#8a8478'], ['백발', '#d8d2c4'], ['금빛', '#c9a45a']];
  var CLOTH = [['남색', '#3f5070'], ['자주', '#6a3a52'], ['초록', '#46603f'], ['갈색', '#6a4a30'], ['잿빛', '#5a5a62'], ['붉은', '#7a3a32'], ['크림', '#c9b48a']];
  var CAPEC = [['검은', '#2c2622'], ['붉은', '#7a3a32'], ['남색', '#3a4a68'], ['초록', '#3f5840'], ['잿빛', '#6a6a70']];
  var OPT = {
    face: [['둥근', '둥근'], ['긴', '긴'], ['각진', '각진']],
    eye: [['보통', '보통'], ['큰', '큰'], ['가는', '가는'], ['날카로운', '날카']],
    brow: [['보통', '보통'], ['짙은', '짙은'], ['가는', '가는'], ['치켜올린', '치켜']],
    nose: [['보통', '보통'], ['오뚝', '오뚝'], ['낮은', '낮은']],
    mouth: [['보통', '보통'], ['웃음', '웃음'], ['다문', '다문']],
    beard: [['없음', '없음'], ['콧수염', '콧'], ['턱수염', '턱'], ['온수염', '온']],
    hairStyle: [['짧은', '짧은'], ['긴', '긴'], ['묶은', '묶은'], ['상투', '상투'], ['민머리', '민머리']],
    build: [['보통', '보통'], ['마른', '마른'], ['넓은', '넓은']],
    height: [['작은', '작은'], ['보통', '보통'], ['큰', '큰']],
    cloth: [['평민복', '평민복'], ['가죽', '가죽'], ['사슬', '사슬'], ['판금', '판금'], ['비단', '비단']],
    cape: [['없음', '없음'], ['짧은', '짧은'], ['긴', '긴']],
    helm: [['없음', '없음'], ['가죽모자', '가죽모자'], ['투구', '투구'], ['뚜껑', '뚜껑']],
    weapon: [['검', '검'], ['장검', '장검'], ['창', '창'], ['활', '활'], ['지팡이', '지팡이'], ['도끼', '도끼'], ['없음', '없음']],
    shield: [['없음', '없음'], ['나무 방패', '나무'], ['강철 방패', '강철']],
    jewelry: [['없음', '없음'], ['목걸이', '목걸이'], ['반지', '반지'], ['둘 다', '둘다']]
  };
  function def() {
    return {
      skin: '#e8c9a0', hair: '#3a2a20', hairStyle: '짧은', face: '둥근', eye: '보통', brow: '보통',
      nose: '보통', mouth: '보통', beard: '없음', build: '보통', height: '보통',
      cloth: '평민복', clothColor: '#3f5070', cape: '없음', capeColor: '#7a3a32',
      helm: '없음', weapon: '검', shield: '없음', jewelry: '없음'
    };
  }
  window.LOOK_OPT = OPT; window.LOOK_SKIN = SKIN; window.LOOK_HAIR = HAIR; window.LOOK_CLOTH = CLOTH; window.LOOK_CAPE = CAPEC;
  window.lookDef = def;
  window.lookGet = function () {
    if (!G) return def();
    if (!G.look) G.look = def();
    var d = def();
    for (var k in d) if (G.look[k] === undefined) G.look[k] = d[k];
    return G.look;
  };

  function k() { return window.TMK; }
  function sh(c, v) { return k() ? k().shade(c, v) : c; }
  function r1(n) { return Math.round(n * 10) / 10; }
  function P(a) { var s = []; for (var i = 0; i < a.length; i += 2) s.push(r1(a[i]) + ',' + r1(a[i + 1])); return s.join(' '); }
  function R(x, y, w, h, f, o, rx) { return '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '"' + (rx ? ' rx="' + rx + '"' : '') + ' fill="' + f + '"' + (o ? ' ' + o : '') + '/>'; }
  function C(cx, cy, r, f, o) { return '<circle cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + r1(r) + '" fill="' + f + '"' + (o ? ' ' + o : '') + '/>'; }
  function E(cx, cy, rx, ry, f, o) { return '<ellipse cx="' + r1(cx) + '" cy="' + r1(cy) + '" rx="' + r1(rx) + '" ry="' + r1(ry) + '" fill="' + f + '"' + (o ? ' ' + o : '') + '/>'; }
  function PG(a, f, o) { return '<polygon points="' + P(a) + '" fill="' + f + '"' + (o ? ' ' + o : '') + '/>'; }
  function PL(d, f, st, sw, o) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (st ? ' stroke="' + st + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round"' : '') + (o ? ' ' + o : '') + '/>'; }
  function LN(x1, y1, x2, y2, st, sw, o) { return '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" stroke="' + st + '" stroke-width="' + sw + '" stroke-linecap="round"' + (o ? ' ' + o : '') + '/>'; }

  /* 옛 도형 사람 그림은 없앴다. 이제 캐릭터는 붓그림 전신(img/btl/hero.png · img/map/char-hero.jpg)으로 보여 준다. */
  window.lookFigure = function () { return ''; };

  /* 지도 위 작은 모습: 전투·들판과 같은 붓그림 전신 */
  function mini(L) {
    return '<image href="' + (window.heroFigUrl ? heroFigUrl() : 'img/btl/hero.png') + '" x="-6" y="-19" width="12" height="19" preserveAspectRatio="xMidYMax meet"/>';
  }
  window.lookMini = mini;

  /* 마을 지도 위 걷는 내 모습 */
  var walkArt = function (x, y) {
    var T = G.tw || {}, dir = T.dir || 's';
    var flip = dir === 'w' ? -1 : 1;
    var s = '<g id="tmMeG" class="twsprite" data-dir="' + dir + '" transform="translate(' + r1(x) + ',' + r1(y) + ')">';
    s += '<ellipse class="twsh" cx="0" cy="1.4" rx="7.4" ry="2.6" fill="rgba(0,0,0,.46)"/>';
    s += '<g class="twbody">' + (flip < 0 ? '<g transform="scale(-1,1)">' + mini({}) + '</g>' : mini({})) + '</g>';
    s += '</g>';
    return s;
  };
  window.tmWalkFigure = walkArt;

  /* ── 꾸미기 화면 ──────────────────────────── */
  var TAB = '얼굴';
  function swatch(list, cur, act, label) {
    return '<div class="swrow">' + list.map(function (c) {
      var on = c[1] === cur;
      return '<button class="sw' + (on ? ' on' : '') + '" onclick="' + act + '(\'' + c[1] + '\')" aria-label="' + esc(c[0]) + '"><i style="background:' + c[1] + '"></i><span>' + c[0] + '</span></button>';
    }).join('') + '</div>';
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function opts(list, cur, act, cols) {
    /* act 가 A('lkSet','cape' 처럼 인자 중간에서 끝나면 쉼표로 잇는다.
       예전에는 A('lkSet','cape'('짧은')) 꼴이 돼 선택이 전부 무반응이었다. */
    var joiner = /'$/.test(act) ? ',' : '(';
    return '<div class="optrow' + (cols ? ' c' + cols : '') + '">' + list.map(function (o) {
      return '<button class="opt' + (o[1] === cur ? ' on' : '') + '" onclick="' + act + joiner + '\'' + o[1] + '\')">' + o[0] + '</button>';
    }).join('') + '</div>';
  }
  function lookLine(L) {
    var c = OPT.cloth.filter(function (x) { return x[1] === L.cloth; })[0];
    var w = OPT.weapon.filter(function (x) { return x[1] === L.weapon; })[0];
    var hm = OPT.helm.filter(function (x) { return x[1] === L.helm; })[0];
    var cp = OPT.cape.filter(function (x) { return x[1] === L.cape; })[0];
    return (c ? c[0] : '옷') + ' · ' + (window.colorName ? colorName(L.clothColor) : '제 빛') + '빛 · ' +
      (w ? w[0] : '맨손') + ' · ' + (hm ? hm[0] : '맨머리') + (cp && cp[1] !== '없음' ? ' · ' + cp[1] + ' 망토' : '');
  }
  function renderLook(sc) {
    if (!G) { go('title'); return; }
    var L = lookGet();
    var T = UI.lkTab || TAB;
    if (G.monster) {
      sc.innerHTML = '<div class="pad" style="padding-bottom:4px"><div class="actline">내 모습 꾸미기</div>' +
        '<h2 style="font-size:21px;color:var(--gold3);margin-top:2px">' + esc(G.name) + '</h2>' +
        '<div class="small">몬스터로 살 때는 사람의 옷차림 대신 몸을 고친다.</div></div>' +
        '<div class="lkwrap"><div class="mnbig"><img src="' + (window.figUrl ? figUrl(G.monster.art) : 'img/btl/goblin.png') + '" alt="" decoding="async"></div>' +
        '<div class="small" style="text-align:center">몬스터 · ' + esc(G.monster.n) + '</div></div>' +
        '<div class="pad"><button class="btn gold wide" onclick="UI.v29Browse=0;go(\'monsterlook\')">몸을 고친다 (18가지)</button>' +
        '<button class="btn ghost wide mt6" onclick="go(\'hero\')">캐릭터 창으로</button></div>';
      return;
    }
    var h = '<div class="pad" style="padding-bottom:4px"><div class="actline">내 모습 꾸미기</div>' +
      '<h2 style="font-size:21px;color:var(--gold3);margin-top:2px">' + esc(G.name) + '</h2>' +
      '<div class="small">고른 모습은 캐릭터 창·마을 지도·들판·전투에 그대로 나타난다.</div></div>' +
      '<div class="lkwrap"><div class="heroart"><img src="img/map/char-hero.jpg" alt="" decoding="async"><i></i></div>' +
      '<div class="cvwear">' + esc(lookLine(L)) + '</div></div>' +
      '<div class="pad"><div class="tabrow">' + ['얼굴', '머리', '몸', '옷', '장비'].map(function (t) {
        return '<button class="pill ' + (T === t ? 'gold' : '') + '" onclick="UI.lkTab=\'' + t + '\';render()">' + t + '</button>';
      }).join('') + '</div>';
    if (T === '얼굴') {
      h += sect('얼굴형', opts(OPT.face, L.face, 'A(\'lkSet\',\'face\''));
      h += sect('눈', opts(OPT.eye, L.eye, 'A(\'lkSet\',\'eye\''));
      h += sect('눈썹', opts(OPT.brow, L.brow, 'A(\'lkSet\',\'brow\''));
      h += sect('코', opts(OPT.nose, L.nose, 'A(\'lkSet\',\'nose\''));
      h += sect('입', opts(OPT.mouth, L.mouth, 'A(\'lkSet\',\'mouth\''));
      h += sect('수염', opts(OPT.beard, L.beard, 'A(\'lkSet\',\'beard\''));
      h += sect('피부색', swatch(SKIN, L.skin, 'ACT.lkSkin'));
    } else if (T === '머리') {
      h += sect('머리 모양', opts(OPT.hairStyle, L.hairStyle, 'A(\'lkSet\',\'hairStyle\''));
      h += sect('머리색', swatch(HAIR, L.hair, 'ACT.lkHair'));
    } else if (T === '몸') {
      h += sect('몸집', opts(OPT.build, L.build, 'A(\'lkSet\',\'build\''));
      h += sect('키', opts(OPT.height, L.height, 'A(\'lkSet\',\'height\''));
    } else if (T === '옷') {
      h += sect('옷', opts(OPT.cloth, L.cloth, 'A(\'lkSet\',\'cloth\''));
      h += sect('옷색', swatch(CLOTH, L.clothColor, 'ACT.lkCloth'));
      h += sect('망토', opts(OPT.cape, L.cape, 'A(\'lkSet\',\'cape\''));
      h += sect('망토색', swatch(CAPEC, L.capeColor, 'ACT.lkCape'));
    } else {
      h += sect('머리에', opts(OPT.helm, L.helm, 'A(\'lkSet\',\'helm\''));
      h += sect('무기', opts(OPT.weapon, L.weapon, 'A(\'lkSet\',\'weapon\''));
      h += sect('방패', opts(OPT.shield, L.shield, 'A(\'lkSet\',\'shield\''));
      h += sect('장신구', opts(OPT.jewelry, L.jewelry, 'A(\'lkSet\',\'jewelry\''));
    }
    if (UI.newPath) {
      h += '<button class="btn gold wide mt10" onclick="A(\'crBackFromLook\')">이 모습으로 시작한다</button>' +
        '<button class="btn ghost wide mt6" onclick="A(\'crBackFromLook\')">돌아간다</button></div>';
    } else {
      h += '<div class="grid2 mt10"><button class="btn" onclick="go(\'hero\')">캐릭터 창으로</button>' +
        '<button class="btn ghost" onclick="A(\'lkReset\')">처음 모습으로</button></div>' +
        '<button class="btn ghost wide mt6" onclick="A(\'lkSave\')">이 모습으로 정한다</button></div>';
    }
    sc.innerHTML = h;
    TAB = T;
  }
  function sect(t, body) { return '<div class="sechead"><span>' + t + '</span></div>' + body; }
  VIEWS.look = renderLook;
  ACT.lkSet = function (k, v) { lookGet()[k] = v; render(); };
  ACT.lkSkin = function (v) { lookGet().skin = v; render(); };
  ACT.lkHair = function (v) { lookGet().hair = v; render(); };
  ACT.lkCloth = function (v) { lookGet().clothColor = v; render(); };
  ACT.lkCape = function (v) { lookGet().capeColor = v; render(); };
  ACT.lkTurn = function (d) { UI.lkDir = ((UI.lkDir || 0) + d + 4) % 4; render(); };
  ACT.lkReset = function () {
    G.look = def(); autoSave();
    toast('처음 모습으로 되돌렸다'); render();
  };
  ACT.lkSave = function () { autoSave(); toast('이 모습으로 정했다'); };
})();
