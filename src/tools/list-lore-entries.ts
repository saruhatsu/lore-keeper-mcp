import { z } from 'zod';

import type { LoreIndex } from '../core/lore-index.js';
import { LoreTypeSchema } from '../types.js';

export const ListLoreEntriesInputSchema = z.object({
  type: LoreTypeSchema.optional().describe('Filter by lore type'),
  tags: z
    .array(z.string())
    .optional()
    .describe('Only include entries that contain ALL listed tags'),
  limit: z.number().int().min(1).max(500).default(100),
  offset: z.number().int().min(0).default(0),
});

export type ListLoreEntriesInput = z.infer<typeof ListLoreEntriesInputSchema>;

export interface ListLoreEntriesOutput {
  total: number;
  entries: Array<{
    id: string;
    type: string;
    title: string;
    aliases: string[];
    tags: string[];
    summary: string;
  }>;
}

export function listLoreEntries(
  index: LoreIndex,
  input: ListLoreEntriesInput,
): ListLoreEntriesOutput {
  let entries = index.list();

  if (input.type) {
    entries = entries.filter((e) => e.type === input.type);
  }
  if (input.tags && input.tags.length > 0) {
    const required = input.tags;
    entries = entries.filter((e) => required.every((t) => e.tags.includes(t)));
  }

  const total = entries.length;
  const sliced = entries.slice(input.offset, input.offset + input.limit);

  return {
    total,
    entries: sliced.map((e) => ({
      id: e.id,
      type: e.type,
      title: e.title,
      aliases: e.aliases,
      tags: e.tags,
      summary: e.body.slice(0, 200),
    })),
  };
}
