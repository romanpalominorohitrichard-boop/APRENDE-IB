import { Difficulty, IBSubjectId } from '../types';

export interface IBExamQuestion {
  id: string;
  subjectId: Exclude<IBSubjectId, 'todas'>;
  subjectLabel: string;
  topicTag: string;
  difficulty: Difficulty;
  commandTerm: string;
  question: string;
  options: string[];
  correctIndex: number;
  hints: [string, string]; // 2 progressive hints
  explanation: string;
}

export const IB_EXAM_QUESTIONS: IBExamQuestion[] = [
  // =========================================================================
  // GRUPO 1: LENGUA A: LITERATURA (NS)
  // =========================================================================
  {
    id: 'la-1',
    subjectId: 'lengua-a-ns',
    subjectLabel: 'Lengua A: Literatura (NS)',
    topicTag: 'Lectores, escritores y textos',
    difficulty: 'Fácil',
    commandTerm: 'Identificar',
    question: '¿Qué recurso narrativo emplea un autor cuando intercala recuerdos del pasado dentro del presente cronológico del relato para explicar una motivación del personaje?',
    options: [
      'Analepsis temporal (flashback)',
      'Prolepsis narrativa (flashforward)',
      'Elipsis cronológica deliberada',
      'Metalepsis diegética inversa',
    ],
    correctIndex: 0,
    hints: [
      'El prefijo griego "ana-" alude a un movimiento hacia atrás en el tiempo.',
      'Es la técnica opuesta a la anticipación o prolepsis.',
    ],
    explanation: 'La analepsis o retrospección rompe la linealidad temporal para evocar hechos anteriores que iluminan el conflicto presente.',
  },
  {
    id: 'la-2',
    subjectId: 'lengua-a-ns',
    subjectLabel: 'Lengua A: Literatura (NS)',
    topicTag: 'Intertextualidad · Prueba 2',
    difficulty: 'Intermedio',
    commandTerm: 'Analizar',
    question: 'En un ensayo comparativo de la Prueba 2 del IB, ¿qué enfoque demuestra con mayor rigor el área de "Intertextualidad: conexión de textos"?',
    options: [
      'Contrastar las tramas principales de ambas novelas en secciones separadas antes de resumir similitudes',
      'Examinar cómo dos autores de distintos contextos abordan una cuestión similar mediante decisiones formales divergentes',
      'Comparar las biografías históricas de ambos escritores explicando sus influencias editoriales de forma paralela',
      'Evaluar la recepción crítica contemporánea de cada obra citando exclusivamente reseñas académicas externas',
    ],
    correctIndex: 1,
    hints: [
      'La Prueba 2 exige comparación integrada, no resúmenes aislados.',
      'Enfócate en la relación entre forma/técnica literaria y significado.',
    ],
    explanation: 'La Prueba 2 valora la comparación sostenida entre técnicas autorales (voz, simbología, estructura) y cómo estas construyen sentido frente a la pregunta elegida.',
  },
  {
    id: 'la-3',
    subjectId: 'lengua-a-ns',
    subjectLabel: 'Lengua A: Literatura (NS)',
    topicTag: 'Ensayo del NS · Tiempo y espacio',
    difficulty: 'Avanzado',
    commandTerm: 'Evaluar',
    question: 'Para el Ensayo del Nivel Superior (1,200–1,500 palabras), ¿cuál de las siguientes líneas de indagación cumple íntegramente con los requisitos oficiales del IB?',
    options: [
      '¿Cómo dialogan la fragmentación temporal de Pedro Páramo y el realismo de Cien años de soledad frente al caciquismo?',
      '¿Cómo emplea Juan Rulfo las voces espectrales en Pedro Páramo para representar la parálisis moral de Comala?',
      '¿Por qué la crítica literaria latinoamericana considera Pedro Páramo una novela precursora del Boom de los sesenta?',
      '¿Qué acontecimientos históricos reales de la Revolución Mexicana inspiraron el argumento central de la novela Pedro Páramo?',
    ],
    correctIndex: 1,
    hints: [
      'El Ensayo del NS exige enfocarse en UNA sola obra y un aspecto literario específico.',
      'Debe articular técnica formal ("cómo") con efecto o tema ("para qué").',
    ],
    explanation: 'El Ensayo del NS investiga una línea de indagación literaria enfocada en una única obra estudiada, conectando técnicas autorales concretas con la construcción de significado.',
  },

  // =========================================================================
  // GRUPO 2: INGLÉS B (NS) — Preguntas en inglés con guía en español
  // =========================================================================
  {
    id: 'ib-eng-1',
    subjectId: 'ingles-b-ns',
    subjectLabel: 'Inglés B (NS)',
    topicTag: 'Human Ingenuity · Paper 2 Reading',
    difficulty: 'Fácil',
    commandTerm: 'Identify',
    question: 'Read the excerpt: "While algorithmic feeds streamline content discovery, critics warn they inadvertently narrow cultural curiosity by rewarding predictable choices." What does "inadvertently" mean in this context?',
    options: [
      'Deliberately, with full intent',
      'Unintentionally, without meaning to',
      'Reluctantly, under social pressure',
      'Temporarily, for a brief period',
    ],
    correctIndex: 1,
    hints: [
      'Guía: Observa el prefijo negativo "in-" junto a "advertent" (con intención o atención).',
      'Guía: Los críticos señalan un efecto secundario no buscado por los usuarios.',
    ],
    explanation: '"Inadvertently" significa "sin intención / inadvertidamente". En Paper 2 (Reading), inferir vocabulario por contexto evita traducciones literales erróneas.',
  },
  {
    id: 'ib-eng-2',
    subjectId: 'ingles-b-ns',
    subjectLabel: 'Inglés B (NS)',
    topicTag: 'Sharing the Planet · Paper 1 Text Types',
    difficulty: 'Intermedio',
    commandTerm: 'Select',
    question: 'For Paper 1 (HL), your school asks you to persuade local authorities to fund urban wetlands conservation using formal evidence and a clear call to action. Which text type and register are MOST appropriate?',
    options: [
      'A casual personal diary entry reflecting privately on weekend walks through local parks',
      'A formal open letter with structured headings, objective evidence, and persuasive rhetorical appeals',
      'A creative short story dramatizing dialogue between two displaced birds in an urban park',
      'An informal community blog post relying heavily on colloquial idioms and humorous anecdotes',
    ],
    correctIndex: 1,
    hints: [
      'Guía: Evalúa la audiencia ("local authorities") y el propósito ("persuade with formal evidence").',
      'Guía: En Paper 1, el Criterio C (Conceptual Understanding) exige alinear audiencia, propósito y tipo textual.',
    ],
    explanation: 'Una propuesta formal o carta abierta con registro formal y estructura clara responde directamente al receptor institucional y al propósito persuasivo exigido en Paper 1.',
  },
  {
    id: 'ib-eng-3',
    subjectId: 'ingles-b-ns',
    subjectLabel: 'Inglés B (NS)',
    topicTag: 'HL Literature & Identities · Paper 2',
    difficulty: 'Avanzado',
    commandTerm: 'Infer',
    question: 'In an HL literary extract, a protagonist switches from her heritage dialect at home to clipped, hyper-formal English at her corporate interview, feeling "as if wearing borrowed armour." What theme does this metaphor primarily convey?',
    options: [
      'Generational conflict caused by rapid economic migration into industrial cities',
      'Linguistic code-switching as a protective yet alienating performance of identity',
      'Institutional preference for regional oral dialects over standardized written grammar',
      'Professional anxiety triggered by rigid corporate hierarchies and long working hours',
    ],
    correctIndex: 1,
    hints: [
      'Guía: Analiza la metáfora "borrowed armour" (armadura prestada) vinculada al tema Identities.',
      'Guía: El cambio de registro refleja tensión entre pertenencia cultural y presión social.',
    ],
    explanation: 'La metáfora muestra el cambio de código lingüístico ("code-switching") como estrategia de defensa social que, a la vez, genera distancia respecto a la identidad propia.',
  },

  // =========================================================================
  // GRUPO 3: HISTORIA (NS)
  // =========================================================================
  {
    id: 'hist-1',
    subjectId: 'historia-ns',
    subjectLabel: 'Historia (NS)',
    topicTag: 'Prueba 1 · Análisis OPVL',
    difficulty: 'Fácil',
    commandTerm: 'Evaluar',
    question: 'Al analizar un discurso radial emitido por un gobierno en plena guerra para evaluar su utilidad como fuente histórica (Prueba 1), ¿qué representa una LIMITACIÓN clave vinculada a su propósito?',
    options: [
      'Permite confirmar con exactitud la fecha oficial y el tono retórico del liderazgo estatal',
      'Busca sostener la moral pública mediante propaganda, omitiendo reveses militares o disidencias internas',
      'Refleja directamente la ideología dominante del gobierno durante el clímax del conflicto bélico',
      'Proviene de un archivo estatal contemporáneo conservado íntegramente en su idioma original',
    ],
    correctIndex: 1,
    hints: [
      'Piensa en la diferencia entre Valor (lo que revela) y Limitación (lo que distorsiona u oculta).',
      'Todo discurso oficial en conflicto busca persuadir a la población.',
    ],
    explanation: 'En el método OPVL (Origen, Propósito, Valor, Limitación), el propósito propagandístico es valioso para estudiar el discurso oficial, pero limita su fiabilidad como relato objetivo de los hechos.',
  },
  {
    id: 'hist-2',
    subjectId: 'historia-ns',
    subjectLabel: 'Historia (NS)',
    topicTag: 'Prueba 2 · Estados Autoritarios y Guerra Fría',
    difficulty: 'Intermedio',
    commandTerm: 'Comparar',
    question: '¿Qué combinación de factores resultó decisiva tanto para consolidar el poder en Estados autoritarios del siglo XX como para sostener su alineamiento durante la Guerra Fría?',
    options: [
      'La disolución inmediata de las fuerzas armadas regulares y la apertura irrestricta del debate parlamentario',
      'La articulación entre coerción estatal selectiva y propaganda ideológica respaldada por políticas sociales estratégicas',
      'La sustitución del aparato burocrático estatal por plebiscitos anuales vinculantes supervisados por organismos neutrales',
      'La suspensión permanente del comercio exterior acompañada por el aislamiento diplomático frente a ambas superpotencias',
    ],
    correctIndex: 1,
    hints: [
      'Ningún régimen autoritario se sostiene únicamente por la fuerza indefinida.',
      'Considera los conceptos IB de "coerción" frente a "persuasión / consenso".',
    ],
    explanation: 'Los ensayos de Prueba 2 destacan que la consolidación autoritaria combinó represión de opositores con propaganda, educación y medidas económicas/sociales para ganar apoyo.',
  },
  {
    id: 'hist-3',
    subjectId: 'historia-ns',
    subjectLabel: 'Historia (NS)',
    topicTag: 'Prueba 3 (NS) · Historia de las Américas',
    difficulty: 'Avanzado',
    commandTerm: 'Examinar',
    question: 'En la sección de la Prueba 3 (NS) sobre la Guerra Fría en las Américas, ¿qué consecuencia directa tuvo la Doctrina de Seguridad Nacional aplicada en varios países sudamericanos durante las décadas de 1960 y 1970?',
    options: [
      'Priorizó exclusivamente la inversión multilateral en infraestructura agraria para desactivar tensiones rurales mediante reforma fiscal',
      'Redefinió al enemigo interno ideológico dentro del propio Estado, legitimando golpes militares y represión sistemática',
      'Estableció tribunales civiles supranacionales en la OEA para juzgar preventivamente intervenciones extranjeras en el continente',
      'Limitó la doctrina militar estrictamente a la defensa de fronteras marítimas reduciendo el rol político castrense',
    ],
    correctIndex: 1,
    hints: [
      'Analiza cómo cambió el foco de las fuerzas armadas de defensa externa a control político interno.',
      'Relaciónalo con la Operación Cóndor y las dictaduras del Cono Sur.',
    ],
    explanation: 'La Doctrina de Seguridad Nacional orientó a los ejércitos hacia la contrainsurgencia interna bajo la lógica bipolar de la Guerra Fría, legitimando regímenes autoritarios.',
  },

  // =========================================================================
  // GRUPO 3: GESTIÓN EMPRESARIAL (NM)
  // =========================================================================
  {
    id: 'gest-1',
    subjectId: 'gestion-nm',
    subjectLabel: 'Gestión Empresarial (NM)',
    topicTag: 'Unidad 3 · Finanzas y Cuentas',
    difficulty: 'Fácil',
    commandTerm: 'Calcular',
    question: 'Una empresa cooperativa andina tiene costos fijos mensuales de S/ 6,000. Vende cada frasco de miel orgánica a S/ 35 y su costo variable unitario es S/ 20. ¿Cuál es su punto de equilibrio mensual?',
    options: ['300 frascos', '400 frascos', '500 frascos', '600 frascos'],
    correctIndex: 1,
    hints: [
      'Calcula primero el margen de contribución unitario: Precio - Costo Variable.',
      'Divide los Costos Fijos (6,000) entre el margen de contribución (15).',
    ],
    explanation: 'Margen de contribución = 35 - 20 = S/ 15 por unidad. Punto de equilibrio = 6,000 / 15 = 400 frascos para cubrir todos los costos sin pérdidas ni ganancias.',
  },
  {
    id: 'gest-2',
    subjectId: 'gestion-nm',
    subjectLabel: 'Gestión Empresarial (NM)',
    topicTag: 'Unidad 2 y 4 · RRHH y Marketing',
    difficulty: 'Intermedio',
    commandTerm: 'Distinguir',
    question: 'Según la matriz de Ansoff, si una empresa peruana decide lanzar un nuevo servicio de software educativo dirigido a su mismo segmento de colegios actuales, está aplicando una estrategia de:',
    options: ['Penetración de mercado', 'Desarrollo de producto', 'Desarrollo de mercado', 'Diversificación'],
    correctIndex: 1,
    hints: [
      'Verifica qué cambia y qué permanece igual: ¿cambia el producto o cambia el mercado?',
      'Nuevo producto + mercado existente = ...',
    ],
    explanation: 'En la matriz de Ansoff, ofrecer un producto nuevo a clientes o mercados ya existentes corresponde a Desarrollo de Producto (riesgo medio).',
  },
  {
    id: 'gest-3',
    subjectId: 'gestion-nm',
    subjectLabel: 'Gestión Empresarial (NM)',
    topicTag: 'Unidad 3 · Liquidez vs. Rentabilidad',
    difficulty: 'Avanzado',
    commandTerm: 'Evaluar',
    question: 'Una empresa muestra un margen de beneficio neto del 22%, pero presenta un ratio de liquidez corriente de 0.65 y escasez de efectivo. ¿Qué diagnóstico financiero de Prueba 2 es el más preciso?',
    options: [
      'Presenta insolvencia comercial estructural porque sus costos variables superan el precio de venta unitario',
      'Es rentable contablemente, pero sufre iliquidez a corto plazo por exceso de crédito o inventario inmovilizado',
      'Requiere reducir inmediatamente su precio unitario para elevar el margen de contribución en cuentas por pagar',
      'Muestra exceso de capital de trabajo ocioso porque sus activos corrientes superan el pasivo circulante',
    ],
    correctIndex: 1,
    hints: [
      'Rentabilidad (beneficio sobre ventas) y liquidez (efectivo para pagar deudas a corto plazo) miden cosas distintas.',
      'Un ratio corriente < 1 indica que los pasivos corrientes superan a los activos corrientes.',
    ],
    explanation: 'Muchas empresas rentables quiebran por falta de liquidez ("overtrading"): el efectivo queda atrapado en cuentas por cobrar o existencias antes de poder pagar deudas inmediatas.',
  },

  // =========================================================================
  // GRUPO 3: SOCIEDAD DIGITAL (NM)
  // =========================================================================
  {
    id: 'sd-1',
    subjectId: 'sociedad-digital-nm',
    subjectLabel: 'Sociedad Digital (NM)',
    topicTag: 'Datos y Algoritmos',
    difficulty: 'Fácil',
    commandTerm: 'Explicar',
    question: '¿Qué ocurre cuando un sistema de Inteligencia Artificial de selección laboral se entrena con historiales de contratación pasados que reflejan desigualdad?',
    options: [
      'El algoritmo neutraliza sesgos humanos aplicando ponderaciones estadísticas totalmente imparciales',
      'El modelo reproduce y amplifica el sesgo algorítmico del entrenamiento',
      'El sistema descarta atributos sesgados priorizando competencias objetivas actuales',
      'La arquitectura predictiva corrige brechas salariales mediante ajustes aleatorios equilibrados',
    ],
    correctIndex: 1,
    hints: [
      'Los modelos de aprendizaje automático aprenden patrones a partir de los datos históricos que reciben.',
      'Principio clave: "datos sesgados producen decisiones automatizadas sesgadas".',
    ],
    explanation: 'En Sociedad Digital, el sesgo algorítmico surge cuando conjuntos de datos no representativos o históricamente sesgados hacen que los sistemas reproduzcan discriminación a escala.',
  },
  {
    id: 'sd-2',
    subjectId: 'sociedad-digital-nm',
    subjectLabel: 'Sociedad Digital (NM)',
    topicTag: 'Redes, Medios y Poder',
    difficulty: 'Intermedio',
    commandTerm: 'Examinar',
    question: '¿Cómo afecta el fenómeno de "cámara de eco" (echo chamber) en las redes sociales al contexto político y social estudiado en Sociedad Digital?',
    options: [
      'Amplía la exposición a argumentos contrarios mediante curaduría neutral, moderando las posturas extremas',
      'Prioriza contenidos afines mediante filtrado algorítmico, reforzando creencias previas y polarizando el debate',
      'Sustituye la personalización comercial por foros deliberativos verificados que equilibran cada tendencia política',
      'Atenúa el sesgo de confirmación al exigir verificación cruzada obligatoria antes de compartir noticias',
    ],
    correctIndex: 1,
    hints: [
      'Los algoritmos de recomendación maximizan la permanencia mostrando contenido que confirma creencias previas.',
      'Relaciona los conceptos de Poder, Expresión e Identidad.',
    ],
    explanation: 'Las cámaras de eco reducen la exposición a perspectivas diversas, fortaleciendo la polarización y dificultando el consenso democrático informado.',
  },
  {
    id: 'sd-3',
    subjectId: 'sociedad-digital-nm',
    subjectLabel: 'Sociedad Digital (NM)',
    topicTag: 'IA y Robótica · Valores y Ética',
    difficulty: 'Avanzado',
    commandTerm: 'Evaluar',
    question: 'Al evaluar la implementación de sistemas biométricos de reconocimiento facial en escuelas públicas, ¿qué tensión ética central exige equilibrar la rúbrica de Sociedad Digital?',
    options: [
      'Eficiencia operativa y seguridad frente a privacidad biométrica, consentimiento informado y vigilancia permanente',
      'Estandarización del currículo nacional frente a autonomía docente en evaluaciones formativas presenciales',
      'Sostenibilidad energética de centros de datos frente a renovación anual de licencias ofimáticas',
      'Cobertura inalámbrica en aulas rurales frente a distribución equitativa de dispositivos portátiles',
    ],
    correctIndex: 0,
    hints: [
      'Los datos biométricos (rostro, huella) son inmutables: no se pueden cambiar como una contraseña si se filtran.',
      'Contrapón un beneficio funcional con un riesgo sobre derechos digitales de menores.',
    ],
    explanation: 'Las respuestas sólidas de Prueba 1/2 en Sociedad Digital contrastan los beneficios de eficiencia/seguridad con implicaciones irreversibles sobre privacidad, poder institucional y datos sensibles.',
  },

  // =========================================================================
  // GRUPO 4: BIOLOGÍA (NM)
  // =========================================================================
  {
    id: 'bio-1',
    subjectId: 'biologia-nm',
    subjectLabel: 'Biología (NM)',
    topicTag: 'Tema A y B · Células y Membranas',
    difficulty: 'Fácil',
    commandTerm: 'Explicar',
    question: '¿Qué propiedad de la bicapa fosfolipídica explica que las membranas celulares sean selectivamente permeables frente a iones cargados?',
    options: [
      'Las colas hidrofóbicas apolares bloquean el paso libre de iones y solutos polares',
      'Las cabezas fosfato hidrofílicas impiden completamente la difusión pasiva de gases apolares',
      'El colesterol intercalado bloquea el transporte pasivo de moléculas pequeñas no polares',
      'Las proteínas periféricas destruyen el gradiente electroquímico mediante hidrólisis pasiva constante',
    ],
    correctIndex: 0,
    hints: [
      'Recuerda el modelo de mosaico fluido: cabezas hidrofílicas al exterior, colas hidrofóbicas al centro.',
      'Las moléculas polares o con carga necesitan proteínas canal o bomba para cruzar la zona apolar.',
    ],
    explanation: 'El núcleo hidrofóbico de ácidos grasos repele iones y solutos hidrofílicos, haciendo indispensable el transporte facilitado o activo mediante proteínas transmembrana.',
  },
  {
    id: 'bio-2',
    subjectId: 'biologia-nm',
    subjectLabel: 'Biología (NM)',
    topicTag: 'Tema C · Enzimas y Metabolismo',
    difficulty: 'Intermedio',
    commandTerm: 'Deducir',
    question: 'En un experimento enzimático, al aumentar la concentración de sustrato el efecto de un inhibidor desaparece progresivamente hasta alcanzar la misma velocidad máxima (Vmáx). ¿De qué tipo de inhibición se trata?',
    options: [
      'Inhibición no competitiva reversible',
      'Inhibición competitiva reversible',
      'Desnaturalización térmica permanente',
      'Inhibición alostérica irreversible',
    ],
    correctIndex: 1,
    hints: [
      'El sustrato y el inhibidor compiten por el mismo sitio activo de la enzima.',
      'Si agregas muchísimo sustrato, este desplaza al inhibidor por probabilidad.',
    ],
    explanation: 'En la inhibición competitiva, el exceso de sustrato supera al inhibidor en la competencia por el sitio activo, permitiendo alcanzar la misma Vmáx (aunque con mayor Km).',
  },
  {
    id: 'bio-3',
    subjectId: 'biologia-nm',
    subjectLabel: 'Biología (NM)',
    topicTag: 'Tema D · Genética y Continuidad',
    difficulty: 'Avanzado',
    commandTerm: 'Predecir',
    question: 'Durante la replicación semiconservativa del ADN, ¿por qué la hebra rezagada requiere fragmentos de Okazaki mientras la hebra líder se sintetiza de forma continua?',
    options: [
      'La helicasa desenrolla únicamente una cadena parental obligando a copiar la otra tras terminar la mitosis',
      'La ADN polimerasa III solo añade nucleótidos en sentido 5’→3’, exigiendo síntesis discontinua en la plantilla antiparalela',
      'La ARN primasa bloquea la horquilla en la hebra líder mientras la ligasa reemplaza las bases de uracilo',
      'La ADN polimerasa I sintetiza exclusivamente en sentido 3’→5’ generando segmentos discontinuos en la cadena molde',
    ],
    correctIndex: 1,
    hints: [
      'Las dos cadenas de la doble hélice son antiparalelas.',
      'La ADN polimerasa únicamente polimeriza agregando nucleótidos al extremo 3’-OH libre.',
    ],
    explanation: 'Como las cadenas son antiparalelas y la ADN polimerasa III solo añade nucleótidos en sentido 5’→3’, la hebra rezagada se sintetiza por tramos cortos (fragmentos de Okazaki) que luego une la ADN ligasa.',
  },

  // =========================================================================
  // GRUPO 4: FÍSICA (NM)
  // =========================================================================
  {
    id: 'fis-1',
    subjectId: 'fisica-nm',
    subjectLabel: 'Física (NM)',
    topicTag: 'Tema A · Espacio, tiempo y movimiento',
    difficulty: 'Fácil',
    commandTerm: 'Determinar',
    question: 'En un gráfico de velocidad frente al tiempo (v–t) de un móvil con aceleración constante, ¿qué representa el área bajo la curva entre dos instantes t₁ y t₂?',
    options: [
      'La aceleración instantánea media del móvil',
      'El desplazamiento neto recorrido en ese intervalo',
      'La tasa de variación de la fuerza neta',
      'La velocidad final alcanzada en ese tramo',
    ],
    correctIndex: 1,
    hints: [
      'Piensa en las unidades al multiplicar el eje vertical (m/s) por el eje horizontal (s).',
      'La pendiente del gráfico v–t da la aceleración; el área da...',
    ],
    explanation: 'El área bajo el gráfico velocidad-tiempo equivale a ∫v dt, que corresponde al desplazamiento del móvil en metros.',
  },
  {
    id: 'fis-2',
    subjectId: 'fisica-nm',
    subjectLabel: 'Física (NM)',
    topicTag: 'Tema B · Gases Ideales y Energía',
    difficulty: 'Intermedio',
    commandTerm: 'Calcular',
    question: 'Un gas ideal contenido en un recipiente rígido (volumen constante) pasa de 300 K a 450 K. Si su presión inicial era 120 kPa, ¿cuál será la nueva presión?',
    options: ['80 kPa', '150 kPa', '180 kPa', '240 kPa'],
    correctIndex: 2,
    hints: [
      'Aplica la ecuación de los gases ideales PV = nRT con n, R y V constantes.',
      'P₁ / T₁ = P₂ / T₂ (temperatura siempre en Kelvin).',
    ],
    explanation: 'Como P es directamente proporcional a T en Kelvin a volumen constante: P₂ = 120 × (450 / 300) = 120 × 1.5 = 180 kPa.',
  },
  {
    id: 'fis-3',
    subjectId: 'fisica-nm',
    subjectLabel: 'Física (NM)',
    topicTag: 'Tema C y E · Ondas y Física Cuántica',
    difficulty: 'Avanzado',
    commandTerm: 'Explicar',
    question: 'En el efecto fotoeléctrico, al duplicar la intensidad de una luz monocromática cuya frecuencia ya supera la frecuencia umbral f₀, ¿qué sucede con los fotoelectrones emitidos?',
    options: [
      'Se duplica la energía cinética máxima de cada fotoelectrón manteniendo constante la corriente fotoeléctrica',
      'Se duplica la corriente fotoeléctrica (electrones por segundo) manteniendo constante la energía cinética máxima',
      'Disminuye la función trabajo del metal permitiendo emitir electrones con menor frecuencia umbral',
      'Aumentan tanto el potencial de frenado como la energía individual de cada fotón incidente',
    ],
    correctIndex: 1,
    hints: [
      'Recuerda la ecuación de Einstein: E_k(max) = hf - Φ.',
      'Mayor intensidad significa más fotones por segundo, pero cada fotón mantiene la misma energía hf.',
    ],
    explanation: 'La energía cinética máxima depende exclusivamente de la frecuencia f (y de la función trabajo Φ). Mayor intensidad implica mayor flujo de fotones, liberando más electrones por segundo con igual energía máxima.',
  },

  // =========================================================================
  // GRUPO 4: QUÍMICA (NM)
  // =========================================================================
  {
    id: 'quim-1',
    subjectId: 'quimica-nm',
    subjectLabel: 'Química (NM)',
    topicTag: 'Estructura 2 · Modelos de enlace',
    difficulty: 'Fácil',
    commandTerm: 'Explicar',
    question: '¿Por qué un compuesto iónico sólido como el NaCl no conduce electricidad en estado sólido, pero sí cuando está fundido o disuelto en agua?',
    options: [
      'En estado sólido los iones permanecen fijos en la red cristalina y al fundirse adquieren movilidad',
      'Al disolverse en agua los aniones cloruro liberan electrones deslocalizados similares a un enlace metálico',
      'En estado sólido predominan fuerzas intermoleculares de London que bloquean el flujo de protones',
      'Al fundirse la estructura iónica se transforma en una red covalente gigante de alta conductividad',
    ],
    correctIndex: 0,
    hints: [
      'La conducción eléctrica requiere portadores de carga capaces de moverse.',
      'Al fundirse o disolverse, los iones adquieren movilidad.',
    ],
    explanation: 'En la red iónica sólida los iones ocupan posiciones fijas; al fundir o disolver el cristal, los iones quedan móviles y transportan la corriente.',
  },
  {
    id: 'quim-2',
    subjectId: 'quimica-nm',
    subjectLabel: 'Química (NM)',
    topicTag: 'Reactividad 1 · Entalpía y Termoquímica',
    difficulty: 'Intermedio',
    commandTerm: 'Deducir',
    question: 'En una reacción química con ΔH = −92 kJ mol⁻¹ (exotérmica), ¿cómo se compara la suma de energías de enlace de los reactivos frente a la de los productos?',
    options: [
      'La energía absorbida al romper enlaces en los reactivos supera la liberada al formar productos',
      'La energía liberada al formar enlaces en los productos supera la absorbida al romper reactivos',
      'Los enlaces de los productos poseen menor entalpía total porque requieren más calor para formarse',
      'La suma de energías de enlace en reactivos y productos permanece idéntica conservando temperatura constante',
    ],
    correctIndex: 1,
    hints: [
      'Fórmula del cuadernillo IB: ΔH = Σ(Enlaces rotos) − Σ(Enlaces formados).',
      'Para que ΔH sea negativo, Σ(Enlaces formados) debe ser mayor.',
    ],
    explanation: 'Al formarse enlaces más estables en los productos se libera más energía que la invertida en romper los enlaces iniciales, resultando ΔH < 0.',
  },
  {
    id: 'quim-3',
    subjectId: 'quimica-nm',
    subjectLabel: 'Química (NM)',
    topicTag: 'Reactividad 2 y 3 · Equilibrio y Ácido-Base',
    difficulty: 'Avanzado',
    commandTerm: 'Predecir',
    question: 'En el equilibrio gaseoso N₂(g) + 3H₂(g) ⇌ 2NH₃(g) (ΔH = −92 kJ), ¿qué efecto produce aumentar la presión total manteniendo constante la temperatura?',
    options: [
      'Desplaza el equilibrio hacia los reactivos (4 moles de gas) aumentando el valor de Kc',
      'Desplaza el equilibrio hacia los productos (2 moles de NH₃) sin alterar el valor de Kc',
      'Desplaza el equilibrio hacia los productos (2 moles de NH₃) aumentando el valor de Kc',
      'Mantiene inalteradas las concentraciones de equilibrio porque la temperatura no ha variado',
    ],
    correctIndex: 1,
    hints: [
      'Cuenta los moles gaseosos a cada lado: izquierda = 1 + 3 = 4; derecha = 2.',
      'Solo la temperatura altera el valor numérico de Kc.',
    ],
    explanation: 'Según el Principio de Le Chatelier, al subir la presión el sistema se desplaza hacia donde hay menos moles gaseosos (2 moles de NH₃). Kc solo cambia con la temperatura.',
  },

  // =========================================================================
  // GRUPO 4: SISTEMAS AMBIENTALES Y SOCIEDADES - SAS (NM)
  // =========================================================================
  {
    id: 'sas-1',
    subjectId: 'sas-nm',
    subjectLabel: 'Sistemas Ambientales y Sociedades (NM)',
    topicTag: 'Tópico 2 · Ecología y Energía',
    difficulty: 'Fácil',
    commandTerm: 'Calcular',
    question: 'Si los productores primarios de una pradera altoandina fijan 12,000 kJ m⁻² año⁻¹ como productividad primaria neta, aproximadamente ¿cuánta energía estará disponible para los consumidores secundarios siguiendo la regla del 10%?',
    options: ['1,200 kJ m⁻² año⁻¹', '120 kJ m⁻² año⁻¹', '12 kJ m⁻² año⁻¹', '6,000 kJ m⁻² año⁻¹'],
    correctIndex: 1,
    hints: [
      'Primer salto: productores → consumidores primarios (~10% de 12,000).',
      'Segundo salto: consumidores primarios → consumidores secundarios (~10% del valor anterior).',
    ],
    explanation: 'Debido a las pérdidas por respiración y calor (segunda ley de la termodinámica), solo ~10% pasa a consumidores primarios (1,200 kJ) y ~10% de eso a secundarios (120 kJ).',
  },
  {
    id: 'sas-2',
    subjectId: 'sas-nm',
    subjectLabel: 'Sistemas Ambientales y Sociedades (NM)',
    topicTag: 'Tópico 1 y 6 · Sistemas y Clima',
    difficulty: 'Intermedio',
    commandTerm: 'Distinguir',
    question: 'El derretimiento del hielo ártico reduce el albedo terrestre, haciendo que el océano oscuro absorba más radiación solar, lo que eleva la temperatura y derrite más hielo. ¿Qué representa este proceso?',
    options: [
      'Un bucle de retroalimentación negativa que estabiliza el equilibrio térmico',
      'Un bucle de retroalimentación positiva hacia un punto de inflexión',
      'Un sistema cerrado en equilibrio dinámico que compensa el deshielo',
      'Una sucesión ecológica secundaria acelerada por mayor precipitación polar',
    ],
    correctIndex: 1,
    hints: [
      'Observa si el efecto final frena el cambio inicial o lo acelera en la misma dirección.',
      'La retroalimentación positiva desestabiliza el equilibrio original.',
    ],
    explanation: 'La retroalimentación positiva albedo-hielo amplifica el calentamiento inicial y puede conducir al sistema climático hacia un nuevo estado estable más allá de un punto de inflexión.',
  },
  {
    id: 'sas-3',
    subjectId: 'sas-nm',
    subjectLabel: 'Sistemas Ambientales y Sociedades (NM)',
    topicTag: 'Tópico 1 y 8 · Sistemas de Valor Ambiental',
    difficulty: 'Avanzado',
    commandTerm: 'Evaluar',
    question: 'Un proyecto propone sustituir un bofedal altoandino natural por un sistema de captura de carbono artificial patentado de alta tecnología. ¿Qué Sistema de Valor Ambiental (EVA) respalda prioritariamente esta solución?',
    options: [
      'Ecocentrista de preservación profunda',
      'Tecnocentrista gestor o cornucopiano',
      'Antropocentrista de regulación comunitaria',
      'Conservacionista de mínima intervención',
    ],
    correctIndex: 1,
    hints: [
      'Compara los tres grandes EVA de SAS: Ecocentrista, Antropocentrista y Tecnocentrista.',
      'La confianza en la innovación tecnológica para resolver crisis ambientales define al...',
    ],
    explanation: 'El tecnocentrismo confía en la ciencia, la tecnología y el mercado para superar límites ecológicos, mientras que el ecocentrismo prioriza preservar el ecosistema natural intacto.',
  },

  // =========================================================================
  // GRUPO 4: CDES (NM)
  // =========================================================================
  {
    id: 'cdes-1',
    subjectId: 'cdes-nm',
    subjectLabel: 'CDES (NM)',
    topicTag: 'Tema A · Sistemas Energéticos',
    difficulty: 'Fácil',
    commandTerm: 'Identificar',
    question: 'Durante una prueba explosiva de 100 metros planos (aprox. 10 segundos a máxima intensidad), ¿qué sistema energético aporta la mayor parte del ATP inmediato?',
    options: [
      'Sistema aeróbico de oxidación lipídica',
      'Sistema ATP-PC anaeróbico aláctico',
      'Glucólisis aeróbica de cadena lenta',
      'Ciclo de Krebs mitocondrial oxidativo',
    ],
    correctIndex: 1,
    hints: [
      'Duración muy corta (0–10 s) y potencia máxima.',
      'No requiere oxígeno ni produce lactato acumulado de forma predominante.',
    ],
    explanation: 'El sistema ATP-PC utiliza fosfocreatina muscular para resintetizar ATP de forma ultrarrápida durante esfuerzos máximos de hasta ~10 segundos.',
  },
  {
    id: 'cdes-2',
    subjectId: 'cdes-nm',
    subjectLabel: 'CDES (NM)',
    topicTag: 'Tema B · Biomecánica',
    difficulty: 'Intermedio',
    commandTerm: 'Aplicar',
    question: 'Cuando un saltador en alto realiza el despegue, empuja el suelo hacia abajo y atrás, y el suelo ejerce una fuerza igual y opuesta que lo impulsa arriba y adelante. ¿Qué principio de biomecánica explica esto?',
    options: [
      'Primera Ley de Newton sobre inercia',
      'Tercera Ley de Newton de acción-reacción',
      'Segunda Ley de Newton de aceleración',
      'Efecto Magnus en rotación de proyectiles',
    ],
    correctIndex: 1,
    hints: [
      'Involucra dos cuerpos interactuando: el pie del atleta y la pista.',
      'Fuerzas de igual magnitud y dirección opuesta.',
    ],
    explanation: 'La fuerza de reacción del suelo (GRF) es una aplicación directa de la Tercera Ley de Newton y determina la aceleración vertical y horizontal del centro de masa.',
  },
  {
    id: 'cdes-3',
    subjectId: 'cdes-nm',
    subjectLabel: 'CDES (NM)',
    topicTag: 'Tema C · Psicología Deportiva',
    difficulty: 'Avanzado',
    commandTerm: 'Evaluar',
    question: 'Según la hipótesis de la U invertida de Yerkes-Dodson sobre activación (arousal) y rendimiento, ¿qué nivel óptimo de activación necesita un tirador con arco frente a un levantador de pesas?',
    options: [
      'El tirador necesita activación baja-moderada para precisión fina; el levantador tolera mayor activación para fuerza',
      'El tirador necesita activación máxima para estabilidad visual; el levantador requiere relajación somática profunda',
      'Ambos alcanzan su pico únicamente con activación máxima según la teoría lineal del impulso',
      'La activación fisiológica altera solo la resistencia aeróbica y no modifica la precisión neuromuscular',
    ],
    correctIndex: 0,
    hints: [
      'Distingue entre habilidades motoras finas (precisión) y habilidades gruesas (potencia/fuerza).',
      'Exceso de activación en tareas finas provoca tensión muscular y pérdida de puntería.',
    ],
    explanation: 'La U invertida varía según la naturaleza de la tarea: deportes de precisión fina alcanzan su pico con menor activación que tareas de fuerza y potencia gruesa.',
  },

  // =========================================================================
  // GRUPO 5: MATEMÁTICAS: ANÁLISIS Y ENFOQUES (NM)
  // =========================================================================
  {
    id: 'aa-1',
    subjectId: 'mat-aa-nm',
    subjectLabel: 'Mat. Análisis y Enfoques (NM)',
    topicTag: 'Tópico 1 · Logaritmos (Prueba 1 sin calc.)',
    difficulty: 'Fácil',
    commandTerm: 'Hallar',
    question: 'Sin usar calculadora (Prueba 1), determina el valor exacto de log₂(32) − log₃(9):',
    options: ['2', '3', '4', '5'],
    correctIndex: 1,
    hints: [
      'Expresa 32 como potencia de 2 (2⁵) y 9 como potencia de 3 (3²).',
      'Calcula 5 − 2.',
    ],
    explanation: 'log₂(2⁵) = 5 y log₃(3²) = 2. Por lo tanto, 5 − 2 = 3.',
  },
  {
    id: 'aa-2',
    subjectId: 'mat-aa-nm',
    subjectLabel: 'Mat. Análisis y Enfoques (NM)',
    topicTag: 'Tópico 3 · Radianes y Círculo Unitario',
    difficulty: 'Intermedio',
    commandTerm: 'Determinar',
    question: 'En Prueba 1 sin calculadora, si cos(θ) = −1/2 y π/2 < θ < π, ¿cuál es el valor exacto de θ en radianes y de sen(θ)?',
    options: [
      'θ = 2π/3, sen(θ) = √3/2',
      'θ = π/3, sen(θ) = 1/2',
      'θ = 4π/3, sen(θ) = −√3/2',
      'θ = 5π/6, sen(θ) = √3/2',
    ],
    correctIndex: 0,
    hints: [
      'El intervalo π/2 < θ < π corresponde al segundo cuadrante, donde el seno es positivo y el coseno negativo.',
      'El ángulo de referencia con cos = 1/2 es π/3. En el cuadrante II es π − π/3.',
    ],
    explanation: 'En el cuadrante II, θ = π − π/3 = 2π/3. Allí el seno es positivo, por lo que sen(2π/3) = √3/2.',
  },
  {
    id: 'aa-3',
    subjectId: 'mat-aa-nm',
    subjectLabel: 'Mat. Análisis y Enfoques (NM)',
    topicTag: 'Tópico 5 · Cálculo Diferencial e Integral',
    difficulty: 'Avanzado',
    commandTerm: 'Hallar',
    question: 'Dada la función f(x) = x³ − 6x² + 9x + 2, ¿en qué coordenadas tiene f(x) un máximo local?',
    options: ['(1, 6)', '(3, 2)', '(2, 4)', '(0, 2)'],
    correctIndex: 0,
    hints: [
      'Deriva f’(x) = 3x² − 12x + 9 e iguala a cero para hallar los puntos estacionarios.',
      'Usa f’’(x) = 6x − 12: donde f’’(x) < 0 hay un máximo local.',
    ],
    explanation: 'f’(x) = 3(x−1)(x−3) = 0 → x=1 o x=3. Como f’’(1) = −6 < 0, hay un máximo local en x=1 con f(1) = 1 − 6 + 9 + 2 = 6 → (1, 6).',
  },

  // =========================================================================
  // GRUPO 5: MATEMÁTICAS: APLICACIONES E INTERPRETACIÓN (NM)
  // =========================================================================
  {
    id: 'ai-1',
    subjectId: 'mat-ai-nm',
    subjectLabel: 'Mat. Aplicaciones e Interp. (NM)',
    topicTag: 'Tópico 1 · Error porcentual y Finanzas',
    difficulty: 'Fácil',
    commandTerm: 'Calcular',
    question: 'Un estudiante estima la altura de un edificio en 24.0 m, pero la medida exacta es 25.0 m. ¿Cuál es el porcentaje de error de su estimación?',
    options: ['1%', '4%', '4.17%', '10%'],
    correctIndex: 1,
    hints: [
      'Fórmula IB del cuadernillo: ε = |(v_A − v_E) / v_E| × 100%.',
      'Divide |24 − 25| entre el valor exacto 25.',
    ],
    explanation: '|24.0 − 25.0| / 25.0 × 100% = (1 / 25) × 100% = 4%. Siempre se divide entre el valor exacto v_E.',
  },
  {
    id: 'ai-2',
    subjectId: 'mat-ai-nm',
    subjectLabel: 'Mat. Aplicaciones e Interp. (NM)',
    topicTag: 'Tópico 4 · Estadística y Correlación',
    difficulty: 'Intermedio',
    commandTerm: 'Interpretar',
    question: 'Un estudio sobre horas de estudio y puntaje obtiene un coeficiente de correlación de Pearson r = 0.89 y la recta y = 4.2x + 38. ¿Qué afirmación es estadísticamente válida?',
    options: [
      'Muestra correlación lineal positiva fuerte, pero no prueba causalidad ni valida extrapolaciones lejanas',
      'Demuestra relación causal directa donde cada hora adicional garantiza exactamente 4.2 puntos reales',
      'Indica correlación positiva moderada porque el intercepto y = 38 supera la pendiente',
      'Valida cualquier predicción futura fuera del rango muestral por tener un r cercano a uno',
    ],
    correctIndex: 0,
    hints: [
      'Recuerda las dos reglas de oro de Estadística AI: correlación ≠ causalidad y cuidado con la extrapolación.',
      'Un valor de r cercano a +1 indica correlación lineal positiva fuerte.',
    ],
    explanation: 'En Matemáticas AI se evalúa la interpretación crítica: r = 0.89 muestra asociación lineal fuerte positiva, pero el análisis estadístico advierte sobre extrapolación y variables confusoras.',
  },
  {
    id: 'ai-3',
    subjectId: 'mat-ai-nm',
    subjectLabel: 'Mat. Aplicaciones e Interp. (NM)',
    topicTag: 'Tópico 4 · Prueba Chi-cuadrado',
    difficulty: 'Avanzado',
    commandTerm: 'Comentar',
    question: 'En una prueba χ² de independencia al nivel de significancia del 5%, se obtiene p = 0.018 (valor crítico χ²_crit = 5.991 y χ²_calc = 8.04). ¿Cuál es la conclusión formal IB?',
    options: [
      'Se acepta H₀ porque χ²_calc > χ²_crit; por tanto las variables estudiadas son independientes',
      'Se rechaza H₀ porque p = 0.018 < 0.05; las variables no son independientes',
      'Se acepta H₁ porque p = 0.018 confirma causalidad directa entre ambas variables',
      'Se rechaza H₁ porque p < 0.05 indica error estadístico en el valor crítico',
    ],
    correctIndex: 1,
    hints: [
      'Compara el p-valor (0.018) con α (0.05): "si p es bajo, H₀ se va".',
      'En una prueba de independencia, H₀ siempre establece que las variables son independientes.',
    ],
    explanation: 'Al ser p < 0.05 (y χ²_calc > χ²_crit), rechazamos la hipótesis nula H₀ de independencia: existe asociación estadísticamente significativa al 5%.',
  },

  // =========================================================================
  // GRUPO 6: ARTES VISUALES (NM)
  // =========================================================================
  {
    id: 'art-1',
    subjectId: 'artes-visuales-nm',
    subjectLabel: 'Artes Visuales (NM)',
    topicTag: 'Indagaciones · Lenguaje Visual',
    difficulty: 'Fácil',
    commandTerm: 'Identificar',
    question: 'Al analizar la composición de una pintura o fotografía, ¿qué efecto genera utilizar una paleta de colores complementarios (por ejemplo, azul ultramar junto a naranja intenso)?',
    options: [
      'Armonía cromática análoga de transición tonal suave',
      'Máximo contraste simultáneo para dirigir el foco visual',
      'Perspectiva atmosférica neutra basada en escala acromática',
      'Unificación monocromática que atenúa las tensiones espaciales',
    ],
    correctIndex: 1,
    hints: [
      'Los colores complementarios están opuestos en el círculo cromático.',
      'El contraste cromático atrae la mirada del espectador hacia el centro de interés.',
    ],
    explanation: 'Los complementarios generan tensión y máximo contraste simultáneo, recurso fundamental para destacar el foco expresivo en el análisis formal IB.',
  },
  {
    id: 'art-2',
    subjectId: 'artes-visuales-nm',
    subjectLabel: 'Artes Visuales (NM)',
    topicTag: 'Estudio de Conexiones',
    difficulty: 'Intermedio',
    commandTerm: 'Comparar',
    question: 'En el Estudio de Conexiones de Artes Visuales (NM), ¿qué exige la rúbrica del IB respecto a la selección y análisis de obras?',
    options: [
      'Reproducir fielmente la técnica de un referente histórico detallando su biografía artística completa',
      'Analizar vínculos formales, conceptuales y culturales entre obra propia y referentes de distintos contextos',
      'Catalogar cronológicamente al menos diez movimientos artísticos sin relacionarlos con piezas resueltas propias',
      'Comparar exclusivamente paletas cromáticas y soportes materiales dejando fuera la intención contextual autoral',
    ],
    correctIndex: 1,
    hints: [
      'El nombre del componente es "Estudio de Conexiones": vincula tu obra propia con referentes externos.',
      'Se evalúa tanto el contexto cultural como el diálogo formal/técnico.',
    ],
    explanation: 'La nueva guía de Artes Visuales evalúa cómo el estudiante dialoga críticamente entre su propia producción artística y al menos dos referentes externos de contextos diversos.',
  },
  {
    id: 'art-3',
    subjectId: 'artes-visuales-nm',
    subjectLabel: 'Artes Visuales (NM)',
    topicTag: 'Obras Resueltas y Curaduría',
    difficulty: 'Avanzado',
    commandTerm: 'Evaluar',
    question: 'Al redactar el texto curatorial para una exhibición de Artes Visuales IB, ¿qué enfoque demuestra mayor madurez curatorial?',
    options: [
      'Documentar cronológicamente las horas de taller invertidas y las marcas comerciales de cada material',
      'Articular la intención conceptual unificadora, el diálogo espacial entre piezas y la experiencia del espectador',
      'Transcribir definiciones técnicas de perspectiva y teoría del color sin aludir al montaje expositivo',
      'Describir anécdotas biográficas personales de cada boceto descartado omitiendo la coherencia de la sala',
    ],
    correctIndex: 1,
    hints: [
      'La práctica curatorial va más allá de crear piezas sueltas: piensa en el conjunto expositivo y en el público.',
      'Conecta intención + relaciones espaciales + impacto en el espectador.',
    ],
    explanation: 'Un texto curatorial sólido justifica por qué las obras dialogan juntas, cómo la disposición espacial refuerza el concepto y qué reflexión invita a construir al público.',
  },
];

export function getQuestionsBySubjectAndDifficulty(
  subjectId: IBSubjectId,
  difficulty: Difficulty
): IBExamQuestion[] {
  const pool =
    subjectId === 'todas'
      ? IB_EXAM_QUESTIONS
      : IB_EXAM_QUESTIONS.filter((q) => q.subjectId === subjectId);

  // Exact difficulty first; if a specific subject has fewer questions at that difficulty, keep exact first and pad with same subject so player always gets a complete round!
  const exact = pool.filter((q) => q.difficulty === difficulty);
  const sameSubjectRest = pool.filter((q) => q.difficulty !== difficulty);

  if (subjectId !== 'todas') {
    return [...exact, ...sameSubjectRest];
  }

  // In 'todas', prioritize requested difficulty across subjects (at least 8 questions)
  const shuffledExact = [...exact].sort(() => 0.5 - Math.random());
  if (shuffledExact.length >= 6) {
    return shuffledExact;
  }
  const shuffledRest = [...sameSubjectRest].sort(() => 0.5 - Math.random());
  return [...shuffledExact, ...shuffledRest].slice(0, 9);
}
