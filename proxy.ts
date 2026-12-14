import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

// The preview branch only contains the digest. The access code is shared privately.
const expected = Buffer.from("c1270926e14ad8472da263d98420e285ed1ea7b9801e5a3ac482d509401ba1d9", "hex");

export function proxy(request: NextRequest) {
  const header = request.headers.get("authorization");
  if (header?.startsWith("Basic ") && header.length <= 512) {
    const credential = Buffer.from(header.slice(6), "base64");
    const actual = createHash("sha256").update(credential).digest();
    if (timingSafeEqual(expected, actual)) return NextResponse.next();
  }
  return new NextResponse("Zasebni predogled igre G-27", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="G-27", charset="UTF-8"',
      "Cache-Control": "private, no-store",
    },
  });
}
