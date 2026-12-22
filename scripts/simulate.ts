// Sunucu açıkken (npm start veya npm run dev) botlarla tam oyunlar oynatır.
// Kullanım: npm run simulate -- [oyun sayısı] [oyuncu sayısı]
import { io, type Socket } from 'socket.io-client';
import { MISSIONS } from '../shared/missions';
import type { RoomView } from '../shared/types';

const URL = process.env.SERVER ?? 'http://localhost:3001';
const GAMES = Number(process.argv[2] ?? 10);
const PLAYERS = Number(process.argv[3] ?? 6);

function ask(s: Socket, ev: string, data: unknown): Promise<any> {
  return new Promise((r) => s.emit(ev, data, r));
}

const pick = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)];

async function playGame(n: number, players: number): Promise<{ winner: string; rounds: number }> {
  const sockets: Socket[] = [];
  const done = new Promise<{ winner: string; rounds: number }>((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error(`Oyun ${n} takıldı`)), 30_000);
    const handled = new Set<string>();

    const attach = (s: Socket, isHost: boolean) => {
      s.on('toast', (m: string) => reject(new Error(`Sunucu hatası: ${m}`)));
      s.on('state', (v: RoomView) => {
        const key = `${v.me.id}:${v.phase}:${v.round}`;
        const once = (k: string, fn: () => void) => {
          if (handled.has(key + k)) return;
          handled.add(key + k);
          fn();
        };
        // Gizli bilgi sızıntısı kontrolü: oyun bitmeden başkasının rolü (ölenlerinki dahil) görünmemeli
        if (v.phase !== 'ended' && v.phase !== 'lobby') {
          for (const p of v.players) {
            if (p.id !== v.me.id && p.revealedRole) reject(new Error('Rol sızıntısı!'));
          }
          // Örtü rolü sadece casus/Canavar'a gider
          if (v.me.bluff && v.me.role !== 'casus' && v.me.role !== 'canavar') reject(new Error('Örtü rolü masuma gitti'));
          if (v.timeline.length) reject(new Error('Zaman çizelgesi oyun bitmeden göründü'));
          const vt = v.voteResult?.text ?? '';
          if (/Misafir|Casus|Canavar|Dedektif|Doktor|Bekçi/.test(vt)) reject(new Error(`Oy sonucunda rol sızıntısı: ${vt}`));
        }
        switch (v.phase) {
          case 'role':
            once('r', () => s.emit('ready'));
            break;
          case 'night':
            if (v.me.nightPrompt && !v.me.nightDone) {
              once('n', () => {
                const opts = v.me.nightPrompt!.options;
                s.emit('night', opts.length ? pick(opts).id : 'skip');
              });
            }
            break;
          case 'morning':
            if (v.me.alive) {
              if (!v.me.clue) reject(new Error('Yaşayan oyuncuya ipucu gelmedi'));
              // Doldurulmamış şablon kalmamalı
              const texts = [v.me.clue?.flavor, v.me.clue?.meaning, v.morning?.headline, v.morning?.silencedText, v.morning?.healedText, v.me.sniffResult, v.me.watchResult, v.event?.text];
              for (const t of texts) if (t && /\{\w+(:\w+)?\}/.test(t)) reject(new Error(`Doldurulmamış şablon: ${t}`));
              if (process.env.SHOW && isHost) console.log(`  [${v.settings.scenario}] ${v.morning?.headline} | ${v.me.clue?.flavor} → ${v.me.clue?.meaning}`);
              once('m', () => s.emit('ready'));
            } else if (isHost) once('mf', () => s.emit('force', 'morning'));
            break;
          case 'mission':
            if (v.me.missionPrompt) {
              once('ms', () => {
                const opts = MISSIONS.find((m) => m.id === v.mission!.id)!.options;
                s.emit('mission', Math.random() < (['casus', 'canavar', 'soytari'].includes(v.me.role ?? '') ? 0.5 : 0.1) ? 'sabotage' : pick(opts.filter((o) => !o.sabotage)).id);
              });
            }
            else once('mr', () => s.emit('ready', 'mission'));
            if (v.mission?.teamIds.length !== 2) reject(new Error('Görev ekibi 2 kişi değil'));
            if (v.mission?.result) reject(new Error('Görev sonucu erken göründü'));
            break;
          case 'discussion':
            if (isHost) once('d', () => s.emit('endDiscussion'));
            break;
          case 'vote':
            if (v.me.alive) {
              once('v', () => {
                const t = v.players.filter((p) => p.alive && p.id !== v.me.id);
                s.emit('vote', Math.random() < 0.15 ? 'skip' : pick(t).id);
              });
            } else if (v.me.role !== 'canavar') {
              once('g', () => {
                const t = v.players.filter((p) => p.id !== v.me.id);
                s.emit('guess', pick(t).id);
              });
            }
            break;
          case 'voteResult':
            if (isHost) once('vr', () => s.emit('force'));
            break;
          case 'ended':
            once('e', () => {
              clearTimeout(timeout);
              if (!v.players.every((p) => typeof p.score === 'number')) reject(new Error('Skor eksik'));
              if (!v.timeline.length || !v.timeline[0].night.length) reject(new Error('Zaman çizelgesi boş'));
              if (process.env.TL && isHost)
                for (const d of v.timeline)
                  for (const part of ['night', 'mission', 'vote'] as const)
                    for (const it of d[part]) console.log(`  ${d.round}.${part}: ${it.icon} ${it.text}`);
              if (process.env.SHOW && isHost) console.log('  skorlar:', v.players.map((p) => `${p.name}:${p.score}(+${p.gain})`).join(' '));
              resolve({ winner: v.winner!, rounds: v.round });
            });
            break;
        }
      });
    };

    (async () => {
      const host = io(URL, { transports: ['websocket'], forceNew: true });
      sockets.push(host);
      attach(host, true);
      const res = await ask(host, 'create', { name: 'Bot0', avatar: '🤖' });
      if (!res.ok) return reject(new Error(res.error));
      for (let i = 1; i < players; i++) {
        const s = io(URL, { transports: ['websocket'], forceNew: true });
        sockets.push(s);
        attach(s, false);
        const r = await ask(s, 'join', { code: res.code, name: `Bot${i}`, avatar: '🤖' });
        if (!r.ok) return reject(new Error(r.error));
      }
      const scenarios = ['malikane', 'tren', 'otel', 'gemi', 'kamp', 'okul', 'lunapark', 'uzay', 'muze'];
      host.emit('settings', {
        length: process.env.LEN ?? 'uzun',
        difficulty: process.env.DIFF ?? 'zor',
        missions: process.env.MISSIONS ?? 'acik',
        scenario: process.env.SCEN ?? scenarios[n % scenarios.length],
      });
      host.emit('start');
    })().catch(reject);
  });
  try {
    return await done;
  } finally {
    sockets.forEach((s) => s.disconnect());
  }
}

const results: Record<string, number> = {};
let rounds = 0;
for (let i = 1; i <= GAMES; i++) {
  const players = PLAYERS === 0 ? 4 + (i % 5) : PLAYERS;
  const r = await playGame(i, players);
  results[r.winner] = (results[r.winner] ?? 0) + 1;
  rounds += r.rounds;
}
console.log(`${GAMES} oyun tamamlandı. Kazananlar:`, results, `Ortalama tur: ${(rounds / GAMES).toFixed(1)}`);
process.exit(0);
