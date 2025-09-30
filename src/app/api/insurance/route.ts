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
  const patientId = searchParams.get("patientId");

  const where: any = {};
  if (status) where.status = status;
  if (patientId) where.patientId = patientId;

  const verifications = await prisma.insuranceVerification.findMany({
    where,
    include: {
      patient: { select: { firstName: true, lastName: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(verifications);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();

    const verification = await prisma.insuranceVerification.create({
      data: {
        patientId: body.patientId,
        insuranceProvider: body.insuranceProvider,
        policyNumber: body.policyNumber,
        groupNumber: body.groupNumber,
        subscriberName: body.subscriberName,
        subscriberDob: body.subscriberDob ? new Date(body.subscriberDob) : null,
        status: "PENDING",
      },
    });

    return NextResponse.json(verification, { status: 201 });
  } catch (error) {
    console.error("Insurance verification error:", error);
    return NextResponse.json(
      { error: "Failed to create verification" },
      { status: 500 }
    );
  }
}
