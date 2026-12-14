"use client";

import { useState, type ReactNode } from "react";
import { ArrowDown, ArrowRight, ArrowUp, Check, ChevronRight, CircleAlert, Construction, HardHat, Layers, MapPin, Signpost, Truck } from "lucide-react";
import { subcontractSteps } from "../content/g27/subcontracts";
import type { subcontractBoard } from "../lib/subcontracts";

type Scope = ReturnType<typeof subcontractBoard>[number];
const icons = {traffic:Signpost,drainage:Layers,asphalt:Truck};
const euro = (cents: number) => new Intl.NumberFormat("sl-SI",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(cents/100);

export function ContractorBadge() {
  return <div className="contractor-badge"><span><HardHat size={17}/></span><div><strong>Glavni izvajalec</strong><small>Vodiš gradbišče in usklajuješ podizvajalce</small></div></div>;
}

export function ContractSummary({scopes,onOpen}:{scopes:Scope[];onOpen:()=>void}) {
  const risks = scopes.filter(scope=>scope.risk).length;
  return <button className="card contract-summary" onClick={onOpen}>
    <span className="surface-icon"><Construction size={19}/></span>
    <span className="contract-summary-copy"><strong>Podizvajalci</strong><small>{scopes.length} sklopi · {risks ? `${risks} odprtih tveganj`:"Pregled dogovorov in izvedbe"}</small></span>
    <span className="contract-summary-stages" aria-hidden="true">{scopes.map(scope=><i key={scope.key} className={scope.risk?"risk":`stage-${scope.stage}`}/>)}</span>
    <ChevronRight className="contract-chevron" size={18}/>
  </button>;
}

export function ContractBoard({scopes,renderDocument,onTask,todayIds}:{scopes:Scope[];renderDocument:(id:string)=>ReactNode;onTask:(id:string)=>void;todayIds:string[]}) {
  return <>
    <div className="crew-hero"><div><ContractorBadge/><h2>Vodi tri ekipe na isti trasi</h2><p>Dogovori obseg, predaj fronto in preveri izvedbo vsakega sklopa.</p></div></div>
    <div className="contract-board">
      {scopes.map(scope=>{
        const Icon=icons[scope.key];
        const today=scope.taskIds.find(id=>todayIds.includes(id));
        return <article className={`card contract-card contract-${scope.key}`} key={scope.key}>
          <div className="contract-card-top"><span className="contract-icon"><Icon size={22}/></span><div><h2>{scope.title}</h2><small>{scope.lead}</small></div></div>
          <div className="contract-location"><MapPin size={14}/>{scope.location}</div>
          <ol className="contract-stages" aria-label="Stanje sklopa">{subcontractSteps.map((step,index)=><li className={index<=scope.stage?"reached":""} aria-current={index===scope.stage?"step":undefined} key={step}><span>{index<scope.stage?<Check size={12}/>:index+1}</span>{step}</li>)}</ol>
          <p>{scope.scope}</p>
          <div className="contract-interface"><strong>Pristojnost glavnega izvajalca</strong><p>{scope.interface}</p></div>
          <div className={scope.risk?"contract-alert risk":"contract-alert"}>
            {scope.risk?<CircleAlert size={18}/>:<ArrowRight size={18}/>}<span>{scope.risk&&<strong>{scope.risk}</strong>}{scope.next}</span>
          </div>
          {(scope.committed!==undefined||scope.extra!==undefined)&&<div className="contract-money">{scope.committed!==undefined?`Naročeno ${euro(scope.committed)}`:`Rezerva ${euro(scope.extra!)}`}</div>}
          <details className="contract-details">
            <summary className="text-button">Poglej pogoje <ChevronRight size={15}/></summary>
            {renderDocument(scope.document)}
          </details>
          {today&&<button className="primary" onClick={()=>onTask(today)}>Odpri današnji primer <ArrowRight size={15}/></button>}
        </article>;
      })}
    </div>
  </>;
}

const routePhases = [
  { title:"Priprava in dogovori", short:"Priprava", description:"Usklajuješ pogodbo, izvedbeni projekt in mobilizacijo ekip.", through:5 },
  { title:"Začasna zapora", short:"Zapora", description:"Promet poteka v obeh smereh, delovišče pa je fizično ločeno.", through:6 },
  { title:"Razširitev in kontrole", short:"Izvedba", description:"Dela tečejo po odsekih. Odvodnjavanje, oporniki in novi vozni pasovi čakajo na preglede.", through:14 },
  { title:"Predaja tretjih pasov", short:"Predaja", description:"Pred končno sprostitvijo prometa sta potrebna zaključna kontrola in predaja po smereh.", through:16 },
];

export function HighwayStrip({chapter,opened}:{chapter:number;opened:boolean}) {
  const active=Math.max(0,routePhases.findIndex(stage=>chapter<=stage.through));
  const [picked,setPicked] = useState<number|null>(null);
  const showing = picked ?? active;
  const finalView = showing===3 && (opened || picked!==null && picked!==active);
  return <section className="card highway-strip">
    <div className="highway-heading"><div><h2>Razširitev po fazah</h2><small>{routePhases[showing].title}</small></div><strong>2 × 2 <ArrowRight size={14}/> 2 × 3</strong></div>
    <div className={`lane-map phase-${showing} ${finalView?"opened":""}`} aria-label={finalView?"Trije pasovi v vsako smer":"Dva obstoječa in en dodatni pas v vsako smer"}>
      <div className="lane new-lane north"><span>{finalView?<ArrowUp size={14}/>:"+"}</span></div>
      <div className="lane north"><ArrowUp size={14}/><ArrowUp size={14}/></div>
      <div className="lane north"><ArrowUp size={14}/><ArrowUp size={14}/></div>
      <div className="median"/>
      <div className="lane south"><ArrowDown size={14}/><ArrowDown size={14}/></div>
      <div className="lane south"><ArrowDown size={14}/><ArrowDown size={14}/></div>
      <div className="lane new-lane south"><span>{finalView?<ArrowDown size={14}/>:"+"}</span></div>
    </div>
    <ol className="highway-phases" aria-label="Potek kampanje">{routePhases.map((stage,index)=><li key={stage.title} aria-current={index===active?"step":undefined}><button aria-pressed={showing===index} onClick={()=>setPicked(index===active?null:index)}><i>{index<active?<Check size={12}/>:index+1}</i>{stage.short}</button></li>)}</ol>
    <p>{showing!==active&&<strong>Prikaz načrta · </strong>}{routePhases[showing].description}</p>
  </section>;
}
