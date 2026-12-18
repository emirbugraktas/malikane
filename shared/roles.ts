import type { Role, Winner } from './types';

export interface RoleInfo {
  name: string;
  emoji: string;
  team: 'iyi' | 'casus' | 'canavar';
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
      'Diğer casusları tanırsın (varsa). Her gece birini susturursun: ertesi gün tartışmada konuşamaz. Sana sahte ipucu verilir, blöf için kullan. Sayınız masumlara eşitlenirse kazanırsınız.',
  },
  canavar: {
    name: 'Canavar',
    emoji: '👹',
    team: 'canavar',
    short: 'Karanlığın aç sırrı',
    description:
      'Kimse seni tanımıyor, casuslar bile. Her gece birine saldırırsın. Uzun modda ilk gece sadece birini koklarsın, ilk saldırın da yalnızca yaralar: yaralı biri ikinci kez saldırıya uğrarsa ölür. Sana sahte ipucu verilir. Yeterince az kişi kalana kadar hayatta kalırsan tek başına kazanırsın.',
  },
  dedektif: {
    name: 'Dedektif',
    emoji: '🔎',
    team: 'iyi',
    short: 'Büyüteci elinde, kafası karışık',
    description:
      'Her gece bir kişiyi incelersin: "temiz" ya da "şüpheli" sonucu alırsın. Dikkat: büyütecin bazen yanılır (normalde 5\'te 1, zor modda 10\'da 3). Masumlarla birlikte kazanırsın.',
  },
  doktor: {
    name: 'Doktor',
    emoji: '🩺',
    team: 'iyi',
    short: 'Elinde çorba, cebinde yara bandı',
    description:
      'Her gece bir kişiyi (kendin dahil) korursun; Canavar onu yakalayamaz. Koruduğun kişi yaralıysa iyileşir. Aynı kişiyi iki gece üst üste koruyamazsın. Masumlarla birlikte kazanırsın.',
  },
};

export const WINNER_TITLE: Record<Winner, string> = {
  iyi: 'Masumlar kazandı!',
  casus: 'Casuslar kazandı!',
  canavar: 'Canavar kazandı!',
};

/** Canavar, hayatta bu kadar (veya daha az) kişi kaldığında tek başına kazanır */
export function monsterWinAt(startCount: number): number {
  return startCount >= 7 ? 3 : 2;
}

export function isBad(role: Role | null | undefined): boolean {
  return role === 'casus' || role === 'canavar';
}

/** Oyuncu sayısına göre rol dağılımı */
export function roleSetFor(count: number): Role[] {
  // 4 kişide Casus yok: tek kötü Canavar. 8 kişide ikinci Casus gelir.
  const base: Role[] = count <= 4 ? ['canavar', 'dedektif', 'doktor'] : ['casus', 'canavar', 'dedektif', 'doktor'];
  if (count >= 8) base.push('casus');
  while (base.length < count) base.push('misafir');
  return base;
}
