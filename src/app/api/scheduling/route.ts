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
  const startDate = searchParams.get("start");
  const endDate = searchParams.get("end");
  const providerId = searchParams.get("providerId");

  const where: any = {};

  if (startDate && endDate) {
    where.startTime = {
      gte: new Date(startDate),
      lte: new Date(endDate),
    };
  }

  if (providerId) {
    where.providerId = providerId;
  }

  const appointments = await prisma.appointment.findMany({
    where,
    include: {
      patient: { select: { firstName: true, lastName: true } },
    },
    orderBy: { startTime: "asc" },
  });

  return NextResponse.json(appointments);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();

    const conflicting = await prisma.appointment.findFirst({
      where: {
        providerId: body.providerId,
        status: { in: ["SCHEDULED", "CONFIRMED"] },
        OR: [
          {
            startTime: { lt: new Date(body.endTime) },
            endTime: { gt: new Date(body.startTime) },
          },
        ],
      },
    });

    if (conflicting) {
      return NextResponse.json(
        { error: "Schedule conflict: provider is already booked for this time" },
        { status: 409 }
      );
    }

    const appointment = await prisma.appointment.create({
      data: {
        patientId: body.patientId,
        providerId: body.providerId,
        type: body.type,
        startTime: new Date(body.startTime),
        endTime: new Date(body.endTime),
        location: body.location,
        notes: body.notes,
      },
    });

    return NextResponse.json(appointment, { status: 201 });
  } catch (error) {
    console.error("Scheduling error:", error);
    return NextResponse.json(
      { error: "Failed to create appointment" },
      { status: 500 }
    );
  }
}
