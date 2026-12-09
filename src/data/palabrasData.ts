export interface PalabrasChallenge {
  id: string;
  type: 'Adivina la Palabra' | 'Anagrama' | 'Desafío Ortográfico' | 'Sinónimos en Contexto';
  targetWord: string;
  clue: string;
  category: string;
  letters?: string[]; // Scrambled letters for anagrams
  contextSentence?: string;
  options?: string[]; // For orthography / synonym multiple choice
  correctOptionIndex?: number;
  explanation: string;
}

export const PALABRAS_CHALLENGES: PalabrasChallenge[] = [
  {
    id: 'p-1',
    type: 'Adivina la Palabra',
    targetWord: 'MITOCONDRIA',
    clue: 'Orgánulo celular responsable de la respiración celular y generación de ATP en las células eucariotas.',
    category: 'Biología Celular',
    explanation: 'La mitocondria posee su propio ADN circular y una doble membrana, encargada de la fosforilación oxidativa.',
  },
  {
    id: 'p-2',
    type: 'Anagrama',
    targetWord: 'APURIMAC',
    clue: 'Departamento del sur andino del Perú cuya capital es Abancay. Reordena las letras:',
    category: 'Geografía Peruana',
    letters: ['M', 'A', 'U', 'R', 'P', 'I', 'A', 'C'],
    explanation: 'Apurímac proviene del quechua "Apu" (divinidad/señor) y "Rímac" (hablador), en alusión al gran cañón del río.',
  },
  {
    id: 'p-3',
    type: 'Desafío Ortográfico',
    targetWord: 'EXUBERANTE',
    clue: 'Selecciona la opción que presenta la escritura correcta según las normas de la Real Academia Española:',
    category: 'Ortografía y Gramática',
    options: ['Exhuberante', 'Exuberante', 'Ezuberante', 'Ecsuberante'],
    correctOptionIndex: 1,
    explanation: '"Exuberante" significa muy abundante o fértil. No lleva "h" intercalada y se escribe con "x" y "b".',
  },
  {
    id: 'p-4',
    type: 'Adivina la Palabra',
    targetWord: 'SAYWITE',
    clue: 'Famoso monolito de piedra labrada incaica ubicado en Curahuasi, considerado una maqueta hidráulica.',
    category: 'Patrimonio de Apurímac',
    explanation: 'El monolito de Saywite contiene canales, terrazas y tallados de animales andinos como pumas, sapos y monos.',
  },
  {
    id: 'p-5',
    type: 'Sinónimos en Contexto',
    targetWord: 'EFÍMERO',
    clue: 'En la frase: "La emoción del triunfo fue EFÍMERA frente a la magnitud del nuevo desafío científico", el sinónimo más preciso es:',
    category: 'Vocabulario Académico',
    options: ['Duradera', 'Pasajera', 'Permanente', 'Trascendental'],
    correctOptionIndex: 1,
    explanation: '"Efímero" proviene del griego "ephemeros" (que dura solo un día) y refiere a algo de muy corta duración o pasajero.',
  },
  {
    id: 'p-6',
    type: 'Anagrama',
    targetWord: 'HIPOTENUSA',
    clue: 'El lado opuesto al ángulo recto en un triángulo rectángulo. Reordena las letras:',
    category: 'Geometría',
    letters: ['T', 'E', 'N', 'U', 'S', 'A', 'H', 'I', 'P', 'O'],
    explanation: 'La hipotenusa es siempre el lado más extenso de cualquier triángulo rectángulo, base del Teorema de Pitágoras.',
  },
  {
    id: 'p-7',
    type: 'Desafío Ortográfico',
    targetWord: 'ACENTUACIÓN',
    clue: '¿Cuál de las siguientes oraciones contiene el uso correcto de la tilde diacrítica?',
    category: 'Tildación Diacrítica',
    options: [
      'Él té que compraste tiene un aroma delicioso.',
      'El te que compraste tiene un aroma delicioso.',
      'Él te qué compraste tiene un aroma delicioso.',
      'El té que compraste tiene un aroma delicioso.'
    ],
    correctOptionIndex: 3,
    explanation: '"El" es artículo determinante (sin tilde), mientras que "té" es el sustantivo que designa la infusión de hojas (con tilde diacrítica para diferenciarlo del pronombre "te").',
  },
];
