import { NextResponse } from "next/server";
import { z } from "zod";
import { routeChat } from "@/lib/ai/router";
import { modeDirective } from "@/lib/ai/prompt";

export const runtime = "nodejs";

const Body = z.object({
  mode: z.enum(["quick", "normal", "detailed", "advanced", "master"]),
  output: z.enum(["short", "default", "long", "veryLong", "max"]),
  systemPrompt: z.string(),
  worldContext: z.string(),
  history: z.array(
    z.object({ role: z.enum(["user", "assistant"]), content: z.string() })
  ),
  userMessage: z.string().min(1).max(20000),
});

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = Body.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }
  const data = parsed.data;
  const systemWithDirective = `${data.systemPrompt}\n\n${modeDirective(data.mode, data.output)}`;
  try {
    const result = await routeChat({
      mode: data.mode,
      output: data.output,
      systemPrompt: systemWithDirective,
      worldContext: data.worldContext,
      history: data.history,
      userMessage: data.userMessage,
    });
    return NextResponse.json(result);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "AI provider error" }, { status: 500 });
  }
}
