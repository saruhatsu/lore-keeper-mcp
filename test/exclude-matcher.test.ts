import { describe, it, expect } from 'vitest';
import { buildExcludeMatcher } from '../src/adapters/exclude-matcher.js';

describe('buildExcludeMatcher', () => {
  it('matches a bare filename anywhere in the tree', () => {
    const isExcluded = buildExcludeMatcher(['README.md']);
    expect(isExcluded('README.md')).toBe(true);
    expect(isExcluded('characters/README.md')).toBe(true);
    expect(isExcluded('a/b/c/README.md')).toBe(true);
    expect(isExcluded('alice.md')).toBe(false);
  });

  it('matches a bare directory name and its contents', () => {
    const isExcluded = buildExcludeMatcher(['templates']);
    expect(isExcluded('templates')).toBe(true);
    expect(isExcluded('templates/character.md')).toBe(true);
    expect(isExcluded('a/templates')).toBe(true);
    expect(isExcluded('a/templates/x.md')).toBe(true);
    expect(isExcluded('characters/alice.md')).toBe(false);
  });

  it('matches glob patterns as-is', () => {
    const isExcluded = buildExcludeMatcher(['*.draft.md']);
    expect(isExcluded('alice.draft.md')).toBe(true);
    expect(isExcluded('bob.draft.md')).toBe(true);
    expect(isExcluded('alice.md')).toBe(false);
  });

  it('matches path-prefixed patterns', () => {
    const isExcluded = buildExcludeMatcher(['drafts/**']);
    expect(isExcluded('drafts/alice.md')).toBe(true);
    expect(isExcluded('drafts/sub/bob.md')).toBe(true);
    expect(isExcluded('characters/alice.md')).toBe(false);
  });

  it('matches dotfile patterns', () => {
    const isExcluded = buildExcludeMatcher(['.obsidian']);
    expect(isExcluded('.obsidian')).toBe(true);
    expect(isExcluded('.obsidian/workspace.json')).toBe(true);
  });

  it('combines multiple patterns', () => {
    const isExcluded = buildExcludeMatcher(['README.md', 'templates', 'drafts/**']);
    expect(isExcluded('README.md')).toBe(true);
    expect(isExcluded('templates/x.md')).toBe(true);
    expect(isExcluded('drafts/y.md')).toBe(true);
    expect(isExcluded('characters/alice.md')).toBe(false);
  });

  it('returns a passthrough matcher for empty patterns', () => {
    const isExcluded = buildExcludeMatcher([]);
    expect(isExcluded('anything.md')).toBe(false);
    expect(isExcluded('a/b/c.md')).toBe(false);
  });

  it('ignores blank pattern entries', () => {
    const isExcluded = buildExcludeMatcher(['  ', '', 'README.md']);
    expect(isExcluded('README.md')).toBe(true);
    expect(isExcluded('alice.md')).toBe(false);
  });
});
