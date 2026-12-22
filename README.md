# Malikâne

4–8 kişilik, yüz yüze oynanan, hafif ürpertici ve komik bir sosyal çıkarım oyunu. Herkes kendi telefonundan tarayıcıyla girer; konuşma ve blöf masada yapılır.

## Çalıştırma

```bash
npm install
npm run dev        # sunucu (3001) + web (5173)
```

- Bilgisayarda: http://localhost:5173
- Aynı Wi-Fi'deki telefonlardan: Vite'nin yazdığı `Network:` adresi (ör. http://192.168.1.20:5173)

Üretim sürümü:

```bash
npm run build      # dist/ klasörünü üretir
npm start          # sunucu hem oyunu hem siteyi 3001'den sunar
```

## Oyun ayarları (lobide ev sahibi seçer)

- **Senaryo:** Malikâne, Gece Treni, Kayak Oteli, Sisli Gemi, Yaz Kampı, Hayalet Okul, Terk Edilmiş Lunapark, Uzay İstasyonu, Gece Müzesi. Her birinin kendi olayları, ipucu mekânları ve ortam sesi var.
- **Roller:** Misafir, Casus, Canavar, Dedektif, Doktor; 6+ kişide Bekçi, 7+ kişide Soytarı (en az 4 oyla atılırsa tek başına kazanır).
- **Gece olayları:** Rastgele elektrik kesintisi, dolunay, fırtına, uykusuzluk. Gece ve oylama öncesi küçük ritüeller.
- **Puan:** Aynı odada oyunlar arası puan birikir (kazanan +3, hayatta kalan +1, Soytarı +5, doğru hayalet tahmini +2).
- **Sesli anlatıcı:** Tarayıcının konuşma özelliği; varsayılan olarak sadece ev sahibinin telefonunda açık (🗣️ düğmesi).

## Yayın notu (ücretsiz barındırma)
Ön yüz Vercel'de, sunucu Render ücretsiz planda. Render 15 dk kullanılmazsa uyur; `.github/workflows/keepalive.yml` 10 dakikada bir `/health` adresine istek atarak uyanık tutar.
- **Uzunluk:** Kısa (saldırı direkt öldürür, Canavar gece atlayarak saldırır) / Uzun (ilk saldırı yaralar, ikincisi öldürür; Canavar her gece saldırır, ilk gece dahil). Casus her gece susturur (kendini de seçebilir ya da kimseyi susturmayabilir) ya da Canavar gibi ısırır. Varsayılan: Uzun.
- **Zorluk:** Normal / Zor (belirsiz ipuçları, sık yanılan büyüteç). Varsayılan: Zor.
- **Gündüz görevi:** Açık / Kapalı. Sabahtan sonra rastgele 2 kişi gizlice karar verir. Üç senaryo karışık sırayla gelir (`shared/missions.ts`): Sigorta Odası (aynı kablo: ikisine ek ipucu; farklı kablo ya da sabotaj: ikisi ipucu alamaz), Yanmış Mektup (herkese okunan bilgi; sabotajda yalan), Kayıp Anahtarlar (iki anahtar masada: o gece susturma yok; tek saklayan ek ipucu alır; sabotaj başka bir masumun ipucunu bozar). Masumlar dahil herkes sabote edebilir; sabotaj oyun sonuna kadar açıklanmaz. Varsayılan: Açık.
- **Örtü rolü ve vasiyet:** Casus ve Canavar oyunda olan bir iyi rolü örtü olarak alır ve her sabah buna uygun hazır bir sahte bilgi görür. Herkes vasiyet yazabilir; ölünce okunur. Roller oyun sonuna kadar gizli kalır.
- **Oyun sonu zaman çizelgesi:** Her gece, görev ve oylamada kim ne yaptı, roller açık şekilde gösterilir.

## Test araçları

- `npm run simulate -- 30 0`: sunucu açıkken botlarla 30 tam oyun oynatır (0 = 4–8 kişi karışık). Takılma, rol sızıntısı ve doldurulmamış metin kontrol eder. `LEN=kisa DIFF=normal` ortam değişkenleriyle mod seçilir.
- `npm run bots -- KOD 5`: tarayıcıda açtığın odaya 5 bot ekler; tek başına arayüzü denemek için.

## Yapı

- `server/game.ts`: oyun kuralları ve durum (tek doğruluk kaynağı; her oyuncuya sadece görmesi gereken bilgi gider)
- `server/content.ts`: tüm metinler (senaryo paketleri, ipuçları, meydan okumalar). Yeni içerik eklemek için burayı düzenle. Ekler için `{yer:de}`, `{A:in}` gibi yazılır; `server/turkish.ts` ses uyumunu otomatik yapar ("Mutfakta", "Ayşe'nin")
- `src/sound.ts`: tüm ses efektleri ve senaryo ortam sesleri (dosya yok, tarayıcıda üretiliyor)
- `server/index.ts`: Socket.IO + oda yönetimi
- `shared/`: ortak tipler ve rol tanımları
- `src/`: React arayüzü
