/* 单个知识板块：该板块下的错题列表（按由易到难） */
(function () {
  "use strict";
  var B = window.PyBank;
  var esc = B.escapeHtml;
  var host = document.getElementById("topicMain");
  var id = new URLSearchParams(location.search).get("topic");
  var topic = B.topicMeta(id);

  if (!topic) {
    host.innerHTML = '<section class="lede"><p class="kicker">Not Found</p>' +
      "<h1>没有这个知识板块。</h1>" +
      "<p>链接里的板块名不在框架里，回知识框架重新选一个。</p>" +
      '<p style="margin-top:20px"><a class="btn ghost" href="topics.html" style="display:inline-block;text-decoration:none">回到知识框架</a></p></section>';
    return;
  }

  var list = B.questionsInTopic(topic.id);
  document.title = topic.name + " · mistakebank";

  var body;
  if (list.length) {
    body = '<div class="bank">' + list.map(function (q, i) { return B.questionCard(q, i + 1); }).join("") + "</div>";
  } else {
    body = '<div class="empty">这个板块还没有错题。以后在这里踩了坑，把题目发给我就能补进来。<br>' +
      '<a href="topics.html">← 回到知识框架</a> · <a href="index.html">回首页看看别的</a></div>';
  }

  host.innerHTML =
    '<nav class="crumbs"><a href="index.html">首页</a><span>/</span>' +
    '<a href="topics.html">知识框架</a><span>/</span><span>' + esc(topic.name) + "</span></nav>" +
    '<section class="lede"><p class="kicker">Topic</p>' +
    "<h1>" + esc(topic.name) + "</h1>" +
    "<p>" + esc(topic.blurb) + "</p>" +
    '<p style="margin-top:8px">共 <b>' + list.length + '</b> 道错题，按由易到难排列。' +
    (list.length ? '也可以去 <a href="index.html#quiz">随机自测</a> 抽题。' : "") + "</p></section>" +
    body;
})();
