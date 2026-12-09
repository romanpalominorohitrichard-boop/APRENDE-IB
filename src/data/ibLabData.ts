import { Difficulty, IBSubjectId } from '../types';

export interface LabSliderConfig {
  id: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
}

export interface LabSimulationTask {
  id: string;
  subjectId: Exclude<IBSubjectId, 'todas'>;
  subjectLabel: string;
  title: string;
  formulaLabel: string;
  graphType: 'kinematics' | 'enzyme' | 'breakeven' | 'normal' | 'equilibrium' | 'carbon' | 'heartrate' | 'color' | 'wave' | 'exponential' | 'literary' | 'network' | 'sources';
  prompt: string;
  sliders: LabSliderConfig[];
  // Evaluates whether current slider values satisfy the IB experiment goal
  targetDescriptionByDifficulty: Record<Difficulty, string>;
  evaluateParams: (values: Record<string, number>, difficulty: Difficulty) => {
    passed: boolean;
    metricReadout: string;
    feedback: string;
  };
}

export interface LabClassificationItem {
  id: string;
  text: string;
  bucketIndex: number; // 0, 1 (or 2)
}

export interface LabClassificationRound {
  id: string;
  subjectId: Exclude<IBSubjectId, 'todas'>;
  subjectLabel: string;
  title: string;
  instruction: string;
  buckets: string[];
  items: LabClassificationItem[];
  explanation: string;
}

export const IB_LAB_SIMULATIONS: LabSimulationTask[] = [
  {
    id: 'sim-fisica',
    subjectId: 'fisica-nm',
    subjectLabel: 'Física (NM)',
    title: 'Laboratorio de Cinemática y Gráfico v–t',
    formulaLabel: '$v = u + at \\;\\mid\\; s = ut + \\frac{1}{2}at^2$',
    graphType: 'kinematics',
    prompt: 'Ajusta la velocidad inicial (u) y aceleración (a) en 4 s para alcanzar la distancia objetivo sin exceder el límite.',
    sliders: [
      { id: 'u', label: 'Velocidad inicial (u)', unit: 'm/s', min: 0, max: 12, step: 1, defaultValue: 2 },
      { id: 'a', label: 'Aceleración (a)', unit: 'm/s²', min: 0, max: 6, step: 0.5, defaultValue: 1 },
    ],
    targetDescriptionByDifficulty: {
      Fácil: 'Logra un desplazamiento exacto de 24 m en t = 4 s (con a = 0, MRU).',
      Intermedio: 'Logra un desplazamiento entre 38 m y 42 m en t = 4 s usando aceleración positiva (a ≥ 2 m/s²).',
      Avanzado: 'Logra un desplazamiento exacto de 48 m en t = 4 s logrando velocidad final v ≥ 16 m/s.',
    },
    evaluateParams: (vals, diff) => {
      const u = vals.u ?? 2;
      const a = vals.a ?? 1;
      const t = 4;
      const s = u * t + 0.5 * a * t * t;
      const v = u + a * t;
      const metricReadout = `s = ${s.toFixed(1)} m · v_final = ${v.toFixed(1)} m/s`;
      if (diff === 'Fácil') {
        const passed = Math.abs(s - 24) < 0.1 && a === 0;
        return {
          passed,
          metricReadout,
          feedback: passed
            ? 'Correcto: con a = 0 y u = 6 m/s el área rectangular bajo v–t es exactamente 24 m.'
            : 'Ajusta a = 0 m/s² y calcula u para que u × 4 s = 24 m.',
        };
      }
      if (diff === 'Intermedio') {
        const passed = s >= 38 && s <= 42 && a >= 2;
        return {
          passed,
          metricReadout,
          feedback: passed
            ? 'Excelente: el área del trapecio v–t (u·t + ½a·t²) se ubica en el rango objetivo.'
            : 'Necesitas s entre 38 m y 42 m manteniendo a ≥ 2 m/s². Prueba combinando u = 4 o 5 con a = 2.5 o 3.',
        };
      }
      const passed = Math.abs(s - 48) < 0.1 && v >= 16;
      return {
        passed,
        metricReadout,
        feedback: passed
          ? 'Precisión de Prueba 2: con u = 4 m/s y a = 4 m/s² obtienes s = 48 m y v = 20 m/s (o u=6, a=3 -> v=18).'
          : 'Verifica simultáneamente s = 4u + 8a = 48 y u + 4a ≥ 16.',
      };
    },
  },
  {
    id: 'sim-biologia',
    subjectId: 'biologia-nm',
    subjectLabel: 'Biología (NM)',
    title: 'Simulador de Actividad Enzimática (pH y Temperatura)',
    formulaLabel: '$\\text{Velocidad Relativa} = f(T, \\text{pH})$',
    graphType: 'enzyme',
    prompt: 'Regula temperatura y pH para optimizar la velocidad catalítica de la enzima amilasa humana sin desnaturalizarla.',
    sliders: [
      { id: 'temp', label: 'Temperatura', unit: '°C', min: 10, max: 65, step: 1, defaultValue: 20 },
      { id: 'ph', label: 'Acidez (pH)', unit: 'pH', min: 2, max: 11, step: 0.5, defaultValue: 5 },
    ],
    targetDescriptionByDifficulty: {
      Fácil: 'Alcanza una actividad enzimática ≥ 85% acercándote al óptimo fisiológico humano.',
      Intermedio: 'Alcanza una actividad ≥ 95% ajustando tanto T (36–39 °C) como pH (6.5–7.5).',
      Avanzado: 'Alcanza exactamente ≥ 98% de actividad sin cruzar el umbral térmico de desnaturalización (> 42 °C).',
    },
    evaluateParams: (vals, diff) => {
      const T = vals.temp ?? 20;
      const pH = vals.ph ?? 5;
      const tFactor = T > 45 ? Math.max(0, 1 - (T - 37) / 14) : Math.exp(-Math.pow((T - 37) / 12, 2));
      const phFactor = Math.exp(-Math.pow((pH - 7.0) / 1.8, 2));
      const activity = Math.round(tFactor * phFactor * 100);
      const metricReadout = `Actividad: ${activity}% ${T > 45 ? '(Desnaturalización térmica)' : ''}`;
      const threshold = diff === 'Fácil' ? 85 : diff === 'Intermedio' ? 95 : 98;
      const passed = activity >= threshold && (diff !== 'Avanzado' || T <= 40);
      return {
        passed,
        metricReadout,
        feedback: passed
          ? '¡Óptimo biológico alcanzado! Las colisiones moleculares son máximas manteniendo intacto el sitio activo.'
          : 'Recuerda que la amilasa humana opera cerca de 37 °C y pH neutro (~7.0). Evita temperaturas > 45 °C.',
      };
    },
  },
  {
    id: 'sim-gestion',
    subjectId: 'gestion-nm',
    subjectLabel: 'Gestión Empresarial (NM)',
    title: 'Simulador de Punto de Equilibrio (Unidad 3)',
    formulaLabel: '$Q_{\\text{eq}} = \\frac{\\text{Costos Fijos}}{P - CV}$',
    graphType: 'breakeven',
    prompt: 'Ajusta el precio unitario y los costos fijos para lograr un punto de equilibrio comercialmente viable.',
    sliders: [
      { id: 'price', label: 'Precio unitario (P)', unit: 'S/', min: 25, max: 80, step: 5, defaultValue: 35 },
      { id: 'fixed', label: 'Costos Fijos (CF)', unit: 'S/', min: 2000, max: 10000, step: 500, defaultValue: 6000 },
    ],
    targetDescriptionByDifficulty: {
      Fácil: 'Con Costo Variable CV = S/ 20, logra un Punto de Equilibrio ≤ 250 unidades.',
      Intermedio: 'Con CV = S/ 20, logra un Punto de Equilibrio exacto de 200 unidades con CF ≥ S/ 5,000.',
      Avanzado: 'Con CV = S/ 20 y demanda proyectada de 300 u, logra Margen de Seguridad ≥ 120 unidades (Q_eq ≤ 180) manteniendo P ≤ S/ 55.',
    },
    evaluateParams: (vals, diff) => {
      const P = vals.price ?? 35;
      const CF = vals.fixed ?? 6000;
      const CV = 20;
      const margin = P - CV;
      const qEq = margin > 0 ? Math.round(CF / margin) : 9999;
      const metricReadout = `Q_eq = ${qEq} u · Margen contribución = S/ ${margin}/u`;
      if (diff === 'Fácil') {
        const passed = qEq <= 250;
        return {
          passed,
          metricReadout,
          feedback: passed ? 'Viable: tu volumen de equilibrio queda bien por debajo de las 250 unidades.' : 'Sube el precio o reduce costos fijos para bajar el punto de equilibrio.',
        };
      }
      if (diff === 'Intermedio') {
        const passed = qEq === 200 && CF >= 5000;
        return {
          passed,
          metricReadout,
          feedback: passed ? 'Cálculo exacto: CF / (P − 20) = 200 unidades.' : 'Verifica CF / (P − 20) = 200 con CF ≥ S/ 5,000 (ej. CF=6,000 y P=50).',
        };
      }
      const safety = 300 - qEq;
      const passed = safety >= 120 && P <= 55;
      return {
        passed,
        metricReadout: `${metricReadout} · Margen seg. = ${safety} u`,
        feedback: passed
          ? 'Decisión financiera sólida: cubres costos en ≤ 180 u y conservas precio competitivo (≤ S/ 55).'
          : 'Busca Q_eq ≤ 180 manteniendo P ≤ S/ 55 (ej. P = 55 → margen 35, CF ≤ 6,000).',
      };
    },
  },
  {
    id: 'sim-mat-ai',
    subjectId: 'mat-ai-nm',
    subjectLabel: 'Mat. Aplicaciones e Interp. (NM)',
    title: 'Explorador de Distribución Normal y Valor Z',
    formulaLabel: '$Z = \\frac{x - \\mu}{\\sigma}$',
    graphType: 'normal',
    prompt: 'Configura la media (μ) y desviación estándar (σ) para modelar las calificaciones de un grupo según especificaciones IB.',
    sliders: [
      { id: 'mean', label: 'Media (μ)', unit: 'pts', min: 40, max: 80, step: 2, defaultValue: 60 },
      { id: 'sd', label: 'Desviación (σ)', unit: 'pts', min: 2, max: 16, step: 1, defaultValue: 8 },
    ],
    targetDescriptionByDifficulty: {
      Fácil: 'Configura μ = 70 y σ = 10 para centrar la campana en 70 puntos.',
      Intermedio: 'Logra que el intervalo μ ± 2σ (~95% de datos) quede exactamente entre 50 y 90.',
      Avanzado: 'Haz que una puntuación x = 82 corresponda exactamente a Z = +1.5 con μ ≥ 64.',
    },
    evaluateParams: (vals, diff) => {
      const mean = vals.mean ?? 60;
      const sd = vals.sd ?? 8;
      const z82 = (82 - mean) / sd;
      const metricReadout = `μ = ${mean} · σ = ${sd} · Z(82) = ${z82.toFixed(2)}`;
      if (diff === 'Fácil') {
        const passed = mean === 70 && sd === 10;
        return { passed, metricReadout, feedback: passed ? '¡Modelo configurado correctamente!' : 'Ajusta μ = 70 y σ = 10.' };
      }
      if (diff === 'Intermedio') {
        const passed = mean - 2 * sd === 50 && mean + 2 * sd === 90;
        return {
          passed,
          metricReadout: `[μ−2σ, μ+2σ] = [${mean - 2 * sd}, ${mean + 2 * sd}]`,
          feedback: passed ? 'Perfecto: la simetría fija μ = 70 y 2σ = 20 → σ = 10.' : 'Recuerda que μ es el punto medio de [50, 90] y el semiancho equivale a 2σ.',
        };
      }
      const passed = Math.abs(z82 - 1.5) < 0.01 && mean >= 64;
      return {
        passed,
        metricReadout,
        feedback: passed ? 'Excelente manejo de tipificación Z = (82 − μ)/σ = 1.5.' : 'Despeja 82 − μ = 1.5·σ con μ ≥ 64 (ej. μ = 70, σ = 8 o μ = 64, σ = 12).',
      };
    },
  },
  {
    id: 'sim-quimica',
    subjectId: 'quimica-nm',
    subjectLabel: 'Química (NM)',
    title: 'Laboratorio de pH y Concentración [H⁺]',
    formulaLabel: '$\\text{pH} = -\\log_{10}[\\text{H}^+] \\;\\mid\\; \\text{pH} + \\text{pOH} = 14$',
    graphType: 'equilibrium',
    prompt: 'Ajusta el exponente de [H⁺] = 10⁻ˣ mol dm⁻³ y temperatura/dilución para preparar una disolución tampón o ácida específica.',
    sliders: [
      { id: 'exp', label: 'Exponente x en 10⁻ˣ', unit: '', min: 1, max: 13, step: 1, defaultValue: 7 },
      { id: 'vol', label: 'Factor de dilución', unit: '×', min: 1, max: 100, step: 9, defaultValue: 1 },
    ],
    targetDescriptionByDifficulty: {
      Fácil: 'Prepara una disolución neutra exacta (pH = 7.0 a 25 °C sin dilución extra).',
      Intermedio: 'Prepara una disolución ácida con pH = 3.0 usando un exponente adecuado sin dilución (1×).',
      Avanzado: 'Partiendo de [H⁺] = 10⁻² mol dm⁻³ (x = 2), aplica dilución ×10 para observar el salto logarítmico a pH = 3.0.',
    },
    evaluateParams: (vals, diff) => {
      const exp = vals.exp ?? 7;
      const vol = vals.vol ?? 1;
      const effectivePh = exp + Math.log10(vol);
      const metricReadout = `pH resultante ≈ ${effectivePh.toFixed(2)} · [H⁺] = ${(Math.pow(10, -effectivePh)).toExponential(1)}`;
      if (diff === 'Fácil') {
        const passed = Math.abs(effectivePh - 7) < 0.05;
        return { passed, metricReadout, feedback: passed ? 'Neutralidad perfecta: [H⁺] = [OH⁻] = 10⁻⁷.' : 'Busca pH 7.0.' };
      }
      if (diff === 'Intermedio') {
        const passed = exp === 3 && vol === 1;
        return { passed, metricReadout, feedback: passed ? 'Correcto: −log(10⁻³) = 3.0.' : 'Ajusta x = 3 y factor de dilución = 1×.' };
      }
      const passed = exp === 2 && vol === 10 && Math.abs(effectivePh - 3) < 0.05;
      return {
        passed,
        metricReadout,
        feedback: passed ? '¡Exacto! Diluir 10 veces un ácido fuerte reduce [H⁺] a la décima parte y sube 1 unidad de pH.' : 'Fija x = 2 y factor de dilución = 10×.',
      };
    },
  },
  {
    id: 'sim-mat-aa',
    subjectId: 'mat-aa-nm',
    subjectLabel: 'Mat. Análisis y Enfoques (NM)',
    title: 'Explorador de Transformación Sinusoidal',
    formulaLabel: '$f(x) = a\\,\\sin(bx) + d$',
    graphType: 'wave',
    prompt: 'Ajusta la amplitud (a) y el desplazamiento vertical (d) para modelar una función trigonométrica con rango específico.',
    sliders: [
      { id: 'amp', label: 'Amplitud (a)', unit: '', min: 1, max: 10, step: 1, defaultValue: 3 },
      { id: 'shift', label: 'Eje medio (d)', unit: '', min: 0, max: 15, step: 1, defaultValue: 5 },
    ],
    targetDescriptionByDifficulty: {
      Fácil: 'Logra que el valor máximo de f(x) sea exactamente 10 (con a > 0).',
      Intermedio: 'Consigue un rango exacto de f(x) ∈ [2, 12] (mínimo = 2, máximo = 12).',
      Avanzado: 'Consigue rango [4, 16] simulando mareas donde d = (máx+mín)/2 y a = (máx−mín)/2.',
    },
    evaluateParams: (vals, diff) => {
      const a = vals.amp ?? 3;
      const d = vals.shift ?? 5;
      const minV = d - a;
      const maxV = d + a;
      const metricReadout = `Rango = [${minV}, ${maxV}] · Eje medio y = ${d}`;
      if (diff === 'Fácil') {
        const passed = maxV === 10;
        return { passed, metricReadout, feedback: passed ? 'Máximo alcanzado: d + a = 10.' : 'Ajusta d + a = 10.' };
      }
      if (diff === 'Intermedio') {
        const passed = minV === 2 && maxV === 12;
        return { passed, metricReadout, feedback: passed ? 'Excelente: a = 5 y d = 7 generan [2, 12].' : 'Calcula d = (12+2)/2 y a = (12−2)/2.' };
      }
      const passed = minV === 4 && maxV === 16;
      return { passed, metricReadout, feedback: passed ? 'Exacto: a = 6 y d = 10 generan [4, 16].' : 'Calcula d = (16+4)/2 = 10 y a = (16−4)/2 = 6.' };
    },
  },
  {
    id: 'sim-sas',
    subjectId: 'sas-nm',
    subjectLabel: 'SAS (NM)',
    title: 'Simulador de Albedo Planetario y Forzamiento por CO₂',
    formulaLabel: '$\\Delta T \\propto (1 - \\alpha) \\cdot S_0 + k \\ln\\left(\\frac{C}{C_0}\\right)$',
    graphType: 'carbon',
    prompt: 'Regula el albedo superficial (α) y la concentración atmosférica de CO₂ para modelar la anomalía térmica global.',
    sliders: [
      { id: 'albedo', label: 'Albedo promedio (α)', unit: '', min: 0.18, max: 0.45, step: 0.02, defaultValue: 0.30 },
      { id: 'co2', label: 'Concentración de CO₂', unit: 'ppm', min: 280, max: 560, step: 20, defaultValue: 420 },
    ],
    targetDescriptionByDifficulty: {
      Fácil: 'Mantén una anomalía térmica ΔT ≤ +1.2 °C conservando el albedo α ≥ 0.30.',
      Intermedio: 'Simula la meta climática de París (ΔT ≤ +1.5 °C) con CO₂ ≤ 400 ppm y α ≥ 0.30.',
      Avanzado: 'Equilibra una pérdida severa de hielo (α = 0.24) reduciendo CO₂ hasta lograr ΔT ≤ +1.8 °C.',
    },
    evaluateParams: (vals, diff) => {
      const alpha = vals.albedo ?? 0.3;
      const co2 = vals.co2 ?? 420;
      const albedoDelta = (0.3 - alpha) * 18.5;
      const co2Delta = 3.2 * Math.log2(co2 / 280);
      const deltaT = Math.max(-0.5, albedoDelta + co2Delta);
      const metricReadout = `ΔT = +${deltaT.toFixed(2)} °C · α = ${alpha.toFixed(2)} · CO₂ = ${co2} ppm`;
      if (diff === 'Fácil') {
        const passed = deltaT <= 1.2 && alpha >= 0.3;
        return {
          passed,
          metricReadout,
          feedback: passed
            ? 'Correcto: un albedo alto refleja mayor radiación solar y evita retroalimentación térmica positiva.'
            : 'Aumenta el albedo (α ≥ 0.30) y reduce el CO₂ para bajar ΔT ≤ +1.2 °C.',
        };
      }
      if (diff === 'Intermedio') {
        const passed = deltaT <= 1.5 && co2 <= 400 && alpha >= 0.3;
        return {
          passed,
          metricReadout,
          feedback: passed
            ? 'Meta cumplida: limitaste el forzamiento radiativo dentro del umbral de +1.5 °C.'
            : 'Ajusta CO₂ ≤ 400 ppm y α ≥ 0.30 hasta lograr ΔT ≤ +1.5 °C.',
        };
      }
      const passed = Math.abs(alpha - 0.24) < 0.015 && deltaT <= 1.8;
      return {
        passed,
        metricReadout,
        feedback: passed
          ? 'Análisis sistémico exacto: ante menor albedo polar, solo una fuerte mitigación de CO₂ contiene ΔT.'
          : 'Fija α = 0.24 (retroalimentación por deshielo) y reduce CO₂ hasta lograr ΔT ≤ +1.8 °C.',
      };
    },
  },
  {
    id: 'sim-cdes',
    subjectId: 'cdes-nm',
    subjectLabel: 'CDES (NM)',
    title: 'Laboratorio de Respuesta Cardíaca y Umbral de Lactato',
    formulaLabel: '$\\text{FC}_{\\text{objetivo}} = \\text{FC}_{\\text{rep}} + \\%I(\\text{FC}_{\\text{máx}} - \\text{FC}_{\\text{rep}})$',
    graphType: 'heartrate',
    prompt: 'Ajusta la intensidad (% VO₂máx) y la altitud de entrenamiento para analizar la frecuencia cardíaca y el lactato sanguíneo.',
    sliders: [
      { id: 'intensity', label: 'Intensidad (% VO₂máx)', unit: '%', min: 40, max: 100, step: 5, defaultValue: 65 },
      { id: 'altitude', label: 'Altitud sobre el nivel del mar', unit: 'm', min: 0, max: 3500, step: 500, defaultValue: 500 },
    ],
    targetDescriptionByDifficulty: {
      Fácil: 'Entrena en zona aeróbica estable (lactato < 2.5 mmol/L) a baja altitud (≤ 1,000 m).',
      Intermedio: 'Alcanza el umbral de lactato (~4.0 ± 0.6 mmol/L) entrenando a nivel del mar (0 m).',
      Avanzado: 'En altitud andina (3,000 m), ajusta la intensidad para no superar 4.0 mmol/L manteniendo FC ≥ 150 lpm.',
    },
    evaluateParams: (vals, diff) => {
      const intensity = vals.intensity ?? 65;
      const altitude = vals.altitude ?? 500;
      const altStress = (altitude / 1000) * 6;
      const hr = Math.round(62 + (intensity / 100) * 128 + altStress);
      const lactate = Number((0.9 + Math.exp((intensity - 58 + altitude / 350) / 14)).toFixed(2));
      const metricReadout = `FC = ${hr} lpm · Lactato = ${lactate.toFixed(2)} mmol/L`;
      if (diff === 'Fácil') {
        const passed = lactate < 2.5 && altitude <= 1000;
        return {
          passed,
          metricReadout,
          feedback: passed
            ? 'Zona aeróbica óptima: predomina la fosforilación oxidativa sin acumulación de lactato.'
            : 'Mantén altitud ≤ 1,000 m y modera la intensidad hasta lograr lactato < 2.5 mmol/L.',
        };
      }
      if (diff === 'Intermedio') {
        const passed = altitude === 0 && lactate >= 3.4 && lactate <= 4.6;
        return {
          passed,
          metricReadout,
          feedback: passed
            ? 'Umbral anaeróbico localizado (~4 mmol/L): transición entre metabolismo aeróbico y glucólisis rápida.'
            : 'Fija altitud = 0 m y ajusta intensidad (~75–80%) para situar el lactato cerca de 4.0 mmol/L.',
        };
      }
      const passed = altitude === 3000 && lactate <= 4.0 && hr >= 150;
      return {
        passed,
        metricReadout,
        feedback: passed
          ? 'Dosificación fisiológica exacta en hipoxia hipobárica (3,000 m): alto estímulo cardiovascular sin fatiga láctica excesiva.'
          : 'Fija altitud = 3,000 m y busca el equilibrio donde FC ≥ 150 lpm y lactato ≤ 4.0 mmol/L.',
      };
    },
  },
];

export const IB_LAB_CLASSIFICATIONS: LabClassificationRound[] = [
  {
    id: 'cls-lengua-a',
    subjectId: 'lengua-a-ns',
    subjectLabel: 'Lengua A: Literatura (NS)',
    title: 'Clasificación de Áreas y Conceptos Literarios',
    instruction: 'Asigna cada enfoque de análisis al Área de Exploración correspondiente del currículo IB.',
    buckets: ['Lectores, escritores y textos', 'Tiempo y espacio', 'Intertextualidad'],
    items: [
      { id: 'c1', text: 'Análisis de focalización narrativa y tono irónico', bucketIndex: 0 },
      { id: 'c2', text: 'Cómo la dictadura militar influyó en la recepción de la novela', bucketIndex: 1 },
      { id: 'c3', text: 'Diálogo entre dos mitos reinterpretados en épocas distintas', bucketIndex: 2 },
      { id: 'c4', text: 'Uso de metáforas sensoriales para implicar al lector', bucketIndex: 0 },
      { id: 'c5', text: 'Representación de la migración rural-urbana en los años 60', bucketIndex: 1 },
      { id: 'c6', text: 'Contraste formal de dos obras ante una cuestión global (Prueba 2)', bucketIndex: 2 },
    ],
    explanation: 'Distinguir análisis interno (Área 1), contexto histórico-cultural (Área 2) y diálogo entre obras (Área 3) estructura ensayos NS.',
  },
  {
    id: 'cls-ingles-b',
    subjectId: 'ingles-b-ns',
    subjectLabel: 'Inglés B (NS)',
    title: 'IB Prescribed Themes & Text Types Classifier',
    instruction: 'Guía: Clasifica cada tema o formato de escritura de Inglés B NS en la categoría IB correcta.',
    buckets: ['Identities & Experiences', 'Human Ingenuity & Tech', 'Social Org. & Planet'],
    items: [
      { id: 'e1', text: 'Bilingual heritage & personal rites of passage', bucketIndex: 0 },
      { id: 'e2', text: 'Ethical dilemmas of generative AI in cinema', bucketIndex: 1 },
      { id: 'e3', text: 'Youth civic engagement and climate justice laws', bucketIndex: 2 },
      { id: 'e4', text: 'Mental well-being and lifestyle choices', bucketIndex: 0 },
      { id: 'e5', text: 'Social media influence on global journalism', bucketIndex: 1 },
      { id: 'e6', text: 'Access to clean water and international treaties', bucketIndex: 2 },
    ],
    explanation: 'Identificar el tema prescrito correcto en Paper 1 y Paper 2 orienta el vocabulario idiomático y argumentos pertinentes.',
  },
  {
    id: 'cls-historia',
    subjectId: 'historia-ns',
    subjectLabel: 'Historia (NS)',
    title: 'Clasificador OPVL y Pruebas de Historia NS',
    instruction: 'Ubica cada elemento dentro del componente de evaluación o análisis histórico correspondiente.',
    buckets: ['Valor de Fuente (OPVL)', 'Limitación de Fuente (OPVL)', 'Prueba 2 / Prueba 3 NS'],
    items: [
      { id: 'h1', text: 'Diario privado contemporáneo escrito sin fines de publicación', bucketIndex: 0 },
      { id: 'h2', text: 'Cartel oficial diseñado para reclutamiento y propaganda bélica', bucketIndex: 1 },
      { id: 'h3', text: 'Comparación entre ascenso autoritario de dos países distintos', bucketIndex: 2 },
      { id: 'h4', text: 'Estadística censal original del ministerio de trabajo de 1933', bucketIndex: 0 },
      { id: 'h5', text: 'Memorias escritas 30 años después para justificar decisiones', bucketIndex: 1 },
      { id: 'h6', text: 'Ensayo en profundidad sobre populismos en América Latina', bucketIndex: 2 },
    ],
    explanation: 'Evaluar Origen y Propósito determina tanto el Valor como la Limitación de una fuente primaria en Prueba 1.',
  },
  {
    id: 'cls-gestion',
    subjectId: 'gestion-nm',
    subjectLabel: 'Gestión Empresarial (NM)',
    title: 'Clasificador de Funciones Empresariales y Herramientas',
    instruction: 'Asigna cada concepto o ratio a su unidad correspondiente en la guía de Gestión Empresarial NM.',
    buckets: ['Recursos Humanos (U2)', 'Finanzas y Cuentas (U3)', 'Marketing y Operaciones (U4-U5)'],
    items: [
      { id: 'g1', text: 'Teoría de los dos factores de Herzberg y estilos autocrático/democrático', bucketIndex: 0 },
      { id: 'g2', text: 'Ratio de liquidez corriente y flujo de caja neto', bucketIndex: 1 },
      { id: 'g3', text: 'Producción ajustada (lean) y mezcla de las 4P', bucketIndex: 2 },
      { id: 'g4', text: 'Estructura matricial y tasa de rotación laboral', bucketIndex: 0 },
      { id: 'g5', text: 'Periodo de recuperación (Payback) y punto de equilibrio', bucketIndex: 1 },
      { id: 'g6', text: 'Segmentación de mercado y control de calidad Kaizen', bucketIndex: 2 },
    ],
    explanation: 'Integrar herramientas de distintas unidades permite responder con solidez las preguntas de decisión estratégica en Prueba 1 y 2.',
  },
  {
    id: 'cls-sociedad-digital',
    subjectId: 'sociedad-digital-nm',
    subjectLabel: 'Sociedad Digital (NM)',
    title: 'Matriz de Indagación: Contenidos, Conceptos y Contextos',
    instruction: 'Clasifica cada elemento según el eje del marco curricular de Sociedad Digital NM.',
    buckets: ['Contenido Tecnológico', 'Concepto Central', 'Contexto de Impacto'],
    items: [
      { id: 'sd1', text: 'Redes neuronales, algoritmos de recomendación y robótica', bucketIndex: 0 },
      { id: 'sd2', text: 'Poder, Identidad, Valores y Ética', bucketIndex: 1 },
      { id: 'sd3', text: 'Ámbito Político, Económico y Salud Pública', bucketIndex: 2 },
      { id: 'sd4', text: 'Bases de datos, cifrado y protocolos de internet', bucketIndex: 0 },
      { id: 'sd5', text: 'Cambio, Espacio, Expresión y Sistemas', bucketIndex: 1 },
      { id: 'sd6', text: 'Impacto Ambiental y Conocimiento Humano', bucketIndex: 2 },
    ],
    explanation: 'Todo proyecto e ítem de examen de Sociedad Digital cruza Contenido + Concepto + Contexto en un sistema real.',
  },
  {
    id: 'cls-biologia',
    subjectId: 'biologia-nm',
    subjectLabel: 'Biología (NM)',
    title: 'Clasificador de Temas IB Biología 2025',
    instruction: 'Clasifica cada proceso biológico en el eje temático correspondiente de la guía 2025.',
    buckets: ['Unidad y Diversidad / Forma (A–B)', 'Interacción e Interdependencia (C)', 'Continuidad y Cambio (D)'],
    items: [
      { id: 'b1', text: 'Puentes de hidrógeno del agua y modelo de mosaico fluido', bucketIndex: 0 },
      { id: 'b2', text: 'Catálisis enzimática, respiración celular y fotosíntesis', bucketIndex: 1 },
      { id: 'b3', text: 'Replicación del ADN, meiosis y selección natural', bucketIndex: 2 },
      { id: 'b4', text: 'Estructura de proteínas y transporte activo de membrana', bucketIndex: 0 },
      { id: 'b5', text: 'Transmisión sináptica e inmunidad específica', bucketIndex: 1 },
      { id: 'b6', text: 'Regulación glucémica por insulina/glucagón (homeostasis)', bucketIndex: 2 },
    ],
    explanation: 'La guía 2025 organiza la biología desde estructura molecular hasta herencia y cambio evolutivo continuo.',
  },
  {
    id: 'cls-fisica',
    subjectId: 'fisica-nm',
    subjectLabel: 'Física (NM)',
    title: 'Clasificador de Magnitudes y Fenómenos Físicos',
    instruction: 'Asigna cada principio físico al tema correspondiente de la guía Física 2025.',
    buckets: ['Espacio, Tiempo y Movimiento (A)', 'Materia y Campos (B–D)', 'Ondas y Nuclear (C–E)'],
    items: [
      { id: 'f1', text: 'Conservación del momento lineal y trabajo mecánico', bucketIndex: 0 },
      { id: 'f2', text: 'Ley de gases ideales (PV = nRT) y ley de Coulomb', bucketIndex: 1 },
      { id: 'f3', text: 'Efecto Doppler y desintegración radiactiva beta', bucketIndex: 2 },
      { id: 'f4', text: 'Gráficos velocidad-tiempo y segunda ley de Newton', bucketIndex: 0 },
      { id: 'f5', text: 'Fuerza magnética sobre corriente y circuitos de CC', bucketIndex: 1 },
      { id: 'f6', text: 'Ondas estacionarias en cuerdas y efecto fotoeléctrico', bucketIndex: 2 },
    ],
    explanation: 'Reconocer si un problema involucra cinemática/energía, materia/campos o cuantización acelera la selección de ecuaciones del cuadernillo.',
  },
  {
    id: 'cls-quimica',
    subjectId: 'quimica-nm',
    subjectLabel: 'Química (NM)',
    title: 'Clasificador Estructura vs. Reactividad (Guía 2025)',
    instruction: 'Distingue qué conceptos pertenecen al eje Estructura y cuáles al eje Reactividad.',
    buckets: ['Estructura 1–3 (Partículas y Enlaces)', 'Reactividad 1–2 (Entalpía y Cinética)', 'Reactividad 3 (Ácido-Base y Redox)'],
    items: [
      { id: 'q1', text: 'Configuración electrónica, mol y geometría VSEPR', bucketIndex: 0 },
      { id: 'q2', text: 'Ley de Hess, entalpía de combustión y constante Kc', bucketIndex: 1 },
      { id: 'q3', text: 'Pares conjugados Brønsted-Lowry y números de oxidación', bucketIndex: 2 },
      { id: 'q4', text: 'Grupos funcionales orgánicos y enlace metálico', bucketIndex: 0 },
      { id: 'q5', text: 'Teoría de colisiones y desplazamiento por Le Chatelier', bucketIndex: 1 },
      { id: 'q6', text: 'Celdas voltaicas y titulación ácido fuerte-base fuerte', bucketIndex: 2 },
    ],
    explanation: 'La estructura química determina las propiedades, mientras que la reactividad explica los intercambios de energía, rapidez y partículas.',
  },
  {
    id: 'cls-sas',
    subjectId: 'sas-nm',
    subjectLabel: 'Sistemas Ambientales y Sociedades (NM)',
    title: 'Clasificador de Sistemas de Valor Ambiental (EVA) y Ecología',
    instruction: 'Asigna cada postura o flujo ambiental a su categoría correspondiente en SAS NM.',
    buckets: ['Ecocentrista', 'Antropocentrista', 'Tecnocentrista'],
    items: [
      { id: 'sa1', text: 'Valor intrínseco de toda especie al margen de su utilidad humana', bucketIndex: 0 },
      { id: 'sa2', text: 'Regulación estatal, impuestos verdes y cuotas sostenibles de pesca', bucketIndex: 1 },
      { id: 'sa3', text: 'Geoingeniería climática y sustitución tecnológica de recursos', bucketIndex: 2 },
      { id: 'sa4', text: 'Reducir consumo material y proteger santuarios naturales intactos', bucketIndex: 0 },
      { id: 'sa5', text: 'Acuerdos internacionales vinculantes para gestionar bienes comunes', bucketIndex: 1 },
      { id: 'sa6', text: 'Confianza plena en mercado libre e I+D para superar escasez', bucketIndex: 2 },
    ],
    explanation: 'Evaluar cómo distintos Sistemas de Valor Ambiental proponen soluciones opuestas es central en Prueba 2 de SAS.',
  },
  {
    id: 'cls-cdes',
    subjectId: 'cdes-nm',
    subjectLabel: 'CDES (NM)',
    title: 'Clasificador Integrado: Fisiología, Biomecánica y Psicología',
    instruction: 'Ubica cada concepto en uno de los tres temas troncales de la guía CDES 2026.',
    buckets: ['Fisiología y Nutrición (A)', 'Biomecánica (B)', 'Psicología y Aprendizaje Motor (C)'],
    items: [
      { id: 'cd1', text: 'Consumo máximo de oxígeno (VO₂ máx) y glucógeno muscular', bucketIndex: 0 },
      { id: 'cd2', text: 'Palancas de tercer género y conservación del momento angular', bucketIndex: 1 },
      { id: 'cd3', text: 'Curva de U invertida, motivación intrínseca y práctica distribuida', bucketIndex: 2 },
      { id: 'cd4', text: 'Termorregulación por sudoración y gasto cardíaco', bucketIndex: 0 },
      { id: 'cd5', text: 'Centro de masa y fuerza de reacción del suelo', bucketIndex: 1 },
      { id: 'cd6', text: 'Tiempo de reacción y transferencia bilateral de habilidades', bucketIndex: 2 },
    ],
    explanation: 'El rendimiento deportivo óptimo integra eficiencia metabólica (A), eficiencia mecánica (B) y control mental (C).',
  },
  {
    id: 'cls-mat-aa',
    subjectId: 'mat-aa-nm',
    subjectLabel: 'Mat. Análisis y Enfoques (NM)',
    title: 'Clasificador de Pruebas AA NM: Sin Calculadora vs. Con GDC',
    instruction: 'Identifica qué habilidades se evalúan típicamente en Prueba 1 (sin calculadora) frente a Prueba 2 (con GDC).',
    buckets: ['Prueba 1 (Cálculo Exacto Sin Calc.)', 'Prueba 2 (Modelación Con GDC)', 'Cálculo / Probabilidad Mixta'],
    items: [
      { id: 'aa1', text: 'Exactitud con radicales: sen(π/3) = √3/2 y log₂(16) = 4', bucketIndex: 0 },
      { id: 'aa2', text: 'Regresión lineal r y probabilidad normal inversa invNorm', bucketIndex: 1 },
      { id: 'aa3', text: 'Integración definida ∫x²dx y regla de la cadena', bucketIndex: 2 },
      { id: 'aa4', text: 'Demostración de identidad sen²θ + cos²θ = 1 y teorema del binomio', bucketIndex: 0 },
      { id: 'aa5', text: 'Hallar intersección numérica de eˣ = 3x + 2 gráficamente', bucketIndex: 1 },
      { id: 'aa6', text: 'Cinemática de partícula v(t) = ds/dt y a(t) = dv/dt', bucketIndex: 2 },
    ],
    explanation: 'En AA NM la fluidez simbólica exacta (P1) y la resolución gráfica/numérica (P2) se complementan.',
  },
  {
    id: 'cls-mat-ai',
    subjectId: 'mat-ai-nm',
    subjectLabel: 'Mat. Aplicaciones e Interp. (NM)',
    title: 'Selector de Pruebas Estadísticas y Modelos en AI NM',
    instruction: 'Clasifica cada problema real hacia la herramienta estadística o matemática de AI NM más adecuada.',
    buckets: ['Estadística Inferencial (χ² / t)', 'Modelación y Finanzas', 'Geometría Aplicada / Voronoi'],
    items: [
      { id: 'ai1', text: 'Verificar si preferencia musical es independiente del grado escolar', bucketIndex: 0 },
      { id: 'ai2', text: 'Calcular cuota mensual de un préstamo hipotecario (TVM)', bucketIndex: 1 },
      { id: 'ai3', text: 'Determinar qué hospital atiende a una vivienda más cercana', bucketIndex: 2 },
      { id: 'ai4', text: 'Comparar medias de dos muestras independientes (prueba t)', bucketIndex: 0 },
      { id: 'ai5', text: 'Modelar temperatura estacional anual con curva sinusoidal', bucketIndex: 1 },
      { id: 'ai6', text: 'Calcular ángulo de elevación desde un teodolito con ley de cosenos', bucketIndex: 2 },
    ],
    explanation: 'En AI NM elegir la herramienta estadística o geométrica correcta frente al contexto es el primer paso decisivo.',
  },
  {
    id: 'cls-artes',
    subjectId: 'artes-visuales-nm',
    subjectLabel: 'Artes Visuales (NM)',
    title: 'Clasificador de Principios Formales y Componentes IB',
    instruction: 'Asigna cada aspecto visual o curatorial a su categoría dentro de Artes Visuales NM.',
    buckets: ['Elementos Formales y Composición', 'Estudio de Conexiones', 'Práctica Curatorial'],
    items: [
      { id: 'ar1', text: 'Regla de tercios, claroscuro y contraste complementario', bucketIndex: 0 },
      { id: 'ar2', text: 'Comparación intercultural entre obra propia y dos artistas externos', bucketIndex: 1 },
      { id: 'ar3', text: 'Iluminación de sala, altura de montaje y texto para el público', bucketIndex: 2 },
      { id: 'ar4', text: 'Ritmo visual, textura táctil y perspectiva atmosférica', bucketIndex: 0 },
      { id: 'ar5', text: 'Análisis de significados simbólicos en su contexto histórico', bucketIndex: 1 },
      { id: 'ar6', text: 'Coherencia temática entre el conjunto de obras resueltas', bucketIndex: 2 },
    ],
    explanation: 'Integrar dominio formal, contextualización crítica y visión curatorial consolida los tres componentes evaluados en Artes Visuales NM.',
  },
];

export function getLabSimulationBySubject(subjectId: IBSubjectId): LabSimulationTask {
  if (subjectId === 'todas') {
    return IB_LAB_SIMULATIONS[0];
  }
  return IB_LAB_SIMULATIONS.find((s) => s.subjectId === subjectId) || IB_LAB_SIMULATIONS[0];
}

export function getLabClassificationsBySubject(subjectId: IBSubjectId): LabClassificationRound {
  if (subjectId === 'todas') {
    return IB_LAB_CLASSIFICATIONS[0];
  }
  return IB_LAB_CLASSIFICATIONS.find((c) => c.subjectId === subjectId) || IB_LAB_CLASSIFICATIONS[0];
}
