import { readFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { resolve, isAbsolute, dirname } from 'node:path';
import { z } from 'zod';

const ConfigSchema = z.object({
  vaultPath: z.string(),
  include: z.array(z.string()).default(['**/*.md']),
  exclude: z.array(z.string()).default(['.obsidian', 'templates', 'node_modules']),
  watch: z.boolean().default(true),
  logLevel: z.enum(['trace', 'debug', 'info', 'warn', 'error']).default('info'),
});

export type Config = z.infer<typeof ConfigSchema>;

/**
 * Load config from $LORE_KEEPER_CONFIG or ~/.lorekeeper.json.
 * Resolves vaultPath relative to the config file when it is not absolute.
 */
export async function loadConfig(): Promise<Config> {
  const configPath = process.env.LORE_KEEPER_CONFIG ?? resolve(homedir(), '.lorekeeper.json');

  let content: string;
  try {
    content = await readFile(configPath, 'utf-8');
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
      throw new Error(
        `Config file not found at ${configPath}. ` +
          `Copy .lorekeeper.example.json to ~/.lorekeeper.json and edit vaultPath.`,
      );
    }
    throw err;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch (err) {
    throw new Error(`Config file at ${configPath} is not valid JSON: ${(err as Error).message}`);
  }

  const config = ConfigSchema.parse(parsed);

  // Resolve relative vaultPath against the config file's directory
  if (!isAbsolute(config.vaultPath)) {
    config.vaultPath = resolve(dirname(configPath), config.vaultPath);
  }

  return config;
}
