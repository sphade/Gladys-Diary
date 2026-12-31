import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { createFolderSchema, renameFolderSchema, folder } from '@gladys/shared';
import { requireAuth, type AuthEnv } from '../middleware/auth';
import { db } from '../db';
import { eq, and } from 'drizzle-orm';

export const folderRoutes = new Hono<AuthEnv>()
	.post('/folders', requireAuth, zValidator('json', createFolderSchema), async (c) => {
		if (!db) return c.json({ error: 'Database not available' }, 503);

		const user = c.get('user');
		const data = c.req.valid('json');
		const id = crypto.randomUUID();
		const now = new Date();

		const record = {
			id,
			name: data.name,
			userId: user.id,
			isSpecial: false,
			createdAt: now,
			updatedAt: now
		};

		await db.insert(folder).values(record);

		return c.json(
			{
				id: record.id,
				name: record.name,
				userId: record.userId,
				isSpecial: record.isSpecial,
				createdAt: record.createdAt.toISOString(),
				updatedAt: record.updatedAt.toISOString()
			},
			201
		);
	})

	.patch('/folders/:id', requireAuth, zValidator('json', renameFolderSchema), async (c) => {
		if (!db) return c.json({ error: 'Database not available' }, 503);

		const user = c.get('user');
		const id = c.req.param('id');
		const data = c.req.valid('json');

		const result = await db
			.update(folder)
			.set({ name: data.name, updatedAt: new Date() })
			.where(and(eq(folder.id, id), eq(folder.userId, user.id)))
			.returning();

		if (result.length === 0) {
			return c.json({ error: 'Folder not found' }, 404);
		}

		const updated = result[0];

		return c.json({
			id: updated.id,
			name: updated.name,
			userId: updated.userId,
			isSpecial: updated.isSpecial,
			createdAt: updated.createdAt.toISOString(),
			updatedAt: updated.updatedAt.toISOString()
		});
	})

	.delete('/folders/:id', requireAuth, async (c) => {
		if (!db) return c.json({ error: 'Database not available' }, 503);

		const user = c.get('user');
		const id = c.req.param('id');

		// First, check if the folder exists and belongs to the user
		const existing = await db
			.select({ id: folder.id, isSpecial: folder.isSpecial })
			.from(folder)
			.where(and(eq(folder.id, id), eq(folder.userId, user.id)));

		if (existing.length === 0) {
			return c.json({ error: 'Folder not found' }, 404);
		}

		if (existing[0].isSpecial) {
			return c.json({ error: 'Cannot delete a special folder' }, 403);
		}

		await db
			.delete(folder)
			.where(and(eq(folder.id, id), eq(folder.userId, user.id)));

		return c.body(null, 204);
	});
