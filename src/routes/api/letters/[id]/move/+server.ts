import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { letter, folder } from '$lib/server/db/schema';
import { moveLetterSchema } from '$lib/server/validation';
import { eq, and } from 'drizzle-orm';

export const PATCH: RequestHandler = async ({ locals, request, params }) => {
	if (!locals.user) throw error(401, 'Unauthorized');
	if (!db) throw error(500, 'Database not available');

	const body = await request.json();
	const parsed = moveLetterSchema.safeParse(body);

	if (!parsed.success) {
		throw error(400, 'Invalid request body');
	}

	const data = parsed.data;

	// Verify the letter exists and belongs to the authenticated user
	const existing = await db
		.select({ id: letter.id })
		.from(letter)
		.where(and(eq(letter.id, params.id), eq(letter.userId, locals.user.id)));

	if (existing.length === 0) {
		throw error(404, 'Letter not found');
	}

	// If folderId is not null, verify the target folder exists and belongs to the same user
	let targetIsSpecial = false;

	if (data.folderId !== null) {
		const targetFolder = await db
			.select({ id: folder.id, isSpecial: folder.isSpecial })
			.from(folder)
			.where(and(eq(folder.id, data.folderId), eq(folder.userId, locals.user.id)));

		if (targetFolder.length === 0) {
			throw error(404, 'Folder not found');
		}

		targetIsSpecial = targetFolder[0].isSpecial;
	}

	// Determine public/private based on target folder type
	const isPublic = targetIsSpecial;

	const result = await db
		.update(letter)
		.set({
			folderId: data.folderId,
			title: data.title,
			content: data.content,
			isPublic,
			updatedAt: new Date()
		})
		.where(and(eq(letter.id, params.id), eq(letter.userId, locals.user.id)))
		.returning();

	const updated = result[0];

	return json({
		id: updated.id,
		userId: updated.userId,
		folderId: updated.folderId,
		title: updated.title,
		content: updated.content,
		isPublic: updated.isPublic,
		createdAt: updated.createdAt.toISOString(),
		updatedAt: updated.updatedAt.toISOString()
	});
};
