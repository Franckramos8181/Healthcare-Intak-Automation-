import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateWebhookSecret } from "@/lib/integrations/webhook";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Return configured integrations from org settings
  const org = await prisma.organization.findUnique({
    where: { id: (session.user as any).organizationId },
  });

  return NextResponse.json({
    integrations: [
      {
        id: "emr-fhir",
        name: "EMR (FHIR)",
        type: "emr",
        enabled: false,
        description: "Connect to your EMR system via FHIR R4 API",
      },
      {
        id: "crm",
        name: "CRM",
        type: "crm",
        enabled: false,
        description: "Sync patient data with your CRM platform",
      },
      {
        id: "webhook-outgoing",
        name: "Outgoing Webhooks",
        type: "webhook",
        enabled: false,
        description: "Send real-time events to external systems",
      },
    ],
    webhookSecret: generateWebhookSecret(),
  });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { integrationId, config } = body;

  await prisma.auditLog.create({
    data: {
      userId: (session.user as any).id,
      action: "integration_configured",
      entity: "Integration",
      entityId: integrationId,
      details: { config: { ...config, apiKey: "[REDACTED]" } },
    },
  });

  return NextResponse.json({ success: true });
}
