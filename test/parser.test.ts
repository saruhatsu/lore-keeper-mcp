import { describe, it, expect } from 'vitest';
import { parseMarkdownFile } from '../src/core/parser.js';

describe('parseMarkdownFile', () => {
  it('parses frontmatter and body', () => {
    const content = `---
type: character
title: Alice
aliases:
  - Ali
  - Lady of the Tower
tags:
  - protagonist
  - mage
faction: Royal Mage Council
era: Third Age
---

# Alice

A young mage observed.
`;
    const result = parseMarkdownFile(
      '/vault/characters/alice.md',
      'characters/alice.md',
      content,
    );

    expect(result.type).toBe('character');
    expect(result.title).toBe('Alice');
    expect(result.aliases).toEqual(['Ali', 'Lady of the Tower']);
    expect(result.tags).toEqual(['protagonist', 'mage']);
    expect(result.metadata.faction).toBe('Royal Mage Council');
    expect(result.metadata.era).toBe('Third Age');
    expect(result.body).toContain('A young mage');
  });

  it('infers type from path when frontmatter is missing', () => {
    const content = '# Hello\n\nNo frontmatter.';
    const result = parseMarkdownFile(
      '/vault/locations/town.md',
      'locations/town.md',
      content,
    );

    expect(result.type).toBe('location');
    expect(result.title).toBe('Hello');
  });

  it('falls back to filename when there is no H1', () => {
    const content = 'Plain body text only.';
    const result = parseMarkdownFile(
      '/vault/scenes/opening.md',
      'scenes/opening.md',
      content,
    );

    expect(result.type).toBe('scene');
    expect(result.title).toBe('opening');
  });

  it('produces a stable id from the relative path', () => {
    const a = parseMarkdownFile('/x/foo.md', 'foo.md', '');
    const b = parseMarkdownFile('/y/foo.md', 'foo.md', '');
    expect(a.id).toBe(b.id);

    const c = parseMarkdownFile('/x/bar.md', 'bar.md', '');
    expect(a.id).not.toBe(c.id);
  });

  it('treats string aliases as a single-element array', () => {
    const content = `---
title: Bob
aliases: Bobby
---

Body.
`;
    const result = parseMarkdownFile('/x/bob.md', 'bob.md', content);
    expect(result.aliases).toEqual(['Bobby']);
  });
});
