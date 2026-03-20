import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ ticker: string; id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  let body: { wasHelpful?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (typeof body.wasHelpful !== "boolean") {
    return NextResponse.json(
      { error: "wasHelpful must be a boolean" },
      { status: 400 }
    );
  }

  // Verify ownership
  const question = await prisma.stockQuestion.findFirst({
    where: { id, userId: session.user.id },
  });

  if (!question) {
    return NextResponse.json(
      { error: "Question not found" },
      { status: 404 }
    );
  }

  const updated = await prisma.stockQuestion.update({
    where: { id },
    data: { wasHelpful: body.wasHelpful },
  });

  return NextResponse.json({
    id: updated.id,
    wasHelpful: updated.wasHelpful,
  });
}
