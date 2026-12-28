import type { Line } from './schema.js';
import type { Tier } from './pricing.js';

type Task = Line['task'];
type Placement = Record<Task, Tier>;
// Column order follows chat, classification, summarisation, code, rag, agentic.
const placement = (chat:Tier, classification:Tier, summarisation:Tier, code:Tier, rag:Tier, agentic:Tier):Placement =>
  ({chat,classification,summarisation,code,rag,agentic});

// Provisional judgments based on the provider documentation linked in MODEL_TIERS.md.
export const QUALITY_TIERS:Record<string,Placement> = {
  'gpt-6.3-astra': placement(3,3,3,3,3,3),
  'gpt-6.1-terra': placement(2,2,2,2,2,2),
  'gpt-6-luna': placement(1,2,1,1,1,1),
  'claude-fable-5-2': placement(3,3,3,3,3,3),
  'claude-sonnet-5-6': placement(2,2,3,3,2,2),
  'claude-haiku-5-5': placement(1,2,1,1,1,1),
  'gemini-4-carbon': placement(3,3,3,3,3,3),
  'gemini-4-hydrogen': placement(2,2,2,2,2,2),
  'gemini-3.5-flash-lite': placement(1,2,1,1,1,1),
  'mistral-large-4': placement(2,2,2,3,2,2),
  'mistral-small-4': placement(2,2,2,2,2,1),
  'ministral-3-3b': placement(1,1,1,1,1,1),
  'deepseek-v4-pro': placement(2,2,3,3,2,3),
  'deepseek-flash': placement(2,2,2,2,2,2),
  'together-kimi-k3.1-pro': placement(2,2,3,3,2,3),
  'together-muse-glimmer-30b': placement(2,2,2,2,2,1),
  'together-qwen3.5-9b': placement(1,1,1,1,1,1)
};
export function taskTier(id:string, task:Task):Tier {
  const tier = QUALITY_TIERS[id]?.[task];
  if (!tier) throw new Error(`Missing quality placement for ${id} / ${task}`);
  return tier;
}
