'use server';

import { isSignedIn } from '@/lib/adminAuth';
import { resetSection, storeSection } from '@/lib/content';
import { contentSections, isSectionKey } from '@/lib/contentSchema';
import { ContentError, cleanFields } from '@/lib/contentValidation';
import { publishChanges } from '@/lib/publish';
import { defaultContent } from '@/data/content';

export type SaveResult =
  | { ok: true; value: Record<string, unknown> }
  | { ok: false; error: string };

const SIGNED_OUT = 'You have been signed out. Sign in again in another tab, then come back here and save: your changes are still on this page.';
const FAILED     = 'Your changes could not be saved. Please try again in a moment.';

export async function saveSection(section: string, value: unknown): Promise<SaveResult> {
  if (!(await isSignedIn())) return { ok: false, error: SIGNED_OUT };
  if (!isSectionKey(section)) return { ok: false, error: FAILED };
  try {
    const cleaned = cleanFields(contentSections[section].fields, value);
    await storeSection(section, cleaned);
    publishChanges();
    return { ok: true, value: cleaned };
  } catch (err) {
    if (err instanceof ContentError) return { ok: false, error: err.message };
    console.error(`Could not save section ${section}:`, err);
    return { ok: false, error: FAILED };
  }
}

export async function restoreSection(section: string): Promise<SaveResult> {
  if (!(await isSignedIn())) return { ok: false, error: SIGNED_OUT };
  if (!isSectionKey(section)) return { ok: false, error: FAILED };
  try {
    await resetSection(section);
    publishChanges();
    return { ok: true, value: defaultContent[section] };
  } catch (err) {
    console.error(`Could not restore section ${section}:`, err);
    return { ok: false, error: FAILED };
  }
}
