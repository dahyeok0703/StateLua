import { NextResponse } from "next/server";
import { z } from "zod";
import { routeAnalyze } from "@/lib/ai/router";

export const runtime = "nodejs";

const Body = z.object({
  depth: z.enum(["basic", "detailed", "ultra"]),
  userNote: z.string().min(1),
  genre: z.string(),
  leaderRole: z.string(),
});

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = Body.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }
  try {
    const result = await routeAnalyze(parsed.data);
    return NextResponse.json(result);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Analysis error" }, { status: 500 });
  }
}
