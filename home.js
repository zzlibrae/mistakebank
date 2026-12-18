/* 首页：三个索引卡的统计 + 随机自测 */
(function () {
  "use strict";

  var ALL = window.PY_QUESTIONS || [];
  var B = window.PyBank;
  var C = B.Custom;
  var esc = B.escapeHtml;

  /* ---------- 索引卡统计 ---------- */
  var withQuestions = B.TOPICS.filter(function (t) { return B.questionsInTopic(t.id).length > 0; }).length;
  document.getElementById("topicsStat").innerHTML =
    "<b>" + B.TOPICS.length + "</b> 个板块 · " + withQuestions + " 个已有错题";
  document.getElementById("levelsStat").innerHTML =
    "<b>" + B.LEVEL_GROUPS.length + "</b> 个难度档 · 共 " + ALL.length + " 题";
  document.getElementById("customStat").innerHTML =
    "<b>" + C.allEntries().length + "</b> 条笔记 · " + C.collections().length + " 个分类";

  /* ---------- 随机自测 ---------- */
  var levelSel = document.getElementById("quizLevel");
  var topicSel = document.getElementById("quizTopic");
  var customChk = document.getElementById("quizCustom");
  var drawBtn = document.getElementById("quizDraw");
  var stage = document.getElementById("quizStage");
  var stat = document.getElementById("quizStat");

  B.LEVEL_GROUPS.forEach(function (g) {
    var opt = document.createElement("option");
    opt.value = g.id;
    opt.textContent = "难度：" + g.label;
    levelSel.appendChild(opt);
  });
  B.TOPICS.forEach(function (t) {
    var opt = document.createElement("option");
    opt.value = t.id;
    opt.textContent = "板块：" + t.name;
    topicSel.appendChild(opt);
  });

  var current = null;
  var drawn = 0;
  var EMPTY = '<p class="quiz-empty">选好范围后点「抽一题」。先自己想一遍正确写法，再翻开解析对照。自建笔记在「全部难度 + 全部板块」时参与抽题。</p>';

  function pool() {
    var lv = levelSel.value;
    var tp = topicSel.value;
    var list = ALL.slice();
    if (lv !== "all") {
      var group = null;
      B.LEVEL_GROUPS.forEach(function (g) { if (g.id === lv) group = g; });
      var levels = group ? group.levels : [];
      list = list.filter(function (q) { return levels.indexOf(q.difficulty) !== -1; });
    }
    if (tp !== "all") {
      list = list.filter(function (q) { return (q.topics || []).indexOf(tp) !== -1; });
    }
    var items = list.map(function (q) { return { kind: "bank", id: q.id, q: q }; });
    if (customChk.checked && lv === "all" && tp === "all") {
      C.allEntries().forEach(function (e) {
        var col = C.getCollection(e.collectionId);
        items.push({ kind: "custom", id: e.id, e: e, colName: col ? col.name : "未分类" });
      });
    }
    return items;
  }

  function code(raw) {
    return raw ? B.renderRich("```python\n" + String(raw).replace(/\s+$/, "") + "\n```") : "";
  }

  function answerHtml(q) {
    return '<p class="gap-title">出错原因</p>' + B.renderRich(q.cause) +
      '<p class="gap-title">正确答案</p>' + B.renderRich(q.correct && q.correct.body) +
      code(q.correct && q.correct.code) +
      (q.correct && q.correct.naive ? '<p class="gap-title">只用 for / if / append 的版本</p>' + code(q.correct.naive) : "");
  }

  function renderCard() {
    if (!current) { stage.innerHTML = EMPTY; return; }
    var html;
    if (current.kind === "bank") {
      var q = current.q;
      var meta = B.difficultyMeta(q.difficulty);
      html = '<article class="quiz-card" style="--rank:' + B.rankVar(q.difficulty) + '">' +
        '<div class="qmeta"><span class="lv-badge">L' + q.difficulty + " " + esc(meta.label) + "</span>" +
        B.difficultyStars(q.difficulty) +
        '<span class="quiz-src">' + esc(q.source || "") + "</span></div>" +
        "<h3>" + esc(q.title) + "</h3>" +
        '<div class="quiz-q">' + B.renderRich(q.question) + "</div>" +
        '<div class="quiz-actions">' +
        '<button type="button" class="btn small" id="quizReveal">看解析与答案</button>' +
        '<button type="button" class="btn small ghost" id="quizNext">换一题</button>' +
        '<a class="linkbtn" href="question.html?id=' + encodeURIComponent(q.id) + '">完整错题（含错误解法）→</a></div>' +
        '<div class="quiz-answer" id="quizAnswer" hidden>' + answerHtml(q) + "</div></article>";
    } else {
      var e = current.e;
      html = '<article class="quiz-card" style="--rank:var(--d1)">' +
        '<div class="qmeta"><span class="lv-badge">自建笔记</span>' +
        '<span class="quiz-src">分类：' + esc(current.colName) + "</span></div>" +
        "<h3>" + esc(e.title) + "</h3>" +
        '<div class="quiz-q">' + (B.renderRich(e.body) || '<p class="quiz-note">这条笔记还没有写心得。</p>') + "</div>" +
        '<p class="quiz-note">这是你自建的笔记，没有标准答案，对照心得再写一遍就好。</p>' +
        '<div class="quiz-actions"><button type="button" class="btn small ghost" id="quizNext">换一题</button>' +
        '<a class="linkbtn" href="custom.html">去自建库编辑 →</a></div></article>';
    }
    stage.innerHTML = html;
    stat.textContent = "已抽 " + drawn + " 题 · 当前范围 " + pool().length + " 题";

    var reveal = document.getElementById("quizReveal");
    if (reveal) {
      reveal.addEventListener("click", function () {
        var box = document.getElementById("quizAnswer");
        var show = box.hidden;
        box.hidden = !show;
        reveal.textContent = show ? "收起解析" : "看解析与答案";
      });
    }
    document.getElementById("quizNext").addEventListener("click", draw);
  }

  function draw() {
    var p = pool();
    if (!p.length) {
      current = null;
      stage.innerHTML = '<p class="quiz-empty">这个范围还没有题，换个难度或板块试试。</p>';
      stat.textContent = "";
      return;
    }
    current = B.pickRandom(p, current && current.id);
    drawn += 1;
    renderCard();
  }

  function resetPool() {
    current = null;
    stage.innerHTML = EMPTY;
    stat.textContent = "当前范围 " + pool().length + " 题";
  }

  drawBtn.addEventListener("click", draw);
  levelSel.addEventListener("change", resetPool);
  topicSel.addEventListener("change", resetPool);
  customChk.addEventListener("change", resetPool);

  B.wireCopy(stage);
})();
