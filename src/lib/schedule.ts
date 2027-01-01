// Booking rules shared by the booking page and the server.
// All dates are 'yyyy-MM-dd' strings and all times are 'HH:mm', in UK time.

export const LONDON_TZ = 'Europe/London';

export const ALL_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30',
];

export const SERVICE_DURATION: Record<string, number> = {
  'discovery-call':    15,
  'general-initial':   60,
  'general-followup':  30,
  'oncology-initial':  75,
  'oncology-followup': 45,
};

const CLOSING_MINUTES = 14 * 60; // appointments must finish by 2pm
const GRID_MINUTES    = 30;      // spacing between entries in ALL_SLOTS

// How many weekdays ahead clients can book
export const BOOKABLE_WEEKDAYS = 14;

export function toMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

function toTime(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

// Date in the UK, `offsetDays` from today
export function ukDate(offsetDays = 0, now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: LONDON_TZ, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)!.value);
  return new Date(Date.UTC(get('year'), get('month') - 1, get('day') + offsetDays))
    .toISOString()
    .slice(0, 10);
}

// The weekdays clients can choose from, starting tomorrow
export function bookableDates(now: Date = new Date()): string[] {
  const dates: string[] = [];
  for (let offset = 1; dates.length < BOOKABLE_WEEKDAYS; offset++) {
    const date = ukDate(offset, now);
    const day  = new Date(`${date}T00:00:00Z`).getUTCDay();
    if (day !== 0 && day !== 6) dates.push(date);
  }
  return dates;
}

// Slots that start on the grid and finish by closing time
export function slotsWithinHours(duration: number): string[] {
  return ALL_SLOTS.filter((slot) => toMinutes(slot) + duration <= CLOSING_MINUTES);
}

// The half-hour blocks an appointment occupies. Two appointments clash
// exactly when they share a block, because every start time is on the grid.
export function occupiedBlocks(time: string, duration: number): string[] {
  const start  = toMinutes(time);
  const blocks: string[] = [];
  for (let m = start; m < start + duration; m += GRID_MINUTES) blocks.push(toTime(m));
  return blocks;
}
