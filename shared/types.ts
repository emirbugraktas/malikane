// Sunucu ve istemcinin paylaştığı tipler.
import type { ScenarioId } from './scenarios';
import type { MissionId } from './missions';
export type { ScenarioId };

export type Role = 'misafir' | 'casus' | 'canavar' | 'dedektif' | 'doktor' | 'bekci' | 'soytari';

export type Phase =
  | 'lobby'
  | 'role'
  | 'night'
  | 'morning'
  | 'mission'
  | 'discussion'
  | 'vote'
  | 'voteResult'
  | 'ended';

export type Winner = 'iyi' | 'casus' | 'canavar' | 'soytari';

export interface PublicPlayer {
  id: string;
  name: string;
  avatar: string;
  alive: boolean;
  connected: boolean;
  isHost: boolean;
  ready: boolean;
  /** Uzun modda: bir kez saldırıya uğramış, ikincisinde ölür */
  wounded: boolean;
  /** Ölen/atılan oyuncuların ve oyun sonunda herkesin rolü */
  revealedRole?: Role;
  /** Bu odada biriken toplam puan */
  score: number;
  /** Sadece oyun sonunda: bu oyundan kazanılan puan */
  gain?: number;
}

export type NightKind = 'kill' | 'sniff' | 'protect' | 'silence' | 'check' | 'watch' | 'ghost' | 'wander';

export interface NightPrompt {
  kind: NightKind;
  title: string;
  description: string;
  /** Seçilebilecek hedefler: oyuncu id'leri ya da (wander için) oda adları */
  options: { id: string; label: string }[];
  allowPass: boolean;
  chosen?: string;
  /** Casuslar için: takım arkadaşlarının seçimleri */
  teamChoices?: { name: string; target: string }[];
}

export interface ClueCard {
  flavor: string;
  meaning: string;
  /** Sadece casus/canavar kendi sahte ipucunu böyle görür */
  markedFake: boolean;
}

export interface MorningInfo {
  headline: string;
  flavor: string;
  victimId?: string;
  woundedId?: string;
  /** Aynı gece birden fazla saldırı olabilir (Canavar + casus ısırığı) */
  victimIds: string[];
  woundedIds: string[];
  healedId?: string;
  healedText?: string;
  saved: boolean;
  silencedId?: string;
  silencedText?: string;
  /** Gece ölenlerin vasiyetleri */
  wills: { id: string; text: string }[];
}

/** Gündüz ortak görevi: iki kişilik ekip gizlice seçim yapar (senaryolar: shared/missions.ts) */
export interface MissionInfo {
  id: MissionId;
  teamIds: string[];
  /** Seçimini yapmış ekip üyesi sayısı */
  done: number;
  result?: { tone: 'ok' | 'bad' | 'neutral'; icon: string; text: string };
}

export interface MissionPrompt {
  canSabotage: boolean;
  /** Seçilen seçeneğin id'si */
  chosen?: string;
}

/** Kötülerin örtü rolü ve her sabah hazırlanan sahte bilgi */
export interface BluffInfo {
  role: Role;
  note?: string;
}

export interface TimelineItem {
  icon: string;
  text: string;
  /** Kötü takımın hamlesi mi (renklendirme için) */
  bad?: boolean;
}

/** Oyun sonu zaman çizelgesi: her tur gece, görev ve oylama */
export interface TimelineDay {
  round: number;
  night: TimelineItem[];
  mission: TimelineItem[];
  vote: TimelineItem[];
}

/** Bazı gecelere denk gelen rastgele olay */
export interface NightEvent {
  id: 'blackout' | 'fullmoon' | 'storm' | 'insomnia';
  emoji: string;
  title: string;
  text: string;
}

export interface VoteResultInfo {
  eliminatedId?: string;
  tally: { targetId: string; count: number }[];
  skipCount: number;
  text: string;
  /** Atılan kişinin vasiyeti */
  will?: string;
}

export interface PrivateView {
  id: string;
  role?: Role;
  alive: boolean;
  silenced: boolean;
  teammateIds: string[];
  nightPrompt?: NightPrompt;
  nightDone: boolean;
  clue?: ClueCard;
  /** Görevden kazanılan fazladan ipucu */
  extraClue?: ClueCard;
  detectiveResult?: { targetId: string; result: 'temiz' | 'şüpheli' };
  /** Canavarın dinlenme gecesi (kısa mod) koklama sonucu */
  sniffResult?: string;
  /** Bekçinin gece gözlemi */
  watchResult?: string;
  /** Hayaletin "Canavar kim?" tahmini */
  ghostGuess?: string;
  myVote?: string;
  ready: boolean;
  /** Kendi vasiyetin (ölürsen herkese okunur) */
  will: string;
  /** Sadece casus/Canavar: örtü rolü ve hazır blöf */
  bluff?: BluffInfo;
  /** Görev ekibindeysen */
  missionPrompt?: MissionPrompt;
}

export type GameLength = 'kisa' | 'uzun';
export type Difficulty = 'normal' | 'zor';

export interface Settings {
  discussionSec: number;
  scenario: ScenarioId;
  /** uzun: ilk gece kimse ölmez, ilk saldırı sadece yaralar */
  length: GameLength;
  /** zor: daha belirsiz ipuçları, daha sık yanılan büyüteç */
  difficulty: Difficulty;
  /** Gündüz ortak görevi açık mı */
  missions: 'acik' | 'kapali';
}

export interface RoomView {
  code: string;
  phase: Phase;
  round: number;
  players: PublicPlayer[];
  hostId: string;
  settings: Settings;
  phaseEndsAt?: number;
  serverNow: number;
  morning?: MorningInfo;
  challenge?: string;
  /** Gece/oylama öncesi küçük ritüel */
  ritual?: string;
  event?: NightEvent;
  /** Bu odada bitmiş oyun sayısı */
  games: number;
  voteResult?: VoteResultInfo;
  winner?: Winner;
  winnerText?: string;
  /** Canavarın tek başına kazanması için kalması gereken kişi sayısı */
  monsterWinAt: number;
  votesIn: number;
  votesNeeded: number;
  readyCount: number;
  readyNeeded: number;
  log: string[];
  /** Sadece oyun sonunda: tur tur kim ne yaptı */
  timeline: TimelineDay[];
  mission?: MissionInfo;
  me: PrivateView;
}

export interface SessionInfo {
  code: string;
  playerId: string;
  token: string;
}

export type Ack<T = SessionInfo> = (res: ({ ok: true } & T) | { ok: false; error: string }) => void;

export const MIN_PLAYERS = 4;
export const MAX_PLAYERS = 8;
