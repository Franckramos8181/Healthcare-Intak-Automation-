import { NextRequest, NextResponse } from "next/server";
import { verifySignature } from "@/lib/integrations/webhook";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const signature = req.headers.get("x-webhook-signature");
    const eventType = req.headers.get("x-webhook-event");
    const body = await req.text();

    if (!signature || !eventType) {
      return NextResponse.json(
        { error: "Missing webhook headers" },
        { status: 400 }
      );
    }

    const webhookSecret = process.env.WEBHOOK_INCOMING_SECRET || "";
    if (webhookSecret && !verifySignature(body, signature, webhookSecret)) {
      return NextResponse.json(
        { error: "Invalid signature" },
        { status: 401 }
      );
    }

    const data = JSON.parse(body);

    await prisma.auditLog.create({
      data: {
        action: `webhook_received_${eventType}`,
        entity: "Webhook",
        details: { eventType, data },
      },
    });

    switch (eventType) {
      case "eligibility.response":
        if (data.verificationId && data.status) {
          await prisma.insuranceVerification.update({
            where: { id: data.verificationId },
            data: {
              status: data.status === "eligible" ? "VERIFIED" : "DENIED",
              coverageDetails: data.coverageDetails,
              verifiedAt: new Date(),
            },
          });
        }
        break;

      case "patient.updated":
        if (data.patientId) {
          const updateFields: any = {};
          if (data.phone) updateFields.phone = data.phone;
          if (data.email) updateFields.email = data.email;
          if (data.address) updateFields.address = data.address;

          if (Object.keys(updateFields).length > 0) {
            await prisma.patient.update({
              where: { id: data.patientId },
              data: updateFields,
            });
          }
        }
        break;
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook processing error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
