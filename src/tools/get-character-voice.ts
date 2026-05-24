import { z } from 'zod';

import type { LoreIndex } from '../core/lore-index.js';
import { buildVoiceCheckPrompt } from '../core/prompts.js';

export const GetCharacterVoiceInputSchema = z.object({
  characterId: z.string().describe('Character id or title'),
  dialogues: z.array(z.string()).optional().describe('Dialogue lines to evaluate'),
});

export type GetCharacterVoiceInput = z.infer<typeof GetCharacterVoiceInputSchema>;

export function getCharacterVoice(index: LoreIndex, input: GetCharacterVoiceInput) {
  const character = index.get(input.characterId) ?? index.findByTitle(input.characterId);

  if (!character) {
    return {
      character: null,
      reason: `Character "${input.characterId}" not found.`,
    };
  }

  if (character.type !== 'character') {
    return {
      character: null,
      reason: `Entry "${character.title}" is of type ${character.type}, not character.`,
    };
  }

  const voice = character.metadata.voice ?? null;
  const constraints = Array.isArray(character.metadata.constraints)
    ? character.metadata.constraints.map(String)
    : [];

  const promptHint =
    input.dialogues && input.dialogues.length > 0
      ? buildVoiceCheckPrompt({ character, dialogues: input.dialogues })
      : null;

  return {
    character: {
      id: character.id,
      title: character.title,
      aliases: character.aliases,
      voice,
      constraints,
    },
    promptHint,
  };
}
