import { z } from 'zod';

export const LoreTypeSchema = z.enum([
  'character',
  'location',
  'faction',
  'item',
  'event',
  'concept',
  'scene',
  'note',
]);

export type LoreType = z.infer<typeof LoreTypeSchema>;

export const VoiceProfileSchema = z.object({
  tone: z.string().optional(),
  speechStyle: z.string().optional(),
  vocabulary: z.array(z.string()).optional(),
  avoid: z.array(z.string()).optional(),
  examples: z.array(z.string()).optional(),
});

export type VoiceProfile = z.infer<typeof VoiceProfileSchema>;

export const RelationshipSchema = z.object({
  targetId: z.string(),
  type: z.string(),
  description: z.string().optional(),
});

export type Relationship = z.infer<typeof RelationshipSchema>;

export const LoreSourceSchema = z.object({
  adapter: z.enum(['obsidian', 'notion', 'scrapbox']),
  location: z.string(),
  updatedAt: z.string(),
});

export type LoreSource = z.infer<typeof LoreSourceSchema>;

export const LoreEntrySchema = z.object({
  id: z.string(),
  type: LoreTypeSchema,
  title: z.string(),
  aliases: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  body: z.string(),
  metadata: z.record(z.unknown()).default({}),
  source: LoreSourceSchema,
});

export type LoreEntry = z.infer<typeof LoreEntrySchema>;
