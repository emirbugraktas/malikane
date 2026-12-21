import { useState } from 'react';
import type { RoomView, Settings } from '../../shared/types';
import { MAX_PLAYERS, MIN_PLAYERS } from '../../shared/types';
import { ROLES, roleSetFor } from '../../shared/roles';
import { SCENARIOS, scenarioMeta } from '../../shared/scenarios';
import { PlayerChip, Scoreboard } from '../components';
import { socket } from '../socket';
import { play } from '../sound';
import { Rules } from './Home';

function Segmented<T extends string>({
  value,
  options,
  onChange,
  disabled,
}: {
  value: T;
  options: { id: T; label: string; hint: string }[];
  onChange: (v: T) => void;
  disabled?: boolean;
}) {
  return (
    <div className="segmented">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          disabled={disabled}
          className={o.id === value ? 'selected' : ''}
          onClick={() => onChange(o.id)}
        >
          <b>{o.label}</b>
          <small>{o.hint}</small>
        </button>
      ))}
    </div>
  );
}

export function Lobby({ view }: { view: RoomView }) {
  const isHost = view.hostId === view.me.id;
  const n = view.players.length;
  const s = view.settings;
  const [copied, setCopied] = useState(false);
  const link = `${location.origin}/?oda=${view.code}`;
  const set = (patch: Partial<Settings>) => {
    play('click');
    socket.emit('settings', patch);
  };

  const counts = new Map<string, number>();
  if (n >= MIN_PLAYERS) for (const r of roleSetFor(n)) counts.set(r, (counts.get(r) ?? 0) + 1);

  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: 'Malikâne', text: `Oda kodu: ${view.code}`, url: link });
      else {
        await navigator.clipboard.writeText(link);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }
    } catch {
      /* paylaşım iptal edildi */
    }
  }

  const meta = scenarioMeta(s.scenario);

  return (
    <div className="screen">
      <section className="card center">
        <div className="muted">Oda kodu</div>
        <div className="room-code">{view.code}</div>
        <button className="btn small" onClick={share}>
          {copied ? 'Bağlantı kopyalandı' : 'Davet bağlantısını paylaş'}
        </button>
      </section>

      <section className="card">
        <h2>
          Kim gelmiş? <span className="muted">({n}/{MAX_PLAYERS})</span>
        </h2>
        <div className="chips">
          {view.players.map((p) => (
            <PlayerChip key={p.id} p={p} />
          ))}
        </div>
        {n < MIN_PLAYERS && (
          <p className="muted">
            Başlamak için en az {MIN_PLAYERS} kişi gerekli. {MIN_PLAYERS - n} kişi daha bekleniyor…
          </p>
        )}
        {counts.size > 0 && (
          <p className="muted small">
            Bu oyunda:{' '}
            {[...counts.entries()].map(([r, c]) => `${c} ${ROLES[r as keyof typeof ROLES].name}`).join(', ')}. Canavar,{' '}
            {view.monsterWinAt} kişi kalınca tek başına kazanır.
          </p>
        )}
      </section>

      {view.games > 0 && (
        <section className="card">
          <h2>Skor tablosu</h2>
          <p className="muted small">{view.games} oyun oynandı. Oda açık kaldıkça puanlar birikir.</p>
          <Scoreboard players={view.players} />
        </section>
      )}

      <section className="card">
        <h2>Senaryo</h2>
        <div className="scenarios">
          {SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              disabled={!isHost}
              className={`scenario ${sc.id === s.scenario ? 'selected' : ''}`}
              onClick={() => set({ scenario: sc.id })}
            >
              <span className="scenario-emoji">{sc.emoji}</span>
              <b>{sc.name}</b>
            </button>
          ))}
        </div>
        <p className="scenario-tag">
          {meta.emoji} {meta.tagline}
        </p>
        <p className="scenario-intro">{meta.intro}</p>
      </section>

      <details className="card settings">
        <summary>
          ⚙️ Oyun ayarları
          <small>
            {s.length === 'uzun' ? 'Uzun' : 'Kısa'} · {s.difficulty === 'zor' ? 'Zor' : 'Normal'} ·{' '}
            {Math.round((s.discussionSec / 60) * 10) / 10} dk tartışma{s.missions === 'acik' ? ' · görevli' : ''}
          </small>
        </summary>
        <div className="field">
          <span>Oyun uzunluğu</span>
          <Segmented
            value={s.length}
            disabled={!isHost}
            onChange={(length) => set({ length })}
            options={[
              { id: 'kisa', label: 'Kısa', hint: 'Saldırı direkt öldürür' },
              { id: 'uzun', label: 'Uzun', hint: 'İlk saldırı yaralar, ikincisi öldürür' },
            ]}
          />
        </div>
        <div className="field">
          <span>Zorluk</span>
          <Segmented
            value={s.difficulty}
            disabled={!isHost}
            onChange={(difficulty) => set({ difficulty })}
            options={[
              { id: 'normal', label: 'Normal', hint: 'Net ipuçları' },
              { id: 'zor', label: 'Zor', hint: 'Belirsiz ipuçları, sık yanılan büyüteç' },
            ]}
          />
        </div>
        <div className="field">
          <span>Gündüz görevi</span>
          <Segmented
            value={s.missions}
            disabled={!isHost}
            onChange={(missions) => set({ missions })}
            options={[
              { id: 'acik', label: 'Açık', hint: 'Her gün rastgele bir ekip gizlice yardım eder ya da sabote eder' },
              { id: 'kapali', label: 'Kapalı', hint: 'Sabahtan doğrudan tartışmaya geçilir' },
            ]}
          />
        </div>
        <label className="field">
          <span>Tartışma süresi</span>
          <select
            value={s.discussionSec}
            disabled={!isHost}
            onChange={(e) => set({ discussionSec: Number(e.target.value) })}
          >
            <option value={120}>2 dakika (hızlı)</option>
            <option value={210}>3,5 dakika (önerilen)</option>
            <option value={300}>5 dakika (uzun)</option>
            <option value={420}>7 dakika (çok konuşkan grup)</option>
          </select>
        </label>
        {!isHost && <p className="center muted small">Ayarları ev sahibi seçer.</p>}
      </details>

      <div className="start-bar">
        {isHost ? (
          <button className="btn primary block" disabled={n < MIN_PLAYERS} onClick={() => socket.emit('start')}>
            {n < MIN_PLAYERS ? `${MIN_PLAYERS - n} kişi daha lazım` : 'Oyunu başlat 🕯️'}
          </button>
        ) : (
          <p className="center muted">Ev sahibinin oyunu başlatması bekleniyor…</p>
        )}
      </div>

      <details className="details">
        <summary>Nasıl oynanır?</summary>
        <Rules />
      </details>
    </div>
  );
}
