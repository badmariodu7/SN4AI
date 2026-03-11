import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  const { sessionId } = await params;
  const body = await req.json();
  const events = Array.isArray(body.events) ? body.events : [];
  if (events.length === 0) return NextResponse.json({ ok: true });

  const session = await prisma.evalSession.findUnique({
    where: { id: sessionId },
  });
  if (!session) return NextResponse.json({ error: "Session introuvable" }, { status: 404 });

  const state = (session.adaptiveState as Record<string, unknown>) ?? {};
  const focusLog = (state.focusLog as Array<{ type: string; at: number }>) ?? [];
  const updated = [...focusLog, ...events];
  await prisma.evalSession.update({
    where: { id: sessionId },
    data: { adaptiveState: { ...state, focusLog: updated } },
  });
  return NextResponse.json({ ok: true });
}
