import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { folder } from '$lib/server/db/schema';
import { renameFolderSchema } from '$lib/server/validation';
import { eq, and } from 'drizzle-orm';

export const PATCH: RequestHandler = async ({ locals, request, params }) => {
	if (!locals.user) throw error(401, 'Unauthorized');
	if (!db) throw error(500, 'Database not available');

	const body = await request.json();
	const parsed = renameFolderSchema.safeParse(body);

	if (!parsed.success) {
		throw error(400, 'Invalid request body');
	}

	const result = await db
		.update(folder)
		.set({ name: parsed.data.name, updatedAt: new Date() })
		.where(and(eq(folder.id, params.id), eq(folder.userId, locals.user.id)))
		.returning();

	if (result.length === 0) {
		throw error(404, 'Folder not found');
	}

	const updated = result[0];

	return json({
		id: updated.id,
		name: updated.name,
		userId: updated.userId,
		isSpecial: updated.isSpecial,
		createdAt: updated.createdAt.toISOString(),
		updatedAt: updated.updatedAt.toISOString()
	});
};

export const DELETE: RequestHandler = async ({ locals, params }) => {
	if (!locals.user) throw error(401, 'Unauthorized');
	if (!db) throw error(500, 'Database not available');

	// First, check if the folder exists and belongs to the user
	const existing = await db
		.select({ id: folder.id, isSpecial: folder.isSpecial })
		.from(folder)
		.where(and(eq(folder.id, params.id), eq(folder.userId, locals.user.id)));

	if (existing.length === 0) {
		throw error(404, 'Folder not found');
	}

	if (existing[0].isSpecial) {
		throw error(403, 'Cannot delete a special folder');
	}

	await db
		.delete(folder)
		.where(and(eq(folder.id, params.id), eq(folder.userId, locals.user.id)));

	return new Response(null, { status: 204 });
};
