import { defaultProject, getProject } from "../../../content/catalog";
import { browserDemo, hosted, identity, loadState, mutate } from "../../../lib/persistence";
import { SimulationError } from "../../../lib/simulation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function projectKey(request: Request) {
  return new URL(request.url).searchParams.get("projekt") ?? defaultProject.project.id;
}

export async function GET(request: Request) {
  const key = projectKey(request);
  if (!getProject(key)) return Response.json({error:"Projekt ni na voljo."},{status:404});
  if (browserDemo) return Response.json({hosted:false,browserDemo:true},{headers:{"Cache-Control":"no-store"}});
  const user = await identity();
  return Response.json({ hosted, email:user?.email, state:user ? await loadState(user.id,key) : null },{headers:{"Cache-Control":"no-store"}});
}

export async function POST(request: Request) {
  const key = projectKey(request);
  if (!getProject(key)) return Response.json({error:"Projekt ni na voljo."},{status:404});
  if (browserDemo) return Response.json({error:"Predogled shranjuje kampanjo v brskalniku."},{status:400});
  const user = await identity();
  if (!user) return Response.json({error:"Prijavi se za nadaljevanje."},{status:401});
  const body = await request.json().catch(()=>({}));
  if (typeof body.type !== "string" || !Number.isInteger(body.revision) ||
      ["id","value","receipt"].some(key => body[key] !== undefined && typeof body[key] !== "string")) {
    return Response.json({error:"Neveljaven dnevni ukrep."},{status:400});
  }
  try {
    const result = await mutate(user.id,body,key);
    return Response.json(result,{status:result.conflict ? 409 : 200});
  } catch (error) {
    if (error instanceof SimulationError) return Response.json({error:error.message,state:await loadState(user.id,key)},{status:409});
    console.error(error);
    return Response.json({error:"Shranjevanje ni uspelo. Poskusi znova."},{status:500});
  }
}
