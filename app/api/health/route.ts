import { NextResponse } from "next/server";
import { isMockMode } from "@/lib/ai/router";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    ok: true,
    mock: isMockMode(),
  });
}
