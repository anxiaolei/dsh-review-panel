import { readFileSync, readdirSync, existsSync, statSync, writeFileSync } from 'node:fs';
import { join, basename, dirname, relative } from 'node:path';
import { homedir } from 'node:os';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { collectWorkBuddy, weekKey } from './workbuddy.js';

const PLUGIN_DIR = dirname(fileURLToPath(import.meta.url));
const DEFAULT_OUTPUT = join(homedir(), 'AI-Review');

function readJson(p) { try { return JSON.parse(readFileSync(p, 'utf8')); } catch { return null; } }

export function loadConfig() {
  const base = {
    sources: [
      { id: 'dsh', type: 'dsh', enabled: true, label: 'DSH', roots: [] },
      { id: 'workbuddy', type: 'workbuddy', enabled: true, label: 'WorkBuddy', roots: [join(homedir(), 'WorkBuddy'), 'D:\\WorkBuddy'], includeDaily: true, includeSessionMemory: true },
    ],
    distill: { enabled: false, hour: 22, minute: 0, provider: 'workbuddy', model: 'hy4free', outputDir: DEFAULT_OUTPUT, maxCharsPerDay: 24000 },
  };
  const overlays = [
    join(PLUGIN_DIR, '..', 'config.json'),
    join(process.env.DSH_HOME || join(homedir(), '.dsh'), 'dsh-review-panel.json'),
  ].map(readJson).filter(Boolean);
  let out = JSON.parse(JSON.stringify(base));
  for (const o of overlays) {
    if (Array.isArray(o.sources)) out.sources = o.sources;
    if (o.distill && typeof o.distill === 'object') out.distill = { ...out.distill, ...o.distill };
    // Legacy keys are retained for backward compatibility only. When the modern
    // `sources` array is present it is authoritative, so do not let a stale
    // top-level dsh/workbuddy flag undo an edit made in the settings panel.
    const modernSources = Array.isArray(o.sources);
    if (!modernSources && typeof o.dsh === 'boolean') { const s = out.sources.find(x => x.type === 'dsh'); if (s) s.enabled = o.dsh; }
    if (!modernSources && o.workbuddy && typeof o.workbuddy === 'object') { const s = out.sources.find(x => x.type === 'workbuddy'); if (s) Object.assign(s, { enabled: o.workbuddy.enabled !== false, roots: o.workbuddy.roots || s.roots, includeDaily: o.workbuddy.includeDaily !== false, includeSessionMemory: o.workbuddy.includeSessionMemory !== false }); }
  }
  if (process.env.WORKBUDDY_HOME) {
    const roots = process.env.WORKBUDDY_HOME.split(/[;,]/).map(s => s.trim()).filter(Boolean);
    for (const s of out.sources) if (s.type === 'workbuddy') s.roots = roots;
  }
  if (process.env.AI_REVIEW_OUTPUT) out.distill.outputDir = process.env.AI_REVIEW_OUTPUT;
  if (process.env.DSH_REVIEW_DISTILL === '0') out.distill.enabled = false;
  return out;
}
// Single source of truth: the DSH source row's first root is the session home.
export function dshSessionRoot(cfg) {
  const c = cfg || loadConfig();
  const dsh = (c.sources || []).find(s => s.type === 'dsh');
  const root = dsh && Array.isArray(dsh.roots) && dsh.roots.find(r => r && String(r).trim());
  const home = root ? String(root).trim() : (process.env.DSH_HOME || join(homedir(), '.dsh'));
  return { home, sessions: join(home, 'sessions') };
}

function walkMd(root, limit) {
  const out = [];
  const seen = new Set();
  function dir(p, depth) {
    if (depth > 5 || out.length >= limit) return;
    let entries = [];
    try { entries = readdirSync(p, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      if (out.length >= limit) return;
      const full = join(p, e.name);
      if (e.isDirectory()) { if (e.name.startsWith('.git') || e.name === 'node_modules') continue; dir(full, depth + 1); }
      else if (e.name.endsWith('.md') && !seen.has(full)) { seen.add(full); out.push(full); }
    }
  }
  dir(root, 0);
  return out;
}

function dateFromName(name) {
  const m = String(name).match(/(20\d{2}-\d{2}-\d{2})/);
  return m ? m[1] : '';
}
function walkJsonl(root, limit, exts) {
  const allowed = exts || ['.jsonl'];
  const out = [];
  function dir(p, depth) {
    if (depth > 6 || out.length >= limit) return;
    let entries = [];
    try { entries = readdirSync(p, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      if (out.length >= limit) return;
      const full = join(p, e.name);
      if (e.isDirectory()) { if (e.name.startsWith('.git') || e.name === 'node_modules') continue; dir(full, depth + 1); }
      else if (allowed.some(x => e.name.endsWith(x))) out.push(full);
    }
  }
  dir(root, 0);
  return out;
}

// Codex / Claude Code rollout logs: one JSON object per line. Supports the
// Codex shape (session_meta + response_item) and Claude shape (type user/assistant).
export function collectCodexSource(src) {
  const meta = { id: src.id, type: src.type || 'codex', files: 0, items: 0, dateMin: '', dateMax: '', error: '' };
  const convos = [];
  const roots = (src.roots || []).filter(r => r && existsSync(r));
  if (!roots.length) { meta.error = 'no roots exist'; return { conversations: [], meta }; }
  const files = [];
  for (const r of roots) files.push(...walkJsonl(r, src.maxFiles || 3000, ['.jsonl', '.json']));
  meta.files = files.length;
  for (const f of files) {
    let recs = [];
    try { recs = readFileSync(f, 'utf8').split(/\r?\n/).filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean); } catch { continue; }
    const sm = recs.find(r => r.type === 'session_meta')?.payload || {};
    const isClaude = !sm.id && recs.some(r => r.type === 'user' || r.type === 'assistant');
    const id = (isClaude ? 'claude-' : 'codex-') + String(sm.id || sm.session_id || basename(f, '.jsonl')).slice(0, 24);
    const cwd = String(sm.cwd || '');
    const project = cwd.split(/[\\/]/).pop() || '?';
    const ms = Date.parse(sm.timestamp || recs[0]?.timestamp || '') || statSync(f).mtimeMs;
    const date = new Date(ms + 8 * 3600000).toISOString().slice(0, 10);
    const time = new Date(ms + 8 * 3600000).toISOString().slice(11, 16);
    const msgs = [];
    let conclusion = '';
    for (const r of recs) {
      let role = '', content = [];
      if (r.type === 'response_item' && r.payload?.type === 'message') { role = r.payload.role; content = r.payload.content || []; }
      else if (isClaude && (r.type === 'user' || r.type === 'assistant')) { role = r.type; content = (r.message && r.message.content) || []; }
      else continue;
      const txt = (Array.isArray(content) ? content : []).filter(x => x && typeof x.text === 'string').map(x => x.text).join(' ').replace(/\s+/g, ' ').trim();
      if (!txt || /^<(environment_context|skills_instructions)/.test(txt)) continue;
      if (role === 'user') msgs.push(txt);
      else if (role === 'assistant') conclusion = txt;
    }
    const title = (msgs[0] || '').slice(0, 60) || basename(f, '.jsonl');
    const body = msgs.map(m => '用户：' + m).concat(conclusion ? ['助手：' + conclusion] : []).join('\n').slice(0, 6000);
    if (!body) continue;
    convos.push({
      id, date, week: weekKey(date), month: date.slice(0, 7), time,
      project, sub: false, title,
      conclusion: plain(conclusion || msgs[msgs.length - 1] || '', 240), body,
      category: '文档与交付', status: 'completed', tools: 0,
      userMsgs: msgs.length, questionCount: msgs.length, questions: msgs, outputs: [],
      sources: [relative(dirname(f), f)], canonical: false, merged: 1,
    });
  }
  const dates = convos.map(c => c.date).sort();
  meta.items = convos.length; meta.dateMin = dates[0] || ''; meta.dateMax = dates[dates.length - 1] || '';
  return { conversations: convos, meta };
}
function hashId(prefix, s) { return prefix + '-' + createHash('md5').update(s).digest('hex').slice(0, 10); }
// Strip Cursor/Cowork wrapper tags from a message, keeping the real text.
function cleanCursorText(t) {
  return String(t || '')
    .replace(/<timestamp>[\s\S]*?<\/timestamp>/gi, '')
    .replace(/<user_query>/gi, '').replace(/<\/user_query>/gi, '')
    .replace(/<image_files>[\s\S]*?<\/image_files>/gi, '[图片]')
    .replace(/\[Image\][\s\S]*?(?=(<timestamp>|$))/gi, '[图片] ')
    .replace(/<[^>]{1,80}>/g, '')
    .replace(/\s+/g, ' ').trim();
}
// Cursor agent transcripts: each line { role, message: { content } } (content is text).
export function collectCursorSource(src) {
  const meta = { id: src.id, type: 'cursor', files: 0, items: 0, dateMin: '', dateMax: '', error: '' };
  const convos = [];
  const roots = (src.roots || []).filter(r => r && existsSync(r));
  if (!roots.length) { meta.error = 'no roots exist'; return { conversations: [], meta }; }
  const files = []; for (const r of roots) files.push(...walkJsonl(r, src.maxFiles || 5000, ['.jsonl']));
  meta.files = files.length;
  for (const f of files) {
    let recs = [];
    try { recs = readFileSync(f, 'utf8').split(/\r?\n/).filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean); } catch { continue; }
    const msgs = []; let answer = '';
    for (const r of recs) {
      const role = r.role || '';
      if (role !== 'user' && role !== 'assistant') continue;
      const c = r.message && r.message.content;
      let txt = typeof c === 'string' ? c : (Array.isArray(c) ? c.map(x => x && (x.text || x.content) || '').join(' ') : '');
      txt = cleanCursorText(txt);
      if (!txt || /\[tool_use\]/.test(txt)) continue;
      if (role === 'user') msgs.push(txt); else if (!answer) answer = txt;
    }
    if (!msgs.length) continue;
    const ms = statSync(f).mtimeMs;
    const date = new Date(ms + 8 * 3600000).toISOString().slice(0, 10);
    const time = new Date(ms + 8 * 3600000).toISOString().slice(11, 16);
    const first = msgs[0];
    const title = first.slice(0, 70) || basename(f, '.jsonl');
    const body = msgs.map(m => '用户：' + m).concat(answer ? ['助手：' + answer] : []).join('\n').slice(0, 6000);
    convos.push({
      id: 'cursor-' + basename(f, '.jsonl').slice(0, 24), date, week: weekKey(date), month: date.slice(0, 7), time,
      project: 'Cursor', sub: false, title,
      conclusion: plain(answer || first, 240), body,
      category: '文档与交付', status: 'completed', tools: 0,
      userMsgs: msgs.length, questionCount: msgs.length, questions: msgs, outputs: [],
      sources: [relative(dirname(f), f)], canonical: false, merged: 1,
    });
  }
  const dates = convos.map(c => c.date).sort();
  meta.items = convos.length; meta.dateMin = dates[0] || ''; meta.dateMax = dates[dates.length - 1] || '';
  return { conversations: convos, meta };
}

// Claude desktop (local-agent-mode-sessions): local_<id>.json holds title/model/dates,
// <id>/.claude/projects/session/<uuid>.jsonl holds transcript records.
export function collectClaudeSource(src) {
  const meta = { id: src.id, type: 'claude', files: 0, items: 0, dateMin: '', dateMax: '', error: '' };
  const convos = [];
  const roots = (src.roots || []).filter(r => r && existsSync(r));
  if (!roots.length) { meta.error = 'no roots exist'; return { conversations: [], meta }; }
  const allFiles = [];
  for (const r of roots) allFiles.push(...walkJsonl(r, src.maxFiles || 5000, ['.json', '.jsonl']));
  const metaByCli = new Map();
  for (const f of allFiles.filter(f => /^local_.*\.json$/i.test(basename(f)))) {
    let m = null; try { m = JSON.parse(readFileSync(f, 'utf8')); } catch { continue; }
    if (!m || !m.sessionId) continue;
    const info = { title: String(m.title || m.initialMessage || m.sessionId || '').slice(0, 90), model: String(m.model || ''), cwd: String(m.cwd || ''), createdAt: Number(m.createdAt) || 0, initial: String(m.initialMessage || '') };
    const ids = [m.cliSessionId].concat(Array.isArray(m.previousCliSessionIds) ? m.previousCliSessionIds : []).filter(Boolean);
    for (const id of ids) metaByCli.set(String(id), info);
  }
  const transcripts = allFiles.filter(f => /[\\/]session[\\/][^\\/]+\.jsonl$/i.test(f) && !/audit\.jsonl$/i.test(f));
  meta.files = transcripts.length;
  for (const f of transcripts) {
    let recs = [];
    try { recs = readFileSync(f, 'utf8').split(/\r?\n/).filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean); } catch { continue; }
    const msgs = []; let conclusion = '';
    for (const r of recs) {
      if (r.type !== 'user' && r.type !== 'assistant') continue;
      const role = r.type, content = (r.message && r.message.content);
      let txt = '';
      if (typeof content === 'string') txt = content;
      else if (Array.isArray(content)) txt = content.filter(x => x && typeof x.text === 'string').map(x => x.text).join(' ');
      txt = txt.replace(/\s+/g, ' ').trim();
      if (!txt || /^<(environment_context|skills_instructions|system-reminder)/.test(txt)) continue;
      if (role === 'user') msgs.push(txt); else conclusion = txt;
    }
    if (!msgs.length) continue;
    const uuid = basename(f, '.jsonl');
    const info = metaByCli.get(uuid) || {};
    const ms = info.createdAt || statSync(f).mtimeMs;
    const date = new Date(ms + 8 * 3600000).toISOString().slice(0, 10);
    const time = new Date(ms + 8 * 3600000).toISOString().slice(11, 16);
    const project = (info.cwd || '').split(/[\\/]/).pop() || (src.label || 'Claude');
    const body = msgs.map(m => '用户：' + m).concat(conclusion ? ['助手：' + conclusion] : []).join('\n').slice(0, 6000);
    convos.push({
      id: 'claude-' + uuid.slice(0, 24), date, week: weekKey(date), month: date.slice(0, 7), time,
      project, sub: false, title: info.title || (msgs[0] || '').slice(0, 60) || uuid,
      conclusion: plain(conclusion || info.initial || msgs[msgs.length - 1] || '', 240), body,
      category: '文档与交付', status: 'completed', tools: 0,
      userMsgs: msgs.length, questionCount: msgs.length, questions: msgs, outputs: [], model: info.model || '',
      sources: [relative(dirname(f), f)], canonical: false, merged: 1,
    });
  }
  const dates = convos.map(c => c.date).sort();
  meta.items = convos.length; meta.dateMin = dates[0] || ''; meta.dateMax = dates[dates.length - 1] || '';
  return { conversations: convos, meta };
}

// Generic reader for IDEs whose history is plain jsonl/json/md files.
export function collectGenericJsonSource(src) {
  const meta = { id: src.id, type: src.type, files: 0, items: 0, dateMin: '', dateMax: '', error: '' };
  const convos = [];
  const roots = (src.roots || []).filter(r => r && existsSync(r));
  if (!roots.length) { meta.error = 'no roots exist'; return { conversations: [], meta }; }
  const files = [];
  for (const r of roots) files.push(...walkJsonl(r, src.maxFiles || 3000, ['.jsonl', '.json', '.md']));
  meta.files = files.length;
  for (const f of files) {
    let raw = ''; try { raw = readFileSync(f, 'utf8'); } catch { continue; }
    let text = '';
    try { const parsed = JSON.parse(raw); text = plain(JSON.stringify(parsed).slice(0, 4000), 3000); }
    catch { text = plain(raw, 4000); }
    if (text.length < 8) continue;
    const date = dateFromName(basename(f)) || statSync(f).mtime.toISOString().slice(0, 10);
    convos.push({
      id: hashId(src.id, f), date, week: weekKey(date), month: date.slice(0, 7), time: '日志',
      project: src.label || src.id, sub: false, title: basename(f).slice(0, 90),
      conclusion: text.slice(0, 210), body: text, category: '文档与交付', status: 'analysis',
      tools: 0, userMsgs: 1, questionCount: 0, questions: [], outputs: [],
      sources: [relative(dirname(f), f)], canonical: false, merged: 1,
    });
  }
  const dates = convos.map(c => c.date).sort();
  meta.items = convos.length; meta.dateMin = dates[0] || ''; meta.dateMax = dates[dates.length - 1] || '';
  return { conversations: convos, meta };
}
function plain(s, limit) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, limit || 300); }

export function collectMarkdownSource(src) {
  const meta = { id: src.id, type: src.type || 'markdown', files: 0, items: 0, dateMin: '', dateMax: '', error: '' };
  const convos = [];
  const roots = (src.roots || []).filter(r => r && existsSync(r));
  if (!roots.length) { meta.error = 'no roots exist'; return { conversations: [], meta }; }
  const files = [];
  for (const r of roots) files.push(...walkMd(r, src.maxFiles || 3000));
  meta.files = files.length;
  for (const f of files) {
    let body = '';
    try { body = readFileSync(f, 'utf8'); } catch { continue; }
    const date = dateFromName(basename(f)) || (statSync(f).mtime.toISOString().slice(0, 10));
    const raws = body.split(/\n(?=##\s)/).filter(x => x.trim());
    for (const raw of raws) {
      const titleLine = raw.split('\n')[0].replace(/^##\s*/, '').trim();
      const title = titleLine.replace(/^\d+[.\u3001)]\s*/, '').slice(0, 90) || basename(f, '.md');
      const text = plain(raw.split('\n').slice(1).join('\n'), 4000);
      if (text.length < 8) continue;
      convos.push({
        id: hashId(src.id, f + title), source: src.id, sourceType: src.type,
        date, week: weekKey(date), month: date.slice(0, 7), time: '日志',
        project: src.label || src.id, sub: false, title,
        conclusion: text.slice(0, 210), body: text, category: src.category || '其他',
        status: /\u5df2|完成|done/i.test(text) ? 'completed' : 'analysis',
        tools: 0, userMsgs: 1, questionCount: 0, questions: [], outputs: [],
        sources: [relative(dirname(f), f)], canonical: false, merged: 1,
      });
    }
  }
  const dates = convos.map(c => c.date).sort();
  meta.items = convos.length; meta.dateMin = dates[0] || ''; meta.dateMax = dates[dates.length - 1] || '';
  return { conversations: convos, meta };
}

export function collectAllSources(cfg) {
  const all = [];
  const meta = { generatedAt: new Date().toISOString(), sources: [] };
  for (const src of cfg.sources || []) {
    if (src.enabled === false) continue;
    let result = { conversations: [], meta: { id: src.id, type: src.type, items: 0 } };
    if (src.type === 'workbuddy') result = collectWorkBuddy({ enabled: true, roots: src.roots || [], includeDaily: src.includeDaily !== false, includeSessionMemory: src.includeSessionMemory !== false });
    else if (src.type === 'markdown') result = collectMarkdownSource(src);
    else if (src.type === 'codex') result = collectCodexSource(src);
    else if (src.type === 'claude') result = collectClaudeSource(src);
    else if (src.type === 'cursor') result = collectCursorSource(src);
    else if (src.type === 'copilot' || src.type === 'gemini' || src.type === 'jsonl') result = collectGenericJsonSource(src);
    else continue;
    for (const c of result.conversations) { if (!c.week) c.week = weekKey(c.date); c.source = c.source || src.id; c.sourceType = src.type; all.push(c); }
    meta.sources.push({ ...result.meta, label: src.label, id: src.id, type: src.type });
  }
  all.sort((a, b) => (a.date + String(a.time)).localeCompare(b.date + String(b.time)));
  meta.total = all.length;
  return { conversations: all, meta };
}

export function currentConfigPath() { return join(PLUGIN_DIR, '..', 'config.json'); }

export function writeConfig(patch) {
  const cfg = loadConfig();
  const next = { ...cfg, ...patch };
  if (patch.sources) next.sources = patch.sources;
  if (patch.distill) next.distill = { ...cfg.distill, ...patch.distill };
  writeFileSync(currentConfigPath(), JSON.stringify(next, null, 2) + '\n', 'utf8');
  return next;
}
