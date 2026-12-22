import express from 'express';
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Server, type Socket } from 'socket.io';
import { GameError, Room } from './game';
import type { Ack, Settings } from '../shared/types';

const PORT = Number(process.env.PORT ?? 3001);
const ROOM_IDLE_MS = 2 * 60 * 60 * 1000; // 2 saat işlem yoksa oda silinir

const app = express();
const http = createServer(app);
const io = new Server(http, { cors: { origin: true } });

// Uyku engelleyici (ücretsiz barındırmada dışarıdan düzenli ping atılır)
app.get('/health', (_req, res) => {
  // commit: hangi sürümün yayında olduğunu görmek için (Render bu değişkeni kendisi verir)
  res.json({ ok: true, rooms: rooms.size, commit: process.env.RENDER_GIT_COMMIT?.slice(0, 7) ?? null });
});

// Derlenmiş istemci varsa onu sun (üretim)
const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
if (existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^(?!\/socket\.io).*/, (_req, res) => res.sendFile(join(dist, 'index.html')));
}

const rooms = new Map<string, Room>();

function broadcast(room: Room) {
  for (const p of room.players) {
    if (!p.socketId) continue;
    const view = room.viewFor(p.id);
    if (view) io.to(p.socketId).emit('state', view);
  }
}

function newCode(): string {
  // Karışabilecek harfler (0/O, 1/I) yok
  const chars = 'ABCDEFGHJKLMNPRSTUVYZ23456789';
  for (;;) {
    let c = '';
    for (let i = 0; i < 4; i++) c += chars[Math.floor(Math.random() * chars.length)];
    if (!rooms.has(c)) return c;
  }
}

interface Ctx {
  room?: Room;
  playerId?: string;
}

function bind(socket: Socket, ctx: Ctx, room: Room, playerId: string) {
  // Aynı oyuncunun eski sekmesi varsa düşür
  const old = room.player(playerId)?.socketId;
  if (old && old !== socket.id) io.sockets.sockets.get(old)?.emit('kicked', 'Başka bir sekmeden bağlandın.');
  ctx.room = room;
  ctx.playerId = playerId;
  room.setConnected(playerId, socket.id, true);
}

function safe<A extends unknown[]>(socket: Socket, fn: (...args: A) => void) {
  return (...args: A) => {
    try {
      fn(...args);
    } catch (e) {
      const last = args[args.length - 1];
      const msg = e instanceof GameError ? e.message : 'Beklenmeyen bir hata oldu.';
      if (!(e instanceof GameError)) console.error(e);
      if (typeof last === 'function') (last as (r: unknown) => void)({ ok: false, error: msg });
      else socket.emit('toast', msg);
    }
  };
}

io.on('connection', (socket) => {
  const ctx: Ctx = {};

  const leaveCurrent = () => {
    if (ctx.room && ctx.playerId) ctx.room.removePlayer(ctx.playerId);
    ctx.room = undefined;
    ctx.playerId = undefined;
  };

  socket.on(
    'create',
    safe(socket, (data: { name: string; avatar: string }, ack: Ack) => {
      leaveCurrent();
      const code = newCode();
      const room = new Room(code, broadcast);
      rooms.set(code, room);
      const p = room.addPlayer(String(data?.name ?? ''), String(data?.avatar ?? ''));
      bind(socket, ctx, room, p.id);
      ack({ ok: true, code, playerId: p.id, token: p.token });
    }),
  );

  socket.on(
    'join',
    safe(socket, (data: { code: string; name: string; avatar: string }, ack: Ack) => {
      const room = rooms.get(String(data?.code ?? '').trim().toUpperCase());
      if (!room) throw new GameError('Bu kodla bir oda bulunamadı.');
      leaveCurrent();
      const p = room.addPlayer(String(data?.name ?? ''), String(data?.avatar ?? ''));
      bind(socket, ctx, room, p.id);
      ack({ ok: true, code: room.code, playerId: p.id, token: p.token });
    }),
  );

  socket.on(
    'resume',
    safe(socket, (data: { code: string; playerId: string; token: string }, ack: Ack) => {
      const room = rooms.get(String(data?.code ?? '').toUpperCase());
      const p = room?.authenticate(String(data?.playerId), String(data?.token));
      if (!room || !p) throw new GameError('Oturum bulunamadı.');
      bind(socket, ctx, room, p.id);
      ack({ ok: true, code: room.code, playerId: p.id, token: p.token });
    }),
  );

  const act = (name: string, fn: (room: Room, id: string, ...args: any[]) => void) =>
    socket.on(
      name,
      safe(socket, (...args: any[]) => {
        if (!ctx.room || !ctx.playerId) throw new GameError('Bir odada değilsin.');
        fn(ctx.room, ctx.playerId, ...args);
      }),
    );

  act('leave', () => leaveCurrent());
  act('start', (r, id) => r.start(id));
  act('settings', (r, id, s: Partial<Settings>) => r.updateSettings(id, s ?? {}));
  act('ready', (r, id, phase?: unknown) => r.setReady(id, typeof phase === 'string' ? phase : undefined));
  act('night', (r, id, target: string) => r.nightAction(id, String(target)));
  act('vote', (r, id, target: string) => r.vote(id, String(target)));
  act('endDiscussion', (r, id) => r.endDiscussion(id));
  act('force', (r, id, phase?: unknown) => r.forceAdvance(id, typeof phase === 'string' ? phase : undefined));
  act('lobby', (r, id) => r.backToLobby(id));
  act('guess', (r, id, target: string) => r.setGuess(id, String(target)));
  act('will', (r, id, text: string) => r.setWill(id, String(text ?? '')));
  act('mission', (r, id, choice: string) => r.missionAction(id, String(choice)));

  socket.on('disconnect', () => {
    const { room, playerId } = ctx;
    if (room && playerId && room.player(playerId)?.socketId === socket.id) {
      room.setConnected(playerId, null, false);
    }
  });
});

// Boş / terk edilmiş odaları temizle
setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms) {
    const empty = room.players.length === 0 || room.players.every((p) => !p.connected);
    if (empty && now - room.lastActivity > 10 * 60 * 1000) {
      room.dispose();
      rooms.delete(code);
    } else if (now - room.lastActivity > ROOM_IDLE_MS) {
      room.dispose();
      rooms.delete(code);
    }
  }
}, 60_000).unref();

http.listen(PORT, '0.0.0.0', () => {
  console.log(`Malikâne sunucusu http://localhost:${PORT} adresinde hazır.`);
});
