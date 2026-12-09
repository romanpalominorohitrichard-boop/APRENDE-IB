export type CEFRLevel = 'B1' | 'B2' | 'C1' | 'C2';

export interface WordSearchEntry {
  word: string;
  cefr: CEFRLevel;
  meaningEs: string;
  ibContext: string;
}

export interface WordSearchThemeDeck {
  id: string;
  title: string;
  cefr: CEFRLevel;
  ibTheme: string;
  description: string;
  words: WordSearchEntry[];
}

export interface GridCoord {
  row: number;
  col: number;
}

export interface PlacedWord {
  entry: WordSearchEntry;
  cells: GridCoord[];
  directionLabel: string;
}

export interface GeneratedWordSearch {
  grid: string[][];
  size: number;
  placements: PlacedWord[];
}

export const CEFR_LEVEL_META: Record<
  CEFRLevel,
  { label: string; title: string; badgeClass: string; description: string }
> = {
  B1: {
    label: 'B1',
    title: 'Intermedio (Threshold)',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    description: 'Vocabulario esencial de temas IB: bienestar, identidad, viajes y ecología.',
  },
  B2: {
    label: 'B2',
    title: 'Intermedio Alto (Vantage)',
    badgeClass: 'bg-teal-100 text-teal-900 border-teal-300',
    description: 'Léxico de argumentación, alfabetización mediática y organización social.',
  },
  C1: {
    label: 'C1',
    title: 'Avanzado (Effective Proficiency)',
    badgeClass: 'bg-[#063D35]/10 text-[#063D35] border-[#063D35]/25',
    description: 'Terminología académica de bioética, geopolítica, gobernanza e IA.',
  },
  C2: {
    label: 'C2',
    title: 'Maestría (Proficiency / NS)',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
    description: 'Precisión estilística, crítica literaria e indagación filosófica de Prueba 1 y 2.',
  },
};

export const SOPA_INGLES_DECKS: WordSearchThemeDeck[] = [
  // ==================== B1 ====================
  {
    id: 'b1-identities',
    title: 'Identity & Wellbeing',
    cefr: 'B1',
    ibTheme: 'Identities',
    description: 'Conceptos base sobre salud, cultura personal y convivencia escolar en Inglés B.',
    words: [
      { word: 'EMPATHY', cefr: 'B1', meaningEs: 'Empatía', ibContext: 'Atributo clave del perfil de la comunidad IB.' },
      { word: 'CULTURE', cefr: 'B1', meaningEs: 'Cultura', ibContext: 'Eje transversal en Identities y diversidad.' },
      { word: 'HERITAGE', cefr: 'B1', meaningEs: 'Patrimonio / Herencia', ibContext: 'Identidad lingüística y tradiciones familiares.' },
      { word: 'HABITS', cefr: 'B1', meaningEs: 'Hábitos', ibContext: 'Rutinas cotidianas en textos sobre salud física.' },
      { word: 'RESPECT', cefr: 'B1', meaningEs: 'Respeto', ibContext: 'Mentalidad abierta ante creencias distintas.' },
      { word: 'BALANCE', cefr: 'B1', meaningEs: 'Equilibrio', ibContext: 'Balance entre estudio, descanso y vida social.' },
      { word: 'MINDFUL', cefr: 'B1', meaningEs: 'Consciente / Atento', ibContext: 'Bienestar emocional y manejo del estrés.' },
      { word: 'LIFESTYLE', cefr: 'B1', meaningEs: 'Estilo de vida', ibContext: 'Comparación de hábitos juveniles en Paper 1.' },
      { word: 'WELLBEING', cefr: 'B1', meaningEs: 'Bienestar integral', ibContext: 'Subtema oficial: Physical and mental health.' },
      { word: 'IDENTITY', cefr: 'B1', meaningEs: 'Identidad', ibContext: 'Construcción personal y pertenencia comunitaria.' },
    ],
  },
  {
    id: 'b1-experiences',
    title: 'Journeys & Traditions',
    cefr: 'B1',
    ibTheme: 'Experiences',
    description: 'Relatos de viaje, ritos culturales y experiencias vitales en primera persona.',
    words: [
      { word: 'JOURNEY', cefr: 'B1', meaningEs: 'Travesía / Viaje', ibContext: 'Narración reflexiva de experiencias formativas.' },
      { word: 'CUSTOMS', cefr: 'B1', meaningEs: 'Costumbres', ibContext: 'Prácticas locales en artículos culturales.' },
      { word: 'MIGRANT', cefr: 'B1', meaningEs: 'Migrante', ibContext: 'Subtema Migration y movilidad humana.' },
      { word: 'HORIZON', cefr: 'B1', meaningEs: 'Horizonte', ibContext: 'Metáfora frecuente en diarios y crónicas.' },
      { word: 'TRADITION', cefr: 'B1', meaningEs: 'Tradición', ibContext: 'Ritos de paso y celebraciones comunitarias.' },
      { word: 'EXPLORE', cefr: 'B1', meaningEs: 'Explorar', ibContext: 'Actitud indagadora al descubrir entornos.' },
      { word: 'FESTIVAL', cefr: 'B1', meaningEs: 'Festival', ibContext: 'Expresiones culturales y turismo responsable.' },
      { word: 'MEMOIR', cefr: 'B1', meaningEs: 'Memorias / Relato', ibContext: 'Tipo textual personal evaluado en Inglés B.' },
      { word: 'MEMORY', cefr: 'B1', meaningEs: 'Recuerdo / Memoria', ibContext: 'Evocación de la infancia en textos narrativos.' },
      { word: 'BELONGING', cefr: 'B1', meaningEs: 'Pertenencia', ibContext: 'Vínculo afectivo con un lugar o grupo.' },
    ],
  },
  {
    id: 'b1-planet',
    title: 'Ecology & Daily Action',
    cefr: 'B1',
    ibTheme: 'Sharing the Planet',
    description: 'Términos fundamentales sobre medio ambiente, energía y conservación.',
    words: [
      { word: 'CLIMATE', cefr: 'B1', meaningEs: 'Clima', ibContext: 'Cambio climático y patrones globales.' },
      { word: 'RECYCLE', cefr: 'B1', meaningEs: 'Reciclar', ibContext: 'Acciones ciudadanas frente a residuos.' },
      { word: 'HABITAT', cefr: 'B1', meaningEs: 'Hábitat', ibContext: 'Conservación de fauna y flora regional.' },
      { word: 'SPECIES', cefr: 'B1', meaningEs: 'Especies', ibContext: 'Protección de biodiversidad amenazada.' },
      { word: 'DROUGHT', cefr: 'B1', meaningEs: 'Sequía', ibContext: 'Impacto hídrico en comunidades rurales.' },
      { word: 'FOREST', cefr: 'B1', meaningEs: 'Bosque', ibContext: 'Deforestación vs. reforestación sostenible.' },
      { word: 'ENERGY', cefr: 'B1', meaningEs: 'Energía', ibContext: 'Transición hacia fuentes limpias.' },
      { word: 'POLLUTION', cefr: 'B1', meaningEs: 'Contaminación', ibContext: 'Tema recurrente en cartas formales IB.' },
      { word: 'ECOSYSTEM', cefr: 'B1', meaningEs: 'Ecosistema', ibContext: 'Interdependencia entre organismos y entorno.' },
      { word: 'CONSERVE', cefr: 'B1', meaningEs: 'Conservar', ibContext: 'Uso racional de agua y recursos naturales.' },
    ],
  },

  // ==================== B2 ====================
  {
    id: 'b2-ingenuity',
    title: 'Media, Bias & Digital Life',
    cefr: 'B2',
    ibTheme: 'Human Ingenuity',
    description: 'Análisis crítico de medios digitales, privacidad y veracidad informativa.',
    words: [
      { word: 'MEDIA', cefr: 'B2', meaningEs: 'Medios de comunicación', ibContext: 'Subtema central: Media and communication.' },
      { word: 'BIASED', cefr: 'B2', meaningEs: 'Sesgado / Parcial', ibContext: 'Evaluar objetividad en textos de Prueba 2.' },
      { word: 'PRIVACY', cefr: 'B2', meaningEs: 'Privacidad', ibContext: 'Protección de datos personales en redes.' },
      { word: 'CONTENT', cefr: 'B2', meaningEs: 'Contenido', ibContext: 'Producción digital y consumo responsable.' },
      { word: 'SOURCES', cefr: 'B2', meaningEs: 'Fuentes', ibContext: 'Verificación de citas y credibilidad.' },
      { word: 'ARCHIVE', cefr: 'B2', meaningEs: 'Archivo', ibContext: 'Preservación documental y memoria digital.' },
      { word: 'NETWORK', cefr: 'B2', meaningEs: 'Red', ibContext: 'Conectividad global y comunidades virtuales.' },
      { word: 'CREDIBLE', cefr: 'B2', meaningEs: 'Creíble / Confiable', ibContext: 'Criterio para distinguir hechos de bulos.' },
      { word: 'ALGORITHM', cefr: 'B2', meaningEs: 'Algoritmo', ibContext: 'Cámaras de eco y recomendación de noticias.' },
      { word: 'INNOVATION', cefr: 'B2', meaningEs: 'Innovación', ibContext: 'Impacto tecnológico en la educación y trabajo.' },
    ],
  },
  {
    id: 'b2-social',
    title: 'Civic Rights & Community',
    cefr: 'B2',
    ibTheme: 'Social Organization',
    description: 'Instituciones, equidad, derechos ciudadanos y participación comunitaria.',
    words: [
      { word: 'JUSTICE', cefr: 'B2', meaningEs: 'Justicia', ibContext: 'Subtema Law and order y equidad social.' },
      { word: 'CIVIC', cefr: 'B2', meaningEs: 'Cívico', ibContext: 'Participación juvenil en proyectos comunitarios.' },
      { word: 'RIGHTS', cefr: 'B2', meaningEs: 'Derechos', ibContext: 'Derechos humanos y deberes ciudadanos.' },
      { word: 'POLICY', cefr: 'B2', meaningEs: 'Política pública / Norma', ibContext: 'Propuestas institucionales en ensayos IB.' },
      { word: 'WELFARE', cefr: 'B2', meaningEs: 'Bienestar social', ibContext: 'Redes de apoyo y servicios públicos.' },
      { word: 'REFORM', cefr: 'B2', meaningEs: 'Reforma', ibContext: 'Transformación educativa o legal progresiva.' },
      { word: 'CONSENSUS', cefr: 'B2', meaningEs: 'Consenso', ibContext: 'Acuerdos colectivos mediante diálogo.' },
      { word: 'EQUALITY', cefr: 'B2', meaningEs: 'Igualdad', ibContext: 'Acceso equitativo a oportunidades educativas.' },
      { word: 'ADVOCACY', cefr: 'B2', meaningEs: 'Defensa / Promoción', ibContext: 'Campañas estudiantiles con propósito social.' },
      { word: 'DEMOCRACY', cefr: 'B2', meaningEs: 'Democracia', ibContext: 'Representación y debate público plural.' },
    ],
  },
  {
    id: 'b2-academic',
    title: 'Paper 1 Rhetoric & Tone',
    cefr: 'B2',
    ibTheme: 'Human Ingenuity',
    description: 'Metadiscours y herramientas de redacción para Paper 1 (Writing) de Inglés B.',
    words: [
      { word: 'AUDIENCE', cefr: 'B2', meaningEs: 'Audiencia / Destinatario', ibContext: 'Criterio A/C en Paper 1: adaptar el mensaje.' },
      { word: 'PURPOSE', cefr: 'B2', meaningEs: 'Propósito comunicativo', ibContext: 'Informar, persuadir, debatir o reflexionar.' },
      { word: 'REGISTER', cefr: 'B2', meaningEs: 'Registro lingüístico', ibContext: 'Formal, semiformal o coloquial según formato.' },
      { word: 'COHESION', cefr: 'B2', meaningEs: 'Cohesión textual', ibContext: 'Uso fluido de conectores lógicos en párrafos.' },
      { word: 'EVIDENCE', cefr: 'B2', meaningEs: 'Evidencia / Respaldo', ibContext: 'Ejemplos concretos que sustentan tu postura.' },
      { word: 'STANCE', cefr: 'B2', meaningEs: 'Postura / Posición', ibContext: 'Tesis clara desde la introducción.' },
      { word: 'RHETORIC', cefr: 'B2', meaningEs: 'Retórica', ibContext: 'Preguntas retóricas y apelación al lector.' },
      { word: 'CONTEXT', cefr: 'B2', meaningEs: 'Contexto', ibContext: 'Situación cultural o histórica de la tarea.' },
      { word: 'ARGUMENT', cefr: 'B2', meaningEs: 'Argumento', ibContext: 'Razonamiento estructurado con contraargumento.' },
      { word: 'PERSUASION', cefr: 'B2', meaningEs: 'Persuasión', ibContext: 'Estrategia en editoriales, discursos y blogs.' },
    ],
  },

  // ==================== C1 ====================
  {
    id: 'c1-human-ingenuity',
    title: 'AI Ethics & Disruption',
    cefr: 'C1',
    ibTheme: 'Human Ingenuity',
    description: 'Vocabulario avanzado sobre automatización, ética digital y cambio científico.',
    words: [
      { word: 'AUTONOMY', cefr: 'C1', meaningEs: 'Autonomía', ibContext: 'Capacidad de decisión humana frente a sistemas IA.' },
      { word: 'ETHICAL', cefr: 'C1', meaningEs: 'Ético', ibContext: 'Dilemas morales de la biotecnología y datos.' },
      { word: 'SENTIENT', cefr: 'C1', meaningEs: 'Sintiente / Consciente', ibContext: 'Debate filosófico sobre conciencia artificial.' },
      { word: 'CATALYST', cefr: 'C1', meaningEs: 'Catalizador', ibContext: 'Factor que acelera transformaciones sociales.' },
      { word: 'PARADIGM', cefr: 'C1', meaningEs: 'Paradigma', ibContext: 'Cambio de modelo científico o cultural.' },
      { word: 'SILICON', cefr: 'C1', meaningEs: 'Silicio', ibContext: 'Base material de la industria de microchips.' },
      { word: 'DISRUPTION', cefr: 'C1', meaningEs: 'Disrupción', ibContext: 'Ruptura de modelos laborales tradicionales.' },
      { word: 'AUTOMATION', cefr: 'C1', meaningEs: 'Automatización', ibContext: 'Impacto en empleo calificado e industria.' },
      { word: 'ALGORITHMIC', cefr: 'C1', meaningEs: 'Algorítmico', ibContext: 'Decisiones automatizadas en justicia o crédito.' },
      { word: 'SURVEILLANCE', cefr: 'C1', meaningEs: 'Vigilancia', ibContext: 'Tensión entre seguridad estatal y privacidad.' },
    ],
  },
  {
    id: 'c1-social-org',
    title: 'Global Diplomacy & Power',
    cefr: 'C1',
    ibTheme: 'Social Organization',
    description: 'Conceptos de relaciones internacionales, gobernanza y estructuras de poder.',
    words: [
      { word: 'HEGEMONY', cefr: 'C1', meaningEs: 'Hegemonía', ibContext: 'Predominio cultural o geopolítico entre estados.' },
      { word: 'MANDATE', cefr: 'C1', meaningEs: 'Mandato', ibContext: 'Autoridad otorgada a un organismo o gobierno.' },
      { word: 'DIPLOMACY', cefr: 'C1', meaningEs: 'Diplomacia', ibContext: 'Resolución pacífica de conflictos globales.' },
      { word: 'SANCTION', cefr: 'C1', meaningEs: 'Sanción', ibContext: 'Medida económica o jurídica internacional.' },
      { word: 'SOVEREIGN', cefr: 'C1', meaningEs: 'Soberano', ibContext: 'Autodeterminación estatal frente a tratados.' },
      { word: 'PLURALISM', cefr: 'C1', meaningEs: 'Pluralismo', ibContext: 'Convivencia institucional de visiones diversas.' },
      { word: 'COALITION', cefr: 'C1', meaningEs: 'Coalición', ibContext: 'Alianza estratégica para impulsar reformas.' },
      { word: 'BUREAUCRACY', cefr: 'C1', meaningEs: 'Burocracia', ibContext: 'Eficiencia vs. rigidez administrativa estatal.' },
      { word: 'MULTILATERAL', cefr: 'C1', meaningEs: 'Multilateral', ibContext: 'Cooperación coordinada entre múltiples países.' },
      { word: 'GEOPOLITICAL', cefr: 'C1', meaningEs: 'Geopolítico', ibContext: 'Influencia de la geografía en acuerdos globales.' },
    ],
  },
  {
    id: 'c1-planet',
    title: 'Climate Resilience & Ethics',
    cefr: 'C1',
    ibTheme: 'Sharing the Planet',
    description: 'Terminología técnica de sostenibilidad, escasez de recursos y justicia ambiental.',
    words: [
      { word: 'MITIGATE', cefr: 'C1', meaningEs: 'Mitigar / Atenuar', ibContext: 'Verbo clave C1 para reducir daños climáticos.' },
      { word: 'SCARCITY', cefr: 'C1', meaningEs: 'Escasez', ibContext: 'Competencia por agua dulce o tierras fértiles.' },
      { word: 'RENEWABLE', cefr: 'C1', meaningEs: 'Renovable', ibContext: 'Infraestructura solar, eólica o geotérmica.' },
      { word: 'STEWARDS', cefr: 'C1', meaningEs: 'Custodios', ibContext: 'Comunidades locales que protegen ecosistemas.' },
      { word: 'DEPLETION', cefr: 'C1', meaningEs: 'Agotamiento', ibContext: 'Sobreexplotación de acuíferos y suelos.' },
      { word: 'EMISSIONS', cefr: 'C1', meaningEs: 'Emisiones', ibContext: 'Huella de carbono y metas de descarbonización.' },
      { word: 'BIODIVERSE', cefr: 'C1', meaningEs: 'Biodiverso', ibContext: 'Riqueza biológica de los Andes y Amazonía.' },
      { word: 'ECOLOGICAL', cefr: 'C1', meaningEs: 'Ecológico', ibContext: 'Equilibrio sistémico de redes tróficas.' },
      { word: 'SUSTAINABLE', cefr: 'C1', meaningEs: 'Sostenible', ibContext: 'Desarrollo presente sin comprometer el futuro.' },
      { word: 'STEWARDSHIP', cefr: 'C1', meaningEs: 'Corresponsabilidad ambiental', ibContext: 'Cuidado ético compartido del planeta.' },
    ],
  },

  // ==================== C2 ====================
  {
    id: 'c2-literature',
    title: 'HL Literary Stylistics',
    cefr: 'C2',
    ibTheme: 'HL Literature & IO',
    description: 'Léxico de análisis literario Nivel Superior para novelas, teatro y el Oral Individual.',
    words: [
      { word: 'ALLEGORY', cefr: 'C2', meaningEs: 'Alegoría', ibContext: 'Narración simbólica con doble plano moral o político.' },
      { word: 'SUBTEXT', cefr: 'C2', meaningEs: 'Subtexto', ibContext: 'Significado implícito bajo el diálogo superficial.' },
      { word: 'ANACHRONY', cefr: 'C2', meaningEs: 'Anacronía', ibContext: 'Alteración temporal (analepsis / prolepsis).' },
      { word: 'METONYMY', cefr: 'C2', meaningEs: 'Metonimia', ibContext: 'Sustitución por contigüidad semántica.' },
      { word: 'SOLILOQUY', cefr: 'C2', meaningEs: 'Soliloquio', ibContext: 'Monólogo dramático que revela conflicto interior.' },
      { word: 'CATHARSIS', cefr: 'C2', meaningEs: 'Catarsis', ibContext: 'Purificación emocional en la tragedia clásica.' },
      { word: 'JUXTAPOSE', cefr: 'C2', meaningEs: 'Yuxtaponer', ibContext: 'Contrastar dos imágenes para generar tensión.' },
      { word: 'AMBIGUITY', cefr: 'C2', meaningEs: 'Ambigüedad', ibContext: 'Apertura interpretativa valorada en Nivel C2.' },
      { word: 'EPISTEMOLOGY', cefr: 'C2', meaningEs: 'Epistemología', ibContext: 'Vínculo entre literatura y Teoría del Conocimiento.' },
      { word: 'VERISIMILITUDE', cefr: 'C2', meaningEs: 'Verosimilitud', ibContext: 'Coherencia interna que hace creíble la ficción.' },
    ],
  },
  {
    id: 'c2-discourse',
    title: 'Precision & Academic Rhetoric',
    cefr: 'C2',
    ibTheme: 'Academic Discourse',
    description: 'Vocabulario de dominio C2 para elevar el registro crítico en ensayos y debates.',
    words: [
      { word: 'COGENT', cefr: 'C2', meaningEs: 'Convincente / Sólido', ibContext: 'Calificativo C2 para un argumento bien fundado.' },
      { word: 'NUANCE', cefr: 'C2', meaningEs: 'Matiz', ibContext: 'Evitar generalizaciones simplistas en Paper 1.' },
      { word: 'TENUOUS', cefr: 'C2', meaningEs: 'Tenue / Débil', ibContext: 'Evaluar la fragilidad de una premisa opuesta.' },
      { word: 'PARADOX', cefr: 'C2', meaningEs: 'Paradoja', ibContext: 'Contradicción aparente que encierra verdad.' },
      { word: 'AXIOMATIC', cefr: 'C2', meaningEs: 'Axiomático / Evidente', ibContext: 'Principio aceptado sin demostración previa.' },
      { word: 'INFERENCE', cefr: 'C2', meaningEs: 'Inferencia', ibContext: 'Deducción implícita en comprensión lectora C2.' },
      { word: 'DIALECTIC', cefr: 'C2', meaningEs: 'Dialéctica', ibContext: 'Síntesis crítica entre tesis y antítesis.' },
      { word: 'EQUIVOCAL', cefr: 'C2', meaningEs: 'Equívoco / Ambiguo', ibContext: 'Lenguaje deliberadamente impreciso en política.' },
      { word: 'IDIOSYNCRASY', cefr: 'C2', meaningEs: 'Idiosincrasia', ibContext: 'Rasgo estilístico o cultural singular.' },
      { word: 'CIRCUMLOCUTION', cefr: 'C2', meaningEs: 'Circunloquio', ibContext: 'Rodeo verbal innecesario en lugar de precisión.' },
    ],
  },
  {
    id: 'c2-global',
    title: 'Global Inquiry & Zeitgeist',
    cefr: 'C2',
    ibTheme: 'Identities & Global Issues',
    description: 'Conceptos socio-filosóficos de nivel superior para ensayos globales y TdC.',
    words: [
      { word: 'LIMINAL', cefr: 'C2', meaningEs: 'Liminal / Umbral', ibContext: 'Estado de transición identitaria o cultural.' },
      { word: 'ALIENATE', cefr: 'C2', meaningEs: 'Alienar / Distanciar', ibContext: 'Desconexión del individuo en urbes modernas.' },
      { word: 'ZEITGEIST', cefr: 'C2', meaningEs: 'Espíritu de la época', ibContext: 'Clima intelectual y moral de una generación.' },
      { word: 'DISCOURSE', cefr: 'C2', meaningEs: 'Discurso', ibContext: 'Marco lingüístico que moldea la percepción.' },
      { word: 'SYNCRETIC', cefr: 'C2', meaningEs: 'Sincrético', ibContext: 'Fusión de tradiciones andinas e hispánicas.' },
      { word: 'HEURISTIC', cefr: 'C2', meaningEs: 'Heurístico', ibContext: 'Método práctico de descubrimiento intelectual.' },
      { word: 'UBIQUITOUS', cefr: 'C2', meaningEs: 'Ubicuo / Omnipresente', ibContext: 'Presencia continua de pantallas y algoritmos.' },
      { word: 'POSTCOLONIAL', cefr: 'C2', meaningEs: 'Poscolonial', ibContext: 'Lectura crítica de legados históricos y voz propia.' },
      { word: 'RECONCILIATION', cefr: 'C2', meaningEs: 'Reconciliación', ibContext: 'Diálogo intercultural y reparación histórica.' },
      { word: 'INTERSECTIONAL', cefr: 'C2', meaningEs: 'Interseccional', ibContext: 'Cruce entre identidad, género y acceso social.' },
    ],
  },
];

const LETTER_POOL = 'EEEEEEEETTTTTTAAAAAAOOOOOOIIIIIINNNNNNSSSSSSRRRRRRHHHHLLLLDDCCUUMMPPFFGGWWYYBBVVKKJXQZ';

const DIRECTION_LABELS: Record<string, string> = {
  '0,1': 'Horizontal →',
  '0,-1': 'Horizontal inversa ←',
  '1,0': 'Vertical ↓',
  '-1,0': 'Vertical inversa ↑',
  '1,1': 'Diagonal ↘',
  '-1,1': 'Diagonal ↗',
  '1,-1': 'Diagonal inversa ↙',
  '-1,-1': 'Diagonal inversa ↖',
};

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateWordSearchPuzzle(params: {
  entries: WordSearchEntry[];
  gridSize: number;
  targetCount: number;
  allowDiagonal: boolean;
  allowReverse: boolean;
}): GeneratedWordSearch {
  const { entries, gridSize, targetCount, allowDiagonal, allowReverse } = params;

  const eligible = entries
    .map((e) => ({
      ...e,
      word: e.word.toUpperCase().replace(/[^A-Z]/g, ''),
    }))
    .filter((e) => e.word.length >= 3 && e.word.length <= gridSize - 1);

  const selected = shuffleArray(eligible)
    .slice(0, targetCount)
    .sort((a, b) => b.word.length - a.word.length);

  const directions: [number, number][] = [
    [0, 1],
    [1, 0],
  ];
  if (allowDiagonal) {
    directions.push([1, 1], [-1, 1]);
  }
  if (allowReverse) {
    directions.push([0, -1], [-1, 0]);
    if (allowDiagonal) {
      directions.push([-1, -1], [1, -1]);
    }
  }

  let bestPlacements: PlacedWord[] = [];
  let bestGrid: (string | null)[][] = Array.from({ length: gridSize }, () => Array(gridSize).fill(null));

  for (let attempt = 0; attempt < 30; attempt++) {
    const grid: (string | null)[][] = Array.from({ length: gridSize }, () =>
      Array(gridSize).fill(null)
    );
    const placements: PlacedWord[] = [];

    for (const entry of selected) {
      const len = entry.word.length;
      const candidateDirs = shuffleArray(directions);
      let placed = false;

      // Try random starting cells with overlap preference
      const coords: GridCoord[] = [];
      for (let r = 0; r < gridSize; r++) {
        for (let c = 0; c < gridSize; c++) {
          coords.push({ row: r, col: c });
        }
      }
      const shuffledCoords = shuffleArray(coords);

      for (const [dr, dc] of candidateDirs) {
        if (placed) break;
        for (const start of shuffledCoords) {
          const endR = start.row + dr * (len - 1);
          const endC = start.col + dc * (len - 1);
          if (endR < 0 || endR >= gridSize || endC < 0 || endC >= gridSize) continue;

          let canFit = true;
          const cells: GridCoord[] = [];
          for (let k = 0; k < len; k++) {
            const rr = start.row + dr * k;
            const cc = start.col + dc * k;
            const existing = grid[rr][cc];
            if (existing !== null && existing !== entry.word[k]) {
              canFit = false;
              break;
            }
            cells.push({ row: rr, col: cc });
          }

          if (canFit) {
            cells.forEach((cell, idx) => {
              grid[cell.row][cell.col] = entry.word[idx];
            });
            placements.push({
              entry,
              cells,
              directionLabel: DIRECTION_LABELS[`${dr},${dc}`] || 'Recta',
            });
            placed = true;
            break;
          }
        }
      }
    }

    if (placements.length > bestPlacements.length) {
      bestPlacements = placements;
      bestGrid = grid;
    }
    if (placements.length === selected.length) {
      break;
    }
  }

  const finalGrid: string[][] = bestGrid.map((row) =>
    row.map((ch) => ch ?? LETTER_POOL[Math.floor(Math.random() * LETTER_POOL.length)])
  );

  // Order placements cleanly alphabetically or by difficulty length for display
  const orderedPlacements = [...bestPlacements].sort((a, b) =>
    a.entry.word.localeCompare(b.entry.word)
  );

  return {
    grid: finalGrid,
    size: gridSize,
    placements: orderedPlacements,
  };
}
