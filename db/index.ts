import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

// Database connection for Vercel Postgres
const connectionString = process.env.POSTGRES_URL!
const client = postgres(connectionString)
export const db = drizzle(client, { schema })

// For migrations and seeding
export const migrationClient = postgres(process.env.POSTGRES_URL_NON_POOLING!)