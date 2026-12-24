/** A link with its https:// in front. */
export const full = (link: string) => (/^https?:\/\//i.test(link) ? link : 'https://' + link);
/** The video id in a YouTube link (watch, youtu.be, live, shorts, embed), or ''. */
export function videoId(link: string): string {
  try {
    const u = new URL(full(link)), host = u.hostname.replace(/^(www|m|music)\./, '');
    const id = host === 'youtu.be' ? u.pathname.slice(1).split('/')[0] : host === 'youtube.com' ? (u.searchParams.get('v') ?? u.pathname.match(/^\/(?:live|shorts|embed|v)\/([^/]+)/)?.[1]) : '';
    return /^[\w-]{11}$/.test(id || '') ? id! : '';
  } catch { return ''; }
}
