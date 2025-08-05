import { NextRequest, NextResponse } from "next/server";
import { getUploadUrl, generateDocumentKey } from "@/lib/s3";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { patientId, fileName, contentType, fileSize } = await req.json();

    const patient = await prisma.patient.findUnique({
      where: { id: patientId },
    });

    if (!patient) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 });
    }

    const fileKey = generateDocumentKey(
      patient.organizationId,
      patientId,
      fileName
    );

    const document = await prisma.document.create({
      data: {
        patientId,
        type: "OTHER",
        status: "UPLOADED",
        fileName,
        fileUrl: fileKey,
        fileSize,
        mimeType: contentType,
      },
    });

    const uploadUrl = await getUploadUrl(fileKey, contentType);

    return NextResponse.json({
      uploadUrl,
      documentId: document.id,
      fileKey,
    });
  } catch (error) {
    console.error("Upload URL generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate upload URL" },
      { status: 500 }
    );
  }
}
