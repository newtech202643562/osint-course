/* OSINT Platform v1 — page renderers */
(function () {
  "use strict";
  var O = window.OSINT;
  var esc = O.esc, ar = O.ar, frac = O.frac, $ = O.$, base = O.base;

  function qs(name) {
    var m = new RegExp("[?&]" + name + "=([^&]*)").exec(location.search);
    return m ? decodeURIComponent(m[1]) : "";
  }
  function pctBar(p) { return '<div class="progress"><i style="width:' + p + '%"></i></div>'; }

  /* ================= course ================= */
  function renderCourse() {
    O.loadAll().then(function (d) {
      var course = d.course, labs = d.labs;
      var st = O.stats(course, labs);
      var host = $("#courseRoot");
      var html = "";
      html += '<div class="panel-card" style="margin-bottom:26px">' +
        '<h4>تقدمك في المسار</h4>' +
        '<div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:14px;color:var(--muted)">' +
        "<span>" + ar(st.lessonsDone) + " من " + ar(st.totalLessons) + " دروس</span><span>" + ar(st.pct) + "%</span></div>" +
        pctBar(st.pct) + "</div>";

      course.units.forEach(function (u, i) {
        var lessons = course.lessons.filter(function (l) { return l.unitId === u.id; });
        var done = lessons.filter(function (l) { return st.s.lessons[l.id] && st.s.lessons[l.id].done; }).length;
        html += '<div class="unit"><div class="unit-head">' +
          '<div class="idx">' + ar(i + 1) + "</div>" +
          "<div><h3>" + esc(u.title) + '</h3><p>' + esc(u.summary) + "</p></div>" +
          '<div style="margin-inline-start:auto"><span class="pill' + (done === lessons.length ? " ok" : "") + '">' + (done === 0 ? "لم يبدأ" : frac(ar(done), ar(lessons.length)) + " مكتمل") + "</span></div>" +
          "</div><div class=\"unit-body\">";
        lessons.forEach(function (l, j) {
          var doneL = st.s.lessons[l.id] && st.s.lessons[l.id].done;
          html += '<a class="lesson-row" href="' + base() + "lesson.html?l=" + l.id + '">' +
            '<span class="l-idx">' + ar(j + 1) + "</span>" +
            '<span class="l-main"><span class="l-title">' + esc(l.title) + "</span>" +
            '<span class="l-meta">' + ar(l.minutes) + " دقيقة · " + esc(l.level) + "</span></span>" +
            '<span class="pill' + (doneL ? " ok" : "") + '">' + (doneL ? "مكتمل" : "ابدأ") + "</span></a>";
        });
        html += "</div></div>";
      });

      html += '<div class="notice" style="margin-top:22px"><div><b>ملاحظة v1:</b> ' + esc(course.meta.v1Notice) + "</div></div>";
      host.innerHTML = html;
    }).catch(function (e) { $("#courseRoot").innerHTML = '<div class="notice">' + esc(e.message) + "</div>"; });
  }

  /* ================= lesson ================= */
  function renderLesson() {
    var id = qs("l");
    O.loadAll().then(function (d) {
      var course = d.course, labs = d.labs;
      var idx = course.lessons.findIndex(function (l) { return l.id === id; });
      if (idx < 0) { $("#lessonRoot").innerHTML = '<div class="notice">الدرس غير موجود. <a href="' + base() + 'course.html">ارجع للمسار</a></div>'; return; }
      var l = course.lessons[idx];
      var unit = course.units.filter(function (u) { return u.id === l.unitId; })[0];
      var st = O.stats(course, labs);
      var done = !!(st.s.lessons[l.id] && st.s.lessons[l.id].done);
      var prev = course.lessons[idx - 1], next = course.lessons[idx + 1];
      document.title = l.title + " — " + (window.SITE || {}).title;

      var body = "";
      l.sections.forEach(function (sec) {
        body += "<h2>" + esc(sec.h) + "</h2>";
        if (sec.p) body += "<p>" + esc(sec.p) + "</p>";
        if (sec.list) body += "<ul>" + sec.list.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>";
      });

      var notes = (st.s.notes && st.s.notes[l.id]) || "";
      var html = '<div class="crumbs"><a href="' + base() + 'index.html">الرئيسية</a><span>·</span>' +
        '<a href="' + base() + 'course.html">المسار</a><span>·</span><span>' + esc(unit ? unit.title : "") + "</span></div>" +
        '<h1 style="font-size:clamp(22px,3vw,34px)">' + esc(l.title) + "</h1>" +
        '<div class="meta-row" style="margin-bottom:22px"><span>' + ar(l.minutes) + ' دقيقة</span><span>' + esc(l.level) + "</span>" +
        '<span class="pill' + (done ? " ok" : "") + '">' + (done ? "مكتمل" : "غير مكتمل") + "</span></div>" +
        '<div class="lesson-grid"><div>' +
          '<div class="content-card">' +
            '<div class="video-slot">فيديو الدرس — يُضاف مع الإطلاق الكامل</div>' +
            body +
            '<h2>ملاحظات المحاضر</h2><ul>' + l.notes.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + "</ul>" +
          "</div>" +
          '<div class="content-card" style="margin-top:18px">' +
            '<h2 style="margin-top:0">ملاحظاتك على الدرس</h2>' +
            '<textarea id="noteBox" placeholder="اكتب ملاحظاتك أو أسئلتك…">' + esc(notes) + "</textarea>" +
            '<div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap">' +
              '<button class="btn btn-gold" id="doneBtn">' + (done ? "تم الإكمال ✓" : "علّم الدرس كمكتمل") + "</button>" +
              '<button class="btn" id="saveNote">حفظ الملاحظات</button>' +
            "</div>" +
          "</div>" +
          '<div class="nav-lessons">' +
            (prev ? '<a class="btn btn-sm" href="' + base() + "lesson.html?l=" + prev.id + '">→ ' + esc(prev.title) + "</a>" : "<span></span>") +
            (next ? '<a class="btn btn-sm" href="' + base() + "lesson.html?l=" + next.id + '">' + esc(next.title) + " ←</a>" : "<span></span>") +
          "</div>" +
        "</div>" +
        '<aside class="side-card"><h4>أهداف الدرس</h4><ul class="ticks">' +
          l.objectives.map(function (o) { return "<li>" + esc(o) + "</li>"; }).join("") +
        "</ul>" +
        '<h4 style="margin-top:20px">المسار</h4>' + pctBar(st.pct) +
        '<div style="font-size:13px;color:var(--dim);margin-top:8px">' + ar(st.lessonsDone) + " من " + ar(st.totalLessons) + " دروس · " + ar(st.labsDone) + " من " + ar(st.totalLabs) + " معامل</div>" +
        "</aside></div>";
      $("#lessonRoot").innerHTML = html;

      $("#saveNote").addEventListener("click", function () {
        var v = $("#noteBox").value;
        O.patch(function (s) { s.notes = s.notes || {}; s.notes[l.id] = v; });
        O.toast("تم حفظ الملاحظات على جهازك");
      });
      $("#doneBtn").addEventListener("click", function () {
        O.patch(function (s) { s.lessons[l.id] = { done: true, at: new Date().toISOString() }; });
        O.toast("تم تسجيل إكمال الدرس");
        this.textContent = "تم الإكمال ✓"; this.classList.add("btn-gold");
      });
    });
  }

  /* ================= labs list ================= */
  function renderLabs() {
    O.loadAll().then(function (d) {
      var course = d.course, labs = d.labs;
      var st = O.stats(course, labs);
      var html = '<div class="sec-head"><span class="kicker">VIRTUAL LABS</span><h2>المعامل الافتراضية</h2>' +
        '<p>أربعة تمارين موجهة بخطوات ومهام ومخرجات. كل معمل على أهداف مصرح بها أو بيانات عامة، وبأسلوب سلبي فقط.</p></div>';
      labs.labs.forEach(function (lb, i) {
        var done = st.s.labs[lb.id] && st.s.labs[lb.id].done;
        var les = course.lessons.filter(function (l) { return l.id === lb.lessonId; })[0];
        html += '<div class="card" style="margin-bottom:14px">' +
          '<div style="display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap">' +
            '<span class="num">LAB ' + ar(i + 1) + "</span>" +
            '<div style="flex:1;min-width:220px"><h3 style="margin-bottom:6px">' + esc(lb.title.replace(/^المعمل [٠-٩]+ — /, "")) + "</h3>" +
            '<p>' + esc(lb.goal) + "</p>" +
            '<div class="meta-row" style="margin-top:10px"><span>' + ar(lb.minutes) + ' دقيقة</span><span>' + esc(lb.level) + "</span>" +
            (les ? "<span>مرتبط بـ " + esc(les.title) + "</span>" : "") + "</div></div>" +
            '<div style="display:flex;flex-direction:column;gap:8px;align-items:flex-end">' +
              '<span class="pill' + (done ? " ok" : "") + '">' + (done ? "تم التسليم" : "لم يبدأ") + "</span>" +
              '<a class="btn btn-sm' + (done ? "" : " btn-gold") + '" href="' + base() + "lab.html?l=" + lb.id + '">' + (done ? "مراجعة" : "ابدأ المعمل") + "</a>" +
            "</div></div></div>";
      });
      $("#labsRoot").innerHTML = html;
    });
  }

  /* ================= lab ================= */
  function renderLab() {
    var id = qs("l");
    O.loadAll().then(function (d) {
      var course = d.course, labs = d.labs;
      var lb = labs.labs.filter(function (x) { return x.id === id; })[0];
      if (!lb) { $("#labRoot").innerHTML = '<div class="notice">المعمل غير موجود. <a href="' + base() + 'labs.html">ارجع للمعامل</a></div>'; return; }
      var st = O.stats(course, labs);
      var saved = st.s.labs[lb.id] || {};
      document.title = lb.title + " — " + (window.SITE || {}).title;
      var les = course.lessons.filter(function (l) { return l.id === lb.lessonId; })[0];

      var steps = lb.steps.map(function (s, i) {
        return '<div class="lab-step"><div class="st"><span class="n">' + ar(i + 1) + "</span><b>" + esc(s.t) + "</b></div><p>" + esc(s.d) + "</p></div>";
      }).join("");

      var html = '<div class="crumbs"><a href="' + base() + 'index.html">الرئيسية</a><span>·</span><a href="' + base() + 'labs.html">المعامل</a></div>' +
        '<h1 style="font-size:clamp(22px,3vw,32px)">' + esc(lb.title) + "</h1>" +
        '<div class="meta-row" style="margin-bottom:20px"><span>' + ar(lb.minutes) + ' دقيقة</span><span>' + esc(lb.level) + "</span>" +
        (les ? '<span><a href="' + base() + "lesson.html?l=" + les.id + '">الدرس المرتبط: ' + esc(les.title) + "</a></span>" : "") +
        '<span class="pill' + (saved.done ? " ok" : "") + '">' + (saved.done ? "تم التسليم" : "لم يبدأ") + "</span></div>" +
        '<div class="lesson-grid"><div>' +
          '<div class="content-card"><h2 style="margin-top:0">الهدف</h2><p>' + esc(lb.goal) + "</p>" +
          '<div class="notice" style="margin:16px 0"><div><b>نطاق العمل:</b> ' + esc(lb.scope) + "</div></div>" +
          "<h2>الخطوات</h2>" + steps +
          "<h2>المهام</h2><ul>" + lb.tasks.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" +
          "<h2>المخرجات المطلوبة</h2>" +
          lb.deliverables.map(function (dv) { return '<div class="lab-step"><div class="st"><b>' + esc(dv.t) + "</b></div><p>" + esc(dv.d) + "</p></div>"; }).join("") +
          "</div>" +
          '<div class="content-card" style="margin-top:18px">' +
            "<h2 style=\"margin-top:0\">تسليم المخرجات</h2>" +
            '<label class="fld"><span>اكتب مخرجاتك هنا (تُحفظ على جهازك)</span>' +
            '<textarea id="deliv" style="min-height:220px" placeholder="اكتب التقرير أو الملخص، مع المصادر وأوقات الوصول…">' + esc(saved.text || "") + "</textarea></label>" +
            '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
              '<button class="btn btn-gold" id="submitLab">حفظ وتسليم</button>' +
              '<button class="btn" id="downloadDeliv">تنزيل المخرج (txt)</button>' +
            "</div>" +
            '<div class="hint">التسليم في v1 محلي فقط. التسليم المركزي للمدرب في المرحلة الجاية.</div>' +
          "</div>" +
        "</div>" +
        '<aside class="side-card"><h4>الأدوات والمصادر</h4><ul class="ticks">' +
          lb.materials.map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("") + "</ul>" +
          '<h4 style="margin-top:20px">معايير التقييم</h4>' +
          lb.rubric.map(function (r) { return '<div class="stat"><span>' + esc(r.item) + "</span><b>" + ar(r.points) + "</b></div>"; }).join("") +
        "</aside></div>";
      $("#labRoot").innerHTML = html;

      $("#submitLab").addEventListener("click", function () {
        var v = $("#deliv").value.trim();
        if (v.length < 80) { O.toast("اكتب مخرجًا حقيقيًا (٨٠ حرفًا على الأقل) قبل التسليم"); return; }
        O.patch(function (s) { s.labs[lb.id] = { done: true, text: v, at: new Date().toISOString() }; });
        O.toast("تم حفظ المخرج وتسجيل المعمل كمكتمل");
        var p = $(".meta-row .pill"); if (p) { p.textContent = "تم التسليم"; p.classList.add("ok"); }
      });
      $("#downloadDeliv").addEventListener("click", function () {
        var v = $("#deliv").value || "";
        var blob = new Blob([lb.title + "\n\n" + v], { type: "text/plain;charset=utf-8" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = lb.id + "-deliverable.txt";
        a.click(); URL.revokeObjectURL(a.href);
      });
    });
  }

  /* ================= dashboard ================= */
  function renderDashboard() {
    O.loadAll().then(function (d) {
      var course = d.course, labs = d.labs;
      var st = O.stats(course, labs), s = st.s;
      var ready = O.certReady(course, labs);
      var test = s.test || null;
      var levelName = "";
      if (test) {
        var lv = d.questions.meta.levels.slice().sort(function (a, b) { return b.min - a.min; })
          .filter(function (x) { return test.score >= x.min; })[0];
        levelName = lv ? lv.name : "";
      }
      var html = '<div class="sec-head"><span class="kicker">STUDENT DESK</span><h2>لوحة الطالب</h2>' +
        '<p>كل ما هنا محفوظ على جهازك فقط. لو مسحت بيانات المتصفح، بيروح معاها.</p></div>' +
        '<div class="kpis">' +
          '<div class="kpi"><b>' + frac(ar(st.lessonsDone), ar(st.totalLessons)) + "</b><span>دروس مكتملة</span></div>" +
          '<div class="kpi"><b>' + frac(ar(st.labsDone), ar(st.totalLabs)) + "</b><span>معامل مسلّمة</span></div>" +
          '<div class="kpi"><b>' + (test ? frac(ar(test.score), ar(test.total)) : "—") + "</b><span>نتيجة الاختبار</span></div>" +
          '<div class="kpi"><b>' + (levelName || "—") + "</b><span>مستواك المقترح</span></div>" +
        "</div>" +
        '<div style="display:flex;justify-content:space-between;font-size:14px;color:var(--muted);margin-bottom:8px"><span>إجمالي التقدم</span><span>' + ar(st.pct) + "%</span></div>" +
        pctBar(st.pct) +
        '<div class="lesson-grid" style="margin-top:26px"><div>' +
          '<div class="content-card"><h2 style="margin-top:0">بياناتك</h2>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">' +
              '<label class="fld"><span>الاسم</span><input type="text" id="pName" value="' + esc(s.learner.name || "") + '" placeholder="اسمك"></label>' +
              '<label class="fld"><span>البريد الإلكتروني (اختياري)</span><input type="email" id="pMail" value="' + esc(s.learner.email || "") + '" placeholder="you@example.com"></label>' +
            "</div>" +
            '<label class="fld"><span>هدفك من الكورس</span><input type="text" id="pGoal" value="' + esc(s.learner.goal || "") + '" placeholder="مثال: بناء مهارة تحقق للمحتوى الصحفي"></label>' +
            '<button class="btn btn-gold btn-sm" id="saveProfile">حفظ البيانات</button>' +
          "</div>" +
          '<div class="content-card" style="margin-top:18px"><h2 style="margin-top:0">الدروس</h2>' +
            '<table class="tbl"><thead><tr><th>الدرس</th><th>الحالة</th><th></th></tr></thead><tbody>' +
            course.lessons.map(function (l) {
              var dn = s.lessons[l.id] && s.lessons[l.id].done;
              return "<tr><td>" + esc(l.title) + "</td><td>" + (dn ? '<span class="pill ok">مكتمل</span>' : '<span class="pill">غير مكتمل</span>') +
                '</td><td><a class="btn btn-sm" href="' + base() + "lesson.html?l=" + l.id + '">فتح</a></td></tr>';
            }).join("") + "</tbody></table></div>" +
          '<div class="content-card" style="margin-top:18px"><h2 style="margin-top:0">مخرجاتك</h2>' +
            '<table class="tbl"><thead><tr><th>المعمل</th><th>الحالة</th><th>المخرج</th></tr></thead><tbody>' +
            labs.labs.map(function (lb) {
              var rec = s.labs[lb.id] || {};
              return "<tr><td>" + esc(lb.title.replace(/^المعمل [٠-٩]+ — /, "")) + "</td><td>" +
                (rec.done ? '<span class="pill ok">مسلّم</span>' : '<span class="pill">—</span>') + "</td><td>" +
                (rec.text ? '<span style="color:var(--muted);font-size:13.5px">' + esc(rec.text.slice(0, 70)) + "…</span>" : "—") + "</td></tr>";
            }).join("") + "</tbody></table></div>" +
        "</div>" +
        '<aside class="side-card"><h4>الشهادة</h4>' +
          (ready ? '<p style="color:var(--ok);font-size:14.5px">مؤهل لإصدار شهادة إكمال المسار.</p><a class="btn btn-gold" href="#certZone">اعرض الشهادة</a>'
                 : '<p style="font-size:14.5px;color:var(--muted)">مقفولة: تُفتح بعد إكمال ' + ar(st.totalLessons) + ' دروس، وتسليم ' + ar(st.totalLabs) + ' معامل، وأداء الاختبار.</p>') +
          '<h4 style="margin-top:20px">الحالة</h4>' +
          '<div class="stat"><span>الاختبار</span><b>' + (st.testDone ? "تم" : "لم يُؤدَّ") + "</b></div>" +
          '<div class="stat"><span>المعامل</span><b>' + frac(ar(st.labsDone), ar(st.totalLabs)) + "</b></div>" +
          '<div class="stat"><span>الدروس</span><b>' + frac(ar(st.lessonsDone), ar(st.totalLessons)) + "</b></div>" +
          '<a class="btn btn-sm" style="margin-top:14px;width:100%" href="' + base() + 'test/">' + (st.testDone ? "إعادة الاختبار" : "ابدأ الاختبار") + "</a>" +
        "</aside></div>" +
        '<div id="certZone" style="margin-top:26px"></div>';
      $("#dashRoot").innerHTML = html;

      $("#saveProfile").addEventListener("click", function () {
        O.patch(function (st2) {
          st2.learner = { name: $("#pName").value.trim(), email: $("#pMail").value.trim(), goal: $("#pGoal").value.trim() };
        });
        O.toast("تم حفظ البيانات على جهازك");
      });
      if (ready) {
        $("#certZone").innerHTML = certHTML(course, st, levelName) +
          '<div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap">' +
          '<button class="btn btn-gold btn-sm" id="printCert">طباعة / حفظ PDF</button>' +
          '<span class="hint">تُفتح نافذة الطباعة — اختر «حفظ كـ PDF».</span></div>';
        $("#printCert").addEventListener("click", function () { window.print(); });
      } else {
        var needL = st.totalLessons - st.lessonsDone, needLab = st.totalLabs - st.labsDone;
        $("#certZone").innerHTML = '<div class="content-card" id="certLocked" style="text-align:center;border-style:dashed">' +
          '<h2 style="margin-top:0">الشهادة مقفولة</h2>' +
          '<p style="color:var(--muted);max-width:56ch;margin:0 auto 14px">الشهادة تُفتح عند إكمال ١٠٠٪ من المسار: كل الدروس، وكل المعامل بمخرجاتها، وأداء الاختبار.</p>' +
          '<div style="display:inline-flex;gap:10px;flex-wrap:wrap;justify-content:center">' +
          '<span class="pill' + (needL === 0 ? " ok" : "") + '">باقي ' + ar(needL) + ' دروس</span>' +
          '<span class="pill' + (needLab === 0 ? " ok" : "") + '">باقي ' + ar(needLab) + ' معامل</span>' +
          '<span class="pill' + (st.testDone ? " ok" : "") + '">' + (st.testDone ? "الاختبار تم" : "الاختبار لم يُؤدَّ") + '</span></div>' +
          '<div style="margin-top:16px"><a class="btn btn-sm btn-gold" href="' + base() + 'course.html">كمّل المسار</a></div></div>';
      }
    });
  }

  function certHTML(course, st, levelName) {
    var name = (st.s.learner.name || "").trim() || "اسمك هنا";
    var date = new Date().toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" });
    var S = window.SITE || {};
    return '<div class="cert" id="certBlock">' +
      '<div class="cert-top"><span class="code">' + esc(S.brand || "") + "</span> · " + esc(S.briefing || "") + " · " + esc(S.tlp || "") + "</div>" +
      '<h2 class="cert-title">شهادة إكمال المسار</h2>' +
      '<div class="cert-name">' + esc(name) + "</div>" +
      '<p class="cert-body">أكمل مسار «' + esc(S.title || "") + "» (" + ar(course.lessons.length) + " دروس و" + ar(4) + " معامل افتراضية) وأدى اختبار تحديد المستوى بمستوى " + esc(levelName || "—") + ".</p>" +
      '<div class="cert-foot"><div><b>' + esc(S.instructor || "") + "</b><br>" + esc(S.instructorRole || "") + "</div>" +
      "<div>" + date + "<br>النسخة: v1 (عرض)</div></div>" +
      '<div class="cert-note">شهادة عرض غير معتمدة — النسخة النهائية بعد الإطلاق</div></div>';
  }

  /* ================= boot ================= */
  function boot() {
    O.injectChrome();
    var page = document.body.getAttribute("data-page");
    if (page === "course") renderCourse();
    else if (page === "lesson") renderLesson();
    else if (page === "labs") renderLabs();
    else if (page === "lab") renderLab();
    else if (page === "dash") renderDashboard();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
