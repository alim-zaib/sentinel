import { z } from "zod";

export const addToWatchlistSchema = z.object({
  ticker: z.string().min(1).max(10).regex(/^[A-Z0-9.]+$/, "Invalid ticker format"),
  name: z.string().min(1).max(200),
  assetType: z.enum(["STOCK", "ETF"]),
});

export const updateWatchlistItemSchema = z.object({
  priceTarget: z.number().positive().nullable().optional(),
  notes: z.string().max(2000).nullable().optional(),
  tags: z.array(z.string().max(50)).max(10).optional(),
});

export type AddToWatchlistInput = z.infer<typeof addToWatchlistSchema>;
export type UpdateWatchlistItemInput = z.infer<typeof updateWatchlistItemSchema>;
