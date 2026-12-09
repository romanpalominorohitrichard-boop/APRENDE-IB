import { IBGroupId, IBSubjectGuide, IBSubjectId } from '../types';

export const IB_GROUPS: { id: IBGroupId; title: string }[] = [
  { id: 'Grupo 1', title: '1. Estudios de lengua y literatura' },
  { id: 'Grupo 2', title: '2. Adquisición de lenguas' },
  { id: 'Grupo 3', title: '3. Individuos y sociedades' },
  { id: 'Grupo 4', title: '4. Ciencias' },
  { id: 'Grupo 5', title: '5. Matemáticas' },
  { id: 'Grupo 6', title: '6. Artes' },
];

export const IB_SUBJECTS: IBSubjectGuide[] = [
  {
    id: 'lengua-a-ns',
    name: 'Lengua A: Literatura',
    shortName: 'Lengua A: Literatura',
    group: 'Grupo 1',
    groupTitle: 'Estudios de lengua y literatura',
    level: 'NS',
    summary:
      'Estudio riguroso de 10 obras literarias de diversos géneros, épocas y culturas (incluyendo obras traducidas), centrado en la construcción de significado, la estilística y la intertextualidad.',
    levelHighlight:
      'Nivel Superior (NS): exige 10 obras estudiadas (frente a 7 en NM), un Ensayo del NS independiente (1,200–1,500 palabras) y análisis comparativo profundo en la Prueba 2.',
    coreTopics: [
      {
        title: 'Área 1: Lectores, escritores y textos',
        detail: 'Construcción de sentido mediante voz narrativa, tono, recursos estilísticos, género y respuesta del lector.',
      },
      {
        title: 'Área 2: Tiempo y espacio',
        detail: 'Relación entre la obra literaria y sus contextos históricos, políticos, geográficos y culturales.',
      },
      {
        title: 'Área 3: Intertextualidad: conexión de textos',
        detail: 'Diálogo entre obras, tradiciones literarias, motivos recurrentes y contrastes temáticos.',
      },
      {
        title: 'Siete conceptos centrales IB',
        detail: 'Identidad, cultura, creatividad, comunicación, perspectiva, transformación y representación.',
      },
    ],
    assessments: [
      { component: 'Prueba 1: Análisis literario guiado', weightOrFormat: '35% · 2h 15m (dos textos no vistos)' },
      { component: 'Prueba 2: Ensayo comparativo', weightOrFormat: '25% · 1h 45m (dos obras estudiadas)' },
      { component: 'Ensayo del NS (trabajo escrito)', weightOrFormat: '20% · 1,200–1,500 palabras' },
      { component: 'Evaluación Interna: Oral Individual', weightOrFormat: '20% · 15 min (cuestión global)' },
    ],
    commandTerms: ['Analizar', 'Comparar y contrastar', 'Examinar', 'Explorar', 'Evaluar'],
  },
  {
    id: 'ingles-b-ns',
    name: 'Inglés B',
    shortName: 'Inglés B',
    group: 'Grupo 2',
    groupTitle: 'Adquisición de lenguas',
    level: 'NS',
    summary:
      'Adquisición avanzada del idioma inglés centrada en la comunicación intercultural, el dominio de registros y tipologías textuales, más la lectura de dos obras literarias en lengua inglesa.',
    levelHighlight:
      'Nivel Superior (NS): incorpora el estudio obligatorio de 2 obras literarias originales en inglés (evaluadas en el Oral Individual) y textos de mayor densidad argumentativa.',
    coreTopics: [
      {
        title: 'Theme 1: Identities & Theme 2: Experiences',
        detail: 'Estilos de vida, salud, valores, subculturas, migración, ritos de paso y relatos interculturales.',
      },
      {
        title: 'Theme 3: Human Ingenuity',
        detail: 'Medios de comunicación, innovación científica, tecnología y expresiones artísticas en inglés.',
      },
      {
        title: 'Theme 4: Social Organization & Theme 5: Sharing the Planet',
        detail: 'Educación, leyes, derechos humanos, globalización, ética y sostenibilidad ambiental.',
      },
      {
        title: 'HL Literature & Text Types',
        detail: 'Análisis de dos obras literarias en inglés y producción de editoriales, ensayos, discursos y cartas formales.',
      },
    ],
    assessments: [
      { component: 'Paper 1: Productive Skills (Writing)', weightOrFormat: '25% · 1h 30m (450–600 words)' },
      { component: 'Paper 2: Receptive (Listening & Reading)', weightOrFormat: '50% · 2h (comprensión auditiva y lectora)' },
      { component: 'Internal Assessment: Individual Oral', weightOrFormat: '25% · Extracto literario + conversación' },
    ],
    commandTerms: ['Identify', 'Infer', 'Justify', 'Compare', 'Evaluate'],
  },
  {
    id: 'historia-ns',
    name: 'Historia',
    shortName: 'Historia',
    group: 'Grupo 3',
    groupTitle: 'Individuos y sociedades',
    level: 'NS',
    summary:
      'Investigación crítica multicausal de procesos históricos contemporáneos mediante evaluación de fuentes primarias (OPVL) y ensayos historiográficos comparativos.',
    levelHighlight:
      'Nivel Superior (NS): añade la Prueba 3 (estudio en profundidad de tres secciones de Historia Regional, como Historia de las Américas), elevando la exigencia historiográfica.',
    coreTopics: [
      {
        title: 'Prueba 1: Tema prescrito (Análisis de fuentes)',
        detail: 'Líderes militares, Derechos y protestas, o Camino a la guerra global usando análisis de Origen, Propósito, Valor y Limitación (OPVL).',
      },
      {
        title: 'Prueba 2: Historia Mundial del siglo XX',
        detail: 'Estados autoritarios (surgimiento, consolidación y control), Causas y efectos de las guerras del s. XX, y la Guerra Fría.',
      },
      {
        title: 'Prueba 3 (NS): Historia de las Américas',
        detail: 'Movimientos políticos, populismos, autoritarismos latinoamericanos, Guerra Fría en América y transformaciones socioeconómicas.',
      },
      {
        title: 'Investigación Histórica (Evaluación Interna)',
        detail: 'Estudio autónomo de ~2,200 palabras evaluando fuentes, perspectivas historiográficas y reflexión metodológica.',
      },
    ],
    assessments: [
      { component: 'Prueba 1: Fuentes documentales', weightOrFormat: '20% · 1h (4 preguntas sobre fuentes)' },
      { component: 'Prueba 2: Ensayos de Historia Mundial', weightOrFormat: '25% · 1h 30m (2 ensayos)' },
      { component: 'Prueba 3 (NS): Opción Regional', weightOrFormat: '35% · 2h 30m (3 ensayos en profundidad)' },
      { component: 'Evaluación Interna: Investigación', weightOrFormat: '20% · ~2,200 palabras' },
    ],
    commandTerms: ['Evaluar', 'Discutir', 'Comparar y contrastar', '¿En qué medida...?', 'Examinar'],
  },
  {
    id: 'gestion-nm',
    name: 'Gestión Empresarial',
    shortName: 'Gestión Empresarial',
    group: 'Grupo 3',
    groupTitle: 'Individuos y sociedades',
    level: 'NM',
    summary:
      'Análisis de las funciones estratégicas y operativas de las organizaciones contemporáneas bajo los conceptos clave de cambio, creatividad, ética y sostenibilidad.',
    levelHighlight:
      'Nivel Medio (NM): domina las 5 unidades empresariales y el Kit de Herramientas (FODA, punto de equilibrio, flujo de caja, matriz BCG y Ansoff).',
    coreTopics: [
      {
        title: 'Unidad 1 y 2: Organización y Recursos Humanos',
        detail: 'Tipos de entidades, grupos de interés (stakeholders), liderazgo, teorías de motivación y estructura organizacional.',
      },
      {
        title: 'Unidad 3: Finanzas y Cuentas',
        detail: 'Fuentes de financiación, flujo de caja, estados finales, ratios de rentabilidad/liquidez y punto de equilibrio.',
      },
      {
        title: 'Unidad 4: Marketing',
        detail: 'Investigación de mercados, segmentación, ciclo de vida del producto y mezcla de marketing (4P/7P).',
      },
      {
        title: 'Unidad 5: Gestión de Operaciones',
        detail: 'Métodos de producción (artesanal, lotes, flujo), producción ajustada (lean), control de calidad y localización.',
      },
    ],
    assessments: [
      { component: 'Prueba 1: Caso de estudio pre-publicado', weightOrFormat: '35% · 1h 30m (aplicación estratégica)' },
      { component: 'Prueba 2: Problemas cuantitativos y casos', weightOrFormat: '35% · 1h 30m (finanzas + decisión)' },
      { component: 'Evaluación Interna: Proyecto Empresarial', weightOrFormat: '30% · 1,800 palabras (empresa real)' },
    ],
    commandTerms: ['Calcular', 'Recomendar', 'Analizar', 'Evaluar', 'Distinguir'],
  },
  {
    id: 'sociedad-digital-nm',
    name: 'Sociedad Digital',
    shortName: 'Sociedad Digital',
    group: 'Grupo 3',
    groupTitle: 'Individuos y sociedades',
    level: 'NM',
    summary:
      'Curso interdisciplinario basado en la indagación sobre cómo los datos, algoritmos, redes y la IA transforman a las personas, comunidades y estructuras de poder.',
    levelHighlight:
      'Nivel Medio (NM): articula 7 áreas tecnológicas con 7 conceptos (cambio, expresión, identidad, poder, espacio, sistemas, ética) en contextos reales.',
    coreTopics: [
      {
        title: 'Datos, Algoritmos y Computadoras',
        detail: 'Recolección masiva, sesgos algorítmicos, huella digital, cifrado y arquitecturas computacionales.',
      },
      {
        title: 'Redes, Internet y Medios Digitales',
        detail: 'Conectividad, privacidad, brecha digital, cámaras de eco, desinformación y propiedad intelectual.',
      },
      {
        title: 'Inteligencia Artificial y Robótica Autónoma',
        detail: 'Aprendizaje automático, automatización laboral, ética de decisiones autónomas y responsabilidad legal.',
      },
      {
        title: 'Contextos de Impacto e Implicaciones',
        detail: 'Evaluación de impactos culturales, económicos, políticos, sanitarios y ambientales en comunidades.',
      },
    ],
    assessments: [
      { component: 'Prueba 1: Preguntas sobre sistemas digitales', weightOrFormat: '40% · 1h 30m (conceptos + contenido)' },
      { component: 'Prueba 2: Análisis de fuentes digitales', weightOrFormat: '30% · 1h 15m (caso basado en fuentes)' },
      { component: 'Evaluación Interna: Proyecto de Indagación', weightOrFormat: '30% · Investigación de sistema real' },
    ],
    commandTerms: ['Evaluar', 'Examinar', 'Justificar', 'Explicar', 'Contrast'],
  },
  {
    id: 'biologia-nm',
    name: 'Biología',
    shortName: 'Biología',
    group: 'Grupo 4',
    groupTitle: 'Ciencias',
    level: 'NM',
    summary:
      'Nueva guía temática IB (2025) organizada en cuatro ejes conceptuales a través de moléculas, células, organismos y ecosistemas.',
    levelHighlight:
      'Nivel Medio (NM): cubre la totalidad del tronco conceptual A–D en estructura celular, metabolismo, genética, fisiología y ecología (sin los subtemas de extensión NS).',
    coreTopics: [
      {
        title: 'Tema A: Unidad y diversidad',
        detail: 'Propiedades del agua, ácidos nucleicos, estructura celular, clasificación y evolución/especiación.',
      },
      {
        title: 'Tema B: Forma y función',
        detail: 'Carbohidratos, lípidos y proteínas, membranas y transporte, intercambio gaseoso y nichos ecológicos.',
      },
      {
        title: 'Tema C: Interacción e interdependencia',
        detail: 'Enzimas y metabolismo, respiración celular, fotosíntesis, señalización neural, inmunidad y flujo energético.',
      },
      {
        title: 'Tema D: Continuidad y cambio',
        detail: 'Replicación del ADN, síntesis de proteínas, división nuclear (mitosis/meiosis), herencia, homeostasis y selección natural.',
      },
    ],
    assessments: [
      { component: 'Prueba 1 (1A opción múltiple + 1B datos)', weightOrFormat: '36% · 1h 30m (análisis experimental)' },
      { component: 'Prueba 2: Respuestas cortas y extensas', weightOrFormat: '44% · 1h 30m (síntesis conceptual)' },
      { component: 'Evaluación Interna: Investigación Científica', weightOrFormat: '20% · Diseño y análisis experimental' },
    ],
    commandTerms: ['Explicar', 'Deducir', 'Predecir', 'Evaluar', 'Bosquejar'],
  },
  {
    id: 'fisica-nm',
    name: 'Física',
    shortName: 'Física',
    group: 'Grupo 4',
    groupTitle: 'Ciencias',
    level: 'NM',
    summary:
      'Nueva guía IB (2025) estructurada en cinco temas unificados por las nociones de fuerza, energía y partículas, desde la cinemática clásica hasta la física nuclear.',
    levelHighlight:
      'Nivel Medio (NM): aborda los 5 temas nucleares (A–E) con énfasis en modelación gráfica, incertidumbres experimentales y leyes de conservación.',
    coreTopics: [
      {
        title: 'Tema A: Espacio, tiempo y movimiento',
        detail: 'Cinemática (gráficos v-t), leyes de Newton, momento lineal, trabajo, energía y potencia.',
      },
      {
        title: 'Tema B: Naturaleza corpuscular de la materia',
        detail: 'Transferencia térmica, efecto invernadero, leyes de gases ideales y circuitos eléctricos de CC.',
      },
      {
        title: 'Tema C: Comportamiento ondulatorio',
        detail: 'Movimiento armónico simple, modelo de ondas, reflexión/refracción, ondas estacionarias y efecto Doppler.',
      },
      {
        title: 'Tema D y E: Campos y Física Nuclear/Cuántica',
        detail: 'Campos gravitatorio, eléctrico y magnético; estructura atómica, desintegración radiactiva, fisión y fusión estelar.',
      },
    ],
    assessments: [
      { component: 'Prueba 1 (1A test + 1B análisis de datos)', weightOrFormat: '36% · 1h 30m (cuadernillo de datos)' },
      { component: 'Prueba 2: Resolución de problemas físicos', weightOrFormat: '44% · 1h 30m (cálculo y modelación)' },
      { component: 'Evaluación Interna: Investigación Científica', weightOrFormat: '20% · Incertidumbres y análisis gráfico' },
    ],
    commandTerms: ['Calcular', 'Derivar', 'Determinar', 'Explicar', 'Sugerir'],
  },
  {
    id: 'quimica-nm',
    name: 'Química',
    shortName: 'Química',
    group: 'Grupo 4',
    groupTitle: 'Ciencias',
    level: 'NM',
    summary:
      'Nueva guía IB (2025) articulada en dos grandes ejes complementarios: Estructura (cómo se organiza la materia) y Reactividad (cómo y por qué cambia).',
    levelHighlight:
      'Nivel Medio (NM): integra estequiometría, modelos de enlace, periodicidad, química orgánica, termoquímica, cinética y transferencia de protones y electrones.',
    coreTopics: [
      {
        title: 'Estructura 1 y 2: Átomos, mol y enlaces',
        detail: 'Configuración electrónica, masa molar y gases ideales; modelos de enlace iónico, covalente y metálico.',
      },
      {
        title: 'Estructura 3: Clasificación de la materia',
        detail: 'Tendencias periódicas (radio, energía de ionización, electronegatividad) y grupos funcionales orgánicos.',
      },
      {
        title: 'Reactividad 1 y 2: Energía, rapidez y equilibrio',
        detail: 'Cambios de entalpía, ley de Hess, teoría de colisiones, catalizadores y principio de Le Chatelier.',
      },
      {
        title: 'Reactividad 3: Mecanismos de cambio químico',
        detail: 'Reacciones ácido-base (Brønsted-Lowry, pH) y reacciones redox (estados de oxidación y pilas).',
      },
    ],
    assessments: [
      { component: 'Prueba 1 (1A múltiple + 1B datos/técnicas)', weightOrFormat: '36% · 1h 30m (cuadernillo químico)' },
      { component: 'Prueba 2: Estequiometría y mecanismos', weightOrFormat: '44% · 1h 30m (respuesta extendida)' },
      { component: 'Evaluación Interna: Investigación Científica', weightOrFormat: '20% · Experimentación y análisis' },
    ],
    commandTerms: ['Deducir', 'Predecir', 'Calcular', 'Explicar', 'Justificar'],
  },
  {
    id: 'sas-nm',
    name: 'Sistemas Ambientales y Sociedades (SAS)',
    shortName: 'SAS',
    group: 'Grupo 4',
    groupTitle: 'Ciencias (Transdisciplinario G3–G4)',
    level: 'NM',
    summary:
      'Asignatura puente entre Ciencias e Individuos y Sociedades (guía 2026) que estudia sistemas ecológicos, flujos de materia y estrategias de sostenibilidad global.',
    levelHighlight:
      'Nivel Medio (NM): enfatiza el pensamiento sistémico (entradas, salidas, bucles de retroalimentación), sistemas de valor ambiental (EVA) y gestión de recursos.',
    coreTopics: [
      {
        title: 'Tópicos 1 y 2: Fundamentos y Ecología',
        detail: 'Sistemas ambientales, sostenibilidad, pirámides tróficas, productividad (PPN/PPB) y ciclos biogeoquímicos.',
      },
      {
        title: 'Tópicos 3 y 4: Biodiversidad y Agua',
        detail: 'Especiación, Lista Roja UICN, estrategias de conservación, seguridad hídrica y sistemas acuáticos.',
      },
      {
        title: 'Tópicos 5 y 6: Suelo, Atmósfera y Clima',
        detail: 'Sistemas agrícolas y edáficos, capa de ozono estratosférico, efecto invernadero y mitigación climática.',
      },
      {
        title: 'Tópicos 7 y 8: Recursos y Sistemas Humanos',
        detail: 'Transición energética, gestión de residuos, dinámica poblacional, huella ecológica y capacidad de carga.',
      },
    ],
    assessments: [
      { component: 'Prueba 1: Folleto de estudio de caso', weightOrFormat: '25% · 1h (datos de un ecosistema real)' },
      { component: 'Prueba 2: Respuesta corta y ensayos', weightOrFormat: '50% · 2h (evaluación socioambiental)' },
      { component: 'Evaluación Interna: Indagación Ambiental', weightOrFormat: '25% · Estudio de campo o datos' },
    ],
    commandTerms: ['Evaluar', 'Justificar', 'Discutir', 'Distinguir', 'Sugerir'],
  },
  {
    id: 'cdes-nm',
    name: 'Ciencias del Deporte, el Ejercicio y la Salud (CDES)',
    shortName: 'CDES',
    group: 'Grupo 4',
    groupTitle: 'Ciencias',
    level: 'NM',
    summary:
      'Nueva guía IB (2026) que integra anatomía, fisiología del ejercicio, biomecánica del movimiento humano y psicología deportiva para optimizar salud y rendimiento.',
    levelHighlight:
      'Nivel Medio (NM): conecta los tres temas troncales (Fisiología, Biomecánica y Psicología motora) con experimentos de frecuencia cardíaca, VO₂ y aprendizaje motor.',
    coreTopics: [
      {
        title: 'Tema A: Fisiología del ejercicio y nutrición',
        detail: 'Comunicación nerviosa y endocrina, homeostasis, sistemas energéticos (ATP-PC, glucólisis, aeróbico), sistema cardiorrespiratorio y macronutrientes.',
      },
      {
        title: 'Tema B: Biomecánica del deporte',
        detail: 'Leyes de Newton aplicadas al movimiento deportivo, palancas anatómicas, centro de masa, momento angular y dinámica de fluidos.',
      },
      {
        title: 'Tema C: Psicología deportiva y aprendizaje motor',
        detail: 'Motivación intrínseca/extrínseca, activación y ansiedad (U invertida), procesamiento de información y retroalimentación motora.',
      },
    ],
    assessments: [
      { component: 'Prueba 1 (1A múltiple + 1B datos)', weightOrFormat: '36% · 1h 30m (interpretación fisiológica)' },
      { component: 'Prueba 2: Respuestas estructuradas', weightOrFormat: '44% · 1h 30m (aplicación deportiva)' },
      { component: 'Evaluación Interna: Investigación Experimental', weightOrFormat: '20% · Estudio fisiológico o biomecánico' },
    ],
    commandTerms: ['Analizar', 'Explicar', 'Aplicar', 'Evaluar', 'Distinguir'],
  },
  {
    id: 'mat-aa-nm',
    name: 'Matemáticas: Análisis y Enfoques',
    shortName: 'Mat. Análisis y Enfoques',
    group: 'Grupo 5',
    groupTitle: 'Matemáticas',
    level: 'NM',
    summary:
      'Enfoque formal, algebraico y deductivo orientado a demostraciones, manipulación simbólica sin calculadora (Prueba 1) y cálculo diferencial e integral.',
    levelHighlight:
      'Nivel Medio (NM): destaca por su Prueba 1 totalmente sin calculadora (dominio de exponentes, logaritmos, identidades trigonométricas y derivación/integración exacta).',
    coreTopics: [
      {
        title: '1. Número y Álgebra',
        detail: 'Notación científica, progresiones aritméticas y geométricas, logaritmos y teorema del binomio.',
      },
      {
        title: '2. Funciones',
        detail: 'Funciones lineales, cuadráticas, exponenciales, logarítmicas y racionales; dominio, inversa y transformaciones.',
      },
      {
        title: '3. Geometría y Trigonometría',
        detail: 'Trigonometría 3D, radianes, círculo unitario, identidades trigonométricas, ley de senos y cosenos.',
      },
      {
        title: '4. Estadística y Probabilidad · 5. Cálculo',
        detail: 'Regresión, probabilidad condicional, binomial y normal; límites, derivadas, optimización e integrales definidas.',
      },
    ],
    assessments: [
      { component: 'Prueba 1: Sin calculadora', weightOrFormat: '40% · 1h 30m (fluidez algebraica exacta)' },
      { component: 'Prueba 2: Con calculadora gráfica (GDC)', weightOrFormat: '40% · 1h 30m (aplicación extendida)' },
      { component: 'Evaluación Interna: Exploración Matemática', weightOrFormat: '20% · Investigación escrita (12–20 págs.)' },
    ],
    commandTerms: ['Demostrar que', 'Hallar', 'Escribir', 'Determinar', 'Resolver'],
  },
  {
    id: 'mat-ai-nm',
    name: 'Matemáticas: Aplicaciones e Interpretación',
    shortName: 'Mat. Aplicaciones e Interp.',
    group: 'Grupo 5',
    groupTitle: 'Matemáticas',
    level: 'NM',
    summary:
      'Enfoque práctico y tecnológico centrado en modelación matemática de fenómenos reales, estadística inferencial, matemática financiera y uso intensivo de GDC.',
    levelHighlight:
      'Nivel Medio (NM): permite calculadora gráfica en ambas pruebas y profundiza en pruebas de hipótesis (Chi-cuadrado, prueba t), diagramas de Voronoi y finanzas.',
    coreTopics: [
      {
        title: '1. Número y Álgebra Aplicada',
        detail: 'Cotas de error y porcentaje de error, matemática financiera (interés compuesto, amortización y depreciación).',
      },
      {
        title: '2. Modelación con Funciones',
        detail: 'Ajuste de modelos lineales, exponenciales, cuadráticos y sinusoidales a conjuntos de datos reales.',
      },
      {
        title: '3. Geometría y Espacio Práctico',
        detail: 'Volumen y área superficial de sólidos compuestos, diagramas de Voronoi y trigonometría aplicada.',
      },
      {
        title: '4. Estadística Inferencial · 5. Cálculo de Cambio',
        detail: 'Correlación de Pearson, regresión, prueba Chi-cuadrado de independencia, prueba t y tasas de cambio/optimización.',
      },
    ],
    assessments: [
      { component: 'Prueba 1: Respuesta corta (con GDC)', weightOrFormat: '40% · 1h 30m (uso de tecnología)' },
      { component: 'Prueba 2: Respuesta extensa (con GDC)', weightOrFormat: '40% · 1h 30m (modelación contextual)' },
      { component: 'Evaluación Interna: Exploración Matemática', weightOrFormat: '20% · Modelación estadística o real' },
    ],
    commandTerms: ['Estimar', 'Modelar', 'Interpretar', 'Comentar', 'Calcular'],
  },
  {
    id: 'artes-visuales-nm',
    name: 'Artes Visuales',
    shortName: 'Artes Visuales',
    group: 'Grupo 6',
    groupTitle: 'Artes',
    level: 'NM',
    summary:
      'Curso práctico y crítico basado en la indagación artística: experimentar con medios, conectar obras con contextos culturales y comunicar significado en exhibición.',
    levelHighlight:
      'Nivel Medio (NM): evaluación continua mediante portafolio de proceso, estudio comparativo de conexiones y exhibición curada de obras resueltas (sin examen escrito tradicional).',
    coreTopics: [
      {
        title: 'Indagaciones de Creación Artística',
        detail: 'Experimentación bidimensional, tridimensional y digital; dominio de técnica, composición, luz y color.',
      },
      {
        title: 'Conexión del Arte con Contextos',
        detail: 'Análisis formal, iconográfico y cultural comparando obras propias con artistas históricos y contemporáneos.',
      },
      {
        title: 'Comunicación y Práctica Curatorial',
        detail: 'Coherencia conceptual, intención del artista, montaje espacial y redacción de textos curatoriales.',
      },
    ],
    assessments: [
      { component: 'Portafolio de Indagaciones Artísticas', weightOrFormat: '40% · Pantallas de proceso y técnica' },
      { component: 'Estudio de Conexiones (Comparativo)', weightOrFormat: '20% · Obra propia + 2 referentes culturales' },
      { component: 'Obras Resueltas y Exhibición', weightOrFormat: '40% · Piezas terminadas + texto curatorial' },
    ],
    commandTerms: ['Analizar formalmente', 'Comparar', 'Sintetizar', 'Justificar', 'Evaluar'],
  },
];

export function getIBSubjectById(id: IBSubjectId): IBSubjectGuide | null {
  if (id === 'todas') return null;
  return IB_SUBJECTS.find((s) => s.id === id) || null;
}
