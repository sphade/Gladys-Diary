import { relations } from 'drizzle-orm';
import { user, session, account } from './auth';
import { folder, letter } from './tables';

// ── Auth Relations ───────────────────────────────────────────────────
export const userRelations = relations(user, ({ many }) => ({
	sessions: many(session),
	accounts: many(account)
}));

export const sessionRelations = relations(session, ({ one }) => ({
	user: one(user, {
		fields: [session.userId],
		references: [user.id]
	})
}));

export const accountRelations = relations(account, ({ one }) => ({
	user: one(user, {
		fields: [account.userId],
		references: [user.id]
	})
}));

// ── App Relations ────────────────────────────────────────────────────
export const folderRelations = relations(folder, ({ one, many }) => ({
	user: one(user, { fields: [folder.userId], references: [user.id] }),
	letters: many(letter)
}));

export const letterRelations = relations(letter, ({ one }) => ({
	user: one(user, { fields: [letter.userId], references: [user.id] }),
	folder: one(folder, { fields: [letter.folderId], references: [folder.id] })
}));
