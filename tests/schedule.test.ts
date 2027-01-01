import { describe, expect, it } from 'vitest';
import { bookableDates, occupiedBlocks, slotsWithinHours, ukDate } from '@/lib/schedule';

describe('ukDate', () => {
  it('uses the UK date, whatever the time zone of the server', () => {
    expect(ukDate(0, new Date('2027-01-01T00:30:00Z'))).toBe('2027-01-01');
    expect(ukDate(0, new Date('2027-07-01T23:30:00Z'))).toBe('2027-07-02'); // already tomorrow in summer time
  });

  it('counts days across clock changes and year ends', () => {
    expect(ukDate(1, new Date('2027-03-27T23:30:00Z'))).toBe('2027-03-28');
    expect(ukDate(1, new Date('2027-10-30T23:30:00Z'))).toBe('2027-11-01');
    expect(ukDate(1, new Date('2026-12-31T12:00:00Z'))).toBe('2027-01-01');
  });
});

describe('bookableDates', () => {
  it('offers the next 14 weekdays, starting tomorrow', () => {
    const dates = bookableDates(new Date('2027-01-04T12:00:00Z')); // a Monday
    expect(dates).toHaveLength(14);
    expect(dates[0]).toBe('2027-01-05');
    expect(dates.at(-1)).toBe('2027-01-22');
    expect(dates).not.toContain('2027-01-09');
    expect(dates).not.toContain('2027-01-10');
  });
});

describe('slotsWithinHours', () => {
  it('only offers times that finish by 2pm', () => {
    expect(slotsWithinHours(30).at(-1)).toBe('13:30');
    expect(slotsWithinHours(60).at(-1)).toBe('13:00');
    expect(slotsWithinHours(75).at(-1)).toBe('12:30');
  });
});

describe('occupiedBlocks', () => {
  it('covers every half hour an appointment touches', () => {
    expect(occupiedBlocks('09:00', 15)).toEqual(['09:00']);
    expect(occupiedBlocks('09:30', 60)).toEqual(['09:30', '10:00']);
    expect(occupiedBlocks('11:00', 75)).toEqual(['11:00', '11:30', '12:00']);
  });
});
