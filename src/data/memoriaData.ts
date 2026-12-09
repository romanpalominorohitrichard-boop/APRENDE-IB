export interface MemoryCardItem {
  id: string;
  pairId: string;
  title: string;
  subtitle: string;
  category: 'quimica' | 'cultura' | 'formulas';
  badge: string;
}

export interface MemoryDeck {
  id: string;
  name: string;
  description: string;
  difficulty: 'Fácil' | 'Intermedio' | 'Avanzado';
  gridCols: number;
  items: { pairId: string; cardA: { title: string; subtitle: string; badge: string }; cardB: { title: string; subtitle: string; badge: string } }[];
}

export const MEMORY_DECKS: MemoryDeck[] = [
  {
    id: 'quimica',
    name: 'Elementos y Símbolos Químicos',
    description: 'Relaciona cada elemento con su símbolo en la tabla periódica y su uso científico.',
    difficulty: 'Fácil',
    gridCols: 4,
    items: [
      {
        pairId: 'au',
        cardA: { title: 'Au', subtitle: 'Símbolo Químico', badge: 'Metal Precioso' },
        cardB: { title: 'Oro', subtitle: 'Número Atómico 79', badge: 'Inoxidable y Conductor' },
      },
      {
        pairId: 'fe',
        cardA: { title: 'Fe', subtitle: 'Símbolo Químico', badge: 'Metal de Transición' },
        cardB: { title: 'Hierro', subtitle: 'Número Atómico 26', badge: 'Hemoglobina y Acero' },
      },
      {
        pairId: 'cu',
        cardA: { title: 'Cu', subtitle: 'Símbolo Químico', badge: 'Riqueza de Apurímac' },
        cardB: { title: 'Cobre', subtitle: 'Número Atómico 29', badge: 'Excelente Conductor' },
      },
      {
        pairId: 'ag',
        cardA: { title: 'Ag', subtitle: 'Símbolo Químico', badge: 'Argentum' },
        cardB: { title: 'Plata', subtitle: 'Número Atómico 47', badge: 'Brillo y Joyería' },
      },
      {
        pairId: 'na',
        cardA: { title: 'Na', subtitle: 'Símbolo Químico', badge: 'Metal Alcalino' },
        cardB: { title: 'Sodio', subtitle: 'Número Atómico 11', badge: 'Sal Común (NaCl)' },
      },
      {
        pairId: 'k',
        cardA: { title: 'K', subtitle: 'Símbolo Químico', badge: 'Kalium' },
        cardB: { title: 'Potasio', subtitle: 'Número Atómico 19', badge: 'Impulso Nervioso' },
      },
    ],
  },
  {
    id: 'cultura',
    name: 'Patrimonio e Historia de Apurímac',
    description: 'Encuentra las parejas del patrimonio arqueológico, personajes ilustres y maravillas naturales.',
    difficulty: 'Intermedio',
    gridCols: 4,
    items: [
      {
        pairId: 'saywite',
        cardA: { title: 'Saywite', subtitle: 'Curahuasi, Apurímac', badge: 'Monolito Esculpido' },
        cardB: { title: 'Ingeniería Hidráulica', subtitle: 'Maqueta Inca de Agua', badge: '200+ Figuras' },
      },
      {
        pairId: 'sondor',
        cardA: { title: 'Sóndor', subtitle: 'Andahuaylas', badge: 'Pirámide y Fortaleza' },
        cardB: { title: 'Cultura Chanka', subtitle: 'Guerreros Andinos', badge: 'Laguna de Pacucha' },
      },
      {
        pairId: 'arguedas',
        cardA: { title: 'J. M. Arguedas', subtitle: 'Nacido en Andahuaylas', badge: 'Célebre Escritor' },
        cardB: { title: 'Los Ríos Profundos', subtitle: 'Novela Cumbre Andina', badge: 'Todas las Sangres' },
      },
      {
        pairId: 'micaela',
        cardA: { title: 'Micaela Bastidas', subtitle: 'Nacida en Tamburco', badge: 'Estratega y Mártir' },
        cardB: { title: 'Rebelión de 1780', subtitle: 'Lucha por la Libertad', badge: 'Túpac Amaru II' },
      },
      {
        pairId: 'canon',
        cardA: { title: 'Cañón del Apurímac', subtitle: 'Entre los más profundos', badge: 'Río Apurímac' },
        cardB: { title: 'Apu Rímac', subtitle: 'Dios Que Habla', badge: 'Paisaje Impresionante' },
      },
      {
        pairId: 'pampa',
        cardA: { title: 'Ampay', subtitle: 'Santuario Nacional', badge: 'Bosque de Intimpa' },
        cardB: { title: 'Nevado Ampay', subtitle: 'Apu Tutelar de Abancay', badge: '5,235 m s.n.m.' },
      },
      {
        pairId: 'pacucha',
        cardA: { title: 'Laguna de Pacucha', subtitle: 'Espejo de Agua Mítico', badge: '3,125 m s.n.m.' },
        cardB: { title: 'Cuna de Leyendas', subtitle: 'Origen Mítico Chanka', badge: 'Andahuaylas' },
      },
      {
        pairId: 'taraccasa',
        cardA: { title: 'Taraccasa', subtitle: 'Mirador de Abancay', badge: 'Parque Ecológico' },
        cardB: { title: 'Vista Panorámica', subtitle: 'Valle del Pachachaca', badge: 'Turismo Local' },
      },
    ],
  },
  {
    id: 'formulas',
    name: 'Fórmulas y Leyes de la Física',
    description: 'Empareja ecuaciones fundamentales de la ciencia con su principio y significado físico.',
    difficulty: 'Avanzado',
    gridCols: 4,
    items: [
      {
        pairId: 'relatividad',
        cardA: { title: 'E = m · c²', subtitle: 'Ecuación Fundamental', badge: 'Albert Einstein' },
        cardB: { title: 'Equivalencia Masa-Energía', subtitle: 'Física Moderna', badge: 'c = Vel. de la Luz' },
      },
      {
        pairId: 'newton',
        cardA: { title: 'F = m · a', subtitle: 'Fuerza = Masa × Aceleración', badge: 'Segunda Ley' },
        cardB: { title: 'Dinámica Clásica', subtitle: 'Unidad: Newton (N)', badge: 'Isaac Newton' },
      },
      {
        pairId: 'ohm',
        cardA: { title: 'V = I · R', subtitle: 'Voltaje = Corriente × Resistencia', badge: 'Circuitos' },
        cardB: { title: 'Ley de Ohm', subtitle: 'Unidad: Voltio (V)', badge: 'Electrocinética' },
      },
      {
        pairId: 'pitagoras',
        cardA: { title: 'c² = a² + b²', subtitle: 'Teorema Geométrico', badge: 'Triángulo Rectángulo' },
        cardB: { title: 'Teorema de Pitágoras', subtitle: 'Hipotenusa y Catetos', badge: 'Geometría Euclídea' },
      },
      {
        pairId: 'mru',
        cardA: { title: 'd = v · t', subtitle: 'Distancia = Velocidad × Tiempo', badge: 'Cinemática' },
        cardB: { title: 'Movimiento Rectilíneo', subtitle: 'Velocidad Constante', badge: 'MRU en Física' },
      },
      {
        pairId: 'circulo',
        cardA: { title: 'A = π · r²', subtitle: 'Área del Círculo', badge: 'Constante Pi' },
        cardB: { title: 'Superficie Circular', subtitle: 'r = Radio del Círculo', badge: 'Geometría Plana' },
      },
    ],
  },
];
