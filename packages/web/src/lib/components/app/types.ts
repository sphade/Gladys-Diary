export interface Note {
	id: string;
	folderId: string | null;
	title: string;
	content: string;
	isPublic: boolean;
	createdAt: Date;
	updatedAt: Date;
}

export interface Folder {
	id: string;
	name: string;
	parentId: string | null;
	isSpecial: boolean;
}
