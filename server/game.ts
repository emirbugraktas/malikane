import { randomBytes, randomUUID } from 'node:crypto';
import type {
  ClueCard,
  MissionInfo,
  MorningInfo,
  NightEvent,
  NightPrompt,
  Phase,
  PrivateView,
  PublicPlayer,
  Role,
  RoomView,
  Settings,
  TimelineDay,
  VoteResultInfo,
  Winner,
} from '../shared/types';
import { MAX_PLAYERS, MIN_PLAYERS } from '../shared/types';
import { ROLES, WINNER_TITLE, isBad, monsterWinAt, roleSetFor } from '../shared/roles';
import { SCENARIOS } from '../shared/scenarios';
import { MISSIONS, MISSION_TEAM_SIZE, type MissionDef, type MissionId } from '../shared/missions';
import * as C from './content';
import { fill } from './turkish';

const NIGHT_MS = 60_000;
const MORNING_MS = 90_000;
const VOTE_MS = 90_000;
const VOTE_RESULT_MS = 12_000;
const MISSION_MS = 60_000;
const WILL_MAX = 140;
const EVENT_CHANCE = 0.35;
/** Soytarı'nın kazanması için gereken en az oy */
const JESTER_MIN_VOTES = 4;
const SKIP = 'skip';

interface Player {
  id: string;
  token: string;
  name: string;
  avatar: string;
  socketId: string | null;
  connected: boolean;
  alive: boolean;
  wounded: boolean;
  role: Role | null;
  ready: boolean;
  /** Önceki oyundaki rol (rol rotasyonu için) */
  prevRole: Role | null;
  score: number;
  gain: number;
  /** Hayaletin "Canavar kim?" tahmini */
  guess?: string;
  /** Vasiyet: ölünce herkese okunur */
  will: string;
  /** Kötüler için örtü rolü (blöf) */
  cover?: Role;
}

type ClueText = Omit<ClueCard, 'markedFake'>;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export class GameError extends Error {}

export class Room {
  readonly code: string;
  hostId = '';
  players: Player[] = [];
  phase: Phase = 'lobby';
  round = 0;
  settings: Settings = { discussionSec: 210, scenario: 'malikane', length: 'uzun', difficulty: 'zor', missions: 'acik' };
  phaseEndsAt?: number;
  lastActivity = Date.now();

  private startCount = 0;
  private timer?: NodeJS.Timeout;
  private nightActions = new Map<string, string>();
  private event?: NightEvent;
  private lastEventId?: string;
  private ritual?: string;
  private jesterOut = false;
  private games = 0;
  private watchResult?: { watcherId: string; text: string };
  private silencedId?: string;
  private morning?: MorningInfo;
  private clues = new Map<string, ClueCard>();
  private detectiveResult?: { detectiveId: string; targetId: string; result: 'temiz' | 'şüpheli' };
  private sniffResult?: { monsterId: string; text: string };
  private votes = new Map<string, string>();
  private voteResult?: VoteResultInfo;
  private challenge?: string;
  private usedChallenges = new Set<string>();
  private winner?: Winner;
  private log: string[] = [];
  private timeline: TimelineDay[] = [];
  private bluffNotes = new Map<string, string>();
  private missionTeam: string[] = [];
  private missionChoices = new Map<string, string>();
  private missionDef?: MissionDef;
  /** Henüz oynanmamış görev senaryoları (karışık sırada) */
  private missionDeck: MissionId[] = [];
  private missionResult?: MissionInfo['result'];
  /** Görev sonucu: bu gece kimse susturulamaz */
  private noSilence = false;
  /** Görev sonucu: ertesi sabah ipucu alamayanlar / fazladan ipucu alanlar / ipucu gizlice bozulanlar */
  private clueLost = new Set<string>();
  private clueExtra = new Set<string>();
  private cluePoisoned = new Set<string>();
  private extraClues = new Map<string, ClueCard>();

  constructor(code: string, private onChange: (room: Room) => void) {
    this.code = code;
  }

  // ---------- yardımcılar ----------
  private get pack() {
    return C.PACKS[this.settings.scenario];
  }
  private get long() {
    return this.settings.length === 'uzun';
  }
  private get hard() {
    return this.settings.difficulty === 'zor';
  }
  /** Kısa modda her çift gece Canavar dinlenir ve sadece koklar. Uzun modda hep saldırır (ilk gece dahil). */
  private get sniffNight() {
    return this.long ? false : this.round % 2 === 0;
  }
  /** Casusun gecelik seçimi: `silence:ID`, `bite:ID`, `self` ya da `none` */
  private casusAct(raw?: string): { mode: 'silence' | 'bite' | 'self' | 'none'; target?: string } {
    if (!raw || raw === SKIP || raw === 'none') return { mode: 'none' };
    if (raw === 'self') return { mode: 'self' };
    const [m, t] = raw.split(':');
    if ((m === 'silence' || m === 'bite') && t) return { mode: m, target: t };
    return { mode: 'none' };
  }
  /** Zaman çizelgesinde bu turun kaydı */
  private day(): TimelineDay {
    let d = this.timeline.find((x) => x.round === this.round);
    if (!d) {
      d = { round: this.round, night: [], mission: [], vote: [] };
      this.timeline.push(d);
    }
    return d;
  }
  /** Zaman çizelgesi için "isim (rol)" */
  private who(p: Player) {
    return p.role ? `${p.name} (${ROLES[p.role].name})` : p.name;
  }
  private get alive() {
    return this.players.filter((p) => p.alive);
  }
  private get ghosts() {
    return this.players.filter((p) => !p.alive);
  }
  player(id: string) {
    return this.players.find((p) => p.id === id);
  }
  private name(id?: string) {
    return this.player(id ?? '')?.name ?? '???';
  }
  private touch() {
    this.lastActivity = Date.now();
    this.onChange(this);
  }
  private setTimer(ms: number, fn: () => void) {
    this.clearTimer();
    this.phaseEndsAt = Date.now() + ms;
    this.timer = setTimeout(() => {
      this.timer = undefined;
      fn();
    }, ms);
  }
  private clearTimer() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = undefined;
    this.phaseEndsAt = undefined;
  }
  dispose() {
    this.clearTimer();
  }

  // ---------- lobi ----------
  addPlayer(name: string, avatar: string): Player {
    name = name.trim().slice(0, 16);
    if (!name) throw new GameError('İsim boş olamaz.');
    if (this.phase !== 'lobby') throw new GameError('Oyun başlamış, şu an katılamazsın.');
    if (this.players.length >= MAX_PLAYERS) throw new GameError(`Oda dolu (en fazla ${MAX_PLAYERS} kişi).`);
    if (this.players.some((p) => p.name.toLocaleLowerCase('tr') === name.toLocaleLowerCase('tr')))
      throw new GameError('Bu isim odada zaten var.');
    const p: Player = {
      id: randomUUID().slice(0, 8),
      token: randomBytes(16).toString('hex'),
      name,
      avatar: avatar.slice(0, 8) || '👤',
      socketId: null,
      connected: true,
      alive: true,
      wounded: false,
      role: null,
      ready: false,
      prevRole: null,
      score: 0,
      gain: 0,
      will: '',
    };
    this.players.push(p);
    if (!this.hostId) this.hostId = p.id;
    this.touch();
    return p;
  }

  removePlayer(id: string) {
    if (this.phase !== 'lobby') {
      // Oyun sırasında çıkan oyuncu bağlantısız sayılır
      this.setConnected(id, null, false);
      return;
    }
    this.players = this.players.filter((p) => p.id !== id);
    if (this.hostId === id) this.hostId = this.players[0]?.id ?? '';
    this.touch();
  }

  setConnected(id: string, socketId: string | null, connected: boolean) {
    const p = this.player(id);
    if (!p) return;
    p.connected = connected;
    p.socketId = socketId;
    if (!connected && this.hostId === id) {
      const next = this.players.find((x) => x.connected);
      if (next) this.hostId = next.id;
    }
    if (connected && !this.player(this.hostId)?.connected) this.hostId = id;
    this.touch();
    // Bağlantı kopması bekleyen bir aşamayı tıkamasın
    this.checkAutoAdvance();
  }

  updateSettings(byId: string, s: Partial<Settings>) {
    this.requireHost(byId);
    if (this.phase !== 'lobby' && this.phase !== 'ended') throw new GameError('Ayarlar oyun sırasında değişmez.');
    if (typeof s.discussionSec === 'number') {
      this.settings.discussionSec = Math.max(60, Math.min(420, Math.round(s.discussionSec)));
    }
    if (s.scenario && SCENARIOS.some((x) => x.id === s.scenario)) this.settings.scenario = s.scenario;
    if (s.length === 'kisa' || s.length === 'uzun') this.settings.length = s.length;
    if (s.difficulty === 'normal' || s.difficulty === 'zor') this.settings.difficulty = s.difficulty;
    if (s.missions === 'acik' || s.missions === 'kapali') this.settings.missions = s.missions;
    this.touch();
  }

  private requireHost(id: string) {
    if (id !== this.hostId) throw new GameError('Bunu sadece ev sahibi yapabilir.');
  }

  // ---------- oyun başlangıcı ----------
  start(byId: string) {
    this.requireHost(byId);
    if (this.phase !== 'lobby' && this.phase !== 'ended') throw new GameError('Oyun zaten sürüyor.');
    const n = this.players.length;
    if (n < MIN_PLAYERS) throw new GameError(`En az ${MIN_PLAYERS} kişi gerekli (şu an ${n}).`);
    const roles = shuffle(roleSetFor(n));
    // Rol rotasyonu: geçen oyundaki Canavar/Casus bu sefer mümkünse aynı rolü almasın
    for (const key of ['canavar', 'casus'] as Role[]) {
      for (let i = 0; i < n; i++) {
        if (roles[i] === key && this.players[i].prevRole === key) {
          const cands = roles
            .map((_, j) => j)
            .filter((j) => roles[j] !== key && this.players[j].prevRole !== key);
          if (cands.length) {
            const j = C.pick(cands);
            [roles[i], roles[j]] = [roles[j], roles[i]];
          }
        }
      }
    }
    this.players.forEach((p, i) => {
      p.role = roles[i];
      p.alive = true;
      p.wounded = false;
      p.ready = false;
      p.gain = 0;
      p.guess = undefined;
      p.will = '';
      p.cover = undefined;
    });
    // Örtü rolleri: kötüler oyunda gerçekten olan bir iyi rolü iddia edebilsin (mümkünse farklı roller)
    const coverPool = (['dedektif', 'doktor', 'bekci', 'misafir'] as Role[]).filter((r) => roles.includes(r));
    const usedCovers = new Set<Role>();
    for (const p of shuffle(this.players)) {
      if (!isBad(p.role) || !coverPool.length) continue;
      let opts = coverPool.filter((r) => !usedCovers.has(r));
      if (!opts.length) opts = coverPool;
      p.cover = C.pick(opts);
      usedCovers.add(p.cover);
    }
    this.startCount = n;
    this.round = 0;
    this.event = undefined;
    this.lastEventId = undefined;
    this.ritual = undefined;
    this.jesterOut = false;
    this.watchResult = undefined;
    this.silencedId = undefined;
    this.morning = undefined;
    this.voteResult = undefined;
    this.winner = undefined;
    this.challenge = undefined;
    this.usedChallenges.clear();
    this.clues.clear();
    this.votes.clear();
    this.detectiveResult = undefined;
    this.sniffResult = undefined;
    const meta = SCENARIOS.find((s) => s.id === this.settings.scenario)!;
    this.log = [meta.intro];
    this.timeline = [];
    this.bluffNotes.clear();
    this.missionTeam = [];
    this.missionChoices.clear();
    this.missionResult = undefined;
    this.missionDef = undefined;
    this.missionDeck = [];
    this.noSilence = false;
    this.clueLost.clear();
    this.clueExtra.clear();
    this.cluePoisoned.clear();
    this.extraClues.clear();
    this.phase = 'role';
    this.clearTimer();
    this.touch();
  }

  backToLobby(byId: string) {
    this.requireHost(byId);
    if (this.phase !== 'ended') throw new GameError('Oyun bitmeden lobiye dönülemez.');
    this.phase = 'lobby';
    // Bağlantısı kopmuş oyuncuları lobiden temizle
    this.players = this.players.filter((p) => p.connected);
    if (!this.player(this.hostId)) this.hostId = this.players[0]?.id ?? '';
    this.players.forEach((p) => {
      p.role = null;
      p.alive = true;
      p.wounded = false;
      p.ready = false;
      p.gain = 0;
      p.guess = undefined;
    });
    this.touch();
  }

  /** seenPhase: istemcinin gördüğü aşama. Önceki ekrandan geç gelen dokunuş yeni aşamayı atlatmasın */
  setReady(id: string, seenPhase?: string) {
    const p = this.player(id);
    if (!p) return;
    if (seenPhase && seenPhase !== this.phase) return;
    if (this.phase !== 'role' && this.phase !== 'morning' && this.phase !== 'mission') return;
    // Görev ekibi "okudum" demek yerine seçim yapar
    if (this.phase === 'mission' && this.missionTeam.includes(id)) return;
    p.ready = true;
    this.touch();
    this.checkAutoAdvance();
  }

  /** Ev sahibi beklemeyi atlatır (biri telefonu bıraktıysa) */
  forceAdvance(byId: string, seenPhase?: string) {
    this.requireHost(byId);
    if (seenPhase && seenPhase !== this.phase) return;
    switch (this.phase) {
      case 'role':
        return this.startNight();
      case 'night':
        return this.resolveNight();
      case 'morning':
        return this.afterMorning();
      case 'mission':
        return this.resolveMission();
      case 'discussion':
        return this.startVote();
      case 'vote':
        return this.resolveVote();
      case 'voteResult':
        return this.afterVoteResult();
    }
  }

  private readyGroup(): Player[] {
    // Görev ekranını hayaletler de okur; herkes hazır olmadan geçilmez
    if (this.phase === 'role' || this.phase === 'mission') return this.players.filter((p) => p.connected);
    if (this.phase === 'morning') return this.alive.filter((p) => p.connected);
    return [];
  }

  private checkAutoAdvance() {
    if (this.phase === 'role' || this.phase === 'morning') {
      const group = this.readyGroup();
      if (group.length > 0 && group.every((p) => p.ready)) {
        if (this.phase === 'role') this.startNight();
        else this.afterMorning();
      }
    } else if (this.phase === 'mission') {
      const group = this.readyGroup();
      if (group.length > 0 && group.every((p) => p.ready)) this.resolveMission();
    } else if (this.phase === 'night') {
      const needed = this.players.filter((p) => p.connected);
      if (needed.length > 0 && needed.every((p) => this.nightActions.has(p.id))) this.resolveNight();
    } else if (this.phase === 'vote') {
      const needed = this.alive.filter((p) => p.connected);
      if (needed.length > 0 && needed.every((p) => this.votes.has(p.id))) this.resolveVote();
    }
  }

  // ---------- gece ----------
  private startNight() {
    this.round += 1;
    this.phase = 'night';
    this.nightActions.clear();
    this.players.forEach((p) => (p.ready = false));
    // Rastgele gece olayı (ilk gece ve art arda olmaz)
    this.event = undefined;
    if (this.round >= 2 && !this.lastEventId && Math.random() < EVENT_CHANCE) {
      const id = C.pick(['blackout', 'fullmoon', 'storm', 'insomnia'] as const);
      this.event = { id, ...C.EVENTS[id] };
    }
    this.lastEventId = this.event?.id;
    this.ritual = C.pick(C.RITUALS_NIGHT);
    this.setTimer(NIGHT_MS, () => this.resolveNight());
    this.touch();
  }

  private nightPrompt(p: Player): NightPrompt {
    const label = (x: Player) => (x.wounded ? `${x.name} 🩹` : x.name);
    const others = this.alive.filter((x) => x.id !== p.id).map((x) => ({ id: x.id, label: label(x) }));
    const chosen = this.nightActions.get(p.id);
    if (!p.alive) {
      return {
        kind: 'ghost',
        title: 'Hayalet fısıltısı',
        description:
          'Bir yaşayanın sabahki ipucunu bozabilirsin: ona yanlış bir ipucu gider ve bunu bilmez. İstersen pas geç.',
        options: this.alive.map((x) => ({ id: x.id, label: x.name })),
        allowPass: true,
        chosen,
      };
    }
    switch (p.role) {
      case 'canavar':
        if (this.sniffNight) {
          return {
            kind: 'sniff',
            title: 'Dinlenme gecesi: koklama',
            description:
              'Bu gece yorgunsun, saldıramazsın. Birini kokla: gizli bir gücü olup olmadığını sabah öğreneceksin.',
            options: others,
            allowPass: false,
            chosen,
          };
        }
        return {
          kind: 'kill',
          title: 'Acıktın…',
          description: this.event?.id === 'storm'
            ? 'Şiddetli fırtına var! Bu gece dışarı çıkamazsın, saldırın boşa gider. Yine de birini seç, kimse bilmesin.'
            : this.long
            ? 'Bu gece kime saldıracaksın? İlk saldırı sadece yaralar (🩹); yaralı birine saldırırsan ölür. Doktor korursa eli boş dönersin.'
            : 'Bu gece kimi yakalayacaksın? Doktor korursa eli boş dönersin.',
          options: others,
          allowPass: false,
          chosen,
        };
      case 'casus': {
        const mates = this.alive.filter((x) => x.role === 'casus' && x.id !== p.id);
        const mateIds = new Set(mates.map((m) => m.id));
        const describe = (raw?: string) => {
          const a = this.casusAct(raw);
          if (a.mode === 'none') return 'kimseyi susturmuyor';
          if (a.mode === 'self') return 'kendini susturuyor';
          return `${this.name(a.target)} ${a.mode === 'bite' ? '(ısırık)' : '(susturma)'}`;
        };
        return {
          kind: 'silence',
          title: 'Casus gecesi',
          description: this.long
            ? 'Birini sustur (yarın tartışmada konuşamaz) ya da ısır (Canavar gibi: ilk ısırık yaralar, yaralıya ikinci ısırık öldürür; Doktor korursa boşa gider). Kendini susturabilir ya da kimseyi susturmayabilirsin.'
            : 'Birini sustur (yarın tartışmada konuşamaz) ya da ısır (Doktor korumazsa ölür). Kendini susturabilir ya da kimseyi susturmayabilirsin.',
          options: [
            ...others.map((o) => ({ id: `silence:${o.id}`, label: o.label })),
            ...others.filter((o) => !mateIds.has(o.id)).map((o) => ({ id: `bite:${o.id}`, label: o.label })),
            { id: 'self', label: 'Kendimi sustur' },
            { id: 'none', label: 'Kimseyi susturma' },
          ],
          allowPass: false,
          chosen,
          teamChoices: mates
            .filter((m) => this.nightActions.has(m.id))
            .map((m) => ({ name: m.name, target: describe(this.nightActions.get(m.id)) })),
        };
      }
      case 'dedektif':
        return {
          kind: 'check',
          title: 'Büyüteç zamanı',
          description: 'Kimi inceleyeceksin? Sonucu sabah öğreneceksin.',
          options: others,
          allowPass: false,
          chosen,
        };
      case 'doktor':
        return {
          kind: 'protect',
          title: 'Gece nöbeti',
          description: 'Kimi koruyacaksın? Kendini de seçebilirsin.' + (this.long ? ' Yaralı (🩹) birini korursan iyileşir.' : ''),
          options: this.alive
            .map((x) => ({ id: x.id, label: x.id === p.id ? `${label(x)} (sen)` : label(x) })),
          allowPass: false,
          chosen,
        };
      case 'bekci':
        return {
          kind: 'watch',
          title: 'Fener nöbeti',
          description: this.event?.id === 'blackout'
            ? 'Elektrik kesik, fener de yanmıyor. Yine de birinin kapısını seç; sabah belki bir şey duyarsın.'
            : 'Kimin kapısını gözleyeceksin? Sabah o kişiye gece kimlerin uğradığını öğrenirsin.',
          options: others,
          allowPass: false,
          chosen,
        };
      default:
        return {
          kind: 'wander',
          title: 'Gece yürüyüşü',
          description: this.pack.wander[this.round % this.pack.wander.length],
          options: this.pack.rooms.map((r) => ({ id: r, label: r })),
          allowPass: false,
          chosen,
        };
    }
  }

  nightAction(id: string, target: string) {
    if (this.phase !== 'night') throw new GameError('Şu an gece değil.');
    const p = this.player(id);
    if (!p) return;
    const prompt = this.nightPrompt(p);
    const valid = prompt.options.some((o) => o.id === target) || (prompt.allowPass && target === SKIP);
    if (!valid) throw new GameError('Geçersiz seçim.');
    this.nightActions.set(id, target);
    this.touch();
    this.checkAutoAdvance();
  }

  private actionOf(role: Role): string | undefined {
    const actors = this.alive.filter((p) => p.role === role);
    const picks = actors.map((a) => this.nightActions.get(a.id)).filter((x): x is string => !!x && x !== SKIP);
    return picks.length ? C.pick(picks) : undefined;
  }

  private resolveNight() {
    if (this.phase !== 'night') return;
    this.clearTimer();
    const pk = this.pack;
    const sniffNight = this.sniffNight;

    const monsterPick = this.actionOf('canavar');
    const storm = this.event?.id === 'storm';
    const protectTarget = this.actionOf('doktor');
    // Casus eylemleri: susturma (kendini de olabilir) ve ısırma. Gece en fazla bir ısırık atılır.
    const spyActs = this.alive
      .filter((p) => p.role === 'casus')
      .map((p) => ({ spy: p, act: this.casusAct(this.nightActions.get(p.id)) }));
    const silencers = spyActs
      .filter((x) => x.act.mode === 'silence' || x.act.mode === 'self')
      .map((x) => (x.act.mode === 'self' ? x.spy.id : x.act.target!));
    const silenceTarget = silencers.length ? C.pick(silencers) : undefined;
    const biters = spyActs.filter((x) => x.act.mode === 'bite').map((x) => x.act.target!);
    const biteTarget = biters.length ? C.pick(biters) : undefined;
    const checkTarget = this.actionOf('dedektif');
    const detective = this.alive.find((p) => p.role === 'dedektif');
    const monster = this.alive.find((p) => p.role === 'canavar');
    const watcher = this.alive.find((p) => p.role === 'bekci');
    const watchTarget = this.actionOf('bekci');

    // Zaman çizelgesi: gecenin hamleleri (ölümlerden önce kaydedilir)
    const story = this.day().night;
    for (const p of this.alive) {
      const raw = this.nightActions.get(p.id);
      if (!raw || raw === SKIP) continue;
      const w = this.who(p);
      switch (p.role) {
        case 'canavar':
          story.push({
            icon: sniffNight ? '👃' : '👹',
            bad: true,
            text: sniffNight
              ? `${w} → kokladı: ${this.name(raw)}`
              : storm
              ? `${w} → fırtınada dışarı çıkamadı (hedefi: ${this.name(raw)})`
              : `${w} → saldırdı: ${this.name(raw)}`,
          });
          break;
        case 'casus': {
          const a = this.casusAct(raw);
          const t =
            a.mode === 'bite'
              ? `ısırmak istedi: ${this.name(a.target)}`
              : a.mode === 'silence'
              ? `susturmak istedi: ${this.name(a.target)}`
              : a.mode === 'self'
              ? 'kendini susturmak istedi'
              : 'kimseyi susturmadı';
          story.push({ icon: a.mode === 'bite' ? '🦷' : '🤐', bad: true, text: `${w} → ${t}` });
          break;
        }
        case 'doktor':
          story.push({ icon: '🩺', text: `${w} → korudu: ${this.name(raw)}` });
          break;
        case 'dedektif':
          story.push({ icon: '🔎', text: `${w} → inceledi: ${this.name(raw)}` });
          break;
        case 'bekci':
          story.push({ icon: '🏮', text: `${w} → kapısını gözledi: ${this.name(raw)}` });
          break;
      }
    }
    for (const g of this.ghosts) {
      const raw = this.nightActions.get(g.id);
      if (raw && raw !== SKIP) story.push({ icon: '👻', text: `${this.who(g)} → ipucunu bozdu: ${this.name(raw)}` });
    }

    // Canavarın koklaması
    this.sniffResult = undefined;
    if (sniffNight && monster && monsterPick) {
      const t = this.player(monsterPick)!;
      const strong = t.role !== 'misafir';
      this.sniffResult = {
        monsterId: monster.id,
        text: fill(strong ? C.SNIFF_RESULT.strong : C.SNIFF_RESULT.plain, { A: t.name }),
      };
    }

    // Dedektif
    this.detectiveResult = undefined;
    if (detective && checkTarget) {
      const target = this.player(checkTarget)!;
      let suspicious = isBad(target.role);
      const errorRate = this.event?.id === 'fullmoon' ? 0 : this.hard ? 0.12 : 0.05;
      if (Math.random() < errorRate) suspicious = !suspicious;
      this.detectiveResult = {
        detectiveId: detective.id,
        targetId: checkTarget,
        result: suspicious ? 'şüpheli' : 'temiz',
      };
      story.push({
        icon: '🔎',
        text: `Büyüteç sonucu: ${target.name} → ${suspicious ? 'şüpheli' : 'temiz'}${suspicious !== isBad(target.role) ? ' (büyüteç yanıldı)' : ''}`,
      });
    }

    // Bekçinin gözlemi
    this.watchResult = undefined;
    if (watcher && watchTarget && this.event?.id !== 'blackout') {
      const t = this.player(watchTarget)!;
      const visitors = this.alive.filter((a) => {
        if (a.id === watcher.id || a.id === t.id) return false;
        if (!['canavar', 'doktor', 'dedektif', 'casus'].includes(a.role ?? '')) return false;
        if (a.role === 'canavar' && storm) return false;
        if (a.role === 'casus') return this.casusAct(this.nightActions.get(a.id)).target === t.id;
        return this.nightActions.get(a.id) === t.id;
      });
      let text: string;
      if (!visitors.length) {
        text = `${t.name} kapısına gece kimse uğramadı.`;
      } else if (!this.hard) {
        text = `${t.name} kapısına gece şunlar uğradı: ${visitors.map((v) => v.name).join(', ')}.`;
      } else {
        const real = C.pick(visitors);
        const decoys = this.alive.filter(
          (a) => a.id !== watcher.id && a.id !== t.id && !visitors.some((v) => v.id === a.id),
        );
        const names = decoys.length ? shuffle([real.name, C.pick(decoys).name]) : [real.name];
        text =
          names.length === 2
            ? `${t.name} kapısına gece uğrayan iki gölge: ${names[0]} ya da ${names[1]}. İkisinden en az biri gerçekten oradaydı.`
            : `${t.name} kapısına gece ${names[0]} uğradı.`;
      }
      this.watchResult = { watcherId: watcher.id, text };
    }

    // Saldırı ve iyileştirme (Canavarın saldırısı ve casusun ısırığı)
    const victimIds: string[] = [];
    const woundedIds: string[] = [];
    let healedId: string | undefined;
    let saved = false;
    const attacks = [storm ? undefined : sniffNight ? undefined : monsterPick, biteTarget];
    for (const targetId of attacks) {
      if (!targetId) continue;
      const t = this.player(targetId);
      if (!t || !t.alive) continue;
      if (targetId === protectTarget) saved = true;
      else if (this.long && !t.wounded) {
        t.wounded = true;
        woundedIds.push(t.id);
      } else {
        t.alive = false;
        victimIds.push(t.id);
        const wi = woundedIds.indexOf(t.id);
        if (wi >= 0) woundedIds.splice(wi, 1);
      }
    }
    if (protectTarget) {
      const t = this.player(protectTarget);
      if (t?.alive && t.wounded && !woundedIds.includes(t.id)) {
        t.wounded = false;
        healedId = t.id;
      }
    }
    const victimId = victimIds[0];
    const woundedId = woundedIds[0];

    const silenceBlocked = this.noSilence && !!silenceTarget;
    this.silencedId = silenceTarget && !this.noSilence && !victimIds.includes(silenceTarget) ? silenceTarget : undefined;
    this.noSilence = false;

    let headline: string;
    if (victimId) {
      headline = fill(C.pick(pk.victim), { name: this.name(victimId) });
    } else if (woundedId) {
      headline = fill(C.pick(pk.wounded), { name: this.name(woundedId) });
    } else if (storm) {
      headline = 'Fırtına bütün gece uludu. Kimse dışarı çıkamadı, kimse kaybolmadı.';
      this.log.push(`${this.round}. gece: fırtına yüzünden saldırı olmadı.`);
    } else if (saved) {
      headline = C.pick(pk.saved);
      this.log.push(`${this.round}. gece: bir saldırı Doktor tarafından engellendi.`);
    } else {
      headline = C.pick(pk.quiet);
      this.log.push(`${this.round}. gece: sessiz geçti.`);
    }
    for (const id of victimIds) {
      this.log.push(`${this.round}. gece: ${this.name(id)} kayboldu (${ROLES[this.player(id)!.role!].name}).`);
      if (id !== victimId) headline += ` Bir kayıp daha: ${this.name(id)}.`;
    }
    for (const id of woundedIds) {
      this.log.push(`${this.round}. gece: ${this.name(id)} saldırıya uğradı ve yaralandı.`);
      if (victimId || id !== woundedId) headline += ` Yaralanan da var: ${this.name(id)} 🩹.`;
    }
    if (saved && (victimId || woundedId)) {
      headline += ' Doktor bir saldırıyı engelledi.';
      this.log.push(`${this.round}. gece: bir saldırı Doktor tarafından engellendi.`);
    }
    if (healedId) this.log.push(`${this.round}. gece: ${this.name(healedId)} iyileşti.`);

    for (const id of victimIds) story.push({ icon: '💀', text: `${this.who(this.player(id)!)} öldü` });
    for (const id of woundedIds) story.push({ icon: '🩹', text: `${this.who(this.player(id)!)} yaralandı` });
    if (silenceBlocked) story.push({ icon: '🗝️', text: 'Anahtarlar sayesinde susturma işe yaramadı' });
    if (saved) story.push({ icon: '🛡️', text: 'Doktor bir saldırıyı engelledi' });
    if (healedId) story.push({ icon: '✨', text: `${this.who(this.player(healedId)!)} iyileşti` });
    if (this.silencedId) story.push({ icon: '🤐', text: `${this.who(this.player(this.silencedId)!)} susturuldu` });
    if (!story.length) story.push({ icon: '🌙', text: 'Sessiz bir gece' });

    this.morning = {
      headline,
      flavor: C.pick(pk.morning),
      victimId,
      woundedId,
      victimIds,
      woundedIds,
      healedId,
      healedText: healedId ? fill(C.pick(pk.healed), { name: this.name(healedId) }) : undefined,
      saved,
      silencedId: this.silencedId,
      silencedText: this.silencedId ? fill(C.pick(pk.silence), { name: this.name(this.silencedId) }) : undefined,
      wills: victimIds
        .map((id) => this.player(id)!)
        .filter((p) => p.will)
        .map((p) => ({ id: p.id, text: p.will })),
    };

    // Hayaletlerin bozduğu ipuçları
    const ghostTargets = new Set<string>();
    for (const g of this.ghosts) {
      const t = this.nightActions.get(g.id);
      if (t && t !== SKIP) ghostTargets.add(t);
    }
    for (const id of this.cluePoisoned) ghostTargets.add(id);
    this.makeClues(ghostTargets);
    this.makeBluffs();

    const w = this.checkWinner();
    if (w) return this.endGame(w);

    this.phase = 'morning';
    this.players.forEach((p) => (p.ready = false));
    this.setTimer(MORNING_MS, () => this.afterMorning());
    this.touch();
  }

  // ---------- ipuçları ----------
  private makeClues(ghostTargets: Set<string>) {
    const lost = new Set(this.clueLost);
    const extra = new Set(this.clueExtra);
    this.clueLost.clear();
    this.clueExtra.clear();
    this.cluePoisoned.clear();
    this.clues.clear();
    this.extraClues.clear();
    if (this.event?.id === 'blackout') {
      for (const p of this.alive) {
        this.clues.set(p.id, {
          flavor: 'Elektrikler kesikti. Karanlıkta kimse hiçbir şey göremedi.',
          meaning: 'Bu sabah ipucu yok. Konuşarak çözmeniz gerekecek.',
          markedFake: false,
        });
      }
      return;
    }
    for (const p of this.alive) {
      if (extra.has(p.id)) {
        const bad = isBad(p.role);
        this.extraClues.set(p.id, { ...(bad ? this.falseClue(p.id) : this.trueClue(p.id)), markedFake: bad });
      }
      if (lost.has(p.id)) {
        this.clues.set(p.id, {
          flavor: 'Pano yandı, ellerin hâlâ is içinde. Gece hiçbir şey göremedin.',
          meaning: 'Dünkü görev yüzünden bu sabah sana ipucu yok.',
          markedFake: false,
        });
      } else if (isBad(p.role)) {
        this.clues.set(p.id, { ...this.falseClue(p.id), markedFake: true });
      } else if (ghostTargets.has(p.id)) {
        this.clues.set(p.id, { ...this.falseClue(p.id), markedFake: false });
      } else {
        this.clues.set(p.id, { ...this.trueClue(p.id), markedFake: false });
      }
    }
  }

  private nightActorIds(): string[] {
    return this.alive
      .filter((p) => p.role !== 'misafir' && this.nightActions.has(p.id))
      .map((p) => p.id);
  }

  /** Şablonu senaryonun yer/eşyasıyla doldurur */
  private clue(flavors: string[], meaning: string, vars: Record<string, string | number>): ClueText {
    const all = { yer: C.pick(this.pack.rooms), esya: C.pick(this.pack.items), ...vars };
    return { flavor: fill(C.pick(flavors), all), meaning: fill(meaning, all) };
  }

  private trueClue(forId: string): ClueText {
    const others = this.alive.filter((p) => p.id !== forId);
    const bad = others.filter((p) => isBad(p.role));
    const good = others.filter((p) => !isBad(p.role));
    const awake = this.nightActorIds().filter((id) => id !== forId);
    const badCount = this.alive.filter((p) => isBad(p.role)).length;

    const options: (() => ClueText)[] = [];
    if (bad.length && others.length >= 2) {
      options.push(() => {
        const b = C.pick(bad);
        const rest = shuffle(others.filter((o) => o.id !== b.id));
        // Zor modda şüpheli sayısı üçe çıkar (yeterli kişi varsa)
        if (this.hard && rest.length >= 2) {
          const [A, B, Cn] = shuffle([b.name, rest[0].name, rest[1].name]);
          return this.clue(C.CLUE_TRIPLE, C.CLUE_TRIPLE_MEANING, { A, B, C: Cn });
        }
        const [A, B] = shuffle([b.name, rest[0].name]);
        return this.clue(C.CLUE_PAIR, C.CLUE_PAIR_MEANING, { A, B });
      });
    }
    if (good.length) {
      options.push(() => {
        const g = C.pick(good);
        const rest = others.filter((o) => o.id !== g.id);
        if (this.hard && rest.length) {
          const [A, B] = shuffle([g.name, C.pick(rest).name]);
          return this.clue(C.CLUE_INNOCENT_PAIR, C.CLUE_INNOCENT_PAIR_MEANING, { A, B });
        }
        return this.clue(C.CLUE_INNOCENT, C.CLUE_INNOCENT_MEANING, { A: g.name });
      });
    }
    if (awake.length) {
      options.push(() => this.clue(C.CLUE_AWAKE, C.CLUE_AWAKE_MEANING, { A: this.name(C.pick(awake)) }));
    }
    // Sayı ipucu daha az bilgi verdiği için seyrek
    if (Math.random() < 0.25 || !options.length) {
      options.push(() => this.clue(C.CLUE_COUNT, C.CLUE_COUNT_MEANING, { N: badCount }));
    }
    return C.pick(options)();
  }

  private falseClue(forId: string): ClueText {
    const others = this.alive.filter((p) => p.id !== forId);
    const bad = others.filter((p) => isBad(p.role));
    const good = others.filter((p) => !isBad(p.role));
    const sleepers = others.filter((p) => p.role === 'misafir');
    const badCount = this.alive.filter((p) => isBad(p.role)).length;

    const options: (() => ClueText)[] = [];
    if (this.hard && good.length >= 3) {
      options.push(() => {
        const [a, b, c] = shuffle(good);
        return this.clue(C.CLUE_TRIPLE, C.CLUE_TRIPLE_MEANING, { A: a.name, B: b.name, C: c.name });
      });
    } else if (good.length >= 2) {
      options.push(() => {
        const [a, b] = shuffle(good);
        return this.clue(C.CLUE_PAIR, C.CLUE_PAIR_MEANING, { A: a.name, B: b.name });
      });
    }
    if (this.hard && bad.length >= 2) {
      options.push(() => {
        const [a, b] = shuffle(bad);
        return this.clue(C.CLUE_INNOCENT_PAIR, C.CLUE_INNOCENT_PAIR_MEANING, { A: a.name, B: b.name });
      });
    } else if (bad.length) {
      options.push(() => this.clue(C.CLUE_INNOCENT, C.CLUE_INNOCENT_MEANING, { A: C.pick(bad).name }));
    }
    if (sleepers.length) {
      options.push(() => this.clue(C.CLUE_AWAKE, C.CLUE_AWAKE_MEANING, { A: C.pick(sleepers).name }));
    }
    if (!options.length || Math.random() < 0.2) {
      const n = badCount <= 1 || Math.random() < 0.5 ? badCount + 1 : badCount - 1;
      options.push(() => this.clue(C.CLUE_COUNT, C.CLUE_COUNT_MEANING, { N: n }));
    }
    return C.pick(options)();
  }

  /** Kötülere örtü rollerine uygun hazır bir sahte bilgi */
  private makeBluffs() {
    this.bluffNotes.clear();
    for (const p of this.alive) {
      if (!isBad(p.role) || !p.cover) continue;
      const others = this.alive.filter((o) => o.id !== p.id);
      const goods = others.filter((o) => !isBad(o.role));
      // Canavar kimseyi tanımaz; casuslar birbirini tanır
      const mates = p.role === 'casus' ? others.filter((o) => o.role === 'casus') : [];
      let note: string | undefined;
      switch (p.cover) {
        case 'dedektif':
          if (mates.length && Math.random() < 0.4) note = `Büyüteç dersen: ${C.pick(mates).name} → temiz`;
          else if (goods.length) note = `Büyüteç dersen: ${C.pick(goods).name} → şüpheli`;
          break;
        case 'doktor':
          if (others.length) note = `Doktor dersen: dün gece korudun → ${C.pick(others).name}`;
          break;
        case 'bekci': {
          const target = others.length ? C.pick(others) : undefined;
          const visitors = shuffle(goods.filter((g) => g.id !== target?.id));
          // Gerçek Bekçinin aldığı bilgiyle aynı biçimde olmalı, yoksa blöf hemen anlaşılır
          if (this.event?.id === 'blackout') note = 'Fener dersen: elektrik kesikti, hiçbir şey göremedin';
          else if (target && visitors.length)
            note =
              this.hard && visitors.length > 1
                ? `Fener dersen: ${target.name} kapısına gece uğrayan iki gölge: ${visitors[0].name} ya da ${visitors[1].name}`
                : `Fener dersen: ${target.name} kapısına gece ${visitors[0].name} uğradı`;
          break;
        }
        default:
          note = 'Misafir dersen: sahte ipucunu kendi gözlemin gibi anlat.';
      }
      if (note) this.bluffNotes.set(p.id, note);
    }
  }

  // ---------- vasiyet ----------
  setWill(id: string, text: string) {
    const p = this.player(id);
    if (!p) return;
    if (!p.alive) throw new GameError('Hayaletler vasiyet değiştiremez.');
    if (this.phase === 'lobby' || this.phase === 'ended') throw new GameError('Şu an vasiyet yazılamaz.');
    p.will = text.replace(/\s+/g, ' ').trim().slice(0, WILL_MAX);
    this.touch();
  }

  // ---------- gündüz görevi ----------
  private afterMorning() {
    if (this.phase !== 'morning') return;
    this.missionTeam = [];
    this.missionResult = undefined;
    if (this.settings.missions === 'acik' && this.alive.length >= 3) return this.startMission();
    this.startDiscussion();
  }

  private canSabotage(p: Player) {
    return isBad(p.role) || p.role === 'soytari';
  }

  private startMission() {
    this.phase = 'mission';
    if (!this.missionDeck.length) {
      const last = this.missionDef?.id;
      this.missionDeck = shuffle(MISSIONS.map((m) => m.id));
      // Deste yenilenince aynı görev art arda gelmesin
      if (this.missionDeck[0] === last) this.missionDeck.push(this.missionDeck.shift()!);
    }
    const id = this.missionDeck.shift();
    const def = MISSIONS.find((m) => m.id === id)!;
    this.missionDef = def;
    this.missionTeam = shuffle(this.alive)
      .slice(0, MISSION_TEAM_SIZE)
      .map((p) => p.id);
    this.missionChoices.clear();
    this.missionResult = undefined;
    this.players.forEach((p) => (p.ready = false));
    this.day().mission.push({ icon: def.emoji, text: `${def.title} ekibi: ${this.missionTeam.map((id) => this.name(id)).join(', ')}` });
    this.setTimer(MISSION_MS, () => this.resolveMission());
    this.touch();
    this.checkAutoAdvance();
  }

  missionAction(id: string, choice: string) {
    // Süre bitiminde gelen geç seçim sessizce yok sayılır
    if (this.phase !== 'mission') return;
    if (!this.missionTeam.includes(id)) throw new GameError('Görev ekibinde değilsin.');
    const p = this.player(id)!;
    const opt = this.missionDef?.options.find((o) => o.id === choice);
    if (!opt) throw new GameError('Geçersiz seçim.');
    if (opt.sabotage && !this.canSabotage(p)) throw new GameError('Sen görevi sabote edemezsin.');
    this.missionChoices.set(id, choice);
    p.ready = true;
    this.touch();
    this.checkAutoAdvance();
  }

  private resolveMission() {
    if (this.phase !== 'mission') return;
    this.clearTimer();
    const def = this.missionDef!;
    // Seçim yapmayan ekip üyesine rastgele dürüst bir seçim düşer (anahtarda: masaya koyar)
    const honest = def.options.filter((o) => !o.sabotage).map((o) => o.id);
    const picks = this.missionTeam.map((id) => ({
      id,
      choice: this.missionChoices.get(id) ?? (def.id === 'anahtar' ? 'masa' : C.pick(honest)),
      auto: !this.missionChoices.has(id),
    }));
    const saboteurs = picks.filter((p) => p.choice === 'sabotage');
    const names = this.missionTeam.map((id) => this.name(id)).join(' ve ');
    const d = this.day();
    for (const p of picks) {
      const opt = def.options.find((o) => o.id === p.choice)!;
      const [icon, ...label] = opt.label.split(' ');
      d.mission.push({
        icon,
        bad: !!opt.sabotage,
        text: `${this.who(this.player(p.id)!)} → ${label.join(' ')}${p.auto ? ' (süre doldu)' : ''}`,
      });
    }

    let result: NonNullable<MissionInfo['result']>;
    let truth: string;
    if (def.id === 'sigorta') {
      const ok = !saboteurs.length && picks.every((p) => p.choice === picks[0].choice);
      for (const p of picks) (ok ? this.clueExtra : this.clueLost).add(p.id);
      result = ok
        ? { tone: 'ok', icon: '💡', text: `Işıklar düzeldi! ${names} yarın sabah fazladan bir ipucu alacak.` }
        : { tone: 'bad', icon: '🔥', text: `Pano yandı! ${names} yarın sabah ipucu alamayacak. Şanssızlık mı, sabotaj mı?` };
      truth = ok ? 'Işıklar düzeldi' : saboteurs.length ? 'Pano sabotaj yüzünden yandı' : 'Pano yandı: farklı kablolar seçildi';
    } else if (def.id === 'mektup') {
      const wants = picks.filter((p) => p.choice !== 'sabotage').map((p) => p.choice);
      const fake = saboteurs.length > 0;
      const line = this.letterLine(wants.length ? C.pick(wants) : C.pick(honest), fake);
      result = { tone: 'neutral', icon: '📜', text: `Mektuptan kurtarılan satır: “${line}” Gerçek mi, sahte mi?` };
      truth = `Mektup ${fake ? 'sahteydi' : 'gerçekti'}: “${line}”`;
    } else {
      const onTable = picks.filter((p) => p.choice === 'masa').length;
      const keepers = picks.filter((p) => p.choice === 'sakla');
      if (keepers.length === 1) this.clueExtra.add(keepers[0].id);
      for (const _ of saboteurs) {
        const targets = this.alive.filter((p) => !isBad(p.role) && !this.cluePoisoned.has(p.id));
        if (targets.length) this.cluePoisoned.add(C.pick(targets).id);
      }
      if (onTable === 2) this.noSilence = true;
      result =
        onTable === 2
          ? { tone: 'ok', icon: '🗝️', text: 'Masada iki anahtar var! Bu gece kimse susturulamayacak.' }
          : onTable === 1
          ? { tone: 'neutral', icon: '🗝️', text: 'Masada tek anahtar var. Diğeri saklandı mı, kötüye mi kullanıldı?' }
          : { tone: 'bad', icon: '🕳️', text: `Masada hiç anahtar yok. ${names} birbirine bakıyor…` };
      truth =
        `Masaya ${onTable} anahtar kondu` +
        (this.cluePoisoned.size ? `; ipucu bozulan: ${[...this.cluePoisoned].map((id) => this.name(id)).join(', ')}` : '');
    }
    this.missionResult = result;
    d.mission.push({ icon: result.icon, bad: saboteurs.length > 0, text: truth });
    this.log.push(`${this.round}. gün görevi, ${def.title} (${names}): ${truth}.`);
    this.startDiscussion();
  }

  /** Yanmış Mektup'tan herkese okunan satır. Gerçeği ve sahtesi aynı biçimdedir, yoksa sahte olan anlaşılır. */
  private letterLine(kind: string, fake: boolean): string {
    const bad = this.alive.filter((p) => isBad(p.role));
    const good = this.alive.filter((p) => !isBad(p.role));
    const size = this.hard && this.alive.length >= 5 && good.length >= 3 ? 3 : 2;
    if (kind === 'isim' && good.length >= size) {
      const first = fake ? undefined : C.pick(bad);
      const rest = shuffle(this.alive.filter((p) => p !== first && (!fake || !isBad(p.role))));
      const names = shuffle([...(first ? [first] : []), ...rest].slice(0, size)).map((p) => p.name);
      return size === 3
        ? fill(C.CLUE_TRIPLE_MEANING, { A: names[0], B: names[1], C: names[2] })
        : fill(C.CLUE_PAIR_MEANING, { A: names[0], B: names[1] });
    }
    const n = !fake ? bad.length : bad.length <= 1 || Math.random() < 0.5 ? bad.length + 1 : bad.length - 1;
    return fill(C.CLUE_COUNT_MEANING, { N: n });
  }

  // ---------- gündüz ----------
  private startDiscussion() {
    if (this.phase !== 'morning' && this.phase !== 'mission') return;
    this.phase = 'discussion';
    let pool = C.CHALLENGES.filter((c) => !this.usedChallenges.has(c));
    if (!pool.length) {
      this.usedChallenges.clear();
      pool = C.CHALLENGES;
    }
    this.challenge = C.pick(pool);
    this.usedChallenges.add(this.challenge);
    const extra = this.event?.id === 'insomnia' ? 60 : 0;
    this.setTimer((this.settings.discussionSec + extra) * 1000, () => this.startVote());
    this.touch();
  }

  endDiscussion(byId: string) {
    this.requireHost(byId);
    if (this.phase === 'discussion') this.startVote();
  }

  private startVote() {
    if (this.phase !== 'discussion') return;
    this.phase = 'vote';
    this.votes.clear();
    this.ritual = C.pick(C.RITUALS_VOTE);
    this.setTimer(VOTE_MS, () => this.resolveVote());
    this.touch();
  }

  vote(id: string, target: string) {
    if (this.phase !== 'vote') throw new GameError('Şu an oylama yok.');
    const p = this.player(id);
    if (!p?.alive) throw new GameError('Hayaletler oy veremez.');
    if (target !== SKIP && !this.alive.some((x) => x.id === target)) throw new GameError('Geçersiz oy.');
    if (target === id) throw new GameError('Kendine oy veremezsin.');
    this.votes.set(id, target);
    this.touch();
    this.checkAutoAdvance();
  }

  private resolveVote() {
    if (this.phase !== 'vote') return;
    this.clearTimer();
    const counts = new Map<string, number>();
    let skipCount = 0;
    const vstory = this.day().vote;
    for (const [voter, t] of this.votes) {
      const vp = this.player(voter);
      if (!vp?.alive) continue;
      vstory.push({ icon: '🗳️', bad: isBad(vp.role), text: `${this.who(vp)} → ${t === SKIP ? 'kimseyi atmayalım' : this.name(t)}` });
      if (t === SKIP) skipCount++;
      else counts.set(t, (counts.get(t) ?? 0) + 1);
    }
    const tally = [...counts.entries()]
      .map(([targetId, count]) => ({ targetId, count }))
      .sort((a, b) => b.count - a.count);
    const top = tally[0];
    let eliminatedId: string | undefined;
    let text: string;
    if (!top) {
      text = 'Kimse oy vermedi. Herkes birbirine bakıp omuz silkti.';
    } else if (tally[1]?.count === top.count) {
      text = 'Oylar eşit çıktı! Kimse atılmadı. Gerginlik tavan.';
    } else if (skipCount >= top.count) {
      text = 'Çoğunluk kimseyi atmamaya karar verdi. Belki de büyük bir hata…';
    } else {
      eliminatedId = top.targetId;
      const p = this.player(eliminatedId)!;
      p.alive = false;
      p.wounded = false;
      const r = ROLES[p.role!];
      const jesterWins = p.role === 'soytari' && top.count >= JESTER_MIN_VOTES;
      if (jesterWins) this.jesterOut = true;
      // Roller oyun bitene kadar gizli kalır; sadece Soytarı zaferi oyunu bitirdiği için açıklanır.
      text = jesterWins
        ? `${p.name} dışarı atıldı… ve bir Soytarı çıktı! 🤡 Herkes kandırıldı!`
        : `${p.name} dışarı atıldı. Kim olduğu oyun bitince anlaşılacak… 🤫`;
      this.log.push(`${this.round}. gün: ${p.name} oylamayla atıldı (${r.name}).`);
      vstory.push({ icon: '🚪', text: `${this.who(p)} atıldı` });
    }
    if (!eliminatedId) {
      this.log.push(`${this.round}. gün: kimse atılmadı.`);
      vstory.push({ icon: '🤷', text: 'Kimse atılmadı' });
    }
    const will = eliminatedId ? this.player(eliminatedId)!.will || undefined : undefined;
    this.voteResult = { eliminatedId, tally, skipCount, text, will };
    this.phase = 'voteResult';
    this.setTimer(VOTE_RESULT_MS, () => this.afterVoteResult());
    this.touch();
  }

  private afterVoteResult() {
    if (this.phase !== 'voteResult') return;
    const w = this.checkWinner();
    if (w) return this.endGame(w);
    this.startNight();
  }

  /** Hayalet: "Canavar kim?" tahmini (oyun sonunda doğruysa +2 puan) */
  setGuess(id: string, target: string) {
    const me = this.player(id);
    if (!me || me.alive) throw new GameError('Sadece hayaletler tahmin yapabilir.');
    if (this.phase === 'lobby' || this.phase === 'ended' || this.phase === 'role') throw new GameError('Şu an tahmin yapılamaz.');
    if (me.role === 'canavar') throw new GameError('Sen zaten Canavar\'sın, kendini tahmin edemezsin!');
    if (target === id || !this.player(target)) throw new GameError('Geçersiz tahmin.');
    me.guess = target;
    this.touch();
  }

  // ---------- kazanma ----------
  checkWinner(): Winner | undefined {
    if (this.jesterOut) return 'soytari';
    const alive = this.alive;
    const spies = alive.filter((p) => p.role === 'casus').length;
    const monster = alive.some((p) => p.role === 'canavar');
    const good = alive.filter((p) => !isBad(p.role)).length;
    if (spies === 0 && !monster) return 'iyi';
    if (monster && alive.length <= monsterWinAt(this.startCount, this.long)) return 'canavar';
    if (spies > 0 && spies >= good + (monster ? 1 : 0)) return 'casus';
    return undefined;
  }

  private endGame(w: Winner) {
    this.clearTimer();
    this.winner = w;
    // Puanlar: kazanan takım +3 (hayatta kalan +1), Soytarı +5, doğru hayalet tahmini +2
    for (const p of this.players) {
      const team = p.role ? ROLES[p.role].team : undefined;
      let gain = 0;
      if (team === w) {
        gain += w === 'soytari' ? 5 : 3;
        if (p.alive && w !== 'soytari') gain += 1;
      }
      if (!p.alive && p.guess && this.player(p.guess)?.role === 'canavar') gain += 2;
      p.gain = gain;
      p.score += gain;
      p.prevRole = p.role;
    }
    this.games += 1;
    this.phase = 'ended';
    this.log.push(WINNER_TITLE[w]);
    this.touch();
  }

  // ---------- görünüm ----------
  viewFor(id: string): RoomView | undefined {
    const me = this.player(id);
    if (!me) return undefined;
    const revealAll = this.phase === 'ended';
    const players: PublicPlayer[] = this.players.map((p) => ({
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      alive: p.alive,
      connected: p.connected,
      isHost: p.id === this.hostId,
      ready: p.ready,
      wounded: p.alive && p.wounded,
      // Roller (ölenlerinki dahil) yalnızca oyun bitince açıklanır
      revealedRole: revealAll && p.role ? p.role : undefined,
      score: p.score,
      gain: revealAll ? p.gain : undefined,
    }));

    const inGame = this.phase !== 'lobby';
    const teammateIds =
      inGame && me.role === 'casus'
        ? this.players.filter((p) => p.role === 'casus' && p.id !== me.id).map((p) => p.id)
        : [];

    const showMorningInfo = ['morning', 'mission', 'discussion', 'vote', 'voteResult'].includes(this.phase);
    const priv: PrivateView = {
      id: me.id,
      role: inGame ? me.role ?? undefined : undefined,
      alive: me.alive,
      silenced: showMorningInfo && this.silencedId === me.id,
      teammateIds,
      nightPrompt: this.phase === 'night' ? this.nightPrompt(me) : undefined,
      nightDone: this.phase === 'night' && this.nightActions.has(me.id),
      clue: showMorningInfo ? this.clues.get(me.id) : undefined,
      extraClue: showMorningInfo ? this.extraClues.get(me.id) : undefined,
      detectiveResult:
        showMorningInfo && this.detectiveResult?.detectiveId === me.id
          ? { targetId: this.detectiveResult.targetId, result: this.detectiveResult.result }
          : undefined,
      sniffResult: showMorningInfo && this.sniffResult?.monsterId === me.id ? this.sniffResult.text : undefined,
      watchResult: showMorningInfo && this.watchResult?.watcherId === me.id ? this.watchResult.text : undefined,
      ghostGuess: !me.alive ? me.guess : undefined,
      myVote: this.phase === 'vote' ? this.votes.get(me.id) : undefined,
      ready: me.ready,
      will: me.will,
      bluff:
        inGame && this.phase !== 'ended' && isBad(me.role) && me.cover
          ? { role: me.cover, note: showMorningInfo && me.alive ? this.bluffNotes.get(me.id) : undefined }
          : undefined,
      missionPrompt:
        this.phase === 'mission' && this.missionTeam.includes(me.id)
          ? { canSabotage: this.canSabotage(me), chosen: this.missionChoices.get(me.id) }
          : undefined,
    };

    const group = this.readyGroup();
    return {
      code: this.code,
      phase: this.phase,
      round: this.round,
      players,
      hostId: this.hostId,
      settings: this.settings,
      phaseEndsAt: this.phaseEndsAt,
      serverNow: Date.now(),
      morning: showMorningInfo ? this.morning : undefined,
      challenge: this.phase === 'discussion' ? this.challenge : undefined,
      ritual: this.phase === 'night' || this.phase === 'vote' ? this.ritual : undefined,
      event: ['night', 'morning', 'mission', 'discussion'].includes(this.phase) ? this.event : undefined,
      games: this.games,
      voteResult: this.phase === 'voteResult' ? this.voteResult : undefined,
      winner: this.winner,
      winnerText: this.winner ? this.pack.winners[this.winner] : undefined,
      monsterWinAt: monsterWinAt(this.phase === 'lobby' ? this.players.length : this.startCount, this.long),
      votesIn: this.phase === 'vote' ? [...this.votes.keys()].filter((v) => this.player(v)?.alive).length : 0,
      votesNeeded: this.alive.length,
      readyCount: group.filter((p) => p.ready).length,
      readyNeeded: group.length,
      log: this.phase === 'ended' ? this.log : [],
      timeline: this.phase === 'ended' ? this.timeline : [],
      mission:
        this.phase === 'mission' || this.phase === 'discussion'
          ? this.missionTeam.length && (this.phase === 'mission' || this.missionResult)
            ? {
                id: this.missionDef!.id,
                teamIds: this.missionTeam,
                done: this.missionChoices.size,
                result: this.phase === 'discussion' ? this.missionResult : undefined,
              }
            : undefined
          : undefined,
      me: priv,
    };
  }

  authenticate(id: string, token: string) {
    const p = this.player(id);
    return p && p.token === token ? p : undefined;
  }
}

export { SKIP };
