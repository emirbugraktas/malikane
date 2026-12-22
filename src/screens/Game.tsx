import { useEffect, useState } from 'react';
import type { RoomView } from '../../shared/types';
import { ROLES, WINNER_TITLE } from '../../shared/roles';
import { MISSIONS, type MissionOption } from '../../shared/missions';
import {
  Confetti,
  EventBanner,
  GhostBanner,
  GhostGuess,
  FlipCard,
  PlayerChip,
  RitualBanner,
  Scoreboard,
  Timer,
  Typewriter,
  VoteDots,
} from '../components';
import { socket } from '../socket';
import { play, vibrate } from '../sound';

type P = { view: RoomView; seconds: number | null };

const nameOf = (view: RoomView, id?: string) => view.players.find((p) => p.id === id)?.name ?? '???';
const isHostOf = (view: RoomView) => view.hostId === view.me.id;

function HostSkip({ view, label }: { view: RoomView; label: string }) {
  if (!isHostOf(view)) return null;
  return (
    <button className="link host-skip" onClick={() => socket.emit('force', view.phase)}>
      {label}
    </button>
  );
}

function ReadyButton({ view, label }: { view: RoomView; label: string }) {
  return (
    <button
      className="btn primary block"
      disabled={view.me.ready}
      onClick={() => {
        play('click');
        socket.emit('ready', view.phase);
      }}
    >
      {view.me.ready ? `Diğerleri bekleniyor (${view.readyCount}/${view.readyNeeded})` : label}
    </button>
  );
}

/** Vasiyet: ölünce herkese okunur. Telefonda gizlice yazılır. */
function WillEditor({ view }: { view: RoomView }) {
  const [text, setText] = useState(view.me.will);
  const [saved, setSaved] = useState(true);
  if (!view.me.alive) return null;
  const save = () => {
    socket.emit('will', text);
    setSaved(true);
    play('click');
  };
  return (
    <details className="card will">
      <summary>📜 Vasiyetin {view.me.will ? '· yazıldı' : '· boş'}</summary>
      <p className="muted small">
        Ölürsen ya da atılırsan herkese okunur. Bulduklarını yaz, ya da kötüysen inandırıcı bir yalan bırak.
      </p>
      <textarea
        maxLength={140}
        rows={3}
        value={text}
        placeholder="Örn: Dedektiftim. 1. gece Ayşe temiz çıktı."
        onChange={(e) => {
          setText(e.target.value);
          setSaved(false);
        }}
      />
      <button className="btn block" disabled={saved} onClick={save}>
        {saved ? 'Kaydedildi' : 'Vasiyeti kaydet'}
      </button>
    </details>
  );
}

/** Kötüler için örtü rolü */
function BluffNote({ view, withNote }: { view: RoomView; withNote?: boolean }) {
  const b = view.me.bluff;
  if (!b) return null;
  const r = ROLES[b.role];
  // Sabah kartı kısa kalsın: kart boyu kötü takımı ele vermesin
  if (withNote && b.note)
    return (
      <div className="bluff">
        <div className="fake-tag">
          ÖRTÜN: {r.emoji} {r.name}
        </div>
        <p className="det">🎭 {b.note}</p>
      </div>
    );
  return (
    <div className="bluff">
      <div className="fake-tag">ÖRTÜ ROLÜN</div>
      <p>
        Sorulursa <b>{r.emoji} {r.name}</b> olduğunu söyleyebilirsin.
        Her sabah buna uygun hazır bir sahte bilgi gelir.
      </p>
    </div>
  );
}

// ---------------- Rol ----------------
export function RoleScreen({ view }: P) {
  const role = view.me.role ? ROLES[view.me.role] : undefined;
  const mates = view.me.teammateIds.map((id) => nameOf(view, id));
  return (
    <div className="screen">
      <h2 className="center">Rolün hazır… 🤫</h2>
      <p className="center muted">Telefonunu kimse görmesin. Kartı çevirmek için dokun, kapatmak için tekrar dokun.</p>
      <FlipCard label="Rol kartını gör" tall>
        {role && (
          <div className={`role-card team-${role.team}`} data-role={view.me.role}>
            <div className="role-emoji">{role.emoji}</div>
            <div className="role-name">{role.name}</div>
            <div className="role-short">{role.short}</div>
            <p>{role.description}</p>
            {mates.length > 0 && <p className="mates">Casus arkadaşın: {mates.join(', ')}</p>}
            <BluffNote view={view} />
          </div>
        )}
      </FlipCard>
      <ReadyButton view={view} label="Rolümü anladım" />
      <HostSkip view={view} label="Beklemeden geceyi başlat" />
    </div>
  );
}

// ---------------- Gece ----------------
export function NightScreen({ view, seconds }: P) {
  const prompt = view.me.nightPrompt;
  const isGhost = !view.me.alive;
  const waiting = view.me.nightDone;
  // Diğerlerini beklerken yavaş bir kalp atışı
  useEffect(() => {
    if (!waiting) return;
    const t = window.setInterval(() => play('heartbeat'), 2600);
    return () => window.clearInterval(t);
  }, [waiting]);
  return (
    <div className="screen night">
      <div className="phase-title">
        <span>🌙 {view.round}. gece</span>
        <Timer seconds={seconds} />
      </div>
      <EventBanner event={view.event} />
      {!view.me.nightDone && <RitualBanner text={view.ritual} label="Gece ritüeli" />}
      {view.me.nightDone ? (
        <div className="night-wait">
          <p className="big">Gözlerini kapat…</p>
          <p className="muted">Malikânede ayak sesleri. Diğerleri bekleniyor.</p>
          <p className="muted small">Seçimini değiştirmek istersen: {prompt?.chosen === 'skip' ? 'pas geçtin' : prompt?.options.find((o) => o.id === prompt.chosen)?.label}</p>
          <ChoiceList view={view} />
        </div>
      ) : (
        prompt && (
          <>
            {isGhost && <GhostBanner />}
            <h2>{prompt.title}</h2>
            <p className="muted">{prompt.description}</p>
            {prompt.teamChoices && prompt.teamChoices.length > 0 && (
              <p className="mates">
                {prompt.teamChoices.map((t) => `${t.name} → ${t.target}`).join(' · ')}
              </p>
            )}
            <ChoiceList view={view} />
          </>
        )
      )}
      <WillEditor view={view} />
      <HostSkip view={view} label="Geceyi bitir (bekleyenleri atla)" />
    </div>
  );
}

function ChoiceList({ view }: { view: RoomView }) {
  const prompt = view.me.nightPrompt;
  const [spyMode, setSpyMode] = useState<'silence' | 'bite'>(
    prompt?.chosen?.startsWith('bite:') ? 'bite' : 'silence',
  );
  if (!prompt) return null;
  const byId = new Map(view.players.map((p) => [p.id, p]));
  const rooms = prompt.kind === 'wander';
  const spy = prompt.kind === 'silence';
  const options = spy
    ? prompt.options
        .filter((o) => o.id.startsWith(spyMode + ':'))
        .map((o) => ({ id: o.id, label: o.label, pid: o.id.split(':')[1] }))
    : prompt.options.map((o) => ({ ...o, pid: o.id }));
  const spyExtras = spy ? prompt.options.filter((o) => o.id === 'self' || o.id === 'none') : [];
  const choose = (id: string) => {
    vibrate(30);
    play(prompt.kind === 'ghost' ? 'whisper' : prompt.kind === 'kill' || prompt.kind === 'sniff' ? 'heartbeat' : 'click');
    socket.emit('night', id);
  };
  return (
    <>
    {spy && (
      <div className="choices compact" data-kind="silence-mode">
        <button className={`choice ${spyMode === 'silence' ? 'selected' : ''}`} onClick={() => setSpyMode('silence')}>
          🤐 Sustur
        </button>
        <button className={`choice ${spyMode === 'bite' ? 'selected' : ''}`} onClick={() => setSpyMode('bite')}>
          🦷 Isır
        </button>
      </div>
    )}
    <div className={`choices ${rooms ? 'rooms' : ''} ${view.me.nightDone ? 'compact' : ''}`} data-kind={spy && spyMode === 'bite' ? 'kill' : prompt.kind}>
      {options.map((o) => {
        const pl = byId.get(o.pid);
        return (
          <button
            key={o.id}
            className={`choice ${pl ? 'choice-player' : ''} ${prompt.chosen === o.id ? 'selected' : ''}`}
            onClick={() => choose(o.id)}
          >
            {pl && <span className="choice-avatar">{pl.avatar}</span>}
            <span className="choice-label">{o.label}</span>
          </button>
        );
      })}
      {spyExtras.map((o) => (
        <button key={o.id} className={`choice pass ${prompt.chosen === o.id ? 'selected' : ''}`} onClick={() => choose(o.id)}>
          {o.label}
        </button>
      ))}
      {prompt.allowPass && (
        <button className={`choice pass ${prompt.chosen === 'skip' ? 'selected' : ''}`} onClick={() => choose('skip')}>
          Pas geç
        </button>
      )}
    </div>
    </>
  );
}

// ---------------- Sabah ----------------
/** Haberin kahramanları: avatarlı küçük sahne */
function NewsHeroes({ view }: { view: RoomView }) {
  const m = view.morning;
  if (!m) return null;
  const pl = (id?: string) => view.players.find((p) => p.id === id);
  const heroes: { id: string; mode: 'ghost' | 'hurt' | 'heal' | 'mute'; label: string }[] = [];
  for (const id of m.victimIds) heroes.push({ id, mode: 'ghost', label: 'kayıp' });
  for (const id of m.woundedIds) heroes.push({ id, mode: 'hurt', label: 'yaralı' });
  if (m.healedId) heroes.push({ id: m.healedId, mode: 'heal', label: 'iyileşti' });
  if (m.silencedId) heroes.push({ id: m.silencedId, mode: 'mute', label: 'susturuldu' });
  if (!heroes.length) return null;
  return (
    <div className="heroes">
      {heroes.map((h) => (
        <div key={h.mode + h.id} className={`hero-token hero-${h.mode}`}>
          <div className="hero-face">
            <span className="hero-avatar">{pl(h.id)?.avatar}</span>
            <span className="hero-badge">{{ ghost: '👻', hurt: '🩹', heal: '✨', mute: '🤐' }[h.mode]}</span>
          </div>
          <b>{pl(h.id)?.name}</b>
          <small>{h.label}</small>
        </div>
      ))}
    </div>
  );
}

function MorningNews({ view }: { view: RoomView }) {
  const m = view.morning;
  if (!m) return null;
  return (
    <>
      <EventBanner event={view.event} />
      <section className={`card news ${m.victimId ? 'victim' : ''}`}>
        <div className="paper-tag">📰 SABAH POSTASI</div>
        <p className="headline">
          <Typewriter text={m.headline} />
        </p>
        <NewsHeroes view={view} />
        {m.victimIds.length > 0 && (
          <p className="muted">Kaybolanların kim olduğu oyun bitince anlaşılacak.</p>
        )}
        {m.wills.map((w) => (
          <p key={w.id} className="will-note">
            📜 <b>{nameOf(view, w.id)}</b> bir vasiyet bırakmış: “{w.text}”
          </p>
        ))}
        {m.healedText && <p className="healed-note">✨ {m.healedText}</p>}
        <p className="flavor">{m.flavor}</p>
        {m.silencedText && <p className="silenced-note">🤐 {m.silencedText}</p>}
      </section>
    </>
  );
}

function ClueReveal({ view }: { view: RoomView }) {
  const clue = view.me.clue;
  const det = view.me.detectiveResult;
  const sniff = view.me.sniffResult;
  const watch = view.me.watchResult;
  const bluff = view.me.bluff;
  if (!clue && !det && !sniff && !watch && !bluff) return null;
  return (
    // Görevler açıkken kart herkeste uzun: fazladan ipucu alan, kapalı kartın boyundan anlaşılmasın
    <FlipCard label="Gizli ipucunu gör" tall={view.settings.missions === 'acik'}>
      <div className="clue">
        {clue && (
          <>
            {clue.markedFake && <div className="fake-tag">SAHTE İPUCU · blöf için kullan</div>}
            <p className="clue-flavor">“{clue.flavor}”</p>
            <p className="clue-meaning">{clue.meaning}</p>
          </>
        )}
        {view.me.extraClue && (
          <p className="det">
            🎯 Görevden{view.me.extraClue.markedFake ? ' (sahte)' : ''}: {view.me.extraClue.meaning}
          </p>
        )}
        {det && (
          <p className="det">
            🔎 Büyüteç diyor ki: <b>{nameOf(view, det.targetId)}</b> → <b className={det.result === 'temiz' ? 'ok' : 'bad'}>{det.result}</b>
            <br />
            <small>(Büyüteç {view.settings.difficulty === 'zor' ? "8'de 1" : "20'de 1"} ihtimalle yanılır.)</small>
          </p>
        )}
        {sniff && <p className="det">👃 Koklama sonucu: {sniff}</p>}
        {watch && <p className="det">🏮 Fener nöbeti: {watch}</p>}
        <BluffNote view={view} withNote />
      </div>
    </FlipCard>
  );
}

export function MorningScreen({ view, seconds }: P) {
  return (
    <div className="screen">
      <div className="phase-title">
        <span>☀️ {view.round}. sabah</span>
        <Timer seconds={seconds} />
      </div>
      {!view.me.alive && <GhostBanner />}
      <MorningNews view={view} />
      {view.me.alive ? (
        <>
          <ClueReveal view={view} />
          <ReadyButton view={view} label="Okudum, devam" />
        </>
      ) : (
        <>
          <p className="center muted">Yaşayanlar ipuçlarını okuyor… ({view.readyCount}/{view.readyNeeded})</p>
          <GhostGuess view={view} />
        </>
      )}
      <HostSkip view={view} label="Beklemeden devam et" />
    </div>
  );
}

// ---------------- Gündüz görevi ----------------
export function MissionScreen({ view, seconds }: P) {
  const m = view.mission;
  const def = MISSIONS.find((x) => x.id === m?.id);
  const mp = view.me.missionPrompt;
  const team = (m?.teamIds ?? []).map((id) => view.players.find((p) => p.id === id)).filter((p) => !!p);
  const [denied, setDenied] = useState(false);
  if (!def) return null;
  const choose = (o: MissionOption) => {
    // Bütün düğmeler herkeste görünür ki yandan bakan masumu/kötüyü ayırt edemesin
    if (o.sabotage && !mp?.canSabotage) return setDenied(true);
    setDenied(false);
    vibrate(30);
    // Ses her seçimde aynı: farklı ses sabotajı ele verir
    play('click');
    socket.emit('mission', o.id);
  };
  return (
    <div className="screen">
      <div className="phase-title">
        <span>🎯 {view.round}. gün görevi</span>
        <Timer seconds={seconds} />
      </div>
      <section className="card mission">
        <h3>
          {def.emoji} {def.title}
        </h3>
        <p>{def.story}</p>
        <div className="heroes">
          {team.map((p) => (
            <div key={p.id} className="hero-token">
              <div className="hero-face">
                <span className="hero-avatar">{p.avatar}</span>
              </div>
              <b>{p.name}</b>
            </div>
          ))}
        </div>
        <ul className="mission-rules">
          {def.rules.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </section>
      {mp ? (
        <section className="card">
          <h3>Sen ekiptesin. Telefonunu gizle.</h3>
          <div className="choices" data-kind="mission">
            {def.options.map((o) => (
              <button key={o.id} className={`choice ${mp.chosen === o.id ? 'selected' : ''}`} onClick={() => choose(o)}>
                {o.label}
              </button>
            ))}
          </div>
          {denied && <p className="muted small">Masumlar görevi sabote edemez. Diğer seçeneklerden birini seç.</p>}
          {mp.chosen && (
            <p className="muted small">
              Seçimini değiştirebilirsin. Diğerleri bekleniyor ({view.readyCount}/{view.readyNeeded}).
            </p>
          )}
        </section>
      ) : (
        <>
          <p className="center muted">Ekip karar veriyor… ({m?.done ?? 0}/{team.length})</p>
          <ReadyButton view={view} label="Okudum, devam" />
        </>
      )}
      {view.me.alive && <ClueReveal view={view} />}
      {!view.me.alive && <GhostGuess view={view} />}
      <HostSkip view={view} label="Görevi şimdi bitir" />
    </div>
  );
}

function MissionResult({ view }: { view: RoomView }) {
  const r = view.mission?.result;
  if (!r) return null;
  return (
    <section className={`card mission-result ${r.tone}`}>
      <div className="muted small">
        🎯 Görev ekibi: {view.mission!.teamIds.map((id) => nameOf(view, id)).join(', ')}
      </div>
      <p>
        {r.icon} {r.text}
      </p>
    </section>
  );
}

// ---------------- Tartışma ----------------
export function DiscussionScreen({ view, seconds }: P) {
  const silenced = view.me.silenced;
  return (
    <div className="screen">
      <div className="phase-title">
        <span>🗣️ Dedikodu saati</span>
      </div>
      <Timer seconds={seconds} big />
      <MissionResult view={view} />
      {silenced && <div className="silenced-big">🤐 SUSTURULDUN<br /><small>Bu tur konuşamazsın. Mimik serbest.</small></div>}
      {!view.me.alive && <GhostBanner />}
      {view.challenge && (
        <section className="card challenge">
          <div className="muted small">Malikânenin kuralı</div>
          <p>{view.challenge}</p>
        </section>
      )}
      {view.me.alive && <ClueReveal view={view} />}
      {!view.me.alive && <GhostGuess view={view} />}
      <section className="card">
        <div className="chips">
          {view.players.map((p) => (
            <PlayerChip
              key={p.id}
              p={p}
              extra={view.morning?.silencedId === p.id && p.alive ? <span className="tag">🤐</span> : undefined}
            />
          ))}
        </div>
      </section>
      <EventBanner event={view.event} />
      {isHostOf(view) && (
        <button className="btn block" onClick={() => socket.emit('endDiscussion')}>
          Oylamaya geç
        </button>
      )}
    </div>
  );
}

// ---------------- Oylama ----------------
export function VoteScreen({ view, seconds }: P) {
  const targets = view.players.filter((p) => p.alive && p.id !== view.me.id);
  const vote = (id: string) => {
    vibrate(30);
    play('stamp');
    socket.emit('vote', id);
  };
  return (
    <div className="screen">
      <div className="phase-title">
        <span>🗳️ Suçlu kim? Oylama!</span>
        <Timer seconds={seconds} />
      </div>
      <RitualBanner text={view.ritual} label="Oylama ritüeli" />
      <VoteDots done={view.votesIn} total={view.votesNeeded} />
      {view.me.alive ? (
        <>
          <p className="center">Parmaklar hazır! Kim malikâneden atılsın? (Fikrini değiştirebilirsin.)</p>
          <div className="choices" data-kind="vote">
            {targets.map((p) => (
              <button
                key={p.id}
                className={`choice choice-player ${view.me.myVote === p.id ? 'selected' : ''}`}
                onClick={() => vote(p.id)}
              >
                <span className="choice-avatar">{p.avatar}</span>
                <span className="choice-label">
                  {p.name}
                  {p.wounded && ' 🩹'}
                </span>
              </button>
            ))}
            <button className={`choice pass ${view.me.myVote === 'skip' ? 'selected' : ''}`} onClick={() => vote('skip')}>
              Kimseyi atmayalım
            </button>
          </div>
        </>
      ) : (
        <>
          <GhostBanner />
          <p className="center muted">Hayaletler oy veremez. Arkana yaslan ve izle.</p>
          <GhostGuess view={view} />
        </>
      )}
      <HostSkip view={view} label="Oylamayı şimdi bitir" />
    </div>
  );
}

export function VoteResultScreen({ view }: P) {
  const r = view.voteResult;
  if (!r) return null;
  const max = Math.max(1, ...r.tally.map((t) => t.count), r.skipCount);
  return (
    <div className="screen">
      <section className={`card result ${r.eliminatedId ? 'out' : ''}`}>
        {r.eliminatedId && <div className="result-avatar">{view.players.find((p) => p.id === r.eliminatedId)?.avatar}</div>}
        <p className="headline">{r.text}</p>
        {r.will && (
          <p className="will-note">
            📜 Vasiyeti: “{r.will}”
          </p>
        )}
      </section>
      <section className="card">
        <h3>Oylar</h3>
        {r.tally.map((t, i) => (
          <Bar
            key={t.targetId}
            i={i}
            label={`${view.players.find((p) => p.id === t.targetId)?.avatar ?? ''} ${nameOf(view, t.targetId)}`}
            value={t.count}
            max={max}
            hot={t.targetId === r.eliminatedId}
          />
        ))}
        {r.skipCount > 0 && <Bar i={r.tally.length} label="🤷 Kimse" value={r.skipCount} max={max} />}
        {r.tally.length === 0 && r.skipCount === 0 && <p className="muted">Hiç oy yok.</p>}
      </section>
      <p className="center muted">Gece yaklaşıyor…</p>
    </div>
  );
}

function TimelineBlock({ title, items }: { title: string; items: RoomView['timeline'][number]['night'] }) {
  if (!items.length) return null;
  return (
    <div className="tl-block">
      <div className="tl-title">{title}</div>
      <ul>
        {items.map((it, i) => (
          <li key={i} className={it.bad ? 'tl-bad' : ''} style={{ ['--i' as string]: i }}>
            <span className="tl-icon">{it.icon}</span>
            <span>{it.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Bar({ label, value, max, i = 0, hot }: { label: string; value: number; max: number; i?: number; hot?: boolean }) {
  return (
    <div className={`bar-row ${hot ? 'hot' : ''}`} style={{ ['--i' as string]: i }}>
      <span className="bar-label">{label}</span>
      <span className="bar">
        <span style={{ width: `${(value / max) * 100}%` }} />
      </span>
      <span className="bar-value">{value}</span>
    </div>
  );
}

// ---------------- Son ----------------
export function EndScreen({ view }: P) {
  const isHost = isHostOf(view);
  const myTeam = view.me.role ? ROLES[view.me.role].team : undefined;
  const won = myTeam === view.winner;
  const title = view.winner ? WINNER_TITLE[view.winner] : '';
  const endEmoji = { iyi: '🕯️', casus: '🕵️', canavar: '👹', soytari: '🤡' }[view.winner ?? 'iyi'];
  const myGain = view.players.find((p) => p.id === view.me.id)?.gain ?? 0;
  return (
    <div className="screen">
      {won && <Confetti />}
      <section className={`card center end ${won ? 'won' : 'lost'}`}>
        <div className="end-emoji">{endEmoji}</div>
        <h1>{title}</h1>
        <p>{view.winnerText}</p>
        <p className="big">{won ? 'Sen de kazandın! 🎉' : 'Bu sefer olmadı. 💀'}</p>
        {myGain > 0 && <p className="muted">Bu oyundan +{myGain} puan kazandın.</p>}
      </section>
      <section className="card">
        <h3>Skor tablosu</h3>
        <Scoreboard players={view.players} showGain />
      </section>
      <section className="card">
        <h3>Kim kimdi?</h3>
        <div className="chips">
          {view.players.map((p) => (
            <PlayerChip key={p.id} p={p} />
          ))}
        </div>
      </section>
      {view.timeline.length > 0 ? (
        <section className="card">
          <h3>Meğer neler olmuş…</h3>
          <div className="timeline">
            {view.timeline.map((d) => (
              <div key={d.round} className="tl-day">
                <TimelineBlock title={`🌙 ${d.round}. gece`} items={d.night} />
                <TimelineBlock title={`🎯 ${d.round}. gün görevi`} items={d.mission} />
                <TimelineBlock title={`🗳️ ${d.round}. gün oylaması`} items={d.vote} />
              </div>
            ))}
          </div>
        </section>
      ) : (
        view.log.length > 0 && (
          <section className="card">
            <h3>Gecenin hikâyesi</h3>
            <ol className="log">
              {view.log.map((l, i) => (
                <li key={i}>{l}</li>
              ))}
            </ol>
          </section>
        )
      )}
      {isHost ? (
        <>
          <button className="btn primary block" onClick={() => socket.emit('start')}>
            Aynı ekiple tekrar oyna
          </button>
          <button className="btn block" onClick={() => socket.emit('lobby')}>
            Lobiye dön
          </button>
        </>
      ) : (
        <p className="center muted">Ev sahibi yeni oyunu başlatabilir.</p>
      )}
    </div>
  );
}
