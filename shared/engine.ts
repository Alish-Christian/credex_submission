import { MODELS, type Model, type Tier, type Rates } from './pricing.js';
import type { Line } from './schema.js';
import { taskTier } from './quality.js';
export const EASY_SHARE = 0.4, HIT_RATE = 0.9, COMMIT = 0.2;
export const ASSUMPTIONS = [
  '1. Model selection compares list prices at the required task tier.',
  '2. Routing may send 40% of non-agentic traffic to a baseline model for bounded, validated requests. This assumed split represents easy repetitive work and should be measured before rollout.',
  '3. Caching assumes 90% of repeated-prefix tokens hit cache. Writes use the published rate where applicable.',
  '4. Batch pricing applies to the share that can wait 24 hours, using available combined rates.',
  '5. Meterline committed capacity is an additional assumed 20% discount on the optimised spend.'
];
// Judgment table: minimum tier per task. Document sources in MODEL_TIERS.md.
const NEED: Record<Line['task'],Tier> = {chat:2,classification:1,summarisation:1,code:2,rag:2,agentic:3};
export function cost(l:Line, m:Model, cache=false, batch=false) {
  const rates = m.long && l.inputTokens > m.long.above ? m.long.rates : m;
  const price = (r:Rates, useCache:boolean) => {
    const share = useCache && r.cacheRead !== undefined ? l.cachedShare : 0;
    const miss = r.cacheWrite ?? r.input;
    const inputRate = r.input*(1-share) + share*(HIT_RATE*(r.cacheRead ?? r.input) + (1-HIT_RATE)*miss);
    return l.requests*(l.inputTokens*inputRate + l.outputTokens*r.output)/1e6;
  };
  const batchShare = batch && m.batch ? l.batchShare : 0;
  // Batch rates are explicit. Where combined cache rates are unverified, use uncached batch.
  let batchRates = m.batch;
  if (batchRates && rates !== m) {
    batchRates = {
      input: rates.input * batchRates.input / m.input,
      output: rates.output * batchRates.output / m.output,
      cacheRead: batchRates.cacheRead === undefined ? undefined : (rates.cacheRead ?? 0) * batchRates.cacheRead / (m.cacheRead ?? 1),
      cacheWrite: batchRates.cacheWrite === undefined ? undefined : (rates.cacheWrite ?? rates.input) * batchRates.cacheWrite / (m.cacheWrite ?? m.input)
    };
  }
  return (1-batchShare)*price(rates,cache) + batchShare*price(batchRates ?? rates,cache);
}
const cheapest = (l:Line, tier:number) => MODELS.filter(m=>taskTier(m.id,l.task)>=tier).sort((a,b)=>cost(l,a)-cost(l,b));
export function analyseLine(l:Line) {
  const current = MODELS.find(m=>m.id===l.model);
  if (!current) throw new Error(`Unknown model ${l.model}`);
  const need: Tier = l.quality==='frontier' ? 3 : l.quality==='cheapest' ? NEED[l.task] : Math.max(NEED[l.task],2) as Tier;
  const options = cheapest(l,need).slice(0,3);
  const base = cost(l,current);
  const pick = options[0] && cost(l,options[0])<base ? options[0] : current;
  // Apply each lever to the previous step's cost.
  const model = pick;
  let share = 0, small = current;
  let afterSwap = cost(l,pick);
  const afterDowngrade = afterSwap;
  // Frontier means every request stays frontier. Agentic requests need a separate evaluation.
  if (l.quality!=='frontier' && l.task!=='agentic' && need>1 && taskTier(model.id,l.task)>=need) {
    const s = cheapest(l,1)[0];
    if (s) {
      const routed = (1-EASY_SHARE)*afterDowngrade + EASY_SHARE*cost(l,s);
      if (routed<afterDowngrade) { share = EASY_SHARE; small = s; afterSwap = routed; }
    }
  }
  const mix = (c:boolean,b:boolean) => (1-share)*cost(l,model,c,b) + (share ? share*cost(l,small,c,b) : 0);
  const useCache = mix(true,false) < afterSwap;
  const cached = mix(useCache,false);
  const batchCost = mix(useCache,true);
  const final = Math.min(cached,batchCost);
  return { current:current.id, recommended:model.id, routedTo:share?small.id:null, base, final,
    levers:{ downgrade:base-afterDowngrade, routing:afterDowngrade-afterSwap, caching:afterSwap-cached, batch:cached-final },
    reason: (taskTier(model.id,l.task)<need ? 'The current model is below the requested tier. No cheaper qualifying model was found.' :
      model===current ? 'Keep the current model for the main workload.' : `${model.id} meets tier ${need} for ${l.task} at lower cost.`) +
      (share ? ` Route an assumed ${share*100}% of requests, the bounded easy cases, to ${small.id}.` : ''),
    options: options.map(o=>({id:o.id,tier:taskTier(o.id,l.task),input:o.input,output:o.output,monthly:cost(l,o)})) };
}
export function analyse(lines:Line[]) {
  const results = lines.map(analyseLine);
  const spend = results.reduce((s,r)=>s+r.base,0), optimised = results.reduce((s,r)=>s+r.final,0);
  return { lines:results, spend, optimised, savings:spend-optimised, annual:(spend-optimised)*12, committedExtra:optimised*COMMIT, assumptions:ASSUMPTIONS };
}
export type Report = ReturnType<typeof analyse>;
