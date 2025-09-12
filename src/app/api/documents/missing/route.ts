import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { detectMissingDocuments } from "@/lib/missing-docs";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const patientId = searchParams.get("patientId");

  if (!patientId) {
    return NextResponse.json({ error: "patientId required" }, { status: 400 });
  }

  const patient = await prisma.patient.findUnique({
    where: { id: patientId },
    include: {
      intakeForms: { orderBy: { createdAt: "desc" }, take: 1 },
      documents: { select: { type: true } },
    },
  });

  if (!patient) {
    return NextResponse.json({ error: "Patient not found" }, { status: 404 });
  }

  const insuranceProvider = patient.intakeForms[0]?.insuranceProvider || "default";
  const uploadedTypes = patient.documents.map((d) => d.type);
  const result = detectMissingDocuments(insuranceProvider, uploadedTypes);

  return NextResponse.json(result);
}
