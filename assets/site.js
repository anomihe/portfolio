// Progressive enhancement only: every page's content is in the static HTML.
(function () {
  var root = document.documentElement;

  // Theme toggle (remembers choice)
  var tbtn = document.querySelector("[data-theme-toggle]");
  if (tbtn) tbtn.addEventListener("click", function () {
    var dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
  });

  // Header border on scroll
  var head = document.querySelector(".site-head");
  var onScroll = function () { if (head) head.classList.toggle("scrolled", scrollY > 8); };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // Mobile nav
  var mbtn = document.querySelector("[data-menu]"), nav = document.getElementById("site-nav");
  if (mbtn && nav) {
    var setOpen = function (o) { nav.classList.toggle("open", o); mbtn.setAttribute("aria-expanded", String(o)); };
    mbtn.addEventListener("click", function () { setOpen(!nav.classList.contains("open")); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });
  }

  // Project filters
  var filters = document.querySelectorAll("[data-filter]");
  filters.forEach(function (b) {
    b.addEventListener("click", function () {
      var f = b.dataset.filter;
      filters.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      document.querySelectorAll("[data-domain]").forEach(function (c) { c.hidden = f !== "all" && c.dataset.domain !== f; });
    });
  });

  // Copy email
  document.querySelectorAll("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var v = b.dataset.copy, label = b.querySelector(".go");
      var done = function () { if (label) { var o = label.textContent; label.textContent = "Copied"; setTimeout(function () { label.textContent = o; }, 1800); } };
      if (navigator.clipboard) navigator.clipboard.writeText(v).then(done, function () { location.href = "mailto:" + v; });
      else location.href = "mailto:" + v;
    });
  });

  // In-page CV viewer (PDF.js, loaded only when the viewer scrolls into view)
  var cv = document.querySelector("[data-cv-viewer]");
  if (cv) {
    var started = false;
    var start = function () {
      if (started) return; started = true;
      var s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
      s.onload = function () {
        var lib = window.pdfjsLib;
        lib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
        lib.getDocument(cv.dataset.cvViewer).promise.then(function (pdf) {
          cv.innerHTML = "";
          var chain = Promise.resolve();
          for (var i = 1; i <= pdf.numPages; i++) (function (n) {
            chain = chain.then(function () { return pdf.getPage(n); }).then(function (page) {
              var vp = page.getViewport({ scale: 2 }), c = document.createElement("canvas");
              c.width = vp.width; c.height = vp.height; c.setAttribute("aria-label", "CV page " + n);
              cv.appendChild(c);
              return page.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
            });
          })(i);
        }).catch(fail);
      };
      s.onerror = fail;
      document.head.appendChild(s);
    };
    var fail = function () { cv.innerHTML = '<p class="cv-status">The preview could not load. <a href="' + cv.dataset.cvViewer + '">Open the PDF</a> instead.</p>'; };
    // Start when the viewer is within one screen of the viewport (or the page was opened at #cv)
    var near = function () { if (cv.getBoundingClientRect().top < innerHeight * 2) { start(); removeEventListener("scroll", near); } };
    addEventListener("scroll", near, { passive: true });
    addEventListener("load", near);
    near();
  }
})();
