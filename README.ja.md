# Lore Keeper

> An MCP server that helps creators detect lore inconsistencies in their writing.
> 創作の世界観・キャラ設定との矛盾を Claude が指摘してくれる MCP サーバー。

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A520-green.svg)](https://nodejs.org/)

[English README](README.md)

---

## What it does / 何ができるか

Point Lore Keeper at your Obsidian vault of character sheets, world settings,
and event timelines, and Claude can:

- 執筆中の文章と既存設定の **矛盾を検出**（`check_consistency`）
- キャラクターの **口調・話し方の逸脱を検出**（`get_character_voice`）
- 設定資料を **横断検索**（`search_lore`）
- 単一エントリと関係性を **取得**（`get_lore_entry` / `list_lore_entries`）

ツール本体は LLM を呼びません。Claude Code / Claude Desktop に「材料」を返し、
判定はあなたが普段使っている Claude 本体が行います（BYOK 設計）。

## Quick start

### 1. Install

```bash
git clone https://github.com/saruhatsu/lore-keeper-mcp.git
cd lore-keeper-mcp
pnpm install
pnpm build
```

### 2. Configure

Copy the example config and point `vaultPath` at your Obsidian vault:

```bash
cp .lorekeeper.example.json ~/.lorekeeper.json
# Edit ~/.lorekeeper.json: set "vaultPath" to your real vault path
```

`vaultPath` accepts both absolute paths (`/Users/you/Documents/MyVault`) and
relative paths (`./examples/sample-vault`, resolved against the config file).

### 3. Try it locally

```bash
pnpm dev
# In another terminal, you can probe with mcp-cli or any MCP client.
```

### 4. Connect from Claude Code

Add this to your Claude Code `mcp_servers` config:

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

Or, once published to npm, you can use `npx -y @saruhatsu/lore-keeper-mcp`.

## Configuration

`~/.lorekeeper.json`:

```json
{
  "vaultPath": "/path/to/your/vault",
  "include": ["**/*.md"],
  "exclude": [".obsidian", "templates", "node_modules"],
  "watch": true,
  "logLevel": "info"
}
```

| Field | Description | Default |
| --- | --- | --- |
| `vaultPath` | Obsidian vault root directory | (required) |
| `include` | Glob patterns to include | `["**/*.md"]` |
| `exclude` | Top-level directory names to skip | `[".obsidian", "templates", "node_modules"]` |
| `watch` | Watch for file changes (Phase 2) | `true` |
| `logLevel` | Pino log level | `"info"` |

## Tools exposed by the MCP server

| Tool | Purpose |
| --- | --- |
| `ping` | Health check |
| `list_lore_entries` | List all entries, filtered by type/tags |
| `get_lore_entry` | Get one entry + related entries |
| `search_lore` | Substring search over title/aliases/tags/body |
| `check_consistency` | Collect relevant lore + a Claude prompt for matching against text |
| `get_character_voice` | Return a character's voice profile + an optional dialogue prompt |

## Vault format

Lore Keeper reads standard Markdown with YAML frontmatter. The `type` field
(or the parent folder name like `characters/`, `locations/`) determines how
the entry is interpreted. See [`examples/sample-vault/`](examples/sample-vault/)
for working examples.

```markdown
---
type: character
title: アリス
aliases: [アリ]
tags: [protagonist]
voice:
  tone: クールで内省的
  speechStyle: ですます調、一人称「わたくし」
constraints:
  - 高所恐怖症
---

# アリス

身長160cm、銀髪赤目。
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

技術的な詳細は順次このリポジトリの `docs/` 以下で公開していく予定です。

## License

[MIT](LICENSE) for the OSS core. Pro features (Notion adapter, write tools,
team sharing) are distributed separately under a commercial license via BOOTH.

## Author

saruhatsu ([@saruhatsu](https://x.com/saruhatsu))
