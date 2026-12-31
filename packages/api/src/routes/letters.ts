import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import {
	createLetterSchema,
	updateLetterSchema,
	moveLetterSchema,
	letter,
	folder
} from '@gladys/shared';
import { requireAuth, type AuthEnv } from '../middleware/auth';
import { db } from '../db';
import { eq, and } from 'drizzle-orm';

export const letterRoutes = new Hono<AuthEnv>()
	.post('/letters', requireAuth, zValidator('json', createLetterSchema), async (c) => {
		if (!db) return c.json({ error: 'Database not available' }, 503);

		const user = c.get('user');
		const data = c.req.valid('json');
		const id = data.id ?? crypto.randomUUID();
		const now = new Date();

		const record = {
			id,
			userId: user.id,
			folderId: data.folderId ?? null,
			title: data.title,
			content: data.content,
			isPublic: data.isPublic,
			createdAt: now,
			updatedAt: now
		};

		await db.insert(letter).values(record);

		return c.json(
			{
				id: record.id,
				userId: record.userId,
				folderId: record.folderId,
				title: record.title,
				content: record.content,
				isPublic: record.isPublic,
				createdAt: record.createdAt.toISOString(),
				updatedAt: record.updatedAt.toISOString()
			},
			201
		);
	})

	.patch('/letters/:id', requireAuth, zValidator('json', updateLetterSchema), async (c) => {
		if (!db) return c.json({ error: 'Database not available' }, 503);

		const user = c.get('user');
		const id = c.req.param('id');
		const data = c.req.valid('json');

		const updateFields: Record<string, unknown> = {
			updatedAt: new Date()
		};

		if (data.title !== undefined) updateFields.title = data.title;
		if (data.content !== undefined) updateFields.content = data.content;
		if (data.isPublic !== undefined) updateFields.isPublic = data.isPublic;

		const result = await db
			.update(letter)
			.set(updateFields)
			.where(and(eq(letter.id, id), eq(letter.userId, user.id)))
			.returning();

		if (result.length === 0) {
			return c.json({ error: 'Letter not found' }, 404);
		}

		const updated = result[0];

		return c.json({
			id: updated.id,
			userId: updated.userId,
			folderId: updated.folderId,
			title: updated.title,
			content: updated.content,
			isPublic: updated.isPublic,
			createdAt: updated.createdAt.toISOString(),
			updatedAt: updated.updatedAt.toISOString()
		});
	})
	.delete('/letters/:id', requireAuth, async (c) => {
		if (!db) return c.json({ error: 'Database not available' }, 503);

		const user = c.get('user');
		const id = c.req.param('id');

		const result = await db
			.delete(letter)
			.where(and(eq(letter.id, id), eq(letter.userId, user.id)))
			.returning({ id: letter.id });

		if (result.length === 0) {
			return c.json({ error: 'Letter not found' }, 404);
		}

		return c.body(null, 204);
	})
	.patch('/letters/:id/move', requireAuth, zValidator('json', moveLetterSchema), async (c) => {
		if (!db) return c.json({ error: 'Database not available' }, 503);

		const user = c.get('user');
		const id = c.req.param('id');
		const data = c.req.valid('json');

		let isPublic = false;

		if (data.folderId !== null) {
			const targetFolder = await db
				.select({ isSpecial: folder.isSpecial })
				.from(folder)
				.where(and(eq(folder.id, data.folderId), eq(folder.userId, user.id)))
				.limit(1);

			if (targetFolder.length === 0) {
				return c.json({ error: 'Folder not found' }, 404);
			}

			isPublic = targetFolder[0].isSpecial;
		}

		const result = await db
			.update(letter)
			.set({
				folderId: data.folderId,
				title: data.title,
				content: data.content,
				isPublic,
				updatedAt: new Date()
			})
			.where(and(eq(letter.id, id), eq(letter.userId, user.id)))
			.returning();

		if (result.length === 0) {
			return c.json({ error: 'Letter not found' }, 404);
		}

		const updated = result[0];

		return c.json({
			id: updated.id,
			userId: updated.userId,
			folderId: updated.folderId,
			title: updated.title,
			content: updated.content,
			isPublic: updated.isPublic,
			createdAt: updated.createdAt.toISOString(),
			updatedAt: updated.updatedAt.toISOString()
		});
	});