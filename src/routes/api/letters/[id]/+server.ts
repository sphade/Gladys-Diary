import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { letter } from '$lib/server/db/schema';
import { updateLetterSchema } from '$lib/server/validation';
import { eq, and } from 'drizzle-orm';

export const PATCH: RequestHandler = async ({ locals, request, params }) => {
	if (!locals.user) throw error(401, 'Unauthorized');
	if (!db) throw error(500, 'Database not available');

	const body = await request.json();
	const parsed = updateLetterSchema.safeParse(body);

	if (!parsed.success) {
		throw error(400, 'Invalid request body');
	}

	const data = parsed.data;

	const updateFields: Record<string, unknown> = {
		updatedAt: new Date()
	};

	if (data.title !== undefined) updateFields.title = data.title;
	if (data.content !== undefined) updateFields.content = data.content;
	if (data.isPublic !== undefined) updateFields.isPublic = data.isPublic;

	const result = await db
		.update(letter)
		.set(updateFields)
		.where(and(eq(letter.id, params.id), eq(letter.userId, locals.user.id)))
		.returning();

	if (result.length === 0) {
		throw error(404, 'Letter not found');
	}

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

export const DELETE: RequestHandler = async ({ locals, params }) => {
	if (!locals.user) throw error(401, 'Unauthorized');
	if (!db) throw error(500, 'Database not available');

	const result = await db
		.delete(letter)
		.where(and(eq(letter.id, params.id), eq(letter.userId, locals.user.id)))
		.returning({ id: letter.id });

	if (result.length === 0) {
		throw error(404, 'Letter not found');
	}

	return new Response(null, { status: 204 });
};
