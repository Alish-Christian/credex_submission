import { useEffect, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { MODELS, VERIFIED } from '../shared/pricing';
import { TASKS, QUALITY, type Line } from '../shared/schema';
import type { Report } from '../shared/engine';
import { clearInference, resultAction } from '../shared/results';
import './style.css';

type Row = Line & { inferred?:string[] };
const blank: Row = { model:MODELS[0]!.id, requests:40000, inputTokens:2000, outputTokens:400, task:'chat', quality:'good', cachedShare:0.5, batchShare:0 };
const usd = (n:number) => '$'+n.toLocaleString('en-US',{maximumFractionDigits:0});
async function api<T>(url:string, body?:unknown):Promise<T> {
  const r = await fetch(url, body ? { method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify(body) } : undefined);
  const j = await r.json().catch(()=>({}));
  if (!r.ok) throw new Error(j.error ?? 'Request failed. Try again.');
  return j as T;
}
const saved = ():Row[] => { try { const v = JSON.parse(localStorage.getItem('rows')!); return v?.length ? v : [blank]; } catch { return [blank]; } };
const LABELS = { requests:'Requests per month', inputTokens:'Input tokens per request', outputTokens:'Output tokens per request', cachedShare:'Repeated prefix (0 to 1)', batchShare:'Can wait 24h (0 to 1)' } as const;

function Workload() {
  const [rows,setRows] = useState<Row[]>(saved);
  const [text,setText] = useState(''), [msg,setMsg] = useState(''), [busy,setBusy] = useState(false);
  useEffect(()=>{ try { localStorage.setItem('rows',JSON.stringify(rows)); } catch { /* storage blocked */ } },[rows]);
  const set = (i:number, k:keyof Line, v:string|number) => setRows(rows.map((r,j)=>j===i?{...r,[k]:v,inferred:clearInference(r.inferred,k)}:r));
  const run = async (f:()=>Promise<void>) => { setBusy(true); setMsg(''); try { await f(); } catch(e) { setMsg((e as Error).message); } setBusy(false); };
  const pick = (i:number,k:'model'|'task'|'quality',label:string,opts:readonly string[]) =>
    <label>{label}{rows[i]!.inferred?.includes(k)&&<em> inferred</em>}<select value={rows[i]![k]} onChange={e=>set(i,k,e.target.value)}>{opts.map(o=><option key={o}>{o}</option>)}</select></label>;
  return <>
    <div className="hero"><p className="eyebrow">LLM cost optimizer</p>
      <h1>See what your LLM bill could be</h1>
      <p className="intro">Compare models, caching and batch pricing for your workload. Get a shareable estimate without signing in.</p>
    </div>
    <section className="panel intake"><h2>Describe your workload</h2>
    <p className="muted">Start in your own words, or enter the numbers below.</p>
    <label>Describe your workload<textarea maxLength={2000} value={text} onChange={e=>setText(e.target.value)} placeholder="We run a support bot, about 40k chats a month, long system prompt…"/></label>
    <button className="secondary" disabled={busy||text.length<10} onClick={()=>run(async()=>{ const x = await api<{lines:Row[];notice?:string}>('/api/intake',{text}); setRows(x.lines); setMsg(x.notice??''); })}>Fill in the form</button>
    <p role="status">{msg}</p>
    </section>
    <div className="workloads"><h2>Workload details</h2><p className="muted">Review every value before calculating your estimate.</p>
    {rows.map((r,i)=><fieldset key={i}><legend>Workload {i+1}</legend>
      <div className="fields">
      {pick(i,'model','Current model',MODELS.map(m=>m.id))}{pick(i,'task','Task',TASKS)}{pick(i,'quality','Quality needed',QUALITY)}
      {(Object.keys(LABELS) as (keyof typeof LABELS)[]).map(k=><label key={k}>{LABELS[k]}{r.inferred?.includes(k)&&<em> inferred</em>}<input type="number" min="0" step={k.endsWith('Share')?0.05:1} value={r[k]} onChange={e=>set(i,k,Number(e.target.value))}/></label>)}
      </div>
      {rows.length>1&&<button className="secondary" onClick={()=>setRows(rows.filter((_,j)=>j!==i))}>Remove workload</button>}
    </fieldset>)}
    <div className="actions"><button className="secondary" disabled={rows.length>=10} onClick={()=>setRows([...rows,blank])}>Add workload</button>
    <button disabled={busy} onClick={()=>run(async()=>{ const {id} = await api<{id:string}>('/api/reports',{lines:rows}); location.assign(`/r/${id}`); })}>Show my savings</button></div></div>
  </>;
}

function Results({id}:{id:string}) {
  const [r,setR] = useState<Report>(), [msg,setMsg] = useState('');
  useEffect(()=>{ api<Report>(`/api/reports/${id}`).then(setR).catch(e=>setMsg(e.message)); },[id]);
  if (!r) return <p role="status">{msg||'Loading report…'}</p>;
  const levers = (['downgrade','routing','caching','batch'] as const).map(k=>[k,r.lines.reduce((s,l)=>s+l.levers[k],0)] as const);
  const action = resultAction(r.savings);
  const low = action==='efficient';
  const submit = async (e:FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = new FormData(e.currentTarget);
    try { const x = await api<{emailed:boolean}>('/api/leads',{...Object.fromEntries(f), reportId:id, wantsCall:f.has('wantsCall'), priceAlerts:low}); setMsg(x.emailed?'Saved. Check your email.':'Saved. Email delivery was unavailable.'); }
    catch(err) { setMsg((err as Error).message); } };
  return <>
    <p className="eyebrow">Savings report</p>
    <h1>{low?'Your setup is already efficient':`Save ${usd(r.annual)} a year`}</h1>
    <div className="metrics"><div><span>Current monthly spend</span><strong>{usd(r.spend)}</strong></div>
      <div><span>Optimised monthly spend</span><strong>{usd(r.optimised)}</strong></div>
      <div><span>Annual savings</span><strong>{usd(r.annual)}</strong></div></div>
    {action==='meterline'&&<aside><strong>Capture more with Meterline.</strong> Committed capacity at an assumed 20% off list would save another {usd(r.committedExtra)}/month.</aside>}
    <h2>Where the savings come from</h2>
    <details open><summary>Calculation order and assumptions</summary><ol>
      {r.assumptions.map(a=><li key={a}>{a.replace(/^\d+\. /,'')}</li>)}
    </ol><p>Each saving is measured from the preceding step. Actual quality and cache hits require validation.</p></details>
    {levers.map(([k,v])=><div className="lever" key={k}><span>{k}: {usd(v)}/month</span><meter min={0} max={r.savings||1} value={Math.max(v,0)} aria-label={k}/></div>)}
    {r.lines.map((l,i)=><section className="panel" key={i}><h2>{l.current} to {l.routedTo?`${l.recommended} + ${l.routedTo}`:l.recommended}</h2>
      <p>{usd(l.base)} to {usd(l.final)} per month. {l.reason}</p>
      <div className="scroll" tabIndex={0} role="region" aria-label={`Workload ${i+1} model options`}><table><thead><tr><th scope="col">Option</th><th scope="col">Tier</th><th scope="col">$/1M in, out</th><th scope="col">Monthly</th></tr></thead><tbody>
        {l.options.map(o=><tr key={o.id}><td>{o.id}</td><td>{o.tier}</td><td>{o.input}, {o.output}</td><td>{usd(o.monthly)}</td></tr>)}</tbody></table></div></section>)}
    <form className="panel" onSubmit={submit}><h2>{low?'Tell me when prices drop for my stack':'Email me this report'}</h2>
      <label>Email<input name="email" type="email" required/></label><label>Company (optional)<input name="company"/></label><label>Role (optional)<input name="role"/></label>
      <label>Monthly LLM spend (optional)<select name="spend"><option value="">Choose</option><option>Under $500</option><option>$500 to $5,000</option><option>Over $5,000</option></select></label>
      {action==='meterline'&&<label><input type="checkbox" name="wantsCall"/> I’d like a call with Meterline</label>}
      <button>{low?'Sign up for price alerts':'Save report'}</button><p role="status">{msg}</p></form>
    <a href="/">Analyse another workload</a>
  </>;
}
const id = location.pathname.match(/^\/r\/([\w-]+)$/)?.[1];
createRoot(document.getElementById('root')!).render(<>
  <a className="skip" href="#main">Skip to content</a>
  <header className="site-header"><div className="header-inner"><a className="brand" href="/"><span className="brand-icon" aria-hidden="true">T</span>Tokentrim</a><span className="header-caption">LLM cost tools</span></div></header>
  <main id="main">{!VERIFIED&&<p className="notice">Pricing requires review. Estimates are provisional.</p>}{id?<Results id={id}/>:<Workload/>}</main>
  <footer>Tokentrim · Estimates for LLM teams</footer>
</>);
