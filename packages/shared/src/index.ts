// Drizzle table definitions
export { user, session, account, verification } from './schema/auth';
export { folder, letter } from './schema/tables';
export {
	userRelations,
	sessionRelations,
	accountRelations,
	folderRelations,
	letterRelations
} from './schema/relations';

// Zod validators
export {
	createLetterSchema,
	updateLetterSchema,
	moveLetterSchema,
	createFolderSchema,
	renameFolderSchema
} from './validators';

// TypeScript types (inferred from Drizzle)
export type { Letter, Folder, User, NewLetter, NewFolder } from './types';
