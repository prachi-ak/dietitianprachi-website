import { NextRequest, NextResponse } from 'next/server';
import { sendContactEmail } from '@/lib/email';
import { clientIp, withinLimit } from '@/lib/rateLimit';
import { parseContactMessage, readJsonObject } from '@/lib/validation';

export async function POST(req: NextRequest) {
  const body = await readJsonObject(req);
  if (!body) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });

  // Hidden field that people never see; only bots fill it in
  if (body.website) return NextResponse.json({ sent: true });

  const parsed = parseContactMessage(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  try {
    if (!(await withinLimit(`contact:ip:${clientIp(req.headers)}`, 5, 60 * 60))) {
      return NextResponse.json({ error: 'Too many messages. Please try again later.' }, { status: 429 });
    }
    const { name, email, message } = parsed.data;
    await sendContactEmail(name, email, message);
    return NextResponse.json({ sent: true });
  } catch (err) {
    console.error('Contact form error:', err);
    return NextResponse.json({ error: 'Your message could not be sent.' }, { status: 500 });
  }
}
