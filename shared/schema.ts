import { z } from 'zod';
export const TASKS = ['chat','classification','summarisation','code','rag','agentic'] as const;
export const QUALITY = ['frontier','good','cheapest'] as const;
export const Line = z.object({ model:z.string(), requests:z.number().int().min(0).max(1e10), inputTokens:z.number().min(0).max(2e6), outputTokens:z.number().min(0).max(2e5),
  task:z.enum(TASKS), quality:z.enum(QUALITY), cachedShare:z.number().min(0).max(1), batchShare:z.number().min(0).max(1) });
export type Line = z.infer<typeof Line>;
export const Lines = z.array(Line).min(1).max(10);
export const Intake = z.object({ lines:z.array(Line.extend({ inferred:z.array(z.string()) })).min(1).max(10) });
export function parseIntake(raw:string, ids:string[]) {
  const text = raw.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'');
  const data = Intake.parse(JSON.parse(text));
  if (data.lines.some(l => !ids.includes(l.model))) throw new Error('unknown model');
  return data.lines;
}
