import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { NightEvent, PublicPlayer, RoomView } from '../shared/types';
import { socket } from './socket';
import { ROLES } from '../shared/roles';
import { play } from './sound';

export const AVATARS = ['🧛', '👻', '🦇', '🧙', '🕯️', '🐈‍⬛', '🎩', '🧟', '🦉', '🍷', '🗝️', '🎻', '🧄', '🕰️', '🪦', '🤡'];

/** Sunucu saatine göre kalan saniye */
export function useSecondsLeft(view: RoomView, offset: number): number | null {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, []);
  if (!view.phaseEndsAt) return null;
  return Math.max(0, Math.ceil((view.phaseEndsAt - (now + offset)) / 1000));
}

export function Timer({ seconds, big }: { seconds: number | null; big?: boolean }) {
  const urgent = seconds !== null && seconds <= 10;
  // Bu bileşen her aşamada yeniden kurulur: ilk görülen süre toplam süre sayılır
  const max = useRef(0);
  if (seconds !== null && seconds > max.current) max.current = seconds;
  useEffect(() => {
    if (urgent && seconds! > 0) play('tick');
  }, [seconds, urgent]);
  if (seconds === null) return null;
  const m = Math.floor(seconds / 60);
  const sec = String(seconds % 60).padStart(2, '0');
  const r = 20;
  const c = 2 * Math.PI * r;
  const frac = max.current ? Math.min(1, seconds / max.current) : 1;
  return (
    <div className={`ring ${big ? 'ring-big' : ''} ${urgent ? 'urgent' : ''}`} aria-live="off">
      <svg viewBox="0 0 48 48" aria-hidden>
        <circle className="ring-track" cx="24" cy="24" r={r} />
        <circle
          className="ring-prog"
          cx="24"
          cy="24"
          r={r}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - frac)}
        />
      </svg>
      <span className="ring-text">
        {m}:{sec}
      </span>
    </div>
  );
}

/** Basılı tutunca kart döner ve gösterir, bırakınca gizler: yandaki göremesin */
export function HoldReveal({ label, children, tall }: { label: string; children: ReactNode; tall?: boolean }) {
  const [open, setOpen] = useState(false);
  const show = () => {
    if (!open) play('swoosh');
    setOpen(true);
  };
  const hide = () => setOpen(false);
  return (
    <div
      className={`hold ${tall ? 'hold-tall' : ''} ${open ? 'open' : ''}`}
      onPointerDown={(e) => {
        e.preventDefault();
        show();
      }}
      onPointerUp={hide}
      onPointerLeave={hide}
      onPointerCancel={hide}
      onContextMenu={(e) => e.preventDefault()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && show()}
      onKeyUp={hide}
      onBlur={hide}
    >
      <div className="hold-inner">
        <div className="hold-face hold-front">
          <span className="hold-icon">✋</span>
          <span className="hold-label">{label}</span>
          <small>Basılı tut · bırakınca gizlenir</small>
        </div>
        <div className="hold-face hold-back" aria-hidden={!open}>
          <div className="hold-content">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function PlayerChip({ p, extra, dim }: { p: PublicPlayer; extra?: ReactNode; dim?: boolean }) {
  const role = p.revealedRole ? ROLES[p.revealedRole] : undefined;
  return (
    <div className={`chip ${!p.alive ? 'dead' : ''} ${dim ? 'dim' : ''} ${!p.connected ? 'offline' : ''}`}>
      <span className="chip-avatar">{p.alive ? p.avatar : '👻'}</span>
      <span className="chip-name">
        {p.name}
        {p.isHost && <span className="tag">ev sahibi</span>}
        {p.wounded && <span className="tag wound">🩹 yaralı</span>}
        {!p.connected && <span className="tag warn">bağlantı yok</span>}
      </span>
      {role && (
        <span className="chip-role" title={role.name}>
          {role.emoji} {role.name}
        </span>
      )}
      {extra}
    </div>
  );
}

export function GhostBanner() {
  return (
    <div className="ghost-banner">
      👻 Artık bir hayaletsin. Konuşamazsın ama geceleri bir ipucunu bozabilirsin.
    </div>
  );
}

export function EventBanner({ event }: { event?: NightEvent }) {
  if (!event) return null;
  return (
    <div className={`event-banner event-${event.id}`}>
      <span className="event-emoji">{event.emoji}</span>
      <div>
        <b>{event.title}</b>
        <p>{event.text}</p>
      </div>
    </div>
  );
}

export function RitualBanner({ text, label }: { text?: string; label: string }) {
  if (!text) return null;
  return (
    <div className="ritual-banner">
      <small>🕯️ {label}</small>
      <p>{text}</p>
    </div>
  );
}

export function Scoreboard({ players, showGain }: { players: PublicPlayer[]; showGain?: boolean }) {
  const sorted = [...players].sort((a, b) => b.score - a.score);
  return (
    <ol className="scoreboard">
      {sorted.map((p, i) => (
        <li key={p.id}>
          <span className="sb-rank">{i === 0 && p.score > 0 ? '👑' : i + 1}</span>
          <span className="sb-name">
            {p.avatar} {p.name}
          </span>
          {showGain && !!p.gain && <span className="sb-gain">+{p.gain}</span>}
          <span className="sb-score">{p.score}</span>
        </li>
      ))}
    </ol>
  );
}

/** Hayalet: Canavar kim? tahmini. Oyun sonunda doğruysa +2 puan */
export function GhostGuess({ view }: { view: RoomView }) {
  if (view.me.alive) return null;
  const mine = view.me.role === 'canavar';
  const targets = view.players.filter((p) => p.id !== view.me.id);
  return (
    <section className="card ghost-guess">
      <b>🔮 Canavar kim sence?</b>
      {mine ? (
        <p className="muted small">Sen zaten Canavar'sın, tahmin yapamazsın. Ama kimse bilmiyor.</p>
      ) : (
        <>
          <p className="muted small">Oyun sonunda doğruysa +2 puan. İstediğin zaman değiştirebilirsin.</p>
          <div className="guess-row">
            {targets.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`guess ${view.me.ghostGuess === p.id ? 'selected' : ''}`}
                onClick={() => {
                  play('whisper');
                  socket.emit('guess', p.id);
                }}
              >
                {p.avatar} {p.name}
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

/** Harf harf yazılan başlık (hareket azaltma açıksa hemen gösterir) */
export function Typewriter({ text, speed = 26 }: { text: string; speed?: number }) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [n, setN] = useState(reduce ? text.length : 0);
  useEffect(() => {
    if (reduce) return setN(text.length);
    setN(0);
    const t = window.setInterval(() => setN((x) => (x >= text.length ? (window.clearInterval(t), x) : x + 1)), speed);
    return () => window.clearInterval(t);
  }, [text, speed, reduce]);
  return (
    <span aria-label={text}>
      <span aria-hidden>{text.slice(0, n)}</span>
      <span aria-hidden style={{ visibility: 'hidden' }}>
        {text.slice(n)}
      </span>
    </span>
  );
}

/** Kazanınca yağan konfeti */
export function Confetti() {
  const bits = useRef(
    Array.from({ length: 22 }, (_, i) => ({
      e: ['🎉', '🎊', '✨', '⭐', '🪅'][i % 5],
      left: Math.round(Math.random() * 100),
      delay: Math.round(Math.random() * 20) / 10,
      dur: 2.4 + Math.random() * 2,
    })),
  ).current;
  return (
    <div className="confetti" aria-hidden>
      {bits.map((b, i) => (
        <span key={i} style={{ left: `${b.left}%`, animationDelay: `${b.delay}s`, animationDuration: `${b.dur}s` }}>
          {b.e}
        </span>
      ))}
    </div>
  );
}

/** Kaç kişi oy verdi: dolu/boş noktalar (kimin kime verdiği gizli kalır) */
export function VoteDots({ done, total }: { done: number; total: number }) {
  return (
    <div className="vote-dots" aria-label={`${done}/${total} oy verdi`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={i < done ? 'on' : ''} />
      ))}
      <small>
        {done}/{total}
      </small>
    </div>
  );
}
