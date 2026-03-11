import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const raw = searchParams.get("accessCode") ?? "";
  const accessCode = raw.trim().toUpperCase();
  if (!accessCode || accessCode.length > 20) {
    return NextResponse.json({
      valid: false,
      academicLevel: null,
    });
  }

  const now = new Date();
  const evaluation = await prisma.evaluation.findUnique({
    where: { accessCode },
    select: { academicLevel: true, status: true, startAt: true, endAt: true },
  });

  if (!evaluation) {
    return NextResponse.json({
      valid: false,
      academicLevel: null,
    });
  }
  if (evaluation.status === "draft") {
    return NextResponse.json({
      valid: false,
      academicLevel: null,
    });
  }
  if (evaluation.startAt && now < evaluation.startAt) {
    return NextResponse.json({
      valid: false,
      academicLevel: null,
    });
  }
  if (evaluation.endAt && now > evaluation.endAt) {
    return NextResponse.json({
      valid: false,
      academicLevel: null,
    });
  }

  return NextResponse.json({
    valid: true,
    academicLevel: evaluation.academicLevel ?? null,
  });
}
