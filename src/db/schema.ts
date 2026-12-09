import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export interface GraphSeriesPoint {
  x: number;
  y: number;
}

export interface GraphSeries {
  label: string;
  color?: string;
  points: GraphSeriesPoint[];
}

export interface AcademicGraphSpec {
  title: string;
  xLabel: string;
  yLabel: string;
  xMin?: number;
  xMax?: number;
  yMin?: number;
  yMax?: number;
  formulaLatex?: string;
  series: GraphSeries[];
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

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  fullName: text('full_name'),
  grade: text('grade'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const leaderboardEntries = pgTable('leaderboard_entries', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  nickname: text('nickname').notNull(),
  school: text('school').notNull().default('COAR Apurímac'),
  grade: text('grade').notNull().default('4° COAR'),
  avatar: text('avatar').notNull().default('condor'),
  points: integer('points').notNull().default(0),
  gamesPlayed: integer('games_played').notNull().default(0),
  streak: integer('streak').notNull().default(1),
  level: integer('level').notNull().default(1),
  badgesCount: integer('badges_count').notNull().default(0),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const ibTopics = pgTable(
  'ib_topics',
  {
    id: serial('id').primaryKey(),
    subjectId: text('subject_id').notNull(),
    subjectName: text('subject_name').notNull(),
    level: text('level').notNull(),
    groupName: text('group_name').notNull(),
    topicTitle: text('topic_title').notNull(),
    summary: text('summary').notNull(),
    formulasLatex: jsonb('formulas_latex').$type<string[]>().notNull(),
    keyConcepts: jsonb('key_concepts').$type<string[]>().notNull(),
    examTips: text('exam_tips').notNull(),
    sourceUpdatedAt: timestamp('source_updated_at').defaultNow(),
  },
  (table) => [
    uniqueIndex('ib_topics_subject_title_idx').on(table.subjectId, table.topicTitle),
  ]
);

export const gameItems = pgTable(
  'game_items',
  {
    id: serial('id').primaryKey(),
    itemKey: text('item_key').notNull().unique(),
    gameType: text('game_type').notNull(),
    subjectId: text('subject_id').notNull(),
    difficulty: text('difficulty').notNull(),
    topicTag: text('topic_tag').notNull(),
    payload: jsonb('payload').$type<Record<string, unknown>>().notNull(),
    generatedByAi: boolean('generated_by_ai').default(true).notNull(),
    createdAt: timestamp('created_at').defaultNow(),
  }
);

export const userSeenItems = pgTable(
  'user_seen_items',
  {
    id: serial('id').primaryKey(),
    userUid: text('user_uid').notNull(),
    gameId: text('game_id').notNull(),
    itemKey: text('item_key').notNull(),
    seenAt: timestamp('seen_at').defaultNow(),
  },
  (table) => [
    uniqueIndex('user_seen_unique_idx').on(table.userUid, table.itemKey),
  ]
);

export const assistantSessions = pgTable('assistant_sessions', {
  id: serial('id').primaryKey(),
  userUid: text('user_uid').notNull(),
  title: text('title').notNull(),
  subjectId: text('subject_id').notNull().default('todas'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const assistantMessages = pgTable('assistant_messages', {
  id: serial('id').primaryKey(),
  sessionId: integer('session_id')
    .references(() => assistantSessions.id, { onDelete: 'cascade' })
    .notNull(),
  userUid: text('user_uid').notNull(),
  role: text('role').notNull(),
  content: text('content').notNull(),
  attachmentsMeta: jsonb('attachments_meta').$type<AttachmentMeta[] | null>(),
  graphSpec: jsonb('graph_spec').$type<AcademicGraphSpec | null>(),
  sources: jsonb('sources').$type<AssistantSource[] | null>(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const assistantSessionsRelations = relations(assistantSessions, ({ many }) => ({
  messages: many(assistantMessages),
}));

export const assistantMessagesRelations = relations(assistantMessages, ({ one }) => ({
  session: one(assistantSessions, {
    fields: [assistantMessages.sessionId],
    references: [assistantSessions.id],
  }),
}));
