import type { InferSelectModel, InferInsertModel } from 'drizzle-orm';
import { letter, folder } from './schema/tables';
import { user } from './schema/auth';

export type Letter = InferSelectModel<typeof letter>;
export type NewLetter = InferInsertModel<typeof letter>;
export type Folder = InferSelectModel<typeof folder>;
export type NewFolder = InferInsertModel<typeof folder>;
export type User = InferSelectModel<typeof user>;
