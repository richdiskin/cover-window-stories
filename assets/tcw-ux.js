/* The Cover Window stories: UX upgrades (staged 2026-12-27).
   Reading progress bar, back-to-top pill, search page (Pagefind), podcast player width state. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----- Reading progress + back to top ----- */
  var bar = doc.createElement('div');
  bar.className = 'tcw-progress';
  bar.setAttribute('aria-hidden', 'true');
  var fill = doc.createElement('span');
  bar.appendChild(fill);

  var top = doc.createElement('button');
  top.type = 'button';
  top.className = 'tcw-top';
  top.setAttribute('aria-label', 'Back to top');
  top.innerHTML = '<span class="tcw-top-ic" aria-hidden="true">\u2191</span><span>Top</span>';
  top.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    var focusTarget = doc.querySelector('.mast a, .wm');
    if (focusTarget) { try { focusTarget.focus({ preventScroll: true }); } catch (e) { focusTarget.focus(); } }
  });

  function mount() {
    doc.body.appendChild(bar);
    doc.body.appendChild(top);
    update();
  }

  var ticking = false;
  function update() {
    ticking = false;
    var y = window.scrollY || root.scrollTop || 0;
    var max = Math.max(0, root.scrollHeight - window.innerHeight);
    var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    fill.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    var on = y > 450;
    top.classList.toggle('is-on', on);
    if (on) top.removeAttribute('tabindex'); else top.setAttribute('tabindex', '-1');
    top.setAttribute('aria-hidden', on ? 'false' : 'true');
  }
  function onScroll() { if (!ticking) { ticking = true; window.requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', mount); else mount();

  /* ----- Podcasts: mark the tile whose player is open (runs after /podcast/grid.js toggles it) ----- */
  function syncPlayers() {
    doc.querySelectorAll('.pod-grid > .pod-tile').forEach(function (tile) {
      var panel = tile.querySelector('.pod-player');
      tile.classList.toggle('tcw-pod-open', !!panel && !panel.hidden);
    });
  }
  if (doc.querySelector('.pod-grid')) {
    var start = function () {
      syncPlayers();
      doc.addEventListener('click', function (e) {
        if (e.target && e.target.closest && e.target.closest('.pod-banner')) setTimeout(syncPlayers, 0);
      });
    };
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
  }

  /* ----- Search page ----- */
  var form = doc.getElementById('tcw-search-form');
  if (!form) return;
  var input = doc.getElementById('tcw-search-input');
  var clearBtn = doc.getElementById('tcw-search-clear');
  var status = doc.getElementById('tcw-search-status');
  var list = doc.getElementById('tcw-results');
  var moreWrap = doc.getElementById('tcw-search-more');
  var moreBtn = moreWrap ? moreWrap.querySelector('button') : null;
  var hints = doc.getElementById('tcw-search-hints');
  var PAGE = 20;
  var pagefind = null, loading = null;
  var current = [], shown = 0, seq = 0, lastQuery = '';

  var SECTIONS = [
    [/^\/nba\//, 'NBA'], [/^\/college-basketball\//, 'College Basketball'], [/^\/nhl\//, 'NHL'],
    [/^\/ufc\//, 'UFC'], [/^\/mlb\//, 'MLB Baseball'], [/^\/baseball\//, 'Baseball'],
    [/^\/nfl\/articles\//, 'NFL team recaps'], [/^\/college\/articles\//, 'College team recaps'],
    [/^\/nfl\//, 'NFL'], [/^\/college\//, 'College Football'], [/^\/podcasts?\//, 'Podcasts'],
    [/^\/about\//, 'About'], [/^\/$/, 'Home']
  ];
  function sectionOf(url) {
    var path = url.replace(/^https?:\/\/[^/]+/, '').split('#')[0].split('?')[0];
    for (var i = 0; i < SECTIONS.length; i++) if (SECTIONS[i][0].test(path)) return SECTIONS[i][1];
    return 'The Cover Window';
  }
  function load() {
    if (pagefind) return Promise.resolve(pagefind);
    if (!loading) {
      loading = import('/pagefind/pagefind.js').then(function (m) { pagefind = m; return m; });
    }
    return loading;
  }
  function setStatus(t) { status.textContent = t; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function safeExcerpt(html) {
    // Pagefind excerpts contain only <mark> tags; strip anything else.
    return String(html || '').replace(/<(?!\/?mark\b)[^>]*>/gi, '');
  }
  function renderMore() {
    var end = Math.min(current.length, shown + PAGE);
    var jobs = [];
    for (var i = shown; i < end; i++) jobs.push(current[i].data());
    var startAt = shown;
    shown = end;
    return Promise.all(jobs).then(function (items) {
      var html = items.map(function (d) {
        var title = (d.meta && d.meta.title) ? d.meta.title : d.url;
        title = title.replace(/\s*\|\s*The Cover Window\s*$/, '');
        return '<li class="tcw-result"><span class="tcw-result-sec">' + esc(sectionOf(d.url)) + '</span>' +
          '<h2><a href="' + esc(d.url) + '">' + esc(title) + '</a></h2>' +
          '<p>' + safeExcerpt(d.excerpt) + '</p></li>';
      }).join('');
      list.insertAdjacentHTML('beforeend', html);
      if (moreWrap) moreWrap.hidden = shown >= current.length;
    });
  }
  /* Multi-word queries: pages that contain the exact phrase move ahead of loose word matches. */
  async function preferPhrase(results, q) {
    var phrase = q.toLowerCase().replace(/\s+/g, ' ');
    var n = Math.min(results.length, 30);
    var head = results.slice(0, n);
    try {
      var data = await Promise.all(head.map(function (r) { return r.data(); }));
      var hit = [], miss = [];
      data.forEach(function (d, i) {
        var hay = (((d.meta && d.meta.title) || '') + ' ' + (d.content || '')).toLowerCase().replace(/\s+/g, ' ');
        (hay.indexOf(phrase) !== -1 ? hit : miss).push(head[i]);
      });
      return hit.concat(miss, results.slice(n));
    } catch (e) { return results; }
  }
  function run(q, push) {
    q = (q || '').trim();
    lastQuery = q;
    clearBtn.hidden = !input.value;
    if (hints) hints.hidden = !!q;
    var my = ++seq;
    if (push) {
      var u = new URL(location.href);
      if (q) u.searchParams.set('q', q); else u.searchParams.delete('q');
      history.replaceState(null, '', u.pathname + u.search);
    }
    list.innerHTML = '';
    current = []; shown = 0;
    if (moreWrap) moreWrap.hidden = true;
    if (!q) { setStatus(''); return; }
    setStatus('Searching\u2026');
    load().then(function (pf) {
      return pf.debouncedSearch ? pf.debouncedSearch(q, {}, 120) : pf.search(q);
    }).then(function (res) {
      if (my !== seq || res === null) return;
      current = res.results || [];
      var ranked = (/\s/.test(q) && current.length > 1) ? preferPhrase(current, q) : Promise.resolve(current);
      return ranked.then(function (r) {
      if (my !== seq) return;
      current = r;
      if (!current.length) { setStatus('No stories found for \u201c' + q + '\u201d. Try a team, player, or sport.'); return; }
      setStatus(current.length + (current.length === 1 ? ' result' : ' results') + ' for \u201c' + q + '\u201d');
      return renderMore();
      });
    }).catch(function () {
      if (my !== seq) return;
      setStatus('Search is not available right now. Please try again in a moment.');
    });
  }
  var timer = null;
  input.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(function () { run(input.value, true); }, 90);
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(timer); run(input.value, true); input.blur(); });
  clearBtn.addEventListener('click', function () { input.value = ''; run('', true); input.focus(); });
  if (moreBtn) moreBtn.addEventListener('click', function () { renderMore(); });
  if (hints) hints.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-q]');
    if (!b) return;
    input.value = b.getAttribute('data-q');
    run(input.value, true);
  });
  var initial = new URL(location.href).searchParams.get('q') || '';
  if (initial) input.value = initial;
  load().catch(function () {});
  run(initial, false);
  if (!initial && window.matchMedia && window.matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });
})();
