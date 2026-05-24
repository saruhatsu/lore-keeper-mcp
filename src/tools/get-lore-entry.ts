import { z } from 'zod';

import type { LoreEntry } from '../types.js';
import type { LoreIndex } from '../core/lore-index.js';

export const GetLoreEntryInputSchema = z
  .object({
    id: z.string().optional().describe('Lore entry id (12-char hex)'),
    title: z.string().optional().describe('Lore entry title or alias'),
  })
  .refine((d) => Boolean(d.id) || Boolean(d.title), {
    message: 'Either `id` or `title` must be provided',
  });

export type GetLoreEntryInput = z.infer<typeof GetLoreEntryInputSchema>;

export interface RelatedEntry {
  id: string;
  title: string;
  relation: string;
}

export interface GetLoreEntryOutput {
  entry: LoreEntry | null;
  related: RelatedEntry[];
}

export function getLoreEntry(index: LoreIndex, input: GetLoreEntryInput): GetLoreEntryOutput {
  const entry = input.id
    ? index.get(input.id)
    : input.title
      ? index.findByTitle(input.title)
      : undefined;

  if (!entry) {
    return { entry: null, related: [] };
  }

  // Resolve related entries from metadata.relationships, if present
  const related: RelatedEntry[] = [];
  const relationships = entry.metadata.relationships;

  if (Array.isArray(relationships)) {
    for (const rel of relationships) {
      if (typeof rel !== 'object' || rel === null) continue;
      const r = rel as { targetId?: string; type?: string };
      if (!r.targetId) continue;

      const target = index.get(r.targetId) ?? index.findByTitle(r.targetId);
      if (target) {
        related.push({
          id: target.id,
          title: target.title,
          relation: r.type ?? 'related',
        });
      }
    }
  }

  return { entry, related };
}
