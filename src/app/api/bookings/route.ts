import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { createBooking, holdSlot } from '@/lib/bookings';
import { confirmBooking } from '@/lib/confirmBooking';
import { getOpenSlots } from '@/lib/availability';
import { clientIp, withinLimit } from '@/lib/rateLimit';
import { parseClientDetails, readJsonObject } from '@/lib/validation';
import { getLatestContent, listServices } from '@/lib/content';

const HOUR = 60 * 60;

function fail(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

export async function POST(req: NextRequest) {
  try {
    const body = await readJsonObject(req);
    if (!body) return fail('Invalid request.', 400);

    const service = listServices(await getLatestContent()).find((s) => s.id === body.serviceId);
    if (!service) return fail('Invalid service.', 400);
    // Never charge a different amount from the one the client was shown
    if (body.price !== service.price) {
      return fail('The price of this service has just changed. Please refresh the page to see the new price.', 412);
    }

    const details = parseClientDetails(body);
    if (!details.ok) return fail(details.error, 400);
    const { name, email, phone, notes } = details.data;

    const { date, time } = body;
    if (typeof date !== 'string' || typeof time !== 'string') {
      return fail('Please choose a date and time.', 400);
    }

    const allowed = (await withinLimit(`booking:ip:${clientIp(req.headers)}`, 10, HOUR))
      && (await withinLimit(`booking:email:${email.toLowerCase()}`, 6, HOUR));
    if (!allowed) return fail('Too many booking attempts. Please try again later or email Prachi directly.', 429);

    const id          = uuidv4();
    const appointment = { id, serviceId: service.id, date, time };
    const isOpen      = (await getOpenSlots(date, service.id)).includes(time);
    if (!isOpen || !(await holdSlot(appointment))) {
      return fail('That time is no longer available. Please choose another.', 409);
    }

    const isFree = service.price === 0;
    await createBooking({
      serviceId:     service.id,
      serviceName:   service.name,
      servicePrice:  service.price,
      clientName:    name,
      clientEmail:   email,
      clientPhone:   phone,
      date,
      time,
      notes,
      paymentStatus: isFree ? 'not_required' : 'pending',
    }, id);

    if (isFree) await confirmBooking(id, 'not_required');

    return NextResponse.json({ booking: { id } }, { status: 201 });
  } catch (err) {
    console.error('Booking error:', err);
    return fail('Something went wrong. Please try again.', 500);
  }
}
