import { mkdirSync, writeFileSync, existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';


function plain(s, limit) { return String(s || '').replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, limit || 1000); }
function dayMaterial(convos, date, maxChars) {
  const items = convos.filter(c => c.date === date);
  const parts = [];
  let used = 0;
  for (const c of items) {
    const line = ['### ' + c.title, '- 来源：' + (c.sourceType || c.source || '') + ' / ' + (c.project || ''), '- 状态：' + (c.status || ''), '- 摘要：' + plain(c.conclusion, 500), '- 正文：' + plain(c.body, 1200)].join('\n');
    if (used + line.length > maxChars) break;
    parts.push(line); used += line.length;
  }
  return { items, text: '# ' + date + ' 工作材料\n\n' + parts.join('\n\n') };
}

async function callLlm(llm, cfg, material) {
  if (!llm || typeof llm.stream !== 'function') throw new Error('LLM service unavailable');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 180000);
  try {
    const stream = await llm.stream({
      provider: cfg.provider || 'workbuddy',
      model: cfg.model || 'hy4free',
      ...(cfg.reasoningEffort ? { reasoningEffort: cfg.reasoningEffort } : {}),
      system: cfg.system || '你是工作复盘助手。把材料整理成中文日报，只依据材料，不臆造。',
      messages: [{ role: 'user', content: [{ type: 'text', text: material }], source: { kind: 'user' } }],
      signal: controller.signal,
    });
    let reply = '';
    for await (const chunk of stream) {
      if (chunk.type === 'text-delta') reply += chunk.text;
      else if (chunk.type === 'finish' && (chunk.reason?.kind === 'error' || chunk.reason?.kind === 'aborted')) throw new Error('model finish: ' + JSON.stringify(chunk.reason));
    }
    return reply.trim();
  } finally { clearTimeout(timer); }
}

export function lastDistilledDate(outputDir) {
  try {
    const dirs = readdirSync(outputDir).filter(x => /^20\d{2}-\d{2}-\d{2}$/.test(x)).sort();
    return dirs.length ? dirs[dirs.length - 1] : '';
  } catch { return ''; }
}

// One row per dated output folder, read from the index.json each run writes.
export function distillHistory(cfg) {
  const output = cfg && cfg.outputDir;
  const list = [];
  if (!output) return list;
  let dirs = [];
  try { dirs = readdirSync(output).filter(x => /^20\d{2}-\d{2}-\d{2}$/.test(x)).sort().reverse(); } catch { return list; }
  for (const d of dirs) {
    const dir = join(output, d);
    let idx = {};
    try { idx = JSON.parse(readFileSync(join(dir, 'index.json'), 'utf8')); } catch {}
    let reportChars = 0;
    try { reportChars = readFileSync(join(dir, 'daily.md'), 'utf8').length; } catch {}
    list.push({
      date: d, generatedAt: idx.generatedAt || '', items: Number(idx.items) || 0,
      provider: idx.provider || '', model: idx.model || '', reasoningEffort: idx.reasoningEffort || '',
      error: idx.error || '', reportChars, digest: idx.digest || '', target: dir,
    });
  }
  return list;
}

export function readDistillReport(cfg, date) {
  if (!/^20\d{2}-\d{2}-\d{2}$/.test(String(date || ''))) return { ok: false, error: 'invalid date' };
  const dir = join((cfg && cfg.outputDir) || '', date);
  try {
    const daily = readFileSync(join(dir, 'daily.md'), 'utf8');
    const material = readFileSync(join(dir, 'material.md'), 'utf8');
    return { ok: true, date, daily, material };
  } catch (e) { return { ok: false, error: String(e?.message || e) }; }
}

export async function distillDay(ctx, cfg, convos, date) {
  const output = cfg.outputDir;
  if (!output) throw new Error('distill.outputDir is empty');
  const target = join(output, date);
  mkdirSync(target, { recursive: true });
  const material = dayMaterial(convos, date, cfg.maxCharsPerDay || 24000);
  const llm = ctx.llm || (typeof ctx.get === 'function' ? ctx.get('llm') : null);
  let report = '';
  let error = '';
  try { report = await callLlm(llm, cfg, material.text); } catch (e) { error = String(e?.message || e); }
  const digest = createHash('sha256').update(material.text).digest('hex').slice(0, 12);
  const index = { date, generatedAt: new Date().toISOString(), items: material.items.length, digest, provider: cfg.provider, model: cfg.model, reasoningEffort: cfg.reasoningEffort || '', error, files: ['daily.md', 'material.md'] };
  writeFileSync(join(target, 'material.md'), material.text, 'utf8');
  writeFileSync(join(target, 'daily.md'), report || ('# ' + date + ' 蒸馏失败\n\n' + error), 'utf8');
  writeFileSync(join(target, 'index.json'), JSON.stringify(index, null, 2), 'utf8');
  writeFileSync(join(output, 'latest.md'), report || '', 'utf8');
  return { date, items: material.items.length, digest, error, reportChars: report.length, target };
}
