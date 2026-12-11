/* ── 자료 불러오기(지연) · 확장 manifest ─────────────────── */
(function () {
  window.STORY_FILE = {
    b1: 'story/act2.js', b2: 'story/act2.js',
    l1: '', l2: 'story/lord2.js', w1: '', w2: 'story/wander2.js',
    s1: '', s2: '', s3: 'story/soldier2.js', t1: 'story/taesu2.js', p_: 'story/taesu2.js',
    f1: '', f2: 'story/final2.js', en: '', hm: 'story/home.js', jb: 'story/jobs.js',
    rv: 'story/revisit.js', sq: '', ow: 'story/outlaw.js', lo: 'story/loveend.js'
  };
  var loading = {};
  function fileOf(id) {
    var k = id.slice(0, 2);
    if (STORY_FILE[k]) return STORY_FILE[k];
    if (id.indexOf('end_') === 0) return '';
    if (id.indexOf('love_end') === 0) return 'story/loveend.js';
    if (id.indexOf('ow_') === 0) return 'story/outlaw.js';
    if (id.indexOf('jb_') === 0) return 'story/jobs.js';
    if (id.indexOf('hm_') === 0) return 'story/home.js';
    return '';
  }
  window.loadStoryFile = function (file, cb) {
    if (!file) { if (cb) cb(false); return; }
    if (loading[file]) { if (loading[file].q) loading[file].q.push(cb); return; }
    loading[file] = { q: [cb], ok: false };
    var s = document.createElement('script');
    s.src = file; s.async = true;
    s.onload = function () { loading[file].ok = true; (loading[file].q || []).forEach(function (f) { if (f) f(true); }); };
    s.onerror = function () { (loading[file].q || []).forEach(function (f) { if (f) f(false); }); };
    document.head.appendChild(s);
  };
  var _enter = enterStory;
  enterStory = function (id, opts) {
    if (STORY[id]) { _enter(id, opts); return; }
    var f = fileOf(id);
    if (!f) { toast('이야기를 찾지 못했다'); return; }
    var sc = document.getElementById('screen');
    if (sc) sc.innerHTML = '<div class="pad"><div class="loading">이야기를 불러오는 중…</div></div>';
    loadStoryFile(f, function (ok) {
      if (STORY[id]) _enter(id, opts);
      else { toast('이야기를 불러오지 못했다'); if (sc) sc.innerHTML = '<div class="pad"><div class="empty">이야기를 불러오지 못했다. 새로 고쳐 보자.</div></div>'; }
    });
  };
  /* 자료 목록(확장용) */
  window.DATA_MANIFEST = window.DATA_MANIFEST || { data: [], story: [] };
  window.registerData = function (kind, name, obj) {
    if (kind === 'story') DATA_MANIFEST.story.push(name);
    else DATA_MANIFEST.data.push(name);
  };
  /* 키보드 */
  document.addEventListener('keydown', function (e) {
    if (!G) return;
    if (e.key >= '1' && e.key <= '9' && UI.view === 'story') {
      var n = curNode(); if (!n) return;
      var ch = storyChoices(n); if (!ch) return;
      var i = +e.key - 1;
      if (ch[i] && cond(ch[i].if)) { A('choose', n.id, i); e.preventDefault(); }
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (UI.view === 'story') {
        var n2 = curNode(); if (!n2) return;
        var lines = storyLines(n2);
        if ((UI.lineIdx || 0) + 1 < lines.length) { A('nextLine'); e.preventDefault(); }
        else if (!storyChoices(n2)) { A('advanceStory', n2.id); e.preventDefault(); }
      }
    }
  });
})();
