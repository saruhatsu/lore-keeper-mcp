import type { LoreEntry } from '../types.js';

/**
 * Common interface implemented by every data source adapter.
 *
 * MVP implements only ObsidianAdapter. Phase 2 adds NotionAdapter,
 * Phase 3 adds ScrapboxAdapter — each implementing this same shape.
 */
export interface LoreAdapter {
  readonly name: 'obsidian' | 'notion' | 'scrapbox';

  /** Load every lore entry available from this source. */
  list(): Promise<LoreEntry[]>;

  /** Fetch a single entry by id. Returns null if not found. */
  get(id: string): Promise<LoreEntry | null>;

  /**
   * Optional: subscribe to change events.
   * Returns an unsubscribe function.
   */
  watch?(callback: (event: WatchEvent, id: string) => void): () => void;
}

export type WatchEvent = 'change' | 'add' | 'delete';
