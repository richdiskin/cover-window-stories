/* The Cover Window home page (www.thecoverwindow.com): "Latest slate" hydrate.
   Hosted at https://stories.thecoverwindow.com/assets/tcw-home.js and loaded by the Squarespace home Code block,
   so fixes ship with the stories site and need no Squarespace paste.
   Week and slate come only from the live feed (games.json, nfl/games.json) and the live stories sitemap
   (sitemap index + every child sitemap). Nothing here names a week or date.
   Fail-safe: if anything fails or is slow, each slate shows plain links to the current week page and the hub,
   never a "Loading" line. */
(function(){
  var root = document.getElementById("tcw-home");
  if (!root) return;
  var FEED = "https://raw.githubusercontent.com/richdiskin/cover-window-data/main/";
  var STORIES = "https://stories.thecoverwindow.com";
  var MONTHS = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
  function $(id){ return document.getElementById("tcw-" + id); }

  // Reader-facing school names. Feed data, slugs and link destinations stay unchanged.
  // UCLA, UCF, UTSA and Ole Miss are approved display names.
  var SCHOOL_NAMES = {
      "SMU": "Southern Methodist",
      "USC": "Southern California",
      "BYU": "Brigham Young",
      "LSU": "Louisiana State",
      "FAU": "Florida Atlantic",
      "USF": "South Florida",
      "UNC": "North Carolina",
      "CMU": "Central Michigan",
      "UNLV": "Nevada-Las Vegas",
      "TCU": "Texas Christian",
      "UTEP": "Texas-El Paso",
      "FIU": "Florida International",
      "UAB": "Alabama-Birmingham",
      "NIU": "Northern Illinois",
      "ECU": "East Carolina",
      "MTSU": "Middle Tennessee",
      "NMSU": "New Mexico State",
      "WKU": "Western Kentucky",
      "ODU": "Old Dominion",
      "ULM": "Louisiana-Monroe",
      "UL Monroe": "Louisiana-Monroe",
      "UMass": "Massachusetts",
      "UConn": "Connecticut",
      "NC State": "North Carolina State",
      "N.C. State": "North Carolina State",
      "NCSU": "North Carolina State",
      "FSU": "Florida State",
      "NDSU": "North Dakota State",
      "JMU": "James Madison",
      "SJSU": "San José State",
      "SDSU": "San Diego State",
      "UVA": "Virginia",
      "Pitt": "Pittsburgh",
      "William H. Pitt": "William H. Pitt",
      "App State": "Appalachian State",
      "Southern Miss": "Southern Mississippi",
      "Miami (OH)": "Miami (Ohio)",
      "Cal": "California",
      "Cal State": "California State",
      "Cal Poly": "California Polytechnic",
      "Sac State": "Sacramento State",
      "K-State": "Kansas State",
      "Jax State": "Jacksonville State",
      "Miss State": "Mississippi State",
      "BGSU": "Bowling Green",
      "Beats BG": "Beats Bowling Green",
      "WMU": "Western Michigan",
      "EMU": "Eastern Michigan",
      "VCU": "Virginia Commonwealth",
      "VMI": "Virginia Military Institute",
      "UIC": "Illinois-Chicago",
      "UAlbany": "University at Albany",
      "Seattle U": "Seattle University",
      "UNCG": "North Carolina-Greensboro",
      "UNC Greensboro": "North Carolina-Greensboro",
      "UNCW": "North Carolina-Wilmington",
      "UNC Wilmington": "North Carolina-Wilmington",
      "UNC Asheville": "North Carolina-Asheville",
      "UNCA": "North Carolina-Asheville",
      "UNC Charlotte": "North Carolina-Charlotte",
      "USM": "Southern Mississippi",
      "USU": "Utah State",
      "SHSU": "Sam Houston",
      "FGCU": "Florida Gulf Coast",
      "ETSU": "East Tennessee State",
      "NKU": "Northern Kentucky",
      "EKU": "Eastern Kentucky",
      "UMBC": "Maryland-Baltimore County",
      "UCSD": "California-San Diego",
      "UCSB": "California-Santa Barbara",
      "UC Irvine": "University of California, Irvine",
      "UC Riverside": "University of California, Riverside",
      "UC San Diego": "University of California, San Diego",
      "UC Santa Barbara": "University of California, Santa Barbara",
      "UC Davis": "University of California, Davis",
      "UT Arlington": "University of Texas at Arlington",
      "UT Martin": "University of Texas at Martin"
  };
  var SCHOOL_PATTERN = new RegExp("((?:https?://|www\\.)[^\\s<>\"']+|[^\\s<>\"']*/[^\\s<>\"']*|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,})|(?<![A-Za-z0-9_])(UC Santa Barbara|William H\\. Pitt|UNC Greensboro|UNC Wilmington|Southern Miss|UNC Asheville|UNC Charlotte|UC Riverside|UC San Diego|UT Arlington|Miami \\(OH\\)|Miss State|N\\.C\\. State|App State|Cal State|Jax State|Sac State|Seattle U|UC Irvine|UL Monroe|UT Martin|Beats BG|Cal Poly|NC State|UC Davis|K-State|UAlbany|UConn|UMass|BGSU|ETSU|FGCU|MTSU|NCSU|NDSU|NMSU|Pitt|SDSU|SHSU|SJSU|UCSB|UCSD|UMBC|UNCA|UNCG|UNCW|UNLV|UTEP|BYU|CMU|Cal|ECU|EKU|EMU|FAU|FIU|FSU|JMU|LSU|NIU|NKU|ODU|SMU|TCU|UAB|UIC|ULM|UNC|USC|USF|USM|USU|UVA|VCU|VMI|WKU|WMU)(?![A-Za-z0-9_])", "g");
  function expandSchoolNames(value){
    if (value == null) return value;
    return String(value).replace(SCHOOL_PATTERN, function(match, protectedText, school){
      return protectedText !== undefined ? match : SCHOOL_NAMES[school];
    });
  }

  function expandSchoolDisplay(container){
    if (!container) return;
    function skip(node){
      var parent = node.nodeType === 1 ? node : node.parentElement;
      return !parent || !!parent.closest("script,style,noscript,textarea,code,pre,[contenteditable=true]");
    }
    function fixText(node){
      if (skip(node)) return;
      var old = node.nodeValue, next = expandSchoolNames(old);
      if (old !== next) node.nodeValue = next;
    }
    function fixElement(node){
      if (skip(node)) return;
      ["alt","title","aria-label","data-t"].forEach(function(attr){
        if (!node.hasAttribute(attr)) return;
        var old = node.getAttribute(attr), next = expandSchoolNames(old);
        if (old !== next) node.setAttribute(attr,next);
      });
    }
    function scan(node){
      if (node.nodeType === 3){ fixText(node); return; }
      if (node.nodeType !== 1 || skip(node)) return;
      fixElement(node);
      var walker = document.createTreeWalker(node, 1 | 4), current;
      while ((current = walker.nextNode())){
        if (current.nodeType === 3) fixText(current); else fixElement(current);
      }
    }
    scan(container);
    if (window.MutationObserver){
      new MutationObserver(function(records){
        records.forEach(function(record){
          if (record.type === "characterData") fixText(record.target);
          else if (record.type === "attributes") fixElement(record.target);
          else Array.prototype.forEach.call(record.addedNodes,scan);
        });
      }).observe(container,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["alt","title","aria-label","data-t"]});
    }
  }

  window.tcwExpandSchoolNames = expandSchoolNames;
  expandSchoolDisplay(root);

  // Copy link + in-page jump (the page scrolls inside the full-screen block)
  var cp = $("copy");
  if (cp) cp.addEventListener("click", function(){
    var u = "https://www.thecoverwindow.com/", s = cp.firstChild;
    function done(){ s.textContent = "Link copied"; setTimeout(function(){ s.textContent = "Copy link"; }, 2000); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(done, done); else done();
  });
  // Podcast bar under the hero: The Fanatic Podcast with Snake Blitzskin (Rich, Dec 28, 2026, 4:58 PM ET).
  // The Squarespace HTML still says "The Gambler Podcast"; this rewrites the title and the Listen now link on load,
  // so the change ships with the stories site and needs no Squarespace paste.
  (function(){
    var bar = root.querySelector(".tcw-podbar");
    if (!bar) return;
    var FANATIC_TITLE = "The Fanatic Podcast with Snake Blitzskin";
    var FANATIC_LINK = "https://stories.thecoverwindow.com/podcasts/#podcast-fanatic-07-fanatic-new-sports-intro";
    var title = bar.querySelector("#tcw-podbar-title");
    if (title && title.textContent !== FANATIC_TITLE) title.textContent = FANATIC_TITLE;
    var cta = bar.querySelector("a.tcw-btn");
    if (cta) cta.href = FANATIC_LINK;
  })();
  // Cover art only if it actually loads. 404 or a broken file: leave the bar text-only.
  (function(){
    var box = root.querySelector(".tcw-podbar-art");
    if (!box) return;
    var im = new Image();
    im.alt = "The Fanatic Podcast with Snake Blitzskin";
    im.width = 112;
    im.height = 112;
    im.onload = function(){ if (!im.naturalWidth) return; box.appendChild(im); box.hidden = false; };
    im.onerror = function(){ box.hidden = true; while (box.firstChild) box.removeChild(box.firstChild); };
    im.src = "https://stories.thecoverwindow.com/podcast/fanatic/new-sports-intros/07_fanatic_new_sports_intro.square_1080.png";
  })();

  var jp = $("jump");
  if (jp) jp.addEventListener("click", function(e){ var t = $("stories"); if (t && t.scrollIntoView) { e.preventDefault(); t.scrollIntoView({behavior: "smooth", block: "start"}); } });

  // Same slug rule as the story generator: away-at-home, rankings stripped, & -> and.
  function clean(t){ return String(t || "").trim().replace(/^No\.\s*\d+\s+/i, ""); }
  function slugify(s){ return String(s).toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); }
  function fold(s){ s = String(s || ""); return s.normalize ? s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "") : s; }
  function slugs(name){ var a = slugify(clean(name)), b = slugify(clean(fold(name))); return a === b ? [a] : [a, b]; }
  function gameSlugs(g){
    var out = [];
    slugs(g.away && g.away.team).forEach(function(a){ slugs(g.home && g.home.team).forEach(function(h){ out.push(a + "-at-" + h); }); });
    return out;
  }
  function byKickoff(a, b){ return String(a.kickoff_utc || "").localeCompare(String(b.kickoff_utc || "")); }
  function el(tag, cls, text){ var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function ext(a){ a.target = "_blank"; a.rel = "noopener"; return a; }
  function link(href, text, cls){ var a = ext(el("a", cls || "tcw-link")); a.href = href; a.appendChild(el("span", null, text)); return a; }

  // Sitemap of published story pages. null = unknown (fetch failed), so every link shows.
  var SITEMAP = null;
  function has(url){ return SITEMAP === null || SITEMAP.has(url); }

  // Fail-safe: replace the status line with links to this week's page (from games.json when it loaded) and the hub.
  var WEEKPAGE = {nfl: null, cfb: null};
  var HUB = {nfl: STORIES + "/nfl/", cfb: STORIES + "/college/"};
  var LABEL = {nfl: "NFL", cfb: "college"};
  var DONE = {nfl: false, cfb: false};
  function fail(key){
    if (DONE[key]) return;
    DONE[key] = true;
    var st = $(key + "-status"); if (!st) return;
    while (st.firstChild) st.removeChild(st.firstChild);
    var wp = WEEKPAGE[key];
    if (wp && SITEMAP !== null && !SITEMAP.has(wp)) wp = null;   // never link a week page the stories site does not have
    st.appendChild(document.createTextNode("This week's " + LABEL[key] + " games and stories: "));
    if (wp) {
      st.appendChild(plain(wp, wp.replace(/^https:\/\//, "").replace(/\/$/, "")));
      st.appendChild(document.createTextNode(". Every " + LABEL[key] + " story: "));
    }
    st.appendChild(plain(HUB[key], HUB[key].replace(/^https:\/\//, "").replace(/\/$/, "")));
    st.appendChild(document.createTextNode("."));
  }
  function plain(href, text){ var a = ext(el("a", null, text)); a.href = href; return a; }
  function ok(key){ DONE[key] = true; var st = $(key + "-status"); if (st) st.remove(); }
  // Never leave the page waiting: anything not drawn in 10 seconds gets the fallback links.
  setTimeout(function(){ fail("nfl"); fail("cfb"); }, 10000);

  function resolve(bases, slateIndex){
    for (var i = 0; i < bases.length; i++) {
      var fan = bases[i] + "/fanatic/", gam = bases[i] + "/gambler/";
      var hf = has(fan), hg = has(gam);
      if (hf || hg) return {fan: hf ? fan : null, gam: hg ? gam : null, main: hf ? fan : gam};
    }
    return {fan: null, gam: null, main: slateIndex};
  }

  function etDate(utc){
    var t = Date.parse(utc); if (isNaN(t)) return null;
    try { return new Date(t).toLocaleDateString("en-CA", {timeZone: "America/New_York"}); } catch (e) { return null; }
  }
  function shortNames(g, league){
    var away = clean(g.away.team), home = clean(g.home.team);
    if (league === "nfl") return [away.split(" ").pop(), home.split(" ").pop()];
    var m = /^(.+?) (?:vs|at) (.+?):/.exec((g.display && g.display.fanatic_headline) || "");
    return m ? [m[1], m[2]] : [away, home];
  }
  function recaps(g, league){
    var day = etDate(g.kickoff_utc), out = [];
    if (SITEMAP === null || !day) return out;
    var names = shortNames(g, league), ids = (league === "college" && Array.isArray(g.team_ids) && g.team_ids.length === 2) ? g.team_ids : null;
    ["away", "home"].forEach(function(side, i){
      var cands = ids ? [slugify(ids[i])] : slugs(g[side].team);
      for (var k = 0; k < cands.length; k++) {
        var u = STORIES + "/" + league + "/articles/" + day + "/" + cands[k] + "/";
        if (SITEMAP.has(u)) { out.push({href: u, text: "Recap: " + expandSchoolNames(names[i])}); break; }
      }
    });
    return out;
  }

  function weekendReview(key, league){
    if (SITEMAP === null) return;
    var re = new RegExp("^" + STORIES.replace(/[.\/]/g, "\\$&") + "/" + league + "/monday-morning-qb/(\\d{4}-\\d{2}-\\d{2})/$"), best = null;
    SITEMAP.forEach(function(u){
      var m = re.exec(u); if (!m) return;
      if (league === "college" && new Date(m[1] + "T12:00:00Z").getUTCDay() !== 6) return;
      if (!best || m[1] > best) best = m[1];
    });
    if (!best) return;
    var box = document.querySelector("#tcw-" + key + "-slate .tcw-slate-links"); if (!box) return;
    var a = link(STORIES + "/" + league + "/monday-morning-qb/" + best + "/", "Weekend review, " + MONTHS[parseInt(best.slice(5, 7), 10) - 1].replace(/^./, function(c){ return c.toUpperCase(); }) + " " + parseInt(best.slice(8, 10), 10));
    box.insertBefore(a, box.firstChild);
    if (league !== "college") return;
    var nd = new Date(best + "T12:00:00Z"); nd.setUTCDate(nd.getUTCDate() + 1);
    var su = STORIES + "/college/monday-morning-qb/" + nd.toISOString().slice(0, 10) + "/";
    if (!SITEMAP.has(su)) return;
    a.parentNode.insertBefore(link(su, "Sunday review, " + MONTHS[nd.getUTCMonth()].replace(/^./, function(c){ return c.toUpperCase(); }) + " " + nd.getUTCDate()), a.nextSibling);
  }

  function parseMatchup(s){
    s = String(s || "");
    var parts = s.split(/\s+at\s+/);
    if (parts.length === 2) return {away: parts[0], prep: "at", home: parts[1]};
    parts = s.split(/\s+vs\.?\s+/i);
    if (parts.length === 2) return {away: parts[0], prep: "vs", home: parts[1]};
    return null;
  }

  function row(g, r, featured){
    var li = el("li", featured ? "tcw-row tcw-row-lead" : "tcw-row");
    var main = el("div", "tcw-row-main");
    if (featured) {
      var now = Date.now(), t = Date.parse(g.kickoff_utc);
      main.appendChild(el("p", "tcw-row-kicker", (!isNaN(t) && t > now) ? "Up next" : "Featured"));
    }
    var displayMatchup = expandSchoolNames(g.matchup);
    var parsed = parseMatchup(displayMatchup);
    var m = ext(el("a", "tcw-matchup"));
    m.href = (r.recaps && r.recaps.length) ? r.recaps[0].href : r.main;
    if (parsed) {
      m.appendChild(el("span", "tcw-team", parsed.away));
      m.appendChild(el("span", "tcw-prep", parsed.prep));
      m.appendChild(el("span", "tcw-team", parsed.home));
    } else {
      m.textContent = displayMatchup;
    }
    main.appendChild(m);
    if (g.kickoff_et) main.appendChild(el("p", "tcw-meta", g.kickoff_et));
    li.appendChild(main);
    var links = el("div", "tcw-row-links");
    if (r.recaps && r.recaps.length) {
      var recapBox = el("div", "tcw-recaps");
      r.recaps.forEach(function(x){ recapBox.appendChild(link(x.href, x.text)); });
      links.appendChild(recapBox);
    }
    var btns = el("div", "tcw-story-btns");
    if (r.fan) btns.appendChild(link(r.fan, "Fanatic", "tcw-link tcw-story-btn"));
    if (r.gam) btns.appendChild(link(r.gam, "Gambler", "tcw-link tcw-story-btn"));
    if (!r.fan && !r.gam && !(r.recaps && r.recaps.length)) btns.appendChild(link(r.main, "Slate stories", "tcw-link tcw-story-btn"));
    if (btns.childNodes.length) links.appendChild(btns);
    li.appendChild(links);
    return li;
  }

  function games(data){ return (data && Array.isArray(data.games)) ? data.games.filter(function(g){ return g && g.matchup && g.away && g.home; }).sort(byKickoff) : []; }

  // Bowl days published after the college card's week (for example Dec 28 and Dec 29 while games.json still
  // holds the finished Dec 22-26 week). Source: college/gameday/index.json + college/gameday/<date>.json,
  // and only days whose slate page is in the stories sitemap. Each game keeps its own day folder.
  function dayFolder(d){
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(d || ""))) return null;
    return STORIES + "/college/" + d.slice(0, 4) + "/" + MONTHS[parseInt(d.slice(5, 7), 10) - 1] + "-" + d.slice(8, 10);
  }
  var DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  function dayLabel(d){
    var dt = new Date(d + "T12:00:00Z");
    var mon = MONTHS[parseInt(d.slice(5, 7), 10) - 1];
    return DOW[dt.getUTCDay()] + " " + mon.charAt(0).toUpperCase() + mon.slice(1) + " " + parseInt(d.slice(8, 10), 10);
  }
  function bowlDaysAfter(data){
    var dts = ((data && data.slate_dates) || []).slice().sort();
    (games(data)).forEach(function(g){ var d = etDate(g.kickoff_utc); if (d) dts.push(d); });
    dts.sort();
    var last = dts[dts.length - 1];
    if (!last || SITEMAP === null) return Promise.resolve(null);
    return getJson("college/gameday/index.json").then(function(idx){
      var dates = ((idx && idx.dates) || []).filter(function(d){
        var f = dayFolder(d);
        return typeof d === "string" && d > last && f && SITEMAP.has(f + "/");
      }).sort();
      if (!dates.length) return null;
      return Promise.all(dates.map(function(d){ return getJson("college/gameday/" + d + ".json"); })).then(function(files){
        var out = [], seen = {};
        files.forEach(function(file, i){
          ((file && file.articles) || []).forEach(function(a){
            if (!a || !a.game_id || seen[a.game_id]) return;
            var m = String(a.matchup || "").split(" \u00b7 ")[0].trim();
            var p = parseMatchup(m);
            if (!p || !a.kickoff_utc) return;
            seen[a.game_id] = true;
            out.push({game_id: a.game_id, team_ids: a.team_ids, matchup: m, kickoff_et: a.kickoff_et, kickoff_utc: a.kickoff_utc,
              away: {team: p.away}, home: {team: p.home}, day: dates[i]});
          });
        });
        out.sort(byKickoff);
        // Drop earlier bowl days whose games are all finished; the newest bowl day always stays,
        // so the slate never falls back to the older finished week.
        var bnow = Date.now(), newestDay = dates[dates.length - 1];
        var keep = dates.filter(function(d){
          if (d === newestDay) return true;
          var dg = out.filter(function(g){ return g.day === d; });
          return dg.some(function(g){ return !isFinished(g, "college", bnow); });
        });
        out = out.filter(function(g){ return keep.indexOf(g.day) >= 0; });
        return out.length ? {dates: keep, games: out} : null;
      });
    }).catch(function(){ return null; });
  }

  // Daily previews can use different team names and a separate folder for each day.
  // Match them to the weekly card by game id, and keep earlier daily games that have not finished.
  function currentCfbDaily(data){
    var list = games(data), dts = ((data && data.slate_dates) || []).slice();
    list.forEach(function(g){ var d = etDate(g.kickoff_utc); if (d) dts.push(d); });
    dts = dts.filter(function(d){ return !!dayFolder(d); }).sort();
    if (!list.length || !dts.length || SITEMAP === null) return Promise.resolve(null);
    var first = dts[0], last = dts[dts.length - 1];
    var earliest = new Date(Date.parse(first + "T12:00:00Z") - 3 * 86400000).toISOString().slice(0, 10);
    return getJson("college/gameday/index.json").then(function(idx){
      var dates = ((idx && idx.dates) || []).filter(function(d){
        var f = dayFolder(d);
        return typeof d === "string" && d >= earliest && d <= last && f && SITEMAP.has(f + "/");
      }).sort();
      return Promise.all(dates.map(function(d){
        return getJson("college/gameday/" + d + ".json").catch(function(){ return null; });
      })).then(function(files){
        var byId = {}, extra = [], now = Date.now();
        list.forEach(function(g){ byId[String(g.game_id)] = {game: g, aliases: [], current: true}; });
        files.forEach(function(file, i){
          ((file && file.articles) || []).forEach(function(a){
            if (!a || !a.game_id) return;
            var m = String(a.matchup || "").split(" \u00b7 ")[0].trim();
            var parsed = parseMatchup(m);
            if (!parsed || !a.kickoff_utc) return;
            var id = String(a.game_id);
            var g = {game_id: a.game_id, team_ids: a.team_ids, matchup: m, kickoff_et: a.kickoff_et, kickoff_utc: a.kickoff_utc,
              away: {team: parsed.away}, home: {team: parsed.home}, day: dates[i]};
            if (!byId[id]) {
              if (dates[i] >= first || isFinished(g, "college", now)) return;
              byId[id] = {game: g, aliases: [], current: false};
              extra.push(g);
            }
            gameSlugs(g).forEach(function(slug){
              var base = dayFolder(dates[i]) + "/" + slug;
              if (byId[id].aliases.indexOf(base) < 0) byId[id].aliases.push(base);
            });
          });
        });
        return {byId: byId, extra: extra};
      });
    }).catch(function(){ return null; });
  }

  // Finished vs upcoming/live, decided from kickoff_utc and the visitor's clock, so it keeps working every week.
  // The feeds carry no live status: status_at_build is frozen at build time (every game "STATUS_SCHEDULED").
  // A game is upcoming before kickoff, live from kickoff until LIVE_MS later, and finished after that.
  // A published recap for the game (stories sitemap) also marks it finished, so a game that ended early drops off sooner.
  var LIVE_MS = 5 * 60 * 60 * 1000;
  function isFinished(g, league, now){
    var t = Date.parse(g.kickoff_utc);
    if (isNaN(t) || t > now) return false;
    if (now - t >= LIVE_MS) return true;
    return recaps(g, league).length > 0;
  }

  function renderNfl(data){
    var list = games(data);
    if (!list.length || !data.week) { fail("nfl"); return; }
    var season = data.season || new Date().getFullYear(), week = parseInt(data.week, 10);
    var wk = function(n){ return STORIES + "/nfl/" + season + "/week-" + n; };
    WEEKPAGE.nfl = wk(week) + "/";
    if (DONE.nfl) return;
    if (SITEMAP === null) { fail("nfl"); return; }   // sitemap unreadable: links only, no guessed rows
    var built = false; SITEMAP.forEach(function(u){ if (u.indexOf(wk(week) + "/") === 0 && /\/fanatic\/$/.test(u)) built = true; });
    if (!built) { WEEKPAGE.nfl = null; fail("nfl"); return; }   // this week not built yet: the hub leads with the newest built week
    weekendReview("nfl", "nfl");
    if (data.slate) $("nfl-title").textContent = data.slate;
    var index = has(wk(week) + "/") ? wk(week) + "/" : STORIES + "/nfl/";
    var ul = $("nfl-rows");
    var now = Date.now();
    // "Up next": only games still to come or in progress. Finished games are left out.
    list = list.filter(function(g){ return !isFinished(g, "nfl", now); });
    if (!list.length) { fail("nfl"); return; }   // every game this week is finished: plain links to the week page and hub
    var leadAt = -1;
    for (var i = 0; i < list.length; i++) {
      var t = Date.parse(list[i].kickoff_utc);
      if (!isNaN(t) && t > now) { leadAt = i; break; }
    }
    if (leadAt < 0) leadAt = 0;   // only live games left: lead with the earliest one
    var nodes = [];
    list.forEach(function(g, i){
      var bases = [];
      gameSlugs(g).forEach(function(slug){
        bases.push(wk(week) + "/" + slug);
        if (week > 1) bases.push(wk(week - 1) + "/" + slug);
      });
      var r = resolve(bases, index);
      r.recaps = recaps(g, "nfl");
      nodes.push(row(g, r, i === leadAt));
    });
    if (leadAt >= 0) ul.appendChild(nodes[leadAt]);
    nodes.forEach(function(node, i){ if (i !== leadAt) ul.appendChild(node); });
    ok("nfl");
  }

  function renderCfb(data, bowls, daily){
    var list = games(data), dts = (data && data.slate_dates) || [];
    if (bowls && bowls.games.length) return renderCfbBowls(bowls);
    var day = dts.find(function(d){ return new Date(d + "T12:00:00Z").getUTCDay() === 6; }) || dts[dts.length - 1];
    if (!list.length || !day) { fail("cfb"); return; }
    var folder = STORIES + "/college/" + day.slice(0, 4) + "/" + MONTHS[parseInt(day.slice(5, 7), 10) - 1] + "-" + day.slice(8, 10);
    WEEKPAGE.cfb = folder + "/";
    if (DONE.cfb) return;
    if (SITEMAP === null || !SITEMAP.has(folder + "/")) { fail("cfb"); return; }
    weekendReview("cfb", "college");
    if (data.slate) $("cfb-title").textContent = data.slate;
    var ul = $("cfb-rows");
    // Today's live/upcoming games first (kickoff order), then finished games, so live/upcoming games are never buried.
    var cnow = Date.now(), open = [], done = [];
    if (daily && daily.extra.length) {
      list = list.concat(daily.extra).sort(byKickoff);
      var allDays = dts.concat(daily.extra.map(function(g){ return g.day; })).sort();
      var start = allDays[0], end = allDays[allDays.length - 1];
      $("cfb-title").textContent = "College football, " + dayLabel(start) + " – " + dayLabel(end) + ", " + end.slice(0, 4);
    }
    list.forEach(function(g){ (isFinished(g, "college", cnow) ? done : open).push(g); });
    list = open.concat(done);
    list.forEach(function(g){
      var own = dayFolder(etDate(g.kickoff_utc));
      var bases = [];
      gameSlugs(g).forEach(function(slug){
        bases.push(folder + "/" + slug);
        if (own && own !== folder) bases.push(own + "/" + slug);
      });
      var match = daily && daily.byId[String(g.game_id)];
      if (match) bases = bases.concat(match.aliases);
      var fallback = own && SITEMAP.has(own + "/") ? own + "/" : folder + "/";
      var r = resolve(bases, fallback);
      r.recaps = recaps(g, "college");
      ul.appendChild(row(g, r));
    });
    ok("cfb");
    if (list.length > 8) {
      var rows = ul.children;
      for (var j = 8; j < rows.length; j++) rows[j].hidden = true;
      var b = el("button", "tcw-btn tcw-show-all", "Show all " + list.length + " college games");
      b.type = "button";
      b.addEventListener("click", function(){ for (var k = 0; k < rows.length; k++) rows[k].hidden = false; b.remove(); });
      ul.parentNode.appendChild(b);
    }
  }


  function renderCfbBowls(bowls){
    var newest = bowls.dates[bowls.dates.length - 1];
    WEEKPAGE.cfb = dayFolder(newest) + "/";
    if (DONE.cfb) return;
    weekendReview("cfb", "college");
    var ds = bowls.dates, title;
    if (ds.length === 1) title = "College football, " + dayLabel(ds[0]) + ", " + ds[0].slice(0, 4);
    else title = "College football, " + dayLabel(ds[0]) + " – " + dayLabel(ds[ds.length - 1]) + ", " + ds[ds.length - 1].slice(0, 4);
    $("cfb-title").textContent = title;
    var ul = $("cfb-rows");
    var cnow = Date.now(), open = [], done = [];
    bowls.games.forEach(function(g){ (isFinished(g, "college", cnow) ? done : open).push(g); });
    var list = open.concat(done);
    list.forEach(function(g){
      var folder = dayFolder(g.day);
      var r = resolve(gameSlugs(g).map(function(slug){ return folder + "/" + slug; }), folder + "/");
      r.recaps = recaps(g, "college");
      ul.appendChild(row(g, r));
    });
    ok("cfb");
    if (list.length > 8) {
      var rows = ul.children;
      for (var j = 8; j < rows.length; j++) rows[j].hidden = true;
      var b = el("button", "tcw-btn tcw-show-all", "Show all " + list.length + " college games");
      b.type = "button";
      b.addEventListener("click", function(){ for (var k = 0; k < rows.length; k++) rows[k].hidden = false; b.remove(); });
      ul.parentNode.appendChild(b);
    }
  }

  function getJson(path){
    return fetch(FEED + path, {cache: "no-cache"}).then(function(r){ if (!r.ok) throw new Error(r.status); return r.json(); });
  }

  // The stories sitemap is a sitemap index: read it, then every child sitemap it lists (same origin only),
  // and use the union of their page URLs. A plain urlset still works. Any failure: SITEMAP stays null.
  function getText(u){ return fetch(u, {cache: "no-cache"}).then(function(r){ if (!r.ok) throw new Error(r.status); return r.text(); }); }
  function locs(t){ var out = [], re = /<loc>\s*([^<\s]+)\s*<\/loc>/g, m; while ((m = re.exec(t))) out.push(m[1].replace(/&amp;/g, "&")); return out; }
  var sitemap = getText(STORIES + "/sitemap.xml")
    .then(function(t){
      if (!/<sitemapindex[\s>]/.test(t)) return [t];
      var kids = locs(t).filter(function(u){ return u.indexOf(STORIES + "/") === 0 && /\.xml$/.test(u); });
      if (!kids.length) throw new Error("empty sitemap index");
      return Promise.all(kids.map(getText));
    })
    .then(function(texts){
      var set = new Set();
      texts.forEach(function(t){ locs(t).forEach(function(u){ set.add(u); }); });
      if (set.size) SITEMAP = set;
    })
    .catch(function(){ SITEMAP = null; });

  function load(key, path, render){
    Promise.all([getJson(path), sitemap]).then(function(res){
      try { render(res[0]); } catch (e) { fail(key); }
    }).catch(function(){ fail(key); });
  }
  load("nfl", "nfl/games.json", renderNfl);
  Promise.all([getJson("games.json"), sitemap]).then(function(res){
    return bowlDaysAfter(res[0]).then(function(bowls){
      if (bowls && bowls.games.length) {
        try { renderCfb(res[0], bowls); } catch (e) { fail("cfb"); }
        return;
      }
      return currentCfbDaily(res[0]).then(function(daily){
        try { renderCfb(res[0], bowls, daily); } catch (e) { fail("cfb"); }
      }).catch(function(){ fail("cfb"); });
    });
  }).catch(function(){ fail("cfb"); });
})();

