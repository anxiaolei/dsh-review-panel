import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { homedir } from 'node:os';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const DATE_NAME = /^20\d{2}-\d{2}-\d{2}\.md$/;
const DATE_IN_NAME = /(20\d{2}-\d{2}-\d{2})/;
const NOISE_TITLES = /^(mem(orandum|ory)?\.?md|\u5de5\u4f5c\u65e5\u5fd7|\u6bcf\u65e5\u63d0\u70bc\u65e5\u5fd7|\u5f85\u529e|\u9644\u5f55|todo)\s*(\u540c\u6b65|\u7ef4\u62a4)?$/i;
const DONE_RE = /\u5df2\u5b9e\u65bd\u4fee\u590d|\u5df2\u6539|\u5df2\u843d\u5730|\u5df2\u6267\u884c|\u5df2\u4ea4\u4ed8|\u90e8\u7f72\u5b8c\u6210|\u4fee\u590d\u5b8c\u6210|\u5df2\u89e3\u51b3|\u5df2\u5b8c\u6210|\u5168\u94fe\u8def\u9a8c\u8bc1|\u9a8c\u8bc1\u5168\u901a|\u5df2\u751f\u6548|\u5df2\u4fee|\u5df2\u4e0a\u7ebf|\u5df2\u53d1\u5e03/;
const STRONG_PENDING_RE = /\u672a\u6539\u4ee3\u7801|\u672a\u6539\u4efb\u4f55\u4ee3\u7801|\u4ec5\u5206\u6790|\u5f85\u786e\u8ba4|\u672a\u5b9a\u8bba|\u5f85\u5b9a\u8bba|\u5f85\u5b9e\u6d4b|\u9700\u786e\u8ba4|\u5f85\u7528\u6237\u786e\u8ba4|\u5f85\u7f16\u53f7|\u5f85\u8865|\u9700\u73b0\u573a|\u5efa\u8bae\uff08|\u5efa\u8bae\(/;
const WEAK_PENDING_RE = /\u9057\u7559|\u5f85\u529e|\u672a\u63d0\u4ea4|\u672a\u90e8\u7f72|\u5f85\u9a8c\u8bc1|\u4e0b\u4e00\u6b65|\u5c1a\u672a\u9a8c\u8bc1|\u9700\u5411|\u4e0d\u8981\u8111\u8865|\u672a\u67e5\u5230\u786e\u5207\u8d44\u6599/;
const ROUND_RE = /\u7b2c[\u4e00\u4e8c\u4e09\u56db\u4e94\u516d\u4e03\u516b\u4e5d\u5341]\u8f6e/;
const CATEGORY_RULES = [
  ['\u4fe1\u521b\u73af\u5883', /\u4fe1\u521b|vastbase|rocky|docker|k8s|kubernetes|npgsql|pomelo|\u56fd\u4ea7\u5316|\u6d77\u91cf|\u957f\u6c5f\u5b58\u50a8|test\u73af\u5883|\u6d4b\u8bd5\u73af\u5883/i],
  ['AGVC / \u8c03\u5ea6', /agvc|m4|\u8c03\u5ea6|\u6d3e\u5355|\u7ed5\u969c|\u4ea4\u63e1|a0(1[5-8]|[0-9]{2})|stk|taskappservice|selectvehicle|\u730e\u9e70|rds|\u5230\u70b9\u7cbe\u5ea6|\u505c\u969c|\u907f\u969c\u7ec8\u6b62/i],
  ['\u8f66\u7aef\u4e0e\u62a5\u8b66', /robokit|src|\u62a5\u8b66|5[0-9]{4}|\u7535\u673a|\u9a71\u52a8|emc|sto|\u673a\u68b0\u81c2|\u624b\u81c2|robotctrl|gopath|\u8ddd\u79bb\u4f20\u611f\u5668|\u6253\u6ed1|\u4f20\u611f\u5668|\u5bf9\u65f6|ntp|52135|53981|54231|52200/i],
  ['\u6807\u5b9a\u4e0e\u5b9a\u4f4d', /\u6807\u5b9a|\u5916\u53c2|robot\.cp|robot\.model|pgv|slam|\u5b9a\u4f4d|\u6fc0\u5149\u91cc\u7a0b|icp|oven2[12]|\u7f6e\u4fe1\u5ea6/i],
  ['\u5145\u7535\u94fe\u8def', /\u5145\u7535|ischarge|charger|modbus|do9|\u5145\u7535\u6869|\u8fb9\u505a\u8fb9\u5145|\u6536\u6746/i],
  ['\u9879\u76ee\u73b0\u573a', /ase|\u65e5\u6708\u5149|k3-1|k8b1|\u70e4\u7bb1|\u7ef4\u4fe1\u8bfa|ndc|piot|\u73b0\u573a|\u673a\u53f0|ft2026/i],
  ['\u6587\u6863\u4e0e\u4ea4\u4ed8', /\u6559\u7a0b|\u624b\u518c|\u6587\u6863|\u7eaa\u8981|\u62a5\u544a|ppt|pdf|\u8111\u56fe|\u6d41\u7a0b\u56fe|\u57f9\u8bad|sop|docx|\u7e41\u4f53|\u5468\u4f1a|\u5b89\u88c5\u8bb0\u5f55|\u8bf4\u660e\u4e0e\u9700\u6c42|\u7b14\u8bb0/i],
  ['\u5de5\u5177\u4e0e\u73af\u5883', /workbuddy|dsh|cursor|grok|\u6865|\u6280\u80fd|\u8bb0\u5fc6\u4f53|adb|powershell|\u811a\u672c|ffmpeg|python|\u63d2\u4ef6|\u6a21\u578b|api|\u98de\u4e66|lark|\u70ed\u70b9|winget|\u81ea\u52a8|\u76d1\u63a7|\u8bb0\u5fc6\u8fdb\u5316/i],
  ['\u6295\u8d44\u7406\u8d22', /\u81ea\u9009\u80a1|\u80a1\u7968|a\u80a1|a \u80a1|\u57fa\u91d1|etf|\u4f30\u503c|\u8d22\u62a5|\u884c\u60c5|\u5238\u5546/i],
  ['\u4e2a\u4eba / \u8bbe\u5907', /\u624b\u673a|magisk|root|\u6295\u5c4f|\u9a6c\u91cc\u5965|\u751f\u65e5|gms|\u7535\u8111|\u5185\u5b58|\u786c\u76d8|\u591a\u4eb2|\u5c0f\u7c73/i],
];

export const DEFAULT_WORKBUDDY = {
  enabled: true,
  root: process.env.WORKBUDDY_HOME || join(homedir(), 'WorkBuddy'),
  includeDaily: true,
  includeSessionMemory: true,
};

function readJson(path) {
  try { return JSON.parse(readFileSync(path, 'utf8')); } catch { return null; }
}

export function loadWorkBuddyConfig() {
  const pluginDir = dirname(fileURLToPath(import.meta.url));
  const overlays = [
    join(pluginDir, '..', 'config.json'),
    join(process.env.DSH_HOME || join(homedir(), '.dsh'), 'dsh-review-panel.json'),
  ].map(readJson).filter(Boolean);
  let wb = { ...DEFAULT_WORKBUDDY };
  let dsh = true;
  for (const cfg of overlays) {
    if (typeof cfg.dsh === 'boolean') dsh = cfg.dsh;
    if (cfg.workbuddy && typeof cfg.workbuddy === 'object') wb = { ...wb, ...cfg.workbuddy };
  }
  if (process.env.WORKBUDDY_HOME) { const custom = process.env.WORKBUDDY_HOME.split(/[;,]/).map(s => s.trim()).filter(Boolean); if (custom.length > 1) { wb.roots = custom; delete wb.root; } else wb.root = custom[0]; }
  if (process.env.DSH_REVIEW_WORKBUDDY === '0') wb.enabled = false;
  return { dsh, workbuddy: wb };
}

function cleanTitle(raw) {
  let t = String(raw || '').trim().replace(/^#+\s*/, '');
  t = t.replace(/^\d+[.\u3001)]\s*/, '').replace(/^20\d{2}-\d{2}-\d{2}\s*/, '').replace(/^\u8ffd\u52a0[:\uff1a]\s*/, '').trim();
  return t || '\u672a\u547d\u540d\u5de5\u4f5c\u9879';
}
function normTitle(t) {
  return String(t || '').toLowerCase().replace(/20\d{2}-\d{2}-\d{2}/g, '').replace(/[\s\-\u2014\u2013_\/\\\uff08\uff09()\u3010\u3011\[\]\uff1a:\uff0c,\u3002.\u3001|\uff5c'"`*#<>\u300a\u300b\u300c\u300d~!\uff01?\uff1f+]+/g, '');
}
function plain(text, limit) {
  let s = String(text || '').replace(/^[-*+]\s+/gm, '').replace(/\*\*|`|^#{1,6}\s+/gm, '');
  s = s.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  return limit ? s.slice(0, limit) : s;
}
function grams(s, n = 4) {
  const out = new Set();
  for (let i = 0; i < Math.max(0, s.length - n + 1); i++) out.add(s.slice(i, i + n));
  return out;
}
function dice(a, b) {
  if (!a || !b) return 0;
  const A = grams(a, 2), B = grams(b, 2);
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  return (2 * inter) / ((A.size + B.size) || 1);
}
function similar(a, b, ta, tb) {
  if (!a || !b) return false;
  if (ROUND_RE.test(ta + tb)) return false;
  if (a.slice(0, 14) === b.slice(0, 14) && a.length >= 14) return true;
  if ((a.includes(b) || b.includes(a)) && Math.min(a.length, b.length) >= 8) return true;
  const ratio = dice(a, b);
  if (ratio >= 0.72) return true;
  let shared = 0;
  const ga = grams(a, 4), gb = grams(b, 4);
  for (const x of ga) if (gb.has(x)) shared++;
  return shared >= 3 && ratio >= 0.30;
}
function categories(title, body) {
  const hits = CATEGORY_RULES.filter(([, re]) => re.test(title)).map(([n]) => n);
  const extra = CATEGORY_RULES.filter(([, re]) => re.test(String(body || '').slice(0, 800))).map(([n]) => n);
  const base = hits.length ? hits : extra;
  const merged = [];
  for (const n of [...base, ...extra]) if (!merged.includes(n)) merged.push(n);
  return (merged.slice(0, 3).length ? merged.slice(0, 3) : ['\u5176\u4ed6']);
}
function statusOf(text) {
  const done = DONE_RE.test(text), strong = STRONG_PENDING_RE.test(text);
  if (strong && !done) return 'pending';
  if (done) return 'completed';
  if (WEAK_PENDING_RE.test(text)) return 'pending';
  return 'analysis';
}
function listMd(dir) {
  try { return readdirSync(dir).filter(n => DATE_NAME.test(n)).sort(); } catch { return []; }
}
function parseFile(path, canonical, root) {
  const m = path.match(DATE_IN_NAME);
  if (!m) return [];
  const date = m[1];
  let lines;
  try { lines = readFileSync(path, 'utf8').split(/\r?\n/); } catch { return []; }
  const items = [];
  let cur = null, buf = [], sub = 0, h1 = '';
  const rel = relative(root, path).replace(/\\/g, '/');
  function flush() {
    if (!cur) return;
    const body = plain(buf.join('\n'), 6000);
    if (!body && sub === 0) { cur = null; buf = []; sub = 0; return; }
    cur.body = body;
    cur.summary = body.replace(/\s*\n\s*/g, ' ').slice(0, 210);
    cur.subs = sub;
    items.push(cur);
    cur = null; buf = []; sub = 0;
  }
  for (const ln of lines) {
    if (ln.startsWith('## ')) {
      flush();
      let title = cleanTitle(ln.slice(3));
      if (NOISE_TITLES.test(title)) { cur = null; buf = []; continue; }
      cur = { date, title, canonical, sources: [rel], merged: 1 };
    } else if (ln.startsWith('### ')) {
      if (cur) { sub++; buf.push('', cleanTitle(ln.slice(4)) + '\uff1a'); }
    } else if (ln.startsWith('# ')) {
      h1 = cleanTitle(ln.slice(2));
      if (cur) buf.push(ln);
    } else if (cur) buf.push(ln);
    else if (ln.trim()) buf.push(ln);
  }
  flush();
  if (!items) return items;
  if (items.length) return items;
  let body = plain(lines.join('\n'), 4000).replace(/^#.*\n?/, '').trim();
  if (body.length < 30) return [];
  let title = h1.replace(/^20\d{2}-\d{2}-\d{2}\s*/, '').replace(/(\u6bcf\u65e5\u63d0\u70bc\u65e5\u5fd7|\u5de5\u4f5c\u65e5\u5fd7.*|\u56de\u5fc6\u65e5\u5fd7.*)$/, '').trim();
  if (!title || title === '\u672a\u547d\u540d\u5de5\u4f5c\u9879') {
    const first = body.split(/\n/).map(l => l.replace(/^20\d{2}-\d{2}-\d{2}\s*/, '').replace(/^[-*+\s]+/, '').trim()).find(l => l.length >= 8) || '';
    title = first.length > 46 ? first.slice(0, 46) + '\u2026' : (first || '\u672a\u5206\u8282\u5de5\u4f5c\u8bb0\u5f55');
  }
  return [{ date, title, canonical, sources: [rel], merged: 1, body, summary: body.replace(/\s*\n\s*/g, ' ').slice(0, 210), subs: 0 }];
}

export function collectWorkBuddy(cfg) {
  const wb = cfg || DEFAULT_WORKBUDDY;
  const roots = Array.isArray(wb.roots) && wb.roots.length ? wb.roots : [wb.root].filter(Boolean);
  const meta = { enabled: !!wb.enabled, root: roots.join(' | '), roots, files: 0, rawItems: 0, items: 0, dailyFiles: 0, sessionFiles: 0, dateMin: '', dateMax: '' };
  if (!wb.enabled) return { conversations: [], meta };
  const existing = roots.filter(r => r && existsSync(r));
  if (!existing.length) {
    meta.error = 'WorkBuddy \u6839\u76ee\u5f55\u4e0d\u5b58\u5728';
    return { conversations: [], meta };
  }
  const files = [];
  for (const root of existing) {
    if (wb.includeDaily !== false) {
      const daily = join(root, 'evolution-memory', 'daily');
      for (const name of listMd(daily)) files.push({ path: join(daily, name), canonical: true, root });
      meta.dailyFiles += listMd(daily).length;
    }
    if (wb.includeSessionMemory !== false) {
      let dirs = [];
      try { dirs = readdirSync(root, { withFileTypes: true }); } catch { dirs = []; }
      for (const d of dirs) {
        if (!d.isDirectory() || d.name === 'evolution-memory') continue;
        const mem = join(root, d.name, '.workbuddy', 'memory');
        for (const name of listMd(mem)) files.push({ path: join(mem, name), canonical: false, root });
      }
    }
  }
  meta.sessionFiles = files.filter(f => !f.canonical).length;
  meta.files = files.length;
  const raw = [];
  const seen = new Set();
  for (const f of files) {
    if (seen.has(f.path)) continue;
    seen.add(f.path);
    raw.push(...parseFile(f.path, f.canonical, f.root));
  }
  meta.rawItems = raw.length;
  const byDate = new Map();
  for (const it of raw) {
    if (!byDate.has(it.date)) byDate.set(it.date, []);
    byDate.get(it.date).push(it);
  }
  const merged = [];
  for (const date of [...byDate.keys()].sort()) {
    const bucket = [];
    const ordered = byDate.get(date).slice().sort((a, b) => (b.canonical - a.canonical) || (b.body.length - a.body.length));
    for (const it of ordered) {
      const n = normTitle(it.title);
      const hit = bucket.find(b => similar(b._norm, n, b.title, it.title));
      if (hit) {
        hit.sources = [...new Set([...hit.sources, ...it.sources])];
        hit.merged += 1;
        hit.subs += it.subs || 0;
        hit.canonical = hit.canonical || it.canonical;
        if ((it.body || '').length > (hit.body || '').length) hit.body = it.body;
      } else {
        it._norm = n;
        bucket.push(it);
      }
    }
    merged.push(...bucket);
  }
  const conversations = merged.map(it => {
    const cats = categories(it.title, it.body || '');
    const probe = it.title + ' ' + String(it.body || '').slice(0, 1200);
    return {
      id: 'wb-' + createHash('md5').update(it.date + it.title).digest('hex').slice(0, 10),
      source: 'workbuddy',
      date: it.date,
      week: '',
      month: it.date.slice(0, 7),
      time: it.canonical ? '22:00' : '\u65e5\u5fd7',
      project: it.canonical ? '\u6b63\u672c\u65e5\u62a5' : '\u4f1a\u8bdd\u65e5\u5fd7',
      sub: false,
      title: it.title,
      conclusion: it.summary || '',
      body: it.body || '',
      category: cats[0],
      status: statusOf(probe),
      tools: 0,
      userMsgs: 1,
      questionCount: 0,
      questions: [],
      outputs: [],
      sources: it.sources,
      canonical: !!it.canonical,
      merged: it.merged,
    };
  });
  const dates = conversations.map(c => c.date).sort();
  meta.items = conversations.length;
  meta.dateMin = dates[0] || '';
  meta.dateMax = dates[dates.length - 1] || '';
  return { conversations, meta };
}

export function weekKey(date) {
  const [y, m, d] = date.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const day = dt.getUTCDay() || 7;
  dt.setUTCDate(dt.getUTCDate() - day + 1);
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return dt.getUTCFullYear() + '-' + mm + '-' + dd + ' \u8d77';
}