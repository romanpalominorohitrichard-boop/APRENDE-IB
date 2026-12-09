export interface QuizQuestion {
  id: string;
  category: 'Matemática' | 'Comunicación' | 'Ciencia' | 'Historia y CCSS' | 'Cultura Apurímac' | 'Cultura General';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // --- Cultura y Geografía de Apurímac ---
  {
    id: 'ap-1',
    category: 'Cultura Apurímac',
    question: '¿Qué célebre escritor y antropólogo peruano nació en Andahuaylas, Apurímac, autor de "Los ríos profundos"?',
    options: ['César Vallejo', 'José María Arguedas', 'Mario Vargas Llosa', 'Ciro Alegría'],
    correctIndex: 1,
    explanation: 'José María Arguedas nació el 18 de enero de 1911 en Andahuaylas (Apurímac). Su obra fusiona la sensibilidad quechua con el castellano y retrata la identidad andina.',
  },
  {
    id: 'ap-2',
    category: 'Cultura Apurímac',
    question: 'El monolito de Saywite, ubicado en Curahuasi (Apurímac), es reconocido mundialmente como un prodigio de ingeniería incaica para:',
    options: [
      'La navegación astronómica fluvial',
      'El modelado hidráulico y agrícola',
      'La observación solar y lunar',
      'El calendario ceremonial de cosechas',
    ],
    correctIndex: 1,
    explanation: 'El monolito de Saywite es una roca esculpida con más de 200 figuras geométricas y zoomorfas, utilizada por los ingenieros incas como maqueta hidráulica para estudiar el flujo del agua.',
  },
  {
    id: 'ap-3',
    category: 'Cultura Apurímac',
    question: '¿Cuál es el imponente complejo arqueológico militar y ceremonial de origen Chanka ubicado cerca de la laguna de Pacucha en Andahuaylas?',
    options: ['Kuelap', 'Sóndor', 'Choquequirao', 'Vilcashuamán'],
    correctIndex: 1,
    explanation: 'Sóndor fue un centro ceremonial y fortaleza estratégica de la cultura Chanka (siglos XII al XV), célebre por su pirámide escalonada que domina la laguna de Pacucha.',
  },
  {
    id: 'ap-4',
    category: 'Cultura Apurímac',
    question: 'El significado etimológico de la palabra quechua "Apurímac" se traduce como:',
    options: [
      'Montaña sagrada protectora',
      'Señor o divinidad que habla',
      'Río caudaloso de plata',
      'Valle fértil de guerreros',
    ],
    correctIndex: 1,
    explanation: '"Apu" significa señor o divinidad, y "Rimac" significa hablador o el que habla. Hace alusión al rugido ensordecedor del río Apurímac al serpentear por sus profundos cañones.',
  },
  {
    id: 'ap-5',
    category: 'Cultura Apurímac',
    question: 'Heroína nacida en Tamburco (Abancay) que luchó junto a Túpac Amaru II por la independencia:',
    options: ['María Parado de Bellido', 'Micaela Bastidas Puyucahua', 'Flora Tristán', 'Francisca Zubiaga'],
    correctIndex: 1,
    explanation: 'Micaela Bastidas nació en Tamburco en 1744. Fue estratega logística, consejera principal y mártir fundamental de la gran rebelión anticolonial de 1780.',
  },

  // --- Matemática ---
  {
    id: 'mat-1',
    category: 'Matemática',
    question: 'Si un artículo cuesta S/ 120 y tiene un descuento sucesivo del 20% y luego del 10%, ¿cuál es el precio final?',
    options: ['S/ 84.00', 'S/ 86.40', 'S/ 90.00', 'S/ 72.00'],
    correctIndex: 1,
    explanation: 'Primero aplicamos el 20%: 120 × 0.80 = 96. Luego el 10% sobre 96: 96 × 0.90 = S/ 86.40 (descuento único equivalente del 28%).',
  },
  {
    id: 'mat-2',
    category: 'Matemática',
    question: 'En un triángulo rectángulo, si los catetos miden 6 cm y 8 cm, ¿cuánto mide la hipotenusa?',
    options: ['10 cm', '12 cm', '14 cm', '9 cm'],
    correctIndex: 0,
    explanation: 'Por el Teorema de Pitágoras: c² = 6² + 8² = 36 + 64 = 100, por lo que c = √100 = 10 cm. Es el triángulo notable de 37° y 53° (3k, 4k, 5k con k=2).',
  },
  {
    id: 'mat-3',
    category: 'Matemática',
    question: '¿Cuál es el valor de x en la ecuación: 3x - 7 = 2x + 11?',
    options: ['x = 4', 'x = 18', 'x = 14', 'x = 21'],
    correctIndex: 1,
    explanation: 'Restamos 2x en ambos miembros: 3x - 2x - 7 = 11 → x - 7 = 11. Sumamos 7 a ambos lados: x = 11 + 7 = 18.',
  },
  {
    id: 'mat-4',
    category: 'Matemática',
    question: '¿Cuál es la probabilidad de obtener un número primo al lanzar un dado común de 6 caras?',
    options: ['1/6', '1/3', '1/2', '2/3'],
    correctIndex: 2,
    explanation: 'Los números primos entre 1 y 6 son: {2, 3, 5} (el 1 no es primo). Son 3 casos favorables de 6 posibles: 3/6 = 1/2 (50%).',
  },

  // --- Comunicación y Lenguaje ---
  {
    id: 'com-1',
    category: 'Comunicación',
    question: 'En la oración: "Él me dijo que sí vendría si tuviese tiempo", ¿por qué el primer "si" lleva tilde y el segundo no?',
    options: [
      'El primero es conjunción condicional y el segundo adverbio afirmativo',
      'El primero es adverbio afirmativo y el segundo conjunción condicional',
      'El primero es sustantivo musical y el segundo pronombre reflexivo',
      'Ambos cumplen función condicional, pero varía su acento prosódico',
    ],
    correctIndex: 1,
    explanation: 'Se aplica tilde diacrítica: "sí" con tilde funciona como adverbio afirmativo o pronombre personal, mientras que "si" sin tilde es una conjunción condicional o nota musical.',
  },
  {
    id: 'com-2',
    category: 'Comunicación',
    question: '¿Qué figura retórica consiste en atribuir cualidades o acciones humanas a seres inanimados o animales?',
    options: [
      'Metáfora alegórica',
      'Prosopopeya o personificación',
      'Hipérbole expresiva',
      'Antítesis conceptual',
    ],
    correctIndex: 1,
    explanation: 'La personificación o prosopopeya confiere propiedades humanas (hablar, llorar, soñar) a objetos o fuerzas naturales, como en: "El viento andino susurraba en las queñuas".',
  },
  {
    id: 'com-3',
    category: 'Comunicación',
    question: '¿Cuál de las siguientes palabras está escrita con la ortografía correcta?',
    options: ['Exhuberante', 'Exuberante', 'Egzuberante', 'Ecsuberante'],
    correctIndex: 1,
    explanation: '"Exuberante" (muy abundante) se escribe con "x" y sin "h" intercalada, proveniente del latín exuberans.',
  },

  // --- Ciencia y Tecnología ---
  {
    id: 'cie-1',
    category: 'Ciencia',
    question: '¿Cuál es el orgánulo celular responsable de sintetizar ATP mediante la respiración celular aeróbica?',
    options: ['Ribosoma', 'Aparato de Golgi', 'Mitocondria', 'Lisosoma'],
    correctIndex: 2,
    explanation: 'La mitocondria es la central energética de las células eucariotas, transformando glucosa y oxígeno en trifosfato de adenosina (ATP).',
  },
  {
    id: 'cie-2',
    category: 'Ciencia',
    question: 'Según la Primera Ley de Newton o principio de inercia, un cuerpo mantendrá su estado de reposo o movimiento rectilíneo uniforme a menos que:',
    options: [
      'Aumente progresivamente su temperatura interna',
      'Una fuerza neta externa actúe sobre él',
      'Disminuya su energía cinética por fricción',
      'Alcance una aceleración centrípeta constante',
    ],
    correctIndex: 1,
    explanation: 'La inercia establece que un cuerpo conserva su estado cinemático invariable salvo que sobre él opere una fuerza neta no nula.',
  },
  {
    id: 'cie-3',
    category: 'Ciencia',
    question: 'El gas más abundante en la atmósfera terrestre es el:',
    options: ['Oxígeno (O₂)', 'Dióxido de carbono (CO₂)', 'Nitrógeno (N₂)', 'Argón (Ar)'],
    correctIndex: 2,
    explanation: 'El nitrógeno diatómico compone aproximadamente el 78% de la atmósfera terrestre, mientras que el oxígeno representa el 21%.',
  },
  {
    id: 'cie-4',
    category: 'Ciencia',
    question: '¿Qué propiedad física del agua permite que los insectos pequeños puedan caminar sobre ella sin hundirse?',
    options: ['Densidad anómala', 'Tensión superficial', 'Capilaridad interna', 'Calor específico'],
    correctIndex: 1,
    explanation: 'La fuerte cohesión entre las moléculas de agua mediante puentes de hidrógeno crea una película elástica resistente en su superficie denominada tensión superficial.',
  },

  // --- Historia y Ciencias Sociales ---
  {
    id: 'his-1',
    category: 'Historia y CCSS',
    question: '¿Cuál es considerada la civilización más antigua de América, desarrollada en el valle de Supe (Perú)?',
    options: ['Chavín', 'Caral-Supe', 'Paracas', 'Moche'],
    correctIndex: 1,
    explanation: 'La civilización Caral data de hace aproximadamente 5,000 años (3000 a.C.), contemporánea con las pirámides de Egipto y las ciudades sumerias de Mesopotamia.',
  },
  {
    id: 'his-2',
    category: 'Historia y CCSS',
    question: 'El sistema incaico de trabajo obligatorio y por turnos en obras del Estado (caminos, templos, andenes) se denominaba:',
    options: ['Ayni', 'Minka', 'Mita', 'Chunca'],
    correctIndex: 2,
    explanation: 'La Mita era el tributo de mano de obra rotativa por turnos que los varones aptos entregaban al Tawantinsuyu para infraestructuras públicas.',
  },
  {
    id: 'his-3',
    category: 'Historia y CCSS',
    question: 'La batalla de Ayacucho, que selló definitivamente la capitulación del ejército realista en Sudamérica, tuvo lugar el:',
    options: ['28 de julio de 1821', '6 de agosto de 1824', '9 de diciembre de 1824', '2 de mayo de 1866'],
    correctIndex: 2,
    explanation: 'El 9 de diciembre de 1824, en la Pampa de la Quinua, las fuerzas unidas libertadoras bajo el mando de Antonio José de Sucre vencieron al virrey La Serna.',
  },
];
