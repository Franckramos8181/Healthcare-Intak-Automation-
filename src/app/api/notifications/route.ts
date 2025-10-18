import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendEmail, documentRequestTemplate, statusUpdateTemplate } from "@/lib/email";
import { sendSMS, formatMissingDocsMessage, formatStatusUpdateMessage } from "@/lib/twilio";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { type, patientId, data } = body;

    const patient = await prisma.patient.findUnique({
      where: { id: patientId },
      include: {
        intakeForms: { orderBy: { createdAt: "desc" }, take: 1 },
      },
    });

    if (!patient) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 });
    }

    const intake = patient.intakeForms[0];
    const guardianEmail = intake?.guardianEmail;
    const guardianPhone = intake?.guardianPhone;
    const guardianName = intake?.guardianName || "Guardian";

    const results: { channel: string; success: boolean; error?: string }[] = [];

    if (type === "missing-documents") {
      const missingDocs = data.missingDocs || [];

      if (guardianEmail) {
        try {
          await sendEmail({
            to: guardianEmail,
            subject: "Additional Documents Required — IntakeFlow AI",
            html: documentRequestTemplate(
              guardianName,
              missingDocs,
              `${process.env.NEXTAUTH_URL}/intake/upload/${patientId}`
            ),
          });
          results.push({ channel: "email", success: true });
        } catch (e: any) {
          results.push({ channel: "email", success: false, error: e.message });
        }
      }

      if (guardianPhone) {
        try {
          await sendSMS(
            guardianPhone,
            formatMissingDocsMessage(
              `${patient.firstName} ${patient.lastName}`,
              missingDocs
            )
          );
          results.push({ channel: "sms", success: true });
        } catch (e: any) {
          results.push({ channel: "sms", success: false, error: e.message });
        }
      }
    } else if (type === "status-update") {
      const status = data.status;
      const message = data.message || "";

      if (guardianEmail) {
        try {
          await sendEmail({
            to: guardianEmail,
            subject: `Intake Status Update — ${status}`,
            html: statusUpdateTemplate(
              guardianName,
              `${patient.firstName} ${patient.lastName}`,
              status,
              message
            ),
          });
          results.push({ channel: "email", success: true });
        } catch (e: any) {
          results.push({ channel: "email", success: false, error: e.message });
        }
      }

      if (guardianPhone) {
        try {
          await sendSMS(
            guardianPhone,
            formatStatusUpdateMessage(
              `${patient.firstName} ${patient.lastName}`,
              status
            )
          );
          results.push({ channel: "sms", success: true });
        } catch (e: any) {
          results.push({ channel: "sms", success: false, error: e.message });
        }
      }
    }

    await prisma.auditLog.create({
      data: {
        userId: (session.user as any).id,
        action: `notification_${type}`,
        entity: "Patient",
        entityId: patientId,
        details: { type, results },
      },
    });

    return NextResponse.json({ results });
  } catch (error) {
    console.error("Notification error:", error);
    return NextResponse.json(
      { error: "Failed to send notifications" },
      { status: 500 }
    );
  }
}
