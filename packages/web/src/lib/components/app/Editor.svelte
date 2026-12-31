<script lang="ts">
	import type { Note } from './types';
	import { onMount, onDestroy } from 'svelte';
	import { Editor } from '@tiptap/core';
	import StarterKit from '@tiptap/starter-kit';
	import Link from '@tiptap/extension-link';
	import Placeholder from '@tiptap/extension-placeholder';
	import Underline from '@tiptap/extension-underline';
	import EditorToolbar from './EditorToolbar.svelte';
	import SlashMenu from './SlashMenu.svelte';

	interface Props {
		note: Note;
		onUpdateTitle: (title: string) => void;
		onUpdateContent: (content: string) => void;
		sidebarOpen: boolean;
		onToggleSidebar: () => void;
	}

	let { note, onUpdateTitle, onUpdateContent, sidebarOpen, onToggleSidebar }: Props = $props();

	let editorElement: HTMLDivElement | undefined = $state();
	let editor: Editor | null = $state(null);
	let currentNoteId: string | undefined = $state();
	let slashMenuOpen = $state(false);
	let slashMenuPos = $state({ x: 0, y: 0 });

	function openSlashMenu(): void {
		if (!editor) return;
		const { view } = editor;
		const coords = view.coordsAtPos(view.state.selection.from);
		slashMenuPos = { x: coords.left, y: coords.bottom + 8 };
		slashMenuOpen = true;
	}

	function handleSlashCommand(command: string): void {
		slashMenuOpen = false;
		if (!editor) return;
		switch (command) {
			case 'h1': editor.chain().focus().toggleHeading({ level: 1 }).run(); break;
			case 'h2': editor.chain().focus().toggleHeading({ level: 2 }).run(); break;
			case 'h3': editor.chain().focus().toggleHeading({ level: 3 }).run(); break;
			case 'bullet': editor.chain().focus().toggleBulletList().run(); break;
			case 'ordered': editor.chain().focus().toggleOrderedList().run(); break;
			case 'quote': editor.chain().focus().toggleBlockquote().run(); break;
			case 'code': editor.chain().focus().toggleCodeBlock().run(); break;
			case 'divider': editor.chain().focus().setHorizontalRule().run(); break;
			case 'capsule':
				editor.chain().focus().insertContent('<p>🕰️ <em>Time capsule note — coming soon</em></p>').run();
				break;
		}
	}

	function createEditor(element: HTMLDivElement, content: string): Editor {
		return new Editor({
			element,
			extensions: [
				StarterKit.configure({
					heading: { levels: [1, 2, 3] },
					codeBlock: { HTMLAttributes: { class: 'rounded-lg p-4 font-mono text-sm bg-stone-100 dark:bg-amber-900/[0.06]' } },
					blockquote: { HTMLAttributes: { class: 'border-l-2 pl-4 italic border-amber-600/40 text-stone-500 dark:text-amber-100/50' } },
					horizontalRule: { HTMLAttributes: { class: 'my-6 border-stone-200 dark:border-amber-800/[0.15]' } }
				}),
				Link.configure({ openOnClick: false, HTMLAttributes: { class: 'underline cursor-pointer text-amber-700 hover:text-amber-600 dark:text-amber-400 dark:hover:text-amber-300' } }),
				Placeholder.configure({ placeholder: 'Start writing... (Ctrl+/ for commands)' }),
				Underline
			],
			content,
			editorProps: {
				attributes: {
					class: 'prose prose-neutral dark:prose-invert max-w-none outline-none min-h-full text-sm leading-relaxed'
				},
				handleKeyDown: (_view, event) => {
					if ((event.ctrlKey || event.metaKey) && event.key === '/') {
						event.preventDefault();
						openSlashMenu();
						return true;
					}
					return false;
				}
			},
			onUpdate: ({ editor: e }) => {
				onUpdateContent(e.getHTML());
			}
		});
	}

	onMount(() => {
		if (editorElement) {
			editor = createEditor(editorElement, note.content);
			currentNoteId = note.id;
		}
	});

	onDestroy(() => { editor?.destroy(); });

	$effect(() => {
		if (editor && note.id !== currentNoteId) {
			currentNoteId = note.id;
			editor.commands.setContent(note.content);
		}
	});
</script>

<div class="editor-scroll h-full overflow-y-auto">
	<div class="sticky top-0 z-10 backdrop-blur-sm bg-white/80 dark:bg-[#0d0b07]/80">
		<EditorToolbar {editor} {sidebarOpen} {onToggleSidebar} />
	</div>

	<div class="px-12 pt-10 pb-2">
		<input
			type="text"
			value={note.title}
			oninput={(e) => onUpdateTitle(e.currentTarget.value)}
			placeholder="Untitled"
			class="w-full bg-transparent text-3xl font-semibold tracking-tight outline-none text-stone-900 placeholder-stone-300 dark:text-amber-100/90 dark:placeholder-amber-100/20"
			style="font-family: 'Playfair Display', serif;"
			spellcheck="false"
		/>
	</div>

	<!-- svelte-ignore a11y_no_static_element_interactions a11y_click_events_have_key_events -->
	<div
		class="min-h-[calc(100%-theme(spacing.10)-theme(spacing.2))] cursor-text px-12 pb-12 pt-4"
		onclick={(e) => {
			if (e.target === e.currentTarget && editor) {
				editor.commands.focus('end');
			}
		}}
	>
		<div bind:this={editorElement} class="min-h-full"></div>
	</div>
</div>

{#if slashMenuOpen}
	<SlashMenu
		x={slashMenuPos.x}
		y={slashMenuPos.y}
		onSelect={handleSlashCommand}
		onClose={() => (slashMenuOpen = false)}
	/>
{/if}

<style>
	.editor-scroll { scrollbar-width: none; -ms-overflow-style: none; }
	.editor-scroll::-webkit-scrollbar { display: none; }
	:global(.tiptap p.is-editor-empty:first-child::before) { color: #a3a3a3; content: attr(data-placeholder); float: left; height: 0; pointer-events: none; }
	:global(.dark .tiptap p.is-editor-empty:first-child::before) { color: rgba(200, 160, 80, 0.25); }
	:global(.tiptap) { min-height: 100%; cursor: text; }
	:global(.tiptap:focus) { outline: none; }
	:global(.tiptap h1) { font-family: 'Playfair Display', serif; font-size: 1.875rem; font-weight: 700; line-height: 1.2; margin-top: 1.5rem; margin-bottom: 0.75rem; }
	:global(.tiptap h2) { font-family: 'Playfair Display', serif; font-size: 1.5rem; font-weight: 600; line-height: 1.3; margin-top: 1.25rem; margin-bottom: 0.5rem; }
	:global(.tiptap h3) { font-family: 'Cormorant Garamond', serif; font-size: 1.25rem; font-weight: 600; line-height: 1.4; margin-top: 1rem; margin-bottom: 0.5rem; }
	:global(.tiptap p) { font-family: 'Cormorant Garamond', serif; font-size: 1.05rem; margin-bottom: 0.75rem; }
	:global(.tiptap ul, .tiptap ol) { padding-left: 1.5rem; margin-bottom: 0.75rem; font-family: 'Cormorant Garamond', serif; }
	:global(.tiptap ul) { list-style-type: disc; }
	:global(.tiptap ol) { list-style-type: decimal; }
	:global(.tiptap li) { margin-bottom: 0.25rem; }
	:global(.tiptap pre) { background: #f5f0e8; border-radius: 0.5rem; padding: 1rem; font-family: 'SF Mono', 'Fira Code', monospace; font-size: 0.875rem; margin-bottom: 0.75rem; overflow-x: auto; }
	:global(.dark .tiptap pre) { background: rgba(160, 130, 70, 0.06); }
	:global(.tiptap code) { background: #f5f0e8; border-radius: 0.25rem; padding: 0.125rem 0.375rem; font-family: 'SF Mono', 'Fira Code', monospace; font-size: 0.875em; }
	:global(.dark .tiptap code) { background: rgba(160, 130, 70, 0.08); }
	:global(.tiptap pre code) { background: none; padding: 0; border-radius: 0; }
	:global(.tiptap hr) { border: none; border-top: 1px solid #e5ddd0; margin: 1.5rem 0; }
	:global(.dark .tiptap hr) { border-top-color: rgba(160, 130, 70, 0.12); }
</style>
