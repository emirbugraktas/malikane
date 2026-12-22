// Gündüz görevi senaryoları. Her gün biri gelir; üçü de oynanmadan aynısı tekrarlanmaz.
export type MissionId = 'sigorta' | 'mektup' | 'anahtar';

export interface MissionOption {
  id: string;
  label: string;
  /** Sabotaj: herkes seçebilir, oyun sonuna kadar açıklanmaz */
  sabotage?: boolean;
}

export interface MissionDef {
  id: MissionId;
  emoji: string;
  title: string;
  story: string;
  /** Herkesin gördüğü kurallar */
  rules: string[];
  options: MissionOption[];
}

/** Görev ekibi her zaman bu kadar kişi */
export const MISSION_TEAM_SIZE = 2;

export const MISSIONS: MissionDef[] = [
  {
    id: 'sigorta',
    emoji: '⚡',
    title: 'Sigorta Odası',
    story: 'Işıklar titriyor. İki kişi panonun iki ucunda; birbirlerini duymadan aynı kabloyu bağlamaları gerek.',
    rules: [
      'İkisi de aynı kabloyu seçerse ışıklar düzelir: ikisine de yarın sabah fazladan bir ipucu gelir.',
      'Farklı kablo seçilirse ya da biri sabote ederse pano yanar: ikisi de yarın sabah ipucu alamaz.',
      'Panonun neden yandığı söylenmez: şanssızlık da olabilir, sabotaj da.',
    ],
    options: [
      { id: 'kirmizi', label: '🔴 Kırmızı kabloyu bağla' },
      { id: 'mavi', label: '🔵 Mavi kabloyu bağla' },
      { id: 'sabotage', label: '💣 Kabloyu gizlice kes', sabotage: true },
    ],
  },
  {
    id: 'mektup',
    emoji: '📜',
    title: 'Yanmış Mektup',
    story: 'Şöminede yarısı yanmış bir mektup bulundu. İki kişi okunabilen satırları kurtarıp masaya getirecek.',
    rules: [
      'Kurtarılan satır tartışmada herkese okunur. İkisi farklı satır seçerse biri rastgele kurtulur.',
      'Biri sabote ederse mektup değiştirilir ve okunan bilgi yalan olur.',
      'Mektubun gerçek mi sahte mi olduğu söylenmez. Güvenmek size kalmış.',
    ],
    options: [
      { id: 'isim', label: '🖋️ İsimlerin geçtiği satırı kurtar' },
      { id: 'sayi', label: '🔢 Kaç kötü kaldığını yazan satırı kurtar' },
      { id: 'sabotage', label: '💣 Mektubu sahtesiyle değiştir', sabotage: true },
    ],
  },
  {
    id: 'anahtar',
    emoji: '🗝️',
    title: 'Kayıp Anahtarlar',
    story: 'İki kişi birer eski anahtar buldu. Masaya koyabilirler ya da kimseye söylemeden ceplerine atabilirler.',
    rules: [
      'İki anahtar da masaya konursa bu gece kimse susturulamaz.',
      'Anahtarını tek başına saklayan yarın sabah gizlice fazladan bir ipucu alır. İkisi de saklarsa kimse bir şey kazanmaz.',
      'Sabote eden, yarın sabah başka bir masumun ipucunu gizlice bozar.',
      'Sadece masadaki anahtar sayısı açıklanır. Eksik anahtar saklanmış da olabilir, sabotaj da.',
    ],
    options: [
      { id: 'masa', label: '🤝 Anahtarı masaya koy' },
      { id: 'sakla', label: '🤫 Anahtarı kendine sakla' },
      { id: 'sabotage', label: '💣 Anahtarı kötüye kullan', sabotage: true },
    ],
  },
];
