import { prisma } from "@/lib/prisma";
import { decrypt } from "@/lib/encryption";

export type LlmProvider = "anthropic" | "openai";

export interface LlmConfig {
  provider: LlmProvider;
  apiKey: string;
  modelName: string;
}

const MODEL_MAP: Record<LlmProvider, string> = {
  anthropic: "claude-sonnet-4-20250514",
  openai: "gpt-4o",
};

/**
 * Resolve the user's Anthropic API key.
 */
export async function getAnthropicApiKey(
  userId: string
): Promise<string | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { encryptedAnthropicKey: true },
  });

  if (!user?.encryptedAnthropicKey) return null;

  try {
    return decrypt(user.encryptedAnthropicKey);
  } catch {
    return null;
  }
}

/**
 * Resolve the user's OpenAI API key.
 */
export async function getOpenaiApiKey(
  userId: string
): Promise<string | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { encryptedOpenaiKey: true },
  });

  if (!user?.encryptedOpenaiKey) return null;

  try {
    return decrypt(user.encryptedOpenaiKey);
  } catch {
    return null;
  }
}

/**
 * Resolve the user's chosen LLM provider, API key, and model name.
 * Returns null if the user hasn't set a key for their chosen provider.
 */
export async function getLlmConfig(
  userId: string
): Promise<LlmConfig | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      llmProvider: true,
      encryptedAnthropicKey: true,
      encryptedOpenaiKey: true,
    },
  });

  if (!user) return null;

  const provider = (user.llmProvider === "openai" ? "openai" : "anthropic") as LlmProvider;

  const encryptedKey =
    provider === "anthropic"
      ? user.encryptedAnthropicKey
      : user.encryptedOpenaiKey;

  if (!encryptedKey) return null;

  try {
    const apiKey = decrypt(encryptedKey);
    return { provider, apiKey, modelName: MODEL_MAP[provider] };
  } catch {
    return null;
  }
}

/**
 * Check which API keys a user has configured (without exposing full keys).
 */
export async function getApiKeyStatus(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      encryptedAnthropicKey: true,
      encryptedOpenaiKey: true,
      llmProvider: true,
    },
  });

  if (!user)
    return {
      hasAnthropicKey: false,
      anthropicKeyHint: null,
      hasOpenaiKey: false,
      openaiKeyHint: null,
      llmProvider: "anthropic" as LlmProvider,
    };

  let anthropicKeyHint: string | null = null;
  let openaiKeyHint: string | null = null;

  if (user.encryptedAnthropicKey) {
    try {
      const key = decrypt(user.encryptedAnthropicKey);
      anthropicKeyHint = "••••" + key.slice(-4);
    } catch {
      anthropicKeyHint = null;
    }
  }

  if (user.encryptedOpenaiKey) {
    try {
      const key = decrypt(user.encryptedOpenaiKey);
      openaiKeyHint = "••••" + key.slice(-4);
    } catch {
      openaiKeyHint = null;
    }
  }

  return {
    hasAnthropicKey: !!user.encryptedAnthropicKey,
    anthropicKeyHint,
    hasOpenaiKey: !!user.encryptedOpenaiKey,
    openaiKeyHint,
    llmProvider: (user.llmProvider === "openai" ? "openai" : "anthropic") as LlmProvider,
  };
}
