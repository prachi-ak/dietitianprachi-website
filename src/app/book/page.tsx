import { Suspense } from 'react';
import { getContent, listServices } from '@/lib/content';
import BookingForm from './BookingForm';

export default async function BookPage() {
  const services = listServices(await getContent());

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-sage-50 flex items-center justify-center">
          <p className="font-sans text-sage-600">Loading...</p>
        </div>
      }
    >
      <BookingForm services={services} />
    </Suspense>
  );
}
