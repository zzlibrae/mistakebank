/* 题库共用逻辑：数据读取、排序、简易 Markdown 渲染、Python 高亮 */
(function () {
  "use strict";

  var DIFFICULTY = {
    1: { label: "入门", note: "看懂就会，别再说不知道" },
    2: { label: "基础", note: "日常写代码容易踩" },
    3: { label: "进阶", note: "语义细节决定行为" },
    4: { label: "较高", note: "运行时模型层面的坑" },
    5: { label: "困难", note: "需要理解底层或冷门机制" }
  };

  function difficultyMeta(level) {
    return DIFFICULTY[level] || { label: "未分级", note: "待补充难度" };
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  var KEYWORDS = ("def class return if elif else for while in not and or is None True False import from as " +
    "with try except finally raise lambda yield global nonlocal pass break continue del assert async await").split(" ");
  var BUILTINS = ("print len range list dict set tuple str int float bool abs sum min max sorted reversed " +
    "enumerate zip open map filter any all isinstance issubclass getattr setattr hasattr super type id " +
    "round format divmod sorted next iter").split(" ");

  function keywordClass(word) {
    if (KEYWORDS.indexOf(word) !== -1) return "k";
    if (BUILTINS.indexOf(word) !== -1) return "b";
    return null;
  }

  /* 逐字符扫描，保证注释/字符串内部的符号不会被误判 */
  function highlightPython(code) {
    var out = "";
    var i = 0;
    var n = code.length;

    function push(cls, text) {
      out += cls ? '<span class="tk-' + cls + '">' + escapeHtml(text) + "</span>" : escapeHtml(text);
    }

    while (i < n) {
      var ch = code[i];
      var two = code.substr(i, 2);
      var three = code.substr(i, 3);

      if (three === '"""' || three === "'''") {
        var end = code.indexOf(three, i + 3);
        if (end === -1) { push("s", code.slice(i)); break; }
        push("s", code.slice(i, end + 3));
        i = end + 3;
        continue;
      }
      if (ch === "#") {
        var nl = code.indexOf("\n", i);
        if (nl === -1) nl = n;
        push("c", code.slice(i, nl));
        i = nl;
        continue;
      }
      if (ch === '"' || ch === "'") {
        var j = i + 1;
        while (j < n) {
          if (code[j] === "\\") { j += 2; continue; }
          if (code[j] === ch) { j++; break; }
          if (code[j] === "\n") break;
          j++;
        }
        push("s", code.slice(i, j));
        i = j;
        continue;
      }
      if (ch === "@") {
        var d = i + 1;
        while (d < n && /[A-Za-z0-9_.]/.test(code[d])) d++;
        if (d > i + 1) { push("d", code.slice(i, d)); i = d; continue; }
      }
      if (/[0-9]/.test(ch) && !/[A-Za-z_]/.test(code[i - 1] || "")) {
        var k = i;
        while (k < n && /[0-9_.eExXbBoOa-fA-F]/.test(code[k])) k++;
        push("n", code.slice(i, k));
        i = k;
        continue;
      }
      if (/[A-Za-z_]/.test(ch)) {
        var m = i;
        while (m < n && /[A-Za-z0-9_]/.test(code[m])) m++;
        var word = code.slice(i, m);
        var cls = keywordClass(word);
        if (!cls && code[m] === "(") cls = "f";
        push(cls || "", word);
        i = m;
        continue;
      }
      push("", ch);
      i++;
    }
    return out;
  }

  function codeBlock(code, lang) {
    var isConsole = lang === "console" || lang === "output";
    var body = lang === "python" || !lang ? highlightPython(code) : escapeHtml(code);
    return '<figure class="snippet' + (isConsole ? " is-console" : "") + '">' +
      '<div class="snippet-bar"><span class="snippet-lang">' +
      (isConsole ? "运行结果" : escapeHtml(lang || "python")) + "</span>" +
      '<button type="button" class="snippet-copy" data-copy>复制</button></div>' +
      '<pre><code>' + body + "</code></pre></figure>";
  }

  function inline(text) {
    return escapeHtml(text)
      .replace(/`([^`]+)`/g, function (_, c) { return '<code class="ic">' + c + "</code>"; })
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  }

  function textBlock(text) {
    var paragraphs = String(text).split(/\n{2,}/);
    return paragraphs.map(function (p) {
      var lines = p.split("\n").filter(function (l) { return l.trim() !== ""; });
      if (lines.length && lines.every(function (l) { return /^\s*[-*]\s+/.test(l); })) {
        return '<ul class="rich-list">' + lines.map(function (l) {
          return "<li>" + inline(l.replace(/^\s*[-*]\s+/, "")) + "</li>";
        }).join("") + "</ul>";
      }
      return "<p>" + inline(p.trim()).replace(/\n/g, "<br>") + "</p>";
    }).join("");
  }

  /* 简易 Markdown：```围栏代码块 + 段落/列表/行内代码/粗体 */
  function renderRich(text) {
    if (text == null || String(text).trim() === "") return "";
    var src = String(text);
    var html = "";
    var re = /```([A-Za-z0-9]*)\n([\s\S]*?)```/g;
    var last = 0;
    var match;
    while ((match = re.exec(src)) !== null) {
      if (match.index > last) html += textBlock(src.slice(last, match.index));
      var code = match[2].replace(/\s+$/, "");
      html += codeBlock(code, match[1]);
      last = re.lastIndex;
    }
    if (last < src.length) html += textBlock(src.slice(last));
    return html;
  }

  function renderPlain(text) {
    if (text == null) return "";
    var lines = String(text).split("\n").filter(function (l) { return l.trim() !== ""; });
    return "<p>" + lines.map(inline).join("<br>") + "</p>";
  }

  function sortedQuestions(list, dir) {
    var copy = list.slice();
    copy.sort(function (a, b) {
      if (a.difficulty !== b.difficulty) return a.difficulty - b.difficulty;
      return String(a.id).localeCompare(String(b.id));
    });
    if (dir === "desc") copy.reverse();
    return copy;
  }

  function allTags(list) {
    var seen = {};
    list.forEach(function (q) {
      (q.tags || []).forEach(function (t) { seen[t] = (seen[t] || 0) + 1; });
    });
    return Object.keys(seen).sort(function (a, b) { return seen[b] - seen[a] || a.localeCompare(b); });
  }

  function findQuestion(id) {
    var list = window.PY_QUESTIONS || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function difficultyStars(level) {
    var filled = Math.max(0, Math.min(5, Number(level) || 0));
    var html = '<span class="stars" aria-hidden="true">';
    for (var i = 1; i <= 5; i++) html += '<i class="star' + (i <= filled ? " on" : "") + '"></i>';
    return html + "</span>";
  }

  function excerpt(text) {
    var clean = String(text || "")
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/[`*#>]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    return clean.length > 96 ? clean.slice(0, 96) + "…" : clean;
  }

  /* 详情页与列表页共用：把代码块里的复制按钮接到剪贴板上 */
  function wireCopy(scope) {
    scope.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-copy]");
      if (!btn) return;
      var code = btn.closest(".snippet").querySelector("code");
      var text = code ? code.textContent : "";
      function done() {
        btn.textContent = "已复制";
        setTimeout(function () { btn.textContent = "复制"; }, 1400);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { btn.textContent = "复制失败"; });
      } else {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); } catch (e) { btn.textContent = "复制失败"; }
        document.body.removeChild(ta);
      }
    });
  }

  /* ---------- Python 知识框架（知识点框架索引库） ---------- */
  var TOPICS = [
    { id: "types", name: "数据类型与运算", blurb: "int / float / bool、类型转换、运算规则与浮点精度" },
    { id: "strings", name: "字符串", blurb: "索引与切片、常用方法、拼接与格式化" },
    { id: "lists", name: "列表", blurb: "增删改查、排序、引用与遍历中的坑" },
    { id: "tuples", name: "元组", blurb: "不可变序列、打包与解包、和列表的区别" },
    { id: "dicts", name: "字典与集合", blurb: "键值存取、集合运算、拷贝与可变性" },
    { id: "io", name: "输入输出与格式", blurb: "input / split / map、print 与格式化输出" },
    { id: "flow", name: "条件与循环", blurb: "if 分支、for / while、真值判断与边界条件" },
    { id: "functions", name: "函数", blurb: "参数与默认值、返回值、作用域与闭包" },
    { id: "recursion", name: "递归", blurb: "基例与递推、调用栈、什么时候不该递归" },
    { id: "modules", name: "模块与标准库", blurb: "import、math / random / re 等常用库" },
    { id: "oop", name: "类与对象", blurb: "类属性与实例属性、方法、属性查找" },
    { id: "iterators", name: "迭代器与生成器", blurb: "惰性求值、只能消费一次、什么时候转 list" }
  ];

  function topicMeta(id) {
    for (var i = 0; i < TOPICS.length; i++) if (TOPICS[i].id === id) return TOPICS[i];
    return null;
  }

  function questionsInTopic(id) {
    return sortedQuestions((window.PY_QUESTIONS || []).filter(function (q) {
      return (q.topics || []).indexOf(id) !== -1;
    }), "asc");
  }

  /* ---------- 难度索引：入门 / 基础 / 进阶 / 困难 ---------- */
  var LEVEL_GROUPS = [
    { id: "intro", label: "入门", levels: [1], note: "看懂就会，先把概念记住" },
    { id: "basic", label: "基础", levels: [2], note: "日常写代码最容易踩的坑" },
    { id: "advanced", label: "进阶", levels: [3, 4], note: "语义细节与运行时模型（含原 L3、L4）" },
    { id: "hard", label: "困难", levels: [5], note: "需要理解底层或冷门机制" }
  ];

  function questionsInLevels(levels) {
    return sortedQuestions((window.PY_QUESTIONS || []).filter(function (q) {
      return levels.indexOf(q.difficulty) !== -1;
    }), "asc");
  }

  function rankVar(level) {
    return "var(--d" + Math.max(1, Math.min(5, Number(level) || 1)) + ")";
  }

  /* 列表页 / 板块页 / 难度页共用的错题条目卡片 */
  function questionCard(q, no) {
    var meta = difficultyMeta(q.difficulty);
    var tags = (q.tags || []).slice(0, 3).map(function (t) {
      return '<span class="tag">' + escapeHtml(t) + "</span>";
    }).join("");
    var topics = (q.topics || []).map(function (id) {
      var t = topicMeta(id);
      return t ? t.name : null;
    }).filter(Boolean).slice(0, 2).map(function (name) {
      return '<span class="tag topic-tag">' + escapeHtml(name) + "</span>";
    }).join("");
    return '<a class="qcard" href="question.html?id=' + encodeURIComponent(q.id) + '" style="--rank:' + rankVar(q.difficulty) + '">' +
      '<span class="no">' + String(no).padStart(2, "0") + "</span>" +
      "<div>" +
      "<h3>" + escapeHtml(q.title) + "</h3>" +
      '<p class="peek">' + escapeHtml(excerpt(q.question)) + "</p>" +
      '<div class="meta"><span class="lv-badge">L' + q.difficulty + " " + escapeHtml(meta.label) + "</span>" +
      difficultyStars(q.difficulty) + topics + tags + "</div>" +
      "</div>" +
      '<span class="go">查看错题 →</span>' +
      "</a>";
  }

  /* 随机抽题：pool 大于 1 时避免和上一题重复 */
  function pickRandom(pool, excludeId) {
    if (!pool.length) return null;
    var candidates = pool;
    if (pool.length > 1 && excludeId != null) {
      candidates = pool.filter(function (q) { return q.id !== excludeId; });
    }
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  /* ---------- 自建索引库：只保存在本机浏览器 localStorage ---------- */
  var CUSTOM_KEY = "mistakebank.custom.v1";
  var customMemory = null;
  var customPersistent = true;

  function customLoad() {
    if (customMemory) return customMemory;
    var data = { collections: [], entries: [] };
    try {
      var raw = window.localStorage.getItem(CUSTOM_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.collections) && Array.isArray(parsed.entries)) {
          data.collections = parsed.collections;
          data.entries = parsed.entries;
        }
      }
    } catch (e) { customPersistent = false; }
    customMemory = data;
    return customMemory;
  }

  function customSave() {
    try {
      window.localStorage.setItem(CUSTOM_KEY, JSON.stringify(customMemory));
      customPersistent = true;
    } catch (e) { customPersistent = false; }
  }

  function uid(prefix) {
    return prefix + "-" + Date.now().toString(36) + "-" + Math.floor(Math.random() * 1e6).toString(36);
  }

  var Custom = {
    isPersistent: function () { customLoad(); return customPersistent; },
    collections: function () { return customLoad().collections.slice(); },
    getCollection: function (id) {
      var list = customLoad().collections;
      for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
      return null;
    },
    entriesOf: function (collectionId) {
      return customLoad().entries.filter(function (e) { return e.collectionId === collectionId; })
        .sort(function (a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); });
    },
    allEntries: function () { return customLoad().entries.slice(); },
    countOf: function (collectionId) {
      return customLoad().entries.filter(function (e) { return e.collectionId === collectionId; }).length;
    },
    getEntry: function (id) {
      var list = customLoad().entries;
      for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
      return null;
    },
    addCollection: function (name, note) {
      var c = { id: uid("col"), name: name, note: note || "", createdAt: Date.now() };
      customLoad().collections.push(c);
      customSave();
      return c;
    },
    updateCollection: function (id, name, note) {
      var c = Custom.getCollection(id);
      if (!c) return null;
      c.name = name;
      c.note = note || "";
      customSave();
      return c;
    },
    removeCollection: function (id) {
      var s = customLoad();
      s.collections = s.collections.filter(function (c) { return c.id !== id; });
      s.entries = s.entries.filter(function (e) { return e.collectionId !== id; });
      customSave();
    },
    addEntry: function (collectionId, title, body) {
      var e = {
        id: uid("ce"), collectionId: collectionId, title: title, body: body || "",
        createdAt: Date.now(), updatedAt: Date.now()
      };
      customLoad().entries.push(e);
      customSave();
      return e;
    },
    updateEntry: function (id, title, body) {
      var e = Custom.getEntry(id);
      if (!e) return null;
      e.title = title;
      e.body = body || "";
      e.updatedAt = Date.now();
      customSave();
      return e;
    },
    removeEntry: function (id) {
      var s = customLoad();
      s.entries = s.entries.filter(function (e) { return e.id !== id; });
      customSave();
    }
  };

  window.PyBank = {
    difficultyMeta: difficultyMeta,
    renderRich: renderRich,
    renderInline: inline,
    renderPlain: renderPlain,
    highlightPython: highlightPython,
    escapeHtml: escapeHtml,
    sortedQuestions: sortedQuestions,
    allTags: allTags,
    findQuestion: findQuestion,
    difficultyStars: difficultyStars,
    excerpt: excerpt,
    wireCopy: wireCopy,
    TOPICS: TOPICS,
    topicMeta: topicMeta,
    questionsInTopic: questionsInTopic,
    LEVEL_GROUPS: LEVEL_GROUPS,
    questionsInLevels: questionsInLevels,
    rankVar: rankVar,
    questionCard: questionCard,
    pickRandom: pickRandom,
    Custom: Custom
  };
})();
