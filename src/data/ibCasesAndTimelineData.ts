import { Difficulty, IBSubjectId } from '../types';

export interface IBCaseQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  hint: string;
  rubricNote: string;
}

export interface IBCaseStudy {
  id: string;
  subjectId: Exclude<IBSubjectId, 'todas'>;
  subjectLabel: string;
  paperLabel: string;
  title: string;
  stimulusExcerpt: string;
  sourceAttribution: string;
  tasksByDifficulty: Record<Difficulty, IBCaseQuestion[]>;
}

export const IB_CASE_STUDIES: IBCaseStudy[] = [
  {
    id: 'case-lengua-a',
    subjectId: 'lengua-a-ns',
    subjectLabel: 'Lengua A: Literatura (NS)',
    paperLabel: 'Prueba 1 · Análisis Literario',
    title: 'Voz narrativa y desarraigo en los Andes',
    stimulusExcerpt:
      '"El río bajaba turbio golpeando las piedras del puente viejo, como si arrastrara consigo los nombres que nadie pronunciaba en la plaza. Ernesto apretó el pequeño trompo de madera en su bolsillo, buscando un sonido capaz de responder al silencio de los muros de piedra."',
    sourceAttribution: 'Fragmento de estudio estilístico (tradición neoindigenista andina)',
    tasksByDifficulty: {
      Fácil: [
        {
          prompt: '¿Qué recurso estilístico predomina en la comparación del río "como si arrastrara consigo los nombres"?',
          options: [
            'Símil personificador que proyecta memoria y pérdida',
            'Enumeración caótica que acelera el ritmo sintáctico',
            'Hipérbaton clásico que invierte el orden lógico',
            'Sinestesia cromática que fusiona vista y tacto',
          ],
          correctIndex: 0,
          hint: 'Observa el nexo comparativo "como si" unido a una acción humana.',
          rubricNote: 'Criterio A (Comprensión e interpretación): identifica el recurso vinculándolo con el sentido global.',
        },
        {
          prompt: '¿Qué simboliza el trompo de madera guardado en el bolsillo frente a los muros silenciosos?',
          options: [
            'Rechazo voluntario de las tradiciones rurales comunitarias',
            'Refugio afectivo de identidad ante un entorno hostil',
            'Aspiración económica frente a la escasez material cotidiana',
            'Distancia generacional entre el narrador y su familia',
          ],
          correctIndex: 1,
          hint: 'Contrasta el objeto íntimo con la frialdad de los "muros de piedra".',
          rubricNote: 'Criterio B (Análisis y evaluación): interpreta el símbolo concreto en relación con la atmósfera.',
        },
      ],
      Intermedio: [
        {
          prompt: 'Analiza cómo la dicotomía sonora ("golpeando" / "sonido" frente a "silencio") construye la tensión del pasaje:',
          options: [
            'Refuerza una descripción meramente costumbrista centrada en la geografía rural andina',
            'Opone la vitalidad de la memoria íntima a la rigidez del entorno',
            'Anticipa un giro trágico inmediato mediante el empleo de ironía dramática',
            'Sugiere indiferencia psicológica del protagonista frente al paisaje fluvial circundante',
          ],
          correctIndex: 1,
          hint: 'En Prueba 1, conecta el contraste sensorial (sonido vs. silencio) con el conflicto interno del personaje.',
          rubricNote: 'Criterio B: relaciona recursos auditivos con la construcción del conflicto humano.',
        },
        {
          prompt: '¿Qué enfoque de tesis para la Prueba 1 integra mejor forma y significado en este pasaje?',
          options: [
            '"El protagonista recorre un pueblo andino junto al río observando puentes viejos y muros silenciosos."',
            '"Mediante personificación fluvial y contraste acústico, el texto revela cómo la memoria resiste la alienación."',
            '"La narrativa neoindigenista emplea ríos caudalosos y plazas de piedra para ambientar conflictos regionales."',
            '"El fragmento describe las costumbres infantiles de la sierra peruana usando recursos literarios variados."',
          ],
          correctIndex: 1,
          hint: 'Una tesis IB de alto nivel nombra recursos concretos ("mediante...") y su efecto temático.',
          rubricNote: 'Criterio C (Focalización y organización): tesis analítica centrada en decisiones autorales.',
        },
      ],
      Avanzado: [
        {
          prompt: 'Evaluando el Área de Exploración "Tiempo y espacio", ¿qué argumento intertextual de nivel NS profundiza con mayor rigor en este fragmento?',
          options: [
            'Interpretar el espacio fluvial como un marco geográfico estable que neutraliza cualquier conflicto histórico',
            'Analizar cómo el cronotopo río-muro simboliza la tensión cultural entre memoria oral y orden social',
            'Demostrar que la brevedad sintáctica elimina toda influencia del contexto histórico en la narración',
            'Proponer que el paisaje andino funciona únicamente como proyección idealizada de armonía entre clases',
          ],
          correctIndex: 1,
          hint: 'Piensa en cómo el espacio ("muros", "río") encarna tensiones históricas y culturales.',
          rubricNote: 'Nivel 7 IB: conecta microanálisis formal con contexto sociocultural y cuestión global.',
        },
      ],
    },
  },
  {
    id: 'case-ingles-b',
    subjectId: 'ingles-b-ns',
    subjectLabel: 'Inglés B (NS)',
    paperLabel: 'Paper 2 · Reading Comprehension',
    title: 'Digital Wellness in Youth Communities',
    stimulusExcerpt:
      '"Although instant messaging allows rural students to join global study circles, continuous notifications fragment deep reading. Rather than banning smartphones outright, progressive schools co-design \'focus hours\' with students, cultivating self-regulation over surveillance."',
    sourceAttribution: 'Adapted Opinion Editorial · Theme: Human Ingenuity & Social Organization',
    tasksByDifficulty: {
      Fácil: [
        {
          prompt: 'According to the text, what is the main drawback of continuous notifications?',
          options: [
            'They permanently replace printed books in rural classrooms',
            'They interrupt and weaken sustained deep reading habits',
            'They prevent rural students from joining study circles',
            'They encourage schools to adopt strict surveillance apps',
          ],
          correctIndex: 1,
          hint: 'Guía: Busca en el texto el verbo asociado a "continuous notifications".',
          rubricNote: 'Paper 2 (Comprensión literal): localiza ideas explícitas sin distorsionarlas.',
        },
      ],
      Intermedio: [
        {
          prompt: 'What is the author’s tone toward co-designed "focus hours" compared to strict phone bans?',
          options: [
            'Skeptical and cautious, questioning whether teenagers can regulate screen time',
            'Supportive and constructive, favoring student agency over punitive control',
            'Neutral and detached, presenting equal drawbacks for both school policies',
            'Urgent and alarmist, demanding immediate bans across rural institutions',
          ],
          correctIndex: 1,
          hint: 'Guía: Observa el adjetivo "progressive" y el contraste "self-regulation over surveillance".',
          rubricNote: 'Paper 2 (Análisis de tono y propósito): deduce la postura del autor mediante elecciones léxicas.',
        },
      ],
      Avanzado: [
        {
          prompt: 'If you adapted this stimulus for an HL Paper 1 formal speech to parents, which rhetorical opening best aligns audience, purpose, and conceptual register?',
          options: [
            '"Good evening, everyone; smartphones are frankly ruining our classrooms, so total bans must start next Monday."',
            '"Distinguished families, our shared goal is not to fear technology, but to cultivate deliberate attention habits."',
            '"Hey parents, let’s talk quickly about why constant phone alerts make reading super hard nowadays."',
            '"Dear committee, enclosed please find our statistical appendix regarding rural broadband latency across four districts."',
          ],
          correctIndex: 1,
          hint: 'Guía: Evalúa registro semi-formal/formal de discurso dirigido a familias + tono conciliador.',
          rubricNote: 'Paper 1 Criterio C (Comprensión conceptual): adapta audiencia, propósito y tono con precisión.',
        },
      ],
    },
  },
  {
    id: 'case-historia',
    subjectId: 'historia-ns',
    subjectLabel: 'Historia (NS)',
    paperLabel: 'Prueba 1 · Evaluación de Fuentes (OPVL)',
    title: 'Crisis de los Misiles de 1962: Memorándum Interno vs. Discurso Televisado',
    stimulusExcerpt:
      'Fuente A: Transcripción desclasificada de reunión secreta del ExComm (octubre de 1962), donde asesores debaten entre bloqueo naval o ataque aéreo evaluando riesgos nucleares. Fuente B: Discurso televisado público de proclamación de cuarentena naval dirigido a la ciudadanía estadounidense y la comunidad internacional.',
    sourceAttribution: 'Estudio comparativo de Guerra Fría · Prueba 1 y Prueba 2',
    tasksByDifficulty: {
      Fácil: [
        {
          prompt: '¿Qué valor aporta específicamente la Fuente A (actas secretas desclasificadas) para un historiador?',
          options: [
            'Expone las reacciones editoriales de la prensa internacional tras anunciarse el bloqueo naval',
            'Revela deliberaciones privadas, dudas estratégicas y desacuerdos reales antes de decidir',
            'Constituye una síntesis retrospectiva elaborada décadas después por diplomáticos retirados',
            'Refleja la postura oficial diseñada para tranquilizar a la opinión pública televidente',
          ],
          correctIndex: 1,
          hint: 'Una grabación interna privada no fue editada para convencer al público.',
          rubricNote: 'OPVL: el origen privado y contemporáneo otorga valor para reconstruir la toma de decisiones.',
        },
      ],
      Intermedio: [
        {
          prompt: 'Al contrastar ambas fuentes (Pregunta 3 de Prueba 1), ¿qué limitación principal presenta la Fuente B (discurso público) frente a la Fuente A?',
          options: [
            'Carece de registro cronológico exacto porque fue difundida de forma anónima sin respaldo estatal',
            'Omite concesiones diplomáticas sensibles o dudas internas para proyectar firmeza y legitimidad',
            'Depende exclusivamente de testimonios secundarios recopilados tras finalizar la Guerra Fría',
            'Contiene únicamente datos económicos domésticos sin relevancia para la política exterior',
          ],
          correctIndex: 1,
          hint: 'Piensa en el propósito político de un mensaje televisado durante una crisis nuclear.',
          rubricNote: 'Prueba 1 IB: contrasta la función diplomática/pública frente al debate estratégico privado.',
        },
      ],
      Avanzado: [
        {
          prompt: 'Para un ensayo de Prueba 3 (Historia de las Américas), ¿qué evaluación historiográfica integra mejor el impacto regional de esta crisis?',
          options: [
            'Argumentar que la crisis afectó exclusivamente la diplomacia europea sin alterar la política interamericana',
            'Evaluar cómo el acuerdo bilateral Washington–Moscú marginó a Cuba y redefinió la contención hemisférica',
            'Explicar el desenlace únicamente mediante rasgos psicológicos individuales de los asesores militares del ExComm',
            'Sostener que la resolución de octubre de 1962 puso fin definitivo a la Alianza para el Progreso',
          ],
          correctIndex: 1,
          hint: 'En Prueba 3 (NS), analiza perspectivas múltiples (superpotencias + actor latinoamericano).',
          rubricNote: 'Rúbrica Prueba 3 NS: analiza consecuencias multiescalares con enfoque crítico regional.',
        },
      ],
    },
  },
  {
    id: 'case-gestion',
    subjectId: 'gestion-nm',
    subjectLabel: 'Gestión Empresarial (NM)',
    paperLabel: 'Prueba 1 y 2 · Caso Empresarial',
    title: 'Cooperativa Textil Andina frente a la expansión exportadora',
    stimulusExcerpt:
      'AndesTeje S.A.C. confecciona chompas de fibra de alpaca con tintes naturales en Abancay (producción artesanal por lotes). Una cadena europea ofrece un pedido anual 400% mayor, pero exige entregas quincenales estandarizadas y pago a 90 días, mientras la cooperativa tiene reservas de efectivo ajustadas.',
    sourceAttribution: 'Estudio de caso integrador · Unidades 1, 3 y 5',
    tasksByDifficulty: {
      Fácil: [
        {
          prompt: '¿Qué problema financiero inmediato generaría aceptar el pago a 90 días sin financiamiento adicional?',
          options: [
            'Incremento automático del margen bruto sobre ventas por tipo de cambio',
            'Déficit de flujo de caja para cubrir salarios e insumos antes de cobrar',
            'Exceso de capital de trabajo ocioso por rotación acelerada de inventario',
            'Disminución proporcional de los costos fijos administrativos durante el trimestre',
          ],
          correctIndex: 1,
          hint: 'Los costos de producción se pagan hoy, pero el ingreso entra en 3 meses.',
          rubricNote: 'Unidad 3: distingue entre ventas contratadas y liquidez operativa (flujo de caja).',
        },
      ],
      Intermedio: [
        {
          prompt: 'En Gestión de Operaciones (Unidad 5), ¿qué cambio implicaría pasar de producción artesanal a producción por flujo o celular semiautomatizada?',
          options: [
            'Menor volumen estandarizado pero mayor personalización exclusiva de cada prenda única',
            'Economías de escala y calidad uniforme con riesgo de diluir la identidad artesanal',
            'Aumento del costo unitario promedio al elevarse la capacidad productiva quincenal',
            'Reducción total de los costos fijos iniciales manteniendo intacta la flexibilidad manual',
          ],
          correctIndex: 1,
          hint: 'Evalúa la tensión entre eficiencia productiva y propuesta de valor única.',
          rubricNote: 'Criterio de análisis IB: evalúa pros y contras operacionales y de marketing.',
        },
      ],
      Avanzado: [
        {
          prompt: '¿Qué recomendación estratégica integral (Prueba 2) equilibra Ética, Sostenibilidad y Finanzas?',
          options: [
            'Aceptar el contrato sin reservas financieras confiando en cobrar intereses moratorios tras los noventa días',
            'Negociar anticipo o factoring para proteger liquidez, estandarizar lotes con trazabilidad y capacitar personal',
            'Subcontratar maquila sintética externa eliminando la fibra natural para duplicar el margen unitario rápido',
            'Rechazar definitivamente mercados externos y reducir la capacidad productiva para evitar costos fijos',
          ],
          correctIndex: 1,
          hint: 'La mejor recomendación IB responde simultáneamente al cuello de botella financiero, operativo y ético.',
          rubricNote: 'Criterio de evaluación IB: decisión justificada con soluciones concretas y análisis de riesgos.',
        },
      ],
    },
  },
  {
    id: 'case-sociedad-digital',
    subjectId: 'sociedad-digital-nm',
    subjectLabel: 'Sociedad Digital (NM)',
    paperLabel: 'Prueba 2 · Caso de Sistema Digital',
    title: 'Tutoría Inteligente Adaptativa en Colegios Rurales',
    stimulusExcerpt:
      'Un ministerio implementa una plataforma con IA generativa que adapta ejercicios matemáticos offline/online según el historial de errores de cada estudiante. Sin embargo, los registros de aprendizaje se almacenan en servidores privados extranjeros y algunos docentes temen perder autonomía pedagógica.',
    sourceAttribution: 'Caso de Indagación · Conceptos: Sistemas, Poder y Ética',
    tasksByDifficulty: {
      Fácil: [
        {
          prompt: '¿Qué grupo de interés (stakeholder) asume el principal riesgo sobre propiedad y privacidad de datos en este sistema?',
          options: [
            'Los proveedores eléctricos regionales encargados del suministro básico de energía',
            'Los estudiantes menores cuyos perfiles cognitivos se almacenan en servidores externos',
            'Los autores de libros impresos tradicionales usados como material complementario',
            'Los técnicos locales encargados únicamente del mantenimiento físico del aula',
          ],
          correctIndex: 1,
          hint: 'Identifica de quién provienen los datos sensibles recopilados.',
          rubricNote: 'Sociedad Digital: identifica actores humanos impactados directa e indirectamente.',
        },
      ],
      Intermedio: [
        {
          prompt: 'Analiza la relación entre "Poder" y "Algoritmos" presente en la preocupación docente del caso:',
          options: [
            'La plataforma otorga control completo del código fuente al docente para editar algoritmos propios',
            'El algoritmo traslada decisiones curriculares hacia métricas opacas privadas limitando el criterio docente',
            'La conectividad offline impide registrar datos de progreso dejando intacta la evaluación tradicional',
            'El almacenamiento en la nube descentraliza el currículo eliminando estándares evaluativos nacionales',
          ],
          correctIndex: 1,
          hint: 'Pregúntate quién decide qué contenido prioriza el sistema ("caja negra").',
          rubricNote: 'Conecta el concepto IB de Poder con los contenidos de Datos y Algoritmos.',
        },
      ],
      Avanzado: [
        {
          prompt: 'Para evaluar una intervención ética responsable en este sistema digital, ¿qué medida mitiga mejor los riesgos sin perder el beneficio educativo?',
          options: [
            'Mantener el almacenamiento externo sin restricciones compensándolo con cursos opcionales de ciudadanía digital',
            'Exigir anonimización local, auditoría algorítmica transparente, soberanía de datos y supervisión docente activa',
            'Publicar los historiales anónimos en repositorios abiertos globales para acelerar la investigación externa',
            'Reemplazar por completo las evaluaciones formativas presenciales mediante puntajes automáticos semanales',
          ],
          correctIndex: 1,
          hint: 'Busca soluciones socio-técnicas equilibradas: gobernanza de datos + agencia humana.',
          rubricNote: 'Nivel 7 IB: evalúa impactos positivos/negativos y propone salvaguardas realizables.',
        },
      ],
    },
  },
  {
    id: 'case-biologia',
    subjectId: 'biologia-nm',
    subjectLabel: 'Biología (NM)',
    paperLabel: 'Prueba 1B y 2 · Análisis Experimental',
    title: 'Actividad de la catalasa en extracto de papa a distintos pH',
    stimulusExcerpt:
      'Estudiantes miden el volumen de O₂ liberado en 60 s al mezclar extracto de papa (catalasa) con H₂O₂ a pH 3, 5, 7, 9 y 11 (temperatura constante de 25 °C). Resultados medios: pH 3 → 2 mL; pH 5 → 11 mL; pH 7 → 24 mL; pH 9 → 14 mL; pH 11 → 1 mL.',
    sourceAttribution: 'Tema C: Enzimas y Metabolismo · Guía Biología 2025',
    tasksByDifficulty: {
      Fácil: [
        {
          prompt: 'Según los datos experimentales, ¿en qué valor de pH estudiado presenta la catalasa su actividad óptima?',
          options: ['pH 3', 'pH 5', 'pH 7', 'pH 11'],
          correctIndex: 2,
          hint: 'Observa dónde se produjo el mayor volumen de oxígeno (24 mL).',
          rubricNote: 'Prueba 1B: identifica valores máximos y tendencias directas en tablas experimentales.',
        },
      ],
      Intermedio: [
        {
          prompt: '¿Por qué cae drásticamente la producción de O₂ a pH 3 y pH 11?',
          options: [
            'El sustrato H₂O₂ alcanza su punto de ebullición espontánea por cambio de acidez',
            'Las variaciones extremas de [H⁺] alteran interacciones R y desnaturalizan el sitio activo',
            'Los enlaces peptídicos primarios se rompen convirtiendo la enzima en aminoácidos libres',
            'El oxígeno liberado se redisuelve íntegramente formando peróxido estable sin catalizarse',
          ],
          correctIndex: 1,
          hint: 'Relaciona la concentración de iones H⁺/OH⁻ con las interacciones iónicas y puentes de hidrógeno de la proteína.',
          rubricNote: 'Explica la pérdida de complementariedad enzima-sustrato mediante estructura proteica.',
        },
      ],
      Avanzado: [
        {
          prompt: 'Al evaluar el diseño experimental (Evaluación Interna), ¿qué variable controlada y mejora metodológica son críticas para validar la tasa inicial?',
          options: [
            'Ajustar simultáneamente temperatura y volumen de H₂O₂ compensando cualquier desviación con una sola prueba',
            'Usar soluciones tampón, medir la pendiente inicial de reacción y ejecutar cinco réplicas estadísticas',
            'Prolongar la medición a dos horas continuas para registrar el agotamiento total del sustrato',
            'Sustituir el extracto de papa por piezas sólidas irregulares sin pesar la masa enzimática',
          ],
          correctIndex: 1,
          hint: 'La velocidad enzimática se mide mejor al inicio antes de que se agote el sustrato.',
          rubricNote: 'Criterio de Evaluación (EI Biología): identifica errores sistemáticos y mejoras de precisión.',
        },
      ],
    },
  },
  {
    id: 'case-fisica',
    subjectId: 'fisica-nm',
    subjectLabel: 'Física (NM)',
    paperLabel: 'Prueba 1B · Análisis Gráfico e Incertidumbre',
    title: 'Oscilación de un péndulo simple y determinación de g',
    stimulusExcerpt:
      'En laboratorio se mide el periodo T de un péndulo para longitudes L entre 0.40 m y 1.20 m. Al graficar T² (eje y) frente a L (eje x), la recta de mejor ajuste pasa cerca del origen con pendiente m = 4.02 s² m⁻¹.',
    sourceAttribution: 'Tema C y Herramientas Experimentales · Guía Física 2025',
    tasksByDifficulty: {
      Fácil: [
        {
          prompt: '¿Por qué se grafica T² frente a L en lugar de T frente a L para analizar la relación T = 2π√(L/g)?',
          options: [
            'Para obtener una relación lineal cuya pendiente permita despejar g',
            'Para convertir las unidades del eje horizontal de metros a segundos',
            'Para eliminar por completo la incertidumbre aleatoria del cronómetro manual',
            'Para anular el efecto de la amplitud angular en oscilaciones amplias',
          ],
          correctIndex: 0,
          hint: 'Eleva al cuadrado ambos miembros de T = 2π√(L/g).',
          rubricNote: 'Linealización de datos: T² = (4π²/g) L sigue la forma y = mx.',
        },
      ],
      Intermedio: [
        {
          prompt: 'Con la pendiente experimental m = 4.02 s² m⁻¹ y sabiendo que m = 4π² / g, ¿qué valor aproximado se obtiene para la aceleración gravitatoria g?',
          options: ['4.91 m s⁻²', '9.82 m s⁻²', '19.6 m s⁻²', '1.62 m s⁻²'],
          correctIndex: 1,
          hint: 'Usa g = 4π² / m ≈ 39.48 / 4.02.',
          rubricNote: 'Habilidad matemática IB: despeja constantes físicas a partir de pendientes experimentales.',
        },
      ],
      Avanzado: [
        {
          prompt: 'Si la recta de mejor ajuste corta al eje y ligeramente por encima de cero (intercepto positivo) mientras las barras de error no tocan el origen, ¿qué revela esto?',
          options: [
            'Una fluctuación aleatoria puramente simétrica distribuida de manera uniforme en todas las longitudes',
            'Un error sistemático constante al medir L sin incluir el centro de masa',
            'Una variación significativa del valor local de π provocada por la fricción aérea',
            'Una precisión instrumental perfecta que confirma proporcionalidad directa sin sesgo de calibración',
          ],
          correctIndex: 1,
          hint: 'Un desplazamiento constante de la recta respecto a la ecuación teórica y = mx señala...',
          rubricNote: 'Prueba 1B / EI Física: distingue error sistemático (sesgo) de error aleatorio.',
        },
      ],
    },
  },
  {
    id: 'case-quimica',
    subjectId: 'quimica-nm',
    subjectLabel: 'Química (NM)',
    paperLabel: 'Prueba 2 · Calorimetría y Reactividad',
    title: 'Neutralización ácido-base y pérdida térmica en vaso abierto',
    stimulusExcerpt:
      'Se mezclan 50.0 cm³ de HCl 1.00 mol dm⁻³ con 50.0 cm³ de NaOH 1.00 mol dm⁻³ en un vaso de poliestireno. La temperatura sube ΔT = +6.2 °C (c = 4.18 J g⁻¹ K⁻¹). El valor bibliográfico de ΔH_neut es −57.9 kJ mol⁻¹.',
    sourceAttribution: 'Reactividad 1: Entalpía · Guía Química 2025',
    tasksByDifficulty: {
      Fácil: [
        {
          prompt: 'Dado que la temperatura de la disolución aumentó +6.2 °C, la reacción química es:',
          options: [
            'Endotérmica con ΔH positivo',
            'Exotérmica con ΔH negativo',
            'Atérmica sin variación entálpica',
            'Reversible en equilibrio térmico',
          ],
          correctIndex: 1,
          hint: 'El sistema químico libera energía hacia la disolución acuosa que lo rodea.',
          rubricNote: 'Distingue sistema químico de entorno (agua): aumento de T del agua implica ΔH negativo.',
        },
      ],
      Intermedio: [
        {
          prompt: 'Calculando q = m·c·ΔT con m ≈ 100 g y n = 0.050 mol de agua formada, ¿qué magnitud aproximada de ΔH experimental se obtiene?',
          options: ['−25.9 kJ mol⁻¹', '−51.8 kJ mol⁻¹', '−103.6 kJ mol⁻¹', '−5.18 kJ mol⁻¹'],
          correctIndex: 1,
          hint: 'q = 100 × 4.18 × 6.2 ≈ 2,592 J = 2.592 kJ. Luego divide entre 0.050 mol.',
          rubricNote: 'Aplica correctamente q = mcΔT y la conversión a kJ por mol de reactivo limitante.',
        },
      ],
      Avanzado: [
        {
          prompt: 'El valor experimental (−51.8 kJ mol⁻¹) es menos exotérmico que el bibliográfico (−57.9 kJ mol⁻¹). ¿Cuál explicación y mejora experimental son las más válidas?',
          options: [
            'Se perdió calor al entorno; se mejora usando tapa aislante y extrapolando ΔT gráficamente',
            'La disolución absorbió calor externo; se mejora usando vaso metálico conductor sin cubierta',
            'Los reactivos estaban muy concentrados; se mejora duplicando el volumen de agua destilada fría',
            'El termómetro sobrestimó la temperatura máxima; se mejora leyendo únicamente al primer segundo',
          ],
          correctIndex: 0,
          hint: 'La pérdida térmica al ambiente reduce ΔT medido, reduciendo |ΔH| calculado.',
          rubricNote: 'Criterio de Evaluación Química: relaciona dirección del error con su efecto numérico.',
        },
      ],
    },
  },
  {
    id: 'case-sas',
    subjectId: 'sas-nm',
    subjectLabel: 'Sistemas Ambientales y Sociedades (NM)',
    paperLabel: 'Prueba 1 · Folleto de Estudio de Caso',
    title: 'Cuenca Hidrográfica del Río Apurímac y Escorrentía Agrícola',
    stimulusExcerpt:
      'En una subcuenca andina se taló el 35% del bosque de queñua ribereño para ampliar pastizales fertilizados con nitratos. En cinco años, aumentó la turbidez del río en época de lluvias, proliferaron algas en la laguna terminal y cayó un 40% la población de truchas nativas.',
    sourceAttribution: 'Estudio sistémico · Tópicos 2, 4 y 5 SAS',
    tasksByDifficulty: {
      Fácil: [
        {
          prompt: '¿Qué proceso ambiental describe la proliferación masiva de algas por exceso de nitratos arrastrados al agua?',
          options: [
            'Bioacumulación trófica de metales',
            'Eutrofización cultural de nutrientes',
            'Sucesión ecológica primaria acuática',
            'Acidificación directa por precipitaciones',
          ],
          correctIndex: 1,
          hint: 'El exceso de nutrientes (nitratos/fosfatos) desencadena floraciones algales y posterior hipoxia.',
          rubricNote: 'Tópico 4 (Agua): identifica eutrofización y su impacto sobre oxígeno disuelto.',
        },
      ],
      Intermedio: [
        {
          prompt: '¿Cómo explica el flujo de materia la caída del 40% en la población de truchas tras la floración algal?',
          options: [
            'Las algas vivas bloquean la fotosíntesis aumentando el oxígeno disuelto hasta niveles tóxicos',
            'Bacterias descomponedoras consumen oxígeno disuelto (alta DBO), generando hipoxia mortal',
            'Los nitratos precipitan formando capas sólidas impermeables que impiden el flujo fluvial',
            'La pérdida de bosque ribereño eleva la salinidad marina afectando la osmorregulación',
          ],
          correctIndex: 1,
          hint: 'Piensa en la demanda bioquímica de oxígeno (DBO) cuando mueren las algas.',
          rubricNote: 'Explica la cadena causal completa de la eutrofización usando terminología SAS.',
        },
      ],
      Avanzado: [
        {
          prompt: 'Propón una estrategia integrada en tres niveles de gestión de la contaminación (antes, durante y restauración) conforme a la guía SAS:',
          options: [
            'Incrementar fertilizantes fosfatados, canalizar el cauce con cemento e introducir carpas exóticas',
            'Educación agrícola sin exceso de N, franjas ribereñas de queñua y aireación lagunar',
            'Prohibir toda agricultura local, drenar la laguna estacionalmente y clorar el agua residual',
            'Sustituir el bosque nativo por eucaliptos intensivos, construir diques cerrados y aplicar alguicidas',
          ],
          correctIndex: 1,
          hint: 'Aplica el modelo de tres niveles de SAS: Alterar actividad humana → Regular liberación → Restaurar ecosistema.',
          rubricNote: 'Nivel 7 SAS: aplica el marco oficial de 3 niveles de intervención ambiental.',
        },
      ],
    },
  },
  {
    id: 'case-cdes',
    subjectId: 'cdes-nm',
    subjectLabel: 'CDES (NM)',
    paperLabel: 'Prueba 2 · Fisiología y Rendimiento',
    title: 'Aclimatación a la altitud en atletas juveniles de Abancay (2,377 m)',
    stimulusExcerpt:
      'Un equipo de atletismo realiza un seguimiento durante 6 semanas entrenando a 2,377 m s. n. m. En la semana 1 presentan hiperventilación y frecuencia cardíaca submáxima elevada; hacia la semana 5 mejora la tolerancia aeróbica y aumenta el hematocrito.',
    sourceAttribution: 'Tema A: Fisiología y Homeostasis · Guía CDES 2026',
    tasksByDifficulty: {
      Fácil: [
        {
          prompt: '¿Qué causa inicialmente la hiperventilación y mayor frecuencia cardíaca en la semana 1 en altitud?',
          options: [
            'Mayor presión parcial de oxígeno alveolar que acelera el retorno venoso',
            'Menor presión parcial de oxígeno ambiental que exige compensar el aporte tisular',
            'Disminución rápida del porcentaje atmosférico de oxígeno por debajo del cinco por ciento',
            'Aumento agudo de la viscosidad plasmática por sobrehidratación previa al viaje',
          ],
          correctIndex: 1,
          hint: 'A mayor altitud, el porcentaje de O₂ sigue siendo ~21%, pero la presión atmosférica total baja.',
          rubricNote: 'Tema A CDES: diferencia respuestas respiratorias agudas frente a hipoxia.',
        },
      ],
      Intermedio: [
        {
          prompt: '¿Qué hormona secreta principalmente el riñón ante la hipoxia sostenida para estimular la producción de glóbulos rojos (hematocrito)?',
          options: [
            'Insulina pancreática',
            'Eritropoyetina (EPO)',
            'Adrenalina medular',
            'Tiroxina tiroidea',
          ],
          correctIndex: 1,
          hint: 'Esta hormona actúa sobre la médula ósea estimulando la eritropoyesis.',
          rubricNote: 'Conecta comunicación endocrina y homeostasis en el entrenamiento en altura.',
        },
      ],
      Avanzado: [
        {
          prompt: 'Al diseñar el retorno de un atleta para competir a nivel del mar (Prueba 2), ¿qué análisis evalúa correctamente beneficios y riesgos de entrenar en altitud?',
          options: [
            'Reduce el hematocrito basal pero permite mantener velocidades máximas idénticas al nivel del mar',
            'Aumenta la masa de hemoglobina, aunque la hipoxia puede reducir intensidad absoluta de entrenamiento',
            'Aumenta el consumo máximo de oxígeno solo en esfuerzos anaeróbicos alácticos de dos segundos',
            'Disminuye la capacidad tampón muscular eliminando permanentemente la tolerancia al ácido láctico',
          ],
          correctIndex: 1,
          hint: 'Equilibra la ventaja hematológica frente a la posible pérdida de intensidad neuromuscular en altura.',
          rubricNote: 'Evaluación crítica CDES: sopesa adaptaciones crónicas frente a limitaciones de carga.',
        },
      ],
    },
  },
  {
    id: 'case-mat-aa',
    subjectId: 'mat-aa-nm',
    subjectLabel: 'Mat. Análisis y Enfoques (NM)',
    paperLabel: 'Prueba 2 · Modelación y Optimización',
    title: 'Diseño de un invernadero rectangular con cerco fijo',
    stimulusExcerpt:
      'Un equipo agrícola dispone de 60 m de malla para cercar tres lados de un huerto rectangular aprovechando un muro de piedra existente como cuarto lado. Sea x el ancho perpendicular al muro y A(x) el área del huerto.',
    sourceAttribution: 'Tópico 2 y 5: Funciones cuadráticas y Cálculo · AA NM',
    tasksByDifficulty: {
      Fácil: [
        {
          prompt: 'Si dos lados miden x metros cada uno, ¿cuál es la expresión algebraica para el lado paralelo al muro y para el área A(x)?',
          options: [
            'Largo = 60 − x; A(x) = 60x − x²',
            'Largo = 60 − 2x; A(x) = 60x − 2x²',
            'Largo = 30 − 2x; A(x) = 30x − 2x²',
            'Largo = 30 − x; A(x) = 30x − x²',
          ],
          correctIndex: 1,
          hint: 'De los 60 m totales de malla se consumen dos anchos x.',
          rubricNote: 'Modelación algebraica: plantea restricciones geométricas antes de optimizar.',
        },
      ],
      Intermedio: [
        {
          prompt: 'Usando A’(x) = 60 − 4x = 0 (o el vértice de la parábola), ¿qué dimensiones maximizan el área del huerto?',
          options: [
            'x = 10 m, largo = 40 m (400 m²)',
            'x = 15 m, largo = 30 m (450 m²)',
            'x = 20 m, largo = 20 m (400 m²)',
            'x = 12 m, largo = 36 m (432 m²)',
          ],
          correctIndex: 1,
          hint: 'Resuelve 60 − 4x = 0 para hallar x.',
          rubricNote: 'Aplica derivación o simetría cuadrática y verifica con A’’(x) = −4 < 0.',
        },
      ],
      Avanzado: [
        {
          prompt: 'Si una ordenanza local restringe el ancho máximo a x ≤ 12 m, ¿cuál es el área máxima factible dentro del dominio restringido 0 < x ≤ 12?',
          options: [
            '450 m² porque el vértice cuadrático permanece siempre como máximo absoluto global',
            '432 m² alcanzada en x = 12 m al ser A(x) creciente en [0, 15]',
            '360 m² evaluada en el punto medio x = 6 m del intervalo permitido',
            '400 m² alcanzada en x = 10 m para conservar la simetría rectangular entera',
          ],
          correctIndex: 1,
          hint: 'Si el vértice (x = 15) queda fuera del dominio [0, 12], evalúa la monotonía en el borde x = 12.',
          rubricNote: 'Rigor IB Prueba 2: comprueba siempre restricciones de dominio en problemas de optimización.',
        },
      ],
    },
  },
  {
    id: 'case-mat-ai',
    subjectId: 'mat-ai-nm',
    subjectLabel: 'Mat. Aplicaciones e Interp. (NM)',
    paperLabel: 'Prueba 2 · Modelación Financiera y Real',
    title: 'Inversión escolar en paneles solares vs. tarifa eléctrica',
    stimulusExcerpt:
      'Un colegio analiza invertir S/ 40,000 en paneles solares. Se estima un ahorro anual que sigue un modelo geométrico por degradación leve o un depósito bancario alternativo al 4.5% de interés anual compuesto mensualmente.',
    sourceAttribution: 'Tópico 1 y 2: Matemática Financiera y Modelos · AI NM',
    tasksByDifficulty: {
      Fácil: [
        {
          prompt: 'En la fórmula de interés compuesto FV = PV(1 + r / (100k))^(kn) para capitalización mensual (k = 12) durante 5 años al 4.5% nominal, ¿qué valores toman k y n?',
          options: [
            'k = 1, n = 60 (60 años)',
            'k = 12, n = 5 (60 periodos)',
            'k = 5, n = 12 (60 periodos)',
            'k = 12, n = 60 (720 periodos)',
          ],
          correctIndex: 1,
          hint: 'En el cuadernillo AI: k es el número de capitalizaciones por año y n es el número de años.',
          rubricNote: 'Identifica correctamente parámetros de la aplicación financiera TVM de la GDC.',
        },
      ],
      Intermedio: [
        {
          prompt: 'Si el rendimiento eléctrico del panel disminuye 1.5% cada año respecto al anterior (año 1 = 8,000 kWh), ¿qué modelo representa la generación en el año t?',
          options: [
            'Progresión aritmética: u_t = 8,000 − 120(t − 1)',
            'Progresión geométrica: u_t = 8,000 × (0.985)^(t − 1)',
            'Progresión geométrica: u_t = 8,000 × (0.015)^(t − 1)',
            'Modelo exponencial: u_t = 8,000 × (1.015)^(t − 1)',
          ],
          correctIndex: 1,
          hint: 'Una reducción porcentual constante año tras año define una razón común r = 1 − 0.015.',
          rubricNote: 'Traduce tasas porcentuales constantes a modelos geométricos/exponenciales.',
        },
      ],
      Avanzado: [
        {
          prompt: 'Al comentar las limitaciones del modelo de ahorro a 25 años (Prueba 2), ¿qué crítica matemática es más pertinente según AI NM?',
          options: [
            'La fórmula geométrica solo converge cuando el número de términos es menor a diez años',
            'Extrapolar inflación y degradación constantes a 25 años ignora variaciones tarifarias y mantenimiento',
            'El interés compuesto pierde validez algebraica cuando las tasas nominales superan el cuatro por ciento',
            'Un factor de decaimiento menor a uno genera valores negativos antes del vigésimo año',
          ],
          correctIndex: 1,
          hint: 'Evalúa los supuestos ocultos detrás de proyecciones a largo plazo en contextos reales.',
          rubricNote: 'Criterio "Comentar / Evaluar validez del modelo" en Prueba 2 AI.',
        },
      ],
    },
  },
  {
    id: 'case-artes',
    subjectId: 'artes-visuales-nm',
    subjectLabel: 'Artes Visuales (NM)',
    paperLabel: 'Estudio de Conexiones y Curaduría',
    title: 'Diálogo entre arte textil precolombino y escultura contemporánea',
    stimulusExcerpt:
      'Una estudiante crea una instalación tejida con fibras recicladas de plástico y lana de alpaca teñida con cochinilla. En su Estudio de Conexiones la compara con un manto Paracas (color e iconografía geométrica) y una instalación textil contemporánea de Cecilia Vicuña.',
    sourceAttribution: 'Estudio de Conexiones · Guía Artes Visuales IB',
    tasksByDifficulty: {
      Fácil: [
        {
          prompt: '¿Qué contraste conceptual inmediato surge al combinar lana teñida con cochinilla y plástico reciclado en la obra propia?',
          options: [
            'Compensa la ausencia de proporción geométrica replicando únicamente técnicas del arte pop urbano',
            'Yuxtapone memoria textil ancestral con residuos industriales para cuestionar el consumo actual',
            'Unifica materiales orgánicos y sintéticos con fines exclusivamente decorativos sin postura crítica',
            'Imita el claroscuro barroco europeo anulando las cualidades táctiles de ambas fibras',
          ],
          correctIndex: 1,
          hint: 'Cada material porta significado cultural e histórico en el arte contemporáneo.',
          rubricNote: 'Criterio de Indagación material: los medios elegidos comunican intención conceptual.',
        },
      ],
      Intermedio: [
        {
          prompt: 'Al comparar formalmente su instalación con el manto Paracas y la obra de Cecilia Vicuña, ¿qué análisis cumple mejor con el Estudio de Conexiones?',
          options: [
            'Resumir los datos biográficos de ambos referentes históricos antes de describir los costos de taller',
            'Analizar cómo ritmo geométrico, suspensión espacial y fibra activan sentidos rituales y ecológicos',
            'Establecer una jerarquía estética demostrando qué obra posee mayor valor patrimonial en museos',
            'Limitar el análisis al origen textil de los materiales sin vincularlo con la pieza propia',
          ],
          correctIndex: 1,
          hint: 'Conecta elementos formales (ritmo, textura, espacio) con función cultural y diálogo hacia la obra propia.',
          rubricNote: 'Estudio de Conexiones IB: equilibrio entre análisis formal, contexto cultural y síntesis.',
        },
      ],
      Avanzado: [
        {
          prompt: 'En la Exhibición final, ¿qué decisión curatorial potencia al máximo la experiencia del espectador frente a esta instalación suspendida?',
          options: [
            'Adosar la pieza directamente contra una pared plana bajo iluminación difusa uniforme para evitar sombras',
            'Permitir recorrido de 360°, aplicar luz rasante para sombras y situar texto curatorial breve',
            'Exhibir la obra dentro de una vitrina hermética acompañada por un ensayo biográfico de diez páginas',
            'Agruparla sobre el suelo junto a carteles promocionales para facilitar la lectura frontal rápida',
          ],
          correctIndex: 1,
          hint: 'Piensa en iluminación, circulación espacial y relación cuerpo-obra del espectador.',
          rubricNote: 'Práctica Curatorial IB: el montaje espacial amplifica la comunicación conceptual.',
        },
      ],
    },
  },
];

export interface IBTimelineStage {
  id: string;
  label: string;
  orderIndex: number; // 0-based chronological / sequential order
  dateOrPhase: string;
}

export interface IBCauseEffectPair {
  id: string;
  cause: string;
  effect: string;
}

export interface IBTimelineChallenge {
  id: string;
  subjectId: Exclude<IBSubjectId, 'todas'>;
  subjectLabel: string;
  title: string;
  sequenceDescription: string;
  stages: IBTimelineStage[]; // 5 stages total
  causeEffects: IBCauseEffectPair[]; // 3 pairs total
  insight: string;
}

export const IB_TIMELINES: IBTimelineChallenge[] = [
  {
    id: 'tl-historia',
    subjectId: 'historia-ns',
    subjectLabel: 'Historia (NS)',
    title: 'Escalada hacia la Segunda Guerra Mundial y Guerra Fría',
    sequenceDescription: 'Ordena cronológicamente los hitos clave estudiados en Prueba 1 y Prueba 2 de Historia NS.',
    stages: [
      { id: 'h1', label: 'Invasión japonesa de Manchuria (Crisis de Mukden)', orderIndex: 0, dateOrPhase: '1931' },
      { id: 'h2', label: 'Remilitarización alemana de Renania violando Versalles', orderIndex: 1, dateOrPhase: '1936' },
      { id: 'h3', label: 'Conferencia de Múnich y política de apaciguamiento', orderIndex: 2, dateOrPhase: '1938' },
      { id: 'h4', label: 'Anuncio de la Doctrina Truman y Plan Marshall', orderIndex: 3, dateOrPhase: '1947' },
      { id: 'h5', label: 'Crisis de los Misiles en Cuba', orderIndex: 4, dateOrPhase: '1962' },
    ],
    causeEffects: [
      { id: 'hc1', cause: 'Fracaso de la Sociedad de Naciones ante Manchuria y Abisinia', effect: 'Envalentonamiento expansionista de las potencias del Eje en Europa y Asia' },
      { id: 'hc2', cause: 'Temor occidental al avance soviético en Europa devastada', effect: 'Lanzamiento del Plan Marshall para reconstrucción económica de Europa Occidental' },
      { id: 'hc3', cause: 'Instalación de misiles soviéticos en Cuba a 145 km de EE. UU.', effect: 'Cuarentena naval y posterior creación del teléfono rojo Washington–Moscú' },
    ],
    insight: 'En Historia IB, establecer secuencias precisas evita anacronismos y fundamenta argumentos de multicausalidad.',
  },
  {
    id: 'tl-lengua-a',
    subjectId: 'lengua-a-ns',
    subjectLabel: 'Lengua A: Literatura (NS)',
    title: 'Evolución de corrientes literarias y análisis de lectura IB',
    sequenceDescription: 'Ordena cronológicamente los movimientos literarios estudiados en Tiempo y Espacio (NS).',
    stages: [
      { id: 'l1', label: 'Tragedia clásica griega (Sófocles: Edipo Rey)', orderIndex: 0, dateOrPhase: 'Siglo V a. C.' },
      { id: 'l2', label: 'Siglo de Oro barroco (Cervantes y Calderón)', orderIndex: 1, dateOrPhase: 'Siglo XVII' },
      { id: 'l3', label: 'Realismo crítico decimonónico (Flaubert / Galdós)', orderIndex: 2, dateOrPhase: 'Siglo XIX' },
      { id: 'l4', label: 'Vanguardias y ruptura formal (Vallejo / Kafka)', orderIndex: 3, dateOrPhase: '1910–1930' },
      { id: 'l5', label: 'Boom Latinoamericano y polifonía narrativa', orderIndex: 4, dateOrPhase: '1960–1970' },
    ],
    causeEffects: [
      { id: 'lc1', cause: 'Crisis de la modernidad industrial y guerras mundiales', effect: 'Fragmentación del tiempo narrativo y monólogo interior en las vanguardias' },
      { id: 'lc2', cause: 'Búsqueda de una voz propia frente a la historia latinoamericana', effect: 'Realismo mágico y experimentación estructural del Boom' },
      { id: 'lc3', cause: 'Lectura comparada de una obra en contexto distinto al original', effect: 'Nuevas interpretaciones culturales en el Área "Tiempo y espacio"' },
    ],
    insight: 'Comprender el contexto histórico de producción permite explicar por qué evolucionaron las formas literarias.',
  },
  {
    id: 'tl-ingles-b',
    subjectId: 'ingles-b-ns',
    subjectLabel: 'Inglés B (NS)',
    title: 'Effective Writing Process for IB Paper 1 (HL)',
    sequenceDescription: 'Order the optimal strategic stages when tackling an IB English B HL Paper 1 writing task.',
    stages: [
      { id: 'e1', label: 'Decode prompt: identify Audience, Purpose, and Text Type', orderIndex: 0, dateOrPhase: 'Step 1 (5 min)' },
      { id: 'e2', label: 'Brainstorm theme ideas & select appropriate register/tone', orderIndex: 1, dateOrPhase: 'Step 2 (5 min)' },
      { id: 'e3', label: 'Outline intro, 3 cohesive body paragraphs, and conclusion', orderIndex: 2, dateOrPhase: 'Step 3 (10 min)' },
      { id: 'e4', label: 'Draft using idioms, cohesive devices & text-type conventions', orderIndex: 3, dateOrPhase: 'Step 4 (55 min)' },
      { id: 'e5', label: 'Proofread grammar, register consistency & word count (450–600)', orderIndex: 4, dateOrPhase: 'Step 5 (15 min)' },
    ],
    causeEffects: [
      { id: 'ec1', cause: 'Mismatching text type conventions (e.g. writing an essay instead of a blog)', effect: 'Guía: Pérdida directa de puntos en Criterio C (Comprensión conceptual)' },
      { id: 'ec2', cause: 'Using varied cohesive devices & idiomatic expressions naturally', effect: 'Guía: Sube el puntaje en Criterio A (Lengua) y fluidez argumentativa' },
      { id: 'ec3', cause: 'Addressing counterarguments in a persuasive proposal', effect: 'Guía: Fortalece Criterio B (Mensaje y desarrollo de ideas en HL)' },
    ],
    insight: 'En Inglés B (NS), planificar audiencia, propósito y tipo textual antes de escribir asegura los puntos del Criterio C.',
  },
  {
    id: 'tl-gestion',
    subjectId: 'gestion-nm',
    subjectLabel: 'Gestión Empresarial (NM)',
    title: 'Ciclo de Vida del Producto y Toma de Decisiones',
    sequenceDescription: 'Ordena las fases del Ciclo de Vida de un Producto estudiadas en Marketing (Unidad 4).',
    stages: [
      { id: 'g1', label: 'Investigación de mercado y desarrollo del prototipo (I+D)', orderIndex: 0, dateOrPhase: 'Fase 1' },
      { id: 'g2', label: 'Lanzamiento al mercado con altos costos promocionales', orderIndex: 1, dateOrPhase: 'Fase 2' },
      { id: 'g3', label: 'Crecimiento acelerado de ventas y entrada de competidores', orderIndex: 2, dateOrPhase: 'Fase 3' },
      { id: 'g4', label: 'Madurez: pico de ventas y competencia intensa en precios', orderIndex: 3, dateOrPhase: 'Fase 4' },
      { id: 'g5', label: 'Declive o implementación de estrategia de extensión', orderIndex: 4, dateOrPhase: 'Fase 5' },
    ],
    causeEffects: [
      { id: 'gc1', cause: 'Saturación de mercado en fase de madurez', effect: 'Uso de estrategias de extensión (rediseño o nuevos segmentos)' },
      { id: 'gc2', cause: 'Elevada inversión inicial sin ingresos previos en lanzamiento', effect: 'Flujo de caja neto negativo temporal durante la introducción' },
      { id: 'gc3', cause: 'Motivación intrínseca mediante enriquecimiento del puesto (Herzberg)', effect: 'Mayor retención de talento y productividad operativa' },
    ],
    insight: 'Vincular el ciclo de vida del producto con el flujo de caja integra Marketing (U4) y Finanzas (U3) en Prueba 2.',
  },
  {
    id: 'tl-sociedad-digital',
    subjectId: 'sociedad-digital-nm',
    subjectLabel: 'Sociedad Digital (NM)',
    title: 'Ciclo de Vida de un Sistema de IA y Transformación Digital',
    sequenceDescription: 'Ordena secuencialmente las etapas del flujo de datos en un sistema de aprendizaje automático.',
    stages: [
      { id: 'sd1', label: 'Recolección masiva de datos brutos en contexto real', orderIndex: 0, dateOrPhase: 'Etapa 1' },
      { id: 'sd2', label: 'Limpieza, etiquetado y curación del conjunto de datos', orderIndex: 1, dateOrPhase: 'Etapa 2' },
      { id: 'sd3', label: 'Entrenamiento del modelo algorítmico ajustando pesos', orderIndex: 2, dateOrPhase: 'Etapa 3' },
      { id: 'sd4', label: 'Despliegue y predicción automatizada frente a usuarios', orderIndex: 3, dateOrPhase: 'Etapa 4' },
      { id: 'sd5', label: 'Auditoría ética de sesgos, impacto y retroalimentación', orderIndex: 4, dateOrPhase: 'Etapa 5' },
    ],
    causeEffects: [
      { id: 'sdc1', cause: 'Subrepresentación de comunidades rurales en datos de entrenamiento', effect: 'Fallas de precisión y exclusión sistemática al desplegar el sistema' },
      { id: 'sdc2', cause: 'Falta de cifrado en tránsito sobre redes públicas', effect: 'Intercepción y vulneración de privacidad de los usuarios' },
      { id: 'sdc3', cause: 'Personalización algorítmica optimizada solo para clics', effect: 'Amplificación de contenidos sensacionalistas y cámaras de eco' },
    ],
    insight: 'En Sociedad Digital cada falla ética en el impacto final suele rastrearse hasta decisiones tempranas sobre datos o diseño.',
  },
  {
    id: 'tl-biologia',
    subjectId: 'biologia-nm',
    subjectLabel: 'Biología (NM)',
    title: 'Flujo de la Información Genética y División Celular',
    sequenceDescription: 'Ordena secuencialmente los pasos desde el ADN nuclear hasta la síntesis de una proteína funcional.',
    stages: [
      { id: 'b1', label: 'Desenrollamiento del ADN por la enzima ARN polimerasa', orderIndex: 0, dateOrPhase: 'Paso 1' },
      { id: 'b2', label: 'Transcripción de una hebra molde para formar ARNm', orderIndex: 1, dateOrPhase: 'Paso 2' },
      { id: 'b3', label: 'Salida del ARNm del núcleo y unión al ribosoma', orderIndex: 2, dateOrPhase: 'Paso 3' },
      { id: 'b4', label: 'Traducción mediante emparejamiento codón-anticodón (ARNt)', orderIndex: 3, dateOrPhase: 'Paso 4' },
      { id: 'b5', label: 'Plegamiento polipeptídico en estructura terciaria funcional', orderIndex: 4, dateOrPhase: 'Paso 5' },
    ],
    causeEffects: [
      { id: 'bc1', cause: 'Mutación por sustitución de una base que altera un codón', effect: 'Posible cambio de aminoácido (ej. anemia falciforme) y plegamiento alterado' },
      { id: 'bc2', cause: 'Aumento de concentración de CO₂ sanguíneo durante el ejercicio', effect: 'Descenso del pH y estímulo medular que acelera la ventilación' },
      { id: 'bc3', cause: 'Presión de selección ambiental persistente sobre variaciones heredables', effect: 'Cambio en la frecuencia alélica de la población (selección natural)' },
    ],
    insight: 'Dominar la secuencia molecular del dogma central conecta Tema A (Ácidos nucleicos) con Tema D (Síntesis y mutaciones).',
  },
  {
    id: 'tl-fisica',
    subjectId: 'fisica-nm',
    subjectLabel: 'Física (NM)',
    title: 'Evolución de los Modelos del Átomo y Física Moderna',
    sequenceDescription: 'Ordena cronológicamente los hitos experimentales que transformaron la física atómica y cuántica (Tema E).',
    stages: [
      { id: 'f1', label: 'Descubrimiento del electrón por J. J. Thomson (tubos catódicos)', orderIndex: 0, dateOrPhase: '1897' },
      { id: 'f2', label: 'Hipótesis cuántica de Planck y explicación del efecto fotoeléctrico (Einstein)', orderIndex: 1, dateOrPhase: '1900–1905' },
      { id: 'f3', label: 'Experimento de lámina de oro (Rutherford) y núcleo denso positivo', orderIndex: 2, dateOrPhase: '1911' },
      { id: 'f4', label: 'Modelo de niveles cuantizados de energía en el hidrógeno (Bohr)', orderIndex: 3, dateOrPhase: '1913' },
      { id: 'f5', label: 'Descubrimiento de la fisión nuclear (Hahn, Meitner y Strassmann)', orderIndex: 4, dateOrPhase: '1938' },
    ],
    causeEffects: [
      { id: 'fc1', cause: 'Desviación de algunas partículas alfa a ángulos mayores de 90° en Rutherford', effect: 'Evidencia de un núcleo diminuto, masivo y cargado positivamente' },
      { id: 'fc2', cause: 'Transición de un electrón desde un nivel superior a uno inferior en Bohr', effect: 'Emisión de un fotón con energía exacta ΔE = hf (espectro discreto)' },
      { id: 'fc3', cause: 'Diferencia de masa (defecto de masa Δm) tras fusión nuclear en estrellas', effect: 'Liberación inmensa de energía según E = Δmc²' },
    ],
    insight: 'La Física IB exige conectar la evidencia experimental observada con la revisión obligatoria del modelo teórico.',
  },
  {
    id: 'tl-quimica',
    subjectId: 'quimica-nm',
    subjectLabel: 'Química (NM)',
    title: 'Mecanismo de Reacción y Perfil Energético (Reactividad 1 y 2)',
    sequenceDescription: 'Ordena las etapas de una reacción química catalizada desde los reactivos hasta la recuperación del catalizador.',
    stages: [
      { id: 'q1', label: 'Colisión de reactivos con energía cinética ≥ E_a y orientación correcta', orderIndex: 0, dateOrPhase: 'Etapa 1' },
      { id: 'q2', label: 'Adsorción o unión temporal con el catalizador reduciendo E_a', orderIndex: 1, dateOrPhase: 'Etapa 2' },
      { id: 'q3', label: 'Formación del estado de transición (complejo activado)', orderIndex: 2, dateOrPhase: 'Etapa 3' },
      { id: 'q4', label: 'Ruptura de enlaces antiguos y formación de enlaces nuevos', orderIndex: 3, dateOrPhase: 'Etapa 4' },
      { id: 'q5', label: 'Liberación del producto y regeneración intacta del catalizador', orderIndex: 4, dateOrPhase: 'Etapa 5' },
    ],
    causeEffects: [
      { id: 'qc1', cause: 'Adición de un catalizador adecuado', effect: 'Ruta alternativa con menor energía de activación (ΔH permanece igual)' },
      { id: 'qc2', cause: 'Aumento de temperatura en una disolución', effect: 'Mayor proporción de partículas con energía ≥ E_a (curva Maxwell-Boltzmann)' },
      { id: 'qc3', cause: 'Presencia de enlaces de hidrógeno entre moléculas de H₂O', effect: 'Punto de ebullición anómalamente alto frente a H₂S' },
    ],
    insight: 'Recordar que un catalizador altera E_a y la velocidad, pero nunca ΔH ni la posición del equilibrio, es clave en Química IB.',
  },
  {
    id: 'tl-sas',
    subjectId: 'sas-nm',
    subjectLabel: 'Sistemas Ambientales y Sociedades (NM)',
    title: 'Sucesión Ecológica Primaria (Tópico 2)',
    sequenceDescription: 'Ordena progresivamente las etapas serales de una sucesión ecológica primaria sobre roca desnuda.',
    stages: [
      { id: 's1', label: 'Colonización de roca desnuda por especies pioneras (líquenes)', orderIndex: 0, dateOrPhase: 'Etapa 1' },
      { id: 's2', label: 'Meteorización biológica y acumulación de suelo incipiente', orderIndex: 1, dateOrPhase: 'Etapa 2' },
      { id: 's3', label: 'Establecimiento de musgos y herbáceas de crecimiento rápido (r-estrategas)', orderIndex: 2, dateOrPhase: 'Etapa 3' },
      { id: 's4', label: 'Desarrollo de arbustos e incremento de biodiversidad y redes tróficas', orderIndex: 3, dateOrPhase: 'Etapa 4' },
      { id: 's5', label: 'Comunidad clímax estable dominada por K-estrategas con PPN/R ≈ 1', orderIndex: 4, dateOrPhase: 'Etapa 5' },
    ],
    causeEffects: [
      { id: 'sc1', cause: 'Incremento de materia orgánica y profundidad del suelo durante la sucesión', effect: 'Mayor retención hídrica y establecimiento de especies vegetales más grandes' },
      { id: 'sc2', cause: 'Uso prolongado de CFC en refrigeración y aerosoles', effect: 'Destrucción catalítica del ozono estratosférico por radicales Cl·' },
      { id: 'sc3', cause: 'Firma del Protocolo de Montreal (1987) sustituyendo CFC por alternativas', effect: 'Recuperación gradual proyectada de la capa de ozono estratosférica' },
    ],
    insight: 'A medida que avanza la sucesión ecológica aumentan la biomasa total, la complejidad trófica y la estabilidad ante perturbaciones.',
  },
  {
    id: 'tl-cdes',
    subjectId: 'cdes-nm',
    subjectLabel: 'CDES (NM)',
    title: 'Procesamiento de Información en Habilidades Motoras (Tema C)',
    sequenceDescription: 'Ordena secuencialmente las fases del modelo de procesamiento de información en el deporte (Welford).',
    stages: [
      { id: 'c1', label: 'Recepción de estímulos sensoriales (visión, propiocepción, oído)', orderIndex: 0, dateOrPhase: 'Fase 1: Input' },
      { id: 'c2', label: 'Percepción selectiva: filtrar señales relevantes del entorno', orderIndex: 1, dateOrPhase: 'Fase 2: Percepción' },
      { id: 'c3', label: 'Toma de decisión en memoria a corto plazo comparando con experiencia', orderIndex: 2, dateOrPhase: 'Fase 3: Decisión' },
      { id: 'c4', label: 'Ejecución del programa motor mediante reclutamiento muscular', orderIndex: 3, dateOrPhase: 'Fase 4: Output' },
      { id: 'c5', label: 'Retroalimentación intrínseca y extrínseca para ajustar la siguiente acción', orderIndex: 4, dateOrPhase: 'Fase 5: Feedback' },
    ],
    causeEffects: [
      { id: 'cc1', cause: 'Presentación simultánea de dos estímulos cercanos en el tiempo', effect: 'Período refractario psicológico (retraso en el segundo tiempo de reacción)' },
      { id: 'cc2', cause: 'Entrenamiento aeróbico crónico de resistencia', effect: 'Hipertrofia ventricular izquierda excéntrica y mayor volumen sistólico' },
      { id: 'cc3', cause: 'Deshidratación > 2% del peso corporal en competencia', effect: 'Reducción del volumen plasmático y caída del rendimiento cognitivo y térmico' },
    ],
    insight: 'En CDES, conectar el sistema nervioso con la biomecánica de ejecución permite diagnosticar fallas técnicas bajo presión.',
  },
  {
    id: 'tl-mat-aa',
    subjectId: 'mat-aa-nm',
    subjectLabel: 'Mat. Análisis y Enfoques (NM)',
    title: 'Ruta Formal para Trazado y Análisis de una Curva con Cálculo',
    sequenceDescription: 'Ordena paso a paso el procedimiento analítico estándar para estudiar completamente una función f(x).',
    stages: [
      { id: 'a1', label: 'Determinar dominio, asíntotas e intersecciones con ejes', orderIndex: 0, dateOrPhase: 'Paso 1' },
      { id: 'a2', label: 'Calcular la primera derivada f’(x)', orderIndex: 1, dateOrPhase: 'Paso 2' },
      { id: 'a3', label: 'Igualar f’(x) = 0 para localizar puntos estacionarios', orderIndex: 2, dateOrPhase: 'Paso 3' },
      { id: 'a4', label: 'Evaluar f’’(x) para clasificar máximos, mínimos o puntos de inflexión', orderIndex: 3, dateOrPhase: 'Paso 4' },
      { id: 'a5', label: 'Integrar ∫f(x)dx entre límites para obtener áreas exactas bajo la curva', orderIndex: 4, dateOrPhase: 'Paso 5' },
    ],
    causeEffects: [
      { id: 'ac1', cause: 'Cambio de signo de f’(x) de positivo a negativo en x = c', effect: 'Existencia de un máximo local en x = c' },
      { id: 'ac2', cause: 'f’’(c) = 0 acompañado de cambio de concavidad alrededor de x = c', effect: 'Existencia de un punto de inflexión en la curva' },
      { id: 'ac3', cause: 'Base exponencial a > 1 en f(x) = a^x', effect: 'Asíntota horizontal y = 0 cuando x → −∞ y función inversa log_a(x)' },
    ],
    insight: 'Seguir esta secuencia evita omitir restricciones de dominio o signos negativos de áreas por debajo del eje x.',
  },
  {
    id: 'tl-mat-ai',
    subjectId: 'mat-ai-nm',
    subjectLabel: 'Mat. Aplicaciones e Interp. (NM)',
    title: 'Ciclo de Modelación Matemática y Prueba de Hipótesis',
    sequenceDescription: 'Ordena las etapas de una prueba estadística inferencial (Chi-cuadrado o prueba t) en AI NM.',
    stages: [
      { id: 'i1', label: 'Formular hipótesis nula (H₀) e hipótesis alternativa (H₁)', orderIndex: 0, dateOrPhase: 'Paso 1' },
      { id: 'i2', label: 'Definir el nivel de significancia α (por ejemplo 5% = 0.05)', orderIndex: 1, dateOrPhase: 'Paso 2' },
      { id: 'i3', label: 'Organizar datos muestrales y verificar frecuencias esperadas (≥ 5 en χ²)', orderIndex: 2, dateOrPhase: 'Paso 3' },
      { id: 'i4', label: 'Calcular estadístico de prueba y p-valor con tecnología GDC', orderIndex: 3, dateOrPhase: 'Paso 4' },
      { id: 'i5', label: 'Comparar p con α y redactar conclusión en contexto real', orderIndex: 4, dateOrPhase: 'Paso 5' },
    ],
    causeEffects: [
      { id: 'ic1', cause: 'p-valor obtenido menor que el nivel α = 0.05', effect: 'Se rechaza H₀ a favor de H₁ con evidencia estadística suficiente' },
      { id: 'ic2', cause: 'Extrapolación de recta de regresión mucho más allá del dominio muestral', effect: 'Predicciones poco fiables al suponer linealidad fuera del rango observado' },
      { id: 'ic3', cause: 'Uso de diagrama de Voronoi con mediatrices entre sitios', effect: 'Asignación óptima del punto más cercano (ej. ambulancias o estaciones)' },
    ],
    insight: 'En AI NM, el cálculo en GDC vale la mitad; redactar la conclusión referida explícitamente a H₀ y al contexto real asegura todos los puntos.',
  },
  {
    id: 'tl-artes',
    subjectId: 'artes-visuales-nm',
    subjectLabel: 'Artes Visuales (NM)',
    title: 'Proceso Creativo e Indagación Artística en Artes Visuales IB',
    sequenceDescription: 'Ordena el recorrido artístico desde la indagación inicial hasta la exhibición curada.',
    stages: [
      { id: 'ar1', label: 'Indagación cultural y recopilación de referentes visuales contextuales', orderIndex: 0, dateOrPhase: 'Fase 1' },
      { id: 'ar2', label: 'Experimentación técnica con materiales, bocetos y pruebas de error', orderIndex: 1, dateOrPhase: 'Fase 2' },
      { id: 'ar3', label: 'Síntesis conceptual y producción de la obra resuelta', orderIndex: 2, dateOrPhase: 'Fase 3' },
      { id: 'ar4', label: 'Análisis comparativo en el Estudio de Conexiones', orderIndex: 3, dateOrPhase: 'Fase 4' },
      { id: 'ar5', label: 'Diseño espacial de exhibición y redacción de textos curatoriales', orderIndex: 4, dateOrPhase: 'Fase 5' },
    ],
    causeEffects: [
      { id: 'arc1', cause: 'Documentación honesta de experimentos fallidos en el portafolio', effect: 'Evidencia de reflexión crítica y evolución técnica valorada por la rúbrica' },
      { id: 'arc2', cause: 'Elección deliberada de escala monumental y textura rugosa', effect: 'Impacto físico inmersivo que refuerza el mensaje frente al espectador' },
      { id: 'arc3', cause: 'Diálogo entre referentes de culturas diversas sin apropiación acrítica', effect: 'Estudio de Conexiones ético y culturalmente informado' },
    ],
    insight: 'El IB evalúa tanto el pensamiento detrás del proceso de ensayo y error como la calidad técnica de la obra final.',
  },
];

export function getCasesBySubject(subjectId: IBSubjectId): IBCaseStudy[] {
  if (subjectId === 'todas') {
    return IB_CASE_STUDIES;
  }
  return IB_CASE_STUDIES.filter((c) => c.subjectId === subjectId);
}

export function getTimelinesBySubject(subjectId: IBSubjectId): IBTimelineChallenge[] {
  if (subjectId === 'todas') {
    return IB_TIMELINES;
  }
  return IB_TIMELINES.filter((t) => t.subjectId === subjectId);
}
