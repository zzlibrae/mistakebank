/* 难度索引库：入门 / 基础 / 进阶 / 困难四档 */
(function () {
  "use strict";
  var B = window.PyBank;
  var esc = B.escapeHtml;
  var ALL = window.PY_QUESTIONS || [];

  document.getElementById("levelCards").innerHTML = B.LEVEL_GROUPS.map(function (g) {
    var count = B.questionsInLevels(g.levels).length;
    return '<a class="level-card" href="#g-' + g.id + '" style="--rank:' + B.rankVar(g.levels[0]) + '">' +
      "<h3>" + esc(g.label) + "</h3>" +
      '<div class="lv-count">' + count + ' <span style="font-size:13px;font-weight:400;color:var(--site-muted)">题</span></div>' +
      '<p class="lv-note">' + esc(g.note) + "</p></a>";
  }).join("");

  var running = 0;
  document.getElementById("levelGroups").innerHTML = B.LEVEL_GROUPS.map(function (g) {
    var list = B.questionsInLevels(g.levels);
    if (!list.length) {
      return '<section class="group" id="g-' + g.id + '"><div class="group-head">' +
        '<span class="group-bar" style="background:' + B.rankVar(g.levels[0]) + '"></span>' +
        "<h2>" + esc(g.label) + "</h2>" +
        '<span class="note">' + esc(g.note) + '</span><span class="count">0 条</span></div>' +
        '<div class="empty">这一档还没有错题。</div></section>';
    }
    return '<section class="group" id="g-' + g.id + '"><div class="group-head">' +
      '<span class="group-bar" style="background:' + B.rankVar(g.levels[0]) + '"></span>' +
      "<h2>" + esc(g.label) + "</h2>" +
      '<span class="note">' + esc(g.note) + '</span><span class="count">' + list.length + " 条</span></div>" +
      '<div class="bank">' + list.map(function (q) { running += 1; return B.questionCard(q, running); }).join("") +
      "</div></section>";
  }).join("") || '<div class="empty">题库还是空的。</div>';
})();
