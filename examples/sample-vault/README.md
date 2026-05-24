# Sample Vault

このディレクトリは Lore Keeper を試すためのサンプル Vault です。

## 含まれるエントリ

- `characters/alice.md` — アリス・ヴェスパー（主人公）
- `characters/bob.md` — ボブ・カスター（ライバル）
- `locations/white-tower.md` — 白塔
- `factions/royal-mage-council.md` — 王立魔導院
- `events/white-tower-incident.md` — 白塔事件

## frontmatter スキーマの例

各 `.md` ファイルの先頭に YAML frontmatter を置きます。`type` フィールドで
エントリの種別を指定するか、`characters/` `locations/` などのフォルダ名から
自動推定されます。

```yaml
---
type: character    # character, location, faction, item, event, concept, scene, note
title: 名前
aliases: [別名1, 別名2]
tags: [tag1, tag2]
# 以下、type固有のフィールド
voice:
  tone: ...
  speechStyle: ...
relationships:
  - targetId: ファイル名やID
    type: ライバル
constraints:
  - 制約1
---

本文（Markdown）
```

## 試してみる

プロジェクトルートの `.lorekeeper.example.json` を `~/.lorekeeper.json` に
コピーすると、このサンプル Vault を読み込んだ状態で起動します。
