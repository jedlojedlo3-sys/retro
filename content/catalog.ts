import { project, documents, people, phasePlan } from "./g27/project.ts";
import { tasks, chapters } from "./g27/tasks.ts";

import { subcontractTasks } from "./g27/subcontract-tasks.ts";
import { drainageReserve, subcontractors, trafficQuotes } from "./g27/subcontracts.ts";

const format = (cents: number) => new Intl.NumberFormat("sl-SI",{maximumFractionDigits:0}).format(cents/100);
const secondEdition = documents.map(doc => doc.id === "G27-N01" ? {...doc,
  text:`Celoten paket: ${format(trafficQuotes.package)} €. Razdeljeno naročilo: dobava ${format(trafficQuotes.supply)} €, montaža in prvi premik ${format(trafficQuotes.crewAndMove)} €. Samo dobava ne vključuje montaže. V cene je vključen največ en dogovorjeni premik tam, kjer je obseg opredeljen.`
} : doc).concat({
  id:"G27-SUB01", title:"Dogovor s podizvajalci", kind:"Podizvajalska pogodba",
  text:`Učni izvleček pogodbe G-27. Glavni izvajalec v zapisniku označi mejo predanega delovišča, pripravljenost prejšnjih aktivnosti in potrjen dostop. Podizvajalec potrdi ljudi, opremo in datum. Gregorjeva rezerva stane ${format(drainageReserve)} € in začne dan pozneje. Pri dodatnem delu se vodijo ločeno navodilo, dejanska izmera, dokaz čakanja in potrditev cene. Obračun naročniku in obračun podizvajalca se vodita ločeno.`,
});
const g27 = { project, documents, people, phasePlan, tasks, chapters, subcontractors };
const g27v2 = {...g27, project:{...project,version:2}, tasks:subcontractTasks, documents:secondEdition};
export type ProjectContent = typeof g27;
export const catalog: readonly ProjectContent[] = [g27,g27v2];

export function getProject(id: string, version?: number) {
  return catalog.filter(item=>item.project.id===id && (version===undefined || item.project.version===version))
    .sort((a,b)=>b.project.version-a.project.version)[0];
}

export const defaultProject = g27v2;
