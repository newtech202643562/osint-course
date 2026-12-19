/* اختبار تحديد المستوى — كل الحساب في المتصفح */
(function () {
  "use strict";
  var O = window.OSINT, esc = O.esc, ar = O.ar, frac = O.frac, $ = O.$;
  var K = "k9Qx2-SDX26";

  function decodeAnswer(enc) {
    var raw = atob(enc), out = "";
    for (var i = 0; i < raw.length; i++) out += String.fromCharCode(raw.charCodeAt(i) ^ K.charCodeAt(i % K.length));
    return parseInt(out.split("|")[1], 10);
  }
  function levelFor(meta, score) {
    return meta.levels.slice().sort(function (a, b) { return b.min - a.min; })
      .filter(function (l) { return score >= l.min; })[0] || meta.levels[0];
  }

  var data = null, answers = {}, submitted = false;

  function render() {
    var qs = data.questions, meta = data.meta;
    var html = "";
    qs.forEach(function (q, i) {
      html += '<div class="q-card" id="q-' + q.id + '">' +
        '<div class="q-head"><span class="q-num">' + ar(i + 1) + "</span>" +
        '<span class="pill gold">' + esc(q.level) + "</span>" +
        '<span class="pill">' + esc(q.topic) + "</span>" +
        '<span class="pill">' + ar(q.points) + " نقطة</span></div>" +
        '<p class="q-text">' + esc(q.q) + "</p>";
      q.options.forEach(function (opt, oi) {
        html += '<label class="opt" data-q="' + q.id + '" data-o="' + oi + '">' +
          '<input type="radio" name="' + q.id + '" value="' + oi + '">' +
          "<span>" + esc(opt) + "</span></label>";
      });
      html += '<div class="why" id="why-' + q.id + '" hidden></div></div>';
    });
    $("#quizRoot").innerHTML = html;
    $("#quizRoot").addEventListener("change", function (e) {
      if (e.target.type !== "radio" || submitted) return;
      answers[e.target.name] = parseInt(e.target.value, 10);
      updateProgress();
    });
    updateProgress();
  }

  function updateProgress() {
    var done = Object.keys(answers).length, total = data.questions.length;
    var el = $("#quizProgress");
    if (el) {
      el.innerHTML = '<div style="display:flex;justify-content:space-between;font-size:14px;color:var(--muted);margin-bottom:8px">' +
        "<span>أجبت على " + ar(done) + " من " + ar(total) + "</span><span>" + ar(Math.round((done / total) * 100)) + "%</span></div>" +
        '<div class="progress"><i style="width:' + Math.round((done / total) * 100) + '%"></i></div>';
    }
    var b = $("#submitBtn");
    if (b) b.disabled = done < total;
  }

  function grade() {
    var meta = data.meta, score = 0, total = meta.totalPoints, review = [];
    data.questions.forEach(function (q) {
      var correct = decodeAnswer(q.a), picked = answers[q.id];
      var ok = picked === correct;
      if (ok) score += q.points;
      review.push({ q: q, correct: correct, picked: picked, ok: ok });
    });
    return { score: score, total: total, review: review };
  }

  function showResult(res) {
    var meta = data.meta;
    var lv = levelFor(meta, res.score);
    var pct = Math.round((res.score / res.total) * 100);
    var color = lv.key === "advanced" ? "var(--ok)" : lv.key === "intermediate" ? "var(--gold2)" : "var(--warn)";
    var correctCount = res.review.filter(function (r) { return r.ok; }).length;

    var html = '<div class="result-card" id="resultCard">' +
      '<div class="score-ring" style="--p:' + pct + '%"><div style="text-align:center"><b>' + frac(ar(res.score), ar(res.total)) + "</b><small>" + ar(pct) + "%</small></div></div>" +
      '<div class="level-badge" style="color:' + color + ";border:1px solid " + color + ";background:rgba(255,255,255,.04)\">مستواك: " + esc(lv.name) + "</div>" +
      '<p style="color:var(--muted);max-width:60ch;margin:0 auto 6px">أجبت بشكل صحيح على ' + ar(correctCount) + " من " + ar(res.review.length) + " سؤالًا.</p>" +
      '<p style="color:#D6DFEA;max-width:64ch;margin:0 auto 18px">' + esc(lv.rec) + "</p>" +
      '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">' +
        '<a class="btn btn-gold" href="' + O.base() + 'course.html">ابدأ من المسار</a>' +
        '<button class="btn" id="retest">إعادة الاختبار</button>' +
        '<button class="btn" id="shareBtn">مشاركة النتيجة</button>' +
      "</div></div>";

    $("#resultZone").innerHTML = html;
    $("#resultZone").scrollIntoView({ behavior: "smooth", block: "start" });

    $("#retest").addEventListener("click", function () {
      submitted = false; answers = {}; $("#resultZone").innerHTML = "";
      render(); $("#quizRoot").scrollIntoView({ behavior: "smooth", block: "start" });
      $("#submitBtn").disabled = true;
      $("#submitBtn").textContent = "اعرض النتيجة";
    });
    $("#shareBtn").addEventListener("click", function () {
      var txt = "نتيجتي في اختبار تحديد المستوى التقني OSINT: " + res.score + " من " + res.total + " — مستوى " + lv.name;
      var url = location.href.split("?")[0];
      if (navigator.share) { navigator.share({ title: "اختبار مستوى OSINT", text: txt, url: url }).catch(function () {}); }
      else if (navigator.clipboard) { navigator.clipboard.writeText(txt + " " + url).then(function () { O.toast("تم نسخ النتيجة"); }); }
      else { O.toast(txt); }
    });

    O.patch(function (s) {
      s.test = { score: res.score, total: res.total, level: lv.key, levelName: lv.name, at: new Date().toISOString(), answers: answers };
    });
  }

  function reviewUI(res) {
    res.review.forEach(function (r) {
      var card = $("#q-" + r.q.id);
      if (!card) return;
      card.querySelectorAll(".opt").forEach(function (opt) {
        var oi = parseInt(opt.getAttribute("data-o"), 10);
        opt.style.cursor = "default";
        if (oi === r.correct) opt.classList.add("correct");
        if (oi === r.picked && !r.ok) opt.classList.add("wrong");
        var inp = opt.querySelector("input"); if (inp) inp.disabled = true;
      });
      var why = $("#why-" + r.q.id);
      why.hidden = false;
      why.innerHTML = (r.ok ? '<b style="color:var(--ok)">صحيح.</b> ' : r.picked == null ? '<b style="color:var(--warn)">لم تُجب.</b> ' : '<b style="color:var(--bad)">خطأ.</b> ') +
        "الإجابة الصحيحة: " + esc(r.q.options[r.correct]) + "<br>" + esc(r.q.why);
    });
  }

  function boot() {
    O.injectChrome();
    O.loadAll().then(function (d) {
      data = d.questions;
      render();
      $("#submitBtn").addEventListener("click", function () {
        if (submitted) return;
        if (Object.keys(answers).length < data.questions.length) { O.toast("أجب على كل الأسئلة الأول"); return; }
        submitted = true;
        var res = grade();
        reviewUI(res);
        showResult(res);
        this.disabled = true;
        this.textContent = "تم عرض النتيجة";
      });
    }).catch(function (e) {
      $("#quizRoot").innerHTML = '<div class="notice">' + esc(e.message) + "</div>";
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
