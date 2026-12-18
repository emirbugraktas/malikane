import { useEffect, useState, type ReactNode } from 'react';
import type { PublicPlayer, RoomView } from '../shared/types';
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
