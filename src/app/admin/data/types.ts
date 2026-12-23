/** Records as the backend returns them. */
export type EventLevel = 'utsavam' | 'thirunakchathiram' | 'theerthem' | 'others';
export const LEVELS: [EventLevel, string][] = [['utsavam', 'Utsavam'], ['thirunakchathiram', 'Thirunakshatram'], ['theerthem', 'Theertham'], ['others', 'Other']];
export const levelName = (l?: string) => LEVELS.find(x => x[0] === l)?.[1] ?? 'Utsavam';
/** The coloured dot class of a kind of event (site.css). */
export const levelTag = (l?: string) => (l === 'thirunakchathiram' ? 't-t' : l === 'theerthem' || l === 'others' ? 't-m' : 't-u');

/** /events. Addressed by eventNumber, not _id; photos link by _id. */
export interface AdEvent { _id: string; eventNumber: number; name: string; description?: string; startDate: string; endDate: string; location?: string; googleDriveLink?: string; tamilYear?: string; tamilMonth?: string; pathirikai?: string; eventLevel?: EventLevel }
/** /schedule: where Swamy is. */
export interface Stay { _id: string; startDate: string; endDate: string; place: string; address?: string; contact?: string; additionalInfo?: string }
/** /gallery */
export interface Photo { _id: string; name: string; url: string; utsavamName: string; year: number; location: string; eventId?: string | null; publicId?: string; takenOn?: string; about?: string; createdAt?: string }
/** /media/videos */
export interface Video { _id: string; eventName: string; location?: string; description?: string; youtubeLink: string; createdAt?: string }
/** /documents */
export interface Doc { _id: string; title: string; language?: string; url: string; createdAt?: string }
export type RequestKind = 'group' | 'samashrayanam' | 'message' | 'other';
/** /contact: both a person and what they asked for. Entries from before requests were tracked have no kind. */
export interface Person { _id: string; name: string; type: 'shishya' | 'abhimani'; mobile?: string; email?: string; whatsappNumber?: string; postalAddress?: string; query?: string; kind?: RequestKind; status?: 'open' | 'done'; doneAt?: string; doneBy?: string; createdAt?: string }
export interface Paged<T> { data: T[]; total: number; page: number; limit: number; totalPages: number }
/** GET /contact/waiting */
export interface Waiting { total: number; byKind: Record<RequestKind, number>; oldest: string | null }
/** GET /day */
export type DayKind = 'auto' | 'norm' | 'star' | 'big';
/** The part of GET /today the admin uses: what visitors get, and whose thirunakshatram it is. */
export interface Today { kind: Exclude<DayKind, 'auto'>; thirunakshatrams: { name: string }[] }
