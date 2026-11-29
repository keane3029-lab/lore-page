'use client';

import { useMemo, useRef, useState } from 'react';
import { Bold, Italic, Heading2, Link2, ImageIcon, Pencil, Eye, Plus, Trash2, X } from 'lucide-react';
import { LoreArticle } from './LoreArticle';
import {
  isHttpUrl,
  markdownToSimple,
  simpleToMarkdown,
  toMarkdown,
  type LoreGalleryItem,
  type LoreInfoField,
  type LoreMode,
  type LorePageData,
} from '@/lib/loreParser';

type Props = { initial: LorePageData; existing: string[] };

const btn =
  'inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800';
const field =
  'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

export default function LoreEditor({ initial, existing }: Props) {
  const [mode, setMode] = useState<LoreMode>(initial.mode);
  const [body, setBody] = useState(initial.body);
  const [title, setTitle] = useState(initial.title);
  const [image, setImage] = useState(initial.infobox.image);
  const [fields, setFields] = useState<LoreInfoField[]>(initial.infobox.fields);
  const [gallery, setGallery] = useState<LoreGalleryItem[]>(initial.gallery);
  const [tab, setTab] = useState<'edit' | 'preview'>('edit');
  const [picOpen, setPicOpen] = useState(false);
  const areaRef = useRef<HTMLTextAreaElement>(null);

  const isSimple = mode === 'simple';
  const markdown = useMemo(() => toMarkdown(mode, body), [mode, body]);

  /* ---------- mode switching (content is converted, never dropped) ---------- */
  function switchMode(next: LoreMode) {
    if (next === mode) return;
    setBody(next === 'markdown' ? simpleToMarkdown(body) : markdownToSimple(body));
    setMode(next);
  }

  /* ---------- toolbar helpers ---------- */
  function wrap(before: string, after: string, fallback: string) {
    const el = areaRef.current;
    if (!el) return;
    const { selectionStart: s, selectionEnd: e, value } = el;
    const sel = value.slice(s, e) || fallback;
    setBody(value.slice(0, s) + before + sel + after + value.slice(e));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(s + before.length, s + before.length + sel.length);
    });
  }

  function insertHeading() {
    const el = areaRef.current;
    if (!el) return;
    const { selectionStart: s, value } = el;
    const lineStart = value.lastIndexOf('\n', s - 1) + 1;
    const prefix = isSimple ? '! ' : '## ';
    setBody(value.slice(0, lineStart) + prefix + value.slice(lineStart));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(s + prefix.length, s + prefix.length);
    });
  }

  function insertText(text: string) {
    const el = areaRef.current;
    if (!el) return;
    const { selectionStart: s, selectionEnd: e, value } = el;
    setBody(value.slice(0, s) + text + value.slice(e));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(s + text.length, s + text.length);
    });
  }

  function insertPicture(url: string, caption: string) {
    insertText(isSimple ? `\n[img: ${url}${caption ? ` | ${caption}` : ''}]\n` : `\n![${caption}](${url})\n`);
    setPicOpen(false);
  }

  /* ---------- infobox + gallery ---------- */
  const updateField = (i: number, patch: Partial<LoreInfoField>) =>
    setFields(fields.map((f, idx) => (idx === i ? { ...f, ...patch } : f)));
  const removeField = (i: number) => setFields(fields.filter((_, idx) => idx !== i));
  const updateGallery = (i: number, patch: Partial<LoreGalleryItem>) =>
    setGallery(gallery.map((g, idx) => (idx === i ? { ...g, ...patch } : g)));
  const removeGallery = (i: number) => setGallery(gallery.filter((_, idx) => idx !== i));

  return (
    <div className="space-y-4">
      {/* top bar: mode switcher + mobile tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex overflow-hidden rounded-md border border-slate-300 dark:border-slate-700">
          {(['simple', 'markdown'] as LoreMode[]).map((m) => (
            <button
              key={m}
              onClick={() => switchMode(m)}
              className={`px-3 py-1.5 text-sm font-medium ${
                mode === m
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'bg-white text-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {m === 'simple' ? 'Simple' : 'Markdown'}
            </button>
          ))}
        </div>

        <div className="flex gap-2 md:hidden">
          <button onClick={() => setTab('edit')} className={`${btn} ${tab === 'edit' ? 'ring-2 ring-sky-500' : ''}`}>
            <Pencil size={14} /> Edit
          </button>
          <button onClick={() => setTab('preview')} className={`${btn} ${tab === 'preview' ? 'ring-2 ring-sky-500' : ''}`}>
            <Eye size={14} /> Preview
          </button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* ---------- editor pane ---------- */}
        <div className={`${tab === 'edit' ? 'block' : 'hidden'} space-y-4 md:block`}>
          <div className="flex flex-wrap gap-2">
            <button className={btn} onClick={() => (isSimple ? wrap('-', '-', 'bold') : wrap('**', '**', 'bold'))}>
              <Bold size={14} /> Bold
            </button>
            <button className={btn} onClick={() => (isSimple ? wrap('_', '_', 'italic') : wrap('*', '*', 'italic'))}>
              <Italic size={14} /> Italic
            </button>
            <button className={btn} onClick={insertHeading}>
              <Heading2 size={14} /> Heading
            </button>
            <button className={btn} onClick={() => (isSimple ? wrap('[', ']', 'Page Name') : wrap('[[', ']]', 'Page Name'))}>
              <Link2 size={14} /> Link Page
            </button>
            <button className={btn} onClick={() => setPicOpen(true)}>
              <ImageIcon size={14} /> Add Picture
            </button>
          </div>

          <textarea
            ref={areaRef}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={16}
            spellCheck
            placeholder={isSimple ? 'Write in Simple Mode: -bold-, _italic_, ! Heading, [Page Link]' : 'Write in Markdown: **bold**, *italic*, ## Heading, [[Page Link]]'}
            className={`${field} min-h-[320px] font-mono leading-6`}
          />

          {/* infobox editor */}
          <fieldset className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <legend className="px-1 text-sm font-semibold">Infobox</legend>
            <input className={field} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Page title" />
            <input
              className={field}
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="Portrait image URL (https://...)"
            />
            {fields.map((f, i) => (
              <div key={i} className="flex gap-2">
                <input className={field} value={f.key} onChange={(e) => updateField(i, { key: e.target.value })} placeholder="Label" />
                <input className={field} value={f.value} onChange={(e) => updateField(i, { value: e.target.value })} placeholder="Value" />
                <button onClick={() => removeField(i)} className={btn} aria-label="Remove field">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            <button onClick={() => setFields([...fields, { key: '', value: '' }])} className={btn}>
              <Plus size={14} /> Add field
            </button>
          </fieldset>

          {/* gallery manager */}
          <fieldset className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <legend className="px-1 text-sm font-semibold">Gallery</legend>
            {gallery.map((g, i) => (
              <div key={i} className="flex gap-2">
                <input className={field} value={g.url} onChange={(e) => updateGallery(i, { url: e.target.value })} placeholder="Image URL" />
                <input className={field} value={g.caption} onChange={(e) => updateGallery(i, { caption: e.target.value })} placeholder="Caption" />
                <button onClick={() => removeGallery(i)} className={btn} aria-label="Remove image">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            <button onClick={() => setGallery([...gallery, { url: '', caption: '' }])} className={btn}>
              <Plus size={14} /> Add gallery image
            </button>
          </fieldset>
        </div>

        {/* ---------- live preview pane ---------- */}
        <div className={`${tab === 'preview' ? 'block' : 'hidden'} md:block`}>
          <div className="max-h-[85vh] overflow-y-auto rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
            <LoreArticle
              world={initial.world}
              title={title}
              markdown={markdown}
              infobox={{ image, fields }}
              gallery={gallery}
              existing={existing}
            />
          </div>
        </div>
      </div>

      {picOpen && <PictureModal onInsert={insertPicture} onClose={() => setPicOpen(false)} />}
    </div>
  );
}

function PictureModal({
  onInsert,
  onClose,
}: {
  onInsert: (url: string, caption: string) => void;
  onClose: () => void;
}) {
  const [url, setUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [error, setError] = useState('');

  function submit() {
    const clean = url.trim();
    if (!isHttpUrl(clean)) {
      setError('Paste a full https:// image link.');
      return;
    }
    onInsert(clean, caption.trim());
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-md space-y-3 rounded-xl bg-white p-5 shadow-xl dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Add picture</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-900 dark:hover:text-slate-100" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <input className={field} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com/image.jpg" autoFocus />
        <input className={field} value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Optional caption" />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className={btn}>Cancel</button>
          <button onClick={submit} className="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white dark:bg-slate-100 dark:text-slate-900">
            Insert
          </button>
        </div>
      </div>
    </div>
  );
}
