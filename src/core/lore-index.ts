import type { LoreEntry } from '../types.js';
import type { LoreAdapter } from '../adapters/adapter.js';

/**
 * In-memory index of all lore entries.
 *
 * MVP: rebuilds from the adapter on demand. Phase 2 will add a SQLite-backed
 * cache and incremental updates from the adapter's watch() events.
 */
export class LoreIndex {
  private entries: Map<string, LoreEntry> = new Map();

  constructor(private readonly adapter: LoreAdapter) {}

  async load(): Promise<void> {
    const all = await this.adapter.list();
    this.entries.clear();
    for (const entry of all) {
      this.entries.set(entry.id, entry);
    }
  }

  list(): LoreEntry[] {
    return Array.from(this.entries.values());
  }

  get(id: string): LoreEntry | undefined {
    return this.entries.get(id);
  }

  findByTitle(title: string): LoreEntry | undefined {
    const needle = title.toLowerCase();
    for (const entry of this.entries.values()) {
      if (entry.title.toLowerCase() === needle) return entry;
      if (entry.aliases.some((a) => a.toLowerCase() === needle)) return entry;
    }
    return undefined;
  }

  /**
   * Naive substring search across title, aliases, tags, and body.
   * Phase 2 will replace with FTS5 (better-sqlite3) and optional embeddings.
   */
  search(query: string, limit = 10): Array<{ entry: LoreEntry; score: number }> {
    const needle = query.toLowerCase();
    const results: Array<{ entry: LoreEntry; score: number }> = [];

    for (const entry of this.entries.values()) {
      let score = 0;
      if (entry.title.toLowerCase().includes(needle)) score += 10;
      if (entry.aliases.some((a) => a.toLowerCase().includes(needle))) score += 8;
      if (entry.tags.some((t) => t.toLowerCase().includes(needle))) score += 4;
      if (entry.body.toLowerCase().includes(needle)) score += 2;

      if (score > 0) {
        results.push({ entry, score });
      }
    }

    return results.sort((a, b) => b.score - a.score).slice(0, limit);
  }

  count(): number {
    return this.entries.size;
  }
}
