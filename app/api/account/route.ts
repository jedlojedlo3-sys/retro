import { authClient, browserDemo, erase, hosted, identity, exportAll } from "../../../lib/persistence";

export const runtime = "nodejs";

export async function GET() {
  if (browserDemo) return Response.json({error:"Napredek predogleda je shranjen v brskalniku."},{status:400});
  const user = await identity();
  if (!user) return Response.json({error:"Najprej se prijavi."},{status:401});
  return Response.json({email:user.email,campaigns:await exportAll(user.id)},{
    headers:{"Content-Disposition":"attachment; filename=G-27-napredek.json","Cache-Control":"no-store"},
  });
}

export async function DELETE() {
  if (browserDemo) return Response.json({error:"Napredek predogleda je shranjen v brskalniku."},{status:400});
  const user = await identity();
  if (user) await erase(user.id);
  return Response.json({ok:true});
}

export async function POST(request: Request) {
  if (!hosted) return Response.json({error:"Računi so na voljo po povezavi s Supabase."},{status:503});
  const body = await request.json().catch(()=>({}));
  const auth = (await authClient()).auth;
  if (body.mode === "logout") {
    await auth.signOut();
    return Response.json({ok:true});
  }
  if (body.mode === "update" && typeof body.password === "string" && body.password.length >= 10) {
    const {error} = await auth.updateUser({password:body.password});
    return Response.json(error ? {error:"Posodobitev ni uspela. Odpri veljavno povezavo za obnovitev."} : {ok:true},{status:error ? 400 : 200});
  }
  if (typeof body.email !== "string" || typeof body.password !== "string" || body.email.length > 254 || body.password.length > 256)
    return Response.json({error:"Vnesi veljavne podatke."},{status:400});
  const origin = process.env.G27_APP_URL ?? process.env.APP_URL ?? new URL(request.url).origin;
  if (body.mode === "recovery") {
    const {error} = await auth.resetPasswordForEmail(body.email,{redirectTo:`${origin}/auth/callback?recover=1`});
    return Response.json(error ? {error:"Zahteva za obnovitev ni uspela."} : {notice:"Če račun obstaja, boš prejel povezavo za obnovitev."},{status:error ? 400 : 200});
  }
  if (body.mode === "signup" && body.password.length < 10) return Response.json({error:"Geslo naj ima vsaj 10 znakov."},{status:400});
  const result = body.mode === "signup"
    ? await auth.signUp({email:body.email,password:body.password,options:{emailRedirectTo:`${origin}/auth/callback`}})
    : await auth.signInWithPassword({email:body.email,password:body.password});
  if (result.error) return Response.json({error:"Prijava ali registracija ni uspela. Preveri podatke in stanje potrditve e-pošte."},{status:400});
  return Response.json(result.data.session ? {ok:true} : {notice:"Preveri e-pošto in potrdi svoj račun."});
}
