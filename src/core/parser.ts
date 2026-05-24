import matter from 'gray-matter';
import { createHash } from 'node:crypto';
import type { LoreType } from '../types.js';

const TYPE_ALIASES: Record<string, LoreType> = {
  character: 'character',
  characters: 'character',
  location: 'location',
  locations: 'location',
  place: 'location',
  places: 'location',
  faction: 'faction',
  factions: 'faction',
  organization: 'faction',
  item: 'item',
  items: 'item',
  weapon: 'item',
  artifact: 'item',
  event: 'event',
  events: 'event',
  history: 'event',
  concept: 'concept',
  concepts: 'concept',
  term: 'concept',
  scene: 'scene',
  scenes: 'scene',
  note: 'note',
  notes: 'note',
};

export interface ParsedFile {
  id: string;
  type: LoreType;
  title: string;
  aliases: string[];
  tags: string[];
  body: string;
  metadata: Record<string, unknown>;
  filePath: string;
  relativePath: string;
}

function toStringArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === 'string') return [value];
  return [];
}

function inferTypeFromPath(relativePath: string): LoreType {
  const segments = relativePath.toLowerCase().split(/[\\/]/);
  for (const segment of segments) {
    if (segment in TYPE_ALIASES) {
      return TYPE_ALIASES[segment]!;
    }
  }
  return 'note';
}

export function parseMarkdownFile(
  filePath: string,
  relativePath: string,
  content: string,
): ParsedFile {
  const parsed = matter(content);
  const frontmatter = (parsed.data ?? {}) as Record<string, unknown>;

  // Determine type: frontmatter.type > inferred from path > 'note'
  const fmType =
    typeof frontmatter.type === 'string' && frontmatter.type.length > 0
      ? frontmatter.type.toLowerCase()
      : undefined;
  const aliased: LoreType | undefined = fmType ? TYPE_ALIASES[fmType] : undefined;
  const type: LoreType = aliased ?? inferTypeFromPath(relativePath);

  // Title: frontmatter.title > first H1 > filename without extension
  const firstHeading = parsed.content.match(/^#\s+(.+)$/m);
  const fallbackName = relativePath.replace(/\.md$/i, '').split(/[\\/]/).pop() ?? relativePath;
  const title = String(frontmatter.title ?? firstHeading?.[1] ?? fallbackName);

  const id = createHash('sha1').update(relativePath).digest('hex').slice(0, 12);

  // Strip standard fields and keep the rest as metadata
  const standardFields = new Set(['type', 'title', 'aliases', 'tags']);
  const metadata: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(frontmatter)) {
    if (!standardFields.has(key)) {
      metadata[key] = value;
    }
  }

  return {
    id,
    type,
    title,
    aliases: toStringArray(frontmatter.aliases),
    tags: toStringArray(frontmatter.tags),
    body: parsed.content.trim(),
    metadata,
    filePath,
    relativePath,
  };
}
