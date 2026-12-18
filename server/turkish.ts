// Türkçe ek uyumu: "{yer:de}" → "Mutfakta", "{A:in}" → "Ayşe'nin".

const VOWELS = 'aeıioöuüâîû';
const HARD = 'çfhkpsşt'; // fıstıkçı şahap
const NORMALIZE: Record<string, string> = { â: 'a', î: 'i', û: 'u' };

export type Suffix = 'in' | 'de' | 'den' | 'e' | 'i' | 'le';

export function addSuffix(word: string, kind: Suffix, opts: { proper: boolean }): string {
  const letters = word.toLocaleLowerCase('tr').replace(/[^a-zçğıöşüâîû]/g, '');
  if (!letters) return word;
  const last = letters[letters.length - 1];
  const endsVowel = VOWELS.includes(last);
  let v = 'e';
  for (let i = letters.length - 1; i >= 0; i--) {
    if (VOWELS.includes(letters[i])) {
      v = NORMALIZE[letters[i]] ?? letters[i];
      break;
    }
  }
  const back = 'aıou'.includes(v);
  const round = 'oöuü'.includes(v);
  const two = back ? 'a' : 'e';
  const four = back ? (round ? 'u' : 'ı') : round ? 'ü' : 'i';
  const hard = HARD.includes(last);
  // "Kayak dolabı", "Bilardo odası" gibi tamlamalarda ek "n" ile bağlanır
  const possessive = !opts.proper && /\s/.test(word.trim()) && 'ıiuü'.includes(last);

  let s: string;
  switch (kind) {
    case 'in':
      s = endsVowel ? `n${four}n` : `${four}n`;
      break;
    case 'de':
      s = possessive ? `nd${two}` : `${hard ? 't' : 'd'}${two}`;
      break;
    case 'den':
      s = possessive ? `nd${two}n` : `${hard ? 't' : 'd'}${two}n`;
      break;
    case 'e':
      s = possessive ? `n${two}` : endsVowel ? `y${two}` : two;
      break;
    case 'i':
      s = possessive ? `n${four}` : endsVowel ? `y${four}` : four;
      break;
    case 'le':
      s = endsVowel ? `yl${two}` : `l${two}`;
      break;
  }
  return word + (opts.proper ? "'" : '') + s;
}

/** Oyuncu adı olan değişkenler kesme işaretiyle eklenir */
const PROPER = new Set(['A', 'B', 'C', 'name']);

export function fill(tpl: string, vars: Record<string, string | number>): string {
  return tpl.replace(/\{(\w+)(?::(\w+))?\}/g, (_, key: string, sfx?: string) => {
    const val = vars[key];
    if (val === undefined) return `{${key}}`;
    if (!sfx) return String(val);
    return addSuffix(String(val), sfx as Suffix, { proper: PROPER.has(key) });
  });
}
