import { mkdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { defaultProject } from "../content/catalog";
import { apply, newCampaign, type Campaign } from "./simulation";

const onVercel = Boolean(process.env.VERCEL || process.env.VERCEL_ENV);
const supabaseUrl = process.env.G27_SUPABASE_URL ?? (onVercel ? undefined : process.env.NEXT_PUBLIC_SUPABASE_URL);
const supabaseKey = process.env.G27_SUPABASE_ANON_KEY ?? (onVercel ? undefined : process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
const serviceKey = process.env.G27_SUPABASE_SERVICE_ROLE_KEY ?? (onVercel ? undefined : process.env.SUPABASE_SERVICE_ROLE_KEY);
export const hosted = Boolean(supabaseUrl && supabaseKey && serviceKey);
export const browserDemo = !hosted && (onVercel || process.env.G27_BROWSER_DEMO === "1");
const cookieName = "g27-demo";
let demoDatabase: DatabaseSync | undefined;

function db() {
  if (!demoDatabase) {
    mkdirSync("data",{recursive:true});
    demoDatabase = new DatabaseSync("data/campaign.sqlite");
    demoDatabase.exec("PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS campaigns(id TEXT PRIMARY KEY, rev INTEGER NOT NULL, state TEXT NOT NULL)");
  }
  return demoDatabase;
}

export async function authClient() {
  const jar = await cookies();
  return createServerClient(supabaseUrl!,supabaseKey!,{
    cookies: {getAll:()=>jar.getAll(),setAll:values=>values.forEach(({name,value,options})=>jar.set(name,value,options))},
  });
}

function admin() {
  return createClient(supabaseUrl!,serviceKey!,{
    auth:{autoRefreshToken:false,persistSession:false},
  });
}

export async function identity() {
  if (hosted) {
    const { data:{user} } = await (await authClient()).auth.getUser();
    return user ? {id:user.id,email:user.email ?? ""} : null;
  }
  const jar = await cookies();
  let id = jar.get(cookieName)?.value;
  if (!id || !/^[a-f0-9-]{36}$/.test(id)) {
    id = randomUUID();
    jar.set(cookieName,id,{httpOnly:true,sameSite:"lax",path:"/",maxAge:60*60*24*180});
  }
  return {id,email:""};
}

export async function loadState(id: string, projectId = defaultProject.project.id): Promise<Campaign> {
  if (hosted) {
    const client = admin();
    const {data,error} = await client.from("g27_campaigns").select("state").eq("user_id",id).eq("project_id",projectId).maybeSingle();
    if (error) throw error;
    return (data?.state as Campaign | undefined) ?? newCampaign(0,projectId);
  }
  const row = db().prepare("SELECT state FROM campaigns WHERE id=?").get(`${id}:${projectId}`);
  return row ? JSON.parse(String(row.state)) as Campaign : newCampaign(0,projectId);
}

export async function mutate(id: string, action: Parameters<typeof apply>[1], projectId = defaultProject.project.id) {
  if (hosted) {
    const previous = await loadState(id,projectId);
    const state = apply(previous,action);
    if (state === previous) return {state,conflict:false};
    const {data,error} = await admin().rpc("g27_write_campaign",{owner_id:id, target_project:projectId, old_rev:previous.revision, next_rev:state.revision, next_state:state});
    if (error) throw error;
    return data ? {state,conflict:false} : {state:await loadState(id,projectId),conflict:true};
  }
  const connection = db();
  connection.exec("BEGIN IMMEDIATE");
  try {
    const row = connection.prepare("SELECT state FROM campaigns WHERE id=?").get(`${id}:${projectId}`);
    const previous = row ? JSON.parse(String(row.state)) as Campaign : newCampaign(0,projectId);
    const state = apply(previous,action);
    if (state !== previous) connection.prepare("INSERT INTO campaigns(id,rev,state) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET rev=excluded.rev,state=excluded.state").run(`${id}:${projectId}`,state.revision,JSON.stringify(state));
    connection.exec("COMMIT");
    return {state,conflict:false};
  } catch (error) {
    connection.exec("ROLLBACK");
    throw error;
  }
}

export async function exportAll(id: string): Promise<Campaign[]> {
  if (hosted) {
    const {data,error} = await admin().from("g27_campaigns").select("state").eq("user_id",id);
    if (error) throw error;
    return (data ?? []).map(row=>row.state as Campaign);
  }
  return db().prepare("SELECT state FROM campaigns WHERE instr(id, ?)=1").all(`${id}:`).map(row=>JSON.parse(String(row.state)) as Campaign);
}

export async function erase(id: string) {
  if (hosted) {
    const {error} = await admin().auth.admin.deleteUser(id);
    if (error) throw error;
    await (await authClient()).auth.signOut({scope:"local"});
  } else {
    db().prepare("DELETE FROM campaigns WHERE id=? OR instr(id, ?)=1").run(id,`${id}:`);
    (await cookies()).delete(cookieName);
  }
}
