import { LocalizedText } from '../../shared/i18n/localized';

/** Records as the backend returns them. Texts admins write come in both languages (D9): { en, ta }. */
export type EventLevel = 'utsavam' | 'thirunakchathiram' | 'theerthem' | 'others';
export const LEVELS: [EventLevel, string][] = [['utsavam', 'enums.level.utsavam'], ['thirunakchathiram', 'enums.level.thirunakchathiram'], ['theerthem', 'enums.level.theerthem'], ['others', 'enums.level.others']];
/** The translation key of a kind of event. */
export const levelName = (l?: string) => LEVELS.find(x => x[0] === l)?.[1] ?? 'enums.level.utsavam';
/** The coloured dot class of a kind of event (site.css). */
export const levelTag = (l?: string) => (l === 'thirunakchathiram' ? 't-t' : l === 'theerthem' || l === 'others' ? 't-m' : 't-u');

/** /events. Addressed by eventNumber, not _id; photos link by _id. */
export interface AdEvent { _id: string; eventNumber: number; name: LocalizedText; description?: LocalizedText; startDate: string; endDate: string; location?: LocalizedText; googleDriveLink?: string; tamilYear?: LocalizedText; tamilMonth?: LocalizedText; pathirikai?: string; eventLevel?: EventLevel }
/** /schedule: where Swamy is. */
export interface Stay { _id: string; startDate: string; endDate: string; place: LocalizedText; address?: LocalizedText; contact?: string; additionalInfo?: LocalizedText }
/** /gallery */
export interface Photo { _id: string; name: LocalizedText; url: string; utsavamName: LocalizedText; year: number; location: LocalizedText; eventId?: string | null; publicId?: string; takenOn?: string; about?: LocalizedText; createdAt?: string }
/** /media/videos */
export interface Video { _id: string; eventName: LocalizedText; location?: LocalizedText; description?: LocalizedText; youtubeLink: string; eventId?: string | null; createdAt?: string }
/** /documents */
export interface Doc { _id: string; title: LocalizedText; language?: string; url: string; createdAt?: string }
export type RequestKind = 'group' | 'samashrayanam' | 'message' | 'other';
/** /contact: both a person and what they asked for. Entries from before requests were tracked have no kind. */
export interface Person { _id: string; name: string; type: 'shishya' | 'abhimani'; mobile?: string; email?: string; whatsappNumber?: string; postalAddress?: string; query?: string; kind?: RequestKind; status?: 'open' | 'done'; doneAt?: string; doneBy?: string; createdAt?: string }
export interface Paged<T> { data: T[]; total: number; page: number; limit: number; totalPages: number }
/** GET /contact/waiting */
export interface Waiting { total: number; byKind: Record<RequestKind, number>; oldest: string | null }
/** GET /day */
export type DayKind = 'auto' | 'norm' | 'star' | 'big';
/** The part of GET /today the admin uses: what visitors get, and whose thirunakshatram it is. */
export interface Today { kind: Exclude<DayKind, 'auto'>; thirunakshatrams: { name: LocalizedText }[] }
/** Where the site was opened. */
export type Channel = 'app' | 'phone' | 'computer';
export type PageCount = Partial<Record<Channel, number>>;
/** Devices in one month ('YYYY-MM'); returned = came on two days or more. */
export interface MonthCount extends PageCount { _id: string; devices: number; returned?: number; pages?: Record<string, PageCount> }
/** GET /visitors/summary: different devices, not people. since = the first month counted. app: phones that ever opened the app, and in the last 30 days. */
export interface Usage { since: string | null; total: number; today: number; week: number; weekBefore: number; month: MonthCount; new: number; lastMonthSoFar: number; months: MonthCount[]; app: { phones: number; recent: number } }
/** GET /alerts: messages sent to everyone. phones = whether they reached the phones; the outer one, whether Firebase is set up. */
export interface SentAlert { _id: string; text: LocalizedText; link: string; phones: 'sending' | 'sent' | 'failed' | 'off'; sentBy?: string; createdAt: string }
export interface SentAlerts { phones: boolean; alerts: SentAlert[] }
