import { describe, it, expect } from 'vitest';
import { analyseLine, cost } from '../shared/engine';
import { MODELS } from '../shared/pricing';
import { parseIntake, type Line } from '../shared/schema';
import { TASKS } from '../shared/schema';
import { taskTier } from '../shared/quality';
import { normalizeDatabaseUrl } from '../server/database';
import { fallbackIntake } from '../server/intake-fallback';
const l:Line = { model:'gpt-6.3-astra', requests:100000, inputTokens:2000, outputTokens:500, task:'chat', quality:'good', cachedShare:0.5, batchShare:0.5 };
const m = {id:'fixture',provider:'test',tier:3 as const,input:5,output:20,cacheRead:0.5,cacheWrite:5,batch:{input:2.5,output:10,cacheRead:0.25,cacheWrite:2.5}}, ids = MODELS.map(x=>x.id);
const json = (x:object) => JSON.stringify({lines:[{...l,inferred:[],...x}]});
describe('database configuration', () => {
  it('percent-encodes reserved characters in database credentials', () => {
    expect(normalizeDatabaseUrl('postgresql://owner:p#ss@host/db')).toBe('postgresql://owner:p%23ss@host/db');
  });
  it('does not change a valid encoded database URL', () => {
    expect(normalizeDatabaseUrl('postgresql://owner:p%23ss@host/db?sslmode=require')).toBe('postgresql://owner:p%23ss@host/db?sslmode=require');
  });
});
describe('intake fallback', () => {
  it('extracts common workload numbers', () => {
    const line = fallbackIntake('A support chatbot with 40000 chats, 2000 input tokens and 400 output tokens')[0]!;
    expect(line.requests).toBe(40000);
    expect(line.inputTokens).toBe(2000);
    expect(line.outputTokens).toBe(400);
    expect(line.task).toBe('chat');
  });
});
describe('engine', () => {
  it('computes list cost', () => expect(cost(l,m)).toBeCloseTo(2000));
  it('does not double-count levers', () => { const r = analyseLine(l); expect(Object.values(r.levers).reduce((a,b)=>a+b)).toBeCloseTo(r.base-r.final); });
  it('applies batch only to the waiting share', () => expect(cost(l,m,false,true)).toBeCloseTo(1500));
  it('keeps frontier requests on frontier models', () => {
    const r = analyseLine({...l,quality:'frontier'});
    expect(r.routedTo).toBeNull();
    expect(r.levers.routing).toBe(0);
  });
  it('routes bounded easy traffic after a downgrade', () => {
    const r = analyseLine({...l,task:'code',quality:'good'});
    expect(r.levers.downgrade).toBeGreaterThan(0);
    expect(r.levers.routing).toBeGreaterThan(0);
    expect(Object.values(r.levers).reduce((a,b)=>a+b)).toBeCloseTo(r.base-r.final);
  });
  it('does not route agentic workloads without an evaluation', () => {
    expect(analyseLine({...l,task:'agentic'}).routedTo).toBeNull();
  });
  it('keeps every lever nonnegative across catalog and quality combinations', () => {
    for (const model of MODELS) for (const task of TASKS) for (const quality of ['frontier','good','cheapest'] as const) {
      const r = analyseLine({...l,model:model.id,task,quality});
      for (const saving of Object.values(r.levers)) expect(saving).toBeGreaterThanOrEqual(-1e-8);
      expect(Object.values(r.levers).reduce((a,b)=>a+b)).toBeCloseTo(r.base-r.final);
    }
  });
  it('invents no savings for an empty workload', () => { const r = analyseLine({...l,requests:0}); expect(r.base-r.final).toBe(0); });
  it('uses long-context rates for the entire request', () => {
    const haiku = MODELS.find(x=>x.id==='claude-haiku-5-5')!;
    expect(cost({...l,requests:1,inputTokens:100001,outputTokens:0},haiku)).toBeCloseTo(0.0500005);
  });
  it('does not assume cache and batch stack when rates are unavailable', () => {
    const mistral = MODELS.find(x=>x.id==='mistral-large-4')!;
    const line = {...l,batchShare:1,cachedShare:1};
    expect(cost(line,mistral,true,true)).toBeCloseTo(cost(line,mistral,false,true));
  });
  it('does not discount unsupported batches', () => {
    const deepseek = MODELS.find(x=>x.id==='deepseek-flash')!;
    expect(cost(l,deepseek,false,true)).toBeCloseTo(cost(l,deepseek));
  });
});
describe('LLM output validation', () => {
  it('accepts valid output', () => expect(parseIntake(json({}),ids)).toHaveLength(1));
  it('accepts a Gemini JSON code fence', () => expect(parseIntake('```json\n'+json({})+'\n```',ids)).toHaveLength(1));
  it('rejects non-JSON', () => expect(()=>parseIntake('sorry',ids)).toThrow());
  it('rejects out-of-range share', () => expect(()=>parseIntake(json({batchShare:5}),ids)).toThrow());
  it('rejects unknown model', () => expect(()=>parseIntake(json({model:'x'}),ids)).toThrow());
});
describe('task quality placements', () => {
  it('covers every catalog model and task', () => {
    for (const model of MODELS) for (const task of TASKS) expect([1,2,3]).toContain(taskTier(model.id,task));
  });
  it('uses task-specific tiers for recommendations', () => {
    expect(taskTier('gpt-6-luna','classification')).toBe(2);
    expect(taskTier('gpt-6-luna','agentic')).toBe(1);
    const r = analyseLine({...l,task:'classification',quality:'good'});
    for (const option of r.options) {
      expect(option.tier).toBe(taskTier(option.id,'classification'));
      expect(option.tier).toBeGreaterThanOrEqual(2);
    }
  });
});
