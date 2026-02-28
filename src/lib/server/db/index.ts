import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';
import { env } from '$env/dynamic/private';

function createDb() {
	if (!env.DATABASE_URL || env.DATABASE_URL.includes('user:password')) {
		console.warn('DATABASE_URL is not configured - database features will not work');
		return null;
	}
	const client = postgres(env.DATABASE_URL);
	return drizzle(client, { schema });
}

export const db = createDb();
