import { sql } from 'drizzle-orm';
import {
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
  integer,
  pgEnum,
  index,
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
  patientsCreatedAtIdx: index('patients_created_at_idx').on(t.createdAt),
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
  productsNameIdx: index('products_name_idx').on(t.name),
  productsBrandIdx: index('products_brand_idx').on(t.brand),
}));

// Appointment summaries stored in Vercel Blob (pointer only)
export const summaries = pgTable('summaries', {
  id: serial('id').primaryKey(),
  patientId: integer('patient_id').notNull().references(() => patients.id, { onDelete: 'cascade' }),
  blobUrl: text('blob_url').notNull(),
  uploadedBy: varchar('uploaded_by', { length: 191 }).notNull(), // clerk user id or email
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  summariesPatientIdx: index('summaries_patient_id_idx').on(t.patientId),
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
  recommendationsPatientIdx: index('recommendations_patient_id_idx').on(t.patientId),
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
  recommendationItemsRecIdx: index('recommendation_items_rec_id_idx').on(t.recommendationId),
  recommendationItemsProductIdx: index('recommendation_items_product_id_idx').on(t.productId),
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
  emailQueueStatusIdx: index('email_queue_status_idx').on(t.status),
  emailQueueDeliverAfterIdx: index('email_queue_deliver_after_utc_idx').on(t.deliverAfterUtc),
  emailQueuePatientIdx: index('email_queue_patient_id_idx').on(t.patientId),
}));

export type Patient = typeof patients.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Summary = typeof summaries.$inferSelect;
export type Recommendation = typeof recommendations.$inferSelect;
export type RecommendationItem = typeof recommendationItems.$inferSelect;
export type EmailQueue = typeof emailQueue.$inferSelect;

