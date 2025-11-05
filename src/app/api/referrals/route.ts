import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");

  const where: any = {};
  if (status && status !== "ALL") where.status = status;

  const referrals = await prisma.referral.findMany({
    where,
    include: {
      patient: { select: { firstName: true, lastName: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(referrals);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const referral = await prisma.referral.create({
      data: {
        referringProvider: body.referringProvider,
        referringNpi: body.referringNpi,
        referringPhone: body.referringPhone,
        referringEmail: body.referringEmail,
        patientFirstName: body.patientFirstName,
        patientLastName: body.patientLastName,
        patientDob: new Date(body.patientDob),
        diagnosisCodes: body.diagnosisCodes,
        recommendedServices: body.recommendedServices,
        urgency: body.urgency || "routine",
        notes: body.notes,
      },
    });

    return NextResponse.json(referral, { status: 201 });
  } catch (error) {
    console.error("Referral creation error:", error);
    return NextResponse.json(
      { error: "Failed to create referral" },
      { status: 500 }
    );
  }
}
