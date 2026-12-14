import { authClient, hosted } from "../../../lib/persistence";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const recover = url.searchParams.get("recover") === "1";
  if (hosted && code) {
    const {error} = await (await authClient()).auth.exchangeCodeForSession(code);
    if (!error) return Response.redirect(new URL(recover ? "/?nastavi-geslo=1" : "/", process.env.G27_APP_URL ?? process.env.APP_URL ?? url.origin));
  }
  return Response.redirect(new URL("/?povezava=napaka", process.env.G27_APP_URL ?? process.env.APP_URL ?? url.origin));
}
