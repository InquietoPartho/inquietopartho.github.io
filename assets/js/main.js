(function () {
  var $ = function (s) { return document.querySelector(s); };
  function h(tag, attrs) {
    var e = document.createElement(tag), kids = [].slice.call(arguments, 2);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === "class") e.className = v;
      else if (k === "text") e.textContent = v;
      else if (k.indexOf("on") === 0) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v);
    });
    [].concat.apply([], kids).forEach(function (c) {
      if (c == null || c === false) return;
      e.append(c.nodeType ? c : document.createTextNode(c));
    });
    return e;
  }
  function load(u) {
    return fetch(u + "?v=" + Date.now(), { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error("Could not load " + u);
      return r.json();
    });
  }
  var ICON = {
    web: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>',
    code: '<svg viewBox="0 0 16 16" class="f"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>',
    pdf: '<svg viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6"/></svg>',
    sum: '<svg viewBox="0 0 24 24"><path d="M4 6h16M4 10h16M4 14h10M4 18h7"/></svg>',
    cv: '<svg viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6"/></svg>',
    scholar: '<svg viewBox="0 0 24 24"><path d="M2 9l10-5 10 5-10 5zM6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5"/></svg>',
    orcid: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><text x="12" y="16" text-anchor="middle" font-size="9" font-weight="700" font-family="Arial,sans-serif" fill="currentColor" stroke="none">iD</text></svg>',
    linkedin: '<svg viewBox="0 0 24 24" class="f"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
    mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
    pypi: '<svg viewBox="0 0 24 24"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg>',
    live: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
    doi: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    cite: '<svg viewBox="0 0 24 24" class="f"><path d="M7 7a4 4 0 0 0-4 4v6h6v-6H6a1 1 0 0 1 1-1h1V7zm9 0a4 4 0 0 0-4 4v6h6v-6h-3a1 1 0 0 1 1-1h1V7z"/></svg>'
  };
  function ico(n) { var s = document.createElement("span"); s.innerHTML = ICON[n]; return s.firstChild; }
  function path(v, dir) {
    if (!v) return "";
    if (/^(https?:)?\/\//.test(v) || v.indexOf("/") > -1) return v;
    return v.indexOf("%") > -1 ? dir + v : dir + encodeURIComponent(v);
  }

  var site, myNames = [], activeFilter = "all";

  function bibtex(p) {
    if (p.bibtex) return p.bibtex;
    var key = p.title.toLowerCase().replace(/[^a-z0-9]+/g, "_").split("_").slice(0, 6).join("_");
    var type = p.bibtype || "inproceedings", f = [];
    var names = p.authors.filter(function (a) { return a !== "et al."; }).map(function (a) { return a.replace(/\*$/, ""); });
    if (names.length < p.authors.length) names.push("others");
    f.push("  title = {" + p.title + "}");
    f.push("  author = {" + names.join(" and ") + "}");
    var vk = type === "article" ? "journal" : type === "unpublished" ? "note" : "booktitle";
    f.push("  " + vk + " = {" + (type === "unpublished" ? "Under review at " : "") + p.venue + "}");
    if (p.year) f.push("  year = {" + p.year + "}");
    if (p.doi) f.push("  doi = {" + p.doi + "}");
    return "@" + type + "{" + key + ",\n" + f.join(",\n") + "\n}";
  }

  function authorsEl(p) {
    var box = h("div", { class: "au" });
    p.authors.forEach(function (a, i) {
      if (i) box.append(a === "et al." ? " " : ", ");
      box.append(myNames.indexOf(a.replace(/\*$/, "")) > -1 ? h("span", { class: "me", text: a }) : a);
    });
    return box;
  }

  function venueEl(p) {
    var st = { published: "Published", accepted: "Accepted", review: "Under review" }[p.status] || "";
    var note = [st, p.note].filter(Boolean).join(" · ");
    var box = h("div", { class: "ve" });
    var v = p.venue;
    if (p.short && v.indexOf(p.short) > -1) {
      var i = v.indexOf(p.short);
      box.append(v.slice(0, i), h("b", { text: p.short }), v.slice(i + p.short.length));
    } else box.append(v);
    box.append(p.year && v.indexOf(p.year) < 0 ? ", " + p.year + "." : ".");
    if (note) box.append(" (" + note + ")");
    return box;
  }

  function card(p) {
    var ini = p.title.split(" ").slice(0, 2).map(function (w) { return w[0]; }).join("").toUpperCase();
    var thumb = h("div", { class: "thumb" });
    if (p.image) {
      var img = h("img", { src: path(p.image, "assets/images/publications/"), alt: "Figure: " + p.title, loading: "lazy" });
      img.onerror = function () { thumb.className = "thumb no"; thumb.textContent = ini; };
      thumb.append(img);
    } else { thumb.className = "thumb no"; thumb.textContent = ini; }

    var sum = p.summary ? h("div", { class: "sum", hidden: "" }, p.summary) : null;
    var ibs = h("div", { class: "ibs" });
    if (p.project) ibs.append(h("a", { class: "ib", href: p.project, target: "_blank", rel: "noopener", title: "Project page" }, ico("web")));
    if (p.code) ibs.append(h("a", { class: "ib", href: p.code, target: "_blank", rel: "noopener", title: "Code on GitHub" }, ico("code")));
    if (p.pypi) ibs.append(h("a", { class: "ib", href: p.pypi, target: "_blank", rel: "noopener", title: "PyPI package" }, ico("pypi")));
    if (p.live) ibs.append(h("a", { class: "ib", href: p.live, target: "_blank", rel: "noopener", title: "Live app" }, ico("live")));
    if (p.pdf) ibs.append(h("a", { class: "ib", href: path(p.pdf, "assets/pdfs/"), target: "_blank", rel: "noopener", title: "PDF" }, ico("pdf")));
    if (p.doi) ibs.append(h("a", { class: "ib", href: "https://doi.org/" + p.doi, target: "_blank", rel: "noopener", title: "DOI" }, ico("doi")));
    if (sum) {
      var sb = h("button", { class: "ib", type: "button", title: "Summary", "aria-expanded": "false" }, ico("sum"));
      sb.onclick = function () {
        var open = sum.hasAttribute("hidden");
        if (open) sum.removeAttribute("hidden"); else sum.setAttribute("hidden", "");
        sb.setAttribute("aria-expanded", open ? "true" : "false");
      };
      ibs.append(sb);
    }
    ibs.append(h("button", { class: "ib", type: "button", title: "Cite", "aria-label": "Cite", onclick: function () { openBib(p); } }, ico("cite")));

    return h("article", { class: "pub", "data-s": p.status },
      h("div", { class: "pub-in" }, thumb, h("div", {}, h("h4", { text: p.title }), authorsEl(p), venueEl(p), ibs)),
      sum);
  }

  function openBib(p) {
    var t = bibtex(p);
    $("#bib").textContent = t;
    $("#modal").classList.add("open");
    $("#bib-copy").onclick = function () {
      var b = this;
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1200); });
    };
    $("#bib-dl").onclick = function () {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([t], { type: "text/plain" }));
      a.download = (p.id || "citation") + ".bib"; a.click();
    };
  }

  function renderPubs(papers) {
    var box = $("#pubs");
    site.groups.forEach(function (g) {
      var list = papers.filter(function (p) { return p.group === g.id; });
      if (!list.length) return;
      box.append(h("div", { class: "group", id: "g-" + g.id }, h("h3", { text: g.title }), list.map(card)));
    });
    var labels = [["all", "All"], ["published", "Published"], ["accepted", "Accepted"], ["review", "Under review"]];
    var fb = $("#filters");
    labels.forEach(function (l) {
      fb.append(h("button", { type: "button", "data-f": l[0], class: l[0] === "all" ? "on" : "", text: l[1], onclick: function () { filter(l[0]); } }));
    });
    $("#pub-search").addEventListener("input", function () { filter(); });
  }
  function filter(f) {
    if (f) activeFilter = f;
    var query = $("#pub-search").value.trim().toLowerCase();
    [].forEach.call(document.querySelectorAll("#filters button"), function (b) { b.classList.toggle("on", b.dataset.f === activeFilter); });
    [].forEach.call(document.querySelectorAll(".pub"), function (p) {
      var matchesFilter = activeFilter === "all" || p.dataset.s === activeFilter;
      var matchesSearch = !query || p.textContent.toLowerCase().indexOf(query) !== -1;
      p.style.display = matchesFilter && matchesSearch ? "" : "none";
    });
    [].forEach.call(document.querySelectorAll(".group"), function (g) {
      g.style.display = [].some.call(g.querySelectorAll(".pub"), function (p) { return p.style.display !== "none"; }) ? "" : "none";
    });
  }

  function row(when, title, text, links) {
    return h("div", { class: "row" + (when ? "" : " nw") },
      when ? h("span", { class: "when", text: when }) : null,
      h("div", {}, h("b", { text: title }), text ? h("p", { text: text }) : null,
        links && links.length ? h("div", { class: "lk" }, links.map(function (l) { return h("a", { href: l.url, target: "_blank", rel: "noopener" }, l.icon ? ico(l.icon) : null, l.label); })) : null));
  }

  function renderSite() {
    document.title = site.name + " | Research Portfolio";
    var ph = $("#photo"); ph.src = site.photo; ph.alt = site.name;
    $("#name").textContent = site.name; $("#role").textContent = site.role;
    $("#meta").append(site.affiliation, h("br"), site.location);
    var CI = { scholar: "scholar", orcid: "orcid", github: "code", linkedin: "linkedin", email: "mail" };
    function chip(label, url, fill) {
      var n = fill ? "cv" : CI[label.toLowerCase()];
      return h("a", { class: "chip" + (fill ? " fill" : ""), href: url }, n ? ico(n) : null, label);
    }
    if (site.cv) $("#hero-links").append(chip("Download CV", site.cv, true));
    site.links.forEach(function (l) { $("#hero-links").append(chip(l.label, l.url)); });
    if (site.email) {
      $("#contact-links").append(h("a", { class: "chip contact-email", href: "mailto:" + site.email, "aria-label": "Email " + site.name }, ico("mail"), site.email));
    }
    site.news.concat(site.news).forEach(function (n) {
      $("#news").append(
        h("span", { class: "news-item", text: n }),
        h("span", { class: "news-separator", "aria-hidden": "true" },
          h("svg", { viewBox: "0 0 24 24" },
            h("path", { d: "m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3zm7 12 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" }))));
    });
    site.about.forEach(function (a) { $("#about-body").append(h("p", {}, a.lead ? h("b", { text: a.lead }) : null, a.text)); });
    site.projects.forEach(function (p) { $("#projects-list").append(row("", p.title, p.text, p.links)); });
    site.experience.forEach(function (e) { $("#experience-list").append(h("div", {}, h("span", { class: "when", text: e.when }), h("b", { text: e.title }), h("p", { text: e.text }))); });
    site.memberships.forEach(function (m) {
      $("#memberships-list").append(h("li", {},
        h("a", { href: m.url, target: "_blank", rel: "noopener", text: m.name }),
        " — " + m.status + " · ",
        h("a", { href: m.certificate, target: "_blank", rel: "noopener", text: "certificate" })));
    });
    site.academicService.forEach(function (s) {
      $("#academic-service-list").append(h("li", {},
        h("b", { text: s.title }),
        " — " + s.period + ". " + s.host + "."));
    });
    site.education.forEach(function (e) { $("#education-list").append(row(e.when, e.degree, e.school + " · " + e.note)); });
    site.awards.forEach(function (a) { $("#awards-list").append(row("", a.title, a.text, a.links)); });
    $("#foot").textContent = "© " + new Date().getFullYear() + " " + site.name;
    var navLinks = $("#nav-links");
    [["about", "About"], ["research", "Research"], ["projects", "Projects"], ["experience", "Experience"], ["education", "Education"], ["awards", "Awards"], ["contact", "Contact"]]
      .forEach(function (s) { navLinks.append(h("a", { class: "l", href: "#" + s[0], text: s[1] })); });
  }

  function init() {
    var dark = false, saved = null, btn = $("#theme"), nav = $("#nav"), navToggle = $("#nav-toggle"), navLinks = $("#nav-links"), topBtn = $("#back-to-top");
    function setMenuOpen(open) {
      navLinks.classList.toggle("open", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    }
    try { saved = localStorage.getItem("theme"); } catch (e) {}
    dark = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    function apply() { document.documentElement.setAttribute("data-theme", dark ? "dark" : "light"); btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode"); }
    apply();
    btn.onclick = function () { dark = !dark; apply(); try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (e) {} };
    function updateBackToTop() { topBtn.classList.toggle("visible", window.scrollY > 400); }
    topBtn.onclick = function () { window.scrollTo(0, 0); };
    window.addEventListener("scroll", updateBackToTop, { passive: true });
    updateBackToTop();
    navToggle.onclick = function () { setMenuOpen(navToggle.getAttribute("aria-expanded") !== "true"); };
    navLinks.addEventListener("click", function (e) {
      if (e.target.closest("a.l")) setMenuOpen(false);
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest(".brand")) setMenuOpen(false);
    });
    document.addEventListener("click", function (e) {
      if (!nav.contains(e.target)) setMenuOpen(false);
    });
    var m = $("#modal");
    $("#bib-close").onclick = function () { m.classList.remove("open"); };
    m.onclick = function (e) { if (e.target === m) m.classList.remove("open"); };
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        m.classList.remove("open");
        if (navToggle.getAttribute("aria-expanded") === "true") {
          setMenuOpen(false);
          navToggle.focus();
        }
      }
    });

    Promise.all([load("data/site.json"), load("data/publications.json")]).then(function (r) {
      site = r[0]; myNames = site.myNames || [];
      renderSite(); renderPubs(r[1].papers);
      var links = [].slice.call(document.querySelectorAll("#nav-links a.l"));
      var secs = links.map(function (a) { return $(a.getAttribute("href")); });
      window.addEventListener("scroll", function () {
        var y = window.scrollY + 130, cur = -1;
        secs.forEach(function (s, i) { if (s && s.offsetTop <= y) cur = i; });
        links.forEach(function (a, i) { a.classList.toggle("on", i === cur); });
      }, { passive: true });
    }).catch(function (err) {
      $("#about-body").textContent = "Could not load the data files. If you opened this page from your computer, run a local server (python -m http.server) instead. " + err.message;
    });
  }
  init();
})();
