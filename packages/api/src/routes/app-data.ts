import { Hono } from 'hono';
import { folder, letter } from '@gladys/shared';
import { requireAuth, type AuthEnv } from '../middleware/auth';
import { db } from '../db';
import { eq, asc, desc } from 'drizzle-orm';

export const appDataRoute = new Hono<AuthEnv>().get(
	'/app-data',
	requireAuth,
	async (c) => {
		if (!db) return c.json({ error: 'Database not available' }, 503);

		const user = c.get('user');

		const [folders, letters] = await Promise.all([
			db
				.select()
				.from(folder)
				.where(eq(folder.userId, user.id))
				.orderBy(asc(folder.createdAt)),
			db
				.select()
				.from(letter)
				.where(eq(letter.userId, user.id))
				.orderBy(desc(letter.updatedAt))
		]);

		return c.json({
			user: { id: user.id, name: user.name, email: user.email },
			folders: folders.map((f) => ({
				id: f.id,
				name: f.name,
				userId: f.userId,
				isSpecial: f.isSpecial,
				createdAt: f.createdAt.toISOString(),
				updatedAt: f.updatedAt.toISOString()
			})),
			letters: letters.map((l) => ({
				id: l.id,
				userId: l.userId,
				folderId: l.folderId,
				title: l.title,
				content: l.content,
				isPublic: l.isPublic,
				createdAt: l.createdAt.toISOString(),
				updatedAt: l.updatedAt.toISOString()
			}))
		});
	}
);
