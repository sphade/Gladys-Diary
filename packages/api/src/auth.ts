import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { db } from './db';
import { folder } from '@gladys/shared';

export const auth = db
	? betterAuth({
			baseURL: process.env.ORIGIN,
			secret: process.env.BETTER_AUTH_SECRET,
			database: drizzleAdapter(db, { provider: 'pg' }),
			emailAndPassword: { enabled: true },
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
