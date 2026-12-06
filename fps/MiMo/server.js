#!/usr/bin/env node
// 货柜突击 局域网联机服务器（零依赖，只需 Node.js）
// 用法: node server.js   或双击 启动联机.bat
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const os = require('os');

const PORT = process.env.PORT || 3030;
const DIR = __dirname;
const WS_MAGIC = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

// ============ HTTP 静态文件 ============
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript',
  '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.gif': 'image/gif', '.mp3': 'audio/mpeg', '.wav': 'audio/wav',
  '.vrm': 'application/octet-stream', '.glb': 'model/gltf-binary',
  '.json': 'application/json', '.wasm': 'application/wasm'
};

const server = http.createServer((req, res) => {
  let url = decodeURIComponent(req.url.split('?')[0]);
  if (url === '/') url = '/index.html';
  const fp = path.normalize(path.join(DIR, url));
  if (!fp.startsWith(DIR)) { res.writeHead(403); res.end(); return; }
  fs.readFile(fp, (err, data) => {
    if (err) { res.writeHead(404); res.end('404'); return; }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    });
    res.end(data);
  });
});

// ============ WebSocket 实现（纯内置模块） ============
class WSConn {
  constructor(socket) {
    this.socket = socket;
    this.buf = Buffer.alloc(0);
    this.alive = true;
    this.onmsg = null;
    this.onend = null;
    socket.on('data', d => this._data(d));
    const end = () => { if (this.alive) { this.alive = false; this.onend && this.onend(); } };
    socket.on('close', end); socket.on('error', end); socket.on('end', end);
  }
  _data(d) {
    this.buf = Buffer.concat([this.buf, d]);
    for (;;) {
      const f = this._frame();
      if (!f) break;
      if (f.op === 1 || f.op === 2) this.onmsg && this.onmsg(f.data);
      else if (f.op === 8) { this.close(); return; }
      else if (f.op === 9) this._send(10, f.data); // ping->pong
    }
  }
  _frame() {
    const b = this.buf;
    if (b.length < 2) return null;
    const op = b[0] & 0x0f;
    const masked = (b[1] & 0x80) !== 0;
    let len = b[1] & 0x7f, off = 2;
    if (len === 126) { if (b.length < 4) return null; len = b.readUInt16BE(2); off = 4; }
    else if (len === 127) { if (b.length < 10) return null; len = Number(b.readBigUInt64BE(2)); off = 10; }
    const mkLen = masked ? 4 : 0;
    if (b.length < off + mkLen + len) return null;
    let mk = null;
    if (masked) { mk = b.slice(off, off + 4); off += 4; }
    const payload = Buffer.from(b.slice(off, off + len));
    if (masked) for (let i = 0; i < payload.length; i++) payload[i] ^= mk[i & 3];
    this.buf = b.slice(off + len);
    return { op, data: payload };
  }
  _send(op, payload) {
    const len = payload.length;
    let hdr;
    if (len < 126) { hdr = Buffer.alloc(2); hdr[1] = len; }
    else if (len < 65536) { hdr = Buffer.alloc(4); hdr[1] = 126; hdr.writeUInt16BE(len, 2); }
    else { hdr = Buffer.alloc(10); hdr[1] = 127; hdr.writeBigUInt64BE(BigInt(len), 2); }
    hdr[0] = 0x80 | op;
    this.socket.write(Buffer.concat([hdr, payload]));
  }
  sendText(s) { this._send(1, Buffer.from(s, 'utf8')); }
  close() { try { this._send(8, Buffer.alloc(0)); this.socket.end(); } catch(e) {} }
}

// ============ 房间管理 ============
const rooms = new Map(); // roomKey -> Map<pid, {conn, state}>
function bcast(room, obj, skipId) {
  const msg = JSON.stringify(obj);
  for (const [id, p] of room) {
    if (id !== skipId && p.conn.alive) p.conn.sendText(msg);
  }
}

server.on('upgrade', (req, socket) => {
  const key = req.headers['sec-websocket-key'];
  if (!key) { socket.destroy(); return; }
  const accept = crypto.createHash('sha1').update(key + WS_MAGIC).digest('base64');
  socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n\r\n');

  const conn = new WSConn(socket);
  let pid = null, rk = 'default';

  conn.onmsg = (raw) => {
    let d; try { d = JSON.parse(raw.toString('utf8')); } catch(e) { return; }
    if (d.t === 'join') {
      const nk = d.room || 'default';
      if (pid && rooms.has(rk) && rk !== nk) {
        rooms.get(rk).delete(pid);
        bcast(rooms.get(rk), { t: 'leave', id: pid });
      }
      pid = d.id; rk = nk;
      if (!rooms.has(rk)) rooms.set(rk, new Map());
      const room = rooms.get(rk);
      for (const [id, p] of room) if (id !== pid) conn.sendText(JSON.stringify({ t: 'join', id, ...p.state }));
      room.set(pid, { conn, state: d });
      bcast(room, { t: 'join', id: pid, ...d }, pid);
    } else if (d.t === 'state' && pid) {
      rk = d.room || rk;
      if (!rooms.has(rk)) rooms.set(rk, new Map());
      const room = rooms.get(rk);
      if (room.has(pid)) room.get(pid).state = d;
      else room.set(pid, { conn, state: d });
      bcast(room, d, pid);
    }
  };
  conn.onend = () => {
    if (pid && rooms.has(rk)) {
      rooms.get(rk).delete(pid);
      bcast(rooms.get(rk), { t: 'leave', id: pid });
    }
  };
});

// ============ 启动 ============
const addrs = [];
for (const name of Object.keys(os.networkInterfaces())) {
  for (const net of os.networkInterfaces()[name]) {
    if (net.family === 'IPv4' && !net.internal) addrs.push(net.address);
  }
}

server.listen(PORT, '0.0.0.0', () => {
  console.log('');
  console.log('  ==========================================');
  console.log('     货柜突击 - 局域网联机服务器');
  console.log('     零依赖，仅需 Node.js');
  console.log('  ==========================================');
  console.log('');
  console.log('  本机打开:   http://localhost:' + PORT);
  for (const a of addrs) console.log('  局域网访问: http://' + a + ':' + PORT);
  console.log('');
  console.log('  同一 WiFi / 局域网的玩家打开上面的地址即可联机。');
  console.log('  按 Ctrl+C 停止服务器。');
  console.log('');
});
