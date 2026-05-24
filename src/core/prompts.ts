import type { LoreEntry } from '../types.js';

/**
 * Format a single lore entry as a Markdown block suitable for embedding
 * in a prompt to Claude.
 */
export function formatLoreEntry(entry: LoreEntry): string {
  const parts: string[] = [];
  parts.push(`### ${entry.title} (${entry.type})`);

  if (entry.aliases.length > 0) {
    parts.push(`**Aliases**: ${entry.aliases.join(', ')}`);
  }
  if (entry.tags.length > 0) {
    parts.push(`**Tags**: ${entry.tags.join(', ')}`);
  }

  // Render selected metadata fields when present
  const meta = entry.metadata;
  if (meta.faction) parts.push(`**Faction**: ${String(meta.faction)}`);
  if (meta.era) parts.push(`**Era**: ${String(meta.era)}`);
  if (meta.voice && typeof meta.voice === 'object') {
    parts.push('**Voice**:');
    parts.push('```yaml');
    parts.push(JSON.stringify(meta.voice, null, 2));
    parts.push('```');
  }
  if (Array.isArray(meta.constraints) && meta.constraints.length > 0) {
    parts.push(`**Constraints**: ${meta.constraints.map(String).join('; ')}`);
  }

  parts.push('');
  parts.push(entry.body);
  return parts.join('\n');
}

export function buildConsistencyPrompt(input: {
  text: string;
  relevantLore: LoreEntry[];
  strictness: 'lenient' | 'normal' | 'strict';
}): string {
  const loreBlock = input.relevantLore.map(formatLoreEntry).join('\n\n---\n\n');

  return [
    'あなたは創作物の編集者です。以下の「設定資料」と「本文」を照合し、',
    '設定との矛盾・キャラクター口調の逸脱・事実エラーを検出してください。',
    '',
    `# 厳しさ: ${input.strictness}`,
    '- lenient: 明確な矛盾のみ',
    '- normal: 違和感も含む',
    '- strict: 細部の言葉選びまで',
    '',
    '# 設定資料',
    loreBlock,
    '',
    '# 本文',
    input.text,
    '',
    '# 出力形式',
    '次のJSONスキーマで配列として返してください。矛盾がなければ空配列 [] を返す。',
    '```json',
    '[{',
    '  "type": "contradiction" | "voice_drift" | "tone_drift" | "fact_error",',
    '  "severity": "high" | "medium" | "low",',
    '  "excerpt": "本文の該当箇所",',
    '  "issue": "何が問題か",',
    '  "evidence": "根拠となる設定の引用",',
    '  "suggestion": "修正案"',
    '}]',
    '```',
  ].join('\n');
}

export function buildVoiceCheckPrompt(input: {
  character: LoreEntry;
  dialogues: string[];
}): string {
  const voice = input.character.metadata.voice as Record<string, unknown> | undefined;
  const constraints = Array.isArray(input.character.metadata.constraints)
    ? input.character.metadata.constraints.map(String)
    : [];

  return [
    `キャラクター「${input.character.title}」の口調定義に照らして、与えられた台詞を評価してください。`,
    '',
    '# 口調定義',
    voice ? '```yaml\n' + JSON.stringify(voice, null, 2) + '\n```' : '（未定義）',
    '',
    '# 制約',
    constraints.length > 0 ? constraints.map((c) => `- ${c}`).join('\n') : '（なし）',
    '',
    '# 評価対象の台詞',
    ...input.dialogues.map((d, i) => `${i + 1}. ${d}`),
    '',
    '# 出力',
    '各台詞について次のJSONで返してください:',
    '```json',
    '[{ "index": 1, "ok": true|false, "reason": "...", "suggestion": "..." }]',
    '```',
  ].join('\n');
}
