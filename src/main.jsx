import React, {useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import { Activity, ArrowDown, ArrowLeft, ArrowRight, BadgeCheck, Boxes, Check, CheckCircle2, ChevronDown, ChevronRight, CircleAlert, Code2, FileCode2, FolderGit2, GitBranch, Layers3, Lock, LockOpen, Play, RefreshCcw, ScanLine, Shield, ShieldAlert, ShieldCheck, Sparkles, Terminal, X, Zap } from 'lucide-react';
import Fibres from './Fibres';
import './style.css';

const demos = ['Refactor login API to return user.id instead of userId','Add console debug log inside login handler'];
async function api(path, body) {
  const res=await fetch('/api/'+path, body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const data=await res.json(); if(!res.ok) throw new Error(data.error||'Request failed'); return data;
}
function Brand(){return <span className="brand"><svg viewBox="0 0 36 32" aria-hidden="true"><defs><linearGradient id="gold" x2="1" y2="1"><stop stopColor="#f7e6c4"/><stop offset="1" stopColor="#b68136"/></linearGradient></defs><path fill="url(#gold)" d="M10 3h8L8 29H0zM22 3h8L20 29h-8zM34 3h2L26 29h-4z"/></svg><b>CodeZero</b><small>Code0</small></span>}
function App(){
  const [state,setState]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  const [prompt,setPrompt]=useState(demos[0]),[tab,setTab]=useState('graph'),[selected,setSelected]=useState('backend-api/authController.ts');
  const [closed,setClosed]=useState({}),[view,setView]=useState('workspace'),[modal,setModal]=useState(null),[logsOpen,setLogsOpen]=useState(false),[story,setStory]=useState(0);
  useEffect(()=>{api('workspace').then(setState).catch(e=>setError(e.message));},[]);
  useEffect(()=>{if(view!=='overview')return;const fn=()=>setStory(Math.min(3,window.scrollY/Math.max(1,innerHeight)));window.addEventListener('scroll',fn);return()=>window.removeEventListener('scroll',fn);},[view]);
  async function action(path,body={},scan=false){
    setBusy(true);setError('');
    try { if(scan) await new Promise(r=>setTimeout(r,1000));const next=await api(path,body);setState(s=>({...s,...next}));return true; }
    catch(e){setError(e.message);return false;} finally{setBusy(false);}
  }
  function navigate(v){setView(v);window.scrollTo(0,0);}
  async function reset(){if(await action('reset')){setPrompt(demos[0]);setTab('graph');setSelected('backend-api/authController.ts');setModal(null);}}
  async function resolve(resolution,confirmed=false){
    if(state.plan?.locked&&!confirmed){setModal({type:'resolve',resolution});return;}
    if(await action('resolve',{resolution,confirmed})){setModal(null);}
  }
  const plan=state?.plan, breaking=plan?.kind==='breaking', resolved=breaking&&plan.status!=='blocked', patched=resolved&&['expand','adapter'].includes(plan.resolution);
  const file=state?.files?.find(f=>f.path===selected);
  const status=!plan?'Awaiting plan':plan.status==='executed'?'Executed':patched?'Patched in Plan':breaking?'Breaking contract':'Safe to execute';
  return <>
    {view==='overview'? <div className="overview">
      <div className="stage"><Fibres story={story}/><div className="stage-shade"/>
        <header className="overview-nav"><Brand/><button onClick={()=>navigate('workspace')}>Open workspace <ArrowRight size={16}/></button></header>
        <div className="story-copy"><div className="eyebrow"><span className="ring"/> CODEZERO WORKSPACE</div>
          <h1>{story<.8?<>Understand every<br/>code change.</>:story<1.8?<>See the impact<br/>across repositories.</>:<>Review before<br/>you execute.</>}</h1>
          <p>{story<.8?'Explore contract changes and their downstream effects before an AI coding agent edits your project.':story<1.8?'Trace the producer and its consumers through an interactive dependency graph.':'Expand the plan, preserve compatibility, or explicitly approve an override.'}</p>
          <button className="gold-button" onClick={()=>navigate('workspace')}>Open workspace <ArrowRight size={17}/></button>
        </div><div className="story-hint"><ArrowDown size={15}/> Scroll to explore</div>
      </div><div className="scroll-track"/>
    </div>: <div className="ide">
      <header className="topbar"><Brand/><span className="top-divider"/><span className="workspace-label"><Boxes size={16}/> Guardrails workspace</span>
        <div className="top-actions"><button className="quiet" onClick={()=>navigate('overview')}><Sparkles size={15}/> Product tour</button><button className="outline" onClick={reset} disabled={busy}><RefreshCcw size={15}/> Reset Simulation</button></div>
      </header>
      <div className="ide-body">
        <aside className="explorer">
          <div className="explorer-title"><FolderGit2 size={17}/> EXPLORER</div>
          <div className="section-label">CONNECTED REPOSITORIES</div>
          {['backend-api','frontend-web','mobile-app'].map(repo=><div className="repo" key={repo}>
            <button className="repo-head" onClick={()=>setClosed(c=>({...c,[repo]:!c[repo]}))}>{closed[repo]?<ChevronRight size={14}/>:<ChevronDown size={14}/>}<FolderGit2 size={16}/>{repo}</button>
            {!closed[repo]&&state?.files.filter(f=>f.repo===repo).map(f=><div className={'file-row '+(selected===f.path?'selected':'')} key={f.path}>
              <button className="file-select" onClick={()=>{setSelected(f.path);setTab('diff');}}><FileCode2 size={15}/><span>{f.name}</span></button>
              {f.lockable&&<button className={'lock '+(state.locks[f.path]?'locked':'')} title={(state.locks[f.path]?'Unlock ':'Lock ')+f.name} onClick={()=>action('locks',{path:f.path,locked:!state.locks[f.path]})} disabled={busy}>{state.locks[f.path]?<Lock size={14}/>:<LockOpen size={14}/>}</button>}
            </div>)}
          </div>)}
          <div className="explorer-foot"><GitBranch size={15}/> 3 repositories linked <i/></div>
        </aside>
        <main className="canvas-area">
          <div className="tabs"><button className={tab==='graph'?'active':''} onClick={()=>setTab('graph')}><Boxes size={16}/> Cross-Repo Blast Graph</button><button className={tab==='diff'?'active':''} onClick={()=>setTab('diff')}><Code2 size={16}/> Contract Diff & Execution Plan</button></div>
          {tab==='graph'?<div className="graph-canvas">
            <div className="graph-glow"><Fibres story={breaking?1:0}/></div>
            <div className="canvas-heading"><div className="eyebrow"><span className="ring"/> DEPENDENCY ANALYSIS</div><h1>Cross-Repo Blast Graph</h1><p>Trace contract changes across connected repositories.</p></div>
            <div className={'radius-pill '+(breaking&&!patched?'high':patched||plan?.kind==='safe'?'safe':'')}><span className="dot"/>{breaking&&!patched?'Blast Radius: HIGH · 3 consumers affected across 2 repos':patched?'Consumers covered in plan':plan?.kind==='safe'?'Blast Radius: LOW · 0 downstream breaks':'Graph ready · 3 connected repositories'}</div>
            <Graph plan={plan} selected={selected} onSelect={p=>{setSelected(p);setTab('diff');}}/>
            <div className="legend"><span><i className="producer-dot"/> Producer</span><span><i className="consumer-dot"/> Consumer</span><span><i className={breaking&&!patched?'danger-dot':'muted-dot'}/> {breaking&&!patched?'Breaking dependency':'Dependency'}</span></div>
          </div>:<div className="diff-view">
            <div className="eyebrow"><span className="ring"/> CONTRACT REVIEW</div><h1>Contract Diff & Execution Plan</h1>
            <div className="code-title"><FileCode2 size={16}/> {file?.path||selected}</div>
            <div className="diff-grid"><div><label>Current</label><pre>{file?.code}</pre></div><div><label>Proposed</label><pre>{proposed(file,plan)}</pre></div></div>
            <h3>Execution scope</h3><p>{!plan?'Generate a plan to inspect the proposed changes.':patched&&plan.resolution==='expand'?'Producer, schema and all three consumers are included.':plan.resolution==='adapter'?'Producer and schema retain the deprecated userId alias.':breaking?'The login producer changes its response contract.':'Only the login handler changes.'}</p>
            {breaking&&<div className="affected-list">{plan.affected.map(f=><button key={f.path} onClick={()=>setSelected(f.path)}><FileCode2 size={15}/>{f.path}:{f.line}<ChevronRight size={15}/></button>)}</div>}
          </div>}
          <div className="log-panel"><button onClick={()=>setLogsOpen(!logsOpen)}><Terminal size={16}/> Execution log <span>{state?.logs.length||0}</span><ChevronDown size={15} className={logsOpen?'rotate':''}/></button>
            {logsOpen&&<div className="log-content">{state?.logs.length?state.logs.map(l=><p key={l.id}><Check size={14}/> {new Date(l.at).toLocaleTimeString()} · {l.message}</p>):<p>No plans executed yet.</p>}</div>}
          </div>
        </main>
        <aside className="agent">
          <div className="agent-header"><span className="agent-icon"><Sparkles size={19}/></span><div><b>CodeZero Agent</b><small>Guardrail Engine</small></div><ShieldCheck size={18} className="agent-shield"/></div>
          <div className="agent-content">
            <div className="section-label">EDIT INSTRUCTION</div>
            <textarea aria-label="Edit instruction" value={prompt} maxLength={1000} onChange={e=>setPrompt(e.target.value)}/>
            <div className="chips">{demos.map((d,i)=><button key={d} onClick={()=>setPrompt(d)}><i className={i?'safe-dot':'danger-dot'}/>{i?'Safe demo':'Breaking demo'}</button>)}</div>
            <button className="gold-button generate" disabled={busy||!prompt.trim()||!state} onClick={()=>action('plan',{prompt},true)}>{busy?<ScanLine className="spin" size={17}/>:<Sparkles size={17}/>} {busy?'Analyzing AST & Cross-Repo Contracts...':'Generate Plan'}</button>
            {error&&<div className="error"><CircleAlert size={16}/>{error}</div>}
            <div className="panel-divider"/><div className="section-label">PRE-EXECUTION GUARDRAIL</div>
            {!plan?<div className="empty-card"><Shield size={24}/><b>Ready for analysis</b><p>Generate a plan to check its impact on connected contracts.</p></div>:
            breaking&&!resolved?<div className="intervention">
              <div className="risk-badge"><ShieldAlert size={14}/> BREAKING · Severity 9/10</div>
              <h2>Breaking Contract Detected</h2>
              <p>Renaming <code>userId</code> in <code>backend-api/authController.ts</code> breaks 3 downstream consumers in <code>frontend-web</code> and <code>mobile-app</code>.</p>
              <div className="affected-list">{plan.affected.map(f=><button key={f.path} onClick={()=>{setSelected(f.path);setTab('diff');}}><FileCode2 size={14}/><span>{f.path.split('/')[1]}:{f.line}</span><ChevronRight size={14}/></button>)}</div>
              <div className="resolutions"><button className="gold-button" disabled={busy} onClick={()=>resolve('expand')}><Layers3 size={16}/> Auto-Expand Plan to Fix Consumers</button>
                <button className="outline" disabled={busy} onClick={()=>resolve('adapter')}><ShieldCheck size={16}/> Add Backward-Compatible Adapter</button>
                <button className="quiet override" disabled={busy} onClick={()=>setModal({type:'resolve',resolution:'override'})}>Override & Proceed Anyway <ArrowRight size={14}/></button></div>
            </div>:<div className={plan.resolution==='override'?'intervention':'safe-card'}><div className="safe-heading"><ShieldCheck size={19}/><b>{plan.status==='executed'?'Plan executed':plan.resolution==='override'?'Override approved':patched?'Contract protected in plan':'Safe to Execute'}</b></div>
              <p>{plan.status==='executed'?'Simulation completed. Review the execution log.':patched?(plan.resolution==='expand'?'All three consumers are included in the expanded plan.':'The deprecated userId alias is preserved.'):breaking?'Override approved. This plan can break downstream consumers.':'Low Risk — 0 Downstream Breaks'}</p>
              {plan.status!=='executed'&&<button className="gold-button" onClick={async()=>{if(await action('execute'))setLogsOpen(true);}} disabled={busy}><Play size={15}/> {patched&&plan.resolution==='expand'?'Execute Atomic Multi-Repo Plan':'Execute Plan'}</button>}
              {plan.status==='executed'&&<button className="outline" onClick={()=>setLogsOpen(true)}><Terminal size={15}/> View execution log</button>}
            </div>}
            <div className="agent-note"><Shield size={14}/> Local simulation · no repository files changed</div>
          </div>
        </aside>
      </div>
      <footer className="statusbar"><span><GitBranch size={13}/> main</span><span><CheckCircle2 size={13}/> {state?'Graph indexed':'Connecting'}</span><span className="status-right"><i/> {status}</span></footer>
    </div>}
    {modal&&<div className="modal-backdrop" onMouseDown={()=>setModal(null)}><div role="dialog" aria-modal="true" aria-labelledby="dialog-title" className="modal" onMouseDown={e=>e.stopPropagation()}>
      <button className="close" aria-label="Close dialog" onClick={()=>setModal(null)}><X size={18}/></button>
      <ShieldAlert size={26} className="gold-text"/><h2 id="dialog-title">{modal.resolution==='override'?'Confirm breaking change':'Approve protected contract change'}</h2>
      <p>{plan?.locked?'A contract is locked. This action requires your explicit approval. ':''}{modal.resolution==='override'?'Proceeding may leave all three consumers broken.':'The selected resolution will update the plan for this protected contract.'}</p>
      <div className="modal-actions"><button className="outline" onClick={()=>setModal(null)}>Cancel</button><button className="gold-button" disabled={busy} onClick={()=>resolve(modal.resolution,true)}>Confirm approval</button></div>
    </div></div>}
  </>;
}
function proposed(file,plan){
  if(!file)return '';
  if(!plan)return file.code;
  if(plan.kind==='safe')return file.name==='authController.ts'?file.code.replace('  const token','  console.debug("Login handler invoked");\n  const token'):file.code;
  const alias=plan.resolution==='adapter';
  if(file.name==='authController.ts')return file.code.replace('token, userId: user.id',alias?'token, user: { id: user.id },\n    userId: user.id // deprecated':'token, user: { id: user.id }');
  if(file.name==='userSchema.ts')return file.code.replace('userId: string;',alias?'user: { id: string };\n  /** @deprecated */ userId: string;':'user: { id: string };');
  if(plan.resolution==='expand')return file.code.replaceAll('data.userId','data.user.id').replaceAll('session.userId','session.user.id');
  return file.code;
}
function Graph({plan,selected,onSelect}){
  const broken=plan?.kind==='breaking'&&plan.status==='blocked', covered=plan?.kind==='breaking'&&['expand','adapter'].includes(plan.resolution);
  const nodes=[{path:'backend-api/authController.ts',name:'authController.ts',repo:'backend-api',x:5,y:42,type:'Producer'},
    {path:'frontend-web/AuthContext.tsx',name:'AuthContext.tsx',repo:'frontend-web',x:62,y:13,type:'Consumer'},
    {path:'frontend-web/ProfileCard.tsx',name:'ProfileCard.tsx',repo:'frontend-web',x:62,y:43,type:'Consumer'},
    {path:'mobile-app/useSession.ts',name:'useSession.ts',repo:'mobile-app',x:62,y:73,type:'Consumer'}];
  return <div className="graph-board">
    <svg className="edges" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><marker id="arr" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0 0L5 2.5L0 5Z" fill={broken?'#ef4444':covered?'#10b981':'#98753e'}/></marker></defs>
      {[24,54,84].map(y=><path key={y} d={`M 36 53 C 47 53, 46 ${y}, 61 ${y}`} className={broken?'edge broken':covered?'edge covered':'edge'} markerEnd="url(#arr)"/>)}</svg>
    {nodes.map((n,i)=><button key={n.path} className={'graph-node '+(i===0?'producer':'')+(i>0&&broken?' broken-node':'')+(i>0&&covered?' covered-node':'')} style={{left:n.x+'%',top:n.y+'%'}} onClick={()=>onSelect(n.path)}>
      <div className="node-top"><span className="node-icon"><FileCode2 size={17}/></span><span>{n.type}</span>{i>0&&broken&&<CircleAlert size={15} className="red-text"/>}{i>0&&covered&&<CheckCircle2 size={15} className="green-text"/>}</div>
      <b>{n.name}</b><small><FolderGit2 size={12}/> {n.repo}</small>
      {i>0&&covered&&<em>Patched in Plan</em>}
    </button>)}
  </div>;
}
createRoot(document.getElementById('root')).render(<App/>);
