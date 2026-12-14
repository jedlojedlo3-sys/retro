import test from "node:test";
import assert from "node:assert/strict";
import { apply, dayTasks, newCampaign, parseNumber, SimulationError } from "../lib/simulation.ts";
import { tasks } from "../content/g27/tasks.ts";

function finish(state: ReturnType<typeof newCampaign>, successful: boolean) {
  for (const task of dayTasks(state)) {
    const value = task.kind==="number" ? String(successful ? task.answer : 0) : task.kind==="sequence" ? (successful?"012":"201") : (successful ? "0" : task.kind==="offer" ? "2" : "1");
    state=apply(state,{type:"draft",revision:state.revision,id:task.id,value});
  }
  return apply(state,{type:"close",revision:state.revision,receipt:`day-${state.day}`});
}

test("obe različici vsebine imata unikatne naloge, dokazila in odgovore",async()=>{
  const {catalog} = await import("../content/catalog.ts");
  for (const content of catalog) {
    assert.equal(content.tasks.length,160);
    assert.equal(new Set(content.tasks.map(task=>task.chapter)).size,16);
    assert.equal(new Set(content.tasks.map(task=>task.id)).size,content.tasks.length);
    for (const task of content.tasks) {
      assert.ok(content.documents.some(doc=>doc.id===task.document),task.id);
      assert.ok(task.options[0]);
      assert.ok(task.feedback[0]);
      if (task.kind==="offer") {
        assert.equal(task.offers?.length,task.options.length);
        assert.ok(task.accepted?.length);
      }
    }
  }
});

test("osnutek ne sproži učinkov in ponovni zaključek ne doda XP",()=>{
  let state=newCampaign();
  assert.throws(()=>apply(state,{type:"close",revision:0,receipt:"early"}),SimulationError);
  const first=dayTasks(state)[0];
  state=apply(state,{type:"draft",revision:0,id:first.id,value:"0"});
  assert.equal(state.xp,0);
  assert.throws(()=>apply(state,{type:"draft",revision:0,id:first.id,value:"1"}),SimulationError);
  const next=finish(state,true);
  assert.equal(next.decisions.length,2);
  assert.equal(next.xp,50);
  assert.equal(apply(next,{type:"close",revision:state.revision,receipt:"day-1"}),next);
});

test("vse naloge so dosegljive tudi po neuspelih ukrepih",()=>{
  for (const successful of [true,false]) {
    let state=newCampaign();
    while(dayTasks(state).length) state=finish(state,successful);
    assert.equal(state.decisions.length,tasks.length);
    assert.equal(state.xp,tasks.length*(successful?25:10));
    assert.ok(state.safety>=0 && state.trust<=100);
    assert.ok(successful ? state.cost===0 : state.cost>0);
  }
});

test("slovenska decimalna vejica in izračun razlike",()=>{
  assert.equal(parseNumber(" 4 440,00 "),4440);
  assert.equal(parseNumber("4.440,00"),4440);
  assert.equal(parseNumber("8.000.000"),8000000);
  assert.equal(24*185,tasks.find(task=>task.id==="G27-2-4")?.answer);
  assert.ok(Number.isNaN(parseNumber("1,2,3")));
});

test("dvodnevni zamik izkoristi rezervo, daljši premakne fazo",async()=>{
  const {schedule} = await import("../lib/schedule.ts");
  const {phasePlan} = await import("../content/g27/project.ts");
  const baseline = schedule(phasePlan);
  assert.equal(baseline.activities.find(a=>a.id==="pzi")?.float,2);
  assert.equal(schedule(phasePlan,{pzi:7}).duration,baseline.duration);
  assert.equal(schedule(phasePlan,{pzi:8}).duration,baseline.duration+1);
});

test("dokumentiranje voda sproži drugačen poznejši kontekst",async()=>{
  const {taskContext} = await import("../content/g27/tasks.ts");
  const claim = tasks.find(t=>t.id==="G27-10-1")!;
  assert.ok(taskContext(claim,{vod:false})?.includes("ni bil odprt"));
  assert.equal(taskContext(claim,{vod:true}),undefined);
});

test("obračun ohrani potrjene količine in plačilo ločeno",()=>{
  let state=newCampaign();
  while(dayTasks(state).length) state=finish(state,true);
  assert.deepEqual(state.drainage,{installed:120,certified:120,paid:74});
  assert.equal((state.drainage.certified-state.drainage.paid)*185,8510);
});

test("dve izvedljivi podizvajalski ponudbi imata različne stroške in čas",async()=>{
  const {defaultProject} = await import("../content/catalog.ts");
  const {subcontractBoard} = await import("../lib/subcontracts.ts");
  let state=newCampaign();
  assert.equal(state.version,2);
  while (dayTasks(state)[0].id!=="G27-5-1") state=finish(state,true);
  for(const task of dayTasks(state)) state=apply(state,{type:"draft",revision:state.revision,id:task.id,value:"1"});
  state=apply(state,{type:"close",revision:state.revision,receipt:"subcontract-day"});
  assert.equal(state.decisions.at(-2)?.correct,true);
  assert.equal(state.decisions.at(-1)?.correct,true);
  assert.equal(state.cost,230000);
  assert.equal(state.delay,1);
  const [traffic,drainage]=subcontractBoard(state,defaultProject.subcontractors);
  assert.equal(traffic.committed,3900000);
  assert.equal(drainage.extra,120000);
  assert.equal(traffic.stage,1);
});

test("dobra prometna kontrola ne odloči odprtega podizvajalskega obsega",async()=>{
  const {defaultProject,getProject} = await import("../content/catalog.ts");
  const {subcontractBoard} = await import("../lib/subcontracts.ts");
  let state=newCampaign();
  while (dayTasks(state)[0].id!=="G27-5-1") state=finish(state,true);
  const draft=["2","0"];
  for (const [i,task] of dayTasks(state).entries()) state=apply(state,{type:"draft",revision:state.revision,id:task.id,value:draft[i]});
  state=apply(state,{type:"close",revision:state.revision,receipt:"subcontract-scope"});
  while (!state.decisions.some(event=>event.id==="G27-6-1")) state=finish(state,true);
  const [traffic]=subcontractBoard(state,defaultProject.subcontractors);
  assert.equal(traffic.committed,undefined);
  assert.match(traffic.risk??"",/prvi premik/);
  assert.equal(getProject("G-27",1)?.tasks.find(task=>task.id==="G27-5-1")?.kind,"decision");
  assert.equal(getProject("G-27",2)?.tasks.find(task=>task.id==="G27-5-1")?.kind,"offer");
});
