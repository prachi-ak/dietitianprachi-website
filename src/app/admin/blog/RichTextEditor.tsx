'use client';

import { useEffect, type ReactNode } from 'react';
import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Bold, Italic, Link2, List, ListOrdered, Quote, Redo2, Undo2 } from 'lucide-react';
import { ARTICLE_STYLES } from '@/components/articleStyles';

interface Props {
  initial:    string;
  labelledBy: string;
  disabled:   boolean;
  onChange:   (html: string) => void;
}

// Offers only the formatting that sanitizeArticle() keeps
export default function RichTextEditor({ initial, labelledBy, disabled, onChange }: Props) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        code: false, codeBlock: false, strike: false, horizontalRule: false,
        link: { openOnClick: false, defaultProtocol: 'https', protocols: ['mailto'] },
      }),
    ],
    content: initial,
    immediatelyRender: false, // the page is first rendered on the server
    editorProps: {
      attributes: {
        role: 'textbox', 'aria-multiline': 'true', 'aria-labelledby': labelledBy,
        class: `${ARTICLE_STYLES} min-h-80 px-5 py-4 focus:outline-none`,
      },
    },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  useEffect(() => { editor?.setEditable(!disabled, false); }, [editor, disabled]);

  return (
    <div className="min-h-80 border border-sage-200 rounded focus-within:border-sage-400 transition-colors">
      {editor && <Toolbar editor={editor} />}
      <EditorContent editor={editor} />
    </div>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  const active = useEditorState({
    editor,
    selector: ({ editor }) => ({
      h2: editor.isActive('heading', { level: 2 }),
      h3: editor.isActive('heading', { level: 3 }),
      bold: editor.isActive('bold'), italic: editor.isActive('italic'),
      bullets: editor.isActive('bulletList'), numbers: editor.isActive('orderedList'),
      quote: editor.isActive('blockquote'), link: editor.isActive('link'),
      canUndo: editor.can().undo(), canRedo: editor.can().redo(),
    }),
  });

  const edit = () => editor.chain().focus();

  function setLink() {
    const current = editor.getAttributes('link').href ?? '';
    const answer  = window.prompt('Web address for this link (leave empty to remove the link):', current);
    if (answer === null) return;
    const url = answer.trim();
    if (!url) {
      edit().extendMarkRange('link').unsetLink().run();
      return;
    }
    const href = /^(https?:\/\/|mailto:)/i.test(url) ? url : `https://${url}`;
    // With nothing selected, insert the address itself as the link text
    if (editor.state.selection.empty && !active.link) {
      edit().insertContent({ type: 'text', text: url, marks: [{ type: 'link', attrs: { href } }] }).run();
    } else {
      edit().extendMarkRange('link').setLink({ href }).run();
    }
  }

  return (
    <div role="toolbar" aria-label="Formatting" className="sticky top-0 z-10 bg-white flex flex-wrap gap-1 border-b border-sage-100 p-2 rounded-t">
      <Tool label="Heading"       on={active.h2}      run={() => edit().toggleHeading({ level: 2 }).run()}>Heading</Tool>
      <Tool label="Subheading"    on={active.h3}      run={() => edit().toggleHeading({ level: 3 }).run()}>Subheading</Tool>
      <Tool label="Bold"          on={active.bold}    run={() => edit().toggleBold().run()}><Bold size={16} /></Tool>
      <Tool label="Italic"        on={active.italic}  run={() => edit().toggleItalic().run()}><Italic size={16} /></Tool>
      <Tool label="Bullet list"   on={active.bullets} run={() => edit().toggleBulletList().run()}><List size={16} /></Tool>
      <Tool label="Numbered list" on={active.numbers} run={() => edit().toggleOrderedList().run()}><ListOrdered size={16} /></Tool>
      <Tool label="Quote"         on={active.quote}   run={() => edit().toggleBlockquote().run()}><Quote size={16} /></Tool>
      <Tool label="Link"          on={active.link}    run={setLink}><Link2 size={16} /></Tool>
      <Tool label="Undo" disabled={!active.canUndo}   run={() => edit().undo().run()}><Undo2 size={16} /></Tool>
      <Tool label="Redo" disabled={!active.canRedo}   run={() => edit().redo().run()}><Redo2 size={16} /></Tool>
    </div>
  );
}

function Tool({ label, on, disabled, run, children }: {
  label: string; on?: boolean; disabled?: boolean; run: () => void; children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={on}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()} // keep the cursor in the article
      onClick={run}
      className={`h-8 px-2.5 rounded font-sans text-sm disabled:opacity-30 ${
        on ? 'bg-sage-600 text-white' : 'text-sage-700 hover:bg-sage-50'
      }`}
    >
      {children}
    </button>
  );
}
