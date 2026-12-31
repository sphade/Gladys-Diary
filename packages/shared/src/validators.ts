import { z } from 'zod';

export const createLetterSchema = z.object({
	id: z.string().uuid().optional(),
	folderId: z.string().nullable().optional(),
	title: z.string().default(''),
	content: z.string().default(''),
	isPublic: z.boolean().default(false)
});

export const updateLetterSchema = z.object({
	title: z.string().optional(),
	content: z.string().optional(),
	isPublic: z.boolean().optional()
});

export const moveLetterSchema = z.object({
	folderId: z.string().nullable(),
	title: z.string(),
	content: z.string(),
	isPublic: z.boolean()
});

export const createFolderSchema = z.object({
	name: z.string().min(1).max(100)
});

export const renameFolderSchema = z.object({
	name: z.string().min(1).max(100)
});
