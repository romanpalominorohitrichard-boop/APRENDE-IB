export interface ConectaPair {
  id: string;
  leftText: string;
  leftCategory: string;
  rightText: string;
  rightCategory: string;
  explanation: string;
}

export interface ConectaTopic {
  id: string;
  title: string;
  area: 'Ciencias Naturales' | 'Física' | 'Geografía Apurímac' | 'Historia';
  description: string;
  pairs: ConectaPair[];
}

export const CONECTA_TOPICS: ConectaTopic[] = [
  {
    id: 'biologia',
    title: 'Biología: Organelos y Funciones Celulares',
    area: 'Ciencias Naturales',
    description: 'Relaciona cada estructura celular con su función vital en los seres vivos.',
    pairs: [
      {
        id: 'p1',
        leftText: 'Mitocondria',
        leftCategory: 'Organelo',
        rightText: 'Respiración celular y generación de ATP',
        rightCategory: 'Función',
        explanation: 'Las mitocondrias son los centros de producción energética aeróbica de la célula.',
      },
      {
        id: 'p2',
        leftText: 'Ribosoma',
        leftCategory: 'Organelo',
        rightText: 'Síntesis de proteínas y traducción de ARNm',
        rightCategory: 'Función',
        explanation: 'Los ribosomas ensamblan cadenas de aminoácidos a partir de la información genética.',
      },
      {
        id: 'p3',
        leftText: 'Cloroplasto',
        leftCategory: 'Organelo',
        rightText: 'Fotosíntesis y conversión de luz en glucosa',
        rightCategory: 'Función',
        explanation: 'Presentes en células vegetales, contienen clorofila para captar energía solar.',
      },
      {
        id: 'p4',
        leftText: 'Núcleo Celular',
        leftCategory: 'Organelo',
        rightText: 'Almacenamiento del ADN y control genético',
        rightCategory: 'Función',
        explanation: 'Resguarda el material genético y coordina los procesos de replicación celular.',
      },
    ],
  },
  {
    id: 'fisica',
    title: 'Física: Magnitudes y Unidades del SI',
    area: 'Física',
    description: 'Asocia cada magnitud física con su unidad de medida en el Sistema Internacional.',
    pairs: [
      {
        id: 'p5',
        leftText: 'Fuerza',
        leftCategory: 'Magnitud',
        rightText: 'Newton (N) [kg · m/s²]',
        rightCategory: 'Unidad SI',
        explanation: 'El newton es la fuerza requerida para acelerar una masa de 1 kg a 1 m/s².',
      },
      {
        id: 'p6',
        leftText: 'Energía / Trabajo',
        leftCategory: 'Magnitud',
        rightText: 'Joule o Julio (J) [N · m]',
        rightCategory: 'Unidad SI',
        explanation: 'El joule cuantifica el trabajo mecánico, la energía térmica y el calor.',
      },
      {
        id: 'p7',
        leftText: 'Potencia',
        leftCategory: 'Magnitud',
        rightText: 'Watt o Vatio (W) [J/s]',
        rightCategory: 'Unidad SI',
        explanation: 'El watt mide la tasa o velocidad a la que se transfiere la energía por segundo.',
      },
      {
        id: 'p8',
        leftText: 'Presión',
        leftCategory: 'Magnitud',
        rightText: 'Pascal (Pa) [N/m²]',
        rightCategory: 'Unidad SI',
        explanation: 'El pascal mide la fuerza perpendicular ejercida por unidad de superficie.',
      },
    ],
  },
  {
    id: 'apurimac-geo',
    title: 'Geografía: Provincias de Apurímac y Atractivos',
    area: 'Geografía Apurímac',
    description: 'Conecta cada una de las provincias de Apurímac con su rasgo cultural o geográfico más distintivo.',
    pairs: [
      {
        id: 'p9',
        leftText: 'Abancay',
        leftCategory: 'Provincia Capital',
        rightText: 'Santuario Nacional de Ampay y río Mariño',
        rightCategory: 'Atractivo / Rasgo',
        explanation: 'Abancay alberga el bosque de intimpa y el nevado Ampay a 5,235 m s.n.m.',
      },
      {
        id: 'p10',
        leftText: 'Andahuaylas',
        leftCategory: 'Provincia Chanka',
        rightText: 'Laguna de Pacucha y complejo de Sóndor',
        rightCategory: 'Atractivo / Rasgo',
        explanation: 'Tierra natal de Arguedas y corazón histórico de la confederación Chanka.',
      },
      {
        id: 'p11',
        leftText: 'Antabamba',
        leftCategory: 'Provincia Cordillerana',
        rightText: 'Aguas termales de Kilcata y fiesta del Huaylia',
        rightCategory: 'Atractivo / Rasgo',
        explanation: 'Conocida por su rica tradición musical y sus baños termomedicinales.',
      },
      {
        id: 'p12',
        leftText: 'Cotabambas',
        leftCategory: 'Provincia Minera',
        rightText: 'Cañón del río Santo Tomás y tradición Yawar',
        rightCategory: 'Atractivo / Rasgo',
        explanation: 'Territorio de imponentes paisajes andinos y gran tradición comunitaria.',
      },
    ],
  },
];
