/* Site content: the shapes, plus what is the same in every language. The text itself is in content.en.ts (bundled)
 * and content.ta.ts (loaded when Tamil is chosen); pages read it through ContentService. Copied 1:1 from docs/prototypes/review.html. */

export type EventType = 't' | 'u' | 's' | 'm' | 'o';
export interface SiteEvent {
 id: string; dd: number; dy: string; type: EventType; name: string; place: string; star?: string; th?: string; ex?: number;
 /** Real events (from the backend) also carry these. */
 mon?: string; start?: Date; end?: Date; startYmd?: string; endYmd?: string; when?: string;
 details?: string; invite?: string; photos?: string; maps?: string;
}
/** One thaniyan of Today's prayers (TH, by the house Acharya's number). */
export interface Thaniyan { name: string; star: string; text: string }
/** One prayer: a house thaniyan (HT, with no = his number; name '' when still to come), a Pothu Thaniyan (PT) or a Vaazhi Thirunaamam (VT). */
export interface Prayer { no?: string; name: string; alias?: string; star: string; text: string }
export interface Home { name: string; about: string; address: string; img: string }
/** copy: show a Copy button for the value. */
export interface BankRow { label: string; value: string; copy?: boolean }
export interface BankAccount { tab: string; desc: string; rows: BankRow[]; note: string }
/** key: the picture name (lin/az-<key>.jpg). tamilName is already Tamil. */
export interface Azhwar { name: string; tamilName: string; key: string; place: string; star: string; amsam: string; about: string; thaniyan: string }
/** key: the picture name (lin/<key>.jpg). */
export interface Acharya { name: string; lived: string; place: string; star: string; amsam: string; about: string; key: string }

/** All the text of one language. */
export interface Content {
 TH: Record<string, Thaniyan>;
 EV: SiteEvent[];
 TYPE: Record<EventType, string>;
 HOMES: Home[];
 BANK: BankAccount[];
 /** Acharyas of our house, newest first (HA is this reversed). */
 HT: Prayer[];
 PT: Prayer[];
 VT: Prayer[];
 AZ: Azhwar[];
 GA: Acharya[];
 YEAR: string[];
}
type Draft<T> = T extends (infer U)[] ? Draft<U>[] : T extends object ? { [K in keyof T]?: Draft<T[K]> } : T;
/** A translation: any field may be left out, and then shows in English (D14). */
export type ContentDraft = Draft<Content>;

/** The TH keys of Today's prayers, in order. */
export const DAILY: string[] = [
 "22",
 "22A",
 "23",
 "24"
];

