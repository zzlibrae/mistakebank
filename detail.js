/* 详情页：题目内容 → 错误解法 → 出错原因与漏洞知识点 → 正确答案 */
(function () {
  "use strict";

  var ALL = window.PY_QUESTIONS || [];
  var B = window.PyBank;
  var host = document.getElementById("detail");
  var pos = document.getElementById("mastPos");

  var id = new URLSearchParams(location.search).get("id");
  var ordered = B.sortedQuestions(ALL, "asc");
  var index = -1;
  for (var i = 0; i < ordered.length; i++) if (ordered[i].id === id) index = i;
  var q = index === -1 ? null : ordered[index];

  if (!q) {
    host.innerHTML = '<section class="lede"><p class="kicker">Not Found</p>' +
      "<h1>没找到这道错题。</h1>" +
      "<p>链接里的 <code>id</code> 不在题库里，可能题目被改名或还没录入。</p>" +
      '<p style="margin-top:20px"><a class="btn ghost" href="index.html" style="display:inline-block;text-decoration:none">回到首页</a></p></section>';
    pos.textContent = "题目不存在";
    return;
  }

  var meta = B.difficultyMeta(q.difficulty);
  var esc = B.escapeHtml;
  var code = function (raw) {
    return raw ? B.renderRich("```python\n" + String(raw).replace(/\s+$/, "") + "\n```") : "";
  };
  var consoleBlock = function (raw) {
    return raw ? '<p class="gap-title">本机 Python 实测输出</p>' +
      B.renderRich("```console\n" + String(raw).replace(/\s+$/, "") + "\n```") : "";
  };
  var naiveBlock = function (raw) {
    return raw ? '<p class="gap-title">只用 for / if / append 的版本</p>' + code(raw) : "";
  };
  var tags = (q.tags || []).map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("");

  var gaps = (q.gaps || []).map(function (g) {
    return '<div class="gap"><b>' + B.renderInline(g.point) + "</b><span>" + B.renderInline(g.detail) + "</span></div>";
  }).join("");

  var prev = ordered[index - 1];
  var next = ordered[index + 1];

  function link(cls, item, label) {
    if (!item) return '<div class="placeholder"></div>';
    return '<a class="' + cls + '" href="question.html?id=' + encodeURIComponent(item.id) + '">' +
      '<span class="dir">' + label + "</span>" +
      '<span class="t">L' + item.difficulty + " · " + esc(item.title) + "</span></a>";
  }

  host.innerHTML =
    '<nav class="crumbs"><a href="index.html">首页</a><span>/</span>' +
    "<span>难度 " + q.difficulty + " · " + esc(meta.label) + "</span></nav>" +

    '<header class="qhead"><div class="row">' +
    '<span class="lv-badge" style="--rank:var(--d' + q.difficulty + ')">L' + q.difficulty + " " + esc(meta.label) + "</span>" +
    '<span style="--rank:var(--d' + q.difficulty + ');display:inline-flex">' + B.difficultyStars(q.difficulty) + "</span>" +
    tags +
    '<span class="index">' + (index + 1) + " / " + ordered.length + "（由易到难）</span>" +
    "</div><h1>" + esc(q.title) + "</h1>" +
    '<p class="result-line">' + esc(q.source || "") + "</p></header>" +

    '<section class="step q"><div class="step-head"><span class="step-num">01</span><h2>题目内容</h2></div>' +
    '<div class="step-body">' + B.renderRich(q.question) + "</div></section>" +

    '<section class="step wrong"><div class="step-head"><span class="step-num">02</span><h2>我的错误解法</h2>' +
    '<span class="aside">当时是怎么写的</span></div><div class="step-body">' +
    B.renderRich(q.wrong && q.wrong.body) + code(q.wrong && q.wrong.code) + "</div></section>" +

    '<section class="step cause"><div class="step-head"><span class="step-num">03</span><h2>出错原因 &amp; 漏洞知识点</h2>' +
    '<span class="aside">差在哪一步</span></div><div class="step-body">' +
    B.renderRich(q.cause) + consoleBlock(q.output) +
    (gaps ? '<p class="gap-title">知识漏洞</p><div class="gaps">' + gaps + "</div>" : "") +
    "</div></section>" +

    '<section class="step answer"><div class="step-head"><span class="step-num">04</span><h2>正确答案</h2></div>' +
    '<div class="reveal" id="revealBox"><p>先自己把正确的写法说出来，再翻开对照。</p>' +
    '<button type="button" class="btn" id="revealBtn">看正确答案</button></div>' +
    '<div class="answer" id="answerBox" hidden><div class="answer-inner">' +
    B.renderRich(q.correct && q.correct.body) + code(q.correct && q.correct.code) +
    naiveBlock(q.correct && q.correct.naive) +
    (q.correct && q.correct.note ? '<p class="result-line" style="margin-top:16px">' + B.renderRich(q.correct.note) + "</p>" : "") +
    "</div></div></section>" +

    '<nav class="pager">' + link("prev", prev, "← 上一题（更容易）") + link("next", next, "下一题（更难）→") + "</nav>";

  pos.textContent = "第 " + (index + 1) + " / " + ordered.length + " 题";

  var answerBox = document.getElementById("answerBox");
  var revealBtn = document.getElementById("revealBtn");
  revealBtn.addEventListener("click", function () {
    var show = answerBox.hidden;
    answerBox.hidden = !show;
    revealBtn.textContent = show ? "收起答案" : "看正确答案";
    if (show) answerBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  B.wireCopy(host);

  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") return;
    var go = e.key === "ArrowLeft" ? prev : e.key === "ArrowRight" ? next : null;
    if (go) location.href = "question.html?id=" + encodeURIComponent(go.id);
  });
})();
