import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { homedir } from 'node:os';
import { createHash } from 'node:crypto';

// Categories are generated from content by the LLM and cached on disk.
// No category names or keyword rules are hardcoded anywhere.
const CACHE_DIR = process.env.DSH_HOME
  ? join(process.env.DSH_HOME, 'dsh-review-panel')
  : join(homedir(), '.dsh', 'dsh-review-panel');
const CACHE_FILE = join(CACHE_DIR, 'categories.json');

export const classifyStatus = { running: false, total: 0, done: 0, error: '', at: '' };

export function contentHash(c) {
  const parts = [c.title || '', c.conclusion || '', (c.questions || []).slice(0, 3).join(' ')];
  return createHash('sha1').update(parts.join('\n')).digest('hex').slice(0, 16);
}

export function loadCategories() {
  try { return JSON.parse(readFileSync(CACHE_FILE, 'utf8')); } catch { return {}; }
}

function saveCategories(map) {
  try { mkdirSync(dirname(CACHE_FILE), { recursive: true }); writeFileSync(CACHE_FILE, JSON.stringify(map, null, 2), 'utf8'); return true; }
  catch (e) { classifyStatus.error = String(e?.message || e); return false; }
}

async function llmReply(llm, cfg, prompt, signal) {
  if (!llm || typeof llm.stream !== 'function') throw new Error('LLM service unavailable');
  const stream = await llm.stream({
    provider: cfg.provider || 'workbuddy', model: cfg.model || 'hy4free',
    ...(cfg.reasoningEffort ? { reasoningEffort: cfg.reasoningEffort } : {}),
    system: '你是文本分类器。只输出严格的 JSON 数组，不要输出解释、Markdown 或任何多余文字。',
    messages: [{ role: 'user', content: [{ type: 'text', text: prompt }], source: { kind: 'user' } }],
    signal,
  });
  let out = '';
  for await (const chunk of stream) {
    if (chunk.type === 'text-delta') out += chunk.text;
    else if (chunk.type === 'finish' && (chunk.reason?.kind === 'error' || chunk.reason?.kind === 'aborted'))
      throw new Error('model finish: ' + JSON.stringify(chunk.reason));
  }
  return out;
}

function parseLabels(text, n) {
  const s = String(text || '');
  const a = s.indexOf('['), b = s.lastIndexOf(']');
  if (a < 0 || b <= a) return null;
  try {
    const arr = JSON.parse(s.slice(a, b + 1));
    if (!Array.isArray(arr)) return null;
    return arr.map(x => { const v = String(x == null ? '' : x).replace(/[\s\r\n]/g, '').slice(0, 12); return v || '未分类'; });
  } catch { return null; }
}

// Classify uncached conversations in batches. Safe to call repeatedly.
export async function classifyConversations(ctx, convos, cfg, opts = {}) {
  if (classifyStatus.running) return { skipped: true, reason: 'running', ...classifyStatus };
  const llm = ctx.llm || (typeof ctx.get === 'function' ? ctx.get('llm') : null);
  if (!llm || typeof llm.stream !== 'function') return { ok: false, error: 'LLM service unavailable' };
  const map = loadCategories();
  const pending = [];
  const seen = new Set();
  for (const c of convos || []) {
    const h = contentHash(c);
    if (map[h] || seen.has(h)) continue;
    seen.add(h); pending.push({ h, c });
  }
  if (!pending.length) return { ok: true, total: 0, done: 0, note: 'all cached' };
  classifyStatus.running = true; classifyStatus.total = pending.length; classifyStatus.done = 0;
  classifyStatus.error = ''; classifyStatus.at = new Date().toISOString();
  const batchSize = opts.batchSize || 24;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10 * 60 * 1000);
  try {
    for (let i = 0; i < pending.length; i += batchSize) {
      const chunk = pending.slice(i, i + batchSize);
      const lines = chunk.map((p, k) => {
        const title = String(p.c.title || '').slice(0, 90).replace(/\s+/g, ' ');
        const excerpt = String(p.c.conclusion || (p.c.questions || [])[0] || '').slice(0, 160).replace(/\s+/g, ' ');
        return (k + 1) + '. 标题：' + title + '\n   摘要：' + excerpt;
      }).join('\n');
      const prompt = [
        '请把下面每条工作会话归入一个简短的中文主题分类（2-8个字，例如「接口开发」「会议纪要」「故障排查」）。',
        '相同主题必须输出相同分类名；分类名由你根据内容自行决定，不要使用固定清单。',
        '严格只输出一个 JSON 数组，长度等于条目数，每项为该条的分类字符串，不要输出其它内容。',
        '',
        lines,
      ].join('\n');
      let labels = null;
      try { labels = parseLabels(await llmReply(llm, cfg, prompt, controller.signal), chunk.length); } catch (e) { classifyStatus.error = String(e?.message || e); }
      chunk.forEach((p, k) => { map[p.h] = (labels && labels[k]) || '未分类'; });
      classifyStatus.done += chunk.length;
      saveCategories(map);
    }
    return { ok: true, total: pending.length, done: classifyStatus.done, error: classifyStatus.error };
  } finally { clearTimeout(timer); classifyStatus.running = false; }
}

export function decorateConversations(convos) {
  const map = loadCategories();
  return (convos || []).map(c => ({ ...c, category: map[contentHash(c)] || '未分类' }));
}

export function categoryStats() {
  const map = loadCategories();
  return { cached: Object.keys(map).length, ...classifyStatus };
}
