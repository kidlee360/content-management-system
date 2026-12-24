"use client";
import React from 'react';
import { useEditor, EditorContent, } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import TextAlign from '@tiptap/extension-text-align';
import { LuImagePlus, LuBold, LuItalic, LuHeading1, LuHeading2, LuCode, LuLink, LuTrash2, LuAlignLeft, LuAlignCenter, LuAlignRight, LuPanelLeft, LuPanelRight, LuSquare, LuQuote, LuList, LuListOrdered } from 'react-icons/lu';
import { ResizableImage } from './resizableImage'; // adjust path

interface TiptapEditorProps {
  initialContent: string;
  onContentChange: (content: string) => void;
}

const TiptapEditor = ({ initialContent, onContentChange }: TiptapEditorProps) => {
  const editor = useEditor({ 
    extensions: [
      StarterKit,
      TextAlign.configure({ types: ['heading','paragraph'] }),
      ResizableImage.configure({
        inline: true,
      }),
    ],
    content: initialContent,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      onContentChange(editor.getHTML());
    },
  });

  if (!editor) return null;

  // Update the image upload to use the custom width
const handleImageUpload = () => {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "image/*";
  input.onchange = (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const url = event.target?.result as string;
        // default float is 'none' when inserting new images
        editor.chain().focus().setImage({ src: url, width: '300px', float: 'none' } as any).run();
      };
      reader.readAsDataURL(file);
    }
  };
  input.click();
};

const handleEditorChange = () => {
  const content = editor.getHTML();
  onContentChange(content);
};

  return (
    <div className="border border-rule bg-card">
      {/* 1. BUBBLE MENU - Appears on text selection */}
      <BubbleMenu 
        editor={editor} 
        //tippyOptions={{ duration: 100 }}
        className="flex items-center gap-1 p-1 bg-ink text-card shadow-lg"
      >
        <button type="button"
          aria-label="Bold" title="Bold"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`p-1.5 rounded hover:bg-walnut ${editor.isActive('bold') ? 'text-tobacco' : ''}`}
        >
          <LuBold size={16} />
        </button>
        <button type="button"
          aria-label="Italic" title="Italic"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`p-1.5 rounded hover:bg-walnut ${editor.isActive('italic') ? 'text-tobacco' : ''}`}
        >
          <LuItalic size={16} />
        </button>
        <button type="button"
          aria-label="Code" title="Code"
          onClick={() => editor.chain().focus().toggleCode().run()}
          className={`p-1.5 rounded hover:bg-walnut ${editor.isActive('code') ? 'text-tobacco' : ''}`}
        >
          <LuCode size={16} />
        </button>
         <button type="button"
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
          className={`p-1.5 rounded hover:bg-walnut ${editor.isActive('textAlign', { align: 'left' }) ? 'bg-walnut text-card' : 'hover:bg-paper-deep'}`}
          aria-label="Align text left" title="Align text left"
        >
          <LuAlignLeft size={16} />
        </button>
        <button type="button"
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
          className={`p-1.5 rounded hover:bg-walnut ${editor.isActive('textAlign', { align: 'center' }) ? 'bg-walnut text-card' : 'hover:bg-paper-deep'}`}
          aria-label="Center text" title="Center text"
        >
          <LuAlignCenter size={16} />
        </button>
        <button type="button"
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
          className={`p-1.5 rounded hover:bg-walnut ${editor.isActive('textAlign', { align: 'right' }) ? 'bg-walnut text-card' : 'hover:bg-paper-deep'}`}
          aria-label="Align text right" title="Align text right"
        >
          <LuAlignRight size={16} />
        </button>
        <div className="w-[1px] h-4 bg-card/40 mx-1" />
        <button type="button"
          aria-label="Add link" title="Add link"
          onClick={() => {
            const url = window.prompt('Link address');
            if (url) editor.chain().focus().setLink({ href: url }).run();
          }}
          className={`p-1.5 rounded hover:bg-walnut ${editor.isActive('link') ? 'text-tobacco' : ''}`}
        >
          <LuLink size={16} />
        </button>
        <button type="button"
          onClick={() => editor.chain().focus().updateAttributes('image', { float: 'left' }).run()}
          className={`p-1.5 rounded hover:bg-walnut ${editor.isActive('image', { float: 'left' }) ? 'bg-walnut text-card' : 'hover:bg-paper-deep'}`}
          aria-label="Image on the left, text wraps" title="Image on the left, text wraps"
        >
          <LuAlignLeft size={16} />
        </button>
        <button type="button"
          onClick={() => editor.chain().focus().updateAttributes('image', { float: 'center' }).run()}
          className={`p-1.5 rounded hover:bg-walnut ${editor.isActive('image', { float: 'center' }) ? 'bg-walnut text-card' : 'hover:bg-paper-deep'}`}
          aria-label="Image centered" title="Image centered"
        >
          <LuAlignCenter size={16} />
        </button>
        <button type="button"
          onClick={() => editor.chain().focus().updateAttributes('image', { float: 'right' }).run()}
          className={`p-1.5 rounded hover:bg-walnut ${editor.isActive('image', { float: 'right' }) ? 'bg-walnut text-card' : 'hover:bg-paper-deep'}`}
          aria-label="Image on the right, text wraps" title="Image on the right, text wraps"
        >
          <LuAlignRight size={16} />
        </button>
      </BubbleMenu>
      {/* TOOLBAR */}
      <div className="flex flex-wrap items-center gap-1 p-2 border-b border-rule bg-paper sticky top-0 z-10 text-walnut">
        <button type="button"
          aria-label="Bold" title="Bold"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`p-2 rounded ${editor.isActive('bold') ? 'bg-walnut text-card' : 'hover:bg-paper-deep'}`}
        >
          <LuBold size={18} />
        </button>
        <button type="button"
          aria-label="Italic" title="Italic"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`p-2 rounded ${editor.isActive('italic') ? 'bg-walnut text-card' : 'hover:bg-paper-deep'}`}
        >
          <LuItalic size={18} />
        </button>
        <button type="button"
          aria-label="Heading" title="Heading"
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          className={`p-2 rounded ${editor.isActive('heading', { level: 1 }) ? 'bg-walnut text-card' : 'hover:bg-paper-deep'}`}
        >
          <LuHeading1 size={18} />
        </button>
        <button type="button"
          aria-label="Subheading" title="Subheading"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={`p-2 rounded ${editor.isActive('heading', { level: 2 }) ? 'bg-walnut text-card' : 'hover:bg-paper-deep'}`}
        >
          <LuHeading2 size={18} />
        </button>

        <div className="w-[1px] h-6 bg-rule mx-1" />

        {/* Text alignment buttons */}
        <button type="button"
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
          className={`p-2 rounded ${editor.isActive('textAlign', { align: 'left' }) ? 'bg-walnut text-card' : 'hover:bg-paper-deep'}`}
          aria-label="Align text left" title="Align text left"
        >
          <LuAlignLeft size={18} />
        </button>
        <button type="button"
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
          className={`p-2 rounded ${editor.isActive('textAlign', { align: 'center' }) ? 'bg-walnut text-card' : 'hover:bg-paper-deep'}`}
          aria-label="Center text" title="Center text"
        >
          <LuAlignCenter size={18} />
        </button>
        <button type="button"
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
          className={`p-2 rounded ${editor.isActive('textAlign', { align: 'right' }) ? 'bg-walnut text-card' : 'hover:bg-paper-deep'}`}
          aria-label="Align text right" title="Align text right"
        >
          <LuAlignRight size={18} />
        </button>

        <div className="w-[1px] h-6 bg-rule mx-1" />
        <button type="button" onClick={() => editor.chain().focus().toggleBlockquote().run()} aria-label="Quote" title="Quote"
          className={`p-2 rounded ${editor.isActive('blockquote') ? 'bg-walnut text-card' : 'hover:bg-paper-deep'}`}>
          <LuQuote size={18} />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleBulletList().run()} aria-label="Bulleted list" title="Bulleted list"
          className={`p-2 rounded ${editor.isActive('bulletList') ? 'bg-walnut text-card' : 'hover:bg-paper-deep'}`}>
          <LuList size={18} />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleOrderedList().run()} aria-label="Numbered list" title="Numbered list"
          className={`p-2 rounded ${editor.isActive('orderedList') ? 'bg-walnut text-card' : 'hover:bg-paper-deep'}`}>
          <LuListOrdered size={18} />
        </button>
        <div className="w-[1px] h-6 bg-rule mx-1" />
        <button type="button" onClick={handleImageUpload} className="p-2 rounded hover:bg-paper-deep" aria-label="Insert image" title="Insert image">
          <LuImagePlus size={20} />
        </button>

        {/* Image float controls */}
        <button type="button"
          onClick={() => editor.chain().focus().updateAttributes('image', { float: 'left' }).run()}
          className={`p-2 rounded ${editor.isActive('image', { float: 'left' }) ? 'bg-walnut text-card' : 'hover:bg-paper-deep'}`}
          aria-label="Image on the left, text wraps" title="Image on the left, text wraps"
        >
          <LuPanelLeft size={18} />
        </button>
        <button type="button"
          onClick={() => editor.chain().focus().updateAttributes('image', { float: 'center' }).run()}
          className={`p-2 rounded ${editor.isActive('image', { float: 'center' }) ? 'bg-walnut text-card' : 'hover:bg-paper-deep'}`}
          aria-label="Image centered" title="Image centered"
        >
          <LuSquare size={18} />
        </button>
        <button type="button"
          onClick={() => editor.chain().focus().updateAttributes('image', { float: 'right' }).run()}
          className={`p-2 rounded ${editor.isActive('image', { float: 'right' }) ? 'bg-walnut text-card' : 'hover:bg-paper-deep'}`}
          aria-label="Image on the right, text wraps" title="Image on the right, text wraps"
        >
          <LuPanelRight size={18} />
        </button>
      </div>

      {/* EDITABLE AREA */}
      <EditorContent 
        editor={editor} 
        onChange = {handleEditorChange}
        className="post-body editor-body p-5 min-h-[360px] focus:outline-none"
      />

      {/* RESIZE & DELETE STYLES */}
      <style jsx global>{`
        .ProseMirror {
          min-height: 300px;
          outline: none;
        }
        .resizable-image {
          display: block;
          max-width: 100%;
          height: auto;
          margin: 1rem 0;
          cursor: pointer;
          transition: all 0.2s;
        }
        .resizable-image.ProseMirror-selectednode {
          outline: 3px solid #8B5E34;
        }
        /* Floats for images so text can wrap */
        .ProseMirror .float-left {
          float: left;
          margin-right: 1.5rem;
          margin-bottom: 1rem;
        }
        .ProseMirror .float-right {
          float: right;
          margin-left: 1.5rem;
          margin-bottom: 1rem;
        }
        .ProseMirror .mx-auto {
          display: block;
          margin-left: auto;
          margin-right: auto;
        }
        .editor-body p { display: flow-root; }
        /* Stop headlines from jumping up into the space next to small images */
        .editor-body h1, .editor-body h2, .editor-body h3 {
           clear: both;
          margin-top: 2rem;
        }
      `}</style>
    </div>
  );
};

export default TiptapEditor;