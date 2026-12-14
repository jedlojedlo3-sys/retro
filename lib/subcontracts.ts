import { drainageReserve, subcontractors, trafficQuotes } from "../content/g27/subcontracts.ts";
import type { Campaign, Decision } from "./simulation.ts";

type Status = { stage: number; next: string; risk?: string; committed?: number; extra?: number };
type Milestone = { id: string; issue: string; good: Status; bad: Status };
type Scope = typeof subcontractors[number];

const milestones: Record<Scope["key"], Milestone[]> = {
  traffic: [
    { id:"G27-5-1", issue:"scope", good:{stage:1,next:"Potrdi popolno montažo in prvi premik."}, bad:{stage:0,next:"Uskladi montažo pred odprtjem.",risk:"Montaža in prvi premik sta odprta."} },
    { id:"G27-6-1", issue:"marking", good:{stage:2,next:"Dokumentiraj delujočo preusmeritev in naslednji premik."}, bad:{stage:1,next:"Odpravi konflikt označb in ponovi pregled.",risk:"Preusmeritev je zadržana."} },
    { id:"G27-15-8", issue:"marking", good:{stage:3,next:"Končna ureditev je pregledana."}, bad:{stage:2,next:"Premik počaka na usklajeno zaporedje.",risk:"Končna demontaža še ni sproščena."} },
  ],
  drainage: [
    { id:"G27-5-2", issue:"mobilization", good:{stage:1,next:"Zapiši termin prihoda, ekipo in stroj."}, bad:{stage:0,next:"Potrdi mobilizacijo ali naroči rezervo.",risk:"Termin brez potrjenih virov."} },
    { id:"G27-5-10", issue:"mobilization", good:{stage:2,next:"Prevzemi odsek po preizkusu in kontrolnem posnetku."}, bad:{stage:1,next:"Uskladi dejanski dostop in razpored.",risk:"Fronto je treba ponovno predati."} },
    { id:"G27-8-10", issue:"burial", good:{stage:2,next:"Potrdi pregledane odseke, pri križanju ohrani ločeno odprto točko."}, bad:{stage:2,next:"Razmeji pregledane odseke in določi pogoj za zasip.",risk:"Zasip čaka na kontrolno odločitev."} },
    { id:"G27-15-7", issue:"measurement", good:{stage:3,next:"Spis izmere in odprti del obračuna sta razmejena."}, bad:{stage:2,next:"Uskladi razliko v količini in potrditve.",risk:"Odprta obračunska količina."} },
  ],
  asphalt: [
    { id:"G27-11-2", issue:"delivery", good:{stage:1,next:"Potrdi dobave in čas sprostitve pripravljene podlage."}, bad:{stage:0,next:"Uskladi nadomestni stroj in termin dobav.",risk:"Okvara in odprta dobava."} },
    { id:"G27-13-2", issue:"standby", good:{stage:2,next:"Uskladi meritev izvedbe in evidenco dejanskega čakanja."}, bad:{stage:1,next:"Primerjaj ure in podlago zahtevka z Leo.",risk:"Čakanje in izmera sta ostala neusklajena."} },
    { id:"G27-13-7", issue:"quality", good:{stage:2,next:"Potrdi izid ponovne meritve pri predaji."}, bad:{stage:2,next:"Preveri isti interval in evidentiraj odstopanje.",risk:"Odprta kontrola ravnosti."} },
    { id:"G27-15-10", issue:"handover", good:{stage:3,next:"Stroški in zaključne obveznosti so usklajeni."}, bad:{stage:2,next:"Določi lastnika preostalih obveznosti.",risk:"Predaja z odprtimi obveznostmi."} },
  ],
};

const progress = (decisions: Map<string, Decision>, scope: Scope, version: number) => {
  let status: Status = {stage:0,next:"Pripravi obseg, termin, pogoje dostopa in dokazila."};
  let committed: number | undefined;
  let extra: number | undefined;
  const issues = new Map<string,string>();
  for (const step of milestones[scope.key]) {
    const decision = decisions.get(step.id);
    if (!decision) continue;
    if (decision.correct) {
      status = step.good;
      issues.delete(step.issue);
    } else {
      status = step.bad;
      if (step.bad.risk) issues.set(step.issue,step.bad.risk);
    }
    if (version>=2 && scope.key==="traffic" && step.id==="G27-5-1" && decision.correct) {
      committed = decision.choice===0 ? trafficQuotes.package : trafficQuotes.supply+trafficQuotes.crewAndMove;
    }
    if (version>=2 && scope.key==="drainage" && step.id==="G27-5-2" && decision.choice===1) extra=drainageReserve;
  }
  return {...scope,...status,risk:[...issues.values()].join(" ")||undefined,committed,extra};
};

export function subcontractBoard(state: Pick<Campaign,"version"|"decisions">, scopes: readonly Scope[]) {
  const decisions = new Map(state.decisions.map(decision=>[decision.id,decision]));
  return scopes.map(scope=>progress(decisions,scope,state.version));
}

export function subcontractForTask(id: string, scopes: readonly Scope[]) {
  return scopes.find(scope=>scope.taskIds.some(task=>task===id));
}
