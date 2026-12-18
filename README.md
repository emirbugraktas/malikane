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

- **Senaryo:** Malikâne, Gece Treni, Kayak Oteli, Sisli Gemi, Yaz Kampı. Her birinin kendi olayları, ipucu mekânları ve ortam sesi var.
- **Uzunluk:** Kısa (saldırı direkt öldürür) / Uzun (ilk gece güvenli, ilk saldırı yaralar). Varsayılan: Uzun.
- **Zorluk:** Normal / Zor (belirsiz ipuçları, sık yanılan büyüteç). Varsayılan: Zor.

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
