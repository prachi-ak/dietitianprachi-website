import { NextRequest } from 'next/server';
import { createBooking, updateBooking, type Booking } from '@/lib/bookings';
import { MONDAY } from './time';

export async function addBooking(changes: Partial<Booking> = {}): Promise<Booking> {
  const booking = await createBooking({
    serviceId:     'general-initial',
    serviceName:   'Initial Consultation',
    servicePrice:  120,
    clientName:    'Jane Doe',
    clientEmail:   'jane@example.test',
    clientPhone:   '',
    date:          MONDAY,
    time:          '09:00',
    notes:         '',
    paymentStatus: 'pending',
  }, changes.id);
  return (await updateBooking(booking.id, changes))!;
}

export function post(body: unknown, headers: Record<string, string> = {}): NextRequest {
  return new NextRequest('https://site.test/api', {
    method: 'POST',
    headers,
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}
