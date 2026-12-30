/* Paloma Lending — interactions. Small, dependency-free. */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* hero video: honor reduced motion (poster stays), pause when off-screen */
  var hv = d.querySelector(".hero-video");
  if (hv) {
    if (reduce) { hv.removeAttribute("autoplay"); hv.pause(); hv.remove(); }
    else if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting && !root.classList.contains("video-paused")) { var pr = hv.play(); if (pr && pr.catch) pr.catch(function () {}); } else { hv.pause(); } }); }, { threshold: 0.1 }).observe(hv);
    }
  }

  /* hero video pause/play toggle (WCAG 2.2.2: the video loops); choice remembered for the session */
  var vt = d.querySelector(".vid-toggle");
  if (vt && hv && hv.parentNode) {
    vt.hidden = false;
    var setVid = function (paused, save) {
      root.classList.toggle("video-paused", paused);
      vt.setAttribute("aria-pressed", paused ? "true" : "false");
      vt.setAttribute("aria-label", paused ? "Play background video" : "Pause background video");
      vt.querySelector(".vt-t").textContent = paused ? "Play" : "Pause";
      if (paused) hv.pause(); else { var pr = hv.play(); if (pr && pr.catch) pr.catch(function () {}); }
      if (save) { try { sessionStorage.setItem("pl-video", paused ? "paused" : "playing"); } catch (e) {} }
    };
    vt.addEventListener("click", function () { setVid(!root.classList.contains("video-paused"), true); });
    if (root.classList.contains("video-paused")) setVid(true, false);
  } else if (vt) { vt.remove(); }

  /* announcement bar: dismiss is remembered for the session; hides itself once every special has ended */
  var annc = d.querySelector(".annc");
  function todayCT() {
    try { return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()); }
    catch (e) { var n = new Date(); return n.getFullYear() + "-" + ("0" + (n.getMonth() + 1)).slice(-2) + "-" + ("0" + n.getDate()).slice(-2); }
  }
  var today = todayCT();
  var expired = function (iso) { return !!iso && iso < today; }; /* an offer is live through the end of its end date (Central Time) */
  if (annc) {
    var last = annc.getAttribute("data-last");
    if (last && expired(last)) annc.hidden = true;
    var ax = annc.querySelector(".annc-x");
    if (ax) ax.addEventListener("click", function () {
      annc.hidden = true; root.classList.add("annc-off");
      try { sessionStorage.setItem("pl-annc", "1"); } catch (e) {}
      var t = d.querySelector(".sp-pill") || d.getElementById("main"); if (t && t.focus) t.focus();
    });
  }

  /* Specials attention bursts: CSS runs 2 bursts (under 5s, WCAG 2.2.2 exempt) then stops by itself; this marks each element done so hover/focus can replay one sheen */
  var live = d.querySelectorAll(".sp-live");
  function arm(el) { setTimeout(function () { el.classList.add("sp-done"); }, 5200); }
  Array.prototype.forEach.call(live, function (el) {
    if (el.closest(".feat") && "IntersectionObserver" in window) {
      el.classList.add("sp-wait");
      var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { el.classList.remove("sp-wait"); arm(el); o.disconnect(); } }); }, { threshold: 0.6 });
      o.observe(el);
    } else arm(el);
  });

  /* Specials: hide expired cards and the expired featured strip; filter chips */
  var feats = d.querySelectorAll("[data-feat]"), shown = false;
  Array.prototype.forEach.call(feats, function (f) {
    if (shown || expired(f.getAttribute("data-expires"))) { var sec = f.closest(".feat-sec"); f.remove(); if (sec && !sec.querySelector("[data-feat]")) sec.remove(); }
    else shown = true;
  });
  var deals = d.getElementById("deals");
  if (deals) {
    var cards = Array.prototype.slice.call(deals.querySelectorAll(".deal[data-cat]"));
    cards.forEach(function (c) { if (expired(c.getAttribute("data-expires"))) c.remove(); });
    cards = cards.filter(function (c) { return c.parentNode; });
    var chips = d.querySelectorAll(".fchip"), count = d.getElementById("sp-count"), empty = d.getElementById("sp-empty"), ask = deals.querySelector("[data-ask]");
    var names = { all: "all", buy: "Buy", build: "Build", refinance: "Refinance", realtors: "Realtors" };
    var apply = function (f) {
      var n = 0;
      cards.forEach(function (c) { var on = f === "all" || c.getAttribute("data-cat") === f; c.hidden = !on; if (on) n++; });
      Array.prototype.forEach.call(chips, function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-filter") === f ? "true" : "false"); });
      if (empty) empty.hidden = n > 0;
      if (ask) ask.hidden = n === 0;
      if (count) count.textContent = n + (n === 1 ? " special" : " specials") + (f === "all" ? "" : " for " + names[f]);
    };
    Array.prototype.forEach.call(chips, function (b) { b.addEventListener("click", function () { apply(b.getAttribute("data-filter")); }); });
    var h = (location.hash || "").replace("#", ""); apply(names[h] && h !== "all" ? h : "all");
  }

  /* header state */
  var hdr = d.querySelector(".hdr");
  function onScroll() { if (hdr) hdr.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* mobile menu */
  var btn = d.querySelector(".menu-btn"), menu = d.getElementById("mnav");
  if (btn && menu) {
    var closeBtn = menu.querySelector(".mclose");
    var lastFocus = null;
    function setOpen(open) {
      menu.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      menu.setAttribute("aria-hidden", open ? "false" : "true");
      d.body.classList.toggle("locked", open);
      if (closeBtn) closeBtn.classList.toggle("x", open);
      if (open) { lastFocus = d.activeElement; setTimeout(function () { menu.focus(); }, 60); }
      else if (lastFocus) { lastFocus.focus(); }
    }
    btn.addEventListener("click", function () { setOpen(true); });
    if (closeBtn) closeBtn.addEventListener("click", function () { setOpen(false); });
    d.addEventListener("keydown", function (e) {
      if (!menu.classList.contains("open")) return;
      if (e.key === "Escape") setOpen(false);
      if (e.key === "Tab") { /* keep focus in the menu */
        var f = menu.querySelectorAll("a,button"); if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    window.addEventListener("resize", function () { if (window.innerWidth > 1240 && menu.classList.contains("open")) setOpen(false); });
  }

  /* diagrams: measure paths for the draw-in */
  Array.prototype.forEach.call(d.querySelectorAll(".diagram path"), function (p) {
    try { p.style.setProperty("--len", Math.ceil(p.getTotalLength()) + 1); } catch (e) {}
  });

  /* scroll reveal: once, fade + small rise */
  var rv = d.querySelectorAll(".rv");
  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    Array.prototype.forEach.call(rv, function (el) { io.observe(el); });
  } else {
    Array.prototype.forEach.call(rv, function (el) { el.classList.add("in"); });
  }

  /* FAQ: smooth open / close */
  Array.prototype.forEach.call(d.querySelectorAll(".faq details"), function (det) {
    var sum = det.querySelector("summary"), ans = det.querySelector(".ans");
    if (!sum || !ans) return;
    sum.addEventListener("click", function (e) {
      if (reduce || !ans.animate) return;
      e.preventDefault();
      if (det.dataset.busy) return;
      det.dataset.busy = "1";
      if (!det.open) {
        det.open = true;
        var h = ans.scrollHeight;
        var a = ans.animate([{ height: "0px", opacity: 0 }, { height: h + "px", opacity: 1 }], { duration: 520, easing: "cubic-bezier(.16,1,.3,1)" });
        a.onfinish = function () { delete det.dataset.busy; };
      } else {
        var h2 = ans.scrollHeight;
        var b = ans.animate([{ height: h2 + "px", opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 380, easing: "cubic-bezier(.22,.61,.24,1)" });
        b.onfinish = function () { det.open = false; delete det.dataset.busy; };
      }
    });
  });

  /* contact form: pre-launch, inert. Never submits anywhere. */
  var form = d.getElementById("contact-form");
  if (form) {
    var status = d.getElementById("form-status");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true, firstBad = null;
      Array.prototype.forEach.call(form.querySelectorAll("[required]"), function (el) {
        var f = el.closest(".field"); var valid = el.checkValidity();
        if (f) f.classList.toggle("invalid", !valid);
        el.setAttribute("aria-invalid", valid ? "false" : "true");
        if (!valid) { ok = false; if (!firstBad) firstBad = el; }
      });
      if (!ok) { firstBad.focus(); return; }
      if (status) { status.classList.remove("show"); void status.offsetWidth; status.classList.add("show"); status.focus(); }
    });
    form.addEventListener("input", function (e) {
      var f = e.target.closest(".field"); if (f && f.classList.contains("invalid") && e.target.checkValidity()) { f.classList.remove("invalid"); e.target.setAttribute("aria-invalid", "false"); }
    });
  }
})();
