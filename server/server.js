import http from 'node:http';
import { handleHealthRequest, handleOrdersRequest, sendJson } from './handlers.js';

const PORT = Number(process.env.PORT || 3001);

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host}`);

  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {});
    return;
  }

  if (url.pathname === '/api/health') {
    handleHealthRequest(req, res);
    return;
  }

  if (url.pathname === '/api/orders') {
    await handleOrdersRequest(req, res);
    return;
  }

  sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`Order API running on http://localhost:${PORT} (DB: MongoDB)`);
});
