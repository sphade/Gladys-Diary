import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import { env } from '$env/dynamic/private';
import { getRequestEvent } from '$app/server';
import { db } from '$lib/server/db';
import { folder } from '$lib/server/db/schema';

export const auth = db
	? betterAuth({
			baseURL: env.ORIGIN,
			secret: env.BETTER_AUTH_SECRET,
			database: drizzleAdapter(db, { provider: 'pg' }),
			emailAndPassword: { enabled: true },
			plugins: [sveltekitCookies(getRequestEvent)],
			databaseHooks: {
				user: {
					create: {
						after: async (user) => {
							if (!db) return;
							await db.insert(folder).values([
								{
									id: crypto.randomUUID(),
									name: 'My Letters',
									userId: user.id,
									isSpecial: false
								},
								{
									id: crypto.randomUUID(),
									name: 'Community',
									userId: user.id,
									isSpecial: true
								}
							]);
						}
					}
				}
			}
		})
	: null;
