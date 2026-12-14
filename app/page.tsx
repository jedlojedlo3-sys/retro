"use client";

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { ArrowDownToLine, ArrowLeft, ArrowRight, BookOpen, CalendarDays, Check, ChevronDown, ChevronRight, CircleHelp, ClipboardCheck, Clock3, Construction, FileText, HardHat, LayoutDashboard, MapPin, Menu, Route, Settings2, ShieldCheck, TrendingUp, UsersRound, X } from "lucide-react";
import { skills } from "../content/g27/project";
import { catalog, getProject, defaultProject } from "../content/catalog";
import { taskContext, type Task } from "../content/g27/tasks";
import { dayTasks, fieldBulletin, type Campaign } from "../lib/simulation";
import { schedule } from "../lib/schedule";
import { subcontractBoard, subcontractForTask } from "../lib/subcontracts";
import { clearBrowserCampaigns, exportBrowserCampaigns, loadBrowserCampaign, saveBrowserCampaign } from "../lib/browser-demo";
import { ContractBoard, ContractorBadge, ContractSummary, HighwayStrip } from "./site-visuals";

const euros = (cents: number) => new Intl.NumberFormat("sl-SI",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(cents/100);
const tabs = [
  { id:"day", text:"Dan", icon:LayoutDashboard },
  { id:"site", text:"Gradbišče", icon:Construction },
  { id:"learn", text:"Znanje", icon:BookOpen },
] as const;
type Tab = typeof tabs[number]["id"];
type Panel = "profile" | "receipt" | "mail" | "schedule" | "team" | "subcontracts" | "finance" | "documents" | null;
const dateFormat = new Intl.DateTimeFormat("sl-SI",{day:"numeric",month:"long",year:"numeric"});
function dateFor(day:number, chapter:number, project:typeof defaultProject.project) {
  const priorDays = Math.max(0, day - 1 - (chapter - 1) * 5);
  const start = new Date(`${project.starts}T12:00:00Z`);
  start.setUTCDate(start.getUTCDate() + (project.milestoneDays[chapter-1] ?? day - 1) + priorDays);
  return dateFormat.format(start);
}

export default function Game() {
  const [state,setState] = useState<Campaign|null>(null);
  const [hosted,setHosted] = useState(false);
  const [demoInBrowser,setDemoInBrowser] = useState(false);
  const [loaded,setLoaded] = useState(false);
  const [email,setEmail] = useState("");
  const [tab,setTab] = useState<Tab>("day");
  const [panel,setPanel] = useState<Panel>(null);
  const [active,setActive] = useState<Task|null>(null);
  const [hint,setHint] = useState(false);
  const [doc,setDoc] = useState("");
  const [numeric,setNumeric] = useState("");
  const [sequence,setSequence] = useState<number[]>([]);
  const [durations,setDurations] = useState<Record<string,number>>({});
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const [query,setQuery] = useState("");
  const [notes,setNotes] = useState("");
  const [menu,setMenu] = useState(false);
  const [authMode,setAuthMode] = useState("login");
  const [danger,setDanger] = useState<"reset"|"delete"|null>(null);
  const taskHeader = useRef<HTMLHeadingElement>(null);
  const receipt = useRef<string|null>(null);

  const {project,people,documents,tasks,chapters,phasePlan,subcontractors} = (state && getProject(state.projectId,state.version)) || defaultProject;

  function campaignUrl() {
    const key = new URLSearchParams(location.search).get("projekt");
    return key ? `/api/campaign?projekt=${encodeURIComponent(key)}` : "/api/campaign";
  }

  async function refresh() {
    try {
      const result = await fetch(campaignUrl(),{cache:"no-store"});
      if (!result.ok) throw Error();
      const data = await result.json();
      const campaign = data.browserDemo ? await loadBrowserCampaign(new URLSearchParams(location.search).get("projekt") ?? defaultProject.project.id) : data.state;
      setState(campaign); setHosted(data.hosted); setDemoInBrowser(Boolean(data.browserDemo)); setEmail(data.email ?? ""); setNotes(campaign?.notes ?? ""); setLoaded(true);
    } catch {setMessage("Kampanje trenutno ni bilo mogoče naložiti."); setLoaded(true);}
  }
  useEffect(()=>{
    void refresh();
    if (new URLSearchParams(location.search).has("nastavi-geslo")) setAuthMode("update");
  },[]);

  function switchTab(value:Tab) {
    setTab(value);setActive(null);setPanel(null);setDoc("");setMenu(false);setMessage("");
    window.scrollTo({top:0});
  }
  function openPanel(value:Panel) {
    setPanel(value);setActive(null);setDoc("");setMenu(false);setMessage("");window.scrollTo({top:0});
  }
  function selectTask(task:Task) {
    setSequence([...(state?.draft[task.id]??"")].map(Number));
    setActive(task);setHint(false);setDoc("");setPanel(null);setNumeric(state?.draft[task.id] ?? "");setMessage("");
    requestAnimationFrame(()=>taskHeader.current?.focus());
    window.scrollTo({top:0});
  }
  async function act(type:string,extra:Record<string,string> = {}) {
    if (!state || busy) return false;
    setBusy(true);setMessage("");
    try {
      const action = {type,revision:state.revision,...extra};
      const response = demoInBrowser ? null : await fetch(campaignUrl(),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(action)});
      const data = response ? await response.json() : await saveBrowserCampaign(state.projectId,action);
      if (data.state) setState(data.state);
      if (data.error || response?.ok === false) {setMessage(data.error ?? "Osvežili smo stanje iz druge naprave. Poskusi znova.");return false;}
      if (type === "close") {receipt.current=null;openPanel("receipt");}
      if (type === "reset") {setDanger(null);setNotes("");switchTab("day");}
      return true;
    } catch {setMessage("Povezava je prekinjena. Poskusi znova.");return false;}
    finally {setBusy(false);}
  }
  function closeDay() {
    receipt.current ??= typeof crypto.randomUUID === "function" ? crypto.randomUUID() : String(Date.now());
    void act("close",{receipt:receipt.current});
  }
  async function account(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);setMessage("");
    try {
      const r=await fetch("/api/account",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({mode:authMode,email:String(form.get("email")??""),password:String(form.get("password")??"")})});
      const data=await r.json();setMessage(data.error ?? data.notice ?? "");
      if (data.ok) {setAuthMode("login");history.replaceState(null,"","/");await refresh();}
    } catch {setMessage("Povezava z računom je prekinjena.");}
    finally {setBusy(false);}
  }

  if (!loaded || !state || authMode==="update") return <main className="auth-page">
    <div className="brand auth-brand"><span className="brand-icon"><Construction size={23}/></span><span>VODJA<br/>GRADBIŠČA</span></div>
    {!loaded ? <p>Nalaganje gradbišča …</p> : (hosted || authMode==="update") ? <section className="card auth-card">
      <h1>{authMode==="signup" ? "Ustvari račun" : authMode==="recovery" ? "Obnovitev gesla" : authMode==="update" ? "Nastavi novo geslo" : "Prijava v G‑27"}</h1>
      <form className="form" onSubmit={account}>
        {authMode!=="update" && <label>E-pošta<input name="email" type="email" required autoComplete="email"/></label>}
        {authMode!=="recovery" && <label>Geslo<input name="password" type="password" minLength={authMode==="login"?1:10} required autoComplete={authMode==="login"?"current-password":"new-password"}/></label>}
        <button className="primary" disabled={busy}>{authMode==="signup" ? "Registriraj se" : authMode==="recovery" ? "Pošlji povezavo" : authMode==="update" ? "Shrani geslo" : "Prijavi se"}</button>
      </form>
      {authMode!=="update" && <div className="link-row">
        <button className="text-button" onClick={()=>setAuthMode(authMode==="signup"?"login":"signup")}>{authMode==="signup"?"Nazaj na prijavo":"Ustvari račun"}</button>
        <button className="text-button" onClick={()=>setAuthMode(authMode==="recovery"?"login":"recovery")}>{authMode==="recovery"?"Nazaj na prijavo":"Pozabljeno geslo"}</button>
      </div>}
      {message && <p role="status">{message}</p>}
    </section> : <p role="alert">{message} <button className="text-button" onClick={refresh}>Poskusi znova</button></p>}
  </main>;

  const today=dayTasks(state);
  const scopes=subcontractBoard(state,subcontractors);
  const activeContract=active && subcontractForTask(active.id,subcontractors);
  const opened=state.flags.odprtje && state.decisions.some(decision=>decision.id==="G27-15-8"&&decision.correct);
  const chapter=today[0]?.chapter ?? tasks.at(-1)?.chapter ?? 1;
  const progress=state.decisions.length / tasks.length;
  const modeledPlan = schedule(phasePlan,durations);
  const baseline = schedule(phasePlan);
  const drafted=today.filter(t=>state.draft[t.id]!==undefined).length;
  const date=dateFor(state.day,chapter,project);
  const entry=documents.find(d=>d.id===doc);
  const recent=state.decisions.filter(d=>d.day===state.day-1);
  const recentChapter=tasks.find(t=>t.id===recent[0]?.id)?.chapter;
  const chapterSummary=recentChapter && (recentChapter!==chapter || !today.length)
    ? state.decisions.filter(d=>tasks.find(t=>t.id===d.id)?.chapter===recentChapter)
    : [];
  const completed=state.offset===tasks.length;
  const second=active?.id===today[1]?.id;
  const order=active && (Number(active.id.split("-").pop()) % 2===0 ? [1,0,2] : [0,1,2]);
  const appTitle=panel==="receipt"?"Zaključek dneva":panel==="profile"?"Moj profil":panel==="mail"?"Pošta":panel==="schedule"?"Terminski plan":panel==="team"?"Ekipa":panel==="subcontracts"?"Podizvajalci":panel==="finance"?"Finance":panel==="documents"?"Dokumenti":active?"Dnevno opravilo":tab==="site"?"Gradbišče":tab==="learn"?"Znanje":"Današnji pregled";

  return <div className="shell">
    <aside className={"sidebar "+(menu?"menu-open":"")}>
      <button className="brand" onClick={()=>switchTab("day")}><span className="brand-icon"><Construction size={23}/></span><span>VODJA<br/>GRADBIŠČA</span></button>
      <div className="side-project"><span>AKTIVNI PROJEKT</span><strong>{project.id}</strong><small>{project.name}</small></div>
      <nav className="side-nav" aria-label="Glavna navigacija">
        {tabs.map(({id,text,icon:Icon})=><button key={id} className={tab===id&&!panel?"selected":""} onClick={()=>switchTab(id)}><Icon size={19}/>{id==="day"?"Nadzorna plošča":text}</button>)}
        <div className="side-rule"/>
        <button className={panel==="schedule"?"selected":""} onClick={()=>openPanel("schedule")}><CalendarDays size={19}/>Terminski plan</button>
        <button className={panel==="documents"?"selected":""} onClick={()=>openPanel("documents")}><FileText size={19}/>Dokumenti</button>
        {scopes.length>0&&<button className={panel==="subcontracts"?"selected":""} onClick={()=>openPanel("subcontracts")}><Construction size={19}/>Podizvajalci</button>}
        <button className={panel==="team"?"selected":""} onClick={()=>openPanel("team")}><UsersRound size={19}/>Ekipa</button>
      </nav>
      <button className="side-bottom" onClick={()=>openPanel("profile")}><Settings2 size={17}/> Nastavitve kampanje</button>
    </aside>
    <div className="main-shell">
      <header className="top">
        <div className="top-left">
          <button className="icon-btn menu-toggle" aria-label={menu?"Zapri meni":"Odpri meni"} onClick={()=>setMenu(!menu)}>{menu?<X size={21}/>:<Menu size={21}/>}</button>
          <span className="crumb">Projekt {project.id} <ChevronRight size={14}/></span><strong>{appTitle}</strong>
        </div>
        <div className="top-actions">
          <span className="save-label"><span/>{busy?"Shranjujem …":"Napredek shranjen"}</span>
          <button className="avatar" aria-label="Moj profil" onClick={()=>openPanel("profile")}><HardHat size={20}/></button>
        </div>
      </header>
      <main className="main">
        {message && <div className="notice" role="status">{message}</div>}
        {active && <section className="task-layout">
          <button className="back" onClick={()=>switchTab("day")}><ArrowLeft size={17}/> Načrt za danes</button>
          <div className="task-meta"><span>POGLAVJE {active.chapter} · {chapters[active.chapter-1]}</span><span>{state.offset+(second?2:1)} / {tasks.length}</span></div>
          <article className="card task-card">
            <h1 ref={taskHeader} tabIndex={-1}>{active.title}</h1>
            <div className="speaker"><span className="person-avatar">{active.person[0]}</span><div><strong>{active.person}</strong><small>{people[active.person]?.role}</small></div></div>
            {activeContract&&<div className="task-contract"><Construction size={16}/> <span>Glavni izvajalec <ArrowRight size={13}/> <strong>{activeContract.title}</strong></span></div>}
            <p className="dialogue">»{active.brief}«</p>
            {fieldBulletin(state,active)&&<p className="notice">{fieldBulletin(state,active)}</p>}
            {taskContext(active,state.flags) && <p className="notice">{taskContext(active,state.flags)}</p>}
            <div className="evidence">{active.evidence}</div>
            <div className="link-row">
              <button className="text-button" onClick={()=>setDoc(doc===active.document?"":active.document)} aria-expanded={doc===active.document}><FileText size={16}/> Projektno dokazilo</button>
              <button className="text-button" onClick={()=>setHint(!hint)} aria-expanded={hint}><CircleHelp size={16}/> Boštjanov namig</button>
            </div>
            {entry && <Document doc={entry}/>}
            {hint && <p className="hint">{active.hint}</p>}
          </article>
          <article className="card choice-card">
            <h2>{active.kind==="number"?"Vnesi izračun":active.kind==="sequence"?"Sestavi vrstni red":active.kind==="allocation"?"Razporedi vire":active.kind==="offer"?"Izberi dogovor":"Kako ukrepaš?"}</h2>
            {active.kind==="allocation" && <div className="evidence"><strong>{active.resources?.[0]}</strong><p>{active.resources?.[1]}</p><p>{active.resources?.[2]}</p></div>}
            {active.kind==="offer" ? <div className="offers" aria-label="Možni dogovori">{active.offers?.map((offer,index)=><button type="button" className={state.draft[active.id]===String(index)?"offer picked":"offer"} key={offer.title} disabled={busy} aria-pressed={state.draft[active.id]===String(index)} onClick={()=>act("draft",{id:active.id,value:String(index)})}>
              <span className="offer-head"><strong>{offer.title}</strong>{offer.amount!==undefined&&<span>{euros(offer.amount)}</span>}</span>
              <span className="offer-detail">{offer.description}</span>
              <span className="offer-action">{state.draft[active.id]===String(index)?<Check size={17}/>:<ArrowRight size={17}/>}<span>{active.options[index]}</span></span>
            </button>)}</div> : active.kind==="sequence" ? <div className="sequence">
              <p>Dotakni se korakov v vrstnem redu izvedbe.</p>
              <div className="choices">{[1,2,0].map(i=><button type="button" className={sequence.includes(i)?"choice picked":"choice"} key={i} onClick={()=>setSequence(seq=>seq.includes(i)?seq.filter(step=>step!==i):[...seq,i])}><span>{sequence.includes(i)?sequence.indexOf(i)+1:"–"}</span>{active.steps?.[i]}</button>)}</div>
              <button className="secondary task-next" disabled={busy||sequence.length!==3} onClick={()=>act("draft",{id:active.id,value:sequence.join("")})}>Shrani zaporedje</button>
            </div> : active.kind==="number" ? <form className="form numeric" onSubmit={async e=>{e.preventDefault();await act("draft",{id:active.id,value:numeric});}}>
              <label>Znesek ({active.unit})<input inputMode="decimal" value={numeric} onChange={e=>setNumeric(e.target.value)} required/></label>
              <button className="primary" disabled={busy}>Shrani izračun</button>
              {state.draft[active.id]!==undefined && <small className="green">Izračun je v načrtu.</small>}
            </form> : <div className="choices">{order?.filter(i=>!!active.options[i]).map((i,j)=><button key={i} type="button" className={state.draft[active.id]===String(i)?"choice picked":"choice"} disabled={busy}
              aria-pressed={state.draft[active.id]===String(i)} onClick={()=>act("draft",{id:active.id,value:String(i)})}><span>{state.draft[active.id]===String(i)?<Check size={18}/>:String.fromCharCode(65+j)}</span>{active.options[i]}</button>)}</div>}
            {state.draft[active.id]!==undefined && <div className="link-row">
              {drafted===today.length && <button className="primary task-next" disabled={busy} onClick={closeDay}>Zaključi dan <ArrowRight size={17}/></button>}
              <button className="secondary task-next" onClick={()=>today.find(t=>state.draft[t.id]===undefined) ? selectTask(today.find(t=>state.draft[t.id]===undefined)!) : switchTab("day")}>{drafted===today.length?"Preglej dnevni načrt":"Naslednje opravilo"}<ArrowRight size={17}/></button>
            </div>}
          </article>
        </section>}

        {!active && !panel && tab==="day" && <>
          <div className="page-intro"><div><div className="eyebrow"><span/> PROJEKT {project.id}</div><h1>{project.name}</h1><p>{project.subtitle}</p></div><div className="date-chip"><CalendarDays size={16}/>{date}</div></div>
          {scopes.length>0&&<div className="daily-role"><ContractorBadge/></div>}
          <section className="hero" style={{"--project-image":`url("${project.illustration}")`} as CSSProperties}>
            <div className="hero-content">
              <div className="hero-kicker"><span/> {today.length ? `POGLAVJE ${chapter} OD ${chapters.length}` : "PREGLED KAMPANJE"}</div>
              <h2>{today.length ? chapters[chapter-1] : "Zaključek projekta"}</h2>
              <p>{today.length ? `${today[0].person} · ${today[0].title}` : "Preglej odločitve, dosežke in stanje gradbišča."}</p>
              <button className="primary" onClick={()=>today.length?selectTask(today.find(t=>state.draft[t.id]===undefined)??today[0]):switchTab("learn")}>
                {today.length ? (drafted||state.day>1?"Nadaljuj zgodbo":"Začni prvi dan"):"Preglej napredek"}<ArrowRight size={18}/>
              </button>
            </div>
            <div className="hero-location"><MapPin size={14}/>{project.range}</div>
          </section>
          <div className="dashboard-body"><div className="metric-grid">
            <Metric icon={TrendingUp} label="Napredek kampanje" value={new Intl.NumberFormat("sl-SI",{style:"percent",maximumFractionDigits:1}).format(progress)} foot={`${state.decisions.length} od ${tasks.length} nalog`} accent="amber"/>
            <Metric icon={Clock3} label="Terminski plan" value={state.delay?`−${state.delay} dni`:"0 dni"} foot={state.delay?"Ocenjeni zamik":"Po izhodišču"} accent="blue"/>
            <Metric icon={ShieldCheck} label="Varnost" value={String(state.safety)} foot="od 100" accent="mint"/>
            <Metric icon={ClipboardCheck} label="Kakovost" value={String(state.quality)} foot="od 100" accent="violet"/>
          </div>
          <div className="day-grid">
            <section className="card agenda">
              <div className="section-title"><div><h2>Načrt za danes</h2><p>{today.length?`Igralni dan ${state.day} · ${drafted} od ${today.length} ukrepov pripravljenih`:"Današnji načrt je zaključen."}</p></div><span className="surface-icon"><CalendarDays size={19}/></span></div>
              {today.map(t=><button className="agenda-row" key={t.id} onClick={()=>selectTask(t)}>
                <span className="agenda-time">{t.time}</span><span className={"agenda-icon "+(state.draft[t.id]!==undefined?"done":"")} >{state.draft[t.id]!==undefined?<Check size={16}/>:<FileText size={16}/>}</span>
                <span className="agenda-label"><strong>{t.title}</strong><small>{t.person} · {people[t.person]?.role}</small></span><ChevronRight size={19}/>
              </button>)}
              {!!today.length && <div className="agenda-footer"><small>{drafted===today.length?"Dnevni načrt je pripravljen.":"Izberi ukrep pri vsakem opravilu."}</small><button className="primary" disabled={busy||drafted!==today.length} onClick={closeDay}>Zaključi dan <ArrowRight size={17}/></button></div>}
              {recent.length>0 && <button className="text-button previous" onClick={()=>openPanel("receipt")}>Povzetek zadnjega dne <ArrowRight size={14}/></button>}
            </section>
            {scopes.length>0&&<ContractSummary scopes={scopes} onOpen={()=>openPanel("subcontracts")}/>}
            <div className="site-overview">
            {project.id==="G-27"&&<HighwayStrip chapter={chapter} opened={Boolean(opened)}/>}
            <section className="card overview">
              <div className="section-title"><div><h2>Stanje gradbišča</h2><p>Pogodbeni okvir</p></div><span className="surface-icon"><Route size={19}/></span></div>
              <dl><div><dt>Pogodbena vrednost</dt><dd>{euros(project.budget)}</dd></div><div><dt>Pogodbeni rok</dt><dd>{project.months} mesecev</dd></div><div><dt>Dolžina odseka</dt><dd>{project.length}</dd></div><div><dt>Prečni profil</dt><dd>{project.crossSection}</dd></div></dl>
              <button className="text-button overview-link" onClick={()=>switchTab("site")}>Preglej gradbišče <ArrowRight size={16}/></button>
            </section></div>
          </div></div>
        </>}

        {!active && !panel && tab==="site" && <>
          <div className="page-intro"><div><div className="eyebrow"><span/> PROJEKT {project.id}</div><h1>Gradbišče</h1><p>{project.subtitle} · {project.range}</p></div></div>
          {project.id==="G-27"&&<HighwayStrip chapter={chapter} opened={Boolean(opened)}/>}
          {scopes.length>0&&<ContractSummary scopes={scopes} onOpen={()=>openPanel("subcontracts")}/>}
          <section className="card module"><h2>Odseki in prometne faze</h2><div className="road-diagram">{project.sections.map(k=><div key={k}><span/><strong>km {k}</strong></div>)}</div><p>Vzhodni in zahodni del sta povezana s predajo prometne faze. Pregledi in pogoji za preusmeritev so zbrani v dokazilu G27‑T01.</p><button className="secondary" onClick={()=>{openPanel("documents");setDoc("G27-T01");}}>Odpri prometno ureditev <ArrowRight size={16}/></button></section>
          <div className="module-grid">
            {([{key:"schedule",icon:CalendarDays,text:"Terminski plan",sub:"Aktivnosti in predpogoji"},{key:"documents",icon:FileText,text:"Dokumenti",sub:"Pogodba, PZI in evidence"},{key:"team",icon:UsersRound,text:"Ekipa",sub:"Udeleženci in odnosi"},{key:"finance",icon:TrendingUp,text:"Finance",sub:"Pogodba in posledice"},{key:"mail",icon:BookOpen,text:"Sporočila",sub:"Dogajanje v trenutni fazi"}] as const).map(({key,icon:Icon,text,sub})=><button className="card module-link" key={key} onClick={()=>openPanel(key)}><span className="surface-icon"><Icon size={21}/></span><span><strong>{text}</strong><small>{sub}</small></span><ChevronRight size={18}/></button>)}
          </div>
        </>}

        {!active && !panel && tab==="learn" && <>
          <div className="page-intro"><div><div className="eyebrow"><span/> STROKOVNI NAPREDEK</div><h1>Znanje</h1><p>{state.xp} XP · {state.decisions.filter(d=>d.correct).length} dobro utemeljenih ukrepov</p></div></div>
          <div className="day-grid">
            <section className="card module"><h2>Kompetence</h2><div className="skill-list">{skills.map((s,i)=><div key={s}><span>{s}</span><progress value={Math.min(10,state.scores[i])} max={10}/><strong>{state.scores[i]}</strong></div>)}</div></section>
            <section className="card module"><h2>Osebni zapiski</h2><form className="form" onSubmit={async e=>{e.preventDefault();if(await act("notes",{value:notes}))setMessage("Zapiski so shranjeni.");}}><label>Opombe z gradbišča<textarea rows={5} value={notes} onChange={e=>setNotes(e.target.value)} maxLength={8000}/></label><button className="secondary" disabled={busy}>Shrani zapiske</button></form></section>
          </div>
          <section className="card module"><h2>Strokovna knjižnica</h2><p>Pravni sklici čakajo na strokovni pregled. Projektna dokazila veljajo za simulacijo G‑27.</p>
            <label className="form">Iskanje po virih<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Na primer: varnost, ZCes-2 ali FIDIC"/></label>
            <div className="source-list">{sources.filter(i=>i.join(" ").toLocaleLowerCase("sl").includes(query.toLocaleLowerCase("sl"))).map(([name,topic,type,url])=><article key={name}><strong>{name}</strong><p>{topic} · {type}</p><a href={url} target="_blank" rel="noreferrer">Odpri uradni vir <ArrowRight size={15}/></a></article>)}</div>
          </section>
          <section className="card module"><h2>Dosežki</h2><ul className="achievement-list"><li>{state.decisions.length?"✓":"○"} Prvi zaključeni dan</li><li>{state.decisions.filter(d=>d.correct).length>=10?"✓":"○"} Deset dobro utemeljenih ukrepov</li><li>{state.flags.vod===true?"✓":"○"} Sledljivo evidentiran neznani vod</li><li>{completed?"✓":"○"} Zaključena kampanja</li></ul></section>
          <section className="card module"><h2>Slovar</h2><div className="source-list">
            {[["Stacionaža","Oznaka položaja po osi trase, na primer km 43+100."],["RFI","Evidentirana zahteva za tehnično pojasnilo."],["Situacija","Obračun izvedenih del za dogovorjeno obdobje oziroma ob zaključku."],["Kritična pot","Veriga aktivnosti, pri kateri sprememba trajanja neposredno vpliva na čas zaključka mejnika."],["PID","Projektna dokumentacija izvedenih del."],["DZO","Dokazilo o zanesljivosti objekta."]].map(([term,text])=><article key={term}><strong>{term}</strong><p>{text}</p></article>)}
          </div></section>
          <section className="card module"><h2>Odločitve in ponavljanje</h2>{state.decisions.length===0 ? <p>Razlage se prikažejo po zaključenem dnevu.</p> : state.decisions.slice().reverse().map(d=><details key={d.id} className="review"><summary>{tasks.find(t=>t.id===d.id)?.title}<ChevronDown size={16}/></summary><p>{d.response}</p><p>{d.text}</p></details>)}</section>
        </>}

        {panel && <section className="subpage">
          <button className="back" onClick={()=>switchTab("day")}><ArrowLeft size={17}/> Današnji pregled</button>
          <div className="page-intro"><div><h1>{appTitle}</h1>{panel==="receipt"&&<p>Igralni dan {Math.max(1,state.day-1)} · {recent.length} pregledanih ukrepov</p>}</div></div>
          {panel==="receipt" && <>
            {!!chapterSummary.length && <section className="card module"><h2>{completed?"Zaključna ocena projekta":`Pregled poglavja: ${chapters[recentChapter!-1]}`}</h2><p>{chapterSummary.filter(d=>d.correct).length} od {chapterSummary.length} dobro utemeljenih ukrepov v poglavju.</p>{completed&&<p>{state.decisions.filter(d=>d.correct).length} od {tasks.length} dobro utemeljenih ukrepov v kampanji · Varnost {state.safety}/100 · Kakovost {state.quality}/100 · Ocenjeni zamik {state.delay} dni · Dodatni evidentirani stroški {euros(state.cost)}.</p>}
            {chapterSummary.filter(d=>!d.correct).slice(0,3).map(d=><p key={d.id}>{d.text}</p>)}</section>}
            {recent.map(d=><article className="card module" key={d.id}><span className={d.correct?"verdict green":"verdict amber-text"}>{d.correct?"DOBRO UTEMELJEN UKREP":"POTREBEN DODATEN UKREP"}</span><h2>{tasks.find(t=>t.id===d.id)?.title}</h2><p className="selection-text">{d.response}</p><p>{d.text}</p>
            {subcontractForTask(d.id,subcontractors)&&<button className="text-button" onClick={()=>openPanel("subcontracts")}>Poglej stanje podizvajalcev <ArrowRight size={15}/></button>}{d.id==="G27-7-4"&&d.cost>0&&<p className="hint">V simulaciji sta pri neurejeni predaji evidenc nastali dve uri čakanja. 2 × 185 €/h = 370 €.</p>}{(d.cost>0||d.delay>0)&&<p className="evidence">{d.cost? `Ocenjeni dodatni strošek ${euros(d.cost)}. `:""}{d.delay?`Ocenjeni zamik ${d.delay} dan.`:""}{tasks.find(t=>t.id===d.id)?.skill===7?" Prizadeto delo se zadrži do uskladitve varnega načina izvedbe.":""}</p>}</article>)}
            <button className="primary" onClick={()=>switchTab(completed?"learn":"day")}>{completed?"Preglej znanje":"Nadaljuj na naslednji dan"} <ArrowRight size={17}/></button>
          </>}
          {panel==="documents" && <section className="card module"><div className="document-list">{documents.map(d=><button className="agenda-row" key={d.id} aria-expanded={doc===d.id} onClick={()=>setDoc(doc===d.id?"":d.id)}><span className="agenda-icon"><FileText size={17}/></span><span className="agenda-label"><strong>{d.title}</strong><small>{d.id} · {d.kind}</small></span><ChevronDown size={18}/></button>)}</div>{entry&&<Document doc={entry}/>}</section>}
          {panel==="schedule" && <section className="card module"><h2>Izhodiščne odvisnosti faze A</h2><p>{state.delay?`Ocenjeni kumulativni zamik iz dnevnih načrtov: ${state.delay} dni.`:"Trenutno ni evidentiranega zamika."}</p>
            <div className="gantt">{modeledPlan.activities.map(activity=><div key={activity.id}><span>{activity.title}<small>{activity.float ? `Rezerva ${activity.float} dni`:"Kritična pot"}</small></span><div><i className={activity.float?"":"critical"} style={{left:`${(activity.start/modeledPlan.duration)*100}%`,width:`${(activity.days/modeledPlan.duration)*100}%`}}/></div></div>)}</div>
            <div className="evidence"><h3>Preizkusi spremembo plana</h3><div className="plan-fields">{phasePlan.slice(0,2).map(activity=><label key={activity.id}>{activity.title} · dni<input type="number" min={activity.days} max={activity.days+14} value={durations[activity.id] ?? activity.days} onChange={event=>setDurations(values=>({...values,[activity.id]:Math.max(activity.days,Math.min(activity.days+14,Number(event.target.value)||activity.days))}))}/></label>)}</div>
            <p>Prehod v fazo B po {modeledPlan.duration} dneh. Odmik od izhodišča {modeledPlan.duration-baseline.duration} dni.</p><button className="text-button" onClick={()=>setDurations({})}>Ponastavi primer</button></div>
            <button className="text-button" onClick={()=>{openPanel("documents");setDoc("G27-A01");}}>Odpri izhodiščni plan <ArrowRight size={16}/></button></section>}
          {panel==="subcontracts" && <ContractBoard scopes={scopes} todayIds={today.map(task=>task.id)}
            renderDocument={id=>{const document=documents.find(item=>item.id===id)??documents.find(item=>item.id==="G27-P01");return document?<Document doc={document}/>:null;}}
            onTask={id=>{const task=today.find(item=>item.id===id);if(task)selectTask(task);}}/>}
          {panel==="team" && <section className="card module"><h2>Udeleženci projekta</h2><div className="team">{Object.entries(people).map(([name,p])=><article key={name}><span className="person-avatar">{name[0]}</span><div><strong>{name}</strong><small>{p.role}</small><p>{p.tone}</p></div><span className="score">{state.relationships[name]??75}/100</span></article>)}</div></section>}
          {panel==="finance" && <section className="card module"><h2>Pogodba in evidentirane posledice</h2><dl className="finance"><div><dt>Osnovna pogodbena vrednost brez DDV</dt><dd>{euros(project.budget)}</dd></div><div><dt>Ocenjeni dodatni stroški odločitev</dt><dd>{euros(state.cost)}</dd></div></dl>{state.drainage&&<><h3>Odvodnjavanje · OD-04</h3><dl className="finance">
              <div><dt>Izvedena količina</dt><dd>{state.drainage.installed} m</dd></div>
              <div><dt>Potrjeno</dt><dd>{state.drainage.certified} m · {euros(state.drainage.certified*18500)}</dd></div>
              <div><dt>Plačano</dt><dd>{euros(state.drainage.paid*18500)}</dd></div>
              <div><dt>Odprta terjatev potrjenega dela</dt><dd>{euros((state.drainage.certified-state.drainage.paid)*18500)}</dd></div>
            </dl></>}
            <button className="text-button" onClick={()=>{openPanel("documents");setDoc("G27-I01");}}>Knjiga obračunskih izmer <ArrowRight size={16}/></button></section>}
          {panel==="mail" && <section className="card module"><h2>Sporočila za danes</h2>{today.map(t=><button className="agenda-row" key={t.id} onClick={()=>selectTask(t)}><span className="person-avatar">{t.person[0]}</span><span className="agenda-label"><strong>{t.title}</strong><small>{t.person}</small></span><ChevronRight size={17}/></button>)}</section>}
          {panel==="profile" && <section className="card module"><h2>{hosted?"Uporabniški račun":"Lokalna kampanja"}</h2><p>{hosted?email:demoInBrowser?"Predogled shrani napredek v tem brskalniku. Za sinhronizacijo med napravami je potreben račun na povezani namestitvi.":"Napredek je shranjen v bazi te namestitve. Sinhronizacija med napravami zahteva povezan Supabase."}</p>
            {project.id==="G-27"&&state.version<2&&<p>Ta kampanja uporablja prvotne naloge. Za nova pogajanja s podizvajalci lahko v profilu začneš novo kampanjo.</p>}
            {new Set(catalog.map(item=>item.project.id)).size>1&&<div className="link-row">{catalog.filter((item,index,all)=>all.findIndex(candidate=>candidate.project.id===item.project.id)===index).map(item=><a className="secondary" key={item.project.id} href={`/?projekt=${encodeURIComponent(item.project.id)}`}>{item.project.name}</a>)}</div>}
            <div className="profile-actions">{demoInBrowser?<button className="secondary" onClick={()=>exportBrowserCampaigns().catch(()=>setMessage("Izvoz ni uspel."))}><ArrowDownToLine size={17}/> Izvozi napredek</button>:<a className="secondary" href="/api/account"><ArrowDownToLine size={17}/> Izvozi napredek</a>}<button className="secondary" onClick={()=>setDanger("reset")}>Začni novo kampanjo</button><button className="secondary danger" onClick={()=>setDanger("delete")}>Izbriši podatke</button>
            {hosted&&<button className="secondary" onClick={async()=>{await fetch("/api/account",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"logout"})});await refresh();}}>Odjavi se</button>}</div>
            {danger&&<div className="evidence"><p>{danger==="reset"?"Nova kampanja prepiše trenutni napredek.":"Brisanje odstrani napredek in povezane uporabniške podatke."}</p><div className="link-row"><button className="secondary" onClick={()=>setDanger(null)}>Prekliči</button><button className="primary" disabled={busy} onClick={async()=>{if(danger==="reset"){await act("reset");return;}setBusy(true);try {if(demoInBrowser) await clearBrowserCampaigns();else {const result=await fetch("/api/account",{method:"DELETE"});if(!result.ok)throw Error();}setDanger(null);switchTab("day");await refresh();}catch{setMessage("Brisanje ni uspelo.");}finally{setBusy(false);}}}>Potrdi</button></div></div>}
          </section>}
        </section>}
        <footer className="footer"><span>{project.id} · Izmišljeni projekt</span><span>{hosted?"Kampanja v uporabniškem računu":demoInBrowser?"Predogled · shranjeno v brskalniku":"Lokalni način"} · Izobraževalna simulacija</span></footer>
      </main>
    </div>
    <nav className={scopes.length?"bottom-nav four-tabs":"bottom-nav"} aria-label="Mobilna navigacija">
      {tabs.map(({id,text,icon:Icon})=><button key={id} className={tab===id&&!panel?"selected":""} onClick={()=>switchTab(id)}><Icon size={20}/>{text}</button>)}
      {scopes.length>0&&<button className={panel==="subcontracts"?"selected":""} onClick={()=>openPanel("subcontracts")}><Construction size={20}/>Podizvajalci</button>}
    </nav>
  </div>;
}

function Metric({icon:Icon,label,value,foot,accent}:{icon:typeof TrendingUp,label:string,value:string,foot:string,accent:string}) {
  return <article className="card metric"><div className="metric-head"><span className={`metric-icon ${accent}`}><Icon size={17}/></span><span>{label}</span></div><strong>{value}</strong><small>{foot}</small></article>;
}
function Document({doc}:{doc:typeof defaultProject.documents[number]}) {
  return <article className="evidence doc"><small>SIMULIRANO DOKAZILO · {doc.id}</small><h3>{doc.title}</h3><p>{doc.text}</p></article>;
}

const sources = [
  ["GZ-1 in ZAID","Vodenje gradnje, pristojnosti in dovoljenja","Zakonodaja","https://pisrs.si/"],
  ["ZVZD-1 in uredba o začasnih gradbiščih","Varnost organizacije dela","Zakonodaja","https://pisrs.si/"],
  ["ZJN-3, OZ in ZCes-2","Pogodbene spremembe, odgovornost in ceste","Zakonodaja","https://pisrs.si/"],
  ["FIDIC Red Book 2017, reprint 2022","Ureditev pogodbenih postopkov","Pogodbena podlaga","https://fidic.org/"],
  ["DRSI in SIST","Tehnične specifikacije za ceste in standardi","Tehnične podlage","https://www.gov.si/drzavni-organi/organi-v-sestavi/direkcija-za-infrastrukturo/"],
];
