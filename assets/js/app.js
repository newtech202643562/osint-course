/* OSINT Platform v1 — core (client-side only) */
(function () {
  "use strict";

  var KEY = "osint.v1";
  var OVR = "osint.admin.v1";

  function base() { return document.body.getAttribute("data-base") || ""; }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function frac(a, b) { return '<span class="frac" dir="ltr">' + a + "/" + b + "</span>"; }
  function ar(n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }

  function getState() {
    var s;
    try { s = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { s = {}; }
    s.lessons = s.lessons || {}; s.labs = s.labs || {}; s.learner = s.learner || {}; s.notes = s.notes || {};
    return s;
  }
  function setState(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { toast("مش قادر أحفظ على المتصفح (التخزين مقفول)"); }
  }
  function patch(fn) { var s = getState(); fn(s); setState(s); return s; }

  function toast(msg) {
    var t = $("#toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }

  /* ---------- data ---------- */
  function loadJSON(path) {
    return fetch(base() + path, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("تعذر تحميل " + path);
      return r.json();
    });
  }
  function getOverrides() {
    try { return JSON.parse(localStorage.getItem(OVR) || "{}") || {}; } catch (e) { return {}; }
  }
  function applyOverrides(course, labs, qs) {
    var o = getOverrides();
    if (o.lessons) course.lessons.forEach(function (l) { if (o.lessons[l.id]) Object.assign(l, o.lessons[l.id]); });
    if (o.labs && labs) labs.labs.forEach(function (l) { if (o.labs[l.id]) Object.assign(l, o.labs[l.id]); });
    if (o.questions && qs) qs.questions.forEach(function (q) { if (o.questions[q.id]) Object.assign(q, o.questions[q.id]); });
    return { course: course, labs: labs, questions: qs };
  }
  function loadAll() {
    return Promise.all([loadJSON("data/course.json"), loadJSON("data/labs.json"), loadJSON("data/questions.json")])
      .then(function (r) { return applyOverrides(r[0], r[1], r[2]); });
  }

  /* ---------- chrome ---------- */
  var NAV = [
    { href: "index.html", label: "الرئيسية", key: "home" },
    { href: "course.html", label: "المسار", key: "course" },
    { href: "labs.html", label: "المعامل", key: "labs" },
    { href: "test/", label: "الاختبار", key: "test" },
    { href: "dashboard.html", label: "لوحتي", key: "dash" },
    { href: "admin.html", label: "الإدارة", key: "admin" }
  ];
  function injectChrome() {
    var S = window.SITE || {};
    var page = document.body.getAttribute("data-page") || "";
    var hdr = document.createElement("div");
    var nav = NAV.map(function (n) {
      return '<a href="' + base() + n.href + '"' + (n.key === page ? ' class="active"' : "") + ">" + n.label + "</a>";
    }).join("");
    hdr.innerHTML =
      '<div class="topbar"><div class="wrap">' +
        '<div class="seg"><span class="dot"></span><b>' + esc(S.brand || "SANDEX.AE") + "</b><span>" + esc(S.briefing || "") + "</span></div>" +
        '<div class="seg optional"><span>' + esc(S.tlp || "TLP:CLEAR") + "</span><span>·</span><span>" + esc(S.edition || "") + "</span></div>" +
      "</div></div>" +
      '<header class="site"><div class="wrap">' +
        '<a class="brand" href="' + base() + 'index.html"><span class="mark">SX</span><span>' + esc(S.title || "") + "</span></a>" +
        '<button class="burger" id="burger" aria-label="القائمة">☰</button>' +
        '<nav class="main" id="navMain">' + nav + "</nav>" +
        '<div class="hdr-cta"><a class="btn btn-gold btn-sm" href="' + base() + 'test/">اختبر مستواك</a></div>' +
      "</div></header>";
    document.body.insertBefore(hdr, document.body.firstChild);
    var b = $("#burger");
    if (b) b.addEventListener("click", function () { $("#navMain").classList.toggle("open"); });

    var f = document.createElement("footer");
    f.className = "site";
    f.innerHTML = '<div class="wrap"><div><div class="fbrand">' + esc(S.brand || "") + " · " + esc(S.briefing || "") + "</div>" +
      "<div>" + esc(S.instructor || "") + " — " + esc(S.instructorRole || "") + "</div></div>" +
      '<div style="max-width:46ch">' + esc(S.version || "v1") + ": المحتوى والتقدم على جهازك فقط. الحسابات والتسليم المركزي والدفع في المرحلة الجاية." + "</div></div>";
    document.body.appendChild(f);
  }

  /* ---------- progress ---------- */
  function stats(course, labs) {
    var s = getState();
    var lessonsDone = course.lessons.filter(function (l) { return s.lessons[l.id] && s.lessons[l.id].done; }).length;
    var labsDone = labs.labs.filter(function (l) { return s.labs[l.id] && s.labs[l.id].done; }).length;
    var total = course.lessons.length + labs.labs.length;
    var pct = Math.round(((lessonsDone + labsDone) / total) * 100);
    var testDone = !!(s.test && s.test.at);
    return { s: s, lessonsDone: lessonsDone, labsDone: labsDone, totalLessons: course.lessons.length, totalLabs: labs.labs.length, pct: pct, testDone: testDone };
  }
  function certReady(course, labs) {
    var st = stats(course, labs);
    return st.pct === 100 && st.lessonsDone === st.totalLessons && st.labsDone === st.totalLabs && st.testDone;
  }

  window.OSINT = {
    base: base, $: $, $$: $$, esc: esc, ar: ar, frac: frac, toast: toast,
    getState: getState, setState: setState, patch: patch,
    loadAll: loadAll, getOverrides: getOverrides, stats: stats, certReady: certReady,
    injectChrome: injectChrome, loadJSON: loadJSON, KEY: KEY, OVR: OVR
  };
})();
