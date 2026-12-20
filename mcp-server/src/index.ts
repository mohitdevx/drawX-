import { createServer } from 'node:http';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { registerDiagramTools } from './tools/diagramTools.js';
import { registerNodeTools } from './tools/nodeTools.js';
import { registerIconTools } from './tools/iconTools.js';
import { registerLayoutTools } from './tools/layoutTools.js';

function createMcpServer(): McpServer {
  const server = new McpServer({
    name: 'drawx-mcp-server',
    version: '0.1.0',
  });
  registerDiagramTools(server);
  registerNodeTools(server);
  registerIconTools(server);
  registerLayoutTools(server);
  return server;
}

const transportMode = process.env.MCP_TRANSPORT ?? 'stdio';

if (transportMode === 'http') {
  const port = Number(process.env.MCP_PORT ?? 3003);
  const host = process.env.MCP_HOST ?? '0.0.0.0';

  const httpServer = createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);

    if (url.pathname === '/health' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'ok', transport: 'streamable-http' }));
      return;
    }

    if (url.pathname !== '/mcp') {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Not found' }));
      return;
    }

    const server = createMcpServer();
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    });

    res.on('close', () => {
      void transport.close();
      void server.close();
    });

    await server.connect(transport);
    await transport.handleRequest(req, res);
  });

  httpServer.listen(port, host, () => {
    console.log(`DrawX MCP server listening on http://${host}:${port}/mcp`);
  });
} else {
  const server = createMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}
