import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { folder } from '$lib/server/db/schema';
import { createFolderSchema } from '$lib/server/validation';

export const POST: RequestHandler = async ({ locals, request }) => {
	if (!locals.user) throw error(401, 'Unauthorized');
	if (!db) throw error(500, 'Database not available');

	const body = await request.json();
	const parsed = createFolderSchema.safeParse(body);

	if (!parsed.success) {
		throw error(400, 'Invalid request body');
	}

	const data = parsed.data;
	const id = crypto.randomUUID();
	const now = new Date();

	const record = {
		id,
		userId: locals.user.id,
		name: data.name,
		isSpecial: false,
		createdAt: now,
		updatedAt: now
	};

	await db.insert(folder).values(record);

	return json({
		id: record.id,
		userId: record.userId,
		name: record.name,
		isSpecial: record.isSpecial,
		createdAt: record.createdAt.toISOString(),
		updatedAt: record.updatedAt.toISOString()
	}, { status: 201 });
};
