import type { SectionKey } from '@/data/content';

// Describes what can be edited. The admin forms are generated from this, and
// the server validates against it, so a new field only needs adding here and in
// src/data/content.ts.

interface Base { label: string; help?: string }
export type Field =
  | (Base & { type: 'text' | 'textarea'; max: number })
  | (Base & { type: 'email' | 'url' })
  | (Base & { type: 'price' })
  | (Base & { type: 'lines'; optional?: boolean })                                  // list of short texts
  | (Base & { type: 'items'; itemName: string; min: number; max: number; fields: Fields }) // repeating block
  | (Base & { type: 'group'; fields: Fields });
export type Fields = Record<string, Field>;

const text     = (label: string, max = 120, help?: string): Field => ({ type: 'text', label, max, help });
const textarea = (label: string, max = 600, help?: string): Field => ({ type: 'textarea', label, max, help });
const lines    = (label: string, optional = false): Field => ({ type: 'lines', label, optional, help: 'One per line.' });

const PARAGRAPHS = 'Leave a blank line to start a new paragraph.';
const MAX_LINES  = 20;
const LINE_CHARS = 200;

function service(label: string, extra: Fields = {}, hasPrice = true): Field {
  return {
    type: 'group',
    label,
    fields: {
      name: text('Name', 80),
      ...(hasPrice ? { price: { type: 'price', label: 'Price (£)', help: 'Whole pounds. This is what clients are charged.' } as Field } : {}),
      description: textarea('Description', 500),
      features:    lines('What is included'),
      ...extra,
    },
  };
}

interface Section { title: string; description: string; path: string; fields: Fields }

export const contentSections: Record<SectionKey, Section> = {
  hero: {
    title: 'Top of the home page', description: 'The first thing visitors see.', path: '/',
    fields: {
      label:      text('Small text above the heading'),
      tagline:    text('Tagline', 160),
      intro:      textarea('Introduction'),
      highlights: lines('Highlights with ticks'),
    },
  },
  about: {
    title: 'About you', description: 'Your biography, experience and why clients choose you.', path: '/#about',
    fields: {
      name:              text('Name', 80),
      role:              text('Professional title'),
      summary:           text('Short summary', 160),
      bio:               textarea('Biography', 4000, PARAGRAPHS),
      experienceHeading: text('Experience heading'),
      experience:        textarea('Experience', 4000, PARAGRAPHS),
      whyChoose:         lines('Why clients choose to work with you'),
    },
  },
  approach: {
    title: 'Your approach', description: 'Your philosophy and the Integrative Health Blueprint.', path: '/#about',
    fields: {
      heading:          text('Heading'),
      intro:            textarea('Your approach', 2000, PARAGRAPHS),
      blueprintHeading: text('Blueprint heading'),
      blueprintIntro:   textarea('About the blueprint', 2000, PARAGRAPHS),
      pillars: {
        type: 'items', label: 'The five pillars', itemName: 'Pillar', min: 5, max: 5,
        help: 'Each pillar keeps its own icon, so the number and order are fixed.',
        fields: { title: text('Title', 60), desc: textarea('Description', 300) },
      },
      closing: textarea('Closing statement'),
    },
  },
  conditions: {
    title: 'Conditions you support', description: 'The list of conditions on the home page.', path: '/#about',
    fields: {
      items: {
        type: 'items', label: 'Conditions', itemName: 'Category', min: 1, max: 15,
        fields: { category: text('Category', 80), items: lines('Conditions in this category (optional)', true) },
      },
    },
  },
  howItWorks: {
    title: 'How it works', description: 'The three steps to booking.', path: '/',
    fields: {
      steps: {
        type: 'items', label: 'Steps', itemName: 'Step', min: 3, max: 3,
        fields: { title: text('Title', 60), desc: textarea('Description', 300) },
      },
    },
  },
  services: {
    title: 'Services and prices', description: 'Consultation descriptions, what is included, and prices.', path: '/#services',
    fields: {
      intro:               textarea('Introduction', 400),
      'discovery-call':    service('Free discovery call (15 minutes)', {}, false),
      'general-initial':   service('Nutrition & lifestyle: initial (60 minutes)', { conditions: lines('Conditions supported') }),
      'general-followup':  service('Nutrition & lifestyle: follow-up (30 minutes)'),
      'oncology-initial':  service('Oncology: initial (75 minutes)'),
      'oncology-followup': service('Oncology: follow-up (45 minutes)'),
    },
  },
  programme: {
    title: '3-month programme', description: 'The Integrative Health Blueprint Programme.', path: '/#services',
    fields: {
      title:     text('Title'),
      subtitle:  text('Subtitle', 160),
      intro:     textarea('Introduction', 4000, PARAGRAPHS),
      included:  lines('What is included'),
      pillars:   lines('Pillars of health'),
      idealFor:  lines('This programme is ideal for individuals who...'),
      nextSteps: textarea('How to get started', 2000, PARAGRAPHS),
    },
  },
  testimonials: {
    title: 'Testimonials', description: 'What clients say about you.', path: '/#testimonials',
    fields: {
      items: {
        type: 'items', label: 'Testimonials', itemName: 'Testimonial', min: 1, max: 20,
        fields: {
          quote:  textarea('Quote', 1000, 'Quotation marks are added for you. Use the client’s own words, with their permission.'),
          client: text('Who said it', 80, 'For example: Metabolic health client'),
        },
      },
    },
  },
  faqs: {
    title: 'Questions and answers', description: 'The FAQ section.', path: '/#faq',
    fields: {
      items: {
        type: 'items', label: 'Questions', itemName: 'Question', min: 1, max: 30,
        fields: { question: text('Question', 200), answer: textarea('Answer', 2000) },
      },
    },
  },
  contact: {
    title: 'Contact details and footer', description: 'Your email, social media and the text at the bottom of every page.', path: '/#contact',
    fields: {
      intro:             textarea('Introduction'),
      email:             { type: 'email', label: 'Email address shown on the website', help: 'Booking notifications go to a separate address that your developer sets.' },
      linkedinUrl:       { type: 'url', label: 'LinkedIn link' },
      linkedinName:      text('LinkedIn name', 80),
      instagramUrl:      { type: 'url', label: 'Instagram link' },
      instagramHandle:   text('Instagram name', 80),
      footerText:        textarea('Footer description', 300),
      footerMemberships: text('Footer memberships', 160),
    },
  },
};

export function isSectionKey(key: string): key is SectionKey {
  return Object.hasOwn(contentSections, key);
}

// A new, empty value for a field (used when adding an item)
export function emptyValue(field: Field): unknown {
  switch (field.type) {
    case 'lines':
    case 'items': return [];
    case 'group': return emptyValues(field.fields);
    case 'price': return 0;
    default:      return '';
  }
}

export function emptyValues(fields: Fields): Record<string, unknown> {
  return Object.fromEntries(Object.entries(fields).map(([key, field]) => [key, emptyValue(field)]));
}

export const LINE_LIMITS = { count: MAX_LINES, chars: LINE_CHARS };
