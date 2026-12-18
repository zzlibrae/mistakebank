/* 知识点框架索引库：板块网格 + 每板块题数 */
(function () {
  "use strict";
  var B = window.PyBank;
  var grid = document.getElementById("topicGrid");

  grid.innerHTML = B.TOPICS.map(function (t) {
    var list = B.questionsInTopic(t.id);
    var empty = list.length === 0;
    return '<a class="topic-card' + (empty ? " is-empty" : "") + '" href="topic.html?topic=' + encodeURIComponent(t.id) + '">' +
      "<h3>" + B.escapeHtml(t.name) + "</h3>" +
      '<p class="blurb">' + B.escapeHtml(t.blurb) + "</p>" +
      '<div class="tfoot"><span class="count-pill">' + list.length + " 道错题</span>" +
      '<span class="tgo">' + (empty ? "板块还空着 →" : "进入板块 →") + "</span></div></a>";
  }).join("");
})();
