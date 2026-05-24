import { z } from 'zod';

import { LoreTypeSchema } from '../types.js';
import type { LoreIndex } from '../core/lore-index.js';

export const SearchLoreInputSchema = z.object({
  query: z.string().min(1).describe('Substring to search for across title, aliases, tags, body'),
  type: LoreTypeSchema.optional(),
  limit: z.number().int().min(1).max(50).default(10),
});

export type SearchLoreInput = z.infer<typeof SearchLoreInputSchema>;

export function searchLore(index: LoreIndex, input: SearchLoreInput) {
  let results = index.search(input.query, input.limit * 4);
  if (input.type) {
    results = results.filter((r) => r.entry.type === input.type);
  }
  results = results.slice(0, input.limit);

  return {
    query: input.query,
    results: results.map((r) => ({
      id: r.entry.id,
      title: r.entry.title,
      type: r.entry.type,
      score: r.score,
      summary: r.entry.body.slice(0, 200),
    })),
  };
}
