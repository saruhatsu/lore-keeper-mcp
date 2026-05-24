import picomatch from 'picomatch';

/**
 * Build a matcher function from a list of exclude patterns.
 *
 * Pattern semantics:
 * - Patterns are tested against POSIX-style relative paths from the vault root.
 *   Examples: "README.md", "characters/draft.md", ".obsidian", "templates"
 * - "Bare" patterns (no `/`, no glob char) are auto-expanded to match the same
 *   name anywhere in the tree, both as a file and as a directory subtree.
 *   - "README.md"  -> ["README.md", "** /README.md"]
 *   - "templates"  -> ["templates", "** /templates", "templates/** ", "** /templates/** "]
 * - Patterns containing `/` or globs are passed to picomatch as-is.
 *   - "drafts/** /*.md", "*.draft.md", "characters/**" all work.
 *
 * Always uses dot:true so hidden files/dirs can be matched.
 *
 * Returns a function: (relativePosixPath: string) => boolean
 *   - true  → the path is excluded
 *   - false → the path is kept
 */
export function buildExcludeMatcher(patterns: string[]): (relPath: string) => boolean {
  if (patterns.length === 0) {
    return () => false;
  }

  const expanded = patterns.flatMap(expandPattern);
  const matcher = picomatch(expanded, { dot: true });
  return (relPath: string) => matcher(relPath);
}

function expandPattern(pattern: string): string[] {
  const trimmed = pattern.trim();
  if (trimmed.length === 0) return [];

  const hasSlash = trimmed.includes('/');
  const hasGlob = /[*?\[\]{}!]/.test(trimmed);

  if (hasSlash || hasGlob) {
    return [trimmed];
  }

  // Bare name → match as file or directory anywhere in the tree
  return [
    trimmed,
    `**/${trimmed}`,
    `${trimmed}/**`,
    `**/${trimmed}/**`,
  ];
}
