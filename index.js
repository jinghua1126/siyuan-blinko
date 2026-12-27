const { Plugin, Dialog, showMessage, openTab } = require("siyuan");

const TAB_TYPE = "blinko-tab";
const SETTINGS_FILE = "settings.json";
const FOLDERS_BACKUP_FILE = "folders-backup.json";
const BACKUP_SLOTS = 5;
const PAGE_SIZE = 30;
const FOLDER_BATCH_SIZE = 60;
const FOLDER_MAX_PAGES = 20;
const REQUEST_TIMEOUT = 15000;
const CONFIG_TIMEOUT = 6000;
const FOLDER_PLUGIN = "blinko-folder-archive";
const UNFILED = "__unfiled__";
const NOTE_TYPES = { flash: 0, note: 1, todo: 2 };

const FALLBACK = {
  name: "Blinko 笔记",
  open: "打开 Blinko 笔记",
  settings: "设置",
  refresh: "刷新",
  newNote: "新建",
  flashView: "闪念",
  noteView: "笔记",
  todoView: "待办",
  foldersView: "文件夹",
  recycleView: "回收站",
  searchPlaceholder: "搜索 Blinko 笔记…",
  edit: "编辑",
  preview: "查看",
  trash: "移入回收站",
  restore: "恢复",
  loadMore: "加载更多",
  cancel: "取消",
  confirm: "确定",
  save: "保存",
  saving: "保存中…",
  closePanel: "返回",
  serverUrl: "Blinko 服务器地址",
  serverUrlTip: "例如 http://192.168.1.10:1111；本机可填 http://localhost:1111。不用填 /api，插件会自动补。",
  token: "访问令牌",
  tokenTip: "在 Blinko 的「设置 → 访问令牌」里生成，复制完整令牌粘贴到这里。令牌只保存在本插件设置里，不会发给其他网站。",
  showToken: "显示令牌",
  hideToken: "隐藏令牌",
  testConn: "测试连接",
  testing: "正在连接…",
  connOk: "连接成功，已读到 ${n} 条笔记",
  connFail: "连接失败：${msg}",
  needConfig: "还没设置 Blinko 服务器地址和访问令牌，点「设置」开始",
  loading: "正在读取 Blinko 笔记…",
  loadingProgress: "已读取 ${n} 条，继续加载…",
  emptyFlash: "还没有闪念，点「新建」写第一条",
  emptyNote: "还没有笔记，点「新建」写第一条",
  emptyTodo: "还没有待办，点「新建」写第一条",
  emptyFolder: "这个文件夹里还没有笔记",
  emptyRecycle: "回收站是空的",
  emptySearch: "没有找到包含「${q}」的笔记",
  emptyFolderSearch: "「${q}」在这个文件夹里没有匹配",
  emptyRecycleSearch: "回收站里没有包含「${q}」的笔记",
  loadFail: "读取失败：${msg}",
  retry: "重试",
  newTitle: "新建 Blinko 笔记",
  editTitle: "编辑 Blinko 笔记",
  editorTip: "正文里写 #标签 会自动建立标签关联；保存后可在 Blinko 里看到。",
  contentPlaceholder: "写下想法…",
  noteFolder: "所属文件夹",
  folderUnfiled: "不归档",
  saved: "已保存",
  saveFail: "保存失败：${msg}",
  trashConfirm: "确定把这条笔记移入回收站吗？\n\n「${text}」\n\n笔记会进入 Blinko 回收站，之后可在回收站恢复，不会直接删除。",
  trashOk: "已移入回收站",
  trashFail: "移入回收站失败：${msg}",
  restoreConfirm: "确定恢复这条笔记吗？\n\n「${text}」\n\n恢复后会回到正常笔记列表。",
  restoreOk: "已恢复",
  restoreFail: "恢复失败：${msg}",
  errAuth: "访问令牌无效或已过期，请打开「设置」重新填写",
  errNetwork: "连不上服务器，请检查地址、端口和 Blinko 是否在运行",
  errConfig: "请先填写服务器地址和访问令牌",
  errUnknown: "请求出错：${msg}",
  settingsSaved: "设置已保存",
  settingsSaveFail: "设置保存失败：${msg}",
  settingsInvalid: "请填写服务器地址和访问令牌",
  typeFlash: "闪念",
  typeNote: "笔记",
  typeTodo: "待办",
  previewTitle: "笔记预览",
  previewEmpty: "（空白笔记）",
  previewEdit: "编辑这条",
  previewFail: "读取完整内容失败：${msg}",
  lbOpenHint: "点击查看大图",
  lbFit: "适应窗口",
  lbOrigin: "原图 100%",
  lbClose: "关闭",
  lbZoomIn: "放大",
  lbZoomOut: "缩小",
  lbTip: "滚轮缩放 · 按住拖动 · 双击切换大小 · Esc 关闭",
  folderAll: "全部",
  folderUnfiledChip: "未归档",
  folderPick: "文件夹",
  newFolder: "新建文件夹",
  newFolderTitle: "新建文件夹",
  folderName: "文件夹路径",
  folderNameTip: "支持层级路径，例如「工作/项目A」。各级父目录会自动加入文件夹清单。",
  folderPathInvalid: "请填写文件夹名称，多个层级用 / 分隔",
  folderExists: "这个文件夹已经在清单里了",
  folderCreateConfirm: "将在 Blinko 的文件夹清单中新增「${path}」，原清单会先备份。确定继续吗？",
  folderCreated: "文件夹已创建",
  folderCreateFail: "新建文件夹失败：${msg}",
  folderBackupFail: "备份原文件夹清单失败：${msg}",
  folderMove: "移动归属",
  moveTitle: "移动笔记归属",
  moveTip: "选择目标文件夹，或选「移出文件夹」。笔记正文不会被修改。",
  moveTarget: "目标文件夹",
  moveConfirm: "确定把这条笔记移到「${path}」吗？\n\n「${text}」",
  moveOutConfirm: "确定把这条笔记移出文件夹吗？\n\n「${text}」",
  moveOk: "已更新归属",
  moveFail: "更新归属失败：${msg}"
};

const DEFAULT_SETTINGS = {
  host: "",
  token: ""
};

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function withTimeout(promise, ms, label) {
  return new Promise(function (resolve, reject) {
    let done = false;
    const timer = setTimeout(function () {
      if (done) return;
      done = true;
      reject(new Error(label + "超时"));
    }, ms);
    Promise.resolve(promise).then(
      function (v) { if (!done) { done = true; clearTimeout(timer); resolve(v); } },
      function (e) { if (!done) { done = true; clearTimeout(timer); reject(e); } }
    );
  });
}

/* 服务器地址统一补成 <scheme>://<host>:<port>/api，和 Blinko 的 OpenAPI baseUrl 对齐。
   用户填带 /api 的地址也能兼容，避免重复拼出 /api/api。 */
function normalizeBase(raw) {
  let s = String(raw || "").trim().replace(/\/+$/, "");
  if (!s) return "";
  if (!/^https?:\/\//i.test(s)) s = "http://" + s;
  if (/\/api$/i.test(s)) return s;
  return s + "/api";
}

function originOf(base) {
  return normalizeBase(base).replace(/\/api$/i, "");
}

function unwrap(data) {
  if (data && typeof data === "object" && !Array.isArray(data) && data.result && data.result.data !== undefined) {
    return data.result.data;
  }
  return data;
}

function normalizeFolder(raw) {
  return String(raw || "")
    .split("/")
    .map(function (x) { return x.trim(); })
    .filter(Boolean)
    .join("/");
}

function addFolderPath(list, raw) {
  const parts = normalizeFolder(raw).split("/").filter(Boolean);
  for (let i = 1; i <= parts.length; i++) {
    const p = parts.slice(0, i).join("/");
    if (list.indexOf(p) === -1) list.push(p);
  }
}

function folderOf(note) {
  const m = note && note.metadata;
  if (!m || typeof m.folder !== "string") return "";
  return normalizeFolder(m.folder);
}

function normalizeFolders(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  raw.forEach(function (f) { addFolderPath(out, f); });
  return out;
}

/* Blinko 的 /api/file/* 需要认证，<img src> 不能带 Authorization 头，
   所以走宿主支持的 ?token= 查询参数；相对路径按 Blinko 服务器地址补齐，
   不能按思源的 window.location.origin 拼。 */
function fileUrl(path, base, token) {
  const p = String(path == null ? "" : path);
  if (!p || /^(?:data:|blob:)/i.test(p)) return p;
  let u;
  try {
    u = new URL(p, originOf(base) || undefined);
  } catch (e) {
    return p;
  }
  if (/^\/api\/(?:s3)?file\//.test(u.pathname) && !u.searchParams.get("token") && token) {
    u.searchParams.set("token", token);
  }
  return u.href;
}

function firstImage(content) {
  const m = String(content || "").match(/!\[[^\]]*\]\(([^)\s]+)[^)]*\)/);
  return m ? m[1] : "";
}

/* Blinko 的图片可以只挂在附件里、正文不引用，列表缩略图与详情都要能显示。 */
function isImageAttachment(a) {
  if (!a || !a.path) return false;
  const ty = String(a.type || "").toLowerCase();
  const nm = String(a.name || "");
  return ty.indexOf("image/") === 0 || /\.(jpe?g|png|gif|webp|bmp|avif)$/i.test(nm) ||
    /^\/api\/(?:s3)?file\/.+\.(jpe?g|png|gif|webp|bmp|avif)$/i.test(String(a.path));
}

function imageAttachments(note) {
  return (note && Array.isArray(note.attachments) ? note.attachments : []).filter(isImageAttachment);
}

function noteFirstImage(note) {
  const inline = firstImage(note && note.content);
  if (inline) return inline;
  const atts = imageAttachments(note);
  return atts.length ? atts[0].path : "";
}

/* 正文没有引用到的图片附件补在详情末尾，避免漏图与重复。 */
function extraAttachmentImagesHtml(note, content, base, token) {
  const atts = imageAttachments(note);
  if (!atts.length) return "";
  const body = String(content || "");
  const extra = atts.filter(function (a) {
    if (body.indexOf(String(a.path)) >= 0) return false;
    const nm = String(a.name || "");
    return !(nm && body.indexOf(nm) >= 0);
  });
  if (!extra.length) return "";
  return '<div class="bk-md-atts">' + extra.map(function (a) {
    return '<img class="bk-md-img" src="' + esc(fileUrl(a.path, base, token)) +
      '" alt="' + esc(String(a.name || "")) + '" />';
  }).join("") + "</div>";
}

/* 直链 ?token= 失败时，改用带 Authorization 头的 fetch 取 blob 再显示；
   两次都失败才给出可点击提示，不让用户只看到空白或破图。 */
function bindImageFallbacks(container, base, token) {
  if (!container || !container.querySelectorAll) return;
  container.querySelectorAll("img").forEach(function (img) {
    img.addEventListener("error", function () {
      if (img.getAttribute("data-bk-fallback") === "1") {
        if (!img.parentNode) return;
        if (img.classList.contains("bk-thumb")) {
          const wrap = img.closest ? img.closest(".bk-thumb-wrap") : null;
          if (wrap) wrap.style.display = "none";
          return;
        }
        const link = document.createElement("a");
        link.href = img.getAttribute("src") || "#";
        link.target = "_blank";
        link.rel = "noreferrer";
        link.className = "bk-img-fail";
        link.textContent = "[图片打不开，点此查看]";
        img.parentNode.replaceChild(link, img);
        return;
      }
      img.setAttribute("data-bk-fallback", "1");
      if (typeof fetch !== "function" || !token) return;
      const src = img.getAttribute("src") || "";
      let clean = src;
      try {
        const u = new URL(src);
        u.searchParams.delete("token");
        clean = u.href;
      } catch (e) {}
      fetch(clean, { headers: { Authorization: "Bearer " + token } }).then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.blob();
      }).then(function (blob) {
        if (typeof URL !== "undefined" && URL.createObjectURL && img.parentNode) {
          img.src = URL.createObjectURL(blob);
        }
      }).catch(function () {
        if (typeof Event === "function") img.dispatchEvent(new Event("error"));
      });
    });
  });
}

/* 文件夹按层级排序：父目录紧邻其子目录，同级按名称排，下拉里层级一目了然。 */
function sortFolders(list) {
  return (list || []).slice().sort(function (a, b) {
    const pa = String(a).split("/");
    const pb = String(b).split("/");
    const n = Math.min(pa.length, pb.length);
    for (let i = 0; i < n; i++) {
      const c = pa[i].localeCompare(pb[i], "zh-CN");
      if (c) return c;
    }
    return pa.length - pb.length;
  });
}

/* 是否手机客户端（思源 App / 手机浏览器）：手机上没有可靠的页签，面板与原生下拉行为也不同。
   优先看思源自己的运行环境字段，退回 UA 判断。 */
function isMobileEnv() {
  try {
    const container = (typeof window !== "undefined" && window.siyuan && window.siyuan.config &&
      window.siyuan.config.system && window.siyuan.config.system.container) || "";
    if (container === "ios" || container === "android") return true;
  } catch (e) {}
  try {
    const ua = (typeof navigator !== "undefined" && navigator.userAgent) || "";
    if (/Android|iPhone|iPad|iPod|Mobile/i.test(ua)) return true;
  } catch (e) {}
  return false;
}

/* 文件夹栏选项：全部 / 未归档 / 各层级文件夹（子级用全角空格缩进加 └ 前缀）。 */
function folderBarItems(t, folders, selected) {
  const cur = selected === UNFILED ? UNFILED : normalizeFolder(selected);
  const items = [
    { value: "", label: t("folderAll") },
    { value: UNFILED, label: t("folderUnfiledChip") }
  ];
  sortFolders(folders).forEach(function (f) {
    const parts = String(f).split("/");
    const depth = parts.length - 1;
    const label = depth > 0 ? "\u3000".repeat(depth) + "└ " + parts[parts.length - 1] : parts[0];
    items.push({ value: f, label: label });
  });
  return items;
}

/* 弹窗里的归属文件夹选项：不归档 + 文件夹完整路径。 */
function folderDialogItems(t, folders, selected) {
  const cur = normalizeFolder(selected);
  const items = [{ value: "", label: t("folderUnfiled") }];
  (folders || []).forEach(function (f) {
    items.push({ value: f, label: f });
  });
  return items;
}

function folderItemLabel(items, value) {
  const hit = (items || []).filter(function (it) { return it.value === value; })[0];
  if (!hit) return items && items.length ? items[0].label : "";
  return String(hit.label).replace(/^\u3000+└\s*/, "");
}

/* ===== 图片灯箱（点击放大 / 缩放 / 拖动） ===== */
const MIN_ZOOM = 0.05;
const MAX_ZOOM = 8;

function clampZoom(s) {
  if (!isFinite(s) || s <= 0) return MIN_ZOOM;
  return Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, s));
}

/* 适应窗口比例：小图不放大（封顶 1），大图等比缩到视口内。 */
function fitScaleFor(imgW, imgH, viewW, viewH) {
  if (!imgW || !imgH || !viewW || !viewH) return 1;
  const s = Math.min((viewW * 0.94) / imgW, (viewH * 0.84) / imgH, 1);
  return clampZoom(s);
}

/* 以视口中心为原点的缩放：保持光标（cx, cy）下的那一点不动。
   st = { scale, tx, ty }，图片在舞台居中，位移叠加在 transform 上。 */
function zoomLightboxAt(st, nextScale, cx, cy) {
  const s = clampZoom(nextScale);
  const k = s / st.scale;
  st.tx = cx - (cx - st.tx) * k;
  st.ty = cy - (cy - st.ty) * k;
  st.scale = s;
  return st;
}

function openLightbox(src, alt, labels) {
  if (typeof document === "undefined" || !document.body) return null;
  const doc = document;
  const wrap = doc.createElement("div");
  wrap.className = "bk-lightbox";
  wrap.setAttribute("role", "dialog");
  wrap.setAttribute("aria-modal", "true");
  wrap.innerHTML =
    '<div class="bk-lb-stage"><img class="bk-lb-img" alt="' + esc(alt || "") + '" /><div class="bk-lb-fail"></div></div>' +
    '<div class="bk-lb-bar">' +
      '<span class="bk-lb-tip">' + esc(labels.tip || "") + '</span>' +
      '<span class="bk-lb-zoom">' +
        '<button type="button" class="b3-button b3-button--outline bk-lb-zoomout" title="' + esc(labels.zoomOut) + '" aria-label="' + esc(labels.zoomOut) + '">−</button>' +
        '<span class="bk-lb-pct">100%</span>' +
        '<button type="button" class="b3-button b3-button--outline bk-lb-zoomin" title="' + esc(labels.zoomIn) + '" aria-label="' + esc(labels.zoomIn) + '">＋</button>' +
      '</span>' +
      '<button type="button" class="b3-button b3-button--outline bk-lb-fit">' + esc(labels.fit) + '</button>' +
      '<button type="button" class="b3-button b3-button--outline bk-lb-origin">' + esc(labels.origin) + '</button>' +
      '<button type="button" class="b3-button b3-button--outline bk-lb-close">' + esc(labels.close) + '</button>' +
    '</div>';
  const stage = wrap.querySelector(".bk-lb-stage");
  const img = wrap.querySelector(".bk-lb-img");
  const failEl = wrap.querySelector(".bk-lb-fail");
  const pctEl = wrap.querySelector(".bk-lb-pct");
  const btnIn = wrap.querySelector(".bk-lb-zoomin");
  const btnOut = wrap.querySelector(".bk-lb-zoomout");
  const btnFit = wrap.querySelector(".bk-lb-fit");
  const btnOrigin = wrap.querySelector(".bk-lb-origin");
  const btnClose = wrap.querySelector(".bk-lb-close");

  const st = { scale: 1, tx: 0, ty: 0, fit: 1 };
  let ready = false;
  let closed = false;
  const prevActive = doc.activeElement;

  const apply = function () {
    img.style.transform = "translate(" + st.tx + "px," + st.ty + "px) scale(" + st.scale + ")";
    pctEl.textContent = Math.round(st.scale * 100) + "%";
    btnOut.disabled = st.scale <= MIN_ZOOM + 1e-6;
    btnIn.disabled = st.scale >= MAX_ZOOM - 1e-6;
  };
  const applyFit = function () {
    st.fit = fitScaleFor(img.naturalWidth, img.naturalHeight, stage.clientWidth, stage.clientHeight);
    st.scale = st.fit;
    st.tx = 0;
    st.ty = 0;
    apply();
  };
  const zoomTo = function (next, clientX, clientY) {
    const r = stage.getBoundingClientRect();
    const cx = (typeof clientX === "number" ? clientX : r.left + r.width / 2) - (r.left + r.width / 2);
    const cy = (typeof clientY === "number" ? clientY : r.top + r.height / 2) - (r.top + r.height / 2);
    zoomLightboxAt(st, next, cx, cy);
    apply();
  };
  const originSize = function () {
    st.scale = 1;
    st.tx = 0;
    st.ty = 0;
    apply();
  };

  const onKey = function (e) {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      close();
    } else if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      zoomTo(st.scale * 1.25);
    } else if (e.key === "-") {
      e.preventDefault();
      zoomTo(st.scale / 1.25);
    } else if (e.key === "0") {
      e.preventDefault();
      applyFit();
    }
  };

  let drag = null;
  img.addEventListener("pointerdown", function (e) {
    if (e.button != null && e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, tx: st.tx, ty: st.ty };
    try { img.setPointerCapture(e.pointerId); } catch (err) {}
    img.classList.add("bk-dragging");
    e.preventDefault();
  });
  img.addEventListener("pointermove", function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    st.tx = drag.tx + (e.clientX - drag.x);
    st.ty = drag.ty + (e.clientY - drag.y);
    apply();
  });
  const endDrag = function (e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    drag = null;
    img.classList.remove("bk-dragging");
  };
  img.addEventListener("pointerup", endDrag);
  img.addEventListener("pointercancel", endDrag);
  /* 双击：当前是适应窗口就切到原图 100%，否则回到适应窗口。 */
  img.addEventListener("dblclick", function (e) {
    e.preventDefault();
    if (Math.abs(st.scale - st.fit) < 0.02) originSize();
    else applyFit();
  });
  img.addEventListener("dragstart", function (e) { e.preventDefault(); });
  stage.addEventListener("click", function (e) {
    if (e.target === stage) close();
  });
  wrap.addEventListener("wheel", function (e) {
    e.preventDefault();
    zoomTo(st.scale * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX, e.clientY);
  }, { passive: false });

  btnIn.addEventListener("click", function () { zoomTo(st.scale * 1.25); });
  btnOut.addEventListener("click", function () { zoomTo(st.scale / 1.25); });
  btnFit.addEventListener("click", function () { applyFit(); });
  btnOrigin.addEventListener("click", function () { originSize(); });
  btnClose.addEventListener("click", function () { close(); });

  function close() {
    if (closed) return;
    closed = true;
    doc.removeEventListener("keydown", onKey, true);
    if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
    if (prevActive && typeof prevActive.focus === "function") {
      try { prevActive.focus(); } catch (e) {}
    }
  }

  img.addEventListener("load", function () {
    if (!ready) {
      ready = true;
      applyFit();
    }
  });
  img.addEventListener("error", function () {
    if (failEl) failEl.textContent = labels.fail || alt || "";
    wrap.classList.add("bk-lb-error");
  });
  img.src = src;

  doc.addEventListener("keydown", onKey, true);
  doc.body.appendChild(wrap);
  try { btnClose.focus(); } catch (e) {}
  if (img.complete && img.naturalWidth) {
    ready = true;
    applyFit();
  }
  return { element: wrap, close: close };
}

/* 极简 Markdown 渲染：先转义再拼标签，图片走 fileUrl() 带令牌。 */
function renderMarkdown(src, base, token) {
  const lines = String(src == null ? "" : src).replace(/\r\n/g, "\n").split("\n");
  const inline = function (t) {
    return esc(t)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/!\[([^\]]*)\]\(([^)\s]+)[^)]*\)/g, function (m, alt, url) {
        const raw = String(url).replace(/&amp;/g, "&");
        return '<img class="bk-md-img" src="' + esc(fileUrl(raw, base, token)) + '" alt="' + esc(alt) + '" />';
      })
      .replace(/\[([^\]]*)\]\(([^)\s]+)[^)]*\)/g, function (m, label, url) {
        return '<a href="' + esc(url) + '" target="_blank" rel="noreferrer">' + label + "</a>";
      })
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>")
      .replace(/~~([^~]+)~~/g, "<del>$1</del>");
  };
  const out = [];
  let list = null;
  let inCode = false;
  const codeBuf = [];
  const closeList = function () { if (list) { out.push("</" + list + ">"); list = null; } };
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const line = raw.replace(/\s+$/, "");
    if (/^\s*```/.test(line)) {
      if (inCode) {
        out.push("<pre><code>" + esc(codeBuf.join("\n")) + "</code></pre>");
        codeBuf.length = 0;
        inCode = false;
      } else {
        closeList();
        inCode = true;
      }
      continue;
    }
    if (inCode) { codeBuf.push(raw); continue; }
    if (!line.trim()) { closeList(); continue; }
    if (/^\s*([-*_])\s*\1\s*\1[\s-*_]*$/.test(line)) { closeList(); out.push("<hr />"); continue; }
    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    if (h) { closeList(); const n = h[1].length; out.push("<h" + n + ">" + inline(h[2]) + "</h" + n + ">"); continue; }
    const q = /^\s*>\s?(.*)$/.exec(line);
    if (q) { closeList(); out.push("<blockquote>" + inline(q[1]) + "</blockquote>"); continue; }
    const ul = /^\s*[-*+]\s+(.*)$/.exec(line);
    if (ul) {
      if (list !== "ul") { closeList(); out.push("<ul>"); list = "ul"; }
      let body = ul[1];
      const todo = /^\[( |x|X)\]\s+(.*)$/.exec(body);
      if (todo) body = (todo[1].toLowerCase() === "x" ? "☑ " : "☐ ") + todo[2];
      out.push("<li>" + inline(body) + "</li>");
      continue;
    }
    const ol = /^\s*\d+\.\s+(.*)$/.exec(line);
    if (ol) {
      if (list !== "ol") { closeList(); out.push("<ol>"); list = "ol"; }
      out.push("<li>" + inline(ol[1]) + "</li>");
      continue;
    }
    closeList();
    out.push("<p>" + inline(line) + "</p>");
  }
  if (inCode) out.push("<pre><code>" + esc(codeBuf.join("\n")) + "</code></pre>");
  closeList();
  return out.join("");
}

/* 与 Blinko 端 blinko-folder-archive 保持一致：
   不搜索时只显示当前文件夹自身的笔记；搜索时范围扩大到当前文件夹及所有子文件夹。 */
function filterFolderNotes(all, folder, searchText) {
  const keyword = String(searchText || "").trim();
  const q = keyword.toLowerCase();
  return all.filter(function (n) {
    const f = folderOf(n);
    if (folder === UNFILED) {
      if (f) return false;
    } else if (folder) {
      const match = q
        ? (f === folder || f.indexOf(folder + "/") === 0)
        : (f === folder);
      if (!match) return false;
    }
    if (q && String(n.content || "").toLowerCase().indexOf(q) === -1) return false;
    return true;
  });
}

/* 纯 API 层：只依赖 fetch，便于在沙箱里用 mock 完整验证，不触碰真实笔记。 */
function apiRequest(base, token, path, body, timeoutMs, method, query) {
  return new Promise(function (resolve, reject) {
    if (!base || !token) {
      reject(new Error("CONFIG_MISSING"));
      return;
    }
    const ctrl = typeof AbortController === "function" ? new AbortController() : null;
    let settled = false;
    const fail = function (err) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(err);
    };
    const succeed = function (v) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(v);
    };
    /* 超时必须主动结束 Promise，不能只靠 ctrl.abort()：
       宿主 fetch 若不响应 abort，弹窗会永远停在「正在读取」。 */
    const timer = setTimeout(function () {
      if (ctrl) ctrl.abort();
      fail(new Error("NETWORK:请求超时"));
    }, timeoutMs || REQUEST_TIMEOUT);
    let url = base + path;
    if (query && typeof query === "object") {
      const qs = Object.keys(query).map(function (k) {
        return encodeURIComponent(k) + "=" + encodeURIComponent(query[k]);
      }).join("&");
      if (qs) url += (url.indexOf("?") >= 0 ? "&" : "?") + qs;
    }
    const verb = method || "POST";
    const init = {
      method: verb,
      headers: { "Authorization": "Bearer " + token },
      credentials: "omit",
      signal: ctrl ? ctrl.signal : undefined
    };
    if (verb !== "GET") {
      init.headers["Content-Type"] = "application/json";
      init.body = JSON.stringify(body || {});
    }
    let response;
    try {
      response = fetch(url, init);
    } catch (e) {
      fail(new Error("NETWORK:" + (e && e.message ? e.message : String(e))));
      return;
    }
    Promise.resolve(response).then(function (res) {
      return Promise.resolve(res.text()).then(function (text) {
        let json = null;
        try { json = text ? JSON.parse(text) : null; } catch (e) {}
        if (!res.ok) {
          const detail = (json && (json.message || json.error)) || ("HTTP " + res.status);
          const code = (res.status === 401 || res.status === 403) ? "AUTH:" : "HTTP:";
          fail(new Error(code + detail));
          return;
        }
        succeed(unwrap(json));
      });
    }, function (e) {
      const msg = e && e.name === "AbortError" ? "请求超时" : (e && e.message ? e.message : String(e));
      fail(new Error("NETWORK:" + msg));
    });
  });
}

const API = {
  list: function (base, token, opts) {
    const o = opts || {};
    const body = {
      page: o.page || 1,
      size: o.size || PAGE_SIZE,
      searchText: o.searchText || "",
      isRecycle: !!o.isRecycle
    };
    if (o.type !== undefined && o.type !== null) body.type = o.type;
    return apiRequest(base, token, "/v1/note/list", body);
  },
  detail: function (base, token, id) {
    return apiRequest(base, token, "/v1/note/detail", { id: Number(id) });
  },
  upsert: function (base, token, content, id, opts) {
    const body = {};
    if (content != null) body.content = String(content);
    if (id != null) body.id = Number(id);
    const o = opts || {};
    if (o.type !== undefined && o.type !== null) body.type = o.type;
    if (o.metadata !== undefined) body.metadata = o.metadata;
    return apiRequest(base, token, "/v1/note/upsert", body);
  },
  trash: function (base, token, ids) {
    return apiRequest(base, token, "/v1/note/batch-trash", { ids: ids.map(Number) });
  },
  restore: function (base, token, ids) {
    return apiRequest(base, token, "/v1/note/batch-update", { ids: ids.map(Number), isRecycle: false });
  },
  getPluginConfig: function (base, token, pluginName, timeoutMs) {
    return apiRequest(base, token, "/v1/config/getPluginConfig", null, timeoutMs || REQUEST_TIMEOUT, "GET", { pluginName: pluginName });
  },
  setPluginConfig: function (base, token, pluginName, key, value) {
    return apiRequest(base, token, "/v1/config/setPluginConfig", {
      pluginName: pluginName,
      key: key,
      value: value
    });
  }
};

function formatTime(raw) {
  if (!raw) return "";
  const d = new Date(raw);
  if (isNaN(d.getTime())) return "";
  const p = function (n) { return String(n).padStart(2, "0"); };
  const now = new Date();
  const sameDay = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
  if (sameDay) return p(d.getHours()) + ":" + p(d.getMinutes());
  return p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
}

function summarize(content, maxLen) {
  const s = String(content || "")
    .replace(/```[\s\S]*?```/g, " [代码] ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " [图片] ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*`~_]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const limit = maxLen || 140;
  return s.length > limit ? s.slice(0, limit) + "…" : (s || "（空白笔记）");
}

function noteTags(note) {
  if (!note || !Array.isArray(note.tags)) return [];
  return note.tags.map(function (t) {
    return (t && t.tag && (t.tag.name || t.tag.title)) || "";
  }).filter(Boolean).slice(0, 4);
}

function noteTypeName(type, t) {
  if (Number(type) === NOTE_TYPES.flash) return t("typeFlash");
  if (Number(type) === NOTE_TYPES.note) return t("typeNote");
  if (Number(type) === NOTE_TYPES.todo) return t("typeTodo");
  return "";
}

class BlinkoPlugin extends Plugin {
  constructor(options) {
    super(options);
    const plugin = this;
    /* 用闭包绑定，保证 noteTypeName(type, plugin.t) 这类脱离接收者的调用也能取到词条 */
    this.t = function (key, vars) {
      const dict = plugin.i18nData || {};
      let s = dict[key] || FALLBACK[key] || key;
      if (vars) Object.keys(vars).forEach(function (k) { s = s.split("${" + k + "}").join(vars[k]); });
      return s;
    };
  }

  async onload() {
    const plugin = this;
    this.views = new Set();
    this.settings = Object.assign({}, DEFAULT_SETTINGS);
    this.i18nData = Object.assign({}, FALLBACK, this.i18n || {});
    this.state = {
      mode: "note",
      folder: "",
      folders: [],
      allNotes: [],
      page: 1,
      searchText: "",
      notes: [],
      loading: false,
      bgLoading: false,
      bgCount: 0,
      hasMore: false,
      error: "",
      configReady: false,
      folderPluginReady: false
    };
    this._loadSeq = 0;
    this._panelRoot = null;
    this._panelOpen = false;

    try {
      this.addIcons('<symbol id="iconBlinko" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" d="M4 5h16v14H8l-4 3V5zM8 10h8M8 14h5"/></symbol>');
      this.addTopBar({
        icon: "iconBlinko",
        title: this.t("open"),
        position: "right",
        callback: function () { plugin.openMain(); }
      });
      this.addCommand({
        langKey: "openBlinko",
        langText: this.t("open"),
        callback: function () { plugin.openMain(); }
      });
      this._tabModel = this.addTab({
        type: TAB_TYPE,
        init: function () {
          this.element.style.display = "flex";
          const root = document.createElement("div");
          root.className = "bk-root";
          this.element.appendChild(root);
          this._bkRoot = root;
          plugin.views.add(root);
          plugin.render(root);
        },
        destroy: function () {
          plugin.views.delete(this._bkRoot);
        }
      });
    } catch (e) {
      console.error("[blinko] register UI failed", e);
    }

    try {
      const raw = await withTimeout(this.loadData(SETTINGS_FILE), 8000, "读取插件设置");
      if (raw && typeof raw === "object") {
        this.settings = Object.assign({}, DEFAULT_SETTINGS, {
          host: String(raw.host || ""),
          token: String(raw.token || "")
        });
      }
    } catch (e) {
      console.warn("[blinko] load settings failed", e);
    }
    this.state.configReady = !!(normalizeBase(this.settings.host) && this.settings.token);
    this.refreshAll();
    if (this.state.configReady) {
      this.loadAll(true);
      this.detectFolderPlugin();
    }
  }

  /* Blinko 未安装 blinko-folder-archive 时，getPluginConfig 返回 {} 而非报错。
     只有 folders 键是数组才算文件夹插件已就绪，此时才显示文件夹标签与相关入口。 */
  async detectFolderPlugin() {
    const st = this.state;
    if (!st.configReady) {
      st.folderPluginReady = false;
      this.refreshAll();
      return false;
    }
    try {
      const cfg = await API.getPluginConfig(
        normalizeBase(this.settings.host), this.settings.token, FOLDER_PLUGIN, CONFIG_TIMEOUT
      );
      const ready = Array.isArray(cfg && cfg.folders);
      st.folders = ready ? normalizeFolders(cfg.folders) : [];
      if (ready !== st.folderPluginReady) {
        st.folderPluginReady = ready;
        if (!ready && st.mode === "folders") st.mode = "note";
        this.refreshAll();
        if (st.mode === "note") this.loadAll(true);
      }
      return ready;
    } catch (e) {
      if (st.folderPluginReady) {
        st.folderPluginReady = false;
        st.folders = [];
        if (st.mode === "folders") st.mode = "note";
        this.refreshAll();
        this.loadAll(true);
      }
      return false;
    }
  }

  activeTabs() {
    const all = [
      ["flash", "flashView"],
      ["note", "noteView"],
      ["todo", "todoView"],
      ["folders", "foldersView"],
      ["recycle", "recycleView"]
    ];
    if (!this.state.folderPluginReady) {
      return all.filter(function (pair) { return pair[0] !== "folders"; });
    }
    return all;
  }

  onLayoutReady() {
    this.refreshAll();
  }

  loadAll(reset) {
    const plugin = this;
    this.views.forEach(function (root) { plugin.loadNotes(root, reset); });
    if (this._panelOpen && this._panelRoot) this.loadNotes(this._panelRoot, reset);
  }

  /* 思源 Plugin 基类没有 newDialog，这里用 SDK 的 Dialog 自己封装，
     并登记弹窗，插件停用时统一关闭，避免留下点不动的僵尸弹窗。 */
  newDialog(opts) {
    const dialog = new Dialog(opts);
    const self = this;
    this._dialogs = this._dialogs || [];
    this._dialogs.push(dialog);
    const raw = dialog.destroy;
    if (typeof raw === "function") {
      dialog.destroy = function (o) {
        const i = self._dialogs.indexOf(dialog);
        if (i >= 0) self._dialogs.splice(i, 1);
        return raw.call(dialog, o);
      };
    }
    return dialog;
  }

  onunload() {
    if (this._lightbox && typeof this._lightbox.close === "function") {
      try { this._lightbox.close(); } catch (e) {}
      this._lightbox = null;
    }
    this.closePicker();
    const list = this._dialogs || [];
    while (list.length) {
      const dialog = list.pop();
      try { dialog.destroy(); } catch (e) {}
    }
    if (this._panelOpen) this.closePanel();
    if (typeof document !== "undefined" && document.body) {
      document.body.classList.remove("bk-panel-open");
      const panel = document.querySelector(".bk-panel");
      if (panel && panel.parentNode) panel.parentNode.removeChild(panel);
    }
    this._panelOpen = false;
    this._panelRoot = null;
  }

  refreshAll() {
    const plugin = this;
    this.views.forEach(function (root) { plugin.render(root); });
    if (this._panelOpen && this._panelRoot) this.render(this._panelRoot);
  }

  openMain() {
    if (typeof this._tabModel === "function") {
      try {
        openTab({
          app: this.app,
          custom: {
            title: this.t("name"),
            icon: "iconBlinko",
            id: this.name + TAB_TYPE
          }
        });
        return;
      } catch (e) {
        console.warn("[blinko] open tab failed, use panel instead", e);
      }
    }
    this.openPanel();
  }

  openPanel() {
    const plugin = this;
    let panel = document.querySelector(".bk-panel");
    if (!panel) {
      panel = document.createElement("div");
      panel.className = "bk-panel";
      panel.innerHTML =
        '<div class="bk-panel-head">' +
          '<button type="button" class="b3-button b3-button--outline bk-panel-close">' + esc(this.t("closePanel")) + '</button>' +
          '<span class="bk-panel-title">' + esc(this.t("name")) + '</span>' +
        '</div>' +
        '<div class="bk-panel-body"></div>';
      document.body.appendChild(panel);
      panel.querySelector(".bk-panel-close").addEventListener("click", function () { plugin.closePanel(); });
    }
    let root = panel.querySelector(".bk-panel-body > .bk-root");
    if (!root) {
      root = document.createElement("div");
      root.className = "bk-root bk-mobile";
      panel.querySelector(".bk-panel-body").appendChild(root);
    }
    this._panelRoot = root;
    this._panelOpen = true;
    panel.classList.add("is-open");
    /* 手机端思源没有自定义页签，界面挂在全屏面板里。
       面板打开时给 body 打标记，配合 CSS 把思源对话框和提示条抬到面板之上；
       不这么做弹窗会被面板盖住，表现为「点了没反应」。 */
    if (document.body) document.body.classList.add("bk-panel-open");
    this.render(root);
  }

  closePanel() {
    const panel = document.querySelector(".bk-panel");
    if (panel) panel.classList.remove("is-open");
    if (document.body) document.body.classList.remove("bk-panel-open");
    this._panelOpen = false;
  }

  errText(err) {
    const msg = (err && err.message) || String(err || "");
    if (msg === "CONFIG_MISSING") return this.t("errConfig");
    if (msg.indexOf("AUTH:") === 0) return this.t("errAuth");
    if (msg.indexOf("NETWORK:") === 0) return this.t("errNetwork");
    return this.t("errUnknown", { msg: msg.replace(/^(HTTP:|AUTH:|NETWORK:)/, "") });
  }

  /* 渲染入口：同一个 render 同时服务桌面页签和手机全屏面板。
     状态切换只重画列表区域，避免搜索框输入时丢焦点。 */
  render(root) {
    const plugin = this;
    if (!root) return;
    const st = this.state;
    const configured = st.configReady;
    const tabs = this.activeTabs();
    const sig = tabs.map(function (pair) { return pair[0]; }).join(",");

    if (root._bkTabSig !== sig) {
      root.innerHTML = "";
      root._bkTabSig = sig;
    }
    if (!root.querySelector(".bk-toolbar")) {
      root.innerHTML =
        '<div class="bk-toolbar">' +
          '<div class="bk-tabs" role="tablist">' +
            tabs.map(function (pair) {
              return '<button type="button" role="tab" class="b3-button b3-button--outline bk-tab bk-tab-' + pair[0] +
                (st.mode === pair[0] ? " bk-active" : "") + '"' + (configured ? "" : " disabled") + '>' +
                esc(plugin.t(pair[1])) + '</button>';
            }).join("") +
          '</div>' +
          '<div class="bk-toolbar-row">' +
            '<input class="b3-text-field bk-search" type="search" placeholder="' + esc(this.t("searchPlaceholder")) + '"' + (configured ? "" : " disabled") + '>' +
            '<button type="button" class="b3-button b3-button--outline bk-btn-refresh"' + (configured ? "" : " disabled") + '>' + esc(this.t("refresh")) + '</button>' +
            '<button type="button" class="b3-button bk-btn-new"' + (configured ? "" : " disabled") + '>' + esc(this.t("newNote")) + '</button>' +
            '<button type="button" class="b3-button b3-button--outline bk-btn-settings">' + esc(this.t("settings")) + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="bk-folder-bar"></div>' +
        '<div class="bk-body"><div class="bk-status"></div><div class="bk-list"></div><div class="bk-footer"></div></div>';

      const search = root.querySelector(".bk-search");
      let searchTimer = null;
      search.addEventListener("input", function () {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(function () {
          st.searchText = search.value.trim();
          if (st.mode === "folders" && st.allNotes.length && !st.bgLoading) {
            plugin.refreshFolderNotes();
            plugin.refreshBodies();
          } else {
            plugin.loadNotes(root, true);
          }
        }, 300);
      });
      tabs.forEach(function (pair) {
        root.querySelector(".bk-tab-" + pair[0]).addEventListener("click", function () {
          if (st.mode === pair[0]) return;
          st.mode = pair[0];
          if (pair[0] === "folders") st.folder = "";
          plugin.render(root);
          plugin.loadNotes(root, true);
        });
      });
      root.querySelector(".bk-btn-refresh").addEventListener("click", function () {
        plugin.detectFolderPlugin();
        plugin.loadNotes(root, true);
      });
      root.querySelector(".bk-btn-new").addEventListener("click", function () { plugin.openEditor(root, null); });
      root.querySelector(".bk-btn-settings").addEventListener("click", function () { plugin.openSettings(root); });
      if (configured) this.loadNotes(root, true);
    } else {
      const search = root.querySelector(".bk-search");
      [search, root.querySelector(".bk-btn-refresh"), root.querySelector(".bk-btn-new")].forEach(function (el) {
        if (el) el.disabled = !configured;
      });
      tabs.forEach(function (pair) {
        const btn = root.querySelector(".bk-tab-" + pair[0]);
        btn.classList.toggle("bk-active", st.mode === pair[0]);
        btn.disabled = !configured;
      });
    }

    this.renderFolderBar(root);
    this.renderBody(root);
  }

  renderFolderBar(root) {
    const plugin = this;
    const st = this.state;
    const bar = root.querySelector(".bk-folder-bar");
    if (!bar) return;
    if (!st.folderPluginReady || st.mode !== "folders") {
      bar.style.display = "none";
      bar.innerHTML = "";
      bar._bkSig = "";
      return;
    }
    bar.style.display = "";
    /* 文件夹做成一行「下拉选择 + 新建文件夹」：层级用缩进表达，不会再出现
       子文件夹单独占一行、新建按钮被挤到下一段的错位排布。
       外层用 div 而不用 label：手机上点 label 会二次转发点击，原生下拉框可能刚弹出就被关掉。
       内容签名没变就不重建 DOM：后台逐页加载仍在刷新列表，重建下拉会把用户正打开的选择框直接销毁。 */
    const folderSig = function (folder) {
      return [folder, st.configReady ? "1" : "0", st.folders.join("\u0001"), isMobileEnv() ? "m" : "d"].join("\u0002");
    };
    if (bar._bkSig === folderSig(st.folder) && bar.querySelector(".bk-folder-select, .bk-folder-trigger")) return;
    bar._bkSig = folderSig(st.folder);
    /* 手机端原生 <select> 在部分手机浏览器/WebView 里点不开或选不动，
       改用「按钮 + 底部弹出列表」自己画选项，点击一定响应；桌面端仍用原生下拉。 */
    if (isMobileEnv()) {
      const items = folderBarItems(this.t, st.folders, st.folder);
      const cur = st.folder === UNFILED ? UNFILED : normalizeFolder(st.folder);
      bar.innerHTML =
        '<div class="bk-folder-pick"><span>' + esc(this.t("folderPick")) + '</span>' +
          '<button type="button" class="b3-button b3-button--outline bk-folder-trigger" aria-haspopup="listbox"' + (st.configReady ? "" : " disabled") + '>' +
            '<span class="bk-folder-trigger-text">' + esc(folderItemLabel(items, cur)) + '</span>' +
            '<span class="bk-folder-caret" aria-hidden="true">▾</span>' +
          '</button></div>' +
        '<button type="button" class="b3-button b3-button--outline bk-btn-newfolder"' + (st.configReady ? "" : " disabled") + '>' + esc(this.t("newFolder")) + '</button>';
      const trigger = bar.querySelector(".bk-folder-trigger");
      if (trigger) {
        trigger.addEventListener("click", function () {
          if (!st.configReady) return;
          plugin.openPicker(plugin.t("folderPick"), folderBarItems(plugin.t, st.folders, st.folder), cur, function (next) {
            if (next === st.folder) return;
            st.folder = next;
            bar._bkSig = "";
            plugin.refreshFolderNotes();
            plugin.renderFolderBar(root);
            plugin.renderBody(root);
          });
        });
      }
    } else {
      bar.innerHTML =
        '<div class="bk-folder-pick"><span>' + esc(this.t("folderPick")) + '</span>' +
          '<select class="b3-select bk-folder-select" aria-label="' + esc(this.t("folderPick")) + '"' + (st.configReady ? "" : " disabled") + '>' +
            this.folderSelectOptionsHtml(st.folder) +
          '</select></div>' +
        '<button type="button" class="b3-button b3-button--outline bk-btn-newfolder"' + (st.configReady ? "" : " disabled") + '>' + esc(this.t("newFolder")) + '</button>';

      const sel = bar.querySelector(".bk-folder-select");
      if (sel) {
        sel.addEventListener("change", function () {
          const next = sel.value || "";
          if (st.folder === next) return;
          st.folder = next;
          bar._bkSig = folderSig(next);
          plugin.refreshFolderNotes();
          plugin.renderBody(root);
        });
      }
    }
    const addBtn = bar.querySelector(".bk-btn-newfolder");
    if (addBtn && st.configReady) {
      addBtn.addEventListener("click", function () { plugin.openNewFolder(root); });
    }
  }

  folderSelectOptionsHtml(selected) {
    const cur = selected === UNFILED ? UNFILED : normalizeFolder(selected);
    return folderBarItems(this.t, this.state.folders, cur).map(function (it) {
      return '<option value="' + esc(it.value) + '"' + (it.value === cur ? " selected" : "") + '>' + esc(it.label) + '</option>';
    }).join("");
  }

  /* 自绘选择弹层：底部弹出列表，点选项立刻生效；手机端不依赖原生 <select>。
     挂在 body 上，层级高于全屏面板和思源对话框；点遮罩、取消或按 Esc 关闭。 */
  openPicker(title, items, current, onPick) {
    const plugin = this;
    this.closePicker();
    if (typeof document === "undefined" || !document.body) return null;
    const doc = document;
    const wrap = doc.createElement("div");
    wrap.className = "bk-picker";
    wrap.innerHTML =
      '<div class="bk-picker-sheet" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' +
        '<div class="bk-picker-head">' +
          '<span class="bk-picker-title">' + esc(title) + '</span>' +
          '<button type="button" class="b3-button b3-button--outline bk-picker-close">' + esc(this.t("cancel")) + '</button>' +
        '</div>' +
        '<div class="bk-picker-list" role="listbox">' +
          (items || []).map(function (it) {
            const active = it.value === current;
            return '<button type="button" class="bk-picker-item' + (active ? " bk-picker-active" : "") + '" role="option" aria-selected="' + (active ? "true" : "false") + '" data-value="' + esc(it.value) + '">' +
              '<span class="bk-picker-check" aria-hidden="true">' + (active ? "✓" : "") + '</span>' +
              '<span class="bk-picker-label">' + esc(it.label) + '</span>' +
            '</button>';
          }).join("") +
        '</div>' +
      '</div>';
    const onKey = function (e) {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        close();
      }
    };
    const close = function () {
      doc.removeEventListener("keydown", onKey, true);
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      if (plugin._picker === wrap) plugin._picker = null;
    };
    wrap.addEventListener("click", function (e) {
      if (e.target === wrap) { close(); return; }
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.closest(".bk-picker-close")) { close(); return; }
      const item = t.closest(".bk-picker-item");
      if (item) {
        const val = item.getAttribute("data-value") || "";
        close();
        if (typeof onPick === "function") onPick(val);
      }
    });
    doc.addEventListener("keydown", onKey, true);
    doc.body.appendChild(wrap);
    this._picker = wrap;
    return wrap;
  }

  closePicker() {
    if (this._picker && this._picker.parentNode) this._picker.parentNode.removeChild(this._picker);
    this._picker = null;
  }

  refreshBodies() {
    const plugin = this;
    this.views.forEach(function (root) {
      plugin.renderFolderBar(root);
      plugin.renderBody(root);
    });
    if (this._panelOpen && this._panelRoot) {
      plugin.renderFolderBar(this._panelRoot);
      plugin.renderBody(this._panelRoot);
    }
  }

  renderBody(root) {
    const plugin = this;
    const st = this.state;
    const status = root.querySelector(".bk-status");
    const list = root.querySelector(".bk-list");
    const footer = root.querySelector(".bk-footer");
    if (!status || !list || !footer) return;

    if (!st.configReady) {
      status.textContent = "";
      list.innerHTML = '<div class="bk-empty">' + esc(this.t("needConfig")) + '</div>';
      footer.innerHTML = "";
      return;
    }
    if (st.loading && st.page === 1) {
      status.textContent = this.t("loading");
      list.innerHTML = "";
      footer.innerHTML = "";
      return;
    }
    if (st.error) {
      status.textContent = "";
      list.innerHTML =
        '<div class="bk-empty">' + esc(this.t("loadFail", { msg: st.error })) + '</div>' +
        '<div class="bk-empty-action"><button type="button" class="b3-button b3-button--outline bk-retry">' + esc(this.t("retry")) + '</button></div>';
      list.querySelector(".bk-retry").addEventListener("click", function () { plugin.loadNotes(root, true); });
      footer.innerHTML = "";
      return;
    }
    status.textContent = st.bgLoading && st.bgCount
      ? this.t("loadingProgress", { n: String(st.bgCount) })
      : (st.searchText ? ("「" + st.searchText + "」") : "");

    if (!st.notes.length) {
      let emptyKey = "emptyNote";
      if (st.mode === "flash") emptyKey = "emptyFlash";
      else if (st.mode === "todo") emptyKey = "emptyTodo";
      else if (st.mode === "recycle") emptyKey = "emptyRecycle";
      else if (st.mode === "folders") emptyKey = "emptyFolder";
      if (st.searchText) {
        emptyKey = st.mode === "recycle" ? "emptyRecycleSearch"
          : (st.mode === "folders" ? "emptyFolderSearch" : "emptySearch");
      }
      list.innerHTML = '<div class="bk-empty">' + esc(this.t(emptyKey, { q: st.searchText })) + '</div>';
      footer.innerHTML = "";
      return;
    }

    const base = normalizeBase(this.settings.host);
    const token = this.settings.token;
    const frag = document.createDocumentFragment();
    st.notes.forEach(function (note) {
      const item = document.createElement("div");
      item.className = "bk-item";
      const tags = noteTags(note);
      const time = formatTime(note.updatedAt || note.createdAt);
      const folder = st.mode === "folders" ? folderOf(note) : "";
      const kind = (st.mode === "folders" || st.mode === "recycle") ? noteTypeName(note.type, plugin.t) : "";
      const img = noteFirstImage(note);
      const thumb = img
        ? '<img class="bk-thumb" src="' + esc(fileUrl(img, base, token)) + '" alt="" />'
        : "";
      item.innerHTML =
        (thumb ? '<div class="bk-thumb-wrap">' + thumb + '</div>' : "") +
        '<div class="bk-item-main">' +
          '<div class="bk-item-text bk-act-view">' + esc(summarize(note.content)) + '</div>' +
          '<div class="bk-item-meta">' +
            (kind ? '<span class="bk-kind">' + esc(kind) + '</span>' : "") +
            (folder ? '<span class="bk-folder-label" title="' + esc(folder) + '">' + esc(folder) + '</span>' : "") +
            (tags.length ? '<span class="bk-tags">' + tags.map(function (t) { return '<span class="bk-tag">#' + esc(t) + '</span>'; }).join("") + '</span>' : "") +
            (time ? '<span class="bk-time">' + esc(time) + '</span>' : "") +
          '</div>' +
        '</div>' +
        '<div class="bk-item-acts">' +
          (st.mode === "recycle"
            ? '<button type="button" class="b3-button b3-button--outline bk-act-restore">' + esc(plugin.t("restore")) + '</button>'
            : '<button type="button" class="b3-button b3-button--outline bk-act-view-btn">' + esc(plugin.t("preview")) + '</button>' +
              '<button type="button" class="b3-button b3-button--outline bk-act-edit">' + esc(plugin.t("edit")) + '</button>' +
              (st.mode === "folders" && st.folderPluginReady ? '<button type="button" class="b3-button b3-button--outline bk-act-move">' + esc(plugin.t("folderMove")) + '</button>' : "") +
              '<button type="button" class="b3-button b3-button--outline bk-act-trash">' + esc(plugin.t("trash")) + '</button>') +
        '</div>';

      bindImageFallbacks(item, base, token);
      item.querySelectorAll(".bk-act-view, .bk-act-view-btn").forEach(function (el) {
        el.addEventListener("click", function () { plugin.openPreview(root, note); });
      });
      const editBtn = item.querySelector(".bk-act-edit");
      if (editBtn) editBtn.addEventListener("click", function () { plugin.openEditor(root, note); });
      const moveBtn = item.querySelector(".bk-act-move");
      if (moveBtn) moveBtn.addEventListener("click", function () { plugin.openMoveConfirm(root, note); });
      const trashBtn = item.querySelector(".bk-act-trash");
      if (trashBtn) trashBtn.addEventListener("click", function () { plugin.openTrashConfirm(root, note); });
      const restoreBtn = item.querySelector(".bk-act-restore");
      if (restoreBtn) restoreBtn.addEventListener("click", function () { plugin.openRestoreConfirm(root, note); });
      frag.appendChild(item);
    });
    list.innerHTML = "";
    list.appendChild(frag);

    if (st.hasMore) {
      footer.innerHTML = '<button type="button" class="b3-button b3-button--outline bk-more">' + esc(this.t("loadMore")) + '</button>';
      footer.querySelector(".bk-more").addEventListener("click", function () { plugin.loadNotes(root, false); });
    } else {
      footer.innerHTML = "";
    }
  }

  /* 切换文件夹标签或搜索词后，用已缓存的全量笔记重新过滤，不重复请求服务器。 */
  refreshFolderNotes() {
    const st = this.state;
    if (st.mode !== "folders") return;
    st.notes = filterFolderNotes(st.allNotes || [], st.folder, st.searchText);
  }

  /* 文件夹视图：Blinko 列表接口不支持按 metadata.folder 过滤，只能分批取回本地筛选。
     为避免「长时间白屏」，首屏只等第 1 页就立刻渲染，其余页在后台逐页追加并刷新。 */
  applyFolderData(all, cfgFolders) {
    const st = this.state;
    st.allNotes = all;
    const list = cfgFolders.slice();
    all.forEach(function (n) { const f = folderOf(n); if (f) addFolderPath(list, f); });
    list.sort(function (a, b) { return a.localeCompare(b, "zh-CN"); });
    st.folders = list;
    st.notes = filterFolderNotes(all, st.folder, st.searchText);
    st.bgCount = all.length;
  }

  async loadFolderNotes(root) {
    const plugin = this;
    const st = this.state;
    const seq = ++this._loadSeq;
    st.page = 1;
    st.hasMore = false;
    st.error = "";
    st.loading = true;
    st.bgLoading = false;
    st.bgCount = 0;
    this.refreshBodies();
    const base = normalizeBase(this.settings.host);
    const token = this.settings.token;
    try {
      let cfgFolders = [];
      API.getPluginConfig(base, token, FOLDER_PLUGIN, CONFIG_TIMEOUT).then(function (cfg) {
        if (seq !== plugin._loadSeq) return;
        cfgFolders = normalizeFolders(cfg && cfg.folders);
        if (st.allNotes.length) {
          plugin.applyFolderData(st.allNotes, cfgFolders);
          plugin.refreshBodies();
        }
      }, function (e) {
        console.warn("[blinko] read folder config failed, infer from notes", e);
      });
      const page1 = await API.list(base, token, {
        page: 1, size: FOLDER_BATCH_SIZE, searchText: "", isRecycle: false, type: -1
      });
      if (seq !== this._loadSeq) return;
      const arr = Array.isArray(page1) ? page1 : (page1 && Array.isArray(page1.items) ? page1.items : []);
      this.applyFolderData(arr, cfgFolders);
      st.loading = false;
      st.error = "";
      st.bgLoading = arr.length >= FOLDER_BATCH_SIZE;
      this.refreshBodies();

      if (!st.bgLoading) return;
      for (let page = 2; page <= FOLDER_MAX_PAGES; page++) {
        const rows = await API.list(base, token, {
          page: page, size: FOLDER_BATCH_SIZE, searchText: "", isRecycle: false, type: -1
        });
        if (seq !== this._loadSeq) return;
        const more = Array.isArray(rows) ? rows : (rows && Array.isArray(rows.items) ? rows.items : []);
        if (!more.length) break;
        this.applyFolderData(st.allNotes.concat(more), cfgFolders);
        this.refreshBodies();
        if (more.length < FOLDER_BATCH_SIZE) break;
      }
    } catch (e) {
      if (seq !== this._loadSeq) return;
      st.error = this.errText(e);
      st.notes = [];
    } finally {
      if (seq === this._loadSeq) {
        st.loading = false;
        st.bgLoading = false;
        this.refreshBodies();
      }
    }
  }

  async loadNotes(root, reset) {
    const st = this.state;
    if (!st.configReady) { this.refreshBodies(); return; }
    if (st.mode === "folders") {
      this.loadFolderNotes(root);
      return;
    }
    const seq = ++this._loadSeq;
    if (reset) {
      st.page = 1;
      st.notes = [];
      st.error = "";
      st.hasMore = false;
    }
    st.loading = true;
    this.refreshBodies();
    const base = normalizeBase(this.settings.host);
    const token = this.settings.token;
    try {
      const data = await API.list(base, token, {
        page: st.page,
        size: PAGE_SIZE,
        searchText: st.searchText,
        isRecycle: st.mode === "recycle",
        type: st.mode === "recycle" ? -1 : NOTE_TYPES[st.mode]
      });
      if (seq !== this._loadSeq) return;
      const rows = Array.isArray(data) ? data : (data && Array.isArray(data.items) ? data.items : []);
      st.notes = reset ? rows : st.notes.concat(rows);
      st.hasMore = rows.length >= PAGE_SIZE;
      st.error = "";
    } catch (e) {
      if (seq !== this._loadSeq) return;
      st.error = this.errText(e);
      st.hasMore = false;
    } finally {
      if (seq === this._loadSeq) {
        st.loading = false;
        this.refreshBodies();
      }
    }
  }

  openDialog(title, content, width) {
    return this.newDialog({ title: title, content: content, width: width || "520px" });
  }

  /* Blinko 的 /v1/note/list 已返回完整 content/metadata/tags，预览直接用列表对象渲染，
     不再额外请求 /v1/note/detail，避免详情接口慢或无响应时一直停在「正在读取」。 */
  openPreview(root, note) {
    const plugin = this;
    const content = typeof note.content === "string" ? note.content : "";
    const tags = noteTags(note);
    const folder = this.state.folderPluginReady ? folderOf(note) : "";
    const kind = noteTypeName(note.type, plugin.t);
    const time = formatTime(note.updatedAt || note.createdAt);
    const meta = [];
    if (kind) meta.push('<span class="bk-kind">' + esc(kind) + '</span>');
    if (folder) meta.push('<span class="bk-folder-label">' + esc(folder) + '</span>');
    if (tags.length) meta.push('<span class="bk-tags">' + tags.map(function (t) { return '<span class="bk-tag">#' + esc(t) + '</span>'; }).join("") + '</span>');
    if (time) meta.push('<span class="bk-time">' + esc(time) + '</span>');
    const dialog = this.openDialog(
      this.t("previewTitle"),
      '<div class="b3-dialog__content bk-preview-body">' +
        (meta.length ? '<div class="bk-item-meta bk-preview-meta">' + meta.join("") + '</div>' : "") +
        '<div class="bk-md">' + (content.trim() ? renderMarkdown(content, normalizeBase(this.settings.host), this.settings.token) : '<p>' + esc(this.t("previewEmpty")) + '</p>') + '</div>' +
        extraAttachmentImagesHtml(note, content, normalizeBase(this.settings.host), this.settings.token) +
      '</div>' +
      '<div class="b3-dialog__action">' +
        '<button type="button" class="b3-button b3-button--cancel">' + esc(this.t("cancel")) + '</button>' +
        '<span class="fn__space"></span>' +
        '<button type="button" class="b3-button b3-button--text bk-act-preview-edit">' + esc(this.t("previewEdit")) + '</button>' +
      '</div>',
      "720px"
    );
    const body = dialog.element.querySelector(".bk-preview-body");
    dialog.element.querySelector(".b3-button--cancel").addEventListener("click", function () { dialog.destroy(); });
    dialog.element.querySelector(".bk-act-preview-edit").addEventListener("click", function () {
      dialog.destroy();
      plugin.openEditor(root, note);
    });
    bindImageFallbacks(body, normalizeBase(this.settings.host), this.settings.token);
    if (body && body.querySelectorAll) {
      body.querySelectorAll("img.bk-md-img").forEach(function (img) {
        img.title = plugin.t("lbOpenHint");
      });
    }
    if (body && body.addEventListener) {
      /* 事件委托：点预览里的任意图片打开灯箱放大查看、缩放与拖动。 */
      body.addEventListener("click", function (e) {
        let el = e.target;
        while (el && el !== body && !(el.tagName === "IMG" && el.classList && el.classList.contains("bk-md-img"))) {
          el = el.parentNode;
        }
        if (el && el !== body && el.tagName === "IMG") {
          plugin.openLightbox(el.currentSrc || el.src, el.alt || "");
        }
      });
    }
  }

  openLightbox(src, alt) {
    const prev = this._lightbox;
    if (prev && typeof prev.close === "function") {
      try { prev.close(); } catch (e) {}
      this._lightbox = null;
    }
    if (!src) return;
    const labels = {
      fit: this.t("lbFit"),
      origin: this.t("lbOrigin"),
      close: this.t("lbClose"),
      zoomIn: this.t("lbZoomIn"),
      zoomOut: this.t("lbZoomOut"),
      tip: this.t("lbTip"),
      fail: this.t("errNetwork")
    };
    const lb = openLightbox(src, alt, labels);
    if (!lb) return;
    const self = this;
    const rawClose = lb.close;
    lb.close = function () {
      if (self._lightbox === lb) self._lightbox = null;
      return rawClose();
    };
    this._lightbox = lb;
  }

  folderOptionsHtml(selected) {
    if (!this.state.folderPluginReady) return "";
    const cur = normalizeFolder(selected);
    return folderDialogItems(this.t, this.state.folders, cur).map(function (it) {
      return '<option value="' + esc(it.value) + '"' + (it.value === cur ? " selected" : "") + '>' + esc(it.label) + '</option>';
    }).join("");
  }

  openEditor(root, note) {
    const plugin = this;
    const isEdit = !!note;
    const st = this.state;
    const targetType = isEdit ? null : (NOTE_TYPES[st.mode] != null ? NOTE_TYPES[st.mode] : NOTE_TYPES.note);
    const initialFolder = normalizeFolder(isEdit ? folderOf(note) : (st.mode === "folders" && st.folder && st.folder !== UNFILED ? st.folder : ""));
    let folderValue = initialFolder;
    const folderItems = folderDialogItems(this.t, st.folders, initialFolder);
    const editorMobile = isMobileEnv();
    const folderHtml = st.folderPluginReady
      ? '<div class="bk-field"><span>' + esc(this.t("noteFolder")) + '</span>' +
          (editorMobile
            ? '<button type="button" class="b3-button b3-button--outline bk-select-trigger bk-editor-folder-btn" aria-haspopup="listbox">' +
                '<span class="bk-select-trigger-text">' + esc(folderItemLabel(folderItems, initialFolder)) + '</span>' +
                '<span class="bk-folder-caret" aria-hidden="true">▾</span>' +
              '</button>'
            : '<select class="b3-select fn__block bk-editor-folder">' + this.folderOptionsHtml(initialFolder) + '</select>') +
        '</div>'
      : "";
    const dialog = this.openDialog(
      isEdit ? this.t("editTitle") : this.t("newTitle"),
      '<div class="b3-dialog__content bk-editor-wrap">' +
        folderHtml +
        '<textarea class="b3-text-field bk-editor" rows="12" placeholder="' + esc(this.t("contentPlaceholder")) + '"></textarea>' +
        '<div class="bk-editor-tip">' + esc(this.t("editorTip")) + '</div>' +
      '</div>' +
      '<div class="b3-dialog__action">' +
        '<button type="button" class="b3-button b3-button--cancel">' + esc(this.t("cancel")) + '</button>' +
        '<span class="fn__space"></span>' +
        '<button type="button" class="b3-button b3-button--text bk-ok">' + esc(this.t("save")) + '</button>' +
      '</div>',
      "560px"
    );
    const area = dialog.element.querySelector(".bk-editor");
    const folderSel = dialog.element.querySelector(".bk-editor-folder");
    const folderBtn = dialog.element.querySelector(".bk-editor-folder-btn");
    const okBtn = dialog.element.querySelector(".bk-ok");
    const cancelBtn = dialog.element.querySelector(".b3-button--cancel");
    cancelBtn.addEventListener("click", function () { dialog.destroy(); });
    if (folderBtn) {
      folderBtn.addEventListener("click", function () {
        const curItems = folderDialogItems(plugin.t, plugin.state.folders, folderValue);
        plugin.openPicker(plugin.t("noteFolder"), curItems, folderValue, function (next) {
          folderValue = normalizeFolder(next);
          const txt = folderBtn.querySelector(".bk-select-trigger-text");
          if (txt) txt.textContent = folderItemLabel(folderDialogItems(plugin.t, plugin.state.folders, folderValue), folderValue);
        });
      });
    }
    if (isEdit) area.value = typeof note.content === "string" ? note.content : "";

    okBtn.addEventListener("click", async function () {
      if (okBtn.disabled) return;
      const content = area.value.trim();
      const folder = folderSel ? folderSel.value : folderValue;
      const opts = {};
      if (!isEdit) opts.type = targetType;
      if (!isEdit && folder) opts.metadata = { folder: folder };
      if (isEdit) {
        const oldFolder = folderOf(note);
        const newFolder = normalizeFolder(folder);
        if (newFolder !== oldFolder) {
          const meta = Object.assign({}, (note.metadata && typeof note.metadata === "object") ? note.metadata : {});
          meta.folder = newFolder || null;
          opts.metadata = meta;
        }
      }
      okBtn.disabled = true;
      cancelBtn.disabled = true;
      okBtn.textContent = plugin.t("saving");
      try {
        await API.upsert(normalizeBase(plugin.settings.host), plugin.settings.token, content, isEdit ? note.id : null, opts);
        dialog.destroy();
        showMessage(plugin.t("saved"));
        plugin.loadNotes(root, true);
      } catch (e) {
        showMessage(plugin.t("saveFail", { msg: plugin.errText(e) }));
        okBtn.disabled = false;
        cancelBtn.disabled = false;
        okBtn.textContent = plugin.t("save");
      }
    });
    if (!isEdit) area.focus();
  }

  openTrashConfirm(root, note) {
    const plugin = this;
    const dialog = this.openDialog(
      this.t("trash"),
      '<div class="b3-dialog__content bk-confirm">' + esc(this.t("trashConfirm", { text: summarize(note.content, 100) })) + '</div>' +
      '<div class="b3-dialog__action">' +
        '<button type="button" class="b3-button b3-button--cancel">' + esc(this.t("cancel")) + '</button>' +
        '<span class="fn__space"></span>' +
        '<button type="button" class="b3-button b3-button--warn bk-ok">' + esc(this.t("trash")) + '</button>' +
      '</div>',
      "460px"
    );
    const okBtn = dialog.element.querySelector(".bk-ok");
    dialog.element.querySelector(".b3-button--cancel").addEventListener("click", function () { dialog.destroy(); });
    okBtn.addEventListener("click", async function () {
      if (okBtn.disabled) return;
      okBtn.disabled = true;
      try {
        await API.trash(normalizeBase(plugin.settings.host), plugin.settings.token, [note.id]);
        dialog.destroy();
        showMessage(plugin.t("trashOk"));
        plugin.loadNotes(root, true);
      } catch (e) {
        showMessage(plugin.t("trashFail", { msg: plugin.errText(e) }));
        okBtn.disabled = false;
      }
    });
  }

  openRestoreConfirm(root, note) {
    const plugin = this;
    const dialog = this.openDialog(
      this.t("restore"),
      '<div class="b3-dialog__content bk-confirm">' + esc(this.t("restoreConfirm", { text: summarize(note.content, 100) })) + '</div>' +
      '<div class="b3-dialog__action">' +
        '<button type="button" class="b3-button b3-button--cancel">' + esc(this.t("cancel")) + '</button>' +
        '<span class="fn__space"></span>' +
        '<button type="button" class="b3-button b3-button--text bk-ok">' + esc(this.t("restore")) + '</button>' +
      '</div>',
      "460px"
    );
    const okBtn = dialog.element.querySelector(".bk-ok");
    dialog.element.querySelector(".b3-button--cancel").addEventListener("click", function () { dialog.destroy(); });
    okBtn.addEventListener("click", async function () {
      if (okBtn.disabled) return;
      okBtn.disabled = true;
      try {
        await API.restore(normalizeBase(plugin.settings.host), plugin.settings.token, [note.id]);
        dialog.destroy();
        showMessage(plugin.t("restoreOk"));
        plugin.loadNotes(root, true);
      } catch (e) {
        showMessage(plugin.t("restoreFail", { msg: plugin.errText(e) }));
        okBtn.disabled = false;
      }
    });
  }

  openMoveConfirm(root, note) {
    const plugin = this;
    const startFolder = normalizeFolder(folderOf(note));
    let moveValue = startFolder;
    const moveItems = folderDialogItems(this.t, this.state.folders, startFolder);
    const moveMobile = isMobileEnv();
    const dialog = this.openDialog(
      this.t("moveTitle"),
      '<div class="b3-dialog__content bk-move-wrap">' +
        '<div class="bk-field"><span>' + esc(this.t("moveTarget")) + '</span>' +
          (moveMobile
            ? '<button type="button" class="b3-button b3-button--outline bk-select-trigger bk-move-target-btn" aria-haspopup="listbox">' +
                '<span class="bk-select-trigger-text">' + esc(folderItemLabel(moveItems, startFolder)) + '</span>' +
                '<span class="bk-folder-caret" aria-hidden="true">▾</span>' +
              '</button>'
            : '<select class="b3-select fn__block bk-move-target">' + this.folderOptionsHtml(startFolder) + '</select>') +
          '<div class="bk-field-tip">' + esc(this.t("moveTip")) + '</div>' +
        '</div>' +
        '<div class="bk-confirm bk-move-hint"></div>' +
      '</div>' +
      '<div class="b3-dialog__action">' +
        '<button type="button" class="b3-button b3-button--cancel">' + esc(this.t("cancel")) + '</button>' +
        '<span class="fn__space"></span>' +
        '<button type="button" class="b3-button b3-button--text bk-ok">' + esc(this.t("confirm")) + '</button>' +
      '</div>',
      "480px"
    );
    const sel = dialog.element.querySelector(".bk-move-target");
    const moveBtn = dialog.element.querySelector(".bk-move-target-btn");
    const hint = dialog.element.querySelector(".bk-move-hint");
    const okBtn = dialog.element.querySelector(".bk-ok");
    const cancelBtn = dialog.element.querySelector(".b3-button--cancel");
    const text = summarize(note.content, 100);
    const moveHint = function (val) {
      hint.textContent = val ? plugin.t("moveConfirm", { path: val, text: text }) : plugin.t("moveOutConfirm", { text: text });
    };
    moveHint(sel ? sel.value : moveValue);
    if (sel) {
      sel.addEventListener("change", function () { moveHint(sel.value); });
    }
    if (moveBtn) {
      moveBtn.addEventListener("click", function () {
        plugin.openPicker(plugin.t("moveTarget"), folderDialogItems(plugin.t, plugin.state.folders, moveValue), moveValue, function (next) {
          moveValue = normalizeFolder(next);
          const txt = moveBtn.querySelector(".bk-select-trigger-text");
          if (txt) txt.textContent = folderItemLabel(folderDialogItems(plugin.t, plugin.state.folders, moveValue), moveValue);
          moveHint(moveValue);
        });
      });
    }
    cancelBtn.addEventListener("click", function () { dialog.destroy(); });
    okBtn.addEventListener("click", async function () {
      if (okBtn.disabled) return;
      okBtn.disabled = true;
      cancelBtn.disabled = true;
      const target = normalizeFolder(sel ? sel.value : moveValue);
      const meta = Object.assign({}, (note.metadata && typeof note.metadata === "object") ? note.metadata : {});
      meta.folder = target || null;
      try {
        await API.upsert(normalizeBase(plugin.settings.host), plugin.settings.token, null, note.id, { metadata: meta });
        dialog.destroy();
        showMessage(plugin.t("moveOk"));
        plugin.loadNotes(root, true);
      } catch (e) {
        showMessage(plugin.t("moveFail", { msg: plugin.errText(e) }));
        okBtn.disabled = false;
        cancelBtn.disabled = false;
      }
    });
  }

  openNewFolder(root) {
    const plugin = this;
    const dialog = this.openDialog(
      this.t("newFolderTitle"),
      '<div class="b3-dialog__content bk-settings">' +
        '<label class="bk-field"><span>' + esc(this.t("folderName")) + '</span>' +
          '<input class="b3-text-field fn__block bk-folder-input" type="text" placeholder="工作/项目A">' +
          '<div class="bk-field-tip">' + esc(this.t("folderNameTip")) + '</div>' +
        '</label>' +
        '<div class="bk-confirm bk-folder-hint"></div>' +
      '</div>' +
      '<div class="b3-dialog__action">' +
        '<button type="button" class="b3-button b3-button--cancel">' + esc(this.t("cancel")) + '</button>' +
        '<span class="fn__space"></span>' +
        '<button type="button" class="b3-button b3-button--text bk-ok">' + esc(this.t("confirm")) + '</button>' +
      '</div>',
      "480px"
    );
    const input = dialog.element.querySelector(".bk-folder-input");
    const hint = dialog.element.querySelector(".bk-folder-hint");
    const okBtn = dialog.element.querySelector(".bk-ok");
    const cancelBtn = dialog.element.querySelector(".b3-button--cancel");
    cancelBtn.addEventListener("click", function () { dialog.destroy(); });
    input.addEventListener("input", function () {
      const p = normalizeFolder(input.value);
      hint.textContent = p ? plugin.t("folderCreateConfirm", { path: p }) : "";
    });
    okBtn.addEventListener("click", async function () {
      if (okBtn.disabled) return;
      const path = normalizeFolder(input.value);
      if (!path) { showMessage(plugin.t("folderPathInvalid")); return; }
      if (plugin.state.folders.indexOf(path) !== -1) { showMessage(plugin.t("folderExists")); return; }
      const next = plugin.state.folders.slice();
      addFolderPath(next, path);
      okBtn.disabled = true;
      cancelBtn.disabled = true;
      try {
        await plugin.saveFoldersSafely(next);
        dialog.destroy();
        showMessage(plugin.t("folderCreated"));
        plugin.state.folder = path;
        plugin.loadNotes(root, true);
      } catch (e) {
        showMessage(plugin.t("folderCreateFail", { msg: plugin.errText(e) }));
        okBtn.disabled = false;
        cancelBtn.disabled = false;
      }
    });
    input.focus();
  }

  /* 图标反映当前状态：令牌遮住时显示「斜线眼」，显示明文时显示「睁眼」。 */
  eyeIcon(visible) {
    return visible
      ? '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.6"/></svg>'
      : '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18"/><path d="M10.6 6.2A10.8 10.8 0 0 1 12 6c6.4 0 10 6 10 6a17.6 17.6 0 0 1-3.2 3.6"/><path d="M6.4 7.8C3.8 9.6 2 12 2 12s3.6 6 10 6c1.4 0 2.7-.3 3.8-.8"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
  }

  openSettings(root) {
    const plugin = this;
    const s = this.settings;
    const dialog = this.openDialog(
      this.t("settings"),
      '<div class="b3-dialog__content bk-settings">' +
        '<label class="bk-field"><span>' + esc(this.t("serverUrl")) + '</span>' +
          '<input class="b3-text-field fn__block bk-s-host" type="text" value="' + esc(s.host) + '" placeholder="http://192.168.1.10:1111">' +
          '<div class="bk-field-tip">' + esc(this.t("serverUrlTip")) + '</div>' +
        '</label>' +
        '<div class="bk-field"><span>' + esc(this.t("token")) + '</span>' +
          '<div class="bk-token-row">' +
            '<input class="b3-text-field fn__block bk-s-token" type="password" value="' + esc(s.token) + '" autocomplete="off">' +
            '<button type="button" class="b3-button b3-button--outline bk-eye" title="' + esc(this.t("showToken")) + '" aria-label="' + esc(this.t("showToken")) + '">' + this.eyeIcon(false) + '</button>' +
          '</div>' +
          '<div class="bk-field-tip">' + esc(this.t("tokenTip")) + '</div>' +
        '</div>' +
        '<div class="bk-test-line"><button type="button" class="b3-button b3-button--outline bk-test">' + esc(this.t("testConn")) + '</button><span class="bk-test-result"></span></div>' +
      '</div>' +
      '<div class="b3-dialog__action">' +
        '<button type="button" class="b3-button b3-button--cancel">' + esc(this.t("cancel")) + '</button>' +
        '<span class="fn__space"></span>' +
        '<button type="button" class="b3-button b3-button--text bk-ok">' + esc(this.t("confirm")) + '</button>' +
      '</div>',
      "520px"
    );

    const hostInput = dialog.element.querySelector(".bk-s-host");
    const tokenInput = dialog.element.querySelector(".bk-s-token");
    const eyeBtn = dialog.element.querySelector(".bk-eye");
    const testBtn = dialog.element.querySelector(".bk-test");
    const testResult = dialog.element.querySelector(".bk-test-result");
    const okBtn = dialog.element.querySelector(".bk-ok");
    const cancelBtn = dialog.element.querySelector(".b3-button--cancel");
    let tokenVisible = false;

    eyeBtn.addEventListener("click", function () {
      tokenVisible = !tokenVisible;
      tokenInput.type = tokenVisible ? "text" : "password";
      eyeBtn.innerHTML = plugin.eyeIcon(tokenVisible);
      const label = tokenVisible ? plugin.t("hideToken") : plugin.t("showToken");
      eyeBtn.title = label;
      eyeBtn.setAttribute("aria-label", label);
    });
    cancelBtn.addEventListener("click", function () { dialog.destroy(); });
    testBtn.addEventListener("click", async function () {
      if (testBtn.disabled) return;
      const base = normalizeBase(hostInput.value);
      const token = tokenInput.value.trim();
      if (!base || !token) { testResult.textContent = plugin.t("settingsInvalid"); return; }
      testBtn.disabled = true;
      testBtn.textContent = plugin.t("testing");
      testResult.textContent = "";
      try {
        const rows = await API.list(base, token, { page: 1, size: 1 });
        const n = Array.isArray(rows) ? rows.length : 0;
        testResult.textContent = plugin.t("connOk", { n: String(n) });
        testResult.className = "bk-test-result bk-ok-text";
      } catch (e) {
        testResult.textContent = plugin.t("connFail", { msg: plugin.errText(e) });
        testResult.className = "bk-test-result bk-err-text";
      } finally {
        testBtn.disabled = false;
        testBtn.textContent = plugin.t("testConn");
      }
    });

    okBtn.addEventListener("click", async function () {
      if (okBtn.disabled) return;
      const base = normalizeBase(hostInput.value);
      const token = tokenInput.value.trim();
      if (!base || !token) { showMessage(plugin.t("settingsInvalid")); return; }
      okBtn.disabled = true;
      cancelBtn.disabled = true;
      try {
        await plugin.saveSettingsSafely({ host: hostInput.value.trim(), token: token });
        plugin.state.configReady = true;
        plugin.state.page = 1;
        plugin.state.notes = [];
        plugin.state.error = "";
        dialog.destroy();
        showMessage(plugin.t("settingsSaved"));
        plugin.refreshAll();
        plugin.loadNotes(root, true);
        plugin.detectFolderPlugin();
      } catch (e) {
        showMessage(plugin.t("settingsSaveFail", { msg: e && e.message ? e.message : String(e) }));
        okBtn.disabled = false;
        cancelBtn.disabled = false;
      }
    });
    hostInput.focus();
  }

  /* 通用 5 份历史轮转：覆盖写不进回收站，备份名按槽位固定、不被下次写入覆盖。 */
  async rotateHistory(fileKey, currentStr, payload) {
    const backups = [];
    for (let slot = 1; slot <= BACKUP_SLOTS; slot++) {
      let old = null;
      try { old = await withTimeout(this.loadData(fileKey + ".bak." + slot + ".json"), 8000, "读取备份 " + slot); } catch (e) {}
      backups.push(old);
    }
    const same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };
    for (let slot = BACKUP_SLOTS; slot >= 2; slot--) {
      const src = backups[slot - 2];
      const dst = backups[slot - 1];
      if (src != null && src !== "" && !same(dst, src)) {
        await withTimeout(this.saveData(fileKey + ".bak." + slot + ".json", src), 8000, "写入备份 " + slot);
      }
    }
    if (currentStr != null && currentStr !== "" && !same(backups[0], currentStr)) {
      await withTimeout(this.saveData(fileKey + ".bak.1.json", currentStr), 8000, "写入备份 1");
    }
    await withTimeout(this.saveData(fileKey, payload), 8000, "写入 " + fileKey);
  }

  async rotateJsonBackup(fileKey, value) {
    const payload = JSON.stringify(value, null, 2);
    let current = null;
    try { current = await withTimeout(this.loadData(fileKey), 8000, "读取 " + fileKey); } catch (e) {}
    let currentStr = null;
    if (current != null && current !== "") {
      currentStr = typeof current === "string" ? current : JSON.stringify(current, null, 2);
      try {
        if (JSON.stringify(JSON.parse(currentStr)) === JSON.stringify(JSON.parse(payload))) return;
      } catch (e) {}
    }
    await this.rotateHistory(fileKey, currentStr, payload);
  }

  /* 改 Blinko 文件夹清单前：先读远程原值比对（相同则跳过），再轮转 5 份本地备份，最后写配置。 */
  async saveFoldersSafely(nextFolders) {
    const base = normalizeBase(this.settings.host);
    const token = this.settings.token;
    const cfg = await API.getPluginConfig(base, token, FOLDER_PLUGIN);
    const current = normalizeFolders(cfg && cfg.folders);
    const next = normalizeFolders(nextFolders);
    if (JSON.stringify(current) === JSON.stringify(next)) return false;
    await this.rotateHistory(FOLDERS_BACKUP_FILE, JSON.stringify(current, null, 2), JSON.stringify(next, null, 2));
    await API.setPluginConfig(base, token, FOLDER_PLUGIN, "folders", next);
    this.state.folders = next;
    return true;
  }

  /* 覆盖写不进回收站：写入前先轮转 5 份可回滚历史；内容没变则跳过写入。 */
  async saveSettingsSafely(next) {
    const payload = JSON.stringify(Object.assign({}, DEFAULT_SETTINGS, next), null, 2);
    let current = null;
    try { current = await withTimeout(this.loadData(SETTINGS_FILE), 8000, "读取现有设置"); } catch (e) {}
    let currentStr = null;
    try {
      currentStr = typeof current === "string" ? current : JSON.stringify(current || {}, null, 2);
      if (JSON.stringify(JSON.parse(currentStr)) === JSON.stringify(JSON.parse(payload))) return;
    } catch (e) {}

    try {
      await this.rotateJsonBackup(SETTINGS_FILE, JSON.parse(payload));
    } catch (e) {
      throw new Error(e && e.message ? e.message : String(e));
    }
    this.settings = Object.assign({}, DEFAULT_SETTINGS, next);
  }
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = BlinkoPlugin;
  module.exports.__test = {
    API: API,
    normalizeBase: normalizeBase,
    originOf: originOf,
    summarize: summarize,
    noteTags: noteTags,
    formatTime: formatTime,
    unwrap: unwrap,
    normalizeFolder: normalizeFolder,
    addFolderPath: addFolderPath,
    folderOf: folderOf,
    normalizeFolders: normalizeFolders,
    fileUrl: fileUrl,
    firstImage: firstImage,
    imageAttachments: imageAttachments,
    noteFirstImage: noteFirstImage,
    extraAttachmentImagesHtml: extraAttachmentImagesHtml,
    renderMarkdown: renderMarkdown,
    filterFolderNotes: filterFolderNotes,
    sortFolders: sortFolders,
    clampZoom: clampZoom,
    fitScaleFor: fitScaleFor,
    zoomLightboxAt: zoomLightboxAt,
    openLightbox: openLightbox,
    isMobileEnv: isMobileEnv,
    folderBarItems: folderBarItems,
    folderDialogItems: folderDialogItems,
    folderItemLabel: folderItemLabel,
    FALLBACK: FALLBACK
  };
}
