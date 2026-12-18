// Senaryoların istemcide de gösterilen kısa bilgileri.
export type ScenarioId = 'malikane' | 'tren' | 'otel' | 'gemi' | 'kamp';

export interface ScenarioMeta {
  id: ScenarioId;
  name: string;
  emoji: string;
  tagline: string;
  intro: string;
}

export const SCENARIOS: ScenarioMeta[] = [
  {
    id: 'malikane',
    name: 'Malikâne',
    emoji: '🏚️',
    tagline: 'Yağmurlu gece, ıssız konak',
    intro: 'Fırtınalı bir gecede eski bir malikânede mahsur kaldınız. Kapı arkanızdan gıcırdayarak kapandı.',
  },
  {
    id: 'tren',
    name: 'Gece Treni',
    emoji: '🚂',
    tagline: 'Karlı dağlar, duran ekspres',
    intro: 'Gece ekspresi karlı bir geçitte durdu. Önümüzdeki köprü çökmüş. Sabaha kadar kimse inemiyor.',
  },
  {
    id: 'otel',
    name: 'Kayak Oteli',
    emoji: '🏔️',
    tagline: 'Çığ, kapanan yollar, sıcak çikolata',
    intro: 'Çığ yolu kapattı, teleferik durdu. Otelde sadece siz, bir şömine ve tuhaf bir resepsiyon zili kaldı.',
  },
  {
    id: 'gemi',
    name: 'Sisli Gemi',
    emoji: '🚢',
    tagline: 'Okyanus, sis, bozuk telsiz',
    intro: 'Yolcu gemisi yoğun bir sise girdi. Telsiz sadece hışırdıyor, kaptan da kamarasından çıkmıyor.',
  },
  {
    id: 'kamp',
    name: 'Yaz Kampı',
    emoji: '🏕️',
    tagline: 'Göl kenarı, kamp ateşi, kayıp lider',
    intro: 'Göl kenarındaki izci kampında kamp lideri ortadan kayboldu. Telefonlar çekmiyor, ormandan sesler geliyor.',
  },
];

export const scenarioMeta = (id: ScenarioId) => SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0];
