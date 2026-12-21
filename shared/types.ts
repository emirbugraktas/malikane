// Sunucu ve istemcinin paylaştığı tipler.
import type { ScenarioId } from './scenarios';
export type { ScenarioId };

export type Role = 'misafir' | 'casus' | 'canavar' | 'dedektif' | 'doktor' | 'bekci' | 'soytari';

export type Phase =
  | 'lobby'
  | 'role'
  | 'night'
  | 'morning'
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
  detectiveResult?: { targetId: string; result: 'temiz' | 'şüpheli' };
  /** Canavarın dinlenme gecesi (kısa mod) koklama sonucu */
  sniffResult?: string;
  /** Bekçinin gece gözlemi */
  watchResult?: string;
  /** Hayaletin "Canavar kim?" tahmini */
  ghostGuess?: string;
  myVote?: string;
  ready: boolean;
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
