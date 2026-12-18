import { io } from 'socket.io-client';
import type { SessionInfo } from '../shared/types';

const SERVER_URL = (import.meta.env.VITE_SERVER_URL as string | undefined) || undefined;
export const socket = SERVER_URL ? io(SERVER_URL, { transports: ['websocket', 'polling'] }) : io({ transports: ['websocket', 'polling'] });

type AckRes<T> = ({ ok: true } & T) | { ok: false; error: string };

export function request<T = SessionInfo>(event: string, data?: unknown): Promise<AckRes<T>> {
  return new Promise((resolve) => {
    const t = setTimeout(() => resolve({ ok: false, error: 'Sunucu cevap vermedi. Bağlantını kontrol et.' }), 8000);
    socket.emit(event, data, (res: AckRes<T>) => {
      clearTimeout(t);
      resolve(res);
    });
  });
}

const KEY = 'malikane.session';
const PROFILE = 'malikane.profile';

export function loadSession(): SessionInfo | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? 'null');
  } catch {
    return null;
  }
}
export function saveSession(s: SessionInfo) {
  localStorage.setItem(KEY, JSON.stringify(s));
}
export function clearSession() {
  localStorage.removeItem(KEY);
}

export function loadProfile(): { name: string; avatar: string } {
  try {
    return JSON.parse(localStorage.getItem(PROFILE) ?? 'null') ?? { name: '', avatar: '' };
  } catch {
    return { name: '', avatar: '' };
  }
}
export function saveProfile(p: { name: string; avatar: string }) {
  localStorage.setItem(PROFILE, JSON.stringify(p));
}
