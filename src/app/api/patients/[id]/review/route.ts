import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await req.formData();
  const action = formData.get("action") as string;

  const intakeForm = await prisma.intakeForm.findFirst({
    where: { patientId: params.id },
    orderBy: { createdAt: "desc" },
  });

  if (!intakeForm) {
    return NextResponse.json({ error: "Intake form not found" }, { status: 404 });
  }

  let newStatus: string;
  switch (action) {
    case "approve":
      newStatus = "APPROVED";
      break;
    case "reject":
      newStatus = "REJECTED";
      break;
    case "request-info":
      newStatus = "INCOMPLETE";
      break;
    case "in-review":
      newStatus = "IN_REVIEW";
      break;
    default:
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  await prisma.intakeForm.update({
    where: { id: intakeForm.id },
    data: {
      status: newStatus as any,
      reviewedAt: new Date(),
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: (session.user as any).id,
      action: `intake_${action}`,
      entity: "IntakeForm",
      entityId: intakeForm.id,
      details: { previousStatus: intakeForm.status, newStatus },
    },
  });

  return NextResponse.redirect(
    new URL(`/dashboard/patients/${params.id}`, req.url)
  );
}
