import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { encrypt } from "@/lib/encryption";
import { getApiKeyStatus } from "@/lib/api-keys";

/**
 * GET /api/user/api-keys — Returns masked key status (never full keys).
 */
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const status = await getApiKeyStatus(session.user.id);
  return NextResponse.json(status);
}

/**
 * PATCH /api/user/api-keys — Save encrypted API keys or change LLM provider.
 * Accepts { anthropicApiKey?, openaiApiKey?, llmProvider? }
 * Pass null or empty string to remove a key.
 */
export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: {
    anthropicApiKey?: string | null;
    openaiApiKey?: string | null;
    llmProvider?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const updates: Record<string, string | null> = {};

  // Handle Anthropic key
  if (body.anthropicApiKey !== undefined) {
    const key = body.anthropicApiKey?.trim() || null;
    if (key) {
      if (!key.startsWith("sk-ant-")) {
        return NextResponse.json(
          { error: "Invalid Anthropic API key format. Keys start with 'sk-ant-'" },
          { status: 400 }
        );
      }
      updates.encryptedAnthropicKey = encrypt(key);
    } else {
      updates.encryptedAnthropicKey = null;
    }
  }

  // Handle OpenAI key
  if (body.openaiApiKey !== undefined) {
    const key = body.openaiApiKey?.trim() || null;
    if (key) {
      if (!key.startsWith("sk-")) {
        return NextResponse.json(
          { error: "Invalid OpenAI API key format. Keys start with 'sk-'" },
          { status: 400 }
        );
      }
      updates.encryptedOpenaiKey = encrypt(key);
    } else {
      updates.encryptedOpenaiKey = null;
    }
  }

  // Handle LLM provider change
  if (body.llmProvider !== undefined) {
    if (!["anthropic", "openai"].includes(body.llmProvider)) {
      return NextResponse.json(
        { error: "Invalid LLM provider. Must be 'anthropic' or 'openai'" },
        { status: 400 }
      );
    }
    updates.llmProvider = body.llmProvider;
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "No updates provided" }, { status: 400 });
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: updates,
  });

  // Return updated status (masked)
  const status = await getApiKeyStatus(session.user.id);
  return NextResponse.json(status);
}
