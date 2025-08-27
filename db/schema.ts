import { sql } from 'drizzle-orm';
import {
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
  integer,
  pgEnum,
  boolean
} from 'drizzle-orm/pg-core';

// Enum for email queue status
export const emailStatusEnum = pgEnum('email_status', ['pending', 'sent', 'failed']);

// Patients
export const patients = pgTable('patients', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 255 }).notNull(),
  tz: varchar('tz', { length: 100 }).notNull().default('Pacific/Auckland'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  emailIdx: { columns: [t.email], using: 'btree' as const },
}));

// Products catalog
export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  brand: varchar('brand', { length: 255 }).notNull(),
  form: varchar('form', { length: 100 }).notNull(), // e.g., capsules, liquid
  strength: varchar('strength', { length: 100 }).notNull(), // e.g., 120 mg
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  nameIdx: { columns: [t.name], using: 'btree' as const },
  brandIdx: { columns: [t.brand], using: 'btree' as const },
}));

// Appointment summaries stored in Vercel Blob (pointer only)
export const summaries = pgTable('summaries', {
  id: serial('id').primaryKey(),
  patientId: integer('patient_id').notNull().references(() => patients.id, { onDelete: 'cascade' }),
  blobUrl: text('blob_url').notNull(),
  uploadedBy: varchar('uploaded_by', { length: 191 }).notNull(), // clerk user id or email
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  patientIdx: { columns: [t.patientId], using: 'btree' as const },
}));

// Recommendations master
export const recommendations = pgTable('recommendations', {
  id: serial('id').primaryKey(),
  patientId: integer('patient_id').notNull().references(() => patients.id, { onDelete: 'cascade' }),
  createdBy: varchar('created_by', { length: 191 }).notNull(),
  notes: text('notes'),
  shareToken: varchar('share_token', { length: 255 }).notNull().unique(),
  shareTokenUsedAt: timestamp('share_token_used_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  patientIdx: { columns: [t.patientId], using: 'btree' as const },
  tokenIdx: { columns: [t.shareToken], using: 'btree' as const },
}));

// Items under a recommendation
export const recommendationItems = pgTable('recommendation_items', {
  id: serial('id').primaryKey(),
  recommendationId: integer('recommendation_id').notNull().references(() => recommendations.id, { onDelete: 'cascade' }),
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'restrict' }),
  dosage: varchar('dosage', { length: 255 }).notNull(),
  frequency: varchar('frequency', { length: 255 }).notNull(),
  instructions: text('instructions'),
}, (t) => ({
  recIdx: { columns: [t.recommendationId], using: 'btree' as const },
  productIdx: { columns: [t.productId], using: 'btree' as const },
}));

// Email queue
export const emailQueue = pgTable('email_queue', {
  id: serial('id').primaryKey(),
  patientId: integer('patient_id').notNull().references(() => patients.id, { onDelete: 'cascade' }),
  recommendationId: integer('recommendation_id').notNull().references(() => recommendations.id, { onDelete: 'cascade' }),
  deliverAfterUtc: timestamp('deliver_after_utc', { withTimezone: true }).notNull(),
  status: emailStatusEnum('status').notNull().default('pending'),
  lastError: text('last_error'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  statusIdx: { columns: [t.status], using: 'btree' as const },
  deliverIdx: { columns: [t.deliverAfterUtc], using: 'btree' as const },
  patientIdx: { columns: [t.patientId], using: 'btree' as const },
}));

export type Patient = typeof patients.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Summary = typeof summaries.$inferSelect;
export type Recommendation = typeof recommendations.$inferSelect;
export type RecommendationItem = typeof recommendationItems.$inferSelect;
export type EmailQueue = typeof emailQueue.$inferSelect;

