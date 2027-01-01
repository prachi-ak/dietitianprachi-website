import { v4 as uuidv4 } from 'uuid';
import { kv } from './redis';
import { SERVICE_DURATION, occupiedBlocks } from './schedule';

// needs_attention: paid, but the slot was no longer free when payment arrived
export type BookingStatus = 'awaiting_payment' | 'confirmed' | 'cancelled' | 'needs_attention';

export interface Booking {
  id: string;
  serviceId: string;
  serviceName: string;
  servicePrice: number;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  date: string;
  time: string;
  notes: string;
  status: BookingStatus;
  stripeSessionId?: string;
  paymentStatus: 'not_required' | 'pending' | 'paid';
  createdAt: string;
  meetUrl?: string;
  reminderSent?: boolean;
}

// Stripe checkout links last at least 30 minutes. The slot is held slightly
// longer, so it cannot be released while someone can still pay for it.
export const CHECKOUT_SECONDS    = 31 * 60;
export const UNPAID_HOLD_SECONDS = 40 * 60;
const CONFIRMED_HOLD_SECONDS     = 90 * 24 * 60 * 60;

const STATUSES: BookingStatus[] = ['awaiting_payment', 'confirmed', 'cancelled', 'needs_attention'];

// Stored records may predate input validation, so make them safe to display
function normalise(raw: unknown): Booking | null {
  if (!raw || typeof raw !== 'object') return null;
  const b = raw as Booking;
  if (typeof b.id !== 'string') return null;
  const text = (value: unknown) => (typeof value === 'string' ? value : '');
  return {
    ...b,
    serviceId:    text(b.serviceId),
    serviceName:  text(b.serviceName),
    servicePrice: Number(b.servicePrice) || 0,
    clientName:   text(b.clientName) || 'Unknown',
    clientEmail:  text(b.clientEmail),
    clientPhone:  text(b.clientPhone),
    date:         text(b.date),
    time:         text(b.time),
    notes:        text(b.notes),
    status:       STATUSES.includes(b.status) ? b.status : 'cancelled',
    createdAt:    Number.isNaN(Date.parse(b.createdAt)) ? new Date(0).toISOString() : b.createdAt,
  };
}

export async function createBooking(
  data: Omit<Booking, 'id' | 'createdAt' | 'status'>,
  id: string = uuidv4()
): Promise<Booking> {
  const booking: Booking = {
    ...data,
    id,
    status:    'awaiting_payment', // free bookings are confirmed straight after
    createdAt: new Date().toISOString(),
  };
  await kv.set(`booking:${booking.id}`, booking);
  await kv.lpush('booking:list', booking.id);
  return booking;
}

export async function getBookingById(id: string): Promise<Booking | undefined> {
  return normalise(await kv.get(`booking:${id}`)) ?? undefined;
}

export async function getBookingByStripeSession(sessionId: string): Promise<Booking | undefined> {
  const bookingId = await kv.get<string>(`stripe:${sessionId}`);
  if (!bookingId) return undefined;
  return getBookingById(bookingId);
}

export async function linkStripeSession(sessionId: string, bookingId: string): Promise<void> {
  await kv.set(`stripe:${sessionId}`, bookingId);
}

export async function updateBooking(
  id: string,
  updates: Partial<Booking>
): Promise<Booking | undefined> {
  const existing = await getBookingById(id);
  if (!existing) return undefined;
  const updated = { ...existing, ...updates };
  await kv.set(`booking:${id}`, updated);
  return updated;
}

export async function getAllBookings(): Promise<Booking[]> {
  const ids = await kv.lrange<string>('booking:list', 0, -1);
  if (!ids.length) return [];
  const records = await kv.mget<unknown[]>(...ids.map((id) => `booking:${id}`));
  return records
    .map(normalise)
    .filter((b): b is Booking => b !== null)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

// Whether a booking still takes up its slot. Unpaid ones stop doing so
// once their checkout can no longer be completed.
export function occupiesSlot(booking: Booking, now = Date.now()): boolean {
  if (booking.status === 'confirmed') return true;
  return booking.status === 'awaiting_payment'
    && now - Date.parse(booking.createdAt) < UNPAID_HOLD_SECONDS * 1000;
}

type Appointment = Pick<Booking, 'id' | 'serviceId' | 'date' | 'time'>;

function holdKeys(b: Appointment): string[] {
  return occupiedBlocks(b.time, SERVICE_DURATION[b.serviceId] ?? 60)
    .map((block) => `slot:${b.date}:${block}`);
}

export async function releaseSlot(booking: Appointment): Promise<void> {
  for (const key of holdKeys(booking)) {
    if ((await kv.get<string>(key)) === booking.id) await kv.del(key);
  }
}

// Claims every half-hour block of an appointment. Each claim is atomic, so when
// two people book at the same moment only one of them succeeds.
export async function holdSlot(booking: Appointment, confirmed = false): Promise<boolean> {
  const ex = confirmed ? CONFIRMED_HOLD_SECONDS : UNPAID_HOLD_SECONDS;
  for (const key of holdKeys(booking)) {
    if (await kv.set(key, booking.id, { nx: true, ex })) continue;
    if ((await kv.get<string>(key)) === booking.id) {
      await kv.expire(key, ex);
      continue;
    }
    await releaseSlot(booking);
    return false;
  }
  return true;
}
