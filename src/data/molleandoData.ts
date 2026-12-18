export type Rarity = 'Común' | 'Especial' | 'Raro' | 'Épico' | 'Legendario';
export type League = 'Oro' | 'Plata' | 'Cobre' | 'Nuevo establecimiento';

export type BusinessCategory =
  | 'Restaurante'
  | 'Hotel / Hospedaje'
  | 'Ferretería'
  | 'Farmacia'
  | 'Cafetería'
  | 'Bodega / Barrio';

export interface MenuItem {
  name: string;
  price: string;
}

export interface Place {
  id: string;
  name: string;
  category: 'Zona Histórica' | 'Playa' | 'Malecón' | 'Alrededores';
  shortDesc: string;
  history: string;
  location: string;
  photogenic: boolean;
  xp: number;
  lat: number;
  lng: number;
  medalId?: string;
}

export interface Business {
  id: string;
  name: string;
  category: BusinessCategory;
  address: string;
  zone: string;
  hours: string;
  description: string;
  menu: MenuItem[];
  promoInfo?: string;
  hasParking: boolean;
  capacity: number;
  hasWifi: boolean;
  hasCardPayment: boolean;
  hasAccessibility: boolean;
  ratingAvg: number;    // 0-5 (50%)
  attentionAvg: number; // 0-5 (30%)
  verifiedVisits: number; // max 30/season (20%)
  reviewsCount: number;
  lat: number;
  lng: number;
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
  lat: number;
  lng: number;
}

export const PLACES: Place[] = [
  {
    id: 'castillo-forga',
    name: 'Castillo Forga',
    category: 'Zona Histórica',
    shortDesc: 'Monumento Histórico Nacional sobre un peñón entre la segunda y tercera playa.',
    history:
      'Construido entre 1908 y 1910 por encargo de José Miguel Forga Selinger (diseño de Gerardo Cornejo Iriarte). Conocido como la "Casa Blanca", combina estilos neogótico, neoclásico y morisco, y fue declarado Monumento Histórico Nacional en 1987.',
    location: 'Promontorio rocoso, entre 2.ª y 3.ª playa de Mollendo',
    photogenic: true,
    xp: 120,
    lat: -17.0285,
    lng: -72.0125,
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
    lat: -17.0242,
    lng: -72.0156,
    medalId: 'fotografo-costero',
  },
  {
    id: 'plaza-grau',
    name: 'Plaza Grau',
    category: 'Zona Histórica',
    shortDesc: 'Núcleo fundacional más antiguo de Mollendo (trazada en 1871).',
    history:
      'Originalmente llamada Plaza Principal o de Armas, fue trazada a fines de 1871 durante la expansión ferroviaria. Tras el incendio de 1912 fue reconstruida en estilo neoclásico y en 1937 recibió el monumento al Almirante Miguel Grau.',
    location: 'Centro urbano de Mollendo, junto a la Municipalidad Provincial de Islay',
    photogenic: true,
    xp: 100,
    lat: -17.0226,
    lng: -72.0140,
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
    lat: -17.0115,
    lng: -72.0235,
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
    lat: -17.1360,
    lng: -71.8940,
  },
];

export const INITIAL_BUSINESSES: Business[] = [
  {
    id: 'neg-1',
    name: 'Cevichería El Puerto (Ejemplo)',
    category: 'Restaurante',
    address: 'Calle Comercio 245, Mollendo',
    zone: 'Cercado · Barrio Tradicional',
    hours: 'Mar–Dom 11:00 – 17:00',
    description: 'Ceviche fresco y chicharrón de pota en barrio tradicional fuera de la zona de playa.',
    menu: [
      { name: 'Ceviche clásico mollendino', price: 'S/ 28' },
      { name: 'Dúo marino + chicharrón', price: 'S/ 35' },
      { name: 'Jarra de chicha morada', price: 'S/ 12' },
    ],
    promoInfo: 'Menú marino familiar los fines de semana (informativo).',
    hasParking: false,
    capacity: 45,
    hasWifi: true,
    hasCardPayment: true,
    hasAccessibility: true,
    ratingAvg: 4.8,
    attentionAvg: 4.7,
    verifiedVisits: 28,
    reviewsCount: 42,
    lat: -17.0238,
    lng: -72.0124,
    isExample: true,
  },
  {
    id: 'neg-2',
    name: 'Hotel Vista al Mar (Ejemplo)',
    category: 'Hotel / Hospedaje',
    address: 'Av. Mariscal Castilla 410, Mollendo',
    zone: 'Zona Costera · Cercado',
    hours: 'Abierto 24 horas',
    description: 'Habitaciones familiares con vista al Pacífico, desayuno regional y cochera privada.',
    menu: [
      { name: 'Habitación doble vista al mar', price: 'S/ 140 / noche' },
      { name: 'Habitación familiar (4 pers.)', price: 'S/ 210 / noche' },
      { name: 'Desayuno mollendino incluido', price: 'Incluido' },
    ],
    promoInfo: 'Tarifa especial de temporada baja marzo–noviembre (informativo).',
    hasParking: true,
    capacity: 80,
    hasWifi: true,
    hasCardPayment: true,
    hasAccessibility: true,
    ratingAvg: 4.7,
    attentionAvg: 4.8,
    verifiedVisits: 26,
    reviewsCount: 35,
    lat: -17.0258,
    lng: -72.0145,
    isExample: true,
  },
  {
    id: 'neg-3',
    name: 'Ferretería El Constructor Islay (Ejemplo)',
    category: 'Ferretería',
    address: 'Av. Arequipa 518, Mollendo',
    zone: 'Barrio Alto',
    hours: 'Lun–Sáb 08:00 – 19:00',
    description: 'Herramientas, pintura marina anticorrosiva, gasfitería y materiales para el hogar.',
    menu: [
      { name: 'Pintura esmalte anticorrosivo 1 gal', price: 'S/ 62' },
      { name: 'Juego de destornilladores x6', price: 'S/ 34' },
      { name: 'Cemento y agregados por bolsa', price: 'S/ 29' },
    ],
    hasParking: true,
    capacity: 15,
    hasWifi: false,
    hasCardPayment: true,
    hasAccessibility: false,
    ratingAvg: 4.3,
    attentionAvg: 4.2,
    verifiedVisits: 19,
    reviewsCount: 18,
    lat: -17.0209,
    lng: -72.0108,
    isExample: true,
  },
  {
    id: 'neg-4',
    name: 'Botica Salud Costera (Ejemplo)',
    category: 'Farmacia',
    address: 'Calle Deán Valdivia 182, Mollendo',
    zone: 'Centro · Plaza Grau',
    hours: 'Lun–Dom 07:30 – 22:30',
    description: 'Medicamentos, bloqueadores solares, primeros auxilios y atención farmacéutica rápida.',
    menu: [
      { name: 'Bloqueador solar FPS 50+', price: 'S/ 45' },
      { name: 'Botiquín básico de viaje', price: 'S/ 24' },
      { name: 'Suero rehidratante', price: 'S/ 8' },
    ],
    hasParking: false,
    capacity: 12,
    hasWifi: false,
    hasCardPayment: true,
    hasAccessibility: true,
    ratingAvg: 4.6,
    attentionAvg: 4.7,
    verifiedVisits: 22,
    reviewsCount: 24,
    lat: -17.0221,
    lng: -72.0135,
    isExample: true,
  },
  {
    id: 'neg-5',
    name: 'Carrito Salchipapero Don Lucho (Ejemplo)',
    category: 'Bodega / Barrio',
    address: 'Esquina Plaza Grau, Mollendo',
    zone: 'Cercado · Plaza Grau',
    hours: 'Lun–Dom 18:00 – 23:30',
    description: 'Tradición nocturna de barrio con más de 10 años atendiendo a vecinos y visitantes.',
    menu: [
      { name: 'Salchipapa especial mollendina', price: 'S/ 14' },
      { name: 'Anticuchos con papa dorada', price: 'S/ 18' },
      { name: 'Vaso de emoliente tibio', price: 'S/ 3' },
    ],
    hasParking: false,
    capacity: 10,
    hasWifi: false,
    hasCardPayment: true,
    hasAccessibility: false,
    ratingAvg: 4.5,
    attentionAvg: 4.4,
    verifiedVisits: 24,
    reviewsCount: 29,
    lat: -17.0231,
    lng: -72.0147,
    isExample: true,
  },
  {
    id: 'neg-6',
    name: 'Café Mirador Ratti (Ejemplo)',
    category: 'Cafetería',
    address: 'Malecón Ratti 104, Mollendo',
    zone: 'Malecón Ratti',
    hours: 'Lun–Dom 08:30 – 21:00',
    description: 'Café de altura arequipeño y postres artesanales frente al atardecer mollendino.',
    menu: [
      { name: 'Espresso arequipeño', price: 'S/ 9' },
      { name: 'Queso helado artesanal', price: 'S/ 12' },
      { name: 'Empanada de lomo', price: 'S/ 10' },
    ],
    hasParking: false,
    capacity: 28,
    hasWifi: true,
    hasCardPayment: true,
    hasAccessibility: true,
    ratingAvg: 4.1,
    attentionAvg: 4.0,
    verifiedVisits: 16,
    reviewsCount: 15,
    lat: -17.0247,
    lng: -72.0151,
    isExample: true,
  },
  {
    id: 'neg-7',
    name: 'Hospedaje Brisas del Sur (Ejemplo)',
    category: 'Hotel / Hospedaje',
    address: 'Calle Blondell 320, Mollendo',
    zone: 'Alto Inclán',
    hours: 'Abierto 24 horas',
    description: 'Hospedaje recién incorporado a MOLLEANDO con cochera amplia y patio familiar.',
    menu: [
      { name: 'Habitación simple', price: 'S/ 75 / noche' },
      { name: 'Habitación matrimonial', price: 'S/ 105 / noche' },
    ],
    hasParking: true,
    capacity: 30,
    hasWifi: true,
    hasCardPayment: false,
    hasAccessibility: false,
    ratingAvg: 4.6,
    attentionAvg: 4.5,
    verifiedVisits: 6,
    reviewsCount: 5,
    lat: -17.0215,
    lng: -72.0114,
    isExample: true,
  },
];

export const CHARACTERS: Character[] = [
  { id: 'cangrejo', name: 'Cangrejo aventurero', role: 'Playas y exploración costera', rarity: 'Común', unlockHint: 'Visita tu primer atractivo', emoji: '🦀', color: '#CFA78C' },
  { id: 'tortuga', name: 'Tortuga marina', role: 'Naturaleza y mar limpio', rarity: 'Especial', unlockHint: 'Visita Playa Catarindo o Mejía', emoji: '🐢', color: '#75CABC' },
  { id: 'pulpo', name: 'Pulpo gastronómico', role: 'Sabores locales y barrios', rarity: 'Raro', unlockHint: 'Valida 2 negocios locales', emoji: '🐙', color: '#E6A069' },
  { id: 'chollonco-exp', name: 'Chollonco explorador', role: 'Guía oficial de Mollendo', rarity: 'Épico', unlockHint: 'Completa 2 zonas históricas', emoji: '🐤', color: '#3CCABC' },
  { id: 'chollonco-dorado', name: 'Chollonco dorado', role: 'Maestro del Pasaporte Digital', rarity: 'Legendario', unlockHint: 'Completa los 5 lugares', emoji: '👑', color: '#F2C46D' },
];

export const MEDALS: Medal[] = [
  { id: 'primeros-pasos', name: 'Primeros pasos', description: 'Descubre 1 atractivo de Mollendo', xpBonus: 50, requirementCount: 1, type: 'places' },
  { id: 'explorador-mollendo', name: 'Explorador de Mollendo', description: 'Descubre 3 atractivos', xpBonus: 120, requirementCount: 3, type: 'places' },
  { id: 'guardian-historia', name: 'Guardián de la historia', description: 'Consulta 2 zonas históricas', xpBonus: 100, requirementCount: 2, type: 'history' },
  { id: 'fotografo-costero', name: 'Fotógrafo costero', description: 'Visita 3 lugares fotogénicos', xpBonus: 100, requirementCount: 3, type: 'photo' },
  { id: 'amigo-mollendo', name: 'Amigo de Mollendo', description: 'Valida 2 negocios locales', xpBonus: 110, requirementCount: 2, type: 'business' },
  { id: 'explorador-constante', name: 'Explorador constante', description: 'Mantén racha de 1 día o más', xpBonus: 90, requirementCount: 1, type: 'streak' },
  { id: 'gran-aventurero', name: 'Gran aventurero', description: 'Completa todos los atractivos', xpBonus: 200, requirementCount: 5, type: 'places' },
];

export const CITY_LAYERS: CityLayerPoint[] = [
  { id: 'riesgo-1', type: 'riesgo', label: 'Acantilado sin baranda (ej.)', detail: 'Zona de precaución costera reportada (capa informativa)', lat: -17.0268, lng: -72.0149 },
  { id: 'rec-1', type: 'reciclaje', label: 'Punto limpio Malecón', detail: 'Contenedor de reciclaje y residuos sólidos', lat: -17.0246, lng: -72.0151 },
  { id: 'rec-2', type: 'reciclaje', label: 'Punto limpio Plaza Grau', detail: 'Estación de reciclaje céntrica', lat: -17.0228, lng: -72.0138 },
];

export function computeLeagueScore(b: Business): { score: number; league: League } {
  const score = Math.round(
    (b.ratingAvg / 5) * 50 +
    (b.attentionAvg / 5) * 30 +
    (Math.min(b.verifiedVisits, 30) / 30) * 20
  );
  if (b.reviewsCount < 10) {
    return { score, league: 'Nuevo establecimiento' };
  }
  let league: League = 'Cobre';
  if (score >= 90) league = 'Oro';
  else if (score >= 75) league = 'Plata';
  return { score, league };
}
