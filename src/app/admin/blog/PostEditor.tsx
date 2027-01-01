'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { HELP, INPUT, LABEL } from '../styles';
import { useUnsavedWarning } from '../useUnsavedWarning';
import { deletePost, savePost, type PostInput } from './actions';
import RichTextEditor from './RichTextEditor';

const OFFLINE = { ok: false as const, error: 'Could not reach the website. Check your connection and try again.' };

function savedMessage(status: PostInput['status']) {
  return {
    ok:   true,
    text: status === 'draft'
      ? 'Saved as a draft. Visitors cannot see it.'
      : 'Published. The website will update in a few seconds.',
  };
}

interface Props {
  initial:    PostInput;
  today:      string;
  justSaved?: boolean; // arriving here from the first save of a new article
}

export default function PostEditor({ initial, today, justSaved }: Props) {
  const router = useRouter();
  const [post,    setPost]    = useState<PostInput>(initial);
  const [unsaved, setUnsaved] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(
    justSaved ? savedMessage(initial.status) : null
  );
  const [pending, startTransition] = useTransition();
  useUnsavedWarning(unsaved);

  const published = post.status === 'published';

  function update(changes: Partial<PostInput>) {
    setPost((prev) => ({ ...prev, ...changes }));
    setUnsaved(true);
    setMessage(null);
  }

  function save(status: PostInput['status']) {
    setMessage(null);
    startTransition(async () => {
      const result = await savePost({ ...post, status }).catch(() => OFFLINE);
      if (!result.ok) {
        setMessage({ ok: false, text: result.error });
        return;
      }
      setUnsaved(false);
      if (post.slug === null) {
        // A new article now has its own address, so carry on editing there
        startTransition(() => router.replace(`/admin/blog/${result.post.slug}?saved=1`));
        return;
      }
      // The editor keeps its own text, so only the other fields are refreshed
      setPost((prev) => ({ ...result.post, content: prev.content }));
      setMessage(savedMessage(status));
    });
  }

  function remove() {
    if (!post.slug || !window.confirm('Delete this article for good? This cannot be undone.')) return;
    startTransition(async () => {
      const result = await deletePost(post.slug!).catch(() => OFFLINE);
      if (!result.ok) {
        setMessage({ ok: false, text: result.error });
        return;
      }
      setUnsaved(false);
      router.push('/admin/blog');
      router.refresh();
    });
  }

  return (
    <div>
      <fieldset disabled={pending} className="bg-white border border-sage-100 rounded-lg p-6 md:p-8 space-y-6">
        <div>
          <label htmlFor="title" className={LABEL}>Title</label>
          <input id="title" type="text" maxLength={150} value={post.title} onChange={(e) => update({ title: e.target.value })} className={INPUT} />
          {post.slug && <p className="font-sans text-xs text-sage-600 mt-1.5">Web address: /blog/{post.slug}</p>}
        </div>
        <div>
          <label htmlFor="date" className={LABEL}>Date shown on the article</label>
          <input id="date" type="date" max={today} value={post.date} onChange={(e) => update({ date: e.target.value })} className={`${INPUT} max-w-48`} />
        </div>
        <div>
          <label htmlFor="excerpt" className={LABEL}>Summary</label>
          <p id="excerpt-help" className={HELP}>Shown in the list of articles and in search results. Leave empty to use the start of the article.</p>
          <textarea id="excerpt" aria-describedby="excerpt-help" rows={3} maxLength={400} value={post.excerpt} onChange={(e) => update({ excerpt: e.target.value })} className={INPUT} />
        </div>
        <div>
          <p id="article-label" className={LABEL}>Article</p>
          <RichTextEditor initial={initial.content} labelledBy="article-label" disabled={pending} onChange={(content) => update({ content })} />
        </div>
      </fieldset>

      <div className="sticky bottom-0 z-20 bg-sage-50 border-t border-sage-100 py-4 mt-6 flex flex-wrap items-center gap-4">
        <button type="button" disabled={pending || (published && !unsaved)} onClick={() => save('published')} className="btn-primary py-2.5 disabled:opacity-50">
          {pending ? 'Saving...' : published ? 'Save changes' : 'Publish'}
        </button>
        <button type="button" disabled={pending || (!published && !unsaved)} onClick={() => save('draft')} className="btn-outline py-2.5 disabled:opacity-50">
          {published ? 'Unpublish' : 'Save draft'}
        </button>
        {published && (
          <a href={`/blog/${post.slug}`} target="_blank" className="font-sans text-sm text-sage-600 hover:text-sage-800">View on website</a>
        )}
        {post.slug && (
          <button type="button" disabled={pending} onClick={remove} className="font-sans text-sm text-red-700 hover:text-red-900 ml-auto">
            Delete article
          </button>
        )}
        {message && (
          <p role={message.ok ? 'status' : 'alert'} className={`font-sans text-sm basis-full ${message.ok ? 'text-sage-700' : 'text-red-700'}`}>
            {message.text}
          </p>
        )}
      </div>
    </div>
  );
}
