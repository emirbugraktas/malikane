import type { Role, Winner } from './types';

export interface RoleInfo {
  name: string;
  emoji: string;
  team: 'iyi' | 'casus' | 'canavar' | 'soytari';
  short: string;
  description: string;
}

export const ROLES: Record<Role, RoleInfo> = {
  misafir: {
    name: 'Misafir',
    emoji: '🫖',
    team: 'iyi',
    short: 'Masum bir davetli',
    description:
      'Özel bir gücün yok ama ipuçların hep doğru. Konuş, sorgula, şüphelendiğin kişiyi oyla. Casusları ve Canavarı malikâneden at.',
  },
  casus: {
    name: 'Casus',
    emoji: '🕵️',
    team: 'casus',
    short: 'Gizli örgütün ajanı',
    description:
      'Diğer casusları tanırsın (varsa). Her gece ya birini susturursun (ertesi gün tartışmada konuşamaz; kendini de susturabilir ya da kimseyi susturmayabilirsin) ya da Canavar gibi birini ısırırsın (uzun modda ilk ısırık yaralar). Gece en fazla bir ısırık atılır. Sana sahte ipucu verilir, blöf için kullan. Sayınız masumlara eşitlenirse kazanırsınız.',
  },
  canavar: {
    name: 'Canavar',
    emoji: '👹',
    team: 'canavar',
    short: 'Karanlığın aç sırrı',
    description:
      'Kimse seni tanımıyor, casuslar bile. Her gece birine saldırırsın. Saldırın ilk seferde yalnızca yaralar (uzun mod): yaralı biri ikinci kez saldırıya uğrarsa ölür. Sana sahte ipucu verilir. Yeterince az kişi kalana kadar hayatta kalırsan tek başına kazanırsın.',
  },
  dedektif: {
    name: 'Dedektif',
    emoji: '🔎',
    team: 'iyi',
    short: 'Büyüteci elinde, kafası karışık',
    description:
      'Her gece bir kişiyi incelersin: "temiz" ya da "şüpheli" sonucu alırsın. Dikkat: büyütecin bazen yanılır (normalde 20\'de 1, zor modda 8\'de 1). Masumlarla birlikte kazanırsın.',
  },
  doktor: {
    name: 'Doktor',
    emoji: '🩺',
    team: 'iyi',
    short: 'Elinde çorba, cebinde yara bandı',
    description:
      'Her gece bir kişiyi (kendin dahil) korursun; Canavar onu yakalayamaz. Koruduğun kişi yaralıysa iyileşir. Masumlarla birlikte kazanırsın.',
  },
  bekci: {
    name: 'Bekçi',
    emoji: '🏮',
    team: 'iyi',
    short: 'Fenerli, meraklı, uykusuz',
    description:
      'Her gece birinin kapısını gözlersin. Sabah o kişiye gece kimlerin uğradığını öğrenirsin (zor modda iki isim verilir: biri gerçek, biri tuzak). Dikkat: ziyaretçi her zaman kötü biri olmaz, Doktor ve Dedektif de gezer. Masumlarla birlikte kazanırsın.',
  },
  soytari: {
    name: 'Soytarı',
    emoji: '🤡',
    team: 'soytari',
    short: 'Herkesin kendisinden şüphelenmesini ister',
    description:
      'Tek hedefin en az 4 oyla malikâneden atılmak! Öyle atılırsan oyunu tek başına kazanırsın ve herkesin canı sıkılır. Ama çok bariz davranırsan kimse oy vermez. Dikkat çek ama fazla değil. Ölürsen (saldırıyla) bir şey kazanmazsın.',
  },
};

export const WINNER_TITLE: Record<Winner, string> = {
  iyi: 'Masumlar kazandı!',
  casus: 'Casuslar kazandı!',
  canavar: 'Canavar kazandı!',
  soytari: 'Soytarı kazandı! Herkes kandırıldı.',
};

/** Canavar, hayatta bu kadar (veya daha az) kişi kaldığında tek başına kazanır */
export function monsterWinAt(startCount: number, long = true): number {
  if (!long) return startCount >= 7 ? 2 : 1; // kısa modda Canavar'ın işi daha zor
  return startCount >= 7 ? 3 : 2;
}

export function isBad(role: Role | null | undefined): boolean {
  return role === 'casus' || role === 'canavar';
}

/** Oyuncu sayısına göre rol dağılımı */
export function roleSetFor(count: number): Role[] {
  // 4: tek kötü Canavar. 5: Casus gelir. 6: Bekçi. 7: Soytarı. 8: ikinci Casus.
  const base: Role[] = ['canavar', 'dedektif', 'doktor'];
  if (count >= 5) base.push('casus');
  if (count >= 6) base.push('bekci');
  if (count >= 7) base.push('soytari');
  if (count >= 8) base.push('casus');
  while (base.length < count) base.push('misafir');
  return base;
}
