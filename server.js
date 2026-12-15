'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { Room, GameError } = require('./game');

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC = path.join(__dirname, 'public');
const rooms = new Map();
const CODE_CHARS = 'ABCDEFGHJKLMNPRSTUVYZ';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function newCode() {
  for (;;) {
    let c = '';
    for (let i = 0; i < 4; i++) c += CODE_CHARS[crypto.randomInt(CODE_CHARS.length)];
    if (!rooms.has(c)) return c;
  }
}

function send(res, status, obj) {
  res.writeHead(status, { ...CORS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    let done = false;
    req.on('data', (c) => {
      if (done) return;
      data += c;
      if (data.length > 10_000) {
        done = true;
        reject(new GameError('İstek çok büyük.', 'ERR_BODY_TOO_LARGE'));
      }
    });
    req.on('end', () => {
      if (done) return;
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch {
        reject(new GameError('Geçersiz istek.', 'ERR_INVALID_JSON'));
      }
    });
  });
}

function broadcast(room) {
  for (const [pid, set] of room.clients) {
    if (!set.size) continue;
    const payload = `event: state\ndata: ${JSON.stringify(room.view(pid))}\n\n`;
    for (const res of set) res.write(payload);
  }
  if (room.watchers && room.watchers.size) {
    const payload = `event: state\ndata: ${JSON.stringify(room.view(null))}\n\n`;
    for (const res of room.watchers) res.write(payload);
  }
}

function getRoom(code) {
  return rooms.get(String(code || '').trim().toUpperCase());
}

function handleEvents(req, res, url) {
  const room = getRoom(url.searchParams.get('code'));
  const isWatch = url.searchParams.get('watch') === '1';
  res.writeHead(200, {
    ...CORS,
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  if (isWatch) {
    if (!room) {
      res.write('event: gone\ndata: {}\n\n');
      return res.end();
    }
    if (!room.watchers) room.watchers = new Set();
    room.watchers.add(res);
    res.write('retry: 2000\n\n');
    res.write(`event: state\ndata: ${JSON.stringify(room.view(null))}\n\n`);
    const hb = setInterval(() => res.write('event: ping\ndata: {}\n\n'), 15000);
    req.on('close', () => {
      clearInterval(hb);
      room.watchers.delete(res);
    });
    return;
  }
  const player = room && room.playerByToken(url.searchParams.get('token'));
  if (!player) {
    res.write('event: gone\ndata: {}\n\n');
    return res.end();
  }
  res.write('retry: 2000\n\n');
  if (!room.clients.has(player.id)) room.clients.set(player.id, new Set());
  const set = room.clients.get(player.id);
  set.add(res);
  player.connected = true;
  broadcast(room);
  const hb = setInterval(() => res.write('event: ping\ndata: {}\n\n'), 15000);
  req.on('close', () => {
    clearInterval(hb);
    set.delete(res);
    if (set.size) return;
    player.connected = false;
    broadcast(room);
    // Lobideki hayalet oyuncuları 30 sn sonra temizle
    setTimeout(() => {
      if (room.phase === 'lobby' && !player.connected && room.players.includes(player)) {
        room.removePlayer(player.id);
        room.clients.delete(player.id);
        broadcast(room);
      }
    }, 30000);
  });
}

async function handleApi(req, res, url) {
  try {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, CORS);
      return res.end();
    }
    if (req.method === 'GET' && url.pathname === '/api/ping') return send(res, 200, { ok: true });
    if (req.method === 'GET' && url.pathname === '/api/events') return handleEvents(req, res, url);
    if (req.method !== 'POST') return send(res, 404, { error: 'Bulunamadı' });
    const body = await readBody(req);

    if (url.pathname === '/api/create') {
      const room = new Room(newCode());
      room.clients = new Map();
      room.watchers = new Set();
      const p = room.addPlayer(body.name);
      rooms.set(room.code, room);
      return send(res, 200, { code: room.code, token: p.token, id: p.id });
    }
    if (url.pathname === '/api/watch') {
      if (body.create) {
        const room = new Room(newCode());
        room.clients = new Map();
        room.watchers = new Set();
        rooms.set(room.code, room);
        return send(res, 200, { code: room.code, watch: true });
      }
      const room = getRoom(body.code);
      if (!room) throw new GameError('Oda bulunamadı. Kodu kontrol et.', 'ERR_ROOM_NOT_FOUND');
      room.touch();
      return send(res, 200, { code: room.code, watch: true });
    }
    if (url.pathname === '/api/join') {
      const room = getRoom(body.code);
      if (!room) throw new GameError('Oda bulunamadı. Kodu kontrol et.', 'ERR_ROOM_NOT_FOUND');
      const p = room.addPlayer(body.name);
      return send(res, 200, { code: room.code, token: p.token, id: p.id });
    }
    if (url.pathname === '/api/leave') {
      const room = getRoom(body.code);
      const p = room && room.playerByToken(body.token);
      if (p) {
        room.removePlayer(p.id);
        room.clients.delete(p.id);
        broadcast(room);
      }
      return send(res, 200, { ok: true });
    }
    if (url.pathname === '/api/action') {
      const room = getRoom(body.code);
      const p = room && room.playerByToken(body.token);
      if (!p) throw new GameError('Oturum geçersiz.', 'ERR_INVALID_SESSION');
      room.act(p.id, body.type, body);
      broadcast(room);
      return send(res, 200, { ok: true });
    }
    return send(res, 404, { error: 'Bulunamadı', errorCode: 'ERR_NOT_FOUND' });
  } catch (e) {
    if (e instanceof GameError) {
      const payload = { error: e.message };
      if (e.code) payload.errorCode = e.code;
      if (e.params) payload.errorParams = e.params;
      return send(res, 400, payload);
    }
    console.error(e);
    return send(res, 500, { error: 'Sunucu hatası', errorCode: 'ERR_SERVER' });
  }
}

function serveStatic(req, res, url) {
  let p = decodeURIComponent(url.pathname);
  if (p === '/') p = '/index.html';
  const file = path.normalize(path.join(PUBLIC, p));
  if (file !== PUBLIC && !file.startsWith(PUBLIC + path.sep)) {
    res.writeHead(403);
    return res.end();
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404);
      return res.end('Not found');
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname.startsWith('/api/')) return handleApi(req, res, url);
  serveStatic(req, res, url);
});

// 6 saat hareketsiz odaları temizle
setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms) {
    const online = [...room.clients.values()].some((s) => s.size) || (room.watchers && room.watchers.size > 0);
    if (!online && now - room.lastActivity > 6 * 3600 * 1000) rooms.delete(code);
  }
}, 10 * 60 * 1000).unref();

if (require.main === module) {
  server.listen(PORT, '0.0.0.0', () => {
    console.log('\nGölge Meclis sunucusu çalışıyor!\n');
    console.log(`  Bilgisayar : http://localhost:${PORT}`);
    for (const list of Object.values(os.networkInterfaces())) {
      for (const i of list || []) {
        if (i.family === 'IPv4' && !i.internal) console.log(`  Telefon    : http://${i.address}:${PORT}   (aynı Wi-Fi'de)`);
      }
    }
    console.log('');
  });
}

module.exports = { server, rooms };
