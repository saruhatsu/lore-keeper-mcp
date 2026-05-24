#!/usr/bin/env node
import { startServer } from './server.js';

startServer().catch((err: unknown) => {
  // Log to stderr so we don't pollute stdio MCP transport
  // eslint-disable-next-line no-console
  console.error('Failed to start lore-keeper-mcp:', err);
  process.exit(1);
});
