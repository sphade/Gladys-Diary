/**
 * One-time script: create default folders for all existing users who don't have any.
 * Run with: bun run scripts/backfill-folders.ts
 */
import 'dotenv/config';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { sql } from 'drizzle-orm';

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
	console.error('DATABASE_URL not set');
	process.exit(1);
}

const client = postgres(DATABASE_URL);
const db = drizzle(client);

// Find all users who have no folders yet
const usersWithoutFolders = await db.execute<{ id: string; name: string }>(sql`
	SELECT u.id, u.name
	FROM "user" u
	LEFT JOIN folder f ON f.user_id = u.id
	WHERE f.id IS NULL
`);

if (usersWithoutFolders.length === 0) {
	console.log('All users already have folders. Nothing to do.');
	await client.end();
	process.exit(0);
}

console.log(`Found ${usersWithoutFolders.length} user(s) without folders. Creating defaults...`);

for (const user of usersWithoutFolders) {
	await db.execute(sql`
		INSERT INTO folder (id, name, user_id, is_special, created_at, updated_at)
		VALUES
			(gen_random_uuid(), 'My Letters', ${user.id}, false, now(), now()),
			(gen_random_uuid(), 'Community', ${user.id}, true, now(), now())
	`);
	console.log(`  ✓ Created folders for "${user.name}" (${user.id})`);
}

console.log('Done.');
await client.end();
