/* The Cover Window podcast player (self-hosted, no CDN). Modeled on the feature
   set of the MIT Shikwasa player: chapters, speed, +/-15 s, transcript, one episode at a time.
   Enhances the 6 Gambler new-sport intro cards and the Fanatic new-sports intro card on /podcasts/.
   The Nov 21 cards keep their existing player. */
(function () {
  'use strict';
  var SPEEDS = [1, 1.25, 1.5, 2];
  var GAMBLER_GRID = '.pod-grid-new';
  var ENHANCED_GRID = '.pod-grid-new, .pod-grid-fanatic';
  var OTHER_GRID = '.pod-grid:not(.pod-grid-new):not(.pod-grid-fanatic)';
  var EPS = {
    '01_nba_intro': 'NBA Intro',
    '02_college_basketball_intro': 'College Basketball Intro',
    '03_nhl_intro': 'NHL Intro with Dark Mark McCarthy',
    '04_ufc_intro': 'UFC Intro with Cobra Commander',
    '05_mlb_baseball_intro': 'MLB Baseball Intro',
    '06_mlb_robert_the_bruce_ford_prospects': "MLB Prospects with Robert 'The Bruce' Ford",
    '07_fanatic_new_sports_intro': 'New Sports Intro: NBA, College Basketball, NHL, UFC, MLB Baseball'
  };
  function assetBase(tile) {
    var src = tile.getAttribute('data-audio') || '';
    return src.slice(0, src.lastIndexOf('/') + 1);
  }
  function showName(tile) {
    return (tile.getAttribute('data-audio') || '').indexOf('/podcast/fanatic/') === 0 ? 'The Fanatic Podcast' : 'The Gambler Podcast';
  }

  function fmt(t) {
    if (!isFinite(t) || t < 0) t = 0;
    t = Math.floor(t);
    var m = Math.floor(t / 60), s = t % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function parseVtt(text) {
    var cues = [], blocks = text.replace(/\r/g, '').split(/\n\n+/), speaker = '';
    function secs(s) {
      var p = s.trim().split(':').map(parseFloat);
      return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1];
    }
    blocks.forEach(function (b) {
      var lines = b.split('\n').filter(Boolean);
      var i = lines.findIndex(function (l) { return l.indexOf('-->') > -1; });
      if (i < 0) return;
      var t = lines[i].split('-->');
      var body = lines.slice(i + 1).join(' ');
      var m = body.match(/^<v\s+([^>]+)>/);
      if (m) { speaker = m[1].trim(); body = body.replace(/^<v\s+[^>]+>/, ''); }
      body = body.replace(/<[^>]+>/g, '').trim();
      if (body) cues.push({ start: secs(t[0]), end: secs(t[1].trim().split(' ')[0]), speaker: speaker, text: body });
    });
    return cues;
  }

  var players = [];

  function pauseOthers(except) {
    players.forEach(function (p) { if (p.audio !== except && !p.audio.paused) p.audio.pause(); });
    document.querySelectorAll('.pod-tile audio, .pod-tile video').forEach(function (m) {
      if (m !== except && !m.paused) { try { m.pause(); } catch (e) {} }
    });
  }

  function build(tile) {
    var id = (tile.getAttribute('data-audio') || '').split('/').pop().replace(/\.mp3$/, '');
    if (!EPS[id]) return;
    var panel = tile.querySelector('.pod-player');
    if (!panel || panel.querySelector('.tcw-pp')) return;
    var oldVideo = panel.querySelector('video');
    var poster = oldVideo ? oldVideo.getAttribute('poster') : '';

    var audio = document.createElement('audio');
    audio.preload = 'metadata';
    audio.src = tile.getAttribute('data-audio');
    audio.setAttribute('data-tcw-player', id);

    var pp = el('div', 'tcw-pp');
    pp.setAttribute('data-episode', id);

    var head = el('div', 'tcw-pp-head');
    if (poster) {
      var img = el('img', 'tcw-pp-art');
      img.src = poster; img.alt = ''; img.width = 96; img.height = 96; img.loading = 'lazy';
      head.appendChild(img);
    }
    var ht = el('div', 'tcw-pp-ht');
    ht.appendChild(el('p', 'tcw-pp-kicker', showName(tile)));
    ht.appendChild(el('p', 'tcw-pp-title', EPS[id]));
    var now = el('p', 'tcw-pp-now', '');
    ht.appendChild(now);
    head.appendChild(ht);
    pp.appendChild(head);

    var seekRow = el('div', 'tcw-pp-seekrow');
    var cur = el('span', 'tcw-pp-time', '0:00');
    var seek = el('input', 'tcw-pp-seek');
    seek.type = 'range'; seek.min = '0'; seek.max = '1000'; seek.value = '0'; seek.step = '1';
    seek.setAttribute('aria-label', 'Seek ' + EPS[id]);
    var dur = el('span', 'tcw-pp-time', '0:00');
    seekRow.appendChild(cur); seekRow.appendChild(seek); seekRow.appendChild(dur);
    pp.appendChild(seekRow);

    var ctl = el('div', 'tcw-pp-controls');
    var back = el('button', 'tcw-pp-btn tcw-pp-skip', '\u221215');
    back.type = 'button'; back.setAttribute('aria-label', 'Back 15 seconds');
    var play = el('button', 'tcw-pp-btn tcw-pp-play', 'Play');
    play.type = 'button'; play.setAttribute('aria-label', 'Play ' + EPS[id]);
    var fwd = el('button', 'tcw-pp-btn tcw-pp-skip', '+15');
    fwd.type = 'button'; fwd.setAttribute('aria-label', 'Forward 15 seconds');
    var speed = el('button', 'tcw-pp-btn tcw-pp-speed', '1\u00d7');
    speed.type = 'button'; speed.setAttribute('aria-label', 'Playback speed 1x. Tap to change.');
    ctl.appendChild(back); ctl.appendChild(play); ctl.appendChild(fwd); ctl.appendChild(speed);
    pp.appendChild(ctl);

    var tabs = el('div', 'tcw-pp-tabs');
    var chBtn = el('button', 'tcw-pp-tab', 'Chapters');
    chBtn.type = 'button'; chBtn.setAttribute('aria-expanded', 'false');
    var trBtn = el('button', 'tcw-pp-tab', 'Transcript');
    trBtn.type = 'button'; trBtn.setAttribute('aria-expanded', 'false');
    tabs.appendChild(chBtn); tabs.appendChild(trBtn);
    pp.appendChild(tabs);

    var chList = el('ol', 'tcw-pp-chapters');
    chList.hidden = true;
    pp.appendChild(chList);
    var trBox = el('div', 'tcw-pp-transcript');
    trBox.hidden = true;
    trBox.setAttribute('tabindex', '0');
    trBox.setAttribute('aria-label', 'Transcript');
    pp.appendChild(trBox);

    if (oldVideo) oldVideo.remove();
    tile.__panel = panel;
    panel.insertBefore(pp, panel.firstChild);
    panel.appendChild(audio);

    var chapters = [], cues = [], cueEls = [], activeCue = -1, speedIdx = 0, trLoaded = false;

    fetch(assetBase(tile) + id + '.chapters.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.chapters) return;
      chapters = j.chapters;
      chapters.forEach(function (c, i) {
        var li = el('li');
        var b = el('button', 'tcw-pp-chapter');
        b.type = 'button';
        b.appendChild(el('span', 'tcw-pp-ch-time', fmt(c.startTime)));
        b.appendChild(el('span', 'tcw-pp-ch-title', c.title));
        b.addEventListener('click', function () {
          audio.currentTime = c.startTime;
          updateChapter();
          audio.play().catch(function () {});
        });
        li.appendChild(b);
        chList.appendChild(li);
      });
    }).catch(function () {});

    function loadTranscript() {
      if (trLoaded) return;
      trLoaded = true;
      trBox.textContent = 'Loading transcript\u2026';
      fetch(assetBase(tile) + id + '.vtt').then(function (r) { if (!r.ok) throw new Error('vtt'); return r.text(); }).then(function (t) {
        cues = parseVtt(t);
        trBox.textContent = '';
        var lastSpeaker = '';
        cues.forEach(function (c, i) {
          if (c.speaker && c.speaker !== lastSpeaker) {
            trBox.appendChild(el('p', 'tcw-pp-tr-speaker', c.speaker));
            lastSpeaker = c.speaker;
          }
          var b = el('button', 'tcw-pp-tr-cue', c.text);
          b.type = 'button';
          b.addEventListener('click', function () { audio.currentTime = c.start + 0.01; audio.play().catch(function () {}); });
          trBox.appendChild(b);
          cueEls.push(b);
        });
      }).catch(function () { trBox.textContent = 'Transcript unavailable.'; trLoaded = false; });
    }

    function updateChapter() {
      if (!chapters.length) return;
      var t = audio.currentTime, idx = 0;
      chapters.forEach(function (c, i) { if (t + 0.05 >= c.startTime) idx = i; });
      now.textContent = chapters[idx].title;
      Array.prototype.forEach.call(chList.querySelectorAll('.tcw-pp-chapter'), function (b, i) {
        b.classList.toggle('is-active', i === idx);
        if (i === idx) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      });
    }
    function updateCue() {
      if (!cueEls.length) return;
      var t = audio.currentTime, idx = -1;
      for (var i = 0; i < cues.length; i++) { if (t >= cues[i].start && t < cues[i].end + 0.3) idx = i; }
      if (idx === activeCue) return;
      if (activeCue > -1 && cueEls[activeCue]) cueEls[activeCue].classList.remove('is-active');
      activeCue = idx;
      if (idx > -1) {
        cueEls[idx].classList.add('is-active');
        if (!trBox.hidden) {
          var top = cueEls[idx].offsetTop - trBox.clientHeight / 2;
          trBox.scrollTop = Math.max(0, top);
        }
      }
    }
    function updateSeek() {
      var d = audio.duration;
      if (isFinite(d) && d > 0) {
        seek.value = String(Math.round(audio.currentTime / d * 1000));
        dur.textContent = fmt(d);
        seek.style.setProperty('--pct', (audio.currentTime / d * 100).toFixed(2) + '%');
      }
      cur.textContent = fmt(audio.currentTime);
    }

    play.addEventListener('click', function () {
      if (audio.paused) audio.play().catch(function () {}); else audio.pause();
    });
    back.addEventListener('click', function () { audio.currentTime = Math.max(0, audio.currentTime - 15); });
    fwd.addEventListener('click', function () {
      var d = isFinite(audio.duration) ? audio.duration : Infinity;
      audio.currentTime = Math.min(d, audio.currentTime + 15);
    });
    speed.addEventListener('click', function () {
      speedIdx = (speedIdx + 1) % SPEEDS.length;
      audio.playbackRate = SPEEDS[speedIdx];
      speed.textContent = SPEEDS[speedIdx] + '\u00d7';
      speed.setAttribute('aria-label', 'Playback speed ' + SPEEDS[speedIdx] + 'x. Tap to change.');
    });
    seek.addEventListener('input', function () {
      var d = audio.duration;
      if (isFinite(d) && d > 0) audio.currentTime = Number(seek.value) / 1000 * d;
    });
    chBtn.addEventListener('click', function () {
      chList.hidden = !chList.hidden;
      chBtn.setAttribute('aria-expanded', String(!chList.hidden));
      chBtn.classList.toggle('is-open', !chList.hidden);
    });
    trBtn.addEventListener('click', function () {
      loadTranscript();
      trBox.hidden = !trBox.hidden;
      trBtn.setAttribute('aria-expanded', String(!trBox.hidden));
      trBtn.classList.toggle('is-open', !trBox.hidden);
    });
    audio.addEventListener('play', function () {
      pauseOthers(audio);
      play.textContent = 'Pause';
      play.setAttribute('aria-label', 'Pause ' + EPS[id]);
      pp.classList.add('is-playing');
    });
    audio.addEventListener('pause', function () {
      play.textContent = 'Play';
      play.setAttribute('aria-label', 'Play ' + EPS[id]);
      pp.classList.remove('is-playing');
    });
    audio.addEventListener('loadedmetadata', function () { updateSeek(); updateChapter(); });
    audio.addEventListener('timeupdate', function () { updateSeek(); updateChapter(); updateCue(); });
    audio.addEventListener('seeked', function () { updateSeek(); updateChapter(); updateCue(); });

    players.push({ audio: audio, tile: tile, panel: panel });
    tile.classList.add('tcw-pp-tile');
  }

  // One full-width dock per enhanced grid (Fanatic section and Gambler new-sports section).
  function getDock(tile) {
    var grid = tile.closest('.pod-grid');
    if (grid.__dock) return grid.__dock;
    var dock = el('div', 'tcw-pp-dock');
    dock.hidden = true;
    // Keep the Fanatic dock above the Fanatic coverage links line.
    var after = grid.nextSibling;
    grid.parentNode.insertBefore(dock, after);
    grid.__dock = dock;
    return dock;
  }
  function hideEmptyDocks() {
    document.querySelectorAll('.tcw-pp-dock').forEach(function (d) {
      if (!d.querySelector('.pod-player')) d.hidden = true;
    });
  }
  function setOpen(tile, open) {
    var panel = tile.__panel;
    var d = getDock(tile);
    tile.classList.toggle('tcw-pp-open', open);
    if (open) {
      // Move the panel into a full-width dock under the grid so the cards keep their places.
      if (!panel.__home) {
        panel.__home = document.createComment('tcw-pp-home');
        panel.parentNode.insertBefore(panel.__home, panel);
      }
      d.appendChild(panel);
      d.hidden = false;
    } else {
      if (panel.__home && panel.__home.parentNode) panel.__home.parentNode.insertBefore(panel, panel.__home.nextSibling);
      hideEmptyDocks();
    }
  }

  function init() {
    var tiles = Array.prototype.slice.call(document.querySelectorAll('.pod-grid-new .pod-tile.pod-new, .pod-grid-fanatic .pod-tile.pod-new'));
    tiles.forEach(build);

    // Banner click: open this episode full width, close the others (capture phase runs before grid.js).
    document.addEventListener('click', function (ev) {
      var btn = ev.target.closest && ev.target.closest('.pod-grid-new .pod-banner, .pod-grid-fanatic .pod-banner');
      if (!btn) return;
      var tile = btn.closest('.pod-tile');
      if (!tile.classList.contains('tcw-pp-tile')) return;
      ev.preventDefault();
      ev.stopPropagation();
      var panel = tile.__panel;
      var opening = panel.hidden;
      tiles.forEach(function (other) {
        if (other === tile) return;
        var p = other.__panel;
        if (p && !p.hidden) {
          p.hidden = true;
          setOpen(other, false);
          var a = p.querySelector('audio');
          if (a) { try { a.pause(); } catch (e) {} }
          var b = other.querySelector('.pod-banner');
          if (b) b.setAttribute('aria-expanded', 'false');
        }
      });
      // close any open Nov 21 player too
      document.querySelectorAll(OTHER_GRID.split(', ').map(function (g) { return g + ' .pod-player'; }).join(', ')).forEach(function (p) {
        if (!p.hidden) {
          p.hidden = true;
          p.querySelectorAll('audio,video').forEach(function (m) { try { m.pause(); } catch (e) {} });
          var b = p.closest('.pod-tile') && p.closest('.pod-tile').querySelector('.pod-banner');
          if (b) b.setAttribute('aria-expanded', 'false');
        }
      });
      panel.hidden = !opening;
      setOpen(tile, opening);
      btn.setAttribute('aria-expanded', opening ? 'true' : 'false');
      if (opening) {
        var audio = panel.querySelector('audio');
        if (audio) audio.play().catch(function () {});
        getDock(tile).scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }, true);

    // Only one player open at a time: close and hide the docked new-sport player
    // whenever a Nov 21 Game Day card opens or starts playing.
    function closeDockedPlayers() {
      tiles.forEach(function (tile) {
        var p = tile.__panel;
        if (!p) return;
        var a = p.querySelector('audio');
        if (a && !a.paused) { try { a.pause(); } catch (e) {} }
        if (!p.hidden) {
          p.hidden = true;
          setOpen(tile, false);
          var b = tile.querySelector('.pod-banner');
          if (b) b.setAttribute('aria-expanded', 'false');
        }
      });
      hideEmptyDocks();
    }
    document.addEventListener('click', function (ev) {
      var btn = ev.target.closest && ev.target.closest(OTHER_GRID.split(', ').map(function (g) { return g + ' .pod-banner'; }).join(', '));
      if (!btn) return;
      // Runs before grid.js toggles the Nov 21 panel; close the dock either way.
      closeDockedPlayers();
    }, true);
    document.querySelectorAll(OTHER_GRID.split(', ').map(function (g) { return g + ' audio, ' + g + ' video'; }).join(', ')).forEach(function (m) {
      m.addEventListener('play', function () { closeDockedPlayers(); pauseOthers(m); });
    });

    // Deep link: /podcasts/#podcast-gambler-03-nhl-intro opens that episode without autoplay.
    if (location.hash) {
      var target = document.getElementById(location.hash.slice(1));
      if (target && target.classList.contains('tcw-pp-tile')) {
        var b = target.querySelector('.pod-banner');
        var p = target.querySelector('.pod-player');
        if (b && p && p.hidden) {
          b.click();
          var a = p.querySelector('audio');
          if (a) a.pause();
        }
      }
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
