// Tarayıcıdan tek başına test etmek için: açtığın odaya botlar ekler.
// Kullanım: npm run bots -- KOD [bot sayısı]
import { io } from 'socket.io-client';
import { MISSIONS } from '../shared/missions';
import type { RoomView } from '../shared/types';

const URL = process.env.SERVER ?? 'http://localhost:3001';
const code = process.argv[2];
const count = Number(process.argv[3] ?? 5);
if (!code) {
  console.log('Kullanım: npm run bots -- KOD [bot sayısı]');
  process.exit(1);
}
const names = ['Uşak Rıza', 'Leydi Nermin', 'Kont Bülent', 'Aşçı Fikret', 'Bahçıvan Saadet', 'Doktor Cemil', 'Teyze Muazzez'];
const avatars = ['🎩', '🍷', '🧛', '🧄', '🦉', '🕯️', '🐈‍⬛'];
const pick = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)];

for (let i = 0; i < count; i++) {
  const s = io(URL, { transports: ['websocket'], forceNew: true });
  const done = new Set<string>();
  s.on('state', (v: RoomView) => {
    const key = `${v.phase}:${v.round}`;
    if (done.has(key)) return;
    const delay = 800 + Math.random() * 2500; // insan gibi biraz beklesin
    if (v.phase === 'role' || (v.phase === 'morning' && v.me.alive)) {
      done.add(key);
      setTimeout(() => s.emit('ready'), delay);
    } else if (v.phase === 'night' && v.me.nightPrompt) {
      done.add(key);
      const opts = v.me.nightPrompt.options;
      setTimeout(() => s.emit('night', opts.length ? pick(opts).id : 'skip'), delay);
    } else if (v.phase === 'mission' && !v.me.missionPrompt) {
      done.add(key);
      setTimeout(() => s.emit('ready', 'mission'), delay);
    } else if (v.phase === 'mission' && v.me.missionPrompt) {
      done.add(key);
      const opts = MISSIONS.find((m) => m.id === v.mission!.id)!.options;
      const c = Math.random() < (['casus', 'canavar', 'soytari'].includes(v.me.role ?? '') ? 0.5 : 0.1) ? 'sabotage' : pick(opts.filter((o) => !o.sabotage)).id;
      setTimeout(() => s.emit('mission', c), delay);
    } else if (v.phase === 'vote' && v.me.alive) {
      done.add(key);
      const t = v.players.filter((p) => p.alive && p.id !== v.me.id);
      setTimeout(() => s.emit('vote', pick(t).id), delay);
    }
  });
  s.emit('join', { code, name: names[i % names.length], avatar: avatars[i % avatars.length] }, (r: any) =>
    console.log(r.ok ? `${names[i % names.length]} katıldı` : `Hata: ${r.error}`),
  );
}
