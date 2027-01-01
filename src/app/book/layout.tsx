import type { Metadata } from 'next';

export const metadata: Metadata = {
  title:       'Book an Appointment | Dietitian Prachi',
  description: 'Book a free discovery call or a consultation with Prachi Acharekar, HCPC Registered Dietitian.',
  alternates:  { canonical: '/book' },
};

export default function BookLayout({ children }: { children: React.ReactNode }) {
  return children;
}
