/* Lists and helpers from docs/prototypes/review.html, kept 1:1. */
import { CONTENT_EN } from './content.en';

/** Preview-only pieces (the "All pages" index and the day switch in the menu). Set to false before going live. */
export const PREVIEW = false;

export const IMG = 'images/site/';

export const PICS = ['perumal_01.jpg', 'perumal_02.jpg', 'perumal_03.jpg', 'perumal_04.jpg', 'perumal_05.jpg', 'perumal_06.jpg', 'perumal_07.jpg', 'perumal_08.jpg', 'perumal_10.jpg', 'perumal_12.jpg', 'perumal_15.jpg', 'perumal_18.jpg', 'hero-1.jpg', 'wide-angle.jpg'];
export const ALB = ['December 2026', 'November 2026', 'October 2026', 'September 2026', 'August 2026', 'July 2026'];
export const albPics = (a: number) => Array.from({ length: 9 }, (_, k) => PICS[(k + a * 2) % PICS.length]);

export type Lib = 'h' | 'p' | 'v';
/** Mudaliandan's 1000th thirunakshatram (Chithirai Punarpusam 2027), confirmed by the user on 23 Dec 2026. */
export const MUD_1000 = '2027-05-11';
/** Portraits of the Acharyas of our house (by their number in HT), in images/site/. The Home ring shows them in this order. */
export const PORTRAITS: { no: string; img: string }[] = [
  { no: '1', img: 'ach-1.jpg' }, { no: '22', img: 'ach-22.jpg' }, { no: '22(A)', img: 'ach-22A.jpg' }, { no: '23', img: 'ach-23.jpg' }, { no: '24', img: 'ach-24.jpg' },
];
/** Acharyas of our house (by number) whose story and picture are with the guru parampara's (GA key). */
export const HOUSE_STORIES: Record<string, string> = { '1': 'ac-mudaliandan', '2': 'ac-kandadai-aandan', '3': 'ac-kandadai-thozhappar', '10': 'ac-annavilappan' };
/** The photo on each Home button, in images/site/. */
export const DOOR_PICS = {
  utsavams: 'door-utsavams.jpg', swamy: 'door-swamy.jpg', prayers: 'door-prayers.jpg', samashrayanam: 'door-sam.jpg', photos: 'door-photos.jpg',
  touch: 'door-touch.jpg', give: 'door-give.jpg', thirumaligais: 'door-homes.jpg', year: 'door-year.jpg',
};
/** Photos of Perumal from the first site (images/site/first/), shown as the last album in Photos. */
export const FIRST_SITE_ALBUM = {
  name: { en: 'Perumal, from the first site', ta: 'பெருமாள் – முதல் இணையதளத்திலிருந்து' },
  images: ['perumal_09.webp', 'perumal_11.webp', 'perumal_13.webp', 'perumal_14.webp', 'perumal_16.webp', 'perumal_17.webp', 'perumal_19.webp', 'perumal_20.webp', 'perumal_21.webp', 'perumal_22.webp', 'perumal_23.webp', 'perumal_24.webp', 'perumal_25.webp', 'perumal_26.webp', 'perumal_27.webp', 'perumal_28.webp', 'perumal_29.webp', 'perumal_30.webp', 'perumal_31.webp'],
};
/** The Varthamana Swamy's photo, from the first site's Give page. */
export const SWAMY_PIC = 'swamy-24.webp';
/** Records of the house from the first site's About page (title: thirumaligai.rec_<key>). */
export const HOUSE_RECORDS: { key: string; url: string }[] = [
  { key: 'oldPhotos', url: 'https://drive.google.com/file/d/1T_8CKbC5SbyhrGTntTuYraB7tHTy-Mt2/view?usp=drive_link' },
  { key: 'paduka', url: 'https://drive.google.com/file/d/1Zyd5wkJJhraOIxTIZwSgPIAcgLkHmNKb/view?usp=drive_link' },
  { key: 'sadabhisheka', url: 'https://drive.google.com/file/d/1Au45MErn2zPC2cZrPOEVWo41p_BF6N3s/view?usp=drive_link' },
  { key: 'vaibhavam', url: 'documents/SreeMudhaliandanThirumaligai-Swami%20Mudaliandan%20Vaibhavam.pdf' },
];
/** The Thiruaradhana Kramam booklet, as linked from the first site's Samashrayanam page. */
export const KRAMAM_PDF = 'https://drive.google.com/file/d/1cfINNYLXEcdC5C-z2HEjF1uBfBg8uSKg/preview';
export const MUD_PT = CONTENT_EN.PT.findIndex(x => x.name === 'Sri Mudaliandan');
export const MUD_VT = CONTENT_EN.VT.findIndex(x => x.name === 'Sri Mudaliandan');
export const MUD_GA = CONTENT_EN.GA.findIndex(x => /Mudaliandan/.test(x.name));

/** The last word of an Acharya's English name, which finds him in the prayer lists. */
export const lastWord = (n: string) => n.replace(/\(.*\)/, '').trim().split(' ').pop()!.toLowerCase();
/** Where the thaniyan of each guru parampara Acharya (GA) is in the Pothu Thaniyans; -1 when it isn't there. */
export const GA_PT = CONTENT_EN.GA.map(a => CONTENT_EN.PT.findIndex(x => (x.name + ' ' + x.alias).toLowerCase().includes(lastWord(a.name))));

/** Split prayer text into lines (the prototype turns each newline into <br>). */
export const lines = (t: string) => t.split('\n');

/** Page titles: the phone top bar and the desktop "Back to ..." button. */
export const TITLES: Record<string, string> = { home: 'Home', reminder: 'Daily reminder', swamy: 'Swamy', pray: "Today's prayers", cal: 'Utsavams', past: 'Utsavams', event: 'Utsavam', year: '1000 years', sam: 'Samashrayanam', samfull: 'Samashrayanam', swamylife: 'Swamy', hachlife: 'Our Acharyas', homes: 'Our Thirumaligais', home1: 'Our Thirumaligais', touch: 'Stay in touch', give: 'Give', thirumaligai: 'The Thirumaligai', lineage: 'Our Acharyas', hach: 'Our Acharyas', azhwars: 'Azhwargal', azhwar: 'Azhwargal', acharyas: 'Aacharyas', gach: 'Aacharyas', prayers: 'Prayers', reader: 'Prayers', photos: 'Photos', album: 'Photos', photo: 'Photo', videos: 'Videos', docs: 'Documents', wedding: "Swamy's wedding", month: 'Round-up', bio: 'His life', travels: 'Earlier travels', notfound: 'Not found', pages: 'All pages', whatsnew: "What's new" };

/** A link: router path plus optional query params. */
export interface SiteLink { label: string; path: string; q?: Record<string, string | number> }

export const MENU: [string, SiteLink[]][] = [
  ["What's new", [{ label: "What's new", path: '/whats-new' }]],
  ['Swamy', [{ label: 'Where he is', path: '/swamy' }, { label: 'About Swamy', path: '/swamy', q: { tab: 1 } }, { label: 'His life', path: '/swamy/biography' }, { label: "Swamy's wedding", path: '/swamy/wedding' }, { label: 'Acharyas of our house', path: '/acharyas-of-our-house' }]],
  ['Our Thirumaligais', [{ label: 'The Thirumaligai', path: '/thirumaligai' }, { label: 'The seven Thirumaligais', path: '/thirumaligais' }, { label: 'Singaperumal Koil', path: '/thirumaligais/0' }]],
  ['Utsavams', [{ label: 'Coming up', path: '/utsavams' }, { label: 'This month', path: '/utsavams', q: { tab: 1 } }, { label: 'Past, with photos', path: '/utsavams', q: { tab: 2 } }, { label: 'The 1000 years', path: '/1000-years' }]],
  ['Photos and more', [{ label: 'Photos', path: '/photos' }, { label: 'Videos', path: '/videos' }, { label: 'Documents', path: '/documents' }]],
  ['Prayers', [{ label: "Today's prayers", path: '/prayers/today' }, { label: 'Our house', path: '/prayers' }, { label: 'Pothu Thaniyans', path: '/prayers', q: { tab: 1 } }, { label: 'Vaazhi Thirunaamam', path: '/prayers', q: { tab: 2 } }]],
  ['The great lineage', [{ label: 'Azhwargal', path: '/azhwars' }, { label: 'Aacharyas', path: '/aacharyas' }]],
  ['Samashrayanam', [{ label: 'What it is', path: '/samashrayanam' }, { label: 'Ask for it', path: '/samashrayanam', q: { tab: 2 } }]],
  ['Stay close', [{ label: 'Join the group', path: '/stay-in-touch' }, { label: 'Write to Swamy', path: '/stay-in-touch', q: { tab: 1 } }, { label: 'Give', path: '/give' }]],
];

/** Review-only index of every screen ("All pages"). */
export const IDX: [string, [string, string, string, Record<string, string | number>?][]][] = [
  ['Home', [['P1', 'Home', '/']]],
  ['Swamy', [['P4', 'Where he is', '/swamy'], ['P3', 'About Swamy', '/swamy', { tab: 1 }], ['P3a', 'Our Acharyas (the last 4)', '/swamy', { tab: 2 }], ['P3', 'His biography', '/swamy/biography'], ['B9', "Swamy's wedding", '/swamy/wedding'], ['P4', 'Earlier travels', '/swamy/travels']]],
  ['Acharyas of our house', [['P3a', 'All, from Mudaliandan', '/acharyas-of-our-house'], ['P3a', 'One Acharya of our house', '/acharyas-of-our-house/' + (CONTENT_EN.HT.length - 4)]]],
  ['Our Thirumaligais', [['P2', 'The Thirumaligai', '/thirumaligai'], ['P7', 'The seven Thirumaligais', '/thirumaligais'], ['P8', 'One Thirumaligai', '/thirumaligais/0']]],
  ['Utsavams', [['P13', 'Coming up', '/utsavams'], ['P13', 'This month', '/utsavams', { tab: 1 }], ['P14', 'Past, month by month', '/utsavams', { tab: 2 }], ['P14', 'One month round-up', '/utsavams/month/2026-11'], ['P13', 'One utsavam', '/utsavams/24'], ['New', 'The 1000 years', '/1000-years']]],
  ['Photos, videos, documents', [['P15', 'Photos', '/photos'], ['P15', 'One album', '/photos/0'], ['P15', 'One photo', '/photos/0/0'], ['P16', 'Videos', '/videos'], ['P17', 'Documents', '/documents']]],
  ['Prayers', [['P10', "Today's prayers", '/prayers/today'], ['P9–12', 'All prayers', '/prayers'], ['P10', 'One house thaniyan', '/prayers/h/0'], ['P9', 'One Pothu Thaniyan', '/prayers/p/17'], ['P12', 'One Vaazhi Thirunaamam', '/prayers/v/13']]],
  ['The great lineage', [['P5', 'Azhwargal', '/azhwars'], ['P5', 'One Azhwar', '/azhwars/4'], ['P6', 'Aacharyas', '/aacharyas'], ['P6', 'Mudaliandan', '/aacharyas/4']]],
  ['Samashrayanam', [['P11', 'What it is', '/samashrayanam'], ['P11', 'Ask for it', '/samashrayanam', { tab: 2 }]]],
  ['Stay close', [['P19', 'Join the group', '/stay-in-touch'], ['P19', 'Write to Swamy', '/stay-in-touch', { tab: 1 }], ['P18', 'Give', '/give']]],
  ['Other', [['P20', 'Page not found', '/this-page-does-not-exist']]],
];

/** Route and query params arrive as strings (or undefined): read them as a whole number, 0 when missing. */
export const num = (v: unknown) => { const n = Math.trunc(Number(v)); return Number.isFinite(n) ? n : 0; };
