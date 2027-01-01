import { NextRequest, NextResponse } from 'next/server';
import { getOpenSlots } from '@/lib/availability';
import { SERVICE_DURATION } from '@/lib/schedule';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const date    = searchParams.get('date') ?? '';
  const service = searchParams.get('service') ?? '';

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Object.hasOwn(SERVICE_DURATION, service)) {
    return NextResponse.json({ error: 'A valid date and service are required.' }, { status: 400 });
  }

  try {
    return NextResponse.json({ slots: await getOpenSlots(date, service) });
  } catch (err) {
    console.error('Availability error:', err);
    return NextResponse.json({ error: 'Availability could not be checked.' }, { status: 503 });
  }
}
