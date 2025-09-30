import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { verificationId, action, coverageDetails, notes } = body;

    const verification = await prisma.insuranceVerification.findUnique({
      where: { id: verificationId },
    });

    if (!verification) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const updateData: any = {
      verifiedBy: (session.user as any).id,
      verifiedAt: new Date(),
      notes,
    };

    if (action === "verify") {
      updateData.status = "VERIFIED";
      updateData.eligibilityStart = coverageDetails?.eligibilityStart
        ? new Date(coverageDetails.eligibilityStart)
        : null;
      updateData.eligibilityEnd = coverageDetails?.eligibilityEnd
        ? new Date(coverageDetails.eligibilityEnd)
        : null;
      updateData.copay = coverageDetails?.copay;
      updateData.deductible = coverageDetails?.deductible;
      updateData.coinsurance = coverageDetails?.coinsurance;
      updateData.priorAuthRequired = coverageDetails?.priorAuthRequired || false;
      updateData.priorAuthNumber = coverageDetails?.priorAuthNumber;
      updateData.coverageDetails = coverageDetails;
    } else if (action === "deny") {
      updateData.status = "DENIED";
    } else if (action === "review") {
      updateData.status = "NEEDS_REVIEW";
    }

    const updated = await prisma.insuranceVerification.update({
      where: { id: verificationId },
      data: updateData,
    });

    await prisma.auditLog.create({
      data: {
        userId: (session.user as any).id,
        action: `insurance_${action}`,
        entity: "InsuranceVerification",
        entityId: verificationId,
        details: { status: updated.status },
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Verification error:", error);
    return NextResponse.json(
      { error: "Failed to update verification" },
      { status: 500 }
    );
  }
}
