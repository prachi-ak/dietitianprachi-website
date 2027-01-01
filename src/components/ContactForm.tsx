'use client';

import { useState, type FormEvent } from 'react';

const FIELD =
  'w-full border border-sage-200 rounded px-4 py-2.5 text-sm font-sans text-sage-800 bg-white focus:outline-none focus:border-sage-400 transition-colors';
const LABEL = 'font-sans text-xs text-sage-600 uppercase tracking-widest block mb-1.5';

export default function ContactForm({ email }: { email: string }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error,  setError]  = useState('');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    setStatus('sending');
    setError('');
    try {
      const res  = await fetch('/api/contact', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(fields),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setStatus('sent');
    } catch (err) {
      setError((err instanceof Error && err.message) || 'Your message could not be sent.');
      setStatus('idle');
    }
  }

  if (status === 'sent') {
    return (
      <p role="status" className="font-sans text-sage-700 text-base leading-relaxed">
        Thank you, your message has been sent. Prachi aims to respond within one business day.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <label htmlFor="contact-name" className={LABEL}>Name</label>
        <input id="contact-name" type="text" name="name" autoComplete="name" maxLength={100} required className={FIELD} />
      </div>
      <div>
        <label htmlFor="contact-email" className={LABEL}>Email</label>
        <input id="contact-email" type="email" name="email" autoComplete="email" maxLength={254} required className={FIELD} />
      </div>
      <div>
        <label htmlFor="contact-message" className={LABEL}>Message</label>
        <textarea id="contact-message" name="message" rows={4} maxLength={5000} required className={`${FIELD} resize-none`} />
      </div>
      {/* Spam trap: hidden from people, filled in by bots */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {error && (
        <p role="alert" className="font-sans text-sm text-red-700">
          {error} You can also email {email}.
        </p>
      )}
      <button
        type="submit"
        disabled={status === 'sending'}
        className="btn-primary w-full text-center disabled:opacity-60 disabled:cursor-wait"
      >
        {status === 'sending' ? 'Sending...' : 'Send Message'}
      </button>
    </form>
  );
}
