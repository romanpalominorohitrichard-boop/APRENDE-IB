export interface MenteChallenge {
  id: string;
  level: number;
  type: 'Secuencia Numérica' | 'Serie Lógica' | 'Matriz Deductiva' | 'Acertijo Matemático' | 'Analogía';
  title: string;
  problemStatement: string;
  visualClue?: string; // Representation of pattern
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

export const MENTE_CHALLENGES: MenteChallenge[] = [
  {
    id: 'm-1',
    level: 1,
    type: 'Secuencia Numérica',
    title: 'La Progresión del Valle',
    problemStatement: 'Identifica el número que continúa lógicamente la siguiente secuencia: 2, 6, 12, 20, 30, ?',
    visualClue: '2 (+4) ➔ 6 (+6) ➔ 12 (+8) ➔ 20 (+10) ➔ 30 (+ ?)',
    options: ['38', '40', '42', '44'],
    correctIndex: 2,
    hint: 'Observa la diferencia entre términos sucesivos: cada salto se incrementa de 2 en 2.',
    explanation: 'Las diferencias entre términos sucesivos son números pares: $6-2=4$, $12-6=6$, $20-12=8$, $30-20=10$. El siguiente incremento es $+12$, por lo tanto $30 + 12 = 42$ (término general $a_n = n(n+1)$).',
  },
  {
    id: 'm-2',
    level: 2,
    type: 'Serie Lógica',
    title: 'Ciclo de Rotación Abstracta',
    problemStatement: 'En una serie visual de cuatro figuras, una flecha apunta primero al Norte (0°), luego al Noreste (45°), luego al Este (90°), y luego al Sureste (135°). ¿En qué dirección apuntará la siguiente posición?',
    visualClue: '⬆ (0°) ➔ ↗ (45°) ➔ ➡ (90°) ➔ ↘ (135°) ➔ [ ? ]',
    options: ['Sur (180°)', 'Suroeste (225°)', 'Oeste (270°)', 'Noroeste (315°)'],
    correctIndex: 0,
    hint: 'La flecha rota en sentido horario un ángulo constante en cada paso.',
    explanation: 'El patrón de rotación horaria constante es de +45° en cada etapa. Sumando 45° a 135° (Sureste), obtenemos 180°, que corresponde exactamente a la dirección Sur (⬇).',
  },
  {
    id: 'm-3',
    level: 3,
    type: 'Matriz Deductiva',
    title: 'La Balanza Andina',
    problemStatement: 'En una feria agrícola de Abancay: 2 alpacas equivalen al valor de 3 ovejas, y 1 oveja equivale al valor de 4 cuyes. ¿Cuántos cuyes equivalen al valor de 4 alpacas?',
    visualClue: '2 Alpacas = 3 Ovejas  |  1 Oveja = 4 Cuyes  ➔  4 Alpacas = ? Cuyes',
    options: ['16 cuyes', '20 cuyes', '24 cuyes', '28 cuyes'],
    correctIndex: 2,
    hint: 'Convierte primero las 4 alpacas en ovejas, y luego multiplica por la tasa de cambio a cuyes.',
    explanation: 'Si 2 alpacas = 3 ovejas, entonces 4 alpacas = 6 ovejas. Como cada oveja vale 4 cuyes, 6 ovejas equivalen a: 6 × 4 = 24 cuyes.',
  },
  {
    id: 'm-4',
    level: 4,
    type: 'Secuencia Numérica',
    title: 'La Serie de Fibonacci Andina',
    problemStatement: 'Descifra el siguiente término en la sucesión: 1, 1, 2, 3, 5, 8, 13, 21, ?',
    visualClue: '1+1=2 ➔ 1+2=3 ➔ 2+3=5 ➔ 3+5=8 ➔ 5+8=13 ➔ 8+13=21 ➔ [ ? ]',
    options: ['29', '34', '36', '42'],
    correctIndex: 1,
    hint: 'Cada número a partir del tercero se genera sumando los dos términos inmediatamente anteriores.',
    explanation: 'Es la sucesión de Fibonacci. El noveno término es la suma de los dos anteriores: 13 + 21 = 34.',
  },
  {
    id: 'm-5',
    level: 5,
    type: 'Acertijo Matemático',
    title: 'El Acertijo de las Lámparas del COAR',
    problemStatement: 'Un salón de ciencias tiene 3 interruptores exteriores (A, B y C) y 1 foco adentro. Puedes manipular los interruptores como quieras, pero solo puedes entrar al salón una sola vez. Enciendes el interruptor A por 10 minutos, luego lo apagas y enciendes el B, e inmediatamente entras al salón. El foco está apagado, pero al tocarlo con la mano sientes que está caliente. ¿Cuál interruptor lo controla?',
    visualClue: 'Interruptor A: Encendido 10 min, luego apagado. Interruptor B: Encendido al entrar. Foco: Apagado y tibio.',
    options: ['Interruptor A', 'Interruptor B', 'Interruptor C', 'No es posible determinarlo'],
    correctIndex: 0,
    hint: 'El calor residual es una pista física irrefutable de que la corriente eléctrica pasó por la bombilla antes de ser apagada.',
    explanation: 'Si el foco estuviese encendido, sería el B. Si estuviese apagado y frío, sería el C que nunca se tocó. Al estar apagado pero tibio/caliente por el efecto Joule, corresponde indudablemente al interruptor A.',
  },
  {
    id: 'm-6',
    level: 6,
    type: 'Analogía',
    title: 'Analogía Morfológica y Científica',
    problemStatement: 'TERMÓMETRO es a TEMPERATURA como BARÓMETRO es a:',
    visualClue: 'Termómetro : Temperatura :: Barómetro : [ ? ]',
    options: ['Humedad relativa', 'Presión atmosférica', 'Velocidad del viento', 'Radiación ultravioleta'],
    correctIndex: 1,
    hint: 'Busca el instrumento meteorológico y su magnitud física correspondiente.',
    explanation: 'La relación analógica es de instrumento de medición a magnitud física: el termómetro mide la temperatura, mientras que el barómetro mide la presión atmosférica (en hectopascales o mmHg).',
  },
];
