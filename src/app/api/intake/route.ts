import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { patient, guardian, insurance, medical } = body;

    const org = await prisma.organization.findFirst();
    if (!org) {
      return NextResponse.json(
        { error: "No organization configured" },
        { status: 500 }
      );
    }

    const newPatient = await prisma.patient.create({
      data: {
        firstName: patient.firstName,
        lastName: patient.lastName,
        dateOfBirth: new Date(patient.dateOfBirth),
        gender: patient.gender,
        phone: patient.phone,
        email: patient.email,
        address: patient.address,
        city: patient.city,
        state: patient.state,
        zipCode: patient.zipCode,
        organizationId: org.id,
      },
    });

    const intakeForm = await prisma.intakeForm.create({
      data: {
        patientId: newPatient.id,
        status: "PENDING",
        guardianName: guardian.name,
        guardianPhone: guardian.phone,
        guardianEmail: guardian.email,
        guardianRelation: guardian.relation,
        insuranceProvider: insurance.provider,
        insurancePolicyNumber: insurance.policyNumber,
        insuranceGroupNumber: insurance.groupNumber,
        primaryDiagnosis: medical.primaryDiagnosis,
        referralSource: medical.referralSource,
        medicalHistory: medical.medicalHistory,
        medications: medical.medications,
        allergies: medical.allergies,
        submittedAt: new Date(),
      },
    });

    return NextResponse.json(
      { success: true, intakeFormId: intakeForm.id, patientId: newPatient.id },
      { status: 201 }
    );
  } catch (error) {
    console.error("Intake submission error:", error);
    return NextResponse.json(
      { error: "Failed to process intake form" },
      { status: 500 }
    );
  }
}
