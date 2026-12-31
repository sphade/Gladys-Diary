<script lang="ts">
	import type { Editor } from '@tiptap/core';

	interface Props {
		editor: Editor | null;
		sidebarOpen: boolean;
		onToggleSidebar: () => void;
	}

	let { editor, sidebarOpen, onToggleSidebar }: Props = $props();

	let tick = $state(0);

	$effect(() => {
		if (!editor) return;
		const handler = () => { tick++; };
		editor.on('transaction', handler);
		return () => { editor!.off('transaction', handler); };
	});

	function isActive(name: string, attrs?: Record<string, unknown>): boolean {
		void tick;
		if (!editor) return false;
		return editor.isActive(name, attrs);
	}

	function canUndo(): boolean {
		void tick;
		if (!editor) return false;
		return editor.can().undo();
	}

	function canRedo(): boolean {
		void tick;
		if (!editor) return false;
		return editor.can().redo();
	}

	const idle = 'text-stone-500 hover:bg-stone-100 hover:text-stone-700 dark:text-amber-100/40 dark:hover:bg-amber-800/[0.08] dark:hover:text-amber-200/70';
	const active = 'bg-amber-500/10 text-amber-700 dark:text-amber-400';
	const disabled = 'text-stone-300 dark:text-amber-100/15 cursor-not-allowed';
	const divider = 'mx-1 h-4 w-px bg-stone-200 dark:bg-amber-800/[0.15]';
</script>

{#if editor}
<div class="flex items-center gap-0.5 border-b px-3 py-1.5 border-stone-200 dark:border-amber-800/[0.12]">
	<!-- Sidebar toggle -->
	<button type="button" onclick={onToggleSidebar}
		class="rounded p-1.5 transition-colors {idle}"
		aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'} title="Toggle sidebar (Ctrl+J)">
		{#if sidebarOpen}
			<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" /></svg>
		{:else}
			<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
		{/if}
	</button>

	<div class={divider}></div>

	<!-- Undo / Redo -->
	<button type="button" onclick={() => editor?.chain().focus().undo().run()}
		class="rounded p-1.5 transition-colors {canUndo() ? idle : disabled}"
		aria-label="Undo" title="Undo (Ctrl+Z)" disabled={!canUndo()}>
		<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 10h10a5 5 0 015 5v2M3 10l4-4M3 10l4 4" /></svg>
	</button>
	<button type="button" onclick={() => editor?.chain().focus().redo().run()}
		class="rounded p-1.5 transition-colors {canRedo() ? idle : disabled}"
		aria-label="Redo" title="Redo (Ctrl+Shift+Z)" disabled={!canRedo()}>
		<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M21 10H11a5 5 0 00-5 5v2M21 10l-4-4M21 10l-4 4" /></svg>
	</button>

	<div class={divider}></div>

	<!-- Headings -->
	<button type="button" onclick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}
		class="rounded px-2 py-1 text-xs transition-colors {isActive('heading', { level: 1 }) ? active : idle}"
		aria-label="Heading 1" title="Heading 1">H1</button>
	<button type="button" onclick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
		class="rounded px-2 py-1 text-xs transition-colors {isActive('heading', { level: 2 }) ? active : idle}"
		aria-label="Heading 2" title="Heading 2">H2</button>
	<button type="button" onclick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
		class="rounded px-2 py-1 text-xs transition-colors {isActive('heading', { level: 3 }) ? active : idle}"
		aria-label="Heading 3" title="Heading 3">H3</button>

	<div class={divider}></div>

	<!-- Text formatting -->
	<button type="button" onclick={() => editor?.chain().focus().toggleBold().run()}
		class="rounded p-1.5 transition-colors {isActive('bold') ? active : idle}"
		aria-label="Bold" title="Bold (Ctrl+B)">
		<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M6 4h8a4 4 0 014 4 4 4 0 01-4 4H6z" /><path stroke-linecap="round" stroke-linejoin="round" d="M6 12h9a4 4 0 014 4 4 4 0 01-4 4H6z" /></svg>
	</button>
	<button type="button" onclick={() => editor?.chain().focus().toggleItalic().run()}
		class="rounded p-1.5 transition-colors {isActive('italic') ? active : idle}"
		aria-label="Italic" title="Italic (Ctrl+I)">
		<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M10 4h4m-2 0l-4 16m0 0h4" /></svg>
	</button>
	<button type="button" onclick={() => editor?.chain().focus().toggleUnderline().run()}
		class="rounded p-1.5 transition-colors {isActive('underline') ? active : idle}"
		aria-label="Underline" title="Underline (Ctrl+U)">
		<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M7 4v7a5 5 0 0010 0V4M5 20h14" /></svg>
	</button>
	<button type="button" onclick={() => editor?.chain().focus().toggleStrike().run()}
		class="rounded p-1.5 transition-colors {isActive('strike') ? active : idle}"
		aria-label="Strikethrough" title="Strikethrough">
		<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M16 4H9a3 3 0 000 6h6a3 3 0 010 6H8M4 12h16" /></svg>
	</button>
	<button type="button" onclick={() => editor?.chain().focus().toggleCode().run()}
		class="rounded p-1.5 transition-colors {isActive('code') ? active : idle}"
		aria-label="Inline code" title="Inline code (Ctrl+E)">
		<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M8 9l3 3-3 3m5 0h3" /></svg>
	</button>

	<div class={divider}></div>

	<!-- Lists -->
	<button type="button" onclick={() => editor?.chain().focus().toggleBulletList().run()}
		class="rounded p-1.5 transition-colors {isActive('bulletList') ? active : idle}"
		aria-label="Bullet list" title="Bullet list">
		<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /></svg>
	</button>
	<button type="button" onclick={() => editor?.chain().focus().toggleOrderedList().run()}
		class="rounded p-1.5 transition-colors {isActive('orderedList') ? active : idle}"
		aria-label="Numbered list" title="Numbered list">
		<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M10 6h11M10 12h11M10 18h11M3 5v2h2V5H3zm0 6v2h2v-2H3zm0 6v2h2v-2H3z" /></svg>
	</button>

	<div class={divider}></div>

	<!-- Block elements -->
	<button type="button" onclick={() => editor?.chain().focus().toggleBlockquote().run()}
		class="rounded p-1.5 transition-colors {isActive('blockquote') ? active : idle}"
		aria-label="Quote" title="Quote">
		<svg class="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M4.583 17.321C3.553 16.227 3 15 3 13.011c0-3.5 2.457-6.637 6.03-8.188l.893 1.378c-3.335 1.804-3.987 4.145-4.247 5.621.537-.278 1.24-.375 1.929-.311C9.591 11.69 11 13.166 11 15c0 1.933-1.567 3.5-3.5 3.5-1.073 0-2.099-.49-2.917-1.179zM14.583 17.321C13.553 16.227 13 15 13 13.011c0-3.5 2.457-6.637 6.03-8.188l.893 1.378c-3.335 1.804-3.987 4.145-4.247 5.621.537-.278 1.24-.375 1.929-.311C19.591 11.69 21 13.166 21 15c0 1.933-1.567 3.5-3.5 3.5-1.073 0-2.099-.49-2.917-1.179z" /></svg>
	</button>
	<button type="button" onclick={() => editor?.chain().focus().toggleCodeBlock().run()}
		class="rounded p-1.5 transition-colors {isActive('codeBlock') ? active : idle}"
		aria-label="Code block" title="Code block">
		<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
	</button>
	<button type="button" onclick={() => editor?.chain().focus().setHorizontalRule().run()}
		class="rounded p-1.5 transition-colors {idle}"
		aria-label="Horizontal rule" title="Horizontal rule">
		<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" d="M3 12h18" /></svg>
	</button>

	<div class={divider}></div>

	<!-- Link -->
	<button type="button" onclick={() => {
		if (editor?.isActive('link')) {
			editor.chain().focus().unsetLink().run();
		} else {
			const url = prompt('Enter URL:');
			if (url) editor?.chain().focus().setLink({ href: url }).run();
		}
	}}
		class="rounded p-1.5 transition-colors {isActive('link') ? active : idle}"
		aria-label="Link" title="Link (Ctrl+K)">
		<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
	</button>

	<!-- Clear formatting -->
	<button type="button" onclick={() => editor?.chain().focus().clearNodes().unsetAllMarks().run()}
		class="rounded p-1.5 transition-colors {idle}"
		aria-label="Clear formatting" title="Clear formatting">
		<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>
	</button>
</div>
{/if}
