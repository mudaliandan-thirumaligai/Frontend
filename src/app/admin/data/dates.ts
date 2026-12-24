import { signal } from '@angular/core';
import { todayYmd, ymd } from '../../site/data/events.store';

/** Set by AdminText: dates are then written in Tamil. */
export const tamil = signal(false);
const ta = (d: string, o: Intl.DateTimeFormatOptions) => utc(d).toLocaleDateString('ta-IN', { ...o, timeZone: 'UTC' });

/** Every admin date is a plain "YYYY-MM-DD" in India, as a date field gives it. */
export { todayYmd, ymd };
/** The India day of a backend date. */
export const dayOf = (iso?: string | null) => (iso ? ymd(new Date(iso)) : '');

const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const utc = (d: string) => new Date(d + 'T00:00:00Z');
/** "Sat 2 Jan 2027" */
export const fmt = (d: string) => (!d ? '' : tamil() ? ta(d, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : `${WD[utc(d).getUTCDay()]} ${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`);
/** "Sat 2 Jan 2027" or "Sat 2 Jan 2027 to Mon 4 Jan 2027" */
export const span = (a: string, b: string) => (!b || a === b ? fmt(a) : tamil() ? `${fmt(a)} – ${fmt(b)}` : `${fmt(a)} to ${fmt(b)}`);
/** The number and month for the date block of a row. */
export const dd = (d: string) => (d ? d.slice(8) : '–');
export const mon = (d: string) => (!d ? (tamil() ? 'தேதி' : 'date') : tamil() ? ta(d, { month: 'short' }) : MON[+d.slice(5, 7) - 1]);
/** "January 2027" for a 'YYYY-MM', or only "Jan" */
export const monthOf = (m: string, short = false) => utc(m + '-01').toLocaleDateString(tamil() ? 'ta-IN' : 'en-US', { month: short ? 'short' : 'long', ...(short ? {} : { year: 'numeric' }), timeZone: 'UTC' });
export const addDays = (d: string, n: number) => new Date(utc(d).getTime() + n * 864e5).toISOString().slice(0, 10);
/** Whole days from a to b. */
export const daysBetween = (a: string, b: string) => Math.round((utc(b).getTime() - utc(a).getTime()) / 864e5);

/**
 * Start time of an event. The time lives inside startDate; a date without a time is stored as
 * midnight UTC (5:30 am in India), so 5:30 am itself carries one second to tell the two apart.
 */
export const isTimed = (iso?: string) => !!iso && !/T00:00:00(\.000)?Z$/.test(iso);
/** "HH:mm" in India, or '' when the event has no time. */
export const timeOf = (iso?: string) => (iso && isTimed(iso) ? new Date(new Date(iso).getTime() + 5.5 * 36e5).toISOString().slice(11, 16) : '');
/** What to send for a day and an optional "HH:mm". */
export const toIso = (day: string, time?: string) => (time ? new Date(`${day}T${time}:${time === '05:30' ? '01' : '00'}+05:30`).toISOString() : day);
