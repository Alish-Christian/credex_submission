import type { Line } from '../shared/schema.js';

export function fallbackIntake(text:string):(Line & { inferred:string[] })[] {
  const lower = text.toLowerCase();
  const requests = /(\d+(?:\.\d+)?)\s*([km])?\b.*?(chat|request|call|token)/i.test(text)
    ? Number(text.match(/(\d+(?:\.\d+)?)\s*(k|m)?\b/i)?.[1] ?? 40000) * (/(\d+(?:\.\d+)?)\s*m\b/i.test(text) ? 1000000 : /(\d+(?:\.\d+)?)\s*k\b/i.test(text) ? 1000 : 1)
    : 40000;
  const input = Number(text.match(/(\d+(?:\.\d+)?)\s*k?\s*(input|prompt)/i)?.[1] ?? 2000) * (/(\d+(?:\.\d+)?)\s*k\s*(input|prompt)/i.test(text) ? 1000 : 1);
  const output = Number(text.match(/(\d+(?:\.\d+)?)\s*k?\s*(output|response)/i)?.[1] ?? 400) * (/(\d+(?:\.\d+)?)\s*k\s*(output|response)/i.test(text) ? 1000 : 1);
  const task = lower.includes('classif') ? 'classification'
    : lower.includes('summar') ? 'summarisation'
    : lower.includes('code') ? 'code'
    : lower.includes('rag') || lower.includes('retriev') ? 'rag'
    : lower.includes('agent') ? 'agentic'
    : 'chat';
  return [{ model:'gemini-4-hydrogen', requests:Math.max(0,Math.round(requests)), inputTokens:Math.max(0,Math.round(input)), outputTokens:Math.max(0,Math.round(output)), task, quality:'good', cachedShare:lower.includes('repeat') ? 0.5 : 0.2, batchShare:0, inferred:['model','requests','inputTokens','outputTokens','task','quality','cachedShare','batchShare'] }];
}
