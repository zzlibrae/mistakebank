/* 列表页：按难度分组排列错题条目 */
(function () {
  "use strict";

  var ALL = window.PY_QUESTIONS || [];
  var B = window.PyBank;

  var state = { levels: [], tag: null, query: "", order: "asc", showAllTags: false };
  var TAG_CAP = 10;

  var el = {
    stats: document.getElementById("stats"),
    levels: document.getElementById("levelChips"),
    tags: document.getElementById("tagChips"),
    groups: document.getElementById("groups"),
    result: document.getElementById("resultLine"),
    q: document.getElementById("q"),
    order: document.getElementById("order"),
    mast: document.getElementById("mastCount")
  };

  var levelsPresent = ALL.map(function (q) { return q.difficulty; })
    .filter(function (v, i, a) { return a.indexOf(v) === i; })
    .sort(function (a, b) { return a - b; });

  function rankVar(level) { return B.rankVar(level); }

  function haystack(q) {
    return [q.title, q.question, q.source, (q.tags || []).join(" "),
      (q.gaps || []).map(function (g) { return g.point + " " + g.detail; }).join(" "),
      B.excerpt(q.cause)].join(" ").toLowerCase();
  }

  function filtered() {
    var list = B.sortedQuestions(ALL, state.order);
    return list.filter(function (q) {
      if (state.levels.length && state.levels.indexOf(q.difficulty) === -1) return false;
      if (state.tag && (q.tags || []).indexOf(state.tag) === -1) return false;
      if (state.query && haystack(q).indexOf(state.query) === -1) return false;
      return true;
    });
  }

  function renderStats() {
    var byLevel = {};
    ALL.forEach(function (q) { byLevel[q.difficulty] = (byLevel[q.difficulty] || 0) + 1; });
    var tags = B.allTags(ALL).length;
    var hard = ALL.filter(function (q) { return q.difficulty >= 3; }).length;
    var peak = levelsPresent.length ? levelsPresent[levelsPresent.length - 1] : 0;

    el.stats.innerHTML = [
      { k: "错题条目", v: ALL.length, cls: "total" },
      { k: "覆盖知识点标签", v: tags, cls: "" },
      { k: "进阶及以上", v: hard, cls: "" },
      { k: "最高难度", v: B.difficultyMeta(peak).label, cls: "" }
    ].map(function (s) {
      return '<div class="stat ' + s.cls + '"><b>' + B.escapeHtml(s.v) + "</b><span>" + s.k + "</span></div>";
    }).join("");

    el.mast.textContent = ALL.length + " 道错题 · " + B.TOPICS.length + " 个知识板块";
  }

  function toggle(list, value) {
    var i = list.indexOf(value);
    if (i === -1) list.push(value); else list.splice(i, 1);
  }

  function renderChips() {
    el.levels.innerHTML = levelsPresent.map(function (lv) {
      var meta = B.difficultyMeta(lv);
      var count = ALL.filter(function (q) { return q.difficulty === lv; }).length;
      var on = state.levels.indexOf(lv) !== -1;
      return '<button type="button" class="chip" data-level="' + lv + '" aria-pressed="' + on + '" style="--rank:' + rankVar(lv) + '">' +
        '<span class="lv">L' + lv + "</span>" + meta.label + " · " + count + "</button>";
    }).join("");

    var tags = B.allTags(ALL);
    var shown = state.showAllTags ? tags : tags.slice(0, TAG_CAP);
    if (state.tag && shown.indexOf(state.tag) === -1) shown = [state.tag].concat(shown);

    el.tags.innerHTML = shown.map(function (t) {
      return '<button type="button" class="chip" data-tag="' + B.escapeHtml(t) + '" aria-pressed="' +
        (state.tag === t) + '">' + B.escapeHtml(t) + "</button>";
    }).join("") + (tags.length > TAG_CAP
      ? '<button type="button" class="chip" data-more aria-pressed="' + state.showAllTags + '">' +
        (state.showAllTags ? "收起" : "更多 " + (tags.length - TAG_CAP) + " 个") + "</button>"
      : "");
  }

  function card(q, no) {
    return B.questionCard(q, no);
  }

  function renderGroups() {
    var list = filtered();
    var byLevel = {};
    list.forEach(function (q) { (byLevel[q.difficulty] = byLevel[q.difficulty] || []).push(q); });

    var order = levelsPresent.slice();
    if (state.order === "desc") order.reverse();

    var total = list.length;
    var running = 0;
    var html = "";

    order.forEach(function (lv) {
      var bucket = byLevel[lv];
      if (!bucket || !bucket.length) return;
      var meta = B.difficultyMeta(lv);
      html += '<section class="group"><div class="group-head">' +
        '<span class="group-bar" style="background:' + rankVar(lv) + '"></span>' +
        "<h2>难度 " + lv + " · " + meta.label + "</h2>" +
        '<span class="note">' + B.escapeHtml(meta.note) + "</span>" +
        '<span class="count">' + bucket.length + " 条</span></div><div class=\"bank\">";
      html += bucket.map(function (q) { running += 1; return card(q, running); }).join("");
      html += "</div></section>";
    });

    el.groups.innerHTML = html ||
      '<div class="empty">没有匹配的错题。换个关键词，或把难度、知识点筛选取消掉。</div>';

    var filtering = state.levels.length || state.tag || state.query;
    el.result.innerHTML = "共 " + ALL.length + " 条，当前显示 <b>" + total + "</b> 条" +
      (filtering ? ' · <button type="button" id="reset">清除筛选</button>' : "");
    var reset = document.getElementById("reset");
    if (reset) reset.addEventListener("click", function () {
      state.levels = [];
      state.tag = null;
      state.query = "";
      el.q.value = "";
      draw();
    });
  }

  function draw() {
    renderChips();
    renderGroups();
  }

  el.levels.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-level]");
    if (!btn) return;
    toggle(state.levels, Number(btn.dataset.level));
    draw();
  });

  el.tags.addEventListener("click", function (e) {
    var more = e.target.closest("[data-more]");
    if (more) {
      state.showAllTags = !state.showAllTags;
      renderChips();
      return;
    }
    var btn = e.target.closest("[data-tag]");
    if (!btn) return;
    state.tag = state.tag === btn.dataset.tag ? null : btn.dataset.tag;
    draw();
  });

  el.q.addEventListener("input", function () {
    state.query = el.q.value.trim().toLowerCase();
    renderGroups();
  });

  el.order.addEventListener("change", function () {
    state.order = el.order.value;
    renderGroups();
  });

  renderStats();
  draw();
})();
