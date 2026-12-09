export type GameId =
  | 'quiz-master'
  | 'mente-maestra'
  | 'memoria-activa'
  | 'palabras-accion'
  | 'math-challenge'
  | 'conecta-aprende'
  | 'duelo-ib'
  | 'casos-ib'
  | 'lab-ib'
  | 'linea-tiempo-ib'
  | 'sopa-ingles-ib';

export type IBSubjectId =
  | 'todas'
  | 'lengua-a-ns'
  | 'ingles-b-ns'
  | 'historia-ns'
  | 'gestion-nm'
  | 'sociedad-digital-nm'
  | 'biologia-nm'
  | 'fisica-nm'
  | 'quimica-nm'
  | 'sas-nm'
  | 'cdes-nm'
  | 'mat-aa-nm'
  | 'mat-ai-nm'
  | 'artes-visuales-nm';

export type IBLevel = 'NM' | 'NS';

export type IBGroupId =
  | 'Grupo 1'
  | 'Grupo 2'
  | 'Grupo 3'
  | 'Grupo 4'
  | 'Grupo 5'
  | 'Grupo 6';

export interface IBSubjectTopic {
  title: string;
  detail: string;
}

export interface IBAssessmentPart {
  component: string;
  weightOrFormat: string;
}

export interface IBSubjectGuide {
  id: Exclude<IBSubjectId, 'todas'>;
  name: string;
  shortName: string;
  group: IBGroupId;
  groupTitle: string;
  level: IBLevel;
  summary: string;
  levelHighlight: string;
  coreTopics: IBSubjectTopic[];
  assessments: IBAssessmentPart[];
  commandTerms: string[];
}

export type Category =
  | 'Todos'
  | 'Exámenes y Casos IB'
  | 'Ciencias y Laboratorio'
  | 'Matemática y Lógica'
  | 'Lenguas y Humanidades';

export type Difficulty = 'Fácil' | 'Intermedio' | 'Avanzado';

export type ViewMode =
  | 'inicio'
  | 'juegos'
  | 'categorias'
  | 'asistente'
  | 'progresos'
  | 'ranking'
  | 'logros'
  | 'configuracion';

export interface AcademicGraphSeries {
  label: string;
  color: string;
  points: { x: number; y: number }[];
}

export interface AcademicGraphSpec {
  title: string;
  xLabel: string;
  yLabel: string;
  formulaLatex?: string;
  series: AcademicGraphSeries[];
}

export interface AttachmentMeta {
  name: string;
  mimeType: string;
  sizeBytes: number;
}

export interface AssistantSource {
  title: string;
  url: string;
}

export interface AssistantSession {
  id: number;
  userUid: string;
  title: string;
  subjectId: string;
  createdAt: string;
  updatedAt: string;
}

export interface AssistantMessage {
  id: number;
  sessionId: number;
  userUid: string;
  role: 'user' | 'assistant';
  content: string;
  attachmentsMeta: AttachmentMeta[] | null;
  graphSpec: AcademicGraphSpec | null;
  sources?: AssistantSource[] | null;
  createdAt: string;
}

export interface IBTopicRecord {
  id: number;
  subjectId: string;
  subjectName: string;
  level: string;
  topicTitle: string;
  summary: string;
  formulasLatex: string[];
  examTips: string;
  aiRefreshedAt: string | null;
}

export type StudentGrade =
  | '3° COAR'
  | '4° COAR'
  | '5° COAR'
  | '1° Secundaria'
  | '2° Secundaria'
  | '3° Secundaria'
  | '4° Secundaria'
  | '5° Secundaria';

export interface GameDefinition {
  id: GameId;
  title: string;
  category: Category;
  difficulty: Difficulty;
  description: string;
  longDescription: string;
  pointsReward: number;
  estimatedMinutes: number;
  coverImage?: string;
  coverTheme?: 'duelo' | 'casos' | 'lab' | 'timeline' | 'sopa';
  accentColor: string;
  skillsTrained: string[];
  isNew?: boolean;
}

export interface ActivityEntry {
  id: string;
  gameId: GameId;
  gameName: string;
  score: number;
  maxScore: number;
  pointsEarned: number;
  timestamp: number;
  difficulty?: Difficulty;
  subjectId?: IBSubjectId;
  usedHints?: boolean;
  summary?: string;
}

export interface GameStats {
  played: number;
  won: number;
  bestScore: number;
  lastPlayed: number | null;
  totalCorrect: number;
  totalQuestions: number;
}

export type BadgeDifficulty = 'Estándar' | 'Competitivo' | 'Élite';

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  difficulty?: BadgeDifficulty;
  targetValue?: number;
  metricKey?:
    | 'totalGamesPlayed'
    | 'totalPoints'
    | 'streakDays'
    | 'level'
    | 'perfectRounds'
    | 'perfectAdvancedRounds'
    | 'noHintAdvancedRounds'
    | 'bestHighAccuracyStreak'
    | 'subjectsMastered';
  unlockedAt: number | null;
}

export interface CompetitiveStats {
  perfectRounds: number;
  perfectAdvancedRounds: number;
  noHintAdvancedRounds: number;
  currentHighAccuracyStreak: number;
  bestHighAccuracyStreak: number;
  masteredSubjectIds: string[];
  bestRankAchieved?: number | null;
}

export interface GameCompletionMeta {
  usedHints?: boolean;
}

export interface UserProfile {
  uid?: string;
  fullName: string;
  nickname: string;
  email: string;
  school: string;
  grade: StudentGrade;
  avatar: string;
  soundEnabled: boolean;
  totalPoints: number;
  totalGamesPlayed: number;
  level: number;
  currentXp: number;
  streakDays: number;
  lastActiveDate: string;
  gameStats: Record<GameId, GameStats>;
  competitiveStats?: CompetitiveStats;
  unlockedBadgeIds: string[];
  activityHistory: ActivityEntry[];
}

export interface LeaderboardEntry {
  uid?: string;
  rank: number;
  nickname: string;
  school: string;
  grade: string;
  avatar: string;
  points: number;
  gamesPlayed: number;
  streak: number;
  level?: number;
  badgesCount?: number;
  updatedAt?: number;
  isCurrentUser?: boolean;
}

export interface RegistrationMeta {
  fullName: string;
  nickname: string;
  school: string;
  grade: StudentGrade;
  avatar: string;
}
