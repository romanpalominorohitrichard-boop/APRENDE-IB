import { eq } from 'drizzle-orm';
import { Type } from '@google/genai';
import { db } from './index.ts';
import { ibTopics } from './schema.ts';
import {
  GEMINI_FALLBACK_FREE_MODEL,
  GEMINI_FREE_MODEL,
  generateContentWithRetry,
} from '../lib/gemini.ts';

interface SeedTopicInput {
  subjectId: string;
  subjectName: string;
  level: string;
  groupName: string;
  topicTitle: string;
  summary: string;
  formulasLatex: string[];
  keyConcepts: string[];
  examTips: string;
}

const INITIAL_IB_TOPICS: SeedTopicInput[] = [
  {
    subjectId: 'lengua-a-ns',
    subjectName: 'Lengua A: Literatura',
    level: 'NS',
    groupName: 'Grupo 1',
    topicTitle: 'Análisis Literario, Intertextualidad y Siete Conceptos IB',
    summary:
      'Estudio de 10 obras literarias desde las áreas Lectores, escritores y textos; Tiempo y espacio; e Intertextualidad. En Prueba 1 se analiza un texto no visto mediante recursos estilísticos; en Prueba 2 se comparan dos obras estudiadas.',
    formulasLatex: [],
    keyConcepts: ['Identidad', 'Cultura', 'Creatividad', 'Comunicación', 'Perspectiva', 'Transformación', 'Representación', 'Analepsis', 'Polifonía'],
    examTips: 'En Prueba 1 y 2 evita resumir la trama; vincula cada recurso formal (metáfora, focalización, sintaxis) con su efecto en el significado global.',
  },
  {
    subjectId: 'lengua-a-ns',
    subjectName: 'Lengua A: Literatura',
    level: 'NS',
    groupName: 'Grupo 1',
    topicTitle: 'Ensayo de Nivel Superior, Cuestión Global y Oral Individual',
    summary:
      'El Ensayo NS (1200–1500 palabras) desarrolla una línea de indagación literaria autónoma vinculada a uno de los siete conceptos centrales. El Oral Individual analiza durante 15 minutos cómo dos obras de distinto contexto cultural abordan una misma cuestión global.',
    formulasLatex: [],
    keyConcepts: ['Cuestión global', 'Campo transnacional', 'Focalización', 'Tono e ironía', 'Registro lingüístico', 'Tesis analítica'],
    examTips: 'Formula una cuestión global específica, transnacional y observable en ambos fragmentos en el Oral Individual.',
  },
  {
    subjectId: 'ingles-b-ns',
    subjectName: 'Inglés B',
    level: 'NS',
    groupName: 'Grupo 2',
    topicTitle: 'Five Themes, Text Types, Register & HL Literature',
    summary:
      'Dominio comunicativo en 5 ejes: Identities, Experiences, Human Ingenuity, Social Organization, Sharing the Planet, más 2 obras literarias en NS. Paper 1 evalúa producción escrita según registro y audiencia; Paper 2 evalúa comprensión lectora y auditiva.',
    formulasLatex: [],
    keyConcepts: ['Audience & Register', 'Cohesive Devices', 'Inference', 'Tone & Purpose', 'Text Conventions', 'Individual Oral'],
    examTips: 'Identifica siempre el tipo textual (speech, editorial, formal letter, blog) y adapta el registro antes de redactar o inferir postura.',
  },
  {
    subjectId: 'historia-ns',
    subjectName: 'Historia',
    level: 'NS',
    groupName: 'Grupo 3',
    topicTitle: 'Análisis OPVL, Estados Autoritarios, Guerra Fría e Historia de las Américas',
    summary:
      'Prueba 1 aplica evaluación crítica OPVL (Origen, Propósito, Valor, Limitación) a fuentes primarias. Prueba 2 compara estados autoritarios y conflictos del siglo XX. Prueba 3 (NS) profundiza en Historia de las Américas.',
    formulasLatex: [],
    keyConcepts: ['OPVL', 'Historiografía', 'Consolidación del poder', 'Guerra Fría', 'Populismo latinoamericano', 'Multicausalidad'],
    examTips: 'En OPVL no confundas contenido de la fuente con su Origen o Propósito; argumenta siempre cómo el contexto histórico crea valor y limitación.',
  },
  {
    subjectId: 'historia-ns',
    subjectName: 'Historia',
    level: 'NS',
    groupName: 'Grupo 3',
    topicTitle: 'Historiografía, Causas de Guerras Mundiales y Procesos del Perú y América Latina',
    summary:
      'Compara perspectivas ortodoxas, revisionistas y post-revisionistas en procesos históricos globales y regionales, incluyendo industrialización, crisis económicas de 1929, reformas agrarias y transiciones democráticas en América Latina.',
    formulasLatex: [],
    keyConcepts: ['Perspectiva revisionista', 'Crisis de 1929', 'Industrialización por sustitución de importaciones', 'Descolonización', 'Diplomacia multilateral'],
    examTips: 'Cita al menos dos escuelas historiográficas contrastantes en ensayos de Prueba 2 y Prueba 3 para alcanzar la banda superior.',
  },
  {
    subjectId: 'gestion-nm',
    subjectName: 'Gestión Empresarial',
    level: 'NM',
    groupName: 'Grupo 3',
    topicTitle: 'Finanzas, Punto de Equilibrio, Ratios y Estrategia (FODA/BCG/Ansoff)',
    summary:
      'Cubre organización, recursos humanos, finanzas y cuentas, marketing y operaciones con herramientas cuantitativas y estratégicas bajo cambio, creatividad, ética y sostenibilidad.',
    formulasLatex: [
      'Q_{PE} = \\frac{CF}{P - CV_u}',
      '\\text{Margen Bruto (\\%)} = \\frac{\\text{Beneficio Bruto}}{\\text{Ingresos por Ventas}} \\times 100',
      '\\text{Ratio de Liquidez Corriente} = \\frac{\\text{Activo Corriente}}{\\text{Pasivo Corriente}}',
      '\\text{ROCE (\\%)} = \\frac{\\text{BAII}}{\\text{Capital Empleado}} \\times 100',
    ],
    keyConcepts: ['Punto de equilibrio', 'Flujo de caja vs. beneficio', 'Matriz Ansoff', 'Matriz BCG', 'Stakeholders', 'Producción Lean'],
    examTips: 'En Prueba 2 muestra siempre el procedimiento paso a paso y las unidades monetarias; distingue entre rentabilidad y liquidez.',
  },
  {
    subjectId: 'gestion-nm',
    subjectName: 'Gestión Empresarial',
    level: 'NM',
    groupName: 'Grupo 3',
    topicTitle: 'Evaluación de Inversiones, Flujo de Caja, Marketing Mix y Operaciones',
    summary:
      'Incluye periodo de recuperación (Payback), tasa de rendimiento promedio (ARR), valor actual neto (VAN), elasticidad de demanda, segmentación 7P en servicios, cadenas de suministro y control de calidad Kaizen / TQM.',
    formulasLatex: [
      '\\text{ARR (\\%)} = \\frac{\\text{Beneficio anual promedio}}{\\text{Inversión inicial}} \\times 100',
      '\\text{VAN} = \\sum_{t=1}^{n} \\frac{FC_t}{(1+r)^t} - I_0',
      '\\text{Rotación laboral (\\%)} = \\frac{\\text{Empleados que salen}}{\\text{Plantilla media}} \\times 100',
    ],
    keyConcepts: ['Payback Period', 'Valor Actual Neto', 'Marketing 4P/7P', 'Economías de escala', 'Just-In-Time', 'Cultura organizacional'],
    examTips: 'Complementa todo cálculo de Payback o ARR con factores cualitativos (riesgo, ética, capacidad financiera y reacción de grupos de interés).',
  },
  {
    subjectId: 'sociedad-digital-nm',
    subjectName: 'Sociedad Digital',
    level: 'NM',
    groupName: 'Grupo 3',
    topicTitle: 'Datos, Algoritmos, IA y Conceptos de Poder, Ética y Sistemas',
    summary:
      'Indagación crítica sobre el impacto de datos, algoritmos, redes, computación en la nube e inteligencia artificial en personas y comunidades, evaluando implicaciones éticas, políticas y culturales.',
    formulasLatex: [
      '\\text{Entropía aproximada: } H = -\\sum_{i} p_i \\log_2(p_i)',
      '\\text{Precisión} = \\frac{VP}{VP + FP}, \\quad \\text{Exhaustividad} = \\frac{VP}{VP + FN}',
    ],
    keyConcepts: ['Sesgo algorítmico', 'Brecha digital', 'Privacidad y cifrado', 'Cámara de eco', 'Responsabilidad de la IA', 'Propiedad intelectual'],
    examTips: 'Conecta siempre un sistema digital específico con al menos un concepto IB (poder, ética, identidad) y un impacto real en un grupo de interés.',
  },
  {
    subjectId: 'biologia-nm',
    subjectName: 'Biología',
    level: 'NM',
    groupName: 'Grupo 4',
    topicTitle: 'Biología Celular, Enzimas, Metabolismo, Genética y Ecología (Guía 2025)',
    summary:
      'Organizada en Unidad y Diversidad (A), Forma y Función (B), Interacción e Interdependencia (C) y Continuidad y Cambio (D). Incluye microscopía, cinética enzimática, respiración, fotosíntesis, replicación de ADN y selección natural.',
    formulasLatex: [
      '\\text{Aumento} = \\frac{\\text{Tamaño de la imagen}}{\\text{Tamaño real}}',
      '\\text{Índice Mitótico} = \\frac{\\text{Células en mitosis}}{\\text{Total de células observadas}}',
      '\\chi^2 = \\sum \\frac{(O - E)^2}{E}',
      '\\text{Eficiencia trófica} \\approx 10\\%',
    ],
    keyConcepts: ['Desnaturalización enzimática', 'Ósmosis y potencial hídrico', 'Síntesis proteica', 'Mitosis vs. Meiosis', 'Homeostasis', 'Flujo de energía'],
    examTips: 'En Prueba 1B describe tendencias con datos numéricos de los ejes e incluye barras de error o variabilidad antes de concluir causalidad.',
  },
  {
    subjectId: 'biologia-nm',
    subjectName: 'Biología',
    level: 'NM',
    groupName: 'Grupo 4',
    topicTitle: 'Genética Molecular, Expresión Génica, Inmunología y Fisiología Humana',
    summary:
      'Profundiza en transcripción, traducción, mutaciones, herencia mendeliana y ligada al sexo, PCR y electroforesis, sinapsis neuronal, potencial de acción, respuesta inmune adaptativa (linfocitos B y T) y regulación hormonal.',
    formulasLatex: [
      'p + q = 1, \\quad p^2 + 2pq + q^2 = 1 \\; (\\text{Hardy-Weinberg})',
      '\\text{Frecuencia recombinante} = \\frac{\\text{Descendientes recombinantes}}{\\text{Total descendientes}} \\times 100\\%',
    ],
    keyConcepts: ['Operón y regulación génica', 'Potencial de reposo (-70 mV)', 'Antígenos y anticuerpos', 'Vacunación', 'Insulina y glucagón', 'Especiación'],
    examTips: 'Distingue claramente entre replicación (ADN polimerasa), transcripción (ARN polimerasa) y traducción en ribosomas (codón-anticodón).',
  },
  {
    subjectId: 'fisica-nm',
    subjectName: 'Física',
    level: 'NM',
    groupName: 'Grupo 4',
    topicTitle: 'Cinemática, Dinámica, Termodinámica, Ondas, Campos y Física Nuclear (Guía 2025)',
    summary:
      'Ejes A–E: espacio/tiempo/movimiento, naturaleza corpuscular y circuitos, comportamiento ondulatorio, campos y física nuclear/cuántica con propagación de incertidumbres.',
    formulasLatex: [
      's = ut + \\frac{1}{2}at^2, \\quad v^2 = u^2 + 2as',
      'F_{\\text{neta}} = ma = \\frac{\\Delta p}{\\Delta t}',
      'E_k = \\frac{1}{2}mv^2, \\quad E_p = mgh',
      'V = IR, \\quad P = VI = I^2R, \\quad \\frac{1}{R_T} = \\frac{1}{R_1} + \\frac{1}{R_2}',
      'v = f\\lambda, \\quad n_1 \\sin\\theta_1 = n_2 \\sin\\theta_2',
      'N = N_0 \\left(\\frac{1}{2}\\right)^{t / T_{1/2}}',
    ],
    keyConcepts: ['Área bajo gráfico v-t', 'Conservación del momento lineal', 'Efecto Doppler', 'Ley de Snell', 'Vida media radiactiva', 'Incertidumbre porcentual'],
    examTips: 'Verifica cifras significativas y unidades del SI en cada paso; recuerda que la pendiente del gráfico v-t es aceleración y su área es desplazamiento.',
  },
  {
    subjectId: 'fisica-nm',
    subjectName: 'Física',
    level: 'NM',
    groupName: 'Grupo 4',
    topicTitle: 'Electromagnetismo, Gravitación, Termodinámica y Efecto Fotoeléctrico',
    summary:
      'Cubre campos gravitatorios y eléctricos radiales, fuerza de Lorentz, inducción electromagnética, primera ley de la termodinámica, gases ideales, efecto fotoeléctrico y espectro atómico.',
    formulasLatex: [
      'F = G\\frac{Mm}{r^2}, \\quad F = k\\frac{q_1 q_2}{r^2}',
      'F = qvB\\sin\\theta, \\quad \\varepsilon = -N\\frac{\\Delta \\Phi}{\\Delta t}',
      'E = hf = \\frac{hc}{\\lambda}, \\quad E_{k,\\text{máx}} = hf - \\phi',
      'Q = mc\\Delta T, \\quad PV = nRT',
    ],
    keyConcepts: ['Ley de Faraday-Lenz', 'Energía de enlace nuclear', 'Función de trabajo', 'Frecuencia umbral', 'Velocidad orbital', 'Propagación de errores'],
    examTips: 'Al propagar incertidumbres: suma incertidumbres absolutas en sumas/restas y suma incertidumbres porcentuales en productos/cocientes.',
  },
  {
    subjectId: 'quimica-nm',
    subjectName: 'Química',
    level: 'NM',
    groupName: 'Grupo 4',
    topicTitle: 'Estructura de la Materia, Estequiometría, Termoquímica, Cinética y Redox (Guía 2025)',
    summary:
      'Dividida en Estructura (átomos, mol, enlaces, periodicidad, orgánica) y Reactividad (entalpía, ley de Hess, velocidad, equilibrio, ácido-base y redox).',
    formulasLatex: [
      'n = \\frac{m}{M} = cV, \\quad PV = nRT',
      'q = mc\\Delta T, \\quad \\Delta H = -\\frac{q}{n}',
      '\\Delta H_{\\text{reacción}}^\\circ = \\sum \\Delta H_f^\\circ(\\text{productos}) - \\sum \\Delta H_f^\\circ(\\text{reactivos})',
      '\\text{pH} = -\\log_{10}[H^+], \\quad K_w = [H^+][OH^-] = 1.0 \\times 10^{-14}',
      'K_c = \\frac{[C]^c[D]^d}{[A]^a[B]^b}',
    ],
    keyConcepts: ['Reactivo limitante', 'Enlace de hidrógeno', 'Tendencias periódicas', 'Ley de Hess', 'Principio de Le Chatelier', 'Ácidos Brønsted-Lowry'],
    examTips: 'En calorimetría recuerda el signo negativo para reacciones exotérmicas (ΔH < 0) y convierte siempre la temperatura a Kelvin en gases ideales.',
  },
  {
    subjectId: 'quimica-nm',
    subjectName: 'Química',
    level: 'NM',
    groupName: 'Grupo 4',
    topicTitle: 'Química Orgánica, Espectroscopía, Electroquímica y Enlace Químico',
    summary:
      'Incluye nomenclatura IUPAC, isomería estructural y estereoisomería, mecanismos de sustitución nucleofílica/electrofílica, celdas galvánicas y electrolíticas, y análisis por espectroscopía IR, masas y RMN.',
    formulasLatex: [
      'E^\\circ_{\\text{celda}} = E^\\circ_{\\text{cátodo (red)}} - E^\\circ_{\\text{ánodo (ox)}}',
      '\\Delta G^\\circ = \\Delta H^\\circ - T\\Delta S^\\circ = -nFE^\\circ_{\\text{celda}}',
      '\\text{Rendimiento (\\%)} = \\frac{\\text{Masa experimental}}{\\text{Masa teórica}} \\times 100',
    ],
    keyConcepts: ['Hibridación sp3/sp2/sp', 'Fuerzas intermoleculares (London, dipolo, puente H)', 'Grupos funcionales', 'Números de oxidación', 'Ecuación de Nernst conceptual'],
    examTips: 'Explica propiedades físicas (punto de ebullición, solubilidad) comparando el tipo y la intensidad de las fuerzas intermoleculares.',
  },
  {
    subjectId: 'sas-nm',
    subjectName: 'Sistemas Ambientales y Sociedades (SAS)',
    level: 'NM',
    groupName: 'Grupo 4',
    topicTitle: 'Ecología, Productividad, Biodiversidad, Clima y Capacidad de Carga',
    summary:
      'Estudia sistemas ambientales abiertos/cerrados, bucles de retroalimentación, productividad primaria, ciclos biogeoquímicos, cambio climático y sistemas de valor ambiental (EVA).',
    formulasLatex: [
      '\\text{PPN} = \\text{PPB} - R',
      '\\text{PSN} = \\text{PSB} - R',
      'I = \\frac{N(N - 1)}{\\sum n(n - 1)} \\quad (\\text{Índice de diversidad de Simpson})',
      '\\text{Tasa de crecimiento natural (\\%)} = \\frac{\\text{TBN} - \\text{TBM}}{10}',
    ],
    keyConcepts: ['Retroalimentación positiva/negativa', 'Albedo', 'Sistemas de valor ambiental (ecocéntrico/antropocéntrico/tecnocéntrico)', 'Huella ecológica', 'Lista Roja UICN'],
    examTips: 'En Prueba 1 y 2 justifica siempre tus argumentos ambientales con datos cuantitativos del folleto y compara distintas perspectivas EVA.',
  },
  {
    subjectId: 'cdes-nm',
    subjectName: 'Ciencias del Deporte, el Ejercicio y la Salud (CDES)',
    level: 'NM',
    groupName: 'Grupo 4',
    topicTitle: 'Fisiología del Ejercicio, Biomecánica y Psicología Deportiva (Guía 2026)',
    summary:
      'Integra sistemas energéticos (ATP-PC, glucólisis, aeróbico), gasto cardíaco, ventilación, leyes de Newton y palancas anatómicas, junto con motivación y aprendizaje motor.',
    formulasLatex: [
      'Q = \\text{FC} \\times \\text{VS} \\quad (\\text{Gasto cardíaco})',
      '\\text{VE} = f_R \\times V_T \\quad (\\text{Ventilación por minuto})',
      '\\tau = F \\cdot d_{\\perp}, \\quad L = I\\omega',
      '\\text{FC}_{\\text{máx}} \\approx 220 - \\text{edad}',
    ],
    keyConcepts: ['Deuda y déficit de O₂', 'VO₂ máx', 'Palancas de 1°, 2° y 3° género', 'Hipoxia en altitud', 'Ley de la U invertida', 'Feedback intrínseco/extrínseco'],
    examTips: 'Relaciona intensidad y duración del ejercicio con el sistema energético predominante y explica adaptaciones agudas frente a crónicas.',
  },
  {
    subjectId: 'mat-aa-nm',
    subjectName: 'Matemáticas: Análisis y Enfoques',
    level: 'NM',
    groupName: 'Grupo 5',
    topicTitle: 'Álgebra Exacta, Funciones, Trigonometría, Probabilidad y Cálculo (Prueba 1 y 2)',
    summary:
      'Enfoque deductivo y analítico: progresiones, teorema del binomio, logaritmos, funciones compuestas e inversas, trigonometría analítica, distribuciones binomial/normal, derivadas e integrales.',
    formulasLatex: [
      'u_n = u_1 + (n-1)d, \\quad S_n = \\frac{n}{2}(2u_1 + (n-1)d)',
      'u_n = u_1 r^{n-1}, \\quad S_\\infty = \\frac{u_1}{1 - r} \\; (|r| < 1)',
      '(a + b)^n = \\sum_{r=0}^{n} \\binom{n}{r} a^{n-r} b^r',
      '\\frac{d}{dx}(x^n) = nx^{n-1}, \\quad \\int_a^b f(x)\\,dx = F(b) - F(a)',
      'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}, \\quad \\Delta = b^2 - 4ac',
    ],
    keyConcepts: ['Prueba 1 sin calculadora', 'Teorema del binomio', 'Regla de la cadena', 'Optimización y puntos estacionarios', 'Integración por sustitución simple', 'Logaritmos exactos'],
    examTips: 'En preguntas "Demostrar que" no asumas el resultado final; trabaja algebraicamente desde un lado hasta llegar exactamente a la expresión requerida.',
  },
  {
    subjectId: 'mat-aa-nm',
    subjectName: 'Matemáticas: Análisis y Enfoques',
    level: 'NM',
    groupName: 'Grupo 5',
    topicTitle: 'Cálculo Diferencial e Integral Avanzado, Probabilidad Condicional y Vectores',
    summary:
      'Abarca regla del producto y cociente, segunda derivada y concavidad, volumen de revolución, probabilidad condicional P(A|B), variables aleatorias discretas y distribución normal estándar Z.',
    formulasLatex: [
      '\\frac{d}{dx}[u(x)v(x)] = u\'v + uv\', \\quad \\frac{d}{dx}\\left[\\frac{u}{v}\\right] = \\frac{u\'v - uv\'}{v^2}',
      'P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}, \\quad E(X) = \\sum x_i p_i',
      'Z = \\frac{X - \\mu}{\\sigma}, \\quad X \\sim B(n, p) \\implies E(X) = np',
    ],
    keyConcepts: ['Puntos de inflexión', 'Cinemática con derivadas e integrales', 'Sucesos independientes vs. mutuamente excluyentes', 'Identidades trigonométricas dobles'],
    examTips: 'Verifica el signo de la segunda derivada para clasificar máximos y mínimos locales, y comprueba dominio al resolver ecuaciones logarítmicas.',
  },
  {
    subjectId: 'mat-ai-nm',
    subjectName: 'Matemáticas: Aplicaciones e Interpretación',
    level: 'NM',
    groupName: 'Grupo 5',
    topicTitle: 'Modelación, Matemática Financiera, Voronoi, Chi-Cuadrado y Tasas de Cambio',
    summary:
      'Enfoque aplicado con calculadora gráfica (GDC): cotas de error, interés compuesto, regresión lineal y no lineal, diagramas de Voronoi, pruebas de hipótesis χ² y t-Student, y optimización.',
    formulasLatex: [
      'FV = PV \\left(1 + \\frac{r}{100k}\\right)^{kn}',
      '\\varepsilon = \\left|\\frac{v_A - v_E}{v_E}\\right| \\times 100\\%',
      '\\chi^2_{\\text{calc}} = \\sum \\frac{(f_o - f_e)^2}{f_e}, \\quad gl = (f-1)(c-1)',
      'y = mx + c, \\quad r \\in [-1, 1]',
      'A \\approx \\frac{h}{2}\\left[y_0 + 2(y_1 + \\dots + y_{n-1}) + y_n\\right]',
    ],
    keyConcepts: ['Interés compuesto', 'Porcentaje de error', 'Diagramas de Voronoi', 'Prueba Chi-cuadrado de independencia', 'Valor p vs. nivel de significación', 'Regla del trapecio'],
    examTips: 'Interpreta siempre el valor p comparándolo con α (p < α implica rechazar H₀) y redacta la conclusión en el contexto del problema real.',
  },
  {
    subjectId: 'artes-visuales-nm',
    subjectName: 'Artes Visuales',
    level: 'NM',
    groupName: 'Grupo 6',
    topicTitle: 'Análisis Formal, Estudio Comparativo, Portafolio de Proceso y Curaduría',
    summary:
      'Curso basado en indagación artística y crítica visual: portafolio de experimentación con medios, estudio comparativo de obras culturales y curaduría de exhibición con intención conceptual.',
    formulasLatex: [
      '\\varphi = \\frac{1 + \\sqrt{5}}{2} \\approx 1.618 \\quad (\\text{Proporción áurea compositiva})',
    ],
    keyConcepts: ['Análisis formal (línea, valor, composición, espacio)', 'Iconografía', 'Contexto cultural', 'Intención curatorial', 'Tensión visual', 'Significado simbólico'],
    examTips: 'En el Estudio Comparativo evita descripciones superficiales; contrasta función cultural, materialidad y significado entre obras de contextos distintos.',
  },
  {
    subjectId: 'todas',
    subjectName: 'Troncal IB y Metodología de Investigación',
    level: 'IB',
    groupName: 'Troncal IB',
    topicTitle: 'Teoría del Conocimiento (TdC), Monografía (EE) y Fuentes Académicas',
    summary:
      'Marco metodológico para formular preguntas de conocimiento (TdC), redactar la Monografía de 4,000 palabras con normas APA/MLA/Chicago, evaluar confiabilidad de fuentes científicas y estructurar argumentos interdisciplinarios.',
    formulasLatex: [],
    keyConcepts: ['Actores y comunidades del conocimiento', 'Sesgo de confirmación', 'Método científico y falsabilidad', 'Pregunta de investigación', 'Citas APA 7', 'Integridad académica'],
    examTips: 'Toda afirmación de conocimiento en TdC y Monografía debe apoyarse en ejemplos reales concretos y contraargumentos bien fundamentados.',
  },
  {
    subjectId: 'todas',
    subjectName: 'Ciencias de la Computación y Tecnología',
    level: 'General',
    groupName: 'STEM e Investigación',
    topicTitle: 'Algoritmos, Estructuras de Datos, Bases de Datos SQL y Pensamiento Computacional',
    summary:
      'Fundamentos de programación, complejidad temporal Big-O, recursividad, diseño de bases de datos relacionales (normalización 1FN–3FN), redes TCP/IP, ciberseguridad y aprendizaje automático.',
    formulasLatex: [
      'O(1) < O(\\log n) < O(n) < O(n \\log n) < O(n^2) < O(2^n)',
    ],
    keyConcepts: ['Complejidad asintótica', 'Normalización relacional', 'Cifrado simétrico y asimétrico', 'Búsqueda binaria', 'Arquitectura cliente-servidor'],
    examTips: 'Analiza siempre casos base y complejidad en algoritmos, y valida llaves primarias y foráneas al diseñar modelos relacionales.',
  },
  {
    subjectId: 'todas',
    subjectName: 'Estadística, Econometría y Métodos Cuantitativos',
    level: 'General',
    groupName: 'Investigación Cuantitativa',
    topicTitle: 'Inferencia Estadística, Correlación, Regresión y Diseño Experimental',
    summary:
      'Cubre medidas de tendencia central y dispersión, intervalos de confianza, pruebas t de Student, ANOVA, coeficiente r de Pearson, R², correlación vs. causalidad y diseño de experimentos replicables para investigaciones escolares y Evaluaciones Internas.',
    formulasLatex: [
      's = \\sqrt{\\frac{\\sum (x_i - \\bar{x})^2}{n - 1}}, \\quad EE = \\frac{s}{\\sqrt{n}}',
      'r = \\frac{\\sum (x_i - \\bar{x})(y_i - \\bar{y})}{\\sqrt{\\sum (x_i - \\bar{x})^2 \\sum (y_i - \\bar{y})^2}}',
    ],
    keyConcepts: ['Hipótesis nula y alternativa', 'Valor p', 'Tamaño de muestra', 'Variables de control', 'Error aleatorio vs. sistemático'],
    examTips: 'Nunca afirmes causalidad únicamente a partir de una correlación alta; analiza posibles variables de confusión y limitaciones experimentales.',
  },
];

let seedDone = false;

export async function ensureIbKnowledgeSeeded(): Promise<void> {
  if (seedDone) return;
  try {
    await db
      .insert(ibTopics)
      .values(INITIAL_IB_TOPICS)
      .onConflictDoNothing();
    seedDone = true;
  } catch (error) {
    console.error('Error seeding ib_topics:', error);
  }
}

export async function getTopicsContextForSubject(subjectId: string, queryHint?: string) {
  await ensureIbKnowledgeSeeded();
  try {
    const allRows = await db.select().from(ibTopics);

    if (!subjectId || subjectId === 'todas') {
      if (!queryHint || !queryHint.trim()) {
        return allRows;
      }
      const tokens = queryHint
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length >= 3)
        .slice(0, 8);
      if (tokens.length === 0) return allRows;

      const scored = allRows.map((row) => {
        const hay = `${row.subjectName} ${row.topicTitle} ${row.summary} ${row.keyConcepts.join(' ')}`.toLowerCase();
        const score = tokens.reduce((acc, tok) => acc + (hay.includes(tok) ? 1 : 0), 0);
        return { row, score };
      });
      scored.sort((a, b) => b.score - a.score);
      return scored.map((s) => s.row);
    }

    const exact = await db
      .select()
      .from(ibTopics)
      .where(eq(ibTopics.subjectId, subjectId));

    const troncal = allRows.filter((r) => r.subjectId === 'todas');
    const combined = exact.length > 0 ? [...exact, ...troncal.slice(0, 2)] : allRows;
    return combined;
  } catch (error) {
    console.error('Failed to query ib_topics:', error);
    throw new Error('No se pudo consultar la base de conocimiento IB.', { cause: error });
  }
}

export async function saveResearchedTopicToKb(params: {
  subjectId: string;
  subjectName: string;
  level: string;
  groupName: string;
  topicTitle: string;
  summary: string;
  formulasLatex: string[];
  keyConcepts: string[];
  examTips: string;
}) {
  try {
    await db
      .insert(ibTopics)
      .values({
        subjectId: params.subjectId || 'todas',
        subjectName: params.subjectName || 'Investigación Académica',
        level: params.level || 'General',
        groupName: params.groupName || 'Conocimiento Ampliado',
        topicTitle: params.topicTitle.slice(0, 140),
        summary: params.summary,
        formulasLatex: params.formulasLatex.slice(0, 8),
        keyConcepts: params.keyConcepts.slice(0, 10),
        examTips: params.examTips,
        sourceUpdatedAt: new Date(),
      })
      .onConflictDoNothing();
  } catch (error) {
    console.warn('Could not persist researched topic to KB:', error);
  }
}

export async function refreshTopicWithAi(subjectId: string, focusQuery?: string) {
  await ensureIbKnowledgeSeeded();
  const existing = await getTopicsContextForSubject(subjectId, focusQuery);
  const target = existing[0];
  if (!target || !process.env.GEMINI_API_KEY) {
    return existing;
  }

  try {
    const prompt = focusQuery
      ? `Actualiza y enriquece el conocimiento curricular IB para la asignatura "${target.subjectName} (${target.level})" incorporando el subtema académico "${focusQuery}". Mantén rigor oficial del Programa del Diploma IB.`
      : `Actualiza y enriquece el resumen curricular IB, fórmulas en LaTeX y consejos de examen para "${target.subjectName} (${target.level})".`;

    const response = await generateContentWithRetry(
      {
        model: GEMINI_FREE_MODEL,
        contents: prompt,
        config: {
          systemInstruction:
            'Eres un especialista curricular del Bachillerato Internacional (IB). Responde únicamente en JSON válido. Toda fórmula matemática, física, química o estadística debe usar sintaxis LaTeX limpia sin delimitadores $ externos dentro del arreglo formulasLatex.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              topicTitle: { type: Type.STRING },
              summary: { type: Type.STRING },
              formulasLatex: { type: Type.ARRAY, items: { type: Type.STRING } },
              keyConcepts: { type: Type.ARRAY, items: { type: Type.STRING } },
              examTips: { type: Type.STRING },
            },
            required: ['topicTitle', 'summary', 'formulasLatex', 'keyConcepts', 'examTips'],
          },
        },
      },
      { fallbackModels: [GEMINI_FALLBACK_FREE_MODEL], maxAttemptsPerModel: 2 }
    );

    const parsed = JSON.parse((response.text || '{}').trim());
    if (parsed && parsed.topicTitle && parsed.summary) {
      await db
        .insert(ibTopics)
        .values({
          subjectId: target.subjectId,
          subjectName: target.subjectName,
          level: target.level,
          groupName: target.groupName,
          topicTitle: String(parsed.topicTitle).slice(0, 140),
          summary: String(parsed.summary),
          formulasLatex: Array.isArray(parsed.formulasLatex) ? parsed.formulasLatex.slice(0, 8) : [],
          keyConcepts: Array.isArray(parsed.keyConcepts) ? parsed.keyConcepts.slice(0, 10) : [],
          examTips: String(parsed.examTips || target.examTips),
          sourceUpdatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: [ibTopics.subjectId, ibTopics.topicTitle],
          set: {
            summary: String(parsed.summary),
            formulasLatex: Array.isArray(parsed.formulasLatex) ? parsed.formulasLatex.slice(0, 8) : [],
            keyConcepts: Array.isArray(parsed.keyConcepts) ? parsed.keyConcepts.slice(0, 10) : [],
            examTips: String(parsed.examTips || target.examTips),
            sourceUpdatedAt: new Date(),
          },
        });
    }

    return await getTopicsContextForSubject(subjectId);
  } catch (error) {
    console.error('Autonomous topic refresh warning:', error);
    return existing;
  }
}
