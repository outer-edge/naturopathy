import { pgTable, text, timestamp, integer, uuid, index, foreignKey } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

// Patients table - stores patient information
export const patients = pgTable('patients', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  tz: text('tz').notNull().default('Pacific/Auckland'), // IANA timezone
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  emailIdx: index('patients_email_idx').on(table.email),
}))

// Products table - catalog of available naturopathy products
export const products = pgTable('products', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  brand: text('brand').notNull(),
  form: text('form').notNull(), // e.g., 'capsules', 'tablets', 'liquid', 'powder'
  strength: text('strength').notNull(), // e.g., '500mg', '1000IU'
  notes: text('notes'), // optional additional info
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  nameIdx: index('products_name_idx').on(table.name),
  brandIdx: index('products_brand_idx').on(table.brand),
}))

// Summaries table - appointment summaries uploaded by practitioners
export const summaries = pgTable('summaries', {
  id: uuid('id').primaryKey().defaultRandom(),
  patientId: uuid('patient_id').notNull().references(() => patients.id, { onDelete: 'cascade' }),
  blobUrl: text('blob_url').notNull(), // Vercel Blob URL
  uploadedBy: text('uploaded_by').notNull(), // Clerk user ID
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  patientIdx: index('summaries_patient_idx').on(table.patientId),
  uploadedByIdx: index('summaries_uploaded_by_idx').on(table.uploadedBy),
}))

// Recommendations table - main recommendation records
export const recommendations = pgTable('recommendations', {
  id: uuid('id').primaryKey().defaultRandom(),
  patientId: uuid('patient_id').notNull().references(() => patients.id, { onDelete: 'cascade' }),
  createdBy: text('created_by').notNull(), // Clerk user ID
  notes: text('notes'), // general notes for the recommendation
  shareToken: text('share_token').unique(), // one-time access token
  shareTokenUsedAt: timestamp('share_token_used_at'), // when token was first used
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  patientIdx: index('recommendations_patient_idx').on(table.patientId),
  shareTokenIdx: index('recommendations_share_token_idx').on(table.shareToken),
}))

// Recommendation items table - individual products in a recommendation
export const recommendationItems = pgTable('recommendation_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  recommendationId: uuid('recommendation_id').notNull().references(() => recommendations.id, { onDelete: 'cascade' }),
  productId: uuid('product_id').notNull().references(() => products.id, { onDelete: 'restrict' }),
  dosage: text('dosage').notNull(), // e.g., '1 capsule', '2 tablets'
  frequency: text('frequency').notNull(), // e.g., 'twice daily', 'with meals'
  instructions: text('instructions'), // additional instructions
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  recommendationIdx: index('recommendation_items_recommendation_idx').on(table.recommendationId),
  productIdx: index('recommendation_items_product_idx').on(table.productId),
}))

// Email queue table - for scheduled email delivery
export const emailQueue = pgTable('email_queue', {
  id: uuid('id').primaryKey().defaultRandom(),
  patientId: uuid('patient_id').notNull().references(() => patients.id, { onDelete: 'cascade' }),
  recommendationId: uuid('recommendation_id').notNull().references(() => recommendations.id, { onDelete: 'cascade' }),
  deliverAfterUtc: timestamp('deliver_after_utc').notNull(), // when to send the email
  status: text('status').notNull().default('pending').$type<'pending' | 'sent' | 'failed'>(),
  lastError: text('last_error'), // error message if failed
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  patientIdx: index('email_queue_patient_idx').on(table.patientId),
  deliverAfterIdx: index('email_queue_deliver_after_idx').on(table.deliverAfterUtc),
  statusIdx: index('email_queue_status_idx').on(table.status),
}))

// Relations for type safety
export const patientsRelations = relations(patients, ({ many }) => ({
  summaries: many(summaries),
  recommendations: many(recommendations),
  emailQueue: many(emailQueue),
}))

export const productsRelations = relations(products, ({ many }) => ({
  recommendationItems: many(recommendationItems),
}))

export const summariesRelations = relations(summaries, ({ one }) => ({
  patient: one(patients, {
    fields: [summaries.patientId],
    references: [patients.id],
  }),
}))

export const recommendationsRelations = relations(recommendations, ({ one, many }) => ({
  patient: one(patients, {
    fields: [recommendations.patientId],
    references: [patients.id],
  }),
  items: many(recommendationItems),
  emailQueue: many(emailQueue),
}))

export const recommendationItemsRelations = relations(recommendationItems, ({ one }) => ({
  recommendation: one(recommendations, {
    fields: [recommendationItems.recommendationId],
    references: [recommendations.id],
  }),
  product: one(products, {
    fields: [recommendationItems.productId],
    references: [products.id],
  }),
}))

export const emailQueueRelations = relations(emailQueue, ({ one }) => ({
  patient: one(patients, {
    fields: [emailQueue.patientId],
    references: [patients.id],
  }),
  recommendation: one(recommendations, {
    fields: [emailQueue.recommendationId],
    references: [recommendations.id],
  }),
}))