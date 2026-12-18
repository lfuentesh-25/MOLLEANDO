export type Rarity = 'Común' | 'Especial' | 'Raro' | 'Épico' | 'Legendario';
export type League = 'Oro' | 'Plata' | 'Cobre' | 'Nuevo establecimiento';

export interface Place {
  id: string;
  name: string;
  category: 'Histórico' | 'Playa' | 'Malecón' | 'Alrededores';
  shortDesc: string;
  history: string;
  location: string;
  photogenic: boolean;
  xp: number;
  x: number; // % on illustrated map
  y: number; // % on illustrated map
  medalId?: string;
}

export interface Business {
  id: string;
  name: string;
  category: 'Gastronomía' | 'Cafetería' | 'Bodega / Barrio' | 'Hospedaje' | 'Artesanía';
  zone: string;
  hours: string;
  description: string;
  products: string[];
  promoInfo?: string;
  ratingAvg: number;    // 0-5 (50%)
  attentionAvg: number; // 0-5 (30%)
  verifiedVisits: number; // max 30/season (20%)
  reviewsCount: number;
  x: number;
  y: number;
  isExample: true;
}

export interface Character {
  id: string;
  name: string;
  role: string;
  rarity: Rarity;
  unlockHint: string;
  emoji: string;
  color: string;
}

export interface Medal {
  id: string;
  name: string;
  description: string;
  xpBonus: number;
  requirementCount: number;
  type: 'places' | 'history' | 'photo' | 'business' | 'streak';
}

export interface CityLayerPoint {
  id: string;
  type: 'riesgo' | 'reciclaje';
  label: string;
  detail: string;
  x: number;
  y: number;
}

export const PLACES: Place[] = [
  {
    id: 'castillo-forga',
    name: 'Castillo Forga',
    category: 'Histórico',
    shortDesc: 'Monumento Histórico Nacional sobre un peñón entre la segunda y tercera playa.',
    history:
      'Construido entre 1908 y 1910 por encargo de José Miguel Forga Selinger (diseño de Gerardo Cornejo Iriarte). Conocido como la "Casa Blanca", combina estilos neogótico, neoclásico y morisco, y fue declarado Monumento Histórico Nacional en 1987.',
    location: 'Promontorio rocoso, entre 2.ª y 3.ª playa de Mollendo',
    photogenic: true,
    xp: 120,
    x: 68,
    y: 28,
    medalId: 'guardian-historia',
  },
  {
    id: 'malecon-ratti',
    name: 'Malecón Ratti',
    category: 'Malecón',
    shortDesc: 'Mirador costero tradicional con vista al océano Pacífico y al puente de fierro.',
    history:
      'Debe su nombre a don Andrea Ratti, comerciante italiano de principios del siglo XX. En 1979 se inauguró allí un monumento conmemorativo por el centenario de la Guerra del Pacífico. Hoy ofrece miradores panorámicos al mar y casonas tradicionales.',
    location: 'Zona baja costera de Mollendo, cerca al muelle histórico',
    photogenic: true,
    xp: 100,
    x: 52,
    y: 44,
    medalId: 'fotografo-costero',
  },
  {
    id: 'plaza-grau',
    name: 'Plaza Grau',
    category: 'Histórico',
    shortDesc: 'Núcleo fundacional más antiguo de Mollendo (trazada en 1871).',
    history:
      'Originalmente llamada Plaza Principal o de Armas, fue trazada a fines de 1871 durante la expansión ferroviaria. Tras el incendio de 1912 fue reconstruida en estilo neoclásico y en 1937 recibió el monumento al Almirante Miguel Grau.',
    location: 'Centro urbano de Mollendo, junto a la Municipalidad Provincial de Islay',
    photogenic: true,
    xp: 100,
    x: 34,
    y: 52,
    medalId: 'primeros-pasos',
  },
  {
    id: 'playa-catarindo',
    name: 'Playa Catarindo',
    category: 'Playa',
    shortDesc: 'Caleta de aguas mansas y cristalinas protegida de fuertes oleajes.',
    history:
      'Su nombre proviene de voces quechuas ("Cata" e "Indo"). Conocida por relatos de antiguos navegantes y por albergar en sus inmediaciones investigación hidrobiológica de la UNSA. Ideal para nadar y disfrutar gastronomía marina.',
    location: 'A aprox. 2 km al norte del centro urbano de Mollendo',
    photogenic: true,
    xp: 110,
    x: 24,
    y: 22,
    medalId: 'explorador-mollendo',
  },
  {
    id: 'lagunas-mejia',
    name: 'Santuario Nacional Lagunas de Mejía',
    category: 'Alrededores',
    shortDesc: 'Atractivo de los alrededores de Mollendo (15–19 km al sureste): humedal costero protegido.',
    history:
      'Ubicado entre los distritos de Mejía y Deán Valdivia (a 20–30 min de Mollendo). Refugio vital de aves migratorias y residentes en la costa sur del Perú.',
    location: 'Alrededores de Mollendo · Km 32.4 vía costera (Islay)',
    photogenic: true,
    xp: 150,
    x: 82,
    y: 78,
  },
];

export const INITIAL_BUSINESSES: Business[] = [
  {
    id: 'neg-1',
    name: 'Cevichería El Puerto (Ejemplo)',
    category: 'Gastronomía',
    zone: 'Barrio Alto · Calle Comercio',
    hours: 'Mar–Dom 11:00 – 17:00',
    description: 'Ceviche fresco y chicharrón de pota en barrio tradicional fuera de la zona de playa.',
    products: ['Ceviche clásico', 'Dúo marino', 'Chicha morada'],
    promoInfo: 'Menú marino familiar los fines de semana (informativo).',
    ratingAvg: 4.8,
    attentionAvg: 4.7,
    verifiedVisits: 28,
    reviewsCount: 42,
    x: 42,
    y: 66,
    isExample: true,
  },
  {
    id: 'neg-2',
    name: 'Carrito Salchipapero Don Lucho (Ejemplo)',
    category: 'Bodega / Barrio',
    zone: 'Cercado · Plaza Grau',
    hours: 'Lun–Dom 18:00 – 23:30',
    description: 'Tradición nocturna de barrio con más de 10 años atendiendo a vecinos y visitantes.',
    products: ['Salchipapa especial', 'Anticuchos', 'Emoliente tibio'],
    promoInfo: 'Emoliente gratis con tu cena los jueves (informativo).',
    ratingAvg: 4.5,
    attentionAvg: 4.4,
    verifiedVisits: 24,
    reviewsCount: 29,
    x: 28,
    y: 60,
    isExample: true,
  },
  {
    id: 'neg-3',
    name: 'Café Mirador Ratti (Ejemplo)',
    category: 'Cafetería',
    zone: 'Malecón Ratti',
    hours: 'Lun–Dom 08:30 – 21:00',
    description: 'Café de altura arequipeño y postres artesanales frente al atardecer mollendino.',
    products: ['Espresso arequipeño', 'Queso helado', 'Empanada artesanal'],
    ratingAvg: 4.1,
    attentionAvg: 4.0,
    verifiedVisits: 18,
    reviewsCount: 16,
    x: 56,
    y: 38,
    isExample: true,
  },
  {
    id: 'neg-4',
    name: 'Bodega La Esquina (Ejemplo)',
    category: 'Bodega / Barrio',
    zone: 'Alto Inclán · Mollendo',
    hours: 'Lun–Dom 07:00 – 22:00',
    description: 'Bodega recién incorporada a MOLLEANDO con bebidas frías, snacks y recargas.',
    products: ['Agua y refrescos', 'Snacks locales', 'Artículos de playa'],
    ratingAvg: 4.6,
    attentionAvg: 4.5,
    verifiedVisits: 6,
    reviewsCount: 5,
    x: 45,
    y: 78,
    isExample: true,
  },
];

export const CHARACTERS: Character[] = [
  {
    id: 'cangrejo',
    name: 'Cangrejo aventurero',
    role: 'Playas y exploración costera',
    rarity: 'Común',
    unlockHint: 'Visita tu primer atractivo en Mollendo',
    emoji: '🦀',
    color: '#CFA78C',
  },
  {
    id: 'tortuga',
    name: 'Tortuga marina',
    role: 'Naturaleza y mar limpio',
    rarity: 'Especial',
    unlockHint: 'Visita Playa Catarindo o Lagunas de Mejía',
    emoji: '🐢',
    color: '#75CABC',
  },
  {
    id: 'pulpo',
    name: 'Pulpo gastronómico',
    role: 'Sabores locales y barrios',
    rarity: 'Raro',
    unlockHint: 'Valida 2 visitas en negocios locales',
    emoji: '🐙',
    color: '#E6A069',
  },
  {
    id: 'chollonco-exp',
    name: 'Chollonco explorador',
    role: 'Guía oficial de Mollendo',
    rarity: 'Épico',
    unlockHint: 'Completa 3 lugares históricos',
    emoji: '🐤',
    color: '#3CCABC',
  },
  {
    id: 'chollonco-dorado',
    name: 'Chollonco dorado',
    role: 'Maestro del Pasaporte Digital',
    rarity: 'Legendario',
    unlockHint: 'Completa los 5 lugares del recorrido',
    emoji: '👑',
    color: '#F2C46D',
  },
];

export const MEDALS: Medal[] = [
  { id: 'primeros-pasos', name: 'Primeros pasos', description: 'Descubre 1 atractivo de Mollendo', xpBonus: 50, requirementCount: 1, type: 'places' },
  { id: 'explorador-mollendo', name: 'Explorador de Mollendo', description: 'Descubre 3 atractivos', xpBonus: 120, requirementCount: 3, type: 'places' },
  { id: 'guardian-historia', name: 'Guardián de la historia', description: 'Consulta 2 sitios históricos', xpBonus: 100, requirementCount: 2, type: 'history' },
  { id: 'fotografo-costero', name: 'Fotógrafo costero', description: 'Visita 3 lugares fotogénicos', xpBonus: 100, requirementCount: 3, type: 'photo' },
  { id: 'amigo-mollendo', name: 'Amigo de Mollendo', description: 'Valida 2 negocios locales', xpBonus: 110, requirementCount: 2, type: 'business' },
  { id: 'explorador-constante', name: 'Explorador constante', description: 'Mantén racha de 3 días', xpBonus: 90, requirementCount: 3, type: 'streak' },
  { id: 'gran-aventurero', name: 'Gran aventurero', description: 'Completa todos los atractivos', xpBonus: 200, requirementCount: 5, type: 'places' },
];

export const CITY_LAYERS: CityLayerPoint[] = [
  { id: 'riesgo-1', type: 'riesgo', label: 'Acantilado sin baranda (ej.)', detail: 'Zona de precaución costera reportada (capa informativa)', x: 75, y: 36 },
  { id: 'rec-1', type: 'reciclaje', label: 'Punto limpio Malecón', detail: 'Contenedor de reciclaje y residuos sólidos', x: 48, y: 48 },
  { id: 'rec-2', type: 'reciclaje', label: 'Punto limpio Plaza Grau', detail: 'Estación de reciclaje céntrica', x: 38, y: 55 },
];

export function computeLeagueScore(b: Business): { score: number; league: League } {
  if (b.reviewsCount < 10) {
    return {
      score: Math.round((b.ratingAvg / 5) * 50 + (b.attentionAvg / 5) * 30 + (Math.min(b.verifiedVisits, 30) / 30) * 20),
      league: 'Nuevo establecimiento',
    };
  }
  const score = Math.round(
    (b.ratingAvg / 5) * 50 +
    (b.attentionAvg / 5) * 30 +
    (Math.min(b.verifiedVisits, 30) / 30) * 20
  );
  let league: League = 'Cobre';
  if (score >= 90) league = 'Oro';
  else if (score >= 75) league = 'Plata';
  return { score, league };
}
