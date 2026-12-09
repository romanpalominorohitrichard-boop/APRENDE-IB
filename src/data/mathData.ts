export interface MathProblem {
  id: string;
  topic: 'Fracciones' | 'Porcentajes' | 'Ecuaciones' | 'Proporcionalidad' | 'Geometría y Sucesiones';
  difficulty: 'Fácil' | 'Intermedio' | 'Avanzado';
  statement: string;
  hint: string;
  options: string[];
  correctIndex: number;
  stepByStepSolution: string[];
}

export const MATH_PROBLEMS: MathProblem[] = [
  {
    id: 'math-1',
    topic: 'Fracciones',
    difficulty: 'Fácil',
    statement: 'En un huerto escolar del COAR Apurímac se destinan $\\frac{2}{5}$ del terreno al cultivo de maíz blanco y $\\frac{1}{3}$ a hortalizas. ¿Qué fracción del terreno queda disponible para otros sembríos?',
    hint: 'Suma las fracciones destinadas calculando el mínimo común múltiplo (MCM) de los denominadores $5$ y $3$.',
    options: ['$\\frac{4}{15}$', '$\\frac{7}{15}$', '$\\frac{11}{15}$', '$\\frac{1}{5}$'],
    correctIndex: 0,
    stepByStepSolution: [
      'Paso 1: Calculamos el $\\text{MCM}(5, 3) = 15$.',
      'Paso 2: Homogeneizamos las fracciones: $\\frac{2}{5} = \\frac{6}{15}$ y $\\frac{1}{3} = \\frac{5}{15}$.',
      'Paso 3: Sumamos el terreno ocupado: $\\frac{6}{15} + \\frac{5}{15} = \\frac{11}{15}$.',
      'Paso 4: Restamos del total del terreno ($1 = \\frac{15}{15}$): $\\frac{15}{15} - \\frac{11}{15} = \\frac{4}{15}$.',
      'Resultado final: Queda disponible $\\frac{4}{15}$ del terreno.',
    ],
  },
  {
    id: 'math-2',
    topic: 'Porcentajes',
    difficulty: 'Intermedio',
    statement: 'Una cooperativa agrícola de Curahuasi produce $1,200\\text{ kg}$ de anís. Si el $35\\%$ se exporta y del resto se comercializa el $60\\%$ en el mercado nacional de Lima, ¿cuántos kilogramos quedan para el consumo local?',
    hint: 'Calcula primero el porcentaje restante tras la exportación ($100\\% - 35\\% = 65\\%$) y luego halla el $40\\%$ de ese residuo.',
    options: ['$312\\text{ kg}$', '$360\\text{ kg}$', '$420\\text{ kg}$', '$280\\text{ kg}$'],
    correctIndex: 0,
    stepByStepSolution: [
      'Paso 1: Tras exportar el $35\\%$, queda el $65\\%$ del total: $1,200 \\times 0.65 = 780\\text{ kg}$.',
      'Paso 2: De esos $780\\text{ kg}$, se comercializa el $60\\%$ en Lima, por lo que queda el $40\\%$ restante.',
      'Paso 3: Calculamos el $40\\%$ de $780\\text{ kg}$: $780 \\times 0.40 = 312\\text{ kg}$.',
      'Resultado final: Quedan $312\\text{ kg}$ para consumo local en Curahuasi.',
    ],
  },
  {
    id: 'math-3',
    topic: 'Ecuaciones',
    difficulty: 'Intermedio',
    statement: 'La suma de las edades de dos estudiantes de 4° de secundaria es $31$ años. Si el mayor tiene $3$ años más que el menor, ¿cuántos años tiene el mayor?',
    hint: 'Plantea la ecuación lineal: si el menor tiene $x$ años, el mayor tiene $(x + 3)$ años.',
    options: ['$14\\text{ años}$', '$16\\text{ años}$', '$17\\text{ años}$', '$18\\text{ años}$'],
    correctIndex: 2,
    stepByStepSolution: [
      'Paso 1: Sea $x$ la edad del menor; entonces la edad del mayor es $x + 3$.',
      'Paso 2: Planteamos la suma: $x + (x + 3) = 31$.',
      'Paso 3: Reducimos términos semejantes: $2x + 3 = 31 \\implies 2x = 28 \\implies x = 14$.',
      'Paso 4: La edad del mayor es $x + 3 = 14 + 3 = 17\\text{ años}$.',
      'Resultado final: El estudiante mayor tiene $17$ años.',
    ],
  },
  {
    id: 'math-4',
    topic: 'Proporcionalidad',
    difficulty: 'Intermedio',
    statement: 'Si $6$ impresoras 3D del taller de robótica tardan $8\\text{ horas}$ en fabricar $48$ prototipos de engranajes, ¿cuántas horas tardarán $4$ impresoras con el mismo rendimiento en fabricar los mismos $48$ prototipos?',
    hint: 'Es una proporción inversa: a menor número de impresoras para el mismo trabajo, aumenta el tiempo requerido.',
    options: ['$10\\text{ horas}$', '$12\\text{ horas}$', '$14\\text{ horas}$', '$16\\text{ horas}$'],
    correctIndex: 1,
    stepByStepSolution: [
      'Paso 1: La relación entre impresoras ($N$) y tiempo ($t$) es inversamente proporcional ($N \\cdot t = k$).',
      'Paso 2: Calculamos la constante de trabajo: $k = 6 \\times 8 = 48\\text{ máquina-horas}$.',
      'Paso 3: Para $N = 4$ impresoras: $4 \\cdot t = 48 \\implies t = \\frac{48}{4} = 12\\text{ horas}$.',
      'Resultado final: Tardarán $12\\text{ horas}$.',
    ],
  },
  {
    id: 'math-5',
    topic: 'Geometría y Sucesiones',
    difficulty: 'Avanzado',
    statement: 'En una sucesión aritmética, el primer término es $u_1 = 7$ y la diferencia común es $d = 4$. ¿Cuál es el valor del término número $25$ ($u_{25}$)?',
    hint: 'Utiliza la fórmula del término general del cuadernillo IB: $u_n = u_1 + (n - 1)d$.',
    options: ['$99$', '$103$', '$107$', '$111$'],
    correctIndex: 1,
    stepByStepSolution: [
      'Paso 1: Recordamos la fórmula: $u_n = u_1 + (n - 1)d$.',
      'Paso 2: Sustituimos los datos: $u_1 = 7$, $n = 25$, $d = 4$.',
      'Paso 3: $u_{25} = 7 + (25 - 1) \\cdot 4 = 7 + 24 \\cdot 4$.',
      'Paso 4: Calculamos $24 \\cdot 4 = 96$, luego $96 + 7 = 103$.',
      'Resultado final: El término vigésimo quinto es $u_{25} = 103$.',
    ],
  },
];
