// Dosya gerektirmeyen, Web Audio ile üretilen ses efektleri ve ortam sesleri.
import type { ScenarioId } from '../shared/scenarios';

let ctx: AudioContext | null = null;
let enabled = localStorage.getItem('malikane.sound') !== 'off';

export const isSoundOn = () => enabled;
export function setSoundOn(on: boolean) {
  enabled = on;
  localStorage.setItem('malikane.sound', on ? 'on' : 'off');
  if (!on) stopAmbient();
  else if (ambientWanted) startAmbient(ambientWanted.scenario, ambientWanted.level);
}

function ac(): AudioContext | null {
  if (!enabled) return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** Tarayıcılar sesi ancak bir dokunuştan sonra açar */
export function unlockAudio() {
  ac();
}

export function vibrate(pattern: number | number[]) {
  if (!enabled) return;
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* iOS desteklemiyor */
  }
}

// ---------------- yapı taşları ----------------

interface ToneOpts {
  type?: OscillatorType;
  from: number;
  to?: number;
  dur: number;
  gain?: number;
  delay?: number;
  vibrato?: number;
  vibratoRate?: number;
  filter?: number;
  dest?: AudioNode;
}

function tone(a: AudioContext, o: ToneOpts) {
  const t0 = a.currentTime + (o.delay ?? 0);
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = o.type ?? 'sine';
  osc.frequency.setValueAtTime(o.from, t0);
  if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t0 + o.dur);
  if (o.vibrato) {
    const lfo = a.createOscillator();
    const lg = a.createGain();
    lfo.frequency.value = o.vibratoRate ?? 6;
    lg.gain.value = o.vibrato;
    lfo.connect(lg).connect(osc.frequency);
    lfo.start(t0);
    lfo.stop(t0 + o.dur);
  }
  const peak = o.gain ?? 0.2;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(peak, t0 + Math.min(0.05, o.dur / 4));
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
  let node: AudioNode = osc;
  if (o.filter) {
    const f = a.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = o.filter;
    node = osc.connect(f);
  }
  node.connect(g).connect(o.dest ?? a.destination);
  osc.start(t0);
  osc.stop(t0 + o.dur + 0.05);
}

let noiseBuf: AudioBuffer | null = null;
function noiseBuffer(a: AudioContext) {
  if (noiseBuf) return noiseBuf;
  noiseBuf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noiseBuf;
}

interface NoiseOpts {
  dur: number;
  gain?: number;
  delay?: number;
  type?: BiquadFilterType;
  freq?: number;
  freqTo?: number;
  q?: number;
  attack?: number;
  dest?: AudioNode;
}

function noise(a: AudioContext, o: NoiseOpts) {
  const t0 = a.currentTime + (o.delay ?? 0);
  const src = a.createBufferSource();
  src.buffer = noiseBuffer(a);
  src.loop = true;
  const f = a.createBiquadFilter();
  f.type = o.type ?? 'lowpass';
  f.frequency.setValueAtTime(o.freq ?? 1000, t0);
  if (o.freqTo) f.frequency.exponentialRampToValueAtTime(o.freqTo, t0 + o.dur);
  f.Q.value = o.q ?? 1;
  const g = a.createGain();
  const peak = o.gain ?? 0.2;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(peak, t0 + (o.attack ?? 0.01));
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
  src.connect(f).connect(g).connect(o.dest ?? a.destination);
  src.start(t0, Math.random());
  src.stop(t0 + o.dur + 0.05);
}

// ---------------- tek seferlik efektler ----------------

export type Sfx =
  | 'night'
  | 'morning'
  | 'scream'
  | 'bell'
  | 'reveal'
  | 'tick'
  | 'click'
  | 'win'
  | 'lose'
  | 'thunder'
  | 'heartbeat'
  | 'creak'
  | 'footsteps'
  | 'whisper'
  | 'wound'
  | 'heal'
  | 'silence'
  | 'owl'
  | 'swoosh'
  | 'stamp'
  | 'door'
  | 'whistle'
  | 'foghorn'
  | 'howl'
  | 'gasp';

function fx(a: AudioContext, s: Sfx, dest?: AudioNode) {
  switch (s) {
    case 'night': // biraz bozuk bir kurt uluması + gök gürültüsü
      fx(a, 'howl', dest);
      noise(a, { dur: 2.5, gain: 0.25, type: 'lowpass', freq: 300, freqTo: 80, attack: 0.05, delay: 1.6, dest });
      break;
    case 'howl':
      tone(a, { type: 'sawtooth', from: 280, to: 620, dur: 1.2, gain: 0.07, vibrato: 12, filter: 900, dest });
      tone(a, { type: 'sawtooth', from: 620, to: 340, dur: 1.4, gain: 0.07, vibrato: 18, filter: 800, delay: 1.1, dest });
      break;
    case 'morning': // horoz yerine yorgun bir korna
      tone(a, { type: 'triangle', from: 392, dur: 0.25, gain: 0.15, dest });
      tone(a, { type: 'triangle', from: 523, dur: 0.25, gain: 0.15, delay: 0.22, dest });
      tone(a, { type: 'triangle', from: 494, to: 330, dur: 0.6, gain: 0.15, delay: 0.44, dest });
      break;
    case 'scream': // komik çığlık
      tone(a, { type: 'sawtooth', from: 700, to: 1300, dur: 0.5, gain: 0.07, vibrato: 40, filter: 2500, dest });
      tone(a, { type: 'sawtooth', from: 1300, to: 300, dur: 0.7, gain: 0.07, vibrato: 30, filter: 2000, delay: 0.45, dest });
      break;
    case 'gasp': // şaşkın "hıııh"
      noise(a, { dur: 0.5, gain: 0.15, type: 'bandpass', freq: 900, freqTo: 2400, q: 3, attack: 0.15, dest });
      break;
    case 'bell':
      [220, 440, 660].forEach((f, i) => tone(a, { from: f, dur: 2.2, gain: 0.12 / (i + 1), dest }));
      break;
    case 'reveal':
      tone(a, { from: 90, to: 35, dur: 0.9, gain: 0.35, dest });
      tone(a, { type: 'triangle', from: 180, to: 60, dur: 0.6, gain: 0.1, dest });
      noise(a, { dur: 0.6, gain: 0.12, freq: 600, freqTo: 100, dest });
      break;
    case 'tick':
      tone(a, { type: 'square', from: 1200, dur: 0.04, gain: 0.04, dest });
      break;
    case 'click':
      tone(a, { type: 'triangle', from: 600, to: 400, dur: 0.06, gain: 0.06, dest });
      break;
    case 'win':
      [523, 659, 784, 1046].forEach((f, i) => tone(a, { type: 'triangle', from: f, dur: 0.35, gain: 0.12, delay: i * 0.14, dest }));
      tone(a, { type: 'triangle', from: 1046, dur: 0.9, gain: 0.1, delay: 0.6, vibrato: 8, dest });
      break;
    case 'lose': // hüzünlü trombon: vah vah vah vaaah
      [294, 277, 262].forEach((f, i) =>
        tone(a, { type: 'sawtooth', from: f, dur: 0.42, gain: 0.08, delay: i * 0.45, filter: 900, dest }),
      );
      tone(a, { type: 'sawtooth', from: 247, to: 233, dur: 1.4, gain: 0.08, delay: 1.35, vibrato: 6, filter: 900, dest });
      break;
    case 'thunder':
      noise(a, { dur: 0.25, gain: 0.35, type: 'lowpass', freq: 2000, freqTo: 400, dest });
      noise(a, { dur: 3, gain: 0.3, type: 'lowpass', freq: 250, freqTo: 60, attack: 0.1, delay: 0.15, dest });
      break;
    case 'heartbeat':
      for (const d of [0, 0.22]) tone(a, { from: 70, to: 40, dur: 0.18, gain: d ? 0.3 : 0.4, delay: d, dest });
      break;
    case 'creak': // gıcırdayan kapı
      tone(a, { type: 'sawtooth', from: 180, to: 320, dur: 0.9, gain: 0.05, vibrato: 60, vibratoRate: 23, filter: 1500, dest });
      tone(a, { type: 'sawtooth', from: 320, to: 210, dur: 0.6, gain: 0.04, vibrato: 50, vibratoRate: 19, filter: 1400, delay: 0.85, dest });
      break;
    case 'door':
      fx(a, 'creak', dest);
      noise(a, { dur: 0.4, gain: 0.4, type: 'lowpass', freq: 400, delay: 1.4, dest });
      tone(a, { from: 80, to: 40, dur: 0.3, gain: 0.3, delay: 1.4, dest });
      break;
    case 'footsteps':
      for (let i = 0; i < 5; i++) {
        noise(a, { dur: 0.12, gain: 0.18 - i * 0.025, type: 'lowpass', freq: 500, delay: i * 0.38, dest });
        tone(a, { from: 90, to: 60, dur: 0.1, gain: 0.12 - i * 0.02, delay: i * 0.38, dest });
      }
      break;
    case 'whisper':
      for (let i = 0; i < 4; i++)
        noise(a, { dur: 0.35, gain: 0.07, type: 'bandpass', freq: 2500 + Math.random() * 2500, q: 2, attack: 0.1, delay: i * 0.3, dest });
      break;
    case 'wound': // tok darbe + "ayy"
      noise(a, { dur: 0.25, gain: 0.35, type: 'lowpass', freq: 700, dest });
      tone(a, { from: 120, to: 50, dur: 0.3, gain: 0.3, dest });
      tone(a, { type: 'triangle', from: 600, to: 380, dur: 0.45, gain: 0.1, vibrato: 25, delay: 0.25, dest });
      break;
    case 'heal': // ışıltı
      [880, 1175, 1397, 1760].forEach((f, i) => tone(a, { from: f, dur: 0.5, gain: 0.06, delay: i * 0.08, dest }));
      break;
    case 'silence': // ağzı kapalı "mmmff"
      tone(a, { type: 'square', from: 160, to: 140, dur: 0.6, gain: 0.05, filter: 400, vibrato: 10, dest });
      tone(a, { type: 'square', from: 190, to: 120, dur: 0.5, gain: 0.05, filter: 400, delay: 0.55, dest });
      break;
    case 'owl':
      tone(a, { from: 420, to: 380, dur: 0.35, gain: 0.08, dest });
      tone(a, { from: 430, to: 360, dur: 0.6, gain: 0.08, delay: 0.5, vibrato: 6, dest });
      break;
    case 'swoosh':
      noise(a, { dur: 0.3, gain: 0.12, type: 'bandpass', freq: 600, freqTo: 3000, q: 1.5, attack: 0.08, dest });
      break;
    case 'stamp':
      noise(a, { dur: 0.15, gain: 0.3, type: 'lowpass', freq: 900, dest });
      tone(a, { from: 140, to: 70, dur: 0.15, gain: 0.25, dest });
      break;
    case 'whistle': // tren düdüğü
      [523, 659, 784].forEach((f) => tone(a, { type: 'square', from: f, to: f * 0.97, dur: 1.4, gain: 0.025, filter: 2000, dest }));
      break;
    case 'foghorn':
      tone(a, { type: 'sawtooth', from: 98, to: 92, dur: 2.2, gain: 0.12, filter: 400, dest });
      tone(a, { type: 'sawtooth', from: 147, to: 139, dur: 2.2, gain: 0.06, filter: 400, dest });
      break;
  }
}

export function play(s: Sfx) {
  const a = ac();
  if (a) fx(a, s);
}

// ---------------- ortam sesleri ----------------

interface Ambient {
  stop: () => void;
  master: GainNode;
}
let ambient: Ambient | null = null;
let ambientWanted: { scenario: ScenarioId; level: number } | null = null;
let ambientKey = '';

const SPOOKY_EXTRAS: Record<ScenarioId, Sfx[]> = {
  malikane: ['thunder', 'creak', 'owl', 'footsteps', 'whisper'],
  tren: ['whistle', 'creak', 'footsteps', 'whisper'],
  otel: ['creak', 'howl', 'footsteps', 'whisper'],
  gemi: ['foghorn', 'creak', 'whisper', 'thunder'],
  kamp: ['owl', 'howl', 'footsteps', 'whisper'],
  okul: ['bell', 'creak', 'footsteps', 'door', 'whisper'],
  lunapark: ['creak', 'whisper', 'footsteps', 'howl'],
  uzay: ['heartbeat', 'whisper', 'door', 'creak'],
  muze: ['footsteps', 'creak', 'whisper', 'owl', 'door'],
};

/** level: 0 kapalı, ~0.3 gündüz, 1 gece */
export function startAmbient(scenario: ScenarioId, level: number) {
  ambientWanted = level > 0 ? { scenario, level } : null;
  const key = `${scenario}`;
  if (level <= 0) return stopAmbient();
  const a = ac();
  if (!a) return;
  if (ambient && ambientKey === key) {
    ambient.master.gain.setTargetAtTime(level, a.currentTime, 1.2);
    return;
  }
  stopAmbient();
  ambientKey = key;
  const master = a.createGain();
  master.gain.value = 0.0001;
  master.gain.setTargetAtTime(level, a.currentTime, 1.5);
  master.connect(a.destination);

  const sources: AudioScheduledSourceNode[] = [];
  const intervals: number[] = [];
  const bed = (type: BiquadFilterType, freq: number, gain: number, lfoRate = 0, lfoDepth = 0) => {
    const src = a.createBufferSource();
    src.buffer = noiseBuffer(a);
    src.loop = true;
    const f = a.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    const g = a.createGain();
    g.gain.value = gain;
    if (lfoRate) {
      const lfo = a.createOscillator();
      const lg = a.createGain();
      lfo.frequency.value = lfoRate;
      lg.gain.value = lfoDepth;
      lfo.connect(lg).connect(g.gain);
      lfo.start();
      sources.push(lfo);
    }
    src.connect(f).connect(g).connect(master);
    src.start();
    sources.push(src);
  };
  const every = (ms: number, fn: () => void) => intervals.push(window.setInterval(fn, ms));

  switch (scenario) {
    case 'malikane': // yağmur
      bed('highpass', 1200, 0.05);
      bed('lowpass', 400, 0.06, 0.1, 0.03);
      break;
    case 'tren': // ray tıkırtısı
      bed('lowpass', 200, 0.1, 0.3, 0.04);
      every(1100, () => {
        noise(a, { dur: 0.08, gain: 0.12, freq: 1500, dest: master });
        noise(a, { dur: 0.08, gain: 0.1, freq: 1500, delay: 0.18, dest: master });
      });
      break;
    case 'otel': // rüzgâr
      bed('bandpass', 500, 0.08, 0.15, 0.06);
      bed('bandpass', 900, 0.04, 0.23, 0.03);
      break;
    case 'gemi': // dalgalar
      bed('lowpass', 500, 0.08, 0.12, 0.08);
      break;
    case 'kamp': // cırcır böcekleri
      bed('lowpass', 300, 0.03);
      every(900, () => {
        for (let i = 0; i < 3; i++) tone(a, { from: 4200, dur: 0.04, gain: 0.025, delay: i * 0.07, dest: master });
      });
      break;
    case 'okul': // soğuk koridor + duvar saati tik takı
      bed('bandpass', 700, 0.035, 0.1, 0.02);
      every(1000, () => noise(a, { dur: 0.03, gain: 0.07, freq: 2500, dest: master }));
      break;
    case 'lunapark': { // bozuk müzik kutusu
      const notes = [523, 659, 784, 659, 587, 698, 880, 698];
      let n = 0;
      bed('lowpass', 250, 0.02, 0.2, 0.01);
      every(520, () => {
        const f = notes[n++ % notes.length] * (Math.random() < 0.12 ? 0.94 : 1);
        tone(a, { type: 'triangle', from: f, dur: 0.4, gain: 0.035, dest: master });
      });
      break;
    }
    case 'uzay': // jeneratör uğultusu + bip
      {
        const hum = a.createOscillator();
        const hg = a.createGain();
        hum.frequency.value = 70;
        hg.gain.value = 0.04;
        hum.connect(hg).connect(master);
        hum.start();
        sources.push(hum);
      }
      bed('lowpass', 150, 0.05, 0.08, 0.02);
      every(4000, () => tone(a, { type: 'square', from: 1200, dur: 0.07, gain: 0.025, dest: master }));
      break;
    case 'muze': // geniş salon yankısı + damla
      bed('lowpass', 350, 0.04, 0.07, 0.02);
      every(2600, () => {
        tone(a, { type: 'sine', from: 1400, to: 700, dur: 0.18, gain: 0.04, dest: master });
        tone(a, { type: 'sine', from: 1400, to: 700, dur: 0.3, gain: 0.015, delay: 0.25, dest: master });
      });
      break;
  }
  // Ara sıra ürpertici bir ses
  const extras = SPOOKY_EXTRAS[scenario];
  every(7000, () => {
    if (Math.random() < 0.45) fx(a, extras[Math.floor(Math.random() * extras.length)], master);
  });

  ambient = {
    master,
    stop: () => {
      intervals.forEach((i) => clearInterval(i));
      master.gain.setTargetAtTime(0.0001, a.currentTime, 0.4);
      setTimeout(() => {
        sources.forEach((s) => {
          try {
            s.stop();
          } catch {
            /* zaten durmuş */
          }
        });
        master.disconnect();
      }, 1500);
    },
  };
}

export function stopAmbient() {
  ambient?.stop();
  ambient = null;
  ambientKey = '';
}
