import { skills } from "../content/g27/project.ts";
import { defaultProject, getProject } from "../content/catalog.ts";
import { type Task } from "../content/g27/tasks.ts";

export type Decision = { id: string; correct: boolean; choice: number; response: string; day: number; cost: number; delay: number; text: string };
export type Campaign = {
  revision: number; projectId: string; version: number; seed?: number; offset: number; day: number; draft: Record<string, string>;
  decisions: Decision[]; flags: Record<string, boolean>; scores: number[]; xp: number;
  cost: number; delay: number; safety: number; quality: number; morale: number; trust: number;
  relationships: Record<string, number>; notes: string; receipt: string | null;
  drainage?: { installed: number; certified: number; paid: number };
};

export function newCampaign(revision = 0, projectId = defaultProject.project.id): Campaign {
  const content = getProject(projectId);
  if (!content) throw new SimulationError("Projekt ni na voljo.");
  return { revision,projectId,version:content.project.version,seed:Math.floor(Math.random()*2147483647),offset:0,day:1,draft:{},decisions:[],flags:{},
    scores:skills.map(() => 0),xp:0,cost:0,delay:0,safety:96,quality:92,morale:78,trust:85,
    relationships:{},notes:"",receipt:null };
}

export function dayTasks(state: Campaign): Task[] {
  const content = getProject(state.projectId ?? defaultProject.project.id, state.version);
  if (!content) throw new SimulationError("Različica projekta ni na voljo.");
  const {tasks} = content;
  return tasks.slice(state.offset,state.offset + 2).filter(t => t.chapter === tasks[state.offset]?.chapter);
}

export function parseNumber(value: string) {
  const clean = value.trim().replace(/[\s\u00a0]/g, "");
  if (/^-?\d{1,3}(?:\.\d{3})+(?:,\d+)?$/.test(clean)) return Number(clean.replaceAll(".", "").replace(",", "."));
  if (!/^-?\d+(?:[,.]\d+)?$/.test(clean)) return NaN;
  return Number(clean.replace(",", "."));
}

function acceptable(task: Task, value: string) {
  if (task.kind === "number") return Number.isFinite(parseNumber(value));
  if (task.kind === "sequence") return /^[012]{3}$/.test(value) && new Set(value).size === 3;
  return /^(0|1|2)$/.test(value) && !!task.options[Number(value)];
}

export function fieldBulletin(state: Campaign, task: Task) {
  if (state.projectId !== "G-27" || task.id !== "G27-11-1") return null;
  const storm = ((state.seed ?? 27) ^ state.day) % 3 === 0;
  return storm ? "Jutranji obhod: zaradi neurja zahodni plato ostaja nedostopen. Nadomestno delo je mogoče na vzhodu." : null;
}

export class SimulationError extends Error {}

const scheduleSensitive = new Set(["G27-1-2","G27-4-1","G27-4-2","G27-7-4","G27-11-1","G27-13-5","G27-15-1"]);

export function apply(state: Campaign, action: { type: string; revision: number; id?: string; value?: string; receipt?: string }): Campaign {
  if (action.type === "close" && action.receipt && state.receipt === action.receipt) return state;
  if (action.revision !== state.revision) throw new SimulationError("Načrt se je medtem spremenil. Osveži pregled in poskusi znova.");
  const version = state.revision + 1;
  if (action.type === "reset") return newCampaign(version,state.projectId);
  if (action.type === "notes") return { ...state, revision:version, notes:(action.value ?? "").slice(0,8000) };
  const today = dayTasks(state);
  if (action.type === "draft") {
    const task = today.find(t => t.id === action.id);
    if (!task || !acceptable(task, action.value ?? "")) throw new SimulationError("Preveri svoj vnos.");
    return { ...state, revision:version, draft:{...state.draft,[task.id]:action.value!} };
  }
  if (action.type !== "close" || !action.receipt || !today.length || !today.every(t => state.draft[t.id] !== undefined)) {
    throw new SimulationError("Pred zaključkom dopolni dnevni načrt.");
  }

  const next = structuredClone(state);
  const clamp = (n: number) => Math.min(100, Math.max(0, n));
  for (const task of today) {
    const raw = next.draft[task.id];
    const choice = task.kind === "number" ? (parseNumber(raw) === task.answer ? 0 : 1) : task.kind === "sequence" ? (raw === "012" ? 0 : 1) : Number(raw);
    const correct = task.accepted?.includes(choice) ?? choice === 0;
    const cost = task.costByChoice?.[choice] ?? (correct ? 0 : (task.cost ?? (task.id === "G27-7-4" ? 37000 : 0)));
    const bulletin = fieldBulletin(state,task);
    const delay = task.delayByChoice?.[choice] ?? (correct ? 0 : (task.delay ?? (bulletin ? 2 : (scheduleSensitive.has(task.id) ? 1 : 0))));
    if (task.id === "G27-12-1") next.drainage = {installed:120,certified:correct ? 74 : 0,paid:0};
    if (task.id === "G27-12-3" && correct && next.flags.kanal && next.drainage) next.drainage.certified = 120;
    if (task.id === "G27-15-4" && correct && next.drainage) next.drainage.paid = Math.min(74,next.drainage.certified);
    next.decisions.push({id:task.id,correct,choice,response:task.kind === "number" ? `${raw} ${task.unit}` : task.kind === "sequence" ? [...raw].map(i=>task.steps?.[Number(i)]).join(" → ") : task.options[choice]!,
      day:state.day,cost,delay,text:task.feedback[choice] ?? task.feedback[1]});
    next.xp += correct ? 25 : 10;
    next.scores[task.skill] += correct ? 2 : 1;
    next.cost += cost;
    next.delay += delay;
    next.relationships[task.person] = clamp((next.relationships[task.person] ?? 75) + (correct ? 3 : -5));
    if (task.flag) next.flags[task.flag] = correct;
    if (task.skill === 7) next.safety = clamp(next.safety + (correct ? 2 : -7));
    if (task.skill === 6 || task.skill === 2) next.quality = clamp(next.quality + (correct ? 2 : -4));
    if (task.skill === 9 || task.skill === 0) next.morale = clamp(next.morale + (correct ? 2 : -4));
    if (task.skill === 4 || task.skill === 8) next.trust = clamp(next.trust + (correct ? 2 : -3));
  }
  return {...next,revision:version,draft:{},offset:state.offset+today.length,day:state.day+1,receipt:action.receipt};
}
