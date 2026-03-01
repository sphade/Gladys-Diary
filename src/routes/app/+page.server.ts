import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { folder, letter } from '$lib/server/db/schema';
import { eq, asc, desc } from 'drizzle-orm';

export const load: PageServerLoad = async ({ parent }) => {
	const { user } = await parent();

	if (!db) {
		return { folders: [], letters: [] };
	}

	const [folders, letters] = await Promise.all([
		db.select().from(folder).where(eq(folder.userId, user.id)).orderBy(asc(folder.createdAt)),
		db.select().from(letter).where(eq(letter.userId, user.id)).orderBy(desc(letter.updatedAt))
	]);

	return {
		folders: folders.map((f) => ({
			id: f.id,
			name: f.name,
			parentId: null,
			isSpecial: f.isSpecial
		})),
		letters: letters.map((l) => ({
			id: l.id,
			folderId: l.folderId,
			title: l.title,
			content: l.content,
			isPublic: l.isPublic,
			createdAt: l.createdAt.toISOString(),
			updatedAt: l.updatedAt.toISOString()
		}))
	};
};
