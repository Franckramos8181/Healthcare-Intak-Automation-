import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { documentId } = await req.json();

    const document = await prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    await prisma.document.update({
      where: { id: documentId },
      data: { status: "PROCESSING" },
    });

    const pythonApiUrl = process.env.PYTHON_API_URL || "http://localhost:8000";

    try {
      const aiResponse = await fetch(`${pythonApiUrl}/api/extract`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileUrl: document.fileUrl,
          mimeType: document.mimeType,
          fileName: document.fileName,
        }),
      });

      if (aiResponse.ok) {
        const extractionResult = await aiResponse.json();

        await prisma.document.update({
          where: { id: documentId },
          data: {
            status: "EXTRACTED",
            type: extractionResult.documentType || "OTHER",
            extractedData: extractionResult.data,
            summary: extractionResult.summary,
          },
        });

        return NextResponse.json({
          documentId,
          documentType: extractionResult.documentType,
          extractedData: extractionResult.data,
          summary: extractionResult.summary,
        });
      }
    } catch {
      // Python API unavailable — mark as uploaded for manual review
    }

    await prisma.document.update({
      where: { id: documentId },
      data: { status: "UPLOADED" },
    });

    return NextResponse.json({
      documentId,
      documentType: "OTHER",
      extractedData: null,
      summary: null,
    });
  } catch (error) {
    console.error("Document processing error:", error);
    return NextResponse.json(
      { error: "Failed to process document" },
      { status: 500 }
    );
  }
}
