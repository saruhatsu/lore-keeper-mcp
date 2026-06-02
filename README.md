# Lore Keeper

> An MCP server that helps creators detect lore inconsistencies in their writing.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A520-green.svg)](https://nodejs.org/)

[日本語版 README はこちら / Japanese README](README.ja.md)

---

## Demo

In the GIF below, a 2-sentence draft contradicts **4 facts** from the lore
vault. Claude flags all of them after a single `check_consistency` call:

![Lore Keeper demo](demo/lore-keeper-demo.gif)

> The demo vault is in Japanese, but Lore Keeper itself is language-agnostic —
> it just hands your markdown to Claude, which handles any language Claude supports.

## What it does

Point Lore Keeper at your Obsidian vault of character sheets, world settings,
and event timelines, and Claude can:

- **Detect inconsistencies** between your draft and existing lore (`check_consistency`)
- **Detect dialogue / voice drift** for individual characters (`get_character_voice`)
- **Search across all lore entries** (`search_lore`)
- **Fetch a single entry with its relations** (`get_lore_entry` / `list_lore_entries`)

## Design: BYOK (Bring Your Own Claude)

Lore Keeper itself does **not** call any LLM. It collects relevant lore from
your vault, builds a tailored prompt, and hands both to Claude — the one you're
already running in Claude Code or Claude Desktop. The inference happens in your
existing session.

This means:

- **No API keys** required
- **No extra cost** on top of your Claude subscription
- **Fully transparent**: every tool call is inspectable in Claude's UI
- The server is **stateless and offline-friendly** (Claude itself still needs network)

## Quick start

### 1. Install

```bash
git clone https://github.com/saruhatsu/lore-keeper-mcp.git
cd lore-keeper-mcp
pnpm install
pnpm build
```

### 2. Configure

```bash
cp .lorekeeper.example.json ~/.lorekeeper.json
# Edit ~/.lorekeeper.json: set "vaultPath" to your real vault path
```

`vaultPath` accepts both absolute paths (`/Users/you/Documents/MyVault`) and
relative paths (`./examples/sample-vault`, resolved against the config file).

### 3. Connect from Claude Code

```bash
claude mcp add lore-keeper \
  --scope user \
  --transport stdio \
  -- node /absolute/path/to/lore-keeper-mcp/dist/index.js
```

### 4. Connect from Claude Desktop

Add to `~/Library/Application Support/Claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "lore-keeper": {
      "command": "node",
      "args": ["/absolute/path/to/lore-keeper-mcp/dist/index.js"],
      "env": {
        "LORE_KEEPER_CONFIG": "${HOME}/.lorekeeper.json"
      }
    }
  }
}
```

## Configuration

`~/.lorekeeper.json`:

```json
{
  "vaultPath": "/path/to/your/vault",
  "include": ["**/*.md"],
  "exclude": [".obsidian", "templates", "node_modules", "README.md"],
  "watch": true,
  "logLevel": "info"
}
```

| Field | Description | Default |
| --- | --- | --- |
| `vaultPath` | Obsidian vault root directory | (required) |
| `include` | Glob patterns to include | `["**/*.md"]` |
| `exclude` | File / directory names or globs to skip | `[".obsidian", "templates", "node_modules", "README.md"]` |
| `watch` | Watch for file changes (Phase 2) | `true` |
| `logLevel` | Pino log level | `"info"` |

## Tools exposed by the MCP server

| Tool | Purpose |
| --- | --- |
| `ping` | Health check |
| `list_lore_entries` | List all entries, filtered by type / tags |
| `get_lore_entry` | Get a single entry with its related entries |
| `search_lore` | Substring search over title / aliases / tags / body |
| `check_consistency` | Collect relevant lore + a Claude prompt to match against given text |
| `get_character_voice` | Return a character's voice profile + an optional dialogue prompt |

## Vault format

Lore Keeper reads standard Markdown with YAML frontmatter. The `type` field
(or the parent folder name like `characters/`, `locations/`) determines how
the entry is interpreted. See [`examples/sample-vault/`](examples/sample-vault/)
for working examples.

```markdown
---
type: character
title: Alice Vesper
aliases: [Alice]
tags: [protagonist]
voice:
  tone: Cool and introspective
  speechStyle: Formal, uses archaic first-person
constraints:
  - Afraid of heights
---

# Alice Vesper

Silver hair, red eyes, 160cm tall.
```

## Development

```bash
pnpm dev          # tsx watch
pnpm build        # tsc -> dist/
pnpm test         # vitest run
pnpm test:watch   # vitest watch
pnpm typecheck    # tsc --noEmit
```

## Roadmap

- [x] **MVP**: Obsidian adapter, 5 tools, sample vault
- [ ] **0.2**: chokidar file watching, SQLite cache
- [ ] **0.3**: Notion adapter (Pro)
- [ ] **0.4**: `add_lore_entry` write tool (Pro)
- [ ] **0.5**: Team-shared vaults (Pro)

## License

[MIT](LICENSE) for the OSS core. Pro features (Notion adapter, write tools,
team sharing) will be distributed separately under a commercial license.

## Author

saruhatsu ([@saruhatsu on X](https://x.com/saruhatsu))
