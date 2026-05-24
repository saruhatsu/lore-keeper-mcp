import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve, relative, sep } from 'node:path';

import { parseMarkdownFile } from '../core/parser.js';
import type { LoreEntry } from '../types.js';
import type { LoreAdapter } from './adapter.js';
import { buildExcludeMatcher } from './exclude-matcher.js';

export interface ObsidianAdapterConfig {
  vaultPath: string;
  exclude: string[];
}

/**
 * MVP Obsidian adapter.
 *
 * - Reads .md files from the configured vault directory.
 * - Excludes paths matching any pattern in `exclude` (see exclude-matcher.ts).
 * - Always skips dot-prefixed top-level directories (.git, .obsidian, ...) for safety.
 * - No file watching yet (Phase 2 will add chokidar).
 */
export class ObsidianAdapter implements LoreAdapter {
  readonly name = 'obsidian' as const;

  private readonly isExcluded: (relPath: string) => boolean;

  constructor(private readonly config: ObsidianAdapterConfig) {
    this.isExcluded = buildExcludeMatcher(config.exclude);
  }

  async list(): Promise<LoreEntry[]> {
    const root = resolve(this.config.vaultPath);
    const files = await this.findMarkdownFiles(root);
    const entries: LoreEntry[] = [];

    for (const filePath of files) {
      try {
        const content = await readFile(filePath, 'utf-8');
        const relPath = relative(root, filePath);
        const parsed = parseMarkdownFile(filePath, relPath, content);
        const stats = await stat(filePath);

        entries.push({
          id: parsed.id,
          type: parsed.type,
          title: parsed.title,
          aliases: parsed.aliases,
          tags: parsed.tags,
          body: parsed.body,
          metadata: parsed.metadata,
          source: {
            adapter: 'obsidian',
            location: relPath,
            updatedAt: stats.mtime.toISOString(),
          },
        });
      } catch {
        // Unreadable or malformed file — skip silently.
        continue;
      }
    }

    return entries;
  }

  async get(id: string): Promise<LoreEntry | null> {
    const all = await this.list();
    return all.find((e) => e.id === id) ?? null;
  }

  private async findMarkdownFiles(root: string): Promise<string[]> {
    const results: string[] = [];

    const walk = async (current: string): Promise<void> => {
      let dirents;
      try {
        dirents = await readdir(current, { withFileTypes: true });
      } catch {
        return;
      }

      for (const entry of dirents) {
        const full = resolve(current, entry.name);
        const rel = relative(root, full);
        const posixRel = rel.split(sep).join('/');

        if (entry.isDirectory()) {
          // Hardcoded safety: always skip dot-prefixed directories.
          if (entry.name.startsWith('.')) continue;
          if (this.isExcluded(posixRel)) continue;
          await walk(full);
        } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
          if (this.isExcluded(posixRel)) continue;
          results.push(full);
        }
      }
    };

    await walk(root);
    return results;
  }
}
