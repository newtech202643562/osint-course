/* لوحة إدارة محلية — تعديل محتوى v1 وحفظه على الجهاز */
(function () {
  "use strict";
  var O = window.OSINT, esc = O.esc, ar = O.ar, $ = O.$;
  var K = "k9Qx2-SDX26";
  var data = null, tab = "lessons";

  function enc(idx) {
    var salt = Math.random().toString(36).slice(2, 8);
    var payload = salt + "|" + idx + "|0";
    var out = "";
    for (var i = 0; i < payload.length; i++) out += String.fromCharCode(payload.charCodeAt(i) ^ K.charCodeAt(i % K.length));
    return btoa(out);
  }
  function dec(e) {
    var raw = atob(e), out = "";
    for (var i = 0; i < raw.length; i++) out += String.fromCharCode(raw.charCodeAt(i) ^ K.charCodeAt(i % K.length));
    return parseInt(out.split("|")[1], 10);
  }
  function saveOverrides(o) {
    localStorage.setItem(O.OVR, JSON.stringify(o));
    O.toast("تم الحفظ محليًا — التعديلات تظهر في كل الصفحات على جهازك");
  }
  function ovr() { return O.getOverrides(); }

  function tabs() {
    var t = [["lessons", "الدروس"], ["labs", "المعامل"], ["questions", "الأسئلة"]];
    return '<div class="tabs">' + t.map(function (x) {
      return '<button class="tab' + (tab === x[0] ? " active" : "") + '" data-tab="' + x[0] + '">' + x[1] + "</button>";
    }).join("") + "</div>";
  }

  function renderLessons() {
    var html = "";
    data.course.lessons.forEach(function (l) {
      html += '<div class="content-card" style="margin-bottom:12px">' +
        '<div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center">' +
        '<div><b style="font-size:16px">' + esc(l.title) + "</b><div class=\"hint\"><span class=\"code\">" + esc(l.id) + "</span> · " + ar(l.minutes) + " دقيقة · " + esc(l.level) + "</div></div>" +
        '<button class="btn btn-sm" data-edit-lesson="' + l.id + '">تعديل</button></div>' +
        '<div id="ed-' + l.id + '"></div></div>';
    });
    return html;
  }

  function editLesson(id) {
    var l = data.course.lessons.filter(function (x) { return x.id === id; })[0];
    var box = $("#ed-" + id);
    if (box.dataset.open) { box.innerHTML = ""; box.dataset.open = ""; return; }
    box.dataset.open = "1";
    box.innerHTML = '<div style="margin-top:14px;border-top:1px solid var(--line);padding-top:14px">' +
      '<label class="fld"><span>العنوان</span><input type="text" id="t-' + id + '" value="' + esc(l.title) + '"></label>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">' +
      '<label class="fld"><span>المدة (دقيقة)</span><input type="number" id="m-' + id + '" value="' + l.minutes + '"></label>' +
      '<label class="fld"><span>المستوى</span><select id="lv-' + id + '">' +
        ["مبتدئ", "متوسط", "متقدم"].map(function (x) { return '<option' + (x === l.level ? " selected" : "") + ">" + x + "</option>"; }).join("") +
      "</select></label></div>" +
      '<label class="fld"><span>الأهداف (سطر لكل هدف)</span><textarea id="ob-' + id + '">' + esc((l.objectives || []).join("\n")) + "</textarea></label>" +
      '<label class="fld"><span>ملاحظات المحاضر (سطر لكل ملاحظة)</span><textarea id="nt-' + id + '">' + esc((l.notes || []).join("\n")) + "</textarea></label>" +
      '<button class="btn btn-gold btn-sm" data-save-lesson="' + id + '">حفظ التعديل</button></div>';
  }

  function saveLesson(id) {
    var o = ovr(); o.lessons = o.lessons || {};
    o.lessons[id] = {
      title: $("#t-" + id).value.trim(),
      minutes: parseInt($("#m-" + id).value, 10) || 0,
      level: $("#lv-" + id).value,
      objectives: $("#ob-" + id).value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean),
      notes: $("#nt-" + id).value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean)
    };
    saveOverrides(o); reload();
  }

  function renderLabs() {
    return data.labs.labs.map(function (lb) {
      return '<div class="content-card" style="margin-bottom:12px">' +
        '<div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center">' +
        '<div><b style="font-size:16px">' + esc(lb.title) + "</b><div class=\"hint\"><span class=\"code\">" + esc(lb.id) + "</span> · " + ar(lb.minutes) + " دقيقة</div></div>" +
        '<button class="btn btn-sm" data-edit-lab="' + lb.id + '">تعديل</button></div>' +
        '<div id="el-' + lb.id + '"></div></div>';
    }).join("");
  }
  function editLab(id) {
    var lb = data.labs.labs.filter(function (x) { return x.id === id; })[0];
    var box = $("#el-" + id);
    if (box.dataset.open) { box.innerHTML = ""; box.dataset.open = ""; return; }
    box.dataset.open = "1";
    box.innerHTML = '<div style="margin-top:14px;border-top:1px solid var(--line);padding-top:14px">' +
      '<label class="fld"><span>العنوان</span><input type="text" id="lt-' + id + '" value="' + esc(lb.title) + '"></label>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">' +
      '<label class="fld"><span>المدة</span><input type="number" id="lm-' + id + '" value="' + lb.minutes + '"></label>' +
      '<label class="fld"><span>المستوى</span><select id="llv-' + id + '">' +
        ["مبتدئ", "متوسط", "متقدم"].map(function (x) { return '<option' + (x === lb.level ? " selected" : "") + ">" + x + "</option>"; }).join("") + "</select></label></div>" +
      '<label class="fld"><span>الهدف</span><textarea id="lg-' + id + '">' + esc(lb.goal) + "</textarea></label>" +
      '<label class="fld"><span>نطاق العمل</span><textarea id="ls-' + id + '">' + esc(lb.scope) + "</textarea></label>" +
      '<button class="btn btn-gold btn-sm" data-save-lab="' + id + '">حفظ التعديل</button></div>';
  }
  function saveLab(id) {
    var o = ovr(); o.labs = o.labs || {};
    o.labs[id] = {
      title: $("#lt-" + id).value.trim(), minutes: parseInt($("#lm-" + id).value, 10) || 0,
      level: $("#llv-" + id).value, goal: $("#lg-" + id).value.trim(), scope: $("#ls-" + id).value.trim()
    };
    saveOverrides(o); reload();
  }

  function renderQuestions() {
    return data.questions.questions.map(function (q, i) {
      return '<div class="content-card" style="margin-bottom:12px">' +
        '<div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center">' +
        '<div><b style="font-size:15.5px">' + ar(i + 1) + ". " + esc(q.q.slice(0, 90)) + (q.q.length > 90 ? "…" : "") + "</b>" +
        '<div class="hint"><span class="code">' + esc(q.id) + "</span> · " + esc(q.topic) + " · " + esc(q.level) + " · " + ar(q.points) + " نقطة</div></div>" +
        '<button class="btn btn-sm" data-edit-q="' + q.id + '">تعديل</button></div>' +
        '<div id="eq-' + q.id + '"></div></div>';
    }).join("");
  }
  function editQ(id) {
    var q = data.questions.questions.filter(function (x) { return x.id === id; })[0];
    var box = $("#eq-" + id);
    if (box.dataset.open) { box.innerHTML = ""; box.dataset.open = ""; return; }
    box.dataset.open = "1";
    var cur = dec(q.a);
    box.innerHTML = '<div style="margin-top:14px;border-top:1px solid var(--line);padding-top:14px">' +
      '<label class="fld"><span>السؤال</span><textarea id="qq-' + id + '">' + esc(q.q) + "</textarea></label>" +
      q.options.map(function (o, i) {
        return '<label class="fld"><span>خيار ' + ar(i + 1) + "</span><input type=\"text\" id=\"qo-" + id + "-" + i + '" value="' + esc(o) + '"></label>';
      }).join("") +
      '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px">' +
      '<label class="fld"><span>الإجابة الصحيحة</span><select id="qa-' + id + '">' +
        [0, 1, 2, 3].map(function (i) { return '<option value="' + i + '"' + (i === cur ? " selected" : "") + ">خيار " + ar(i + 1) + "</option>"; }).join("") + "</select></label>" +
      '<label class="fld"><span>النقاط</span><input type="number" id="qp-' + id + '" value="' + q.points + '"></label>' +
      '<label class="fld"><span>المستوى</span><select id="ql-' + id + '">' +
        ["مبتدئ", "متوسط", "متقدم"].map(function (x) { return '<option' + (x === q.level ? " selected" : "") + ">" + x + "</option>"; }).join("") + "</select></label></div>" +
      '<label class="fld"><span>شرح الإجابة</span><textarea id="qw-' + id + '">' + esc(q.why) + "</textarea></label>" +
      '<button class="btn btn-gold btn-sm" data-save-q="' + id + '">حفظ التعديل</button></div>';
  }
  function saveQ(id) {
    var o = ovr(); o.questions = o.questions || {};
    var opts = [0, 1, 2, 3].map(function (i) { return $("#qo-" + id + "-" + i).value.trim(); });
    o.questions[id] = {
      q: $("#qq-" + id).value.trim(), options: opts, a: enc(parseInt($("#qa-" + id).value, 10)),
      points: parseInt($("#qp-" + id).value, 10) || 1, level: $("#ql-" + id).value, why: $("#qw-" + id).value.trim()
    };
    saveOverrides(o); reload();
  }

  function exportJSON() {
    var out = {
      course: data.course, labs: data.labs,
      questions: {
        meta: data.questions.meta,
        questions: data.questions.questions.map(function (q) {
          return { id: q.id, topic: q.topic, level: q.level, points: q.points, q: q.q, options: q.options, answer: dec(q.a), why: q.why };
        })
      }
    };
    var blob = new Blob([JSON.stringify(out, null, 2)], { type: "application/json;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "osint-content-export.json"; a.click(); URL.revokeObjectURL(a.href);
    O.toast("تم تصدير المحتوى (الإجابات مفكوكة للتعديل)");
  }

  function reload() {
    O.loadAll().then(function (d) {
      data = d;
      var body = tab === "lessons" ? renderLessons() : tab === "labs" ? renderLabs() : renderQuestions();
      $("#admBody").innerHTML = body;
      wire();
    });
  }

  function wire() {
    document.querySelectorAll("[data-tab]").forEach(function (b) {
      b.onclick = function () { tab = b.getAttribute("data-tab"); reload(); document.querySelectorAll("[data-tab]").forEach(function (x) { x.classList.toggle("active", x === b); }); };
    });
    document.querySelectorAll("[data-edit-lesson]").forEach(function (b) { b.onclick = function () { editLesson(b.getAttribute("data-edit-lesson")); }; });
    document.querySelectorAll("[data-save-lesson]").forEach(function (b) { b.onclick = function () { saveLesson(b.getAttribute("data-save-lesson")); }; });
    document.querySelectorAll("[data-edit-lab]").forEach(function (b) { b.onclick = function () { editLab(b.getAttribute("data-edit-lab")); }; });
    document.querySelectorAll("[data-save-lab]").forEach(function (b) { b.onclick = function () { saveLab(b.getAttribute("data-save-lab")); }; });
    document.querySelectorAll("[data-edit-q]").forEach(function (b) { b.onclick = function () { editQ(b.getAttribute("data-edit-q")); }; });
    document.querySelectorAll("[data-save-q]").forEach(function (b) { b.onclick = function () { saveQ(b.getAttribute("data-save-q")); }; });
  }

  function boot() {
    O.injectChrome();
    O.loadAll().then(function (d) {
      data = d;
      $("#admRoot").innerHTML =
        '<div class="sec-head"><span class="kicker">ADMIN</span><h2>لوحة الإدارة</h2>' +
        '<p>تعديل الدروس والمعامل والأسئلة. التعديلات في v1 تُحفظ على هذا الجهاز فقط وتظهر فورًا في كل الصفحات. لتغيير دائم على الموقع، صدّر JSON واستبدل ملفات data/.</p></div>' +
        '<div class="notice" style="margin-bottom:18px"><div><b>مهم:</b> لوحة الإدارة في v1 محلية بلا تسجيل دخول، فلا تنشرها على رابط عام قبل ربطها بحسابات حقيقية (Apps Script + Sheets) في المرحلة الجاية.</div></div>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:18px">' +
          '<button class="btn btn-gold btn-sm" id="expBtn">تصدير JSON</button>' +
          '<button class="btn btn-sm" id="resetBtn">مسح التعديلات المحلية</button>' +
        "</div>" +
        tabs() + '<div id="admBody"></div>';
      wire();
      $("#expBtn").onclick = exportJSON;
      $("#resetBtn").onclick = function () { localStorage.removeItem(O.OVR); O.toast("تم مسح التعديلات المحلية"); reload(); };
      reload();
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
