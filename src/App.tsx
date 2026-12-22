import { useEffect, useRef, useState } from 'react';
import type { Phase, RoomView } from '../shared/types';
import { useSecondsLeft } from './components';
import { clearSession, loadSession, request, saveSession, socket } from './socket';
import { isSoundOn, play, setSoundOn, startAmbient, stopAmbient, unlockAudio, vibrate } from './sound';
import { ROLES } from '../shared/roles';
import { MISSIONS } from '../shared/missions';
import { narratorOn, narratorSupported, setNarrator, speak, stopSpeaking } from './narrator';
import { Home } from './screens/Home';
import { Lobby } from './screens/Lobby';
import {
  DiscussionScreen,
  EndScreen,
  MissionScreen,
  MorningScreen,
  NightScreen,
  RoleScreen,
  VoteResultScreen,
  VoteScreen,
} from './screens/Game';

export function App() {
  const [view, setView] = useState<RoomView | null>(null);
  const [connected, setConnected] = useState(socket.connected);
  const [resuming, setResuming] = useState(!!loadSession());
  const [toast, setToast] = useState<string | null>(null);
  const [sound, setSound] = useState(isSoundOn());
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [narr, setNarr] = useState<boolean | null>(null); // null = varsayılan (ev sahibiyse açık)
  const [slow, setSlow] = useState(false);
  const offset = useRef(0);
  const toastTimer = useRef<number | undefined>(undefined);

  const showToast = (m: string) => {
    setToast(m);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    const onState = (v: RoomView) => {
      offset.current = v.serverNow - Date.now();
      setView(v);
      setResuming(false);
    };
    const onConnect = async () => {
      setConnected(true);
      const s = loadSession();
      if (!s) return setResuming(false);
      const res = await request('resume', s);
      if (!res.ok) {
        clearSession();
        setView(null);
        setResuming(false);
      } else saveSession({ code: res.code, playerId: res.playerId, token: res.token });
    };
    const onDisconnect = () => setConnected(false);
    const onKicked = (m: string) => {
      setView(null);
      showToast(m);
    };
    socket.on('state', onState);
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('toast', showToast);
    socket.on('kicked', onKicked);
    if (socket.connected) void onConnect();
    return () => {
      socket.off('state', onState);
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('toast', showToast);
      socket.off('kicked', onKicked);
    };
  }, []);

  // Bağlantı 5 saniyeden uzun yoksa sunucunun uyandığını söyle
  useEffect(() => {
    if (connected) return setSlow(false);
    const t = window.setTimeout(() => setSlow(true), 5000);
    return () => window.clearTimeout(t);
  }, [connected]);

  const narratorEnabled = narr ?? (view ? narratorOn(view.hostId === view.me.id) : false);

  // Aşama değişince yeni ekran hep en üstten başlasın
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view?.phase, view?.round]);

  // Aşama değişiminde ses + titreşim
  const lastPhase = useRef<Phase | null>(null);
  useEffect(() => {
    if (!view || view.phase === lastPhase.current) return;
    const prev = lastPhase.current;
    lastPhase.current = view.phase;
    if (!prev) return; // ilk yükleme / yeniden bağlanmada çalma
    const later = (fn: () => void, ms: number) => window.setTimeout(fn, ms);
    const say = (t: string) => {
      if (narratorEnabled) later(() => speak(t), 700);
    };
    switch (view.phase) {
      case 'role':
        play('door');
        say('Kapılar kapandı. Herkes rolünü gizlice öğrensin.');
        break;
      case 'night':
        play('night');
        vibrate([200, 100, 200]);
        say(
          `${view.round}. gece çöktü. Herkes gözlerini kapatsın. ${view.event ? view.event.title + '. ' + view.event.text : ''} ${view.ritual ?? ''}`,
        );
        break;
      case 'morning': {
        const m = view.morning;
        if (m?.victimId) {
          play('scream');
          vibrate([100, 50, 100, 50, 400]);
        } else if (m?.woundedId) {
          play('wound');
          vibrate([300, 100, 100]);
        } else if (m?.saved) {
          play('gasp');
          later(() => play('heal'), 600);
        } else play('morning');
        if (m) say(`Sabah oldu. ${m.headline} ${m.flavor}`);
        if (m?.healedId) later(() => play('heal'), 1400);
        if (m?.silencedId) later(() => play('silence'), 2200);
        break;
      }
      case 'mission':
        play('click');
        vibrate(80);
        say(`Gündüz görevi: ${MISSIONS.find((m) => m.id === view.mission?.id)?.title ?? ''}. Seçilen iki kişi gizlice karar versin.`);
        break;
      case 'discussion':
        play('bell');
        if (view.mission?.result) say(view.mission.result.text);
        if (view.challenge) say(`Tartışma başlasın. ${view.challenge}`);
        break;
      case 'vote':
        play('heartbeat');
        vibrate(150);
        say(`Oylama zamanı. ${view.ritual ?? ''}`);
        break;
      case 'voteResult':
        play('reveal');
        if (view.voteResult) say(view.voteResult.text);
        vibrate(300);
        if (view.voteResult?.eliminatedId) later(() => play('gasp'), 900);
        break;
      case 'ended': {
        const myTeam = view.me.role ? ROLES[view.me.role].team : undefined;
        play(myTeam === view.winner ? 'win' : 'lose');
        if (view.winnerText) say(view.winnerText);
        vibrate([100, 50, 100, 50, 100]);
        break;
      }
    }
  }, [view]);

  // Senaryoya özel ortam sesi: gece yüksek, gündüz kısık, lobide kapalı
  const ambientLevel = !view ? 0 : view.phase === 'night' ? 1 : ['lobby', 'ended'].includes(view.phase) ? 0 : 0.3;
  const scenario = view?.settings.scenario ?? 'malikane';
  useEffect(() => {
    startAmbient(scenario, ambientLevel);
  }, [scenario, ambientLevel, sound]);
  useEffect(() => () => stopAmbient(), []);

  function leave() {
    socket.emit('leave');
    clearSession();
    setView(null);
    setConfirmLeave(false);
    lastPhase.current = null;
  }

  const inRoom = !!view;
  // Koyu ve gergin ton: rol + gece. Diğer her şey açık ve komik ton.
  const dark = !!view && (view.phase === 'night' || view.phase === 'role');
  const night = view?.phase === 'night';
  // Giriş ve lobi: klasik mum ışığı paleti
  const classic = !view || view.phase === 'lobby';

  // Tema değişkenleri <html> üzerinden gelir (sayfa arka planı dahil)
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.tone = classic ? 'classic' : dark ? 'night' : 'day';
    root.dataset.scenario = scenario;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark || classic ? '#0d0a12' : '#fff0d2');
  }, [dark, classic, scenario]);

  return (
    <div className={`app ${classic ? 'is-classic' : dark ? 'is-night' : 'is-day'} ${night ? 'is-deep-night' : ''}`} onPointerDown={unlockAudio}>
      <div className="atmos" aria-hidden />
      {inRoom && (
        <header className="topbar">
          <span className="topbar-code">
            Oda <b>{view.code}</b>
          </span>
          <span className="topbar-actions">
            <button
              className="icon-btn"
              aria-label={sound ? 'Sesi kapat' : 'Sesi aç'}
              onClick={() => {
                setSoundOn(!sound);
                setSound(!sound);
              }}
            >
              {sound ? '🔊' : '🔇'}
            </button>
            {narratorSupported && (
              <button
                className="icon-btn"
                aria-label={narratorEnabled ? 'Anlatıcıyı kapat' : 'Anlatıcıyı aç'}
                title="Sesli anlatıcı"
                onClick={() => {
                  setNarrator(!narratorEnabled);
                  setNarr(!narratorEnabled);
                  if (narratorEnabled) stopSpeaking();
                  else speak('Anlatıcı açıldı.');
                }}
              >
                {narratorEnabled ? '🗣️' : '🤐'}
              </button>
            )}
            {confirmLeave ? (
              <>
                <button className="icon-btn danger" onClick={leave}>
                  Çık
                </button>
                <button className="icon-btn" onClick={() => setConfirmLeave(false)}>
                  Vazgeç
                </button>
              </>
            ) : (
              <button className="icon-btn" aria-label="Odadan çık" onClick={() => setConfirmLeave(true)}>
                🚪
              </button>
            )}
          </span>
        </header>
      )}

      {!connected && (
        <div className="offline-bar">
          {slow
            ? 'Sunucu uyuyor olabilir, uyanması 30-60 saniye sürebilir. Bekle, otomatik bağlanacak…'
            : 'Bağlantı koptu, yeniden bağlanılıyor…'}
        </div>
      )}

      <main>
        {resuming ? (
          <div className="screen center">
            <p className="muted">Malikâneye dönülüyor…</p>
          </div>
        ) : view ? (
          <Phased view={view} offset={offset.current} />
        ) : (
          <Home onToast={showToast} />
        )}
      </main>

      {toast && (
        <div className="toast" role="status" onClick={() => setToast(null)}>
          {toast}
        </div>
      )}
    </div>
  );
}

function Phased({ view, offset }: { view: RoomView; offset: number }) {
  const seconds = useSecondsLeft(view, offset);
  const props = { view, seconds };
  switch (view.phase) {
    case 'lobby':
      return <Lobby view={view} />;
    case 'role':
      return <RoleScreen {...props} />;
    case 'night':
      return <NightScreen {...props} />;
    case 'morning':
      return <MorningScreen {...props} />;
    case 'mission':
      return <MissionScreen {...props} />;
    case 'discussion':
      return <DiscussionScreen {...props} />;
    case 'vote':
      return <VoteScreen {...props} />;
    case 'voteResult':
      return <VoteResultScreen {...props} />;
    case 'ended':
      return <EndScreen {...props} />;
  }
}
