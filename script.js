/* Irie Roots: the menu, the forms and the site search.
   Pages work without this file: links are plain links. Forms need it, because they
   post JSON to the site's /api endpoints the same way the live Irie Roots site does. */
(function () {
  "use strict";

  /* ---------- Menu ---------- */
  var menu = document.getElementById("menu");
  var openBtn = document.getElementById("menu-open");
  var closeBtn = document.getElementById("menu-close");

  function openMenu() {
    menu.hidden = false;
    openBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  }

  function closeMenu() {
    menu.hidden = true;
    openBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    openBtn.focus();
  }

  if (menu && openBtn && closeBtn) {
    openBtn.addEventListener("click", openMenu);
    closeBtn.addEventListener("click", closeMenu);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !menu.hidden) closeMenu();
    });
  }

  /* ---------- Mark the current page in the menu and footer ---------- */
  var here = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".link-groups a").forEach(function (a) {
    if (a.getAttribute("href") === here) a.setAttribute("aria-current", "page");
  });

  /* ---------- Forms: newsletter, music submission, contact ---------- */
  function isEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }
  function isLink(v) { return /^https?:\/\/\S+\.\S+/i.test(v); }

  function check(form) {
    var problem = null;
    Array.prototype.forEach.call(form.elements, function (f) { f.removeAttribute("aria-invalid"); });
    Array.prototype.some.call(form.querySelectorAll("[required]"), function (f) {
      var v = (f.value || "").trim();
      if (!v) problem = { field: f, text: "Fill in " + (f.dataset.name || "this field") + "." };
      else if (f.type === "email" && !isEmail(v)) problem = { field: f, text: "Enter a valid email address." };
      else if (f.type === "url" && !isLink(v)) problem = { field: f, text: "Paste a full link that starts with https://" };
      return !!problem;
    });
    return problem;
  }

  document.querySelectorAll("form[data-endpoint]").forEach(function (form) {
    var status = form.querySelector(".status");
    var button = form.querySelector("button[type=submit]");
    var sending = form.dataset.sending || "Sending...";
    var done = form.dataset.done || "Thanks. It's on its way.";

    function say(text, kind) {
      if (!status) return;
      status.textContent = text;
      status.className = "status" + (kind ? " " + kind : "");
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var problem = check(form);
      if (problem) {
        problem.field.setAttribute("aria-invalid", "true");
        problem.field.focus();
        say(problem.text, "err");
        return;
      }

      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = typeof v === "string" ? v.trim() : ""; });

      button.disabled = true;
      say(sending, "");

      fetch(form.getAttribute("data-endpoint"), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data)
      })
        .then(function (res) {
          return res.json()
            .catch(function () { return {}; })
            .then(function (body) { return { res: res, body: body }; });
        })
        .then(function (r) {
          if (r.res.ok && r.body.ok) {
            say(r.body.message || done, "ok");
            form.reset();
          } else if (r.res.status === 404 || r.res.status === 405) {
            say("This form only sends from the live Irie Roots site.", "err");
          } else {
            say((r.body && r.body.error) || "That didn't go through. Try again in a minute.", "err");
            var bad = r.body && r.body.field && form.elements[r.body.field];
            if (bad) { bad.setAttribute("aria-invalid", "true"); bad.focus(); }
          }
        })
        .catch(function () {
          say("Couldn't send. Check your connection, or try again on the live Irie Roots site.", "err");
        })
        .then(function () { button.disabled = false; });
    });
  });

  /* ---------- Contact: pick the topic from the link (contact.html?topic=partnership) ---------- */
  var topic = document.getElementById("contact-topic");
  if (topic) {
    var wanted = new URLSearchParams(location.search).get("topic");
    if (wanted && topic.querySelector('option[value="' + wanted.replace(/[^a-z]/g, "") + '"]')) topic.value = wanted;
  }

  /* ---------- Site search ---------- */
  var PAGES = [
    { url: "index.html", title: "Home", text: "Reggae, dub and dancehall culture from the sound system out. Roots reggae, dub, dancehall, conscious music, new releases, artist features, vinyl, festivals." },
    { url: "dub-culture.html", title: "Dub and sound system culture", text: "Echo, bass, selectors and the records that built the dance. Kingston studios, late 1960s, King Tubby, Lee Scratch Perry, Black Ark, reverb, echo, delay, sound system, toasters, speaker stacks, drum and bass, dubstep." },
    { url: "releases.html", title: "Latest releases", text: "New singles, EPs, albums, mixtapes and riddims from across the reggae world. Roots, dub, dancehall, conscious." },
    { url: "artists.html", title: "Artist spotlights", text: "Profiles of the artists, selectors and producers shaping reggae, dub and dancehall." },
    { url: "vinyl.html", title: "Vinyl corner", text: "Records we would put on the turntable, with our notes and where to find them. Affiliate links are labelled." },
    { url: "playlists.html", title: "Playlists", text: "Curated lists on Spotify, YouTube, SoundCloud or Apple Music. Bambi Most Liked, late night dub, 37 tracks, Caleb Mungate, sponsored." },
    { url: "news.html", title: "News and features", text: "Interviews, reviews, festival coverage and culture. Industry, festival, interview, review, feature, vinyl, dub." },
    { url: "events.html", title: "Events and festivals", text: "Upcoming dances, sound clashes, concerts and festivals. Promote your event." },
    { url: "submit.html", title: "Submit your music", text: "Independent artists, producers, selectors and labels. Roots reggae, conscious, dub, sound system, dancehall, ragga, mixtapes, riddims, selector mixes. Review, profile, interview, premiere, playlist." },
    { url: "advertise.html", title: "Advertise with Irie Roots", text: "Sponsored posts, music premieres, event promotion, display ads, playlist and email sponsorship, event partnerships, festivals, sound clashes, tours." },
    { url: "contact.html", title: "Contact", text: "Questions, press, partnerships and advertising. Interviews, general question." },
    { url: "privacy.html", title: "Privacy", text: "What we collect, newsletter, music submissions, contact forms, Netlify, Contentful, cookies, YouTube, Spotify, delete your information." }
  ];

  var searchForm = document.getElementById("search-form");
  var results = document.getElementById("results");
  if (searchForm && results) {
    var input = searchForm.elements.q;

    function esc(s) {
      return s.replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    }

    function run(q) {
      q = q.trim().toLowerCase();
      var line = document.getElementById("results-line");
      if (q.length < 2) {
        results.innerHTML = "";
        line.textContent = "Type at least two letters to search.";
        return;
      }
      var words = q.split(/\s+/);
      var found = PAGES.filter(function (p) {
        var hay = (p.title + " " + p.text).toLowerCase();
        return words.every(function (w) { return hay.indexOf(w) !== -1; });
      }).sort(function (a, b) {
        // pages with the words in their title come first
        var at = words.every(function (w) { return a.title.toLowerCase().indexOf(w) !== -1; }) ? 0 : 1;
        var bt = words.every(function (w) { return b.title.toLowerCase().indexOf(w) !== -1; }) ? 0 : 1;
        return at - bt;
      });
      line.textContent = found.length
        ? found.length + (found.length === 1 ? " page matches" : " pages match") + " \u201c" + q + "\u201d."
        : "Nothing on Irie Roots matches \u201c" + q + "\u201d yet. Try a genre, like dub or dancehall.";
      results.innerHTML = found.map(function (p) {
        return '<li><a href="' + p.url + '">' + esc(p.title) + "</a><p>" + esc(p.text.split(". ")[0]) + ".</p></li>";
      }).join("");
    }

    var start = new URLSearchParams(location.search).get("q") || "";
    input.value = start;
    run(start);
    input.addEventListener("input", function () { run(input.value); });
    searchForm.addEventListener("submit", function (e) { e.preventDefault(); run(input.value); });
  }

  /* ---------- Footer year ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
