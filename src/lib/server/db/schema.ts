import { pgTable, text, timestamp, boolean, index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { user } from './auth.schema';

// ── Folders ──────────────────────────────────────────────────────────
export const folder = pgTable(
	'folder',
	{
		id: text('id').primaryKey(), // nanoid
		name: text('name').notNull(),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		isSpecial: boolean('is_special').default(false).notNull(), // public community folder
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at')
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull()
	},
	(table) => [index('folder_userId_idx').on(table.userId)]
);

// ── Letters ──────────────────────────────────────────────────────────
export const letter = pgTable(
	'letter',
	{
		id: text('id').primaryKey(), // nanoid
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		folderId: text('folder_id').references(() => folder.id, { onDelete: 'set null' }),

		title: text('title').notNull().default(''),
		content: text('content').notNull().default(''),

		isPublic: boolean('is_public').default(false).notNull(),

		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at')
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull()
	},
	(table) => [
		index('letter_userId_idx').on(table.userId),
		index('letter_folderId_idx').on(table.folderId),
		index('letter_isPublic_idx').on(table.isPublic)
	]
);

// ── Relations ────────────────────────────────────────────────────────
export const folderRelations = relations(folder, ({ one, many }) => ({
	user: one(user, { fields: [folder.userId], references: [user.id] }),
	letters: many(letter)
}));

export const letterRelations = relations(letter, ({ one }) => ({
	user: one(user, { fields: [letter.userId], references: [user.id] }),
	folder: one(folder, { fields: [letter.folderId], references: [folder.id] })
}));

// Re-export auth schema
export * from './auth.schema';
