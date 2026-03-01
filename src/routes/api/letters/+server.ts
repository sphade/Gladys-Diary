import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { letter } from '$lib/server/db/schema';
import { createLetterSchema } from '$lib/server/validation';

export const POST: RequestHandler = async ({ locals, request }) => {
	if (!locals.user) throw error(401, 'Unauthorized');
	if (!db) throw error(500, 'Database not available');

	const body = await request.json();
	const parsed = createLetterSchema.safeParse(body);

	if (!parsed.success) {
		throw error(400, 'Invalid request body');
	}

	const data = parsed.data;
	const id = data.id ?? crypto.randomUUID();
	const now = new Date();

	const record = {
		id,
		userId: locals.user.id,
		folderId: data.folderId ?? null,
		title: data.title,
		content: data.content,
		isPublic: data.isPublic,
		createdAt: now,
		updatedAt: now
	};

	await db.insert(letter).values(record);

	return json({
		id: record.id,
		userId: record.userId,
		folderId: record.folderId,
		title: record.title,
		content: record.content,
		isPublic: record.isPublic,
		createdAt: record.createdAt.toISOString(),
		updatedAt: record.updatedAt.toISOString()
	}, { status: 201 });
};
