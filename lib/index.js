import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, basename } from 'node:path';
import { zstdDecompressSync } from 'node:zlib';
import { homedir } from 'node:os';
import { weekKey } from './workbuddy.js';
import { loadConfig, collectAllSources, writeConfig, dshSessionRoot } from './sources.js';
import { distillDay, lastDistilledDate, distillHistory, readDistillReport } from './distill.js';
import { classifyConversations, decorateConversations, categoryStats } from './categories.js';

export const name = 'dsh-review-panel';
export const inject = ['webServer', 'llm', 'modelController'];

const PANEL_ID = 'dsh-review-panel';
const ZSTD = 0xFD2FB528, SKIP0 = 0x184D2A50, SKIPF = 0x184D2A5F;
const NOISE = /^(Current runtime context|<system-reminder|<hindsight_pages|<hindsight_page_refresh|Time sampled while preparing|\[Working Context|The user changed the approval policy|\[model changed|<available_tools)/;

function sessionRoot() { return dshSessionRoot(loadConfig()).sessions; }
function walk(dir, acc = []) {
  let entries;
  try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return acc; }
  for (const e of entries) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else if (e.name === 'session.v4.jsonl.zstd') acc.push(p);
  }
  return acc;
}
function decode(file) {
  const buf = readFileSync(file);
  const marks = [];
  for (let i = 0; i + 4 <= buf.length; i++) {
    const m = buf.readUInt32LE(i);
    if (m === ZSTD || (m >= SKIP0 && m <= SKIPF)) marks.push(i);
  }
  marks.push(buf.length);
  let text = '';
  for (let j = 0; j < marks.length - 1; j++) {
    const s = marks[j], e = marks[j + 1], m = buf.readUInt32LE(s);
    if (m >= SKIP0 && m <= SKIPF) {
      const size = buf.readUInt32LE(s + 4);
      text += buf.subarray(s + 8, Math.min(s + 8 + size, e)).toString('utf8') + '\n';
    } else {
      try { text += zstdDecompressSync(buf.subarray(s, e)).toString('utf8') + '\n'; } catch {}
    }
  }
  const out = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    try { out.push(JSON.parse(line)); } catch {}
  }
  return out;
}
const dayOf = ms => new Date(ms + 8 * 3600000).toISOString().slice(0, 10);
const weekOf = date => {
  const d = new Date(date + 'T00:00:00Z');
  return new Date(d.getTime() - ((d.getUTCDay() + 6) % 7) * 86400000).toISOString().slice(0, 10) + ' 起';
};
function assistantText(rec) {
  const c = rec?.data?.message?.content;
  return (Array.isArray(c) ? c : []).filter(p => p?.type === 'text' && typeof p.text === 'string').map(p => p.text).join('\n').trim();
}
function plain(text, limit) {
  return String(text || '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[\r\n]+/g, ' ')
    .replace(/[#>*`|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, limit || 240);
}
function summarize(recs) {
  const titleRec = recs.filter(x => x.type === 'session/title').pop();
  let title = '';
  try { const d = typeof titleRec?.data === 'string' ? JSON.parse(titleRec.data) : titleRec?.data; title = String(d?.title || ''); } catch {}
  const turns = recs.filter(x => x.type === 'turn/start').map(x => Number(x.data?.turn) || 0);
  const lastTurn = turns.length ? Math.max(...turns) : 0;
  const finals = recs.filter(x => x.type === 'assistant/message' && (Number(x.data?.turn) || 0) === lastTurn).map(assistantText).filter(Boolean);
  const conclusion = plain(finals.length ? finals[finals.length - 1] : '', 420);
  const outputs = [];
  for (const x of recs) if (x.type === 'deliverables/presented') {
    try {
      const d = typeof x.data === 'string' ? JSON.parse(x.data) : x.data;
      for (const v of d?.files || []) outputs.push({ name: String(v.path || v).split(/[\\/]/).pop(), desc: plain(v.description, 160) });
    } catch {}
  }
  const end = recs.filter(x => x.type === 'turn/end').pop()?.data?.reason?.kind || 'unknown';
  let tools = 0, userMsgs = 0;
  for (const x of recs) { if (x.type === 'tool/call') tools++; if (x.type === 'user/message' && x.data?.source?.kind === 'user') userMsgs++; }
  return { title, conclusion, body: conclusion, outputs, status: end, tools, userMsgs };
}
function collect() {
  const entries = [];
  const conversations = [];
  const sessions = new Set();
  for (const f of walk(sessionRoot())) {
    const recs = decode(f);
    const h = recs.find(x => x.type === 'session') || {};
    const id = String(h.id || basename(join(f, '..')));
    sessions.add(id);
    const isSub = h.origin === 'subagent' || !id.startsWith('session-');
    const project = String(h.cwd || '').split(/[\\/]/).pop() || '?';
    const deliverables = [];
    for (const x of recs) if (x.type === 'deliverables/presented') {
      try {
        const d = typeof x.data === 'string' ? JSON.parse(x.data) : x.data;
        for (const v of d?.files || []) deliverables.push(String(v.path || v).split(/[\\/]/).pop());
      } catch {}
    }
    let toolCount = 0;
    for (const x of recs) if (x.type === 'tool/call') toolCount++;
    const sum = summarize(recs);
    for (const x of recs) {
      if (x.type !== 'user/message' || x.data?.source?.kind !== 'user') continue;
      const parts = Array.isArray(x.data.content) ? x.data.content : [];
      const q = parts.filter(p => p?.type === 'text' && typeof p.text === 'string').map(p => p.text).join('\n').trim();
      if (!q || NOISE.test(q)) continue;
      const date = dayOf(x.time);
      entries.push({
        date, week: weekOf(date), month: date.slice(0, 7),
        time: new Date(x.time + 8 * 3600000).toISOString().slice(11, 16),
        session: id.slice(0, 24), project,
        question: q.replace(/\s+/g, ' ').slice(0, 400),
        sub: isSub, tools: toolCount,
        outputs: isSub ? [] : [...new Set(deliverables)],
        summary: { title: sum.title, conclusion: sum.conclusion, status: sum.status }
      });
    }
    const realTimes = recs.filter(x => x.type === 'user/message' && x.data?.source?.kind === 'user' && typeof x.time === 'number').map(x => x.time);
    const anchorMs = realTimes.length ? Math.min(...realTimes) : (h.createdAt || 0);
    const convoDate = dayOf(anchorMs);
    conversations.push({
      id, date: convoDate, week: weekOf(convoDate), month: convoDate.slice(0, 7),
      time: new Date(anchorMs + 8 * 3600000).toISOString().slice(11, 16),
      project, sub: isSub,
      title: sum.title || '(无标题)',
      conclusion: sum.conclusion,
      outputs: sum.outputs,
      body: sum.body,
      category: sum.category,
      status: sum.status,
      tools: sum.tools,
      userMsgs: sum.userMsgs,
      questionCount: entries.filter(e => e.session === id.slice(0, 24)).length,
      questions: entries.filter(e => e.session === id.slice(0, 24)).map(e => e.question)
    });
  }
  entries.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  conversations.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const cfg = loadConfig();
  const all = collectAllSources(cfg);
  const externalConversations = all.conversations.map(c => ({ ...c, week: c.week || weekKey(c.date) }));
  const allConversations = [...conversations, ...externalConversations];
  const categorized = decorateConversations(allConversations);
  categorized.sort((a, b) => (a.date + String(a.time)).localeCompare(b.date + String(b.time)));
  const byDay = {}, byWeek = {}, byMonth = {};
  for (const e of entries) {
    byDay[e.date] = (byDay[e.date] || 0) + 1;
    byWeek[e.week] = (byWeek[e.week] || 0) + 1;
    byMonth[e.month] = (byMonth[e.month] || 0) + 1;
  }
  for (const c of categorized) {
    byDay[c.date] = byDay[c.date] || 0;
    byWeek[c.week] = byWeek[c.week] || 0;
    byMonth[c.month] = byMonth[c.month] || 0;
  }
  return {
    generatedAt: new Date().toISOString(),
    sessions: sessions.size + (all.meta && all.meta.total ? all.meta.total : 0),
    dshSessions: sessions.size,
    entries,
    conversations: categorized,
    sources: all.meta.sources || [],
    distill: cfg.distill || {},
    byDay, byWeek, byMonth
  };
}

let cache = null, cacheAt = 0;
function data() {
  if (!cache || Date.now() - cacheAt > 60000) { cache = collect(); cacheAt = Date.now(); }
  return cache;
}

// Same model list the chat picker offers: catalog.groups[].id is the provider, models[].id the model.
async function listChatModels(ctx) {
  const mc = typeof ctx.get === 'function' ? ctx.get('modelController') : null;
  if (mc && typeof mc.catalog === 'function') {
    const catalog = await mc.catalog();
    const models = [];
    for (const g of catalog.groups || []) {
      for (const m of g.models || []) {
        const reason = m.reasoning || {};
        const badge = m.badge && (typeof m.badge.text === 'string' ? m.badge.text : (m.badge.text && m.badge.text.en)) || '';
        models.push({
          provider: g.id, model: m.id, name: m.name || m.id, group: g.name || g.id, description: m.description || '', badge
          , efforts: (reason.efforts || []).map(e => ({ id: e.id, name: e.name || e.id }))
          , defaultEffort: reason.defaultEffort || ''
        });
      }
    }
    return { models, default: catalog.default || null, failures: catalog.failures || [], source: 'catalog' };
  }
  const llm = ctx.llm || (typeof ctx.get === 'function' ? ctx.get('llm') : null);
  if (llm && typeof llm.listProviders === 'function') {
    const providers = await llm.listProviders();
    const models = [];
    for (const p of providers || []) {
      const pid = typeof p === 'string' ? p : (p.id || p.provider);
      if (!pid) continue;
      let list = [];
      try { list = await llm.listModels(pid) || []; } catch {}
      for (const m of list) models.push({ provider: pid, model: m.id, name: m.name || m.id, group: (typeof p === 'object' && (p.name || p.id)) || pid, description: m.description || '' });
    }
    return { models, source: 'llm' };
  }
  return { models: [], source: 'none' };
}
export function apply(ctx) {
  let lastRun = '';
  let timer = null;
  const state = () => data();
  async function runClassify(force) {
    const cfg = loadConfig();
    if (!cfg.distill) return { ok: false, error: 'no model config' };
    const sourceConvos = collect().conversations.map(c => ({ title: c.title, conclusion: c.conclusion, questions: c.questions }));
    return classifyConversations(ctx, sourceConvos, cfg.distill, { batchSize: force ? 12 : 24 });
  }
  setTimeout(() => { runClassify(false).catch(() => {}); }, 1500);
  async function runDistill(date, force) {
    const cfg = loadConfig();
    if (!cfg.distill || cfg.distill.enabled === false) return { skipped: true, reason: 'disabled' };
    if (!force && lastDistilledDate(cfg.distill.outputDir) === date) return { skipped: true, reason: 'already' };
    const all = collectAllSources(cfg);
    const result = await distillDay(ctx, cfg.distill, all.conversations, date);
    lastRun = date;
    return result;
  }
  function schedule() {
    const cfg = loadConfig();
    if (!cfg.distill || !cfg.distill.enabled) return;
    const now = new Date();
    const hour = Number(cfg.distill.hour) || 22;
    const minute = Number(cfg.distill.minute) || 0;
    const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, minute, 0);
    if (target <= now) target.setDate(target.getDate() + 1);
    const delay = Math.max(1000, target.getTime() - now.getTime());
    timer = setTimeout(async () => { try { await runDistill(new Date().toISOString().slice(0, 10), false); } catch {} schedule(); }, delay);
  }
  const dispose = ctx.webServer.register({
    kind: 'prefix',
    path: '/plugins/dsh-review',
    handler: (req, res) => {
      const json = (status, body) => {
        res.statusCode = status;
        res.setHeader('content-type', 'application/json; charset=utf-8');
        res.setHeader('cache-control', 'no-store');
        res.end(JSON.stringify(body));
      };
      const readBody = () => new Promise(resolve => { let b=''; req.on('data', c => b += c); req.on('end', () => resolve(b)); });
      (async () => {
        try {
          const url = String(req?.url ?? '/');
          const path = url.split('?')[0] ?? '/';
          if (path === '/plugins/dsh-review/state' || path === '/plugins/dsh-review/state/') return json(200, { ok: true, ...state() });
          if (path === '/plugins/dsh-review/models' || path === '/plugins/dsh-review/models/') {
            try { return json(200, { ok: true, ...await listChatModels(ctx) }); }
            catch (e) { return json(200, { ok: false, models: [], error: String(e?.message || e) }); }
          }
          if (path === '/plugins/dsh-review/config' || path === '/plugins/dsh-review/config/') {
            if (req.method === 'POST') { const raw = await readBody(); const patch = JSON.parse(raw || '{}'); const cfg = writeConfig(patch); cache = null; return json(200, { ok: true, config: cfg }); }
            return json(200, { ok: true, config: loadConfig() });
          }
          if (path === '/plugins/dsh-review/distill' || path === '/plugins/dsh-review/distill/') {
            if (req.method !== 'POST') return json(405, { ok: false, error: 'POST required' });
            let body = {}; try { body = JSON.parse(await readBody() || '{}'); } catch {}
            const date = body.date || new Date().toISOString().slice(0, 10);
            return json(200, { ok: true, result: await runDistill(date, body.force === true) });
          }
          if (path === '/plugins/dsh-review/distill/history' || path === '/plugins/dsh-review/distill/history/') {
            return json(200, { ok: true, history: distillHistory(loadConfig().distill) });
          }
          if (path === '/plugins/dsh-review/distill/report' || path === '/plugins/dsh-review/distill/report/') {
            const u = new URL(url, 'http://localhost');
            return json(200, readDistillReport(loadConfig().distill, u.searchParams.get('date') || ''));
          }
          if (path === '/plugins/dsh-review/categories/status' || path === '/plugins/dsh-review/categories/status/') {
            return json(200, { ok: true, ...categoryStats() });
          }
          if (path === '/plugins/dsh-review/categories/classify' || path === '/plugins/dsh-review/categories/classify/') {
            return json(200, { ok: true, result: await runClassify(req.method === 'POST') });
          }
          json(404, { ok: false, error: 'not found' });
        } catch (e) { json(500, { ok: false, error: String(e) }); }
      })();
    }
  });
  schedule();
  return () => { try { if (timer) clearTimeout(timer); dispose?.(); } catch {} };
}
