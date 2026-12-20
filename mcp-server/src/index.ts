import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { registerDiagramTools } from './tools/diagramTools.js';

const server = new McpServer({
  name: 'drawx-mcp-server',
  version: '0.1.0'
});

registerDiagramTools(server);

const transport = new StdioServerTransport();
await server.connect(transport);
