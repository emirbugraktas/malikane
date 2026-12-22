import { useEffect, useState } from 'react';
import { AVATARS } from '../components';
import { loadProfile, request, saveProfile, saveSession } from '../socket';
import { unlockAudio } from '../sound';
import { MAX_PLAYERS, MIN_PLAYERS } from '../../shared/types';

export function Home({ onToast }: { onToast: (m: string) => void }) {
  const profile = loadProfile();
  const initialCode = new URLSearchParams(location.search).get('oda')?.toUpperCase() ?? '';
  const [name, setName] = useState(profile.name);
  const [avatar, setAvatar] = useState(profile.avatar || AVATARS[Math.floor(Math.random() * AVATARS.length)]);
  const [code, setCode] = useState(initialCode);
  const [busy, setBusy] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [installEvt, setInstallEvt] = useState<{ prompt: () => Promise<void> } | null>(null);
  const standalone = window.matchMedia('(display-mode: standalone)').matches;
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstallEvt(e as unknown as { prompt: () => Promise<void> });
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  async function go(kind: 'create' | 'join') {
    unlockAudio();
    if (!name.trim()) return onToast('Önce bir isim yaz.');
    if (kind === 'join' && code.trim().length !== 4) return onToast('4 haneli oda kodunu yaz.');
    setBusy(true);
    saveProfile({ name: name.trim(), avatar });
    const res = await request(kind, { name: name.trim(), avatar, code: code.trim().toUpperCase() });
    setBusy(false);
    if (!res.ok) return onToast(res.error);
    saveSession({ code: res.code, playerId: res.playerId, token: res.token });
    history.replaceState(null, '', '/');
  }

  return (
    <div className="screen home">
      <header className="hero">
        <div className="moon" aria-hidden />
        <h1>Malikâne</h1>
        <p className="subtitle">Gece çöktü. Kimse kaçamıyor. Aranızda casuslar ve bir canavar var.</p>
      </header>

      <section className="card">
        <label className="field">
          <span>Adın</span>
          <input
            value={name}
            maxLength={16}
            onChange={(e) => setName(e.target.value)}
            placeholder="ör. Kont Bülent"
            autoComplete="nickname"
            enterKeyHint="done"
          />
        </label>
        <div className="field">
          <span>Karakterin</span>
          <div className="avatars">
            {AVATARS.map((a) => (
              <button
                key={a}
                type="button"
                className={`avatar ${a === avatar ? 'selected' : ''}`}
                onClick={() => setAvatar(a)}
                aria-label={`Avatar ${a}`}
              >
                {a}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="card">
        <button className="btn primary block" disabled={busy} onClick={() => go('create')}>
          Oda aç
        </button>
        <div className="or">ya da</div>
        <div className="join-row">
          <input
            className="code-input"
            value={code}
            maxLength={4}
            onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
            placeholder="KOD"
            autoCapitalize="characters"
            autoCorrect="off"
            inputMode="text"
          />
          <button className="btn" disabled={busy} onClick={() => go('join')}>
            Katıl
          </button>
        </div>
      </section>

      <button className="link" onClick={() => setShowRules((s) => !s)}>
        {showRules ? 'Kuralları gizle' : 'Nasıl oynanır?'}
      </button>
      {showRules && <Rules />}

      {!standalone && installEvt && (
        <button className="link" onClick={() => void installEvt.prompt()}>
          📲 Uygulama olarak ana ekrana ekle
        </button>
      )}
      {!standalone && isIos && !installEvt && (
        <p className="center muted small">
          📲 iPhone'da: Safari'de Paylaş düğmesi → "Ana Ekrana Ekle". Tam ekran uygulama gibi açılır.
        </p>
      )}
    </div>
  );
}

export function Rules() {
  return (
    <section className="card rules">
      <p>
        {MIN_PLAYERS}–{MAX_PLAYERS} kişi, herkes kendi telefonuyla, <b>aynı masada</b> oynar. Telefon gizli bilgiyi
        gösterir; konuşma ve blöf yüz yüze yapılır.
      </p>
      <ol>
        <li>
          <b>Gece:</b> Herkes telefonuna bakar. Canavar birini yakalar, Casuslar birini susturur ya da ısırır (kendilerini de susturabilirler), Dedektif birini
          inceler, Doktor birini korur, Bekçi birinin kapısını gözler. Diğerleri gece yürüyüşüne çıkar (kimin rolü
          olduğu belli olmasın diye). Bazı gecelere rastgele bir olay denk gelir: elektrik kesilir, dolunay olur,
          fırtına çıkar…
        </li>
        <li>
          <b>Sabah:</b> Olay duyurulur. Herkese gizli bir ipucu gelir. Masumların ipuçları doğrudur; casus ve
          canavarınki sahtedir. Casus ve Canavar'a bir de örtü rolü verilir: iddia ederlerse diye her sabah buna
          uygun hazır bir sahte bilgi gelir.
        </li>
        <li>
          <b>Görev (açıksa):</b> Rastgele iki kişi seçilir ve gizlice karar verir. Üç senaryo sırayla gelir:
          <b> Sigorta Odası</b> (aynı kabloyu seçerseniz fazladan ipucu, yoksa ipucunuz gider), <b>Yanmış Mektup</b>{' '}
          (herkese bir bilgi okunur ama sahte olabilir), <b>Kayıp Anahtarlar</b> (paylaş ya da kendine sakla). Sadece
          kötüler ve Soytarı sabote edebilir; sabotaj olup olmadığı oyun sonuna kadar açıklanmaz.
        </li>
        <li>
          <b>Tartışma:</b> İpuçlarını paylaşın, blöf yapın, uygulamanın meydan okumasına uyun. Susturulan kişi
          konuşamaz.
        </li>
        <li>
          <b>Oylama:</b> Gizli oy. En çok oyu alan atılır; rolü oyun bitene kadar gizli kalır (ölenlerinki de). Eşitlikte kimse atılmaz.
        </li>
        <li>
          <b>Vasiyet:</b> Gece ekranında kısa bir not yazabilirsin. Ölürsen ya da atılırsan herkese okunur.
        </li>
        <li>
          <b>Oyun sonu:</b> Bütün roller açılır ve "Meğer neler olmuş…" çizelgesinde her gece kim kime ne yaptı,
          görevde kim sabote etti, kim kime oy verdi gösterilir.
        </li>
      </ol>
      <p>
        Ölen ve atılanlar <b>hayalet</b> olur: konuşamaz ama her gece bir yaşayanın ipucunu bozabilir, bir de
        "Canavar kim?" tahmini yapar (doğruysa +2 puan).
      </p>
      <p>
        <b>Soytarı</b> (7+ kişide): tek hedefi en az 4 oyla atılmak. Öyle atılırsa tek başına kazanır.
      </p>
      <p>
        <b>Puan:</b> Kazanan takım +3, hayatta kalan +1, Soytarı zaferi +5. Oda açık kaldıkça puanlar birikir.
      </p>
      <p>
        <b>Uzun mod:</b> İlk gece de saldırı olur ama ilk saldırı (Canavarın ya da casusun ısırığı) yalnızca yaralar (🩹);
        yaralı biri tekrar saldırıya uğrarsa ölür. Doktor yaralıyı koruyarak iyileştirir.
      </p>
      <p>
        <b>Zor mod:</b> İpuçları belirsizleşir ("üç kişiden biri hain", "ikisinden biri masum") ve büyüteç daha sık
        yanılır.
      </p>
      <p>
        <b>Kazanma:</b> Masumlar bütün casusları ve canavarı atınca; Casuslar sayıca masumlara eşitlenince; Canavar
        yeterince az kişi kalana kadar (4–6 kişide 2, 7–8 kişide 3) hayatta kalınca kazanır.
      </p>
    </section>
  );
}
