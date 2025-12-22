import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await hash("admin123456", 12);

  const org = await prisma.organization.upsert({
    where: { id: "demo-org-001" },
    update: {},
    create: {
      id: "demo-org-001",
      name: "Bright Horizons ABA Therapy",
      address: "123 Healthcare Lane, Suite 200",
      phone: "(555) 123-4567",
      email: "info@brighthorizonsaba.com",
      npi: "1234567890",
    },
  });

  await prisma.user.upsert({
    where: { email: "admin@brighthorizonsaba.com" },
    update: {},
    create: {
      email: "admin@brighthorizonsaba.com",
      hashedPassword,
      firstName: "Sarah",
      lastName: "Johnson",
      role: "ADMIN",
      organizationId: org.id,
    },
  });

  await prisma.user.upsert({
    where: { email: "coordinator@brighthorizonsaba.com" },
    update: {},
    create: {
      email: "coordinator@brighthorizonsaba.com",
      hashedPassword,
      firstName: "Emily",
      lastName: "Chen",
      role: "COORDINATOR",
      organizationId: org.id,
    },
  });

  await prisma.user.upsert({
    where: { email: "provider@brighthorizonsaba.com" },
    update: {},
    create: {
      email: "provider@brighthorizonsaba.com",
      hashedPassword,
      firstName: "Dr. Michael",
      lastName: "Torres",
      role: "PROVIDER",
      organizationId: org.id,
    },
  });

  console.log("Seed data created successfully");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
