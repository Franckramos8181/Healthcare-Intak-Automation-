import { prisma } from "@/lib/prisma";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { IntakeQueue } from "@/components/dashboard/intake-queue";

async function getStats() {
  const [totalIntakes, pendingReview, incompleteIntakes] = await Promise.all([
    prisma.intakeForm.count(),
    prisma.intakeForm.count({ where: { status: "PENDING" } }),
    prisma.intakeForm.count({ where: { status: "INCOMPLETE" } }),
  ]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const completedToday = await prisma.intakeForm.count({
    where: {
      status: "APPROVED",
      reviewedAt: { gte: today },
    },
  });

  return { totalIntakes, pendingReview, completedToday, incompleteIntakes };
}

async function getIntakes() {
  const intakes = await prisma.intakeForm.findMany({
    include: {
      patient: {
        include: {
          documents: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return intakes.map((intake) => ({
    id: intake.patient.id,
    patientName: `${intake.patient.firstName} ${intake.patient.lastName}`,
    status: intake.status,
    submittedAt: intake.submittedAt?.toISOString() || intake.createdAt.toISOString(),
    guardianName: intake.guardianName || "N/A",
    insuranceProvider: intake.insuranceProvider || "N/A",
    documentsCount: intake.patient.documents.length,
    missingDocs: 0,
  }));
}

export default async function DashboardPage() {
  const [stats, intakes] = await Promise.all([getStats(), getIntakes()]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Manage patient intakes and review submissions
        </p>
      </div>
      <StatsCards stats={stats} />
      <IntakeQueue intakes={intakes} />
    </div>
  );
}
