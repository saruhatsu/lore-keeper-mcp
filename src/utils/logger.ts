import pino from 'pino';

/**
 * Create a pino logger that writes to stderr.
 *
 * MCP stdio transport uses stdout for the protocol. If we logged to stdout,
 * the JSON-RPC framing would break. All log output goes to stderr.
 */
export function createLogger(level: string = 'info') {
  return pino(
    {
      level,
    },
    pino.transport({
      target: 'pino-pretty',
      options: {
        destination: 2, // stderr
        colorize: true,
        ignore: 'pid,hostname',
      },
    }),
  );
}

export type Logger = ReturnType<typeof createLogger>;
