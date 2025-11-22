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
  const startDate = searchParams.get("start")
    ? new Date(searchParams.get("start")!)
    : new Date(new Date().setMonth(new Date().getMonth() - 3));
  const endDate = searchParams.get("end")
    ? new Date(searchParams.get("end")!)
    : new Date();

  const dateFilter = {
    createdAt: { gte: startDate, lte: endDate },
  };

  const [
    totalIntakes,
    intakesByStatus,
    totalDocuments,
    documentsByStatus,
    totalVerifications,
    verificationsByStatus,
    totalReferrals,
    referralsByStatus,
    totalAppointments,
    recentIntakes,
  ] = await Promise.all([
    prisma.intakeForm.count({ where: dateFilter }),
    prisma.intakeForm.groupBy({
      by: ["status"],
      _count: true,
      where: dateFilter,
    }),
    prisma.document.count({ where: dateFilter }),
    prisma.document.groupBy({
      by: ["status"],
      _count: true,
      where: dateFilter,
    }),
    prisma.insuranceVerification.count({ where: dateFilter }),
    prisma.insuranceVerification.groupBy({
      by: ["status"],
      _count: true,
      where: dateFilter,
    }),
    prisma.referral.count({ where: dateFilter }),
    prisma.referral.groupBy({
      by: ["status"],
      _count: true,
      where: dateFilter,
    }),
    prisma.appointment.count({ where: dateFilter }),
    prisma.intakeForm.findMany({
      where: dateFilter,
      select: { createdAt: true, status: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const monthlyIntakes = recentIntakes.reduce(
    (acc: Record<string, number>, intake) => {
      const month = intake.createdAt.toISOString().slice(0, 7);
      acc[month] = (acc[month] || 0) + 1;
      return acc;
    },
    {}
  );

  const approvedCount =
    intakesByStatus.find((s) => s.status === "APPROVED")?._count || 0;
  const conversionRate =
    totalIntakes > 0 ? ((approvedCount / totalIntakes) * 100).toFixed(1) : "0";

  const verifiedCount =
    verificationsByStatus.find((s) => s.status === "VERIFIED")?._count || 0;
  const verificationRate =
    totalVerifications > 0
      ? ((verifiedCount / totalVerifications) * 100).toFixed(1)
      : "0";

  return NextResponse.json({
    overview: {
      totalIntakes,
      totalDocuments,
      totalVerifications,
      totalReferrals,
      totalAppointments,
      conversionRate: `${conversionRate}%`,
      verificationRate: `${verificationRate}%`,
    },
    intakesByStatus: intakesByStatus.map((s) => ({
      status: s.status,
      count: s._count,
    })),
    documentsByStatus: documentsByStatus.map((s) => ({
      status: s.status,
      count: s._count,
    })),
    verificationsByStatus: verificationsByStatus.map((s) => ({
      status: s.status,
      count: s._count,
    })),
    referralsByStatus: referralsByStatus.map((s) => ({
      status: s.status,
      count: s._count,
    })),
    monthlyIntakes: Object.entries(monthlyIntakes).map(([month, count]) => ({
      month,
      count,
    })),
  });
}
