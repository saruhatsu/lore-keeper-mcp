import { z } from 'zod';

import type { LoreEntry } from '../types.js';
import type { LoreIndex } from '../core/lore-index.js';
import { buildConsistencyPrompt } from '../core/prompts.js';

export const CheckConsistencyInputSchema = z.object({
  text: z.string().min(1).describe('Text to check (e.g., a paragraph from your manuscript)'),
  scope: z
    .object({
      characterIds: z.array(z.string()).optional(),
      factionIds: z.array(z.string()).optional(),
    })
    .optional(),
  strictness: z.enum(['lenient', 'normal', 'strict']).default('normal'),
});

export type CheckConsistencyInput = z.infer<typeof CheckConsistencyInputSchema>;

/**
 * Returns the relevant lore entries and a recommended prompt for Claude.
 *
 * The tool itself does NOT call any LLM. Claude receives the lore + prompt
 * and produces the actual consistency report. This keeps the server free of
 * API costs and lets users pick their own model/settings.
 */
export function checkConsistency(index: LoreIndex, input: CheckConsistencyInput) {
  const relevant = collectRelevantLore(index, input);

  const prompt = buildConsistencyPrompt({
    text: input.text,
    relevantLore: relevant,
    strictness: input.strictness,
  });

  return {
    text: input.text,
    relevantLore: relevant.map((e) => ({
      id: e.id,
      title: e.title,
      type: e.type,
    })),
    promptHint: prompt,
    instruction:
      'Pass `promptHint` directly to the model to receive a structured consistency report.',
  };
}

function collectRelevantLore(index: LoreIndex, input: CheckConsistencyInput): LoreEntry[] {
  const collected = new Map<string, LoreEntry>();

  // 1) Explicit scope
  if (input.scope?.characterIds) {
    for (const id of input.scope.characterIds) {
      const entry = index.get(id) ?? index.findByTitle(id);
      if (entry) collected.set(entry.id, entry);
    }
  }
  if (input.scope?.factionIds) {
    for (const id of input.scope.factionIds) {
      const entry = index.get(id) ?? index.findByTitle(id);
      if (entry) collected.set(entry.id, entry);
    }
  }

  // 2) Auto-detect by title/alias mention in the text
  const lowerText = input.text.toLowerCase();
  for (const entry of index.list()) {
    if (collected.has(entry.id)) continue;
    const candidates = [entry.title, ...entry.aliases].filter((s) => s.length >= 2);
    if (candidates.some((name) => lowerText.includes(name.toLowerCase()))) {
      collected.set(entry.id, entry);
    }
  }

  return Array.from(collected.values());
}
