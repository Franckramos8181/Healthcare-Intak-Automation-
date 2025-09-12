import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { summarizeDocument } from "@/lib/openai";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { documentId } = await req.json();

    const document = await prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    const extractedText =
      typeof document.extractedData === "object" && document.extractedData
        ? JSON.stringify(document.extractedData)
        : "";

    if (!extractedText || extractedText.length < 20) {
      return NextResponse.json(
        { error: "No extracted text available for summarization" },
        { status: 400 }
      );
    }

    const summary = await summarizeDocument(extractedText);

    await prisma.document.update({
      where: { id: documentId },
      data: { summary },
    });

    return NextResponse.json({ documentId, summary });
  } catch (error) {
    console.error("Summarization error:", error);
    return NextResponse.json(
      { error: "Failed to summarize document" },
      { status: 500 }
    );
  }
}
