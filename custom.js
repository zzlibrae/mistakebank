/* 自建索引库：分类 + 笔记（标题 / 心得），保存在本机 localStorage */
(function () {
  "use strict";

  var B = window.PyBank;
  var C = B.Custom;
  var esc = B.escapeHtml;

  var colList = document.getElementById("colList");
  var main = document.getElementById("customMain");
  var newColBtn = document.getElementById("newColBtn");
  var colForm = document.getElementById("colForm");
  var colName = document.getElementById("colName");
  var colNote = document.getElementById("colNote");
  var colSave = document.getElementById("colSave");
  var storageNote = document.getElementById("storageNote");
  var STORAGE_TEXT = storageNote.textContent;
  var NO_STORE_TEXT = "当前浏览器禁止本地存储：内容只会保留在本次打开期间，刷新后丢失。";

  var selected = null;          // 当前分类 id
  var composing = false;        // 正在新建错题
  var editing = null;           // 正在编辑的错题 id
  var colMode = null;           // null | "new" | "rename"
  var confirmColDelete = false;
  var confirmEntryDelete = null;
  var confirmTimer = null;
  var noteTimer = null;

  if (!C.isPersistent()) {
    storageNote.textContent = NO_STORE_TEXT;
  }

  function flashNote(text) {
    storageNote.textContent = text;
    clearTimeout(noteTimer);
    noteTimer = setTimeout(function () {
      storageNote.textContent = C.isPersistent() ? STORAGE_TEXT : NO_STORE_TEXT;
    }, 2200);
  }

  function currentCol() { return C.getCollection(selected); }

  function fmt(ts) {
    var d = new Date(ts || Date.now());
    function p(n) { return String(n).padStart(2, "0"); }
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
  }

  function renderCols() {
    var cols = C.collections();
    if (!cols.length) {
      selected = null;
      colList.innerHTML = '<p class="form-note">还没有分类。</p>';
      return;
    }
    if (!currentCol()) selected = cols[0].id;
    colList.innerHTML = cols.map(function (c) {
      return '<button type="button" class="col-item" data-col="' + c.id + '" aria-current="' + (c.id === selected) + '">' +
        '<span class="cname">' + esc(c.name) + '</span><span class="ccount">' + C.countOf(c.id) + "</span></button>";
    }).join("");
  }

  function openColForm(mode) {
    colMode = mode;
    colForm.hidden = false;
    newColBtn.hidden = true;
    var c = mode === "rename" ? currentCol() : null;
    colName.value = c ? c.name : "";
    colNote.value = c ? c.note : "";
    colSave.textContent = mode === "rename" ? "保存修改" : "保存分类";
    colName.focus();
  }

  function closeColForm() {
    colMode = null;
    colForm.hidden = true;
    newColBtn.hidden = false;
  }

  function renderMain() {
    var col = currentCol();
    if (!col) {
      main.innerHTML = "<h2>先建一个分类</h2>" +
        '<p class="form-note">比如「循环」「函数」「期中错题」。建好后，就能在里面记自己的错题：一个标题 + 一段心得。</p>';
      return;
    }

    var entries = C.entriesOf(col.id);
    var html = '<div class="custom-head"><h2>' + esc(col.name) + "</h2>" +
      '<button type="button" class="btn small" id="newEntryBtn">+ 新建错题</button>' +
      (col.note ? '<p class="cnote">' + esc(col.note) + "</p>" : "") + "</div>" +
      '<div class="form-actions" style="margin-bottom:14px">' +
      '<button type="button" class="linkbtn" id="renameColBtn">重命名分类</button>' +
      '<button type="button" class="linkbtn danger" id="delColBtn">' +
      (confirmColDelete ? "再点一次确认：删除分类和里面的笔记" : "删除分类") + "</button>" +
      '<span class="form-note">' + entries.length + " 条笔记</span></div>";

    if (composing || editing) {
      var e = editing ? C.getEntry(editing) : null;
      html += '<form id="entryForm" style="margin-bottom:16px;padding:14px;border:1px dashed var(--site-border);border-radius:12px;background:var(--site-bg)">' +
        '<label class="field"><span>标题（这次错在哪）</span>' +
        '<input type="text" id="entryTitle" maxlength="80" value="' + esc(e ? e.title : "") + '" placeholder="例如：while 循环忘了更新计数器"></label>' +
        '<label class="field"><span>心得（可写代码块和列表，格式与题库一致）</span>' +
        '<textarea id="entryBody" placeholder="当时怎么想的、哪一步错了、正确写法是什么…">' + esc(e ? e.body : "") + "</textarea></label>" +
        '<div class="form-actions"><button type="submit" class="btn small">保存</button>' +
        '<button type="button" class="btn small ghost" id="entryCancel">取消</button>' +
        '<span class="form-note">保存在本机浏览器</span></div></form>';
    }

    if (!entries.length && !composing) {
      html += '<div class="empty">这个分类还没有笔记。点「+ 新建错题」，写下标题和心得。</div>';
    }
    html += entries.map(function (en) {
      return '<article class="c-entry"><h3>' + esc(en.title) + "</h3>" +
        '<div class="ctime">' + fmt(en.updatedAt) + (en.updatedAt !== en.createdAt ? " · 已编辑" : "") + "</div>" +
        '<div class="cbody">' + (B.renderRich(en.body) || '<p class="form-note">（还没写心得）</p>') + "</div>" +
        '<div class="ctools"><button type="button" class="linkbtn" data-edit="' + en.id + '">编辑</button>' +
        '<button type="button" class="linkbtn danger" data-del="' + en.id + '">' +
        (confirmEntryDelete === en.id ? "确认删除？" : "删除") + "</button></div></article>";
    }).join("");

    main.innerHTML = html;
  }

  function render() {
    renderCols();
    renderMain();
  }

  function armConfirm(reset) {
    clearTimeout(confirmTimer);
    confirmTimer = setTimeout(function () {
      reset();
      renderMain();
    }, 4000);
  }

  /* 分类列表：选中 */
  colList.addEventListener("click", function (ev) {
    var btn = ev.target.closest("[data-col]");
    if (!btn) return;
    selected = btn.dataset.col;
    composing = false;
    editing = null;
    confirmColDelete = false;
    confirmEntryDelete = null;
    closeColForm();
    render();
  });

  newColBtn.addEventListener("click", function () { openColForm("new"); });
  document.getElementById("colCancel").addEventListener("click", closeColForm);

  colForm.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var name = colName.value.trim();
    if (!name) { colName.focus(); return; }
    if (colMode === "rename" && currentCol()) {
      C.updateCollection(selected, name, colNote.value.trim());
      flashNote("分类已更新。");
    } else {
      var c = C.addCollection(name, colNote.value.trim());
      selected = c.id;
      flashNote("分类已保存到本机。");
    }
    closeColForm();
    render();
  });

  /* 主区：按钮与编辑/删除（事件委托，重渲染后仍然有效） */
  main.addEventListener("click", function (ev) {
    var t = ev.target;

    if (t.closest("#newEntryBtn")) {
      composing = true;
      editing = null;
      confirmEntryDelete = null;
      renderMain();
      document.getElementById("entryTitle").focus();
      return;
    }
    if (t.closest("#renameColBtn")) { openColForm("rename"); return; }
    if (t.closest("#delColBtn")) {
      if (!confirmColDelete) {
        confirmColDelete = true;
        renderMain();
        armConfirm(function () { confirmColDelete = false; });
      } else {
        clearTimeout(confirmTimer);
        C.removeCollection(selected);
        selected = null;
        confirmColDelete = false;
        composing = false;
        editing = null;
        closeColForm();
        render();
        flashNote("分类已删除。");
      }
      return;
    }
    if (t.closest("#entryCancel")) {
      composing = false;
      editing = null;
      renderMain();
      return;
    }

    var editBtn = t.closest("[data-edit]");
    if (editBtn) {
      editing = editBtn.dataset.edit;
      composing = false;
      confirmEntryDelete = null;
      renderMain();
      document.getElementById("entryTitle").focus();
      return;
    }
    var delBtn = t.closest("[data-del]");
    if (delBtn) {
      var id = delBtn.dataset.del;
      if (confirmEntryDelete !== id) {
        confirmEntryDelete = id;
        renderMain();
        armConfirm(function () { confirmEntryDelete = null; });
      } else {
        clearTimeout(confirmTimer);
        C.removeEntry(id);
        confirmEntryDelete = null;
        if (editing === id) editing = null;
        render();
        flashNote("笔记已删除。");
      }
    }
  });

  main.addEventListener("submit", function (ev) {
    if (ev.target.id !== "entryForm") return;
    ev.preventDefault();
    var title = document.getElementById("entryTitle").value.trim();
    var body = document.getElementById("entryBody").value;
    if (!title) { document.getElementById("entryTitle").focus(); return; }
    if (editing) C.updateEntry(editing, title, body);
    else C.addEntry(selected, title, body);
    composing = false;
    editing = null;
    render();
    flashNote("已保存到本机浏览器。");
  });

  render();
})();
