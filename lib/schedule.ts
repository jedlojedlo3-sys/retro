export type Activity = { id: string; title: string; days: number; after: string[] };
export function schedule(activities: Activity[], durations: Record<string,number> = {}) {
  const finishes: Record<string,number> = {};
  const plan = activities.map(activity=>{
    const start = Math.max(0,...activity.after.map(id=>finishes[id]));
    const days = durations[activity.id] ?? activity.days;
    const finish = start + days;
    finishes[activity.id] = finish;
    return {...activity,days,start,finish,float:0};
  });
  const duration = Math.max(0,...plan.map(t=>t.finish));
  const latest: Record<string,number> = {};
  for (const item of [...plan].reverse()) {
    const next = plan.filter(activity=>activity.after.includes(item.id));
    const lastFinish = Math.min(duration,...next.map(activity=>latest[activity.id]));
    latest[item.id] = lastFinish-item.days;
    item.float = latest[item.id]-item.start;
  }
  return {duration, activities:plan};
}
