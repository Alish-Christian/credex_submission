export const VERIFIED = false; // Set true only after the user reviews PRICING_SOURCES.md.
export type Tier = 1 | 2 | 3;
export interface Rates {
  input: number;
  output: number;
  cacheRead?: number;
  cacheWrite?: number;
}
export interface Model extends Rates {
  id: string;
  provider: string;
  tier: Tier;
  batch?: Rates;
  long?: { above: number; rates: Rates };
}
const half = (input:number, output:number, cacheRead?:number, cacheWrite?:number):Rates =>
  ({ input:input/2, output:output/2, cacheRead:cacheRead === undefined ? undefined : cacheRead/2,
     cacheWrite:cacheWrite === undefined ? undefined : cacheWrite/2 });
const openai = (id:string,tier:Tier,input:number,output:number,read:number):Model => ({
  id, provider:'OpenAI', tier, input, output, cacheRead:read, cacheWrite:input*1.25,
  batch:half(input,output,read,input*1.25),
  long:{above:272000,rates:{input:input*2,output:output*1.5,cacheRead:read*2,cacheWrite:input*2.5}}
});
const claude = (id:string,tier:Tier,input:number,output:number,read:number):Model => ({
  id,provider:'Anthropic',tier,input,output,cacheRead:read,cacheWrite:input*1.25,
  batch:half(input,output,read,input*1.25)
});
const google = (id:string,tier:Tier,input:number,output:number,read:number):Model => ({
  id,provider:'Google',tier,input,output,cacheRead:read,batch:half(input,output,read)
});
const mistral = (id:string,tier:Tier,input:number,output:number,read:number):Model => ({
  id,provider:'Mistral',tier,input,output,cacheRead:read,batch:half(input,output)
});
export const MODELS:Model[] = [
  openai('gpt-6.3-astra',3,8,40,0.4),
  openai('gpt-6.1-terra',2,1,5,0.05),
  openai('gpt-6-luna',1,0.1,0.5,0.01),
  claude('claude-fable-5-2',3,8,40,0.2),
  claude('claude-sonnet-5-6',2,2,10,0.1),
  {...claude('claude-haiku-5-5',1,0.1,0.5,0.01),
    long:{above:100000,rates:{input:0.5,output:2.5,cacheRead:0.05,cacheWrite:0.625}}},
  google('gemini-4-carbon',3,4,20,0.2),
  google('gemini-4-hydrogen',2,1.5,7.5,0.075),
  google('gemini-3.5-flash-lite',1,0.3,2.5,0.03),
  mistral('mistral-large-4',3,0.7,2.1,0.07),
  mistral('mistral-small-4',2,0.15,0.6,0.015),
  mistral('ministral-3-3b',1,0.1,0.1,0.01),
  // DeepSeek publishes only two distinct direct API models. Peak rates are conservative.
  {id:'deepseek-v4-pro',provider:'DeepSeek',tier:3,input:1.32,output:3.96,cacheRead:0.044},
  {id:'deepseek-flash',provider:'DeepSeek',tier:1,input:0.3,output:1.2,cacheRead:0.006},
  {id:'together-kimi-k3.1-pro',provider:'Together',tier:3,input:2,output:10,cacheRead:0.2,
    batch:{input:2,output:10,cacheRead:0.2}},
  {id:'together-muse-glimmer-30b',provider:'Together',tier:2,input:0.35,output:1.5,cacheRead:0.04},
  {id:'together-qwen3.5-9b',provider:'Together',tier:1,input:0.17,output:0.25}
];
