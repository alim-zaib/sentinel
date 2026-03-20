import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import { SYSTEM_PROMPT } from "@/lib/prompts/system";
import type { LlmConfig } from "@/lib/api-keys";

// ---------------------------------------------------------------------------
// Provider-agnostic helpers
// ---------------------------------------------------------------------------

function getAnthropicClient(apiKey: string): Anthropic {
  return new Anthropic({ apiKey });
}

function getOpenAIClient(apiKey: string): OpenAI {
  return new OpenAI({ apiKey });
}

/**
 * Send a prompt to the configured LLM and return the raw text response.
 */
async function chatCompletion(
  config: LlmConfig,
  userPrompt: string,
  opts: { maxTokens?: number; temperature?: number } = {}
): Promise<string> {
  const { maxTokens = 4096, temperature = 0.3 } = opts;

  if (config.provider === "openai") {
    const client = getOpenAIClient(config.apiKey);
    const response = await client.chat.completions.create({
      model: config.modelName,
      max_tokens: maxTokens,
      temperature,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
    });
    return response.choices[0]?.message?.content ?? "";
  }

  // Default: Anthropic
  const client = getAnthropicClient(config.apiKey);
  const response = await client.messages.create({
    model: config.modelName,
    max_tokens: maxTokens,
    temperature,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: userPrompt }],
  });

  return response.content[0].type === "text" ? response.content[0].text : "";
}

// ---------------------------------------------------------------------------
// Analysis
// ---------------------------------------------------------------------------

export interface AnalysisResult {
  currentSituation: string;
  longTermThesis: string;
  valuationCheck: string;
  whatToWatch: string;
  verdict: string;
  sentimentScore: number;
}

export async function generateAnalysis(
  userPrompt: string,
  config: LlmConfig
): Promise<AnalysisResult> {
  const text = await chatCompletion(config, userPrompt);

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Failed to parse analysis response as JSON");
  }

  const parsed = JSON.parse(jsonMatch[0]);

  const required = [
    "currentSituation",
    "longTermThesis",
    "valuationCheck",
    "whatToWatch",
    "verdict",
    "sentimentScore",
  ] as const;

  for (const field of required) {
    if (parsed[field] === undefined) {
      throw new Error(`Analysis response missing required field: ${field}`);
    }
  }

  return {
    currentSituation: String(parsed.currentSituation),
    longTermThesis: String(parsed.longTermThesis),
    valuationCheck: String(parsed.valuationCheck),
    whatToWatch: String(parsed.whatToWatch),
    verdict: String(parsed.verdict),
    sentimentScore: Math.max(-1, Math.min(1, Number(parsed.sentimentScore))),
  };
}

// ---------------------------------------------------------------------------
// Comparison
// ---------------------------------------------------------------------------

export interface ComparisonResult {
  metricsTable: Record<string, Record<string, string>>;
  analysis: string;
  recommendation: string;
}

export async function generateComparison(
  userPrompt: string,
  config: LlmConfig
): Promise<ComparisonResult> {
  const text = await chatCompletion(config, userPrompt);

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Failed to parse comparison response as JSON");
  }

  const parsed = JSON.parse(jsonMatch[0]);

  if (!parsed.metricsTable || !parsed.analysis || !parsed.recommendation) {
    throw new Error("Comparison response missing required fields");
  }

  return {
    metricsTable: parsed.metricsTable,
    analysis: String(parsed.analysis),
    recommendation: String(parsed.recommendation),
  };
}

// ---------------------------------------------------------------------------
// Briefing
// ---------------------------------------------------------------------------

export interface BriefingResult {
  marketSummary: string;
  watchlistHighlights: {
    ticker: string;
    headline: string;
    detail: string;
    signal: "bullish" | "bearish" | "neutral";
  }[];
  upcomingEvents: {
    date: string;
    event: string;
    tickers: string[];
    importance: "high" | "medium" | "low";
  }[];
}

export async function generateBriefing(
  userPrompt: string,
  config: LlmConfig
): Promise<BriefingResult> {
  const text = await chatCompletion(config, userPrompt);

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Failed to parse briefing response as JSON");
  }

  const parsed = JSON.parse(jsonMatch[0]);

  if (
    !parsed.marketSummary ||
    !Array.isArray(parsed.watchlistHighlights) ||
    !Array.isArray(parsed.upcomingEvents)
  ) {
    throw new Error("Briefing response missing required fields");
  }

  return {
    marketSummary: String(parsed.marketSummary),
    watchlistHighlights: parsed.watchlistHighlights.map(
      (h: Record<string, unknown>) => ({
        ticker: String(h.ticker),
        headline: String(h.headline),
        detail: String(h.detail),
        signal: ["bullish", "bearish", "neutral"].includes(h.signal as string)
          ? (h.signal as "bullish" | "bearish" | "neutral")
          : "neutral",
      })
    ),
    upcomingEvents: parsed.upcomingEvents.map(
      (e: Record<string, unknown>) => ({
        date: String(e.date),
        event: String(e.event),
        tickers: Array.isArray(e.tickers)
          ? (e.tickers as string[]).map(String)
          : [],
        importance: ["high", "medium", "low"].includes(e.importance as string)
          ? (e.importance as "high" | "medium" | "low")
          : "medium",
      })
    ),
  };
}

// ---------------------------------------------------------------------------
// News scoring
// ---------------------------------------------------------------------------

export interface NewsScoreResult {
  id: string;
  score: number;
  summary: string;
}

export async function scoreNews(
  userPrompt: string,
  config: LlmConfig
): Promise<NewsScoreResult[]> {
  const text = await chatCompletion(config, userPrompt, {
    maxTokens: 2048,
    temperature: 0,
  });

  const jsonMatch = text.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    throw new Error("Failed to parse news score response as JSON");
  }

  const parsed = JSON.parse(jsonMatch[0]);

  if (!Array.isArray(parsed)) {
    throw new Error("News score response is not an array");
  }

  return parsed.map((item: Record<string, unknown>) => ({
    id: String(item.id),
    score: Math.max(1, Math.min(5, Number(item.score) || 1)),
    summary: String(item.summary ?? "").slice(0, 120),
  }));
}

// ---------------------------------------------------------------------------
// Question answering (non-streaming)
// ---------------------------------------------------------------------------

export async function answerQuestion(
  userPrompt: string,
  config: LlmConfig
): Promise<string> {
  return chatCompletion(config, userPrompt, {
    maxTokens: 2048,
    temperature: 0.5,
  });
}

// ---------------------------------------------------------------------------
// Question streaming
// ---------------------------------------------------------------------------

/**
 * Creates a streaming question response.
 * Returns { stream, getFullText } where stream is a ReadableStream<Uint8Array>
 * and getFullText() returns the accumulated answer after the stream closes.
 */
export function createQuestionStream(
  userPrompt: string,
  config: LlmConfig
): {
  stream: ReadableStream<Uint8Array>;
  getFullText: () => string;
} {
  let fullText = "";
  const encoder = new TextEncoder();

  if (config.provider === "openai") {
    const client = getOpenAIClient(config.apiKey);

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          const openaiStream = await client.chat.completions.create({
            model: config.modelName,
            max_tokens: 2048,
            temperature: 0.5,
            stream: true,
            messages: [
              { role: "system", content: SYSTEM_PROMPT },
              { role: "user", content: userPrompt },
            ],
          });

          for await (const chunk of openaiStream) {
            const text = chunk.choices[0]?.delta?.content ?? "";
            if (text) {
              fullText += text;
              controller.enqueue(encoder.encode(text));
            }
          }
          controller.close();
        } catch (err) {
          controller.error(err);
        }
      },
    });

    return { stream, getFullText: () => fullText };
  }

  // Default: Anthropic
  const client = getAnthropicClient(config.apiKey);

  const messageStream = client.messages.stream({
    model: config.modelName,
    max_tokens: 2048,
    temperature: 0.5,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: userPrompt }],
  });

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        messageStream.on("text", (text) => {
          fullText += text;
          controller.enqueue(encoder.encode(text));
        });

        await messageStream.finalMessage();
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });

  return { stream, getFullText: () => fullText };
}
