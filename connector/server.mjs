import http from 'node:http';
import { WebSocketServer } from 'ws';
import { TikTokLiveConnection, WebcastEvent } from 'tiktok-live-connector';
import { normalizeTikTokEvent } from './normalize.mjs';

const PORT = Number(process.env.PORT || 8787);
const USERNAME = (process.env.TIKTOK_USERNAME || 'suzuya.x').replace(/^@/, '');
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '*';
let connection;
const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGIN);
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.writeHead(204).end();
  if (req.url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ service: 'live-world-tiktok-connector', username: USERNAME, connected: Boolean(connection?.isConnected) }));
  }
  res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' });
  res.end('LIVE WORLD connector. WebSocket endpoint: /events');
});
const wss = new WebSocketServer({ server, path: '/events' });
function broadcast(payload) {
  const raw = JSON.stringify(payload);
  for (const client of wss.clients) if (client.readyState === 1) client.send(raw);
}
wss.on('connection', ws => ws.send(JSON.stringify({ type: 'STATUS', status: connection?.isConnected ? 'CONNECTED' : 'CONNECTING', username: USERNAME })));
async function start() {
  server.listen(PORT, () => console.log(`LIVE WORLD connector listening on :${PORT}; target @${USERNAME}`));
  connection = new TikTokLiveConnection(USERNAME, { enableExtendedGiftInfo: true });
  for (const name of [WebcastEvent.FOLLOW, WebcastEvent.SHARE, WebcastEvent.LIKE, WebcastEvent.GIFT, WebcastEvent.CHAT]) {
    connection.on(name, data => { const normalized = normalizeTikTokEvent(name, data); if (normalized) broadcast(normalized); });
  }
  connection.on('connected', () => broadcast({ type: 'STATUS', status: 'CONNECTED', username: USERNAME }));
  connection.on('disconnected', () => broadcast({ type: 'STATUS', status: 'DISCONNECTED', username: USERNAME }));
  connection.on('error', error => { console.error('TikTok connector error:', error?.message || error); broadcast({ type: 'CONNECTOR_ERROR', message: String(error?.message || error).slice(0, 300) }); });
  try { const result = await connection.connect(); console.log(`Connected to TikTok LIVE room ${result.roomId}`); }
  catch (error) { console.error(`Unable to connect to @${USERNAME}:`, error?.message || error); broadcast({ type: 'CONNECTOR_ERROR', message: String(error?.message || error).slice(0, 300) }); }
}
async function shutdown() {
  try { await connection?.disconnect(); } catch {}
  for (const client of wss.clients) client.close();
  server.close(() => process.exit(0));
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
start();
