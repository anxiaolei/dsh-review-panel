window.__ModuleLoader__.load({
  id: "dsh-review-panel",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
    var React = require("react");
    var jsx = React.createElement;
    var useState = React.useState, useEffect = React.useEffect, useMemo = React.useMemo;
    var PANEL_ID = "dsh-review-panel", PANEL_ORDER = 40;
    var STATE_URL = "/plugins/dsh-review/state", CSS_ID = "dsh-review-panel/client.css";
    var inject = ["slots", "layout"];

    var CSS = [
      ".drp-root{height:100%;overflow:auto;box-sizing:border-box;background:#0d1017;color:#e8ebf3;font:14px/1.6 -apple-system,BlinkMacSystemFont,'Segoe UI','Microsoft YaHei',sans-serif}",
      ".drp-root{--bg:#0d1017;--panel:#151925;--panel2:#1b2030;--border:#272e40;--text:#e8ebf3;--muted:#9099b0;--dim:#626c84;--accent:#6b93ff;--ok:#3ddc97;--warn:#ffb454;--info:#63b3ff;--shadow:0 10px 34px rgba(0,0,0,.30);--hover:#1e2434}",
      ".drp-root[data-theme=light]{--bg:#f4f6fb;--panel:#fff;--panel2:#f7f9fd;--border:#e1e6f0;--text:#1b2030;--muted:#5f6a80;--dim:#98a1b3;--accent:#3b6fe0;--ok:#159c68;--warn:#c77c10;--info:#2b7fc4;--shadow:0 8px 26px rgba(30,50,90,.08);--hover:#f0f4fb;background:var(--bg);color:var(--text)}",
      ".drp-app{max-width:1320px;margin:0 auto;padding:22px 24px 60px}",
      ".drp-top{display:flex;align-items:flex-start;justify-content:space-between;gap:18px;flex-wrap:wrap;margin-bottom:20px}",
      ".drp-brand{display:flex;align-items:center;gap:12px}",
      ".drp-logo{width:38px;height:38px;border-radius:11px;background:linear-gradient(140deg,var(--accent),#a07bff);display:grid;place-items:center;color:#fff;font-weight:800;font-size:17px;box-shadow:var(--shadow)}",
      ".drp-h1{margin:0;font-size:21px;letter-spacing:.3px;font-weight:700}",
      ".drp-sub{color:var(--muted);font-size:12px;margin-top:2px}",
      ".drp-btn{background:var(--panel2);color:var(--text);border:1px solid var(--border);border-radius:9px;padding:7px 12px;cursor:pointer;transition:.16s;white-space:nowrap;font-family:inherit;font-size:inherit}",
      ".drp-btn:hover{background:var(--hover);border-color:var(--accent)}",
      ".drp-controls{background:var(--panel);border:1px solid var(--border);border-radius:14px;padding:14px 16px;margin-bottom:16px;box-shadow:var(--shadow)}",
      ".drp-row{display:flex;align-items:center;gap:12px;flex-wrap:wrap}",
      ".drp-row+.drp-row{margin-top:13px;padding-top:13px;border-top:1px solid var(--border)}",
      ".drp-seg{display:inline-flex;background:var(--panel2);border:1px solid var(--border);border-radius:9px;padding:3px;gap:2px}",
      ".drp-seg button{background:transparent;border:0;color:var(--muted);padding:6px 17px;border-radius:7px;font-weight:600;cursor:pointer;font-family:inherit;font-size:inherit;transition:.15s}",
      ".drp-seg button.on{background:var(--accent);color:#fff;box-shadow:0 2px 8px rgba(107,147,255,.28)}",
      ".drp-nav{display:flex;align-items:center;gap:7px}",
      ".drp-arrow{width:32px;height:32px;padding:0;display:grid;place-items:center;font-size:17px;line-height:1}",
      ".drp-range{font-weight:700;font-size:15px;min-width:210px;text-align:center;letter-spacing:.2px}",
      ".drp-range small{display:block;font-weight:400;color:var(--muted);font-size:11px;letter-spacing:0}",
      ".drp-spacer{flex:1}",
      ".drp-search,.drp-datepick{background:var(--panel2);border:1px solid var(--border);color:var(--text);border-radius:9px;padding:7px 11px;outline:none;font-family:inherit;font-size:inherit}",
      ".drp-search{width:210px}.drp-search:focus{border-color:var(--accent)}",
      ".drp-label{color:var(--muted);font-size:12px;white-space:nowrap}",
      ".drp-chips{display:flex;gap:6px;flex-wrap:wrap;align-items:center}",
      ".drp-chip{border:1px solid var(--border);background:var(--panel2);color:var(--muted);padding:4px 10px;border-radius:99px;font-size:12px;cursor:pointer;white-space:nowrap;font-family:inherit}",
      ".drp-chip:hover{color:var(--text);border-color:var(--accent)}",
      ".drp-chip.on{color:#fff;border-color:transparent}",
      ".drp-chip .dot{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:5px;vertical-align:1px}",
      ".drp-chip .n{opacity:.65;margin-left:4px;font-size:11px}",
      ".drp-stats{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin-bottom:16px}",
      ".drp-stat{background:var(--panel);border:1px solid var(--border);border-radius:13px;padding:14px 16px;box-shadow:var(--shadow)}",
      ".drp-stat .k{color:var(--muted);font-size:12px}",
      ".drp-stat .v{font-size:27px;font-weight:750;line-height:1.25;margin-top:2px;font-variant-numeric:tabular-nums}",
      ".drp-stat .v small{font-size:12px;font-weight:500;color:var(--dim);margin-left:5px}",
      ".drp-charts{display:grid;grid-template-columns:1.45fr 1fr;gap:12px;margin-bottom:18px}",
      ".drp-panel{background:var(--panel);border:1px solid var(--border);border-radius:13px;padding:15px 17px;box-shadow:var(--shadow)}",
      ".drp-panel h3{margin:0 0 12px;font-size:13px;font-weight:650;color:var(--muted);display:flex;justify-content:space-between}",
      ".drp-panel h3 span{font-weight:400;font-size:11px;color:var(--dim)}",
      ".drp-bars{display:flex;align-items:flex-end;gap:4px;height:112px;border-bottom:1px solid var(--border)}",
      ".drp-bar{flex:1;min-width:5px;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;position:relative;cursor:pointer}",
      ".drp-bar .fill{width:100%;max-width:26px;border-radius:4px 4px 0 0;background:linear-gradient(180deg,var(--accent),rgba(107,147,255,.28))}",
      ".drp-bar.today .fill{background:linear-gradient(180deg,var(--ok),rgba(61,220,151,.28))}",
      ".drp-bar .cap{position:absolute;top:-15px;font-size:10px;color:var(--muted)}",
      ".drp-blabels{display:flex;gap:4px;margin-top:6px}",
      ".drp-blabels div{flex:1;min-width:5px;text-align:center;font-size:10px;color:var(--dim);white-space:nowrap;overflow:hidden}",
      ".drp-dist{display:flex;flex-direction:column;gap:8px}",
      ".drp-dist-scroll{max-height:250px;overflow:auto;padding-right:4px}",
      ".drp-dist-scroll::-webkit-scrollbar{width:6px}.drp-dist-scroll::-webkit-scrollbar-thumb{background:var(--border);border-radius:99px}",
      ".drp-drow{display:grid;grid-template-columns:96px 1fr 30px;gap:9px;align-items:center;cursor:pointer;font-size:12px}",
      ".drp-dname{color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      ".drp-dtrack{height:8px;background:var(--panel2);border-radius:99px;overflow:hidden}",
      ".drp-dfill{height:100%;border-radius:99px}",
      ".drp-dnum{text-align:right;color:var(--muted);font-variant-numeric:tabular-nums}",
      ".drp-listhead{display:flex;justify-content:space-between;align-items:center;margin:22px 2px 12px;gap:12px;flex-wrap:wrap}",
      ".drp-listhead h2{margin:0;font-size:16px;font-weight:700}",
      ".drp-listhead .hint{color:var(--dim);font-size:12px}",
      ".drp-group{margin-bottom:18px}",
      ".drp-ghead{display:flex;align-items:center;gap:9px;margin:0 2px 9px;font-size:13px;font-weight:650;color:var(--muted)}",
      ".drp-ghead .gline{flex:1;height:1px;background:var(--border)}",
      ".drp-ghead .gnum{font-size:11px;color:var(--dim);font-weight:400}",
      ".drp-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:10px}",
      ".drp-card{background:var(--panel);border:1px solid var(--border);border-radius:11px;padding:12px 14px;cursor:pointer;transition:.16s;overflow:hidden}",
      ".drp-card:hover{border-color:var(--accent);transform:translateY(-1px);box-shadow:var(--shadow)}",
      ".drp-card.open{border-color:var(--accent);grid-column:1/-1}",
      ".drp-chead{display:flex;align-items:flex-start;gap:9px}",
      ".drp-sdot{width:8px;height:8px;border-radius:50%;margin-top:7px;flex:none}",
      ".drp-ctitle{font-weight:620;font-size:13.5px;line-height:1.5;flex:1;word-break:break-word}",
      ".drp-cmeta{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:8px 0 0 17px}",
      ".drp-tag{font-size:10.5px;padding:1px 7px;border-radius:5px;border:1px solid;line-height:1.7;white-space:nowrap}",
      ".drp-tag.st{border-color:transparent;color:#fff}",
      ".drp-dateTag{font-size:10.5px;color:var(--dim);font-variant-numeric:tabular-nums}",
      ".drp-csummary{color:var(--muted);font-size:12px;margin:8px 0 0 17px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;line-height:1.65}",
      ".drp-detail{margin:12px 0 0 17px;padding:12px 14px;background:var(--panel2);border:1px solid var(--border);border-radius:9px}",
      ".drp-detail h4{margin:0 0 6px;font-size:12px;color:var(--muted)}",
      ".drp-detail pre{white-space:pre-wrap;word-break:break-word;font:inherit;font-size:11.5px;line-height:1.7;color:var(--text);margin:0;max-height:340px;overflow:auto}",
      ".drp-detail ul{margin:0;padding-left:18px;font-size:12px;color:var(--text)}",
      ".drp-outline{font-size:11.5px;color:var(--info);margin-top:8px;line-height:1.7}",
      ".drp-settings{display:flex;flex-direction:column;gap:9px}",
      ".drp-setting-row{display:flex;gap:14px;align-items:center;flex-wrap:wrap;font-size:12px}",
      ".drp-hint{color:var(--dim);font-size:11px}",
      ".drp-mpick{display:flex;align-items:center;gap:8px;flex-wrap:wrap;background:var(--panel2);border:1px solid var(--border);border-radius:10px;padding:6px 9px}",
      ".drp-mchip{background:var(--panel);border:1px solid var(--border);border-radius:7px;padding:4px 8px;font-size:11.5px;cursor:pointer;transition:.15s;white-space:nowrap}",
      ".drp-mchip:hover{border-color:var(--accent)}",
      ".drp-mchip.on{border-color:var(--accent);background:var(--accent);color:#fff}",
      ".drp-mchip .mprov{color:var(--info)}",
      ".drp-mchip.on .mprov{color:#fff}",
      ".drp-mbadge{margin-left:5px;font-size:9px;padding:1px 5px;border-radius:5px;background:var(--warn);color:#1b1300}",
      ".drp-mrow{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px}",
      ".drp-empty{text-align:center;padding:60px 20px;color:var(--muted);border:1px dashed var(--border);border-radius:13px}",
      ".drp-foot{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-top:26px;padding-top:16px;border-top:1px solid var(--border);color:var(--dim);font-size:11.5px}",
      "@media(max-width:900px){.drp-stats{grid-template-columns:repeat(2,1fr)}.drp-charts{grid-template-columns:1fr}.drp-range{min-width:150px}.drp-search{width:100%}.drp-cards{grid-template-columns:1fr}.drp-app{padding:16px 14px 40px}}"
    ].join("\n");

    var ST = { completed: { label: "已完成", color: "#3ddc97" }, unknown: { label: "未收尾", color: "#ffb454" }, aborted: { label: "已中断", color: "#ff7a85" } };
    // Category names come from the LLM cache; derive a stable color from each name.
    function hashHueCat(s) { var h = 0; for (var i = 0; i < String(s).length; i++) h = (h * 31 + String(s).charCodeAt(i)) % 360; return h; }
    var catColor = c => "hsl(" + hashHueCat(c || "未分类") + ",65%,60%)";
    var SRC_PRESETS = {
      dsh:       { label: "DSH", roots: [] },
      workbuddy: { label: "WorkBuddy", roots: ["C:\\Users\\Admin\\WorkBuddy", "D:\\WorkBuddy"] },
      codex:     { label: "Codex (ChatGPT)", roots: ["C:\\Users\\Admin\\.codex\\sessions"] },
      claude:    { label: "Claude Code", roots: ["C:\\Users\\Admin\\.claude\\projects"] },
      cursor:    { label: "Cursor", roots: ["C:\\Users\\Admin\\.cursor\\projects"] },
      gemini:    { label: "Gemini CLI", roots: ["C:\\Users\\Admin\\.gemini\\history"] },
      copilot:   { label: "GitHub Copilot", roots: ["C:\\Users\\Admin\\AppData\\Roaming\\Code\\User\\History"] },
      markdown:  { label: "Markdown 日志", roots: [] },
      jsonl:     { label: "JSONL 日志", roots: [] }
    };
    var SRC_LABEL = { dsh: "DSH", workbuddy: "WorkBuddy", codex: "Codex", claude: "Claude", cursor: "Cursor", gemini: "Gemini", copilot: "Copilot" };
    function tagOf(c) { if (c.sourceType === "workbuddy") return c.canonical ? "WorkBuddy·正本" : "WorkBuddy·会话"; if (c.sourceType) return SRC_LABEL[c.sourceType] || String(c.sourceType); return "DSH"; }
    // One stable, distinct color per source type. Unknown/new types get a hue
    // derived from the type name, so different types render differently.
    var SRC_COLOR = { dsh: "#6b93ff", workbuddy: "#b18cff", codex: "#3ddc97", claude: "#ff9f43", cursor: "#00d2d3", gemini: "#ff6b9d", copilot: "#7ed321", markdown: "#8d96ac", jsonl: "#8d96ac" };
    function hashHue(s) { var h = 0; for (var i = 0; i < String(s).length; i++) h = (h * 31 + String(s).charCodeAt(i)) % 360; return h; }
    function tagColor(c) {
      var t = c.sourceType || "dsh";
      if (SRC_COLOR[t]) return SRC_COLOR[t];
      return "hsl(" + hashHue(t) + ",70%,62%)";
    }
    function short(s) { return String(s || "").slice(5).replace("-", "/"); }
    function parseD(s) { var p = String(s).split("-").map(Number); return new Date(p[0], p[1] - 1, p[2]); }
    function fmt(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
    function addDays(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; }
    function monday(d) { return addDays(d, -((d.getDay() + 6) % 7)); }
    function weekNo(d) { var t = addDays(d, 4 - (d.getDay() || 7)), y0 = new Date(t.getFullYear(), 0, 1); return Math.ceil((((t - y0) / 86400000) + 1) / 7); }
    function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
    function clean(q) {
      return String(q || "")
        .replace(/<timestamp>[\s\S]*?<\/timestamp>/gi, "")
        .replace(/<user_query>/gi, "").replace(/<\/user_query>/gi, "")
        .replace(/<image_files>[\s\S]*?<\/image_files>/gi, "[图片]")
        .replace(/\[Image\][\s\S]*?(?=(<timestamp>|$))/gi, "[图片] ")
        .replace(/<[^>]{1,80}>/g, "")
        .replace(/@"[^\"]*"\s*/, "@[附件] ").replace(/@[A-Za-z]:\\[^\s]+\s*/, "@[附件] ")
        .replace(/\s+/g, " ").trim();
    }

    function PanelIcon(props) {
      return jsx("svg", { "data-dsh-panel-entry": PANEL_ID, viewBox: "0 0 16 16", width: props.size, height: props.size, fill: "none", stroke: "currentColor", strokeWidth: "1.3", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" },
        jsx("rect", { x: "2", y: "2.5", width: "12", height: "11", rx: "1.5" }), jsx("path", { d: "M2 6.5h12M5 9h6M5 11.5h4" }));
    }

    function PanelPage() {
      var st = useState(null), data = st[0], setData = st[1];
      var vt = useState("week"), view = vt[0], setView = vt[1];
      var latest = useMemo(function () {
  var cs = (data && data.conversations || []).filter(x => !x.sub && x.userMsgs > 0);
  if (!cs.length) return new Date();
  var d = cs.map(x => x.date).sort().pop();
  return parseD(d);
}, [data]);
var at = useState(null), anchorOverride = at[0], setAnchorOverride = at[1];
var anchor = anchorOverride || latest;
function setAnchor(d) { setAnchorOverride(d); }
      var qt = useState(""), q = qt[0], setQ = qt[1];
      var ct = useState(new Set()), cats = ct[0], setCats = ct[1];
      var ot = useState(new Set()), open = ot[0], setOpen = ot[1];
      var tt = useState("dark"), theme = tt[0], setTheme = tt[1];
      var cfgState = useState(null), cfg = cfgState[0], setCfg = cfgState[1];
      var settingsState = useState(false), settingsOpen = settingsState[0], setSettingsOpen = settingsState[1];
      var busyState = useState(""), busy = busyState[0], setBusy = busyState[1];
      var src = useState("all"), source = src[0], setSource = src[1];
      var modelState = useState({ models: [], source: "" }), modelInfo = modelState[0], setModelInfo = modelState[1];
      var msgState = useState(""), saveMsg = msgState[0], setSaveMsg = msgState[1];
      var pickOpen = useState(false), modelPickOpen = pickOpen[0], setModelPickOpen = pickOpen[1];
      var distState = useState(""), distMsg = distState[0], setDistMsg = distState[1];
      var histState = useState([]), distHistory = histState[0], setDistHistory = histState[1];
      var reportState = useState(null), report = reportState[0], setReport = reportState[1];
      var catStatusState = useState({ cached: 0, running: false, done: 0, total: 0, error: '' }), catStatus = catStatusState[0], setCatStatus = catStatusState[1];
      var distExpandState = useState(false), distExpand = distExpandState[0], setDistExpand = distExpandState[1];
      var chipsAllState = useState(false), chipsAll = chipsAllState[0], setChipsAll = chipsAllState[1];
      function loadCatStatus() { return fetch("/plugins/dsh-review/categories/status", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) { if (j && j.ok) setCatStatus(j); return j; }).catch(function () { return null; }); }
      var catTimerRef = { id: null };
      function watchClassification() {
        if (catTimerRef.id) return;
        catTimerRef.id = setInterval(function () {
          loadCatStatus().then(function (j) {
            if (!j || !j.running) { clearInterval(catTimerRef.id); catTimerRef.id = null; loadState(); }
          });
        }, 2500);
      }
      function loadState() { return fetch(STATE_URL, { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) { if (j && j.ok) setData(j); return j; }).catch(function () { return null; }); }
      async function loadHistory() {
        try { var j = await fetch("/plugins/dsh-review/distill/history", { cache: "no-store" }).then(function (r) { return r.json(); }); if (j && j.ok) setDistHistory(j.history || []); } catch (e) {}
      }

      async function saveConfig(patch) {
        setSaveMsg("保存中…");
        try {
          var j = await postConfig(patch);
          if (j && j.ok && j.config) { setCfg(j.config); setSaveMsg("已保存"); loadState(); loadHistory(); loadCatStatus(); }
          else { setSaveMsg("保存失败：" + ((j && j.error) || "未知错误")); }
          return j;
        } catch (e) { setSaveMsg("保存失败：" + String(e && e.message || e)); return null; }
      }
      function patchDistill(patch) { saveConfig({ distill: patch }); }
      function selectedModel() {
        var d = (cfg && cfg.distill) || {};
        return (modelInfo.models || []).find(function (m) { return m.provider === d.provider && m.model === d.model; }) || null;
      }
      function currentEffort() {
        var d = (cfg && cfg.distill) || {};
        if (d.reasoningEffort) return d.reasoningEffort;
        var m = selectedModel();
        return (m && m.defaultEffort) || "";
      }
      function selectModel(m) {
        patchDistill({ provider: m.provider, model: m.model, reasoningEffort: m.defaultEffort || "" });
        setModelPickOpen(false);
      }
      function patchSource(i, patch) {
        if (!cfg || !cfg.sources) return;
        var next = JSON.parse(JSON.stringify(cfg.sources));
        Object.assign(next[i], patch);
        setCfg(Object.assign({}, cfg, { sources: next }));
        saveConfig({ sources: next });
      }
      function addSource() {
        var sources = (cfg && cfg.sources) ? JSON.parse(JSON.stringify(cfg.sources)) : [];
        var n = sources.length + 1;
        sources.push({ id: "source-" + n, type: "markdown", enabled: true, label: "新来源 " + n, roots: [], includeDaily: true, includeSessionMemory: true });
        saveConfig({ sources: sources });
      }
      function removeSource(i) {
        if (!cfg || !cfg.sources) return;
        var next = cfg.sources.filter(function (_, k) { return k !== i; });
        saveConfig({ sources: next });
      }

      useEffect(function () {
        if (!document.getElementById(CSS_ID)) { var el = document.createElement("style"); el.id = CSS_ID; el.textContent = CSS; document.head.appendChild(el); }
        var alive = true;
        loadState(); fetch("/plugins/dsh-review/config", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) { if (j && j.ok && alive) setCfg(j.config); }).catch(function () {});
        fetch("/plugins/dsh-review/models", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) { if (j && j.ok) setModelInfo(j); }).catch(function () {}); loadHistory(); loadCatStatus();
        var t = setInterval(function () { loadState(); }, 60000);
        loadCatStatus().then(function (j) { if (j && j.running) watchClassification(); });
        return function () { alive = false; clearInterval(t); if (catTimerRef.id) clearInterval(catTimerRef.id); };
      }, []);

      var convos = useMemo(function () { return (data && data.conversations ? data.conversations : []).filter(c => !c.sub && c.userMsgs > 0); }, [data]);
      function bounds() {
        if (view === "day") return [anchor, anchor];
        if (view === "week") { var a = monday(anchor); return [a, addDays(a, 6)]; }
        return [new Date(anchor.getFullYear(), anchor.getMonth(), 1), new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0)];
      }
      var b = bounds(), lo = b[0], hi = b[1];
      function inRange(c) { var d = parseD(c.date); return d >= lo && d <= hi; }
      function match(c) {
        if (source === "dsh" && !!c.sourceType) return false;
        if (source === "workbuddy" && c.sourceType !== "workbuddy") return false;
      if (source === "codex" && c.sourceType !== "codex") return false;
      if ((source === "claude" || source === "cursor") && c.sourceType !== source) return false;
        if (cats.size && !cats.has(c.category)) return false;
        if (q) { var hay = (c.title + " " + c.conclusion + " " + (c.questions || []).join(" ")).toLowerCase(); if (hay.indexOf(q.toLowerCase()) < 0) return false; }
        return true;
      }
      var items = useMemo(function () { return convos.filter(c => inRange(c) && match(c)); }, [convos, view, anchor, q, cats, source]);
      var rangeLabel = view === "day" ? fmt(lo) + " " + ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][lo.getDay()]
        : view === "week" ? lo.getFullYear() + " 第 " + weekNo(lo) + " 周" : lo.getFullYear() + " 年 " + (lo.getMonth() + 1) + " 月";
      var rangeSub = fmt(lo) + " ~ " + fmt(hi);

      // trend: daily conversation counts within range (or +/- 7 days for day view)
      var dates = [];
      if (view === "day") { for (var i = -7; i <= 7; i++) dates.push(addDays(lo, i)); }
      else { for (var d0 = new Date(lo); d0 <= hi; d0 = addDays(d0, 1)) dates.push(new Date(d0)); }
      var byDate = {}; convos.forEach(c => byDate[c.date] = (byDate[c.date] || 0) + 1);
      var vals = dates.map(d0 => byDate[fmt(d0)] || 0), max = Math.max(1, ...vals);
      var step = dates.length > 20 ? 5 : dates.length > 10 ? 2 : 1;
      var dist = {}; items.forEach(c => dist[c.category] = (dist[c.category] || 0) + 1);
      var distRows = Object.keys(dist).sort((a, x) => dist[x] - dist[a]);
      var catCounts = {}; items.forEach(c => catCounts[c.category] = (catCounts[c.category] || 0) + 1);
      var catNames = Object.keys(catCounts).sort((a, x) => catCounts[x] - catCounts[a]);
      var days = new Set(items.map(c => c.date)).size;
      var done = items.filter(c => c.status === "completed").length;
      var outs = items.reduce((n, c) => n + (c.outputs ? c.outputs.length : 0), 0);
      var qs = items.reduce((n, c) => n + c.questionCount, 0);

      function toggleCat(k) { var s = new Set(cats); if (s.has(k)) s.delete(k); else s.add(k); setCats(s); }
      function toggleOpen(id) { var s = new Set(open); if (s.has(id)) s.delete(id); else s.add(id); setOpen(s); }
      function shift(n) { setAnchor(view === "day" ? addDays(anchor, n) : view === "week" ? addDays(anchor, 7 * n) : new Date(anchor.getFullYear(), anchor.getMonth() + n, 1)); }

      function card(c) {
        var isOpen = open.has(c.id), s = ST[c.status] || ST.unknown, col = catColor(c.category);
        return jsx("div", { className: "drp-card" + (isOpen ? " open" : ""), key: c.id, onClick: function () { toggleOpen(c.id); } },
          jsx("div", { className: "drp-chead" },
            jsx("span", { className: "drp-sdot", style: { background: s.color } }),
            jsx("div", { className: "drp-ctitle" }, c.title)),
          jsx("div", { className: "drp-cmeta" },
            jsx("span", { className: "drp-tag st", style: { background: s.color } }, s.label),
            jsx("span", { className: "drp-tag", style: { color: col, borderColor: col + "55" } }, c.category),
          jsx("span", { className: "drp-tag", style: { color: tagColor(c), borderColor: "var(--border)" } }, tagOf(c)),
            jsx("span", { className: "drp-tag", style: { color: "var(--muted)", borderColor: "var(--border)" } }, c.project),
            jsx("span", { className: "drp-dateTag" }, c.date + " " + c.time + " · " + c.questionCount + " 问 · " + c.tools + " 次工具")),
          jsx("div", { className: "drp-csummary" }, c.conclusion || "（无结论正文）"),
          isOpen ? jsx("div", { className: "drp-detail" },
            jsx("h4", null, c.source === "workbuddy" ? "日志工作项来源" : "本会话处理的问题"),
            c.source === "workbuddy"
              ? jsx("div", { className: "drp-outline" }, "来源：" + (c.sources || []).join("；") + (c.merged > 1 ? "（合并 " + c.merged + " 份日志）" : ""))
              : jsx("ul", null, (c.questions || []).map((qq, i) => jsx("li", { key: i }, clean(qq).slice(0, 220)))),
            jsx("h4", { style: { marginTop: 12 } }, c.source === "workbuddy" ? "工作内容 / 结论" : "会话结论 / 内容汇总"),
            jsx("pre", null, c.body || c.conclusion || "（无）"),
            c.outputs && c.outputs.length ? jsx("div", { className: "drp-outline" }, "产出：" + c.outputs.map(o => o.name + (o.desc ? " — " + o.desc : "")).join("；")) : null
          ) : null
        );
      }
      // group by date (like reference "按时间"), all items shown
      var grouped = {}; var order = [];
      items.forEach(c => { if (!grouped[c.date]) { grouped[c.date] = []; order.push(c.date); } grouped[c.date].push(c); });
      order.sort().reverse();

      return jsx("div", { className: "drp-root", "data-theme": theme, "data-dsh-panel-view": PANEL_ID },
        jsx("div", { className: "drp-app" },
          jsx("div", { className: "drp-top" },
            jsx("div", { className: "drp-brand" },
              jsx("div", { className: "drp-logo" }, "W"),
              jsx("div", null,
                jsx("h1", { className: "drp-h1" }, "工作看板"),
                jsx("div", { className: "drp-sub" }, data ? (data.sessions + " 项 · DSH " + (data.dshSessions || 0) + " 会话 + WorkBuddy " + ((data.workbuddy && data.workbuddy.items) || 0) + " 工作项 · " + data.entries.length + " 条提问 · 纯本地") : "加载中…"))),
            jsx("div", { className: "drp-row" },
              jsx("button", { className: "drp-btn", onClick: function () { setTheme(theme === "dark" ? "light" : "dark"); } }, "◐ 主题"),
              jsx("button", { className: "drp-btn", onClick: function () { setSettingsOpen(!settingsOpen); } }, "⚙ 设置"))),
          settingsOpen ? jsx("div", { className: "drp-panel", style: { marginBottom: 16 } },
            jsx("h3", null, "数据源与蒸馏设置", jsx("span", null, saveMsg || "保存到 config.json")),
            jsx("div", { className: "drp-settings" },
              (cfg && cfg.sources ? cfg.sources : []).map(function (s, i) {
                return jsx("div", { className: "drp-setting-row", key: s.id || i },
                  jsx("label", null, jsx("input", { type: "checkbox", checked: s.enabled !== false, onChange: function (e) { patchSource(i, { enabled: e.target.checked }); } })),
                  jsx("input", { className: "drp-datepick", style: { width: 110 }, value: s.label || "", title: "名称", onChange: function (e) { patchSource(i, { label: e.target.value }); } }),
                  jsx("select", { className: "drp-datepick", value: s.type || "markdown", title: "类型（切换自动填入默认名称和路径）", onChange: function (e) { var p = SRC_PRESETS[e.target.value] || {}; patchSource(i, { type: e.target.value, label: p.label || s.label, roots: (p.roots || []).slice() }); } }, [["dsh", "DSH"], ["workbuddy", "WorkBuddy"], ["codex", "Codex (ChatGPT)"], ["claude", "Claude Code"], ["cursor", "Cursor"], ["gemini", "Gemini CLI"], ["copilot", "GitHub Copilot"], ["markdown", "Markdown"], ["jsonl", "JSONL"]].map(function (p) { return jsx("option", { key: p[0], value: p[0] }, p[1]); })),
                  jsx("input", { className: "drp-datepick", style: { width: 340 }, value: (s.roots || []).join(";"), title: s.type === "dsh" ? "DSH 会话根目录（其下为 sessions）；改后需重启 DSH" : "目录，多个用分号分隔", placeholder: s.type === "dsh" ? "DSH 会话根目录" : "目录", onChange: function (e) { patchSource(i, { roots: e.target.value.split(";").map(function (x) { return x.trim(); }).filter(Boolean) }); } }),
                  jsx("button", { className: "drp-btn", title: "删除来源", onClick: function () { removeSource(i); } }, "✕")
                );
              }),
            jsx("div", { className: "drp-setting-row" },
              jsx("button", { className: "drp-btn", onClick: addSource }, "＋ 新增来源"),
            ),
              jsx("div", { className: "drp-setting-row" },
                jsx("label", null,
                  jsx("input", { type: "checkbox", checked: !!(cfg && cfg.distill && cfg.distill.enabled), onChange: function (e) { patchDistill({ enabled: e.target.checked }); } }), " 启用每日定时蒸馏"
                ),
                jsx("button", { className: "drp-btn", disabled: !!busy, onClick: function () { setBusy("distill"); setDistMsg("蒸馏中…"); runDistill(fmt(latest), true).then(function (j) { var r = j && j.result; if (j && j.ok && r && !r.error) { setDistMsg("蒸馏完成：" + r.items + " 项，" + r.reportChars + " 字 → " + r.target); loadHistory(); } else setDistMsg("蒸馏失败：" + ((r && r.error) || (j && j.error) || "未知错误")); }).catch(function (e) { setDistMsg("蒸馏请求失败：" + String(e && e.message || e)); }).then(function () { setBusy(""); }); } }, busy ? "蒸馏中…" : "立即蒸馏今日"),
                jsx("span", { className: "drp-hint" }, distMsg || "")
              ),
              jsx("div", { className: "drp-setting-row" },
                jsx("label", null, "输出目录 ", jsx("input", { className: "drp-datepick", style: { width: 260 }, value: (cfg && cfg.distill && cfg.distill.outputDir) || "", onChange: function (e) { setCfg(Object.assign({}, cfg, { distill: Object.assign({}, (cfg && cfg.distill) || {}, { outputDir: e.target.value }) })); }, onBlur: function (e) { patchDistill({ outputDir: e.target.value }); } })),
                jsx("label", null, "每日 ", jsx("input", { className: "drp-datepick", style: { width: 56 }, type: "number", min: 0, max: 23, value: (cfg && cfg.distill && cfg.distill.hour) ?? 22, onChange: function (e) { setCfg(Object.assign({}, cfg, { distill: Object.assign({}, (cfg && cfg.distill) || {}, { hour: Number(e.target.value) }) })); }, onBlur: function (e) { patchDistill({ hour: Number(e.target.value) }); } }), " 时 ",
                  jsx("input", { className: "drp-datepick", style: { width: 48 }, type: "number", min: 0, max: 59, value: (cfg && cfg.distill && cfg.distill.minute) ?? 0, onChange: function (e) { setCfg(Object.assign({}, cfg, { distill: Object.assign({}, (cfg && cfg.distill) || {}, { minute: Number(e.target.value) }) })); }, onBlur: function (e) { patchDistill({ minute: Number(e.target.value) }); } }), " 分")
              ),
              jsx("div", { className: "drp-setting-row", style: { alignItems: "flex-start" } },
                jsx("span", { className: "drp-label", style: { paddingTop: 6 } }, "默认蒸馏模型"),
                jsx("div", { style: { flex: 1 } },
                  jsx("div", { className: "drp-mpick" },
                    (function () { var m = selectedModel(); return m
                      ? jsx("span", { className: "drp-mchip on" }, jsx("span", { className: "mprov" }, m.group + " / "), m.name)
                      : jsx("span", { className: "drp-mchip on" }, (cfg && cfg.distill && cfg.distill.provider || "?") + " / " + (cfg && cfg.distill && cfg.distill.model || "?")); })(),
                    jsx("button", { className: "drp-btn", style: { padding: "3px 9px" }, onClick: function () { setModelPickOpen(!modelPickOpen); } }, modelPickOpen ? "收起" : "选择 ▾")
                  ),
                  modelPickOpen ? jsx("div", { className: "drp-mrow" }, (modelInfo.models || []).map(function (m, k) {
                    var on = (cfg && cfg.distill && cfg.distill.provider === m.provider && cfg.distill.model === m.model);
                    return jsx("button", { key: k, className: "drp-mchip" + (on ? " on" : ""), title: m.description || (m.provider + "/" + m.model), onClick: function () { selectModel(m); } },
                      jsx("span", { className: "mprov" }, m.group + "/"), m.name,
                      m.badge ? jsx("span", { className: "drp-mbadge" }, m.badge) : null
                    );
                  })) : null,
                  modelPickOpen && selectedModel() && selectedModel().efforts && selectedModel().efforts.length ? jsx("div", { className: "drp-mrow" },
                    jsx("span", { className: "drp-hint" }, "推理强度"),
                    selectedModel().efforts.map(function (ef, k) { return jsx("button", { key: k, className: "drp-mchip" + (currentEffort() === ef.id ? " on" : ""), onClick: function () { patchDistill({ reasoningEffort: ef.id }); } }, ef.name); })
                  ) : null,
                  jsx("div", { className: "drp-hint" }, modelInfo.models && modelInfo.models.length ? ("共 " + modelInfo.models.length + " 个可用模型 · 来源 " + (modelInfo.source || "")) : "模型列表不可用，请检查对话模型配置")
                )
              ),
              jsx("div", { className: "drp-hint" }, "DSH 行的目录就是会话根目录；切换类型会自动填入默认名称和目录。改动即时保存，DSH 目录改动需重启后生效。")
            )
          ) : null,
          jsx("div", { className: "drp-panel", style: { marginBottom: 16 } },
            jsx("h3", null, "蒸馏记录", jsx("span", null, (distHistory.length ? distHistory.length + " 次" : "暂无")), jsx("button", { className: "drp-btn", style: { marginLeft: 10, padding: "2px 8px" }, onClick: loadHistory }, "刷新")),
            distHistory.length === 0 ? jsx("div", { className: "drp-hint" }, "还没有蒸馏记录。点上面的「立即蒸馏今日」生成第一篇日报。") :
              jsx("div", { className: "drp-mrow", style: { marginTop: 0 } }, distHistory.map(function (h) {
                return jsx("button", { key: h.date, className: "drp-mchip", title: h.target, onClick: function () { fetch("/plugins/dsh-review/distill/report?date=" + encodeURIComponent(h.date), { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) { if (j && j.ok) setReport(j); else setDistMsg("读取报告失败：" + ((j && j.error) || "未知错误")); }).catch(function (e) { setDistMsg("读取报告失败：" + String(e && e.message || e)); }); } },
                  h.date, " · ", h.items, " 项 · ", (h.reportChars || 0), " 字",
                  h.model ? jsx("span", { className: "drp-mbadge", style: { background: "var(--info)", color: "#fff" } }, h.model) : null,
                  h.error ? jsx("span", { className: "drp-mbadge" }, "失败") : null
                );
              }))
          ),
          report ? jsx("div", { className: "drp-panel", style: { marginBottom: 16 } },
            jsx("h3", null, "蒸馏报告 · " + report.date, jsx("button", { className: "drp-btn", onClick: function () { setReport(null); } }, "关闭")),
            jsx("pre", { style: { whiteSpace: "pre-wrap", wordBreak: "break-word", font: "inherit", fontSize: "12.5px", lineHeight: 1.7, margin: 0, maxHeight: 360, overflow: "auto" } }, report.daily || "（空）"),
            jsx("details", { style: { marginTop: 12 } }, jsx("summary", { className: "drp-hint" }, "查看原始材料"), jsx("pre", { style: { whiteSpace: "pre-wrap", font: "inherit", fontSize: "12px", maxHeight: 260, overflow: "auto" } }, report.material || ""))
          ) : null,
          jsx("div", { className: "drp-controls" },
            jsx("div", { className: "drp-row" },
              jsx("div", { className: "drp-seg" }, ["day", "week", "month"].map(v => jsx("button", { key: v, className: view === v ? "on" : "", onClick: function () { setView(v); } }, v === "day" ? "日" : v === "week" ? "周" : "月"))),
              jsx("div", { className: "drp-nav" },
                jsx("button", { className: "drp-btn drp-arrow", onClick: function () { shift(-1); } }, "‹"),
                jsx("div", { className: "drp-range" }, rangeLabel, jsx("small", null, rangeSub)),
                jsx("button", { className: "drp-btn drp-arrow", onClick: function () { shift(1); } }, "›"),
                jsx("button", { className: "drp-btn", onClick: function () { setAnchor(latest); } }, "回到最新")),
              jsx("div", { className: "drp-spacer" }),
              jsx("input", { className: "drp-datepick", type: "date", value: fmt(anchor), onChange: function (e) { if (e.target.value) setAnchor(parseD(e.target.value)); } }),
              jsx("input", { className: "drp-search", type: "search", placeholder: "搜索标题 / 结论 / 问题…", value: q, onChange: function (e) { setQ(e.target.value); } })),
            jsx("div", { className: "drp-row" },
              jsx("span", { className: "drp-label" }, "分类"),
              jsx("span", { className: "drp-hint" }, catStatus && catStatus.running
                ? ("分类中 " + catStatus.done + "/" + catStatus.total + " (" + Math.round((catStatus.done||0)/(catStatus.total||1)*100) + "%)")
                : ("共 " + catNames.length + " 类 · 已缓存 " + (catStatus.cached || 0))),
              jsx("button", { className: "drp-btn", style: { padding: "2px 8px" }, disabled: !!(catStatus && catStatus.running), onClick: function () { fetch("/plugins/dsh-review/categories/classify", { method: "POST" }).then(function (r) { return r.json(); }).then(function () { loadCatStatus(); watchClassification(); }).catch(function () {}); } }, catStatus && catStatus.running ? "分类中…" : "更新分类"),
              jsx("div", { className: "drp-chips" }, (chipsAll ? catNames : catNames.slice(0, 10)).map(k => {
                var on = cats.has(k), col = catColor(k);
                return jsx("button", { key: k, className: "drp-chip" + (on ? " on" : ""), style: on ? { background: col } : null, onClick: function () { toggleCat(k); } },
                  jsx("span", { className: "dot", style: { background: on ? "#fff" : col } }), k, jsx("span", { className: "n" }, catCounts[k]));
              })),
              catNames.length > 10 ? jsx("button", { className: "drp-btn", style: { padding: "2px 8px" }, onClick: function () { setChipsAll(!chipsAll); } }, chipsAll ? "收起" : ("更多 " + (catNames.length - 10))) : null,
              jsx("div", { className: "drp-spacer" }),
          jsx("div", { className: "drp-seg" }, [["all", "全部"], ["dsh", "DSH"], ["workbuddy", "WorkBuddy"], ["codex", "Codex"], ["claude", "Claude"], ["cursor", "Cursor"]].map(function (pair) { return jsx("button", { key: pair[0], className: source === pair[0] ? "on" : "", onClick: function () { setSource(pair[0]); } }, pair[1]); })),
              jsx("button", { className: "drp-btn", onClick: function () { setCats(new Set()); setQ(""); setSource("all"); } }, "清空筛选"))),
          jsx("div", { className: "drp-stats" },
            [["工作项", items.length, "项"], ["活跃天数", days, "天"], ["真实提问", qs, "条"], ["已完成", done, "项"], ["产出文件", outs, "个"]].map((x, i) =>
              jsx("div", { className: "drp-stat", key: i }, jsx("div", { className: "k" }, x[0]), jsx("div", { className: "v", style: { color: ["var(--text)", "var(--info)", "var(--accent)", "var(--ok)", "var(--warn)"][i] } }, x[1], jsx("small", null, x[2]))))),
          jsx("div", { className: "drp-charts" },
            jsx("div", { className: "drp-panel" },
              jsx("h3", null, view === "day" ? "近 15 天会话趋势" : view === "week" ? "本周每日会话" : "本月每日会话", jsx("span", null, "点击柱子跳转")),
              jsx("div", { className: "drp-bars" }, dates.map((d0, i) => {
                var ds = fmt(d0), v = vals[i], today = ds === fmt(latest);
                return jsx("div", { className: "drp-bar" + (today ? " today" : ""), key: i, title: ds + " · " + v + " 段", onClick: function () { setAnchor(parseD(ds)); setView("day"); } },
                  v ? jsx("span", { className: "drp-cap" }, v) : null,
                  jsx("div", { className: "fill", style: { height: (v ? Math.max(2, v / max * 100) : 0) + "%" } }));
              })),
              jsx("div", { className: "drp-blabels" }, dates.map((d0, i) => jsx("div", { key: i }, (i % step === 0 || i === dates.length - 1) ? short(fmt(d0)) : "")))),
            jsx("div", { className: "drp-panel" },
              jsx("h3", null, "分类分布", jsx("span", null,
                distRows.length > 8 ? jsx("button", { className: "drp-btn", style: { padding: "1px 8px", marginRight: 8 }, onClick: function () { setDistExpand(!distExpand); } }, distExpand ? "收起" : ("全部 " + distRows.length)) : null,
                "点击可筛选")),
              jsx("div", { className: "drp-dist" + (distExpand ? " drp-dist-scroll" : "") }, distRows.length ? (distExpand ? distRows : distRows.slice(0, 8)).map(k => jsx("div", { className: "drp-drow", key: k, onClick: function () { toggleCat(k); } },
                jsx("span", { className: "drp-dname" }, k),
                jsx("div", { className: "drp-dtrack" }, jsx("div", { className: "drp-dfill", style: { width: (dist[k] / Math.max(1, dist[distRows[0]]) * 100) + "%", background: catColor(k) } })),
                jsx("span", { className: "drp-dnum" }, dist[k]))) : jsx("div", { style: { color: "var(--dim)", fontSize: "12px" } }, "当前范围无数据")))),
          jsx("div", { className: "drp-listhead" },
            jsx("h2", null, rangeLabel + " 会话汇总"),
            jsx("div", { className: "hint" }, "点击卡片展开：处理的问题 + 结论全文 + 产出文件 · 共 " + items.length + " 段")),
          !data ? jsx("div", { className: "drp-empty" }, "正在读取本机会话日志…") :
            order.length === 0 ? jsx("div", { className: "drp-empty" }, "当前范围没有匹配的会话。试试切换周期、清空筛选，或点「今天」。") :
              order.map(dk => jsx("div", { className: "drp-group", key: dk },
                jsx("div", { className: "drp-ghead" }, dk, jsx("span", { className: "gnum" }, grouped[dk].length + " 段"), jsx("span", { className: "gline" })),
                jsx("div", { className: "drp-cards" }, grouped[dk].map(card)))),
          jsx("div", { className: "drp-foot" }, jsx("div", null, "会话标题、结论与产出均从本机会话日志实时提取，分类由关键词自动推断，仅供快速检索；展开详情以原文为准。"))
        ));
    }

    async function postConfig(patch) {
      const res = await fetch("/plugins/dsh-review/config", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(patch) });
      return res.json();
    }
    async function runDistill(date, force) {
      const res = await fetch("/plugins/dsh-review/distill", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ date: date, force: !!force }) });
      return res.json();
    }
    function apply(ctx) {
      var slots = ctx.slots, disposers = [];
      disposers.push(slots.inject("sidebar.panellist", function () { return slots.register({ name: "sidebar.panellist", id: PANEL_ID, order: PANEL_ORDER, label: function () { return "工作看板"; } }, PanelIcon); }));
      disposers.push(slots.inject("main", function () { return slots.register({ name: "main", key: PANEL_ID, inject: function () { return {}; } }, PanelPage); }));
      return function () { var list = disposers.splice(0); for (var i = 0; i < list.length; i++) { try { list[i](); } catch (e) {} } };
    }
    exports.apply = apply; exports.inject = inject;
    return module.exports;
  }
});
