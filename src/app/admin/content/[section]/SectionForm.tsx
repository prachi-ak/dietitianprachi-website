'use client';

import { useId, useState, useTransition } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { emptyValues, type Field, type Fields } from '@/lib/contentSchema';
import { HELP, INPUT, LABEL } from '../../styles';
import { useUnsavedWarning } from '../../useUnsavedWarning';
import { restoreSection, saveSection, type SaveResult } from '../actions';

type Values = Record<string, unknown>;

interface Props { section: string; fields: Fields; initial: Values; path: string }

export default function SectionForm({ section, fields, initial, path }: Props) {
  const [values,  setValues]  = useState<Values>(initial);
  const [unsaved, setUnsaved] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  useUnsavedWarning(unsaved);

  function run(action: () => Promise<SaveResult>, success: string) {
    setMessage(null);
    startTransition(async () => {
      const result = await action().catch(() => ({
        ok: false as const, error: 'Could not reach the website. Check your connection and try again.',
      }));
      if (result.ok) {
        setValues(result.value);
        setUnsaved(false);
      }
      setMessage({ ok: result.ok, text: result.ok ? success : result.error });
    });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run(() => saveSection(section, values), 'Saved. The website will update in a few seconds.');
      }}
    >
      {/* Locked while saving, so nothing typed in the meantime is lost */}
      <fieldset disabled={pending} className="bg-white border border-sage-100 rounded-lg p-6 md:p-8">
        <FieldList
          fields={fields}
          values={values}
          onChange={(next) => { setValues(next); setUnsaved(true); setMessage(null); }}
        />
      </fieldset>

      <div className="sticky bottom-0 z-20 bg-sage-50 border-t border-sage-100 py-4 mt-6 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending || !unsaved} className="btn-primary py-2.5 disabled:opacity-50">
          {pending ? 'Saving...' : 'Save changes'}
        </button>
        <a href={path} target="_blank" className="font-sans text-sm text-sage-600 hover:text-sage-800">View on website</a>
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            if (window.confirm('Replace everything in this section with the original text? Your edits to this section will be lost.')) {
              run(() => restoreSection(section), 'The original text is back. The website will update in a few seconds.');
            }
          }}
          className="font-sans text-sm text-sage-600 hover:text-sage-800"
        >
          Restore original text
        </button>
        {message && (
          <p role={message.ok ? 'status' : 'alert'} className={`font-sans text-sm basis-full ${message.ok ? 'text-sage-700' : 'text-red-700'}`}>
            {message.text}
          </p>
        )}
      </div>
    </form>
  );
}

function FieldList({ fields, values, onChange }: { fields: Fields; values: Values; onChange: (next: Values) => void }) {
  return (
    <div className="space-y-6">
      {Object.entries(fields).map(([key, field]) => (
        <FieldInput key={key} field={field} value={values[key]} onChange={(next) => onChange({ ...values, [key]: next })} />
      ))}
    </div>
  );
}

function FieldInput({ field, value, onChange }: { field: Field; value: unknown; onChange: (next: unknown) => void }) {
  const id = useId();

  if (field.type === 'group') {
    return (
      <fieldset className="border border-sage-200 rounded-lg p-5">
        <legend className="font-serif text-sage-800 text-lg px-2">{field.label}</legend>
        <FieldList fields={field.fields} values={(value ?? {}) as Values} onChange={onChange} />
      </fieldset>
    );
  }
  if (field.type === 'items') {
    return <ItemsInput field={field} items={(value ?? []) as Values[]} onChange={onChange} />;
  }

  const help  = field.help ? `${id}-help` : undefined;
  const props = { id, 'aria-describedby': help, className: INPUT };
  const text  = String(value ?? '');

  return (
    <div>
      <label htmlFor={id} className={LABEL}>{field.label}</label>
      {field.help && <p id={help} className={HELP}>{field.help}</p>}
      {field.type === 'lines' ? (
        <textarea
          {...props}
          rows={Math.max(3, (value as string[]).length + 1)}
          value={(value as string[]).join('\n')}
          onChange={(e) => onChange(e.target.value.split('\n'))}
        />
      ) : field.type === 'textarea' ? (
        <textarea
          {...props}
          rows={Math.min(16, Math.max(3, Math.ceil(text.length / 90) + 1))}
          maxLength={field.max}
          value={text}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : field.type === 'price' ? (
        <input
          {...props}
          className={`${INPUT} max-w-32`}
          type="number"
          min={1}
          max={2000}
          step={1}
          required
          value={text}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          {...props}
          type={field.type}
          maxLength={field.type === 'text' ? field.max : 300}
          value={text}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
}

const ICON_BUTTON = 'p-1.5 rounded text-sage-600 hover:bg-sage-50 hover:text-sage-800 disabled:opacity-30';

function ItemsInput({ field, items, onChange }: {
  field: Extract<Field, { type: 'items' }>;
  items: Values[];
  onChange: (next: Values[]) => void;
}) {
  const fixed = field.min === field.max;

  function move(from: number, to: number) {
    const next = [...items];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  }

  return (
    <div>
      <p className={LABEL}>{field.label}</p>
      {field.help && <p className={HELP}>{field.help}</p>}
      <div className="space-y-4 mt-2">
        {items.map((item, i) => {
          const name = `${field.itemName} ${i + 1}`;
          return (
            <fieldset key={i} className="border border-sage-200 rounded-lg p-5">
              <legend className="sr-only">{name}</legend>
              <div className="flex items-center justify-between mb-4">
                <p aria-hidden="true" className="font-serif text-sage-800">{name}</p>
                {!fixed && (
                  <div className="flex gap-1">
                    <button type="button" aria-label={`Move ${name} up`} disabled={i === 0} onClick={() => move(i, i - 1)} className={ICON_BUTTON}>
                      <ArrowUp size={16} />
                    </button>
                    <button type="button" aria-label={`Move ${name} down`} disabled={i === items.length - 1} onClick={() => move(i, i + 1)} className={ICON_BUTTON}>
                      <ArrowDown size={16} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${name}`}
                      disabled={items.length <= field.min}
                      onClick={() => {
                        if (window.confirm(`Remove ${name}?`)) onChange(items.filter((_, j) => j !== i));
                      }}
                      className={ICON_BUTTON}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}
              </div>
              <FieldList
                fields={field.fields}
                values={item}
                onChange={(next) => onChange(items.map((old, j) => (j === i ? next : old)))}
              />
            </fieldset>
          );
        })}
      </div>
      {!fixed && items.length < field.max && (
        <button
          type="button"
          onClick={() => onChange([...items, emptyValues(field.fields)])}
          className="btn-outline py-2 px-4 mt-4 inline-flex items-center gap-2"
        >
          <Plus size={15} /> Add {field.itemName.toLowerCase()}
        </button>
      )}
    </div>
  );
}
