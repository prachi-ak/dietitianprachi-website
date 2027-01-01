import { describe, expect, it, vi } from 'vitest';
import { UNPAID_HOLD_SECONDS, getAllBookings, holdSlot, occupiesSlot, releaseSlot } from '@/lib/bookings';
import { addBooking } from './helpers/bookings';
import { fakeRedis } from './helpers/fakeRedis';
import { MONDAY } from './helpers/time';

const appointment = (id: string, time: string, serviceId = 'general-initial') => ({ id, serviceId, date: MONDAY, time });

describe('holdSlot', () => {
  it('gives a time to only one of several people booking at once', async () => {
    const results = await Promise.all(['a', 'b', 'c'].map((id) => holdSlot(appointment(id, '09:00'))));
    expect(results.filter(Boolean)).toHaveLength(1);
  });

  it('refuses appointments that overlap, and keeps nothing for the one refused', async () => {
    expect(await holdSlot(appointment('a', '10:00'))).toBe(true);                     // 10:00 to 11:00
    expect(await holdSlot(appointment('b', '09:00', 'oncology-initial'))).toBe(false); // 9:00 to 10:15
    expect(await holdSlot(appointment('c', '09:00'))).toBe(true);
    expect(await holdSlot(appointment('d', '11:00'))).toBe(true);
  });

  it('can be repeated by the same booking', async () => {
    expect(await holdSlot(appointment('a', '09:00'))).toBe(true);
    expect(await holdSlot(appointment('a', '09:00'), true)).toBe(true);
  });

  it('runs out if the client never pays, but not once confirmed', async () => {
    await holdSlot(appointment('unpaid', '09:00'));
    await holdSlot(appointment('paid', '11:00'), true);
    vi.setSystemTime(Date.now() + (UNPAID_HOLD_SECONDS + 1) * 1000);
    expect(await holdSlot(appointment('x', '09:00'))).toBe(true);
    expect(await holdSlot(appointment('y', '11:00'))).toBe(false);
  });
});

it('releaseSlot leaves slots held by someone else alone', async () => {
  await holdSlot(appointment('a', '09:00'));
  await releaseSlot(appointment('b', '09:00'));
  expect(await holdSlot(appointment('c', '09:00'))).toBe(false);
  await releaseSlot(appointment('a', '09:00'));
  expect(await holdSlot(appointment('c', '09:00'))).toBe(true);
});

it('occupiesSlot depends on the status and age of a booking', async () => {
  const booking = await addBooking();
  const later   = Date.now() + UNPAID_HOLD_SECONDS * 1000;
  expect(occupiesSlot(booking)).toBe(true);
  expect(occupiesSlot(booking, later)).toBe(false);
  expect(occupiesSlot({ ...booking, status: 'confirmed' }, later)).toBe(true);
  expect(occupiesSlot({ ...booking, status: 'cancelled' })).toBe(false);
  expect(occupiesSlot({ ...booking, status: 'needs_attention' })).toBe(false);
});

it('getAllBookings copes with damaged records', async () => {
  const good = await addBooking();
  await fakeRedis.set('booking:bad', { id: 'bad', clientName: { a: 1 }, status: 'odd', createdAt: 'never' });
  await fakeRedis.lpush('booking:list', 'bad');
  await fakeRedis.lpush('booking:list', 'missing');
  const bookings = await getAllBookings();
  expect(bookings.map((b) => b.id)).toEqual([good.id, 'bad']);
  expect(bookings[1]).toMatchObject({ clientName: 'Unknown', status: 'cancelled', notes: '' });
});
