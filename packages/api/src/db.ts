import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from '@gladys/shared';
import fs from 'fs';

function createDb() {
	const databaseUrl = process.env.DATABASE_URL;

	if (!databaseUrl || databaseUrl.includes('user:password')) {
		console.warn('DATABASE_URL is not configured - database features will not work');
		return null;
	}

	const sslConfig = process.env.DATABASE_CA_CERT
		? { ssl: { ca: fs.readFileSync(process.env.DATABASE_CA_CERT, 'utf-8') } }
		: {};

	const client = postgres(databaseUrl, sslConfig);
	return drizzle(client, { schema });
}

export const db = createDb();
