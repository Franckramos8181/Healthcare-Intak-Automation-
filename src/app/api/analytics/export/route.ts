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
  const type = searchParams.get("type") || "intakes";

  let csvContent = "";

  if (type === "intakes") {
    const intakes = await prisma.intakeForm.findMany({
      include: { patient: true },
      orderBy: { createdAt: "desc" },
    });

    csvContent = "Patient Name,DOB,Status,Insurance,Diagnosis,Submitted,Reviewed\n";
    csvContent += intakes
      .map(
        (i) =>
          `"${i.patient.firstName} ${i.patient.lastName}","${i.patient.dateOfBirth.toISOString().slice(0, 10)}","${i.status}","${i.insuranceProvider || ""}","${i.primaryDiagnosis || ""}","${i.submittedAt?.toISOString() || ""}","${i.reviewedAt?.toISOString() || ""}"`
      )
      .join("\n");
  } else if (type === "verifications") {
    const verifications = await prisma.insuranceVerification.findMany({
      include: { patient: true },
      orderBy: { createdAt: "desc" },
    });

    csvContent = "Patient Name,Insurance Provider,Policy Number,Status,Copay,Verified At\n";
    csvContent += verifications
      .map(
        (v) =>
          `"${v.patient.firstName} ${v.patient.lastName}","${v.insuranceProvider}","${v.policyNumber}","${v.status}","${v.copay || ""}","${v.verifiedAt?.toISOString() || ""}"`
      )
      .join("\n");
  } else if (type === "audit") {
    const logs = await prisma.auditLog.findMany({
      include: { user: { select: { firstName: true, lastName: true, email: true } } },
      orderBy: { createdAt: "desc" },
      take: 1000,
    });

    csvContent = "Timestamp,User,Action,Entity,Entity ID\n";
    csvContent += logs
      .map(
        (l) =>
          `"${l.createdAt.toISOString()}","${l.user ? `${l.user.firstName} ${l.user.lastName}` : "System"}","${l.action}","${l.entity}","${l.entityId || ""}"`
      )
      .join("\n");
  }

  return new NextResponse(csvContent, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="${type}-report-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
