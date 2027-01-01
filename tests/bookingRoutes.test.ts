import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import type Stripe from 'stripe';
import { POST as book } from '@/app/api/bookings/route';
import { POST as release } from '@/app/api/bookings/release/route';
import { POST as checkout } from '@/app/api/stripe/checkout/route';
import { POST as webhook } from '@/app/api/stripe/webhook/route';
import { GET as availability } from '@/app/api/availability/route';
import { defaultContent } from '@/data/content';
import { UNPAID_HOLD_SECONDS, getAllBookings, getBookingById } from '@/lib/bookings';
import { storeSection } from '@/lib/content';
import { stripe } from '@/lib/stripe';
import { post } from './helpers/bookings';
import { sentEmails } from './helpers/emails';
import { MINUTE, MONDAY } from './helpers/time';

const free = { serviceId: 'discovery-call', price: 0, date: MONDAY, time: '09:00', name: 'Jane Doe', email: 'jane@example.test' };
const paid = { ...free, serviceId: 'general-initial', price: defaultContent.services['general-initial'].price };

const spyOnCreate = () => vi.spyOn(stripe.checkout.sessions, 'create');
const spyOnExpire = () => vi.spyOn(stripe.checkout.sessions, 'expire');
let create: ReturnType<typeof spyOnCreate>;
let expire: ReturnType<typeof spyOnExpire>;

beforeEach(() => {
  let n = 0;
  create = spyOnCreate().mockImplementation((async () => ({ id: `cs_${++n}`, url: 'https://checkout.test' })) as never);
  expire = spyOnExpire().mockResolvedValue({} as never);
});

async function bookPaid(changes = {}) {
  const { booking } = await (await book(post({ ...paid, ...changes }))).json();
  await checkout(post({ bookingId: booking.id }));
  return (await getBookingById(booking.id))!;
}

async function openSlots(service = 'general-initial'): Promise<string[]> {
  const res = await availability(new NextRequest(`https://site.test/api/availability?date=${MONDAY}&service=${service}`));
  return (await res.json()).slots;
}

// A webhook signed the way Stripe signs them
function stripeEvent(type: string, session: Partial<Stripe.Checkout.Session>, secret = 'whsec_fake') {
  const payload   = JSON.stringify({ id: 'evt_1', object: 'event', type, data: { object: session } });
  const signature = stripe.webhooks.generateTestHeaderString({ payload, secret });
  return webhook(post(payload, { 'stripe-signature': signature }));
}

describe('booking', () => {
  it('confirms a free call straight away', async () => {
    const res = await book(post(free));
    expect(res.status).toBe(201);
    expect(await getAllBookings()).toMatchObject([{ status: 'confirmed', paymentStatus: 'not_required' }]);
    expect(sentEmails).toHaveLength(2);
  });

  it('holds a paid slot without confirming it', async () => {
    await book(post(paid));
    expect(await getAllBookings()).toMatchObject([{ status: 'awaiting_payment', servicePrice: paid.price }]);
    expect(sentEmails).toHaveLength(0);
    expect(await openSlots()).not.toContain('09:00');
  });

  it('gives a slot to only one of two people booking at once', async () => {
    const results = await Promise.all([1, 2].map((n) => book(post({ ...free, email: `c${n}@example.test` }))));
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
  });

  it.each([
    ['an unknown service', { serviceId: 'nope' },         400],
    ['a bad email',        { email: 'nope' },             400],
    ['a weekend',          { date: '2027-01-09' },        409],
    ['today',              { date: '2027-01-01' },        409],
    ['an odd time',        { time: '03:17' },             409],
    ['a date object',      { date: {} },                  400],
  ])('refuses %s', async (_, change, status) => {
    expect((await book(post({ ...free, ...change }))).status).toBe(status);
    expect(await getAllBookings()).toEqual([]);
  });

  it('refuses a price that is out of date or made up', async () => {
    await storeSection('services', { ...defaultContent.services, 'general-initial': { ...defaultContent.services['general-initial'], price: 135 } });
    for (const price of [paid.price, 1, '135', undefined]) {
      expect((await book(post({ ...paid, price }))).status).toBe(412);
    }
    expect((await book(post({ ...paid, price: 135 }))).status).toBe(201);
  });

  it('limits repeated attempts', async () => {
    const statuses = [];
    for (let i = 0; i < 7; i++) statuses.push((await book(post(free))).status);
    expect(statuses.at(-1)).toBe(429);
  });
});

describe('checkout', () => {
  it('charges the price of the booking in pence, and ends before the slot is released', async () => {
    await bookPaid();
    const session = create.mock.calls[0][0] as Stripe.Checkout.SessionCreateParams;
    expect(session.line_items![0].price_data).toMatchObject({ currency: 'gbp', unit_amount: paid.price * 100 });
    expect(session.expires_at!).toBeLessThan(Date.now() / 1000 + UNPAID_HOLD_SECONDS);
    expect(session.expires_at! - Date.now() / 1000).toBeGreaterThan(30 * 60); // the shortest Stripe allows
  });

  it('makes only one payment link for each booking', async () => {
    const { id } = await bookPaid();
    expect((await checkout(post({ bookingId: id }))).status).toBe(409);
    expect((await checkout(post({ bookingId: 'nope' }))).status).toBe(404);
  });
});

describe('Stripe webhook', () => {
  it('confirms a paid booking once, even if Stripe repeats itself', async () => {
    const { id, stripeSessionId } = await bookPaid();
    for (let i = 0; i < 3; i++) {
      expect((await stripeEvent('checkout.session.completed', { id: stripeSessionId, payment_status: 'paid' })).status).toBe(200);
    }
    expect(await getBookingById(id)).toMatchObject({ status: 'confirmed', paymentStatus: 'paid' });
    expect(sentEmails).toHaveLength(2);
  });

  it('ignores messages that Stripe did not sign', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { id, stripeSessionId } = await bookPaid();
    const res = await stripeEvent('checkout.session.completed', { id: stripeSessionId, payment_status: 'paid' }, 'whsec_wrong');
    expect(res.status).toBe(400);
    expect((await getBookingById(id))?.status).toBe('awaiting_payment');
  });

  it('does not confirm a checkout that has not been paid', async () => {
    const { id, stripeSessionId } = await bookPaid();
    await stripeEvent('checkout.session.completed', { id: stripeSessionId, payment_status: 'unpaid' });
    expect((await getBookingById(id))?.status).toBe('awaiting_payment');
  });

  it('frees the slot when the payment link expires, but never for a paid booking', async () => {
    const unpaid = await bookPaid();
    await stripeEvent('checkout.session.expired', { id: unpaid.stripeSessionId });
    expect((await getBookingById(unpaid.id))?.status).toBe('cancelled');
    expect(await openSlots()).toContain('09:00');

    const done = await bookPaid();
    await stripeEvent('checkout.session.completed', { id: done.stripeSessionId, payment_status: 'paid' });
    await stripeEvent('checkout.session.expired', { id: done.stripeSessionId });
    expect((await getBookingById(done.id))?.status).toBe('confirmed');
  });
});

describe('coming back without paying', () => {
  it('frees the slot', async () => {
    const { id } = await bookPaid();
    expect(await (await release(post({ bookingId: id }))).json()).toEqual({ released: true });
    expect(expire).toHaveBeenCalledOnce();
    expect(await openSlots()).toContain('09:00');
  });

  it('leaves the booking alone if the payment went through', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expire.mockRejectedValue(new Error('This session is complete'));
    const { id } = await bookPaid();
    expect(await (await release(post({ bookingId: id }))).json()).toEqual({ released: false });
    expect((await getBookingById(id))?.status).toBe('awaiting_payment');
  });
});

it('availability refuses bad requests', async () => {
  for (const query of ['', '?date=x&service=discovery-call', `?date=${MONDAY}&service=toString`]) {
    expect((await availability(new NextRequest(`https://site.test/api/availability${query}`))).status).toBe(400);
  }
});

it('an unpaid slot opens again by itself', async () => {
  await bookPaid();
  vi.setSystemTime(Date.now() + 41 * MINUTE);
  expect(await openSlots()).toContain('09:00');
});
