import { useEffect, useState, type ReactNode } from 'react';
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
  useEffect(() => {
    if (urgent && seconds! > 0) play('tick');
  }, [seconds, urgent]);
  if (seconds === null) return null;
  const m = Math.floor(seconds / 60);
  const s = String(seconds % 60).padStart(2, '0');
  return (
    <div className={`timer ${big ? 'timer-big' : ''} ${urgent ? 'urgent' : ''}`} aria-live="off">
      {m}:{s}
    </div>
  );
}

/** Basılı tutunca gösterir, bırakınca gizler: yandaki göremesin */
export function HoldReveal({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const show = () => {
    if (!open) play('swoosh');
    setOpen(true);
  };
  const hide = () => setOpen(false);
  return (
    <div
      className={`hold ${open ? 'open' : ''}`}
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
      {open ? (
        <div className="hold-content">{children}</div>
      ) : (
        <div className="hold-cover">
          <span className="hold-icon">✋</span>
          <span>{label}</span>
          <small>Basılı tut · bırakınca gizlenir</small>
        </div>
      )}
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
