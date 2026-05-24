import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { zodToJsonSchema } from 'zod-to-json-schema';

import { loadConfig } from './config.js';
import { ObsidianAdapter } from './adapters/obsidian.js';
import { LoreIndex } from './core/lore-index.js';
import { createLogger } from './utils/logger.js';

import {
  ListLoreEntriesInputSchema,
  listLoreEntries,
} from './tools/list-lore-entries.js';
import { GetLoreEntryInputSchema, getLoreEntry } from './tools/get-lore-entry.js';
import { SearchLoreInputSchema, searchLore } from './tools/search-lore.js';
import {
  CheckConsistencyInputSchema,
  checkConsistency,
} from './tools/check-consistency.js';
import {
  GetCharacterVoiceInputSchema,
  getCharacterVoice,
} from './tools/get-character-voice.js';

const SERVER_NAME = 'lore-keeper';
const SERVER_VERSION = '0.1.0';

export async function startServer(): Promise<void> {
  const config = await loadConfig();
  const logger = createLogger(config.logLevel);

  const adapter = new ObsidianAdapter({
    vaultPath: config.vaultPath,
    exclude: config.exclude,
  });

  const index = new LoreIndex(adapter);
  await index.load();
  logger.info(
    { count: index.count(), vaultPath: config.vaultPath },
    'lore index loaded',
  );

  const server = new Server(
    { name: SERVER_NAME, version: SERVER_VERSION },
    { capabilities: { tools: {} } },
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: [
      {
        name: 'ping',
        description: 'Health check. Returns "pong" if the server is alive.',
        inputSchema: { type: 'object', properties: {} },
      },
      {
        name: 'list_lore_entries',
        description:
          'List lore entries in the vault, optionally filtered by type or tags.',
        inputSchema: zodToJsonSchema(ListLoreEntriesInputSchema) as Record<
          string,
          unknown
        >,
      },
      {
        name: 'get_lore_entry',
        description:
          'Get a single lore entry by id or title, with its related entries.',
        inputSchema: zodToJsonSchema(GetLoreEntryInputSchema) as Record<
          string,
          unknown
        >,
      },
      {
        name: 'search_lore',
        description:
          'Substring search across titles, aliases, tags, and bodies of all lore entries.',
        inputSchema: zodToJsonSchema(SearchLoreInputSchema) as Record<
          string,
          unknown
        >,
      },
      {
        name: 'check_consistency',
        description:
          'Collect relevant lore for the given text and produce a prompt for Claude to detect inconsistencies. The tool itself does not call any LLM.',
        inputSchema: zodToJsonSchema(CheckConsistencyInputSchema) as Record<
          string,
          unknown
        >,
      },
      {
        name: 'get_character_voice',
        description:
          'Return a character\'s voice/speech profile, and optionally a prompt to evaluate dialogue against it.',
        inputSchema: zodToJsonSchema(GetCharacterVoiceInputSchema) as Record<
          string,
          unknown
        >,
      },
    ],
  }));

  server.setRequestHandler(CallToolRequestSchema, async (req) => {
    const { name, arguments: rawArgs } = req.params;
    const args = rawArgs ?? {};

    try {
      switch (name) {
        case 'ping':
          return { content: [{ type: 'text', text: 'pong' }] };

        case 'list_lore_entries': {
          const input = ListLoreEntriesInputSchema.parse(args);
          const result = listLoreEntries(index, input);
          return jsonResponse(result);
        }

        case 'get_lore_entry': {
          const input = GetLoreEntryInputSchema.parse(args);
          const result = getLoreEntry(index, input);
          return jsonResponse(result);
        }

        case 'search_lore': {
          const input = SearchLoreInputSchema.parse(args);
          const result = searchLore(index, input);
          return jsonResponse(result);
        }

        case 'check_consistency': {
          const input = CheckConsistencyInputSchema.parse(args);
          const result = checkConsistency(index, input);
          return jsonResponse(result);
        }

        case 'get_character_voice': {
          const input = GetCharacterVoiceInputSchema.parse(args);
          const result = getCharacterVoice(index, input);
          return jsonResponse(result);
        }

        default:
          return {
            isError: true,
            content: [{ type: 'text', text: `Unknown tool: ${name}` }],
          };
      }
    } catch (err) {
      logger.error({ err, tool: name }, 'tool call failed');
      return {
        isError: true,
        content: [
          {
            type: 'text',
            text: `Lore Keeper error in ${name}: ${(err as Error).message}`,
          },
        ],
      };
    }
  });

  const transport = new StdioServerTransport();
  await server.connect(transport);
  logger.info('lore-keeper-mcp server started (stdio)');
}

function jsonResponse(payload: unknown) {
  return {
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify(payload, null, 2),
      },
    ],
  };
}
