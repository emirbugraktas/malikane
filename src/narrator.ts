// Sesli anlatıcı: tarayıcının hazır konuşma özelliği (ek dosya ya da maliyet yok).
const KEY = 'malikane.narrator';

export const narratorSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

/** Kayıtlı tercih yoksa sadece ev sahibinin telefonu anlatır (herkes aynı anda konuşmasın) */
export function narratorOn(isHost: boolean): boolean {
  const v = localStorage.getItem(KEY);
  return v === null ? isHost : v === 'on';
}

export function setNarrator(on: boolean) {
  localStorage.setItem(KEY, on ? 'on' : 'off');
  if (!on) stopSpeaking();
}

export function stopSpeaking() {
  if (narratorSupported) window.speechSynthesis.cancel();
}

export function speak(text: string) {
  if (!narratorSupported || !text) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'tr-TR';
  const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith('tr'));
  if (voice) u.voice = voice;
  u.rate = 0.92;
  u.pitch = 0.8;
  synth.speak(u);
}
