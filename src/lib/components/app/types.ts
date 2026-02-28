export interface Note {
	id: number;
	folderId: number | null;
	title: string;
	content: string;
	createdAt: Date;
	updatedAt: Date;
}

export interface Folder {
	id: number;
	name: string;
	parentId: number | null;
}
