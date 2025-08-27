import { drizzle } from 'drizzle-orm/vercel-postgres';
import { sql } from '@vercel/postgres';
import * as schema from '@/db/schema';

// Drizzle ORM client for Vercel Postgres
export const db = drizzle(sql, { schema });

export type DB = typeof db;

