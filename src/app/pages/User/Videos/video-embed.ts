/**
 * Converts any supported video link into an embeddable URL.
 * Supports: YouTube (watch, live, shorts, embed, youtu.be, with any extra
 * query params), Instagram (post / reel / tv), Facebook (videos, reels,
 * fb.watch), Vimeo and Google Drive.
 * Returns '' when the link is not recognised.
 * Shared by the old Videos page and the new site's Videos page.
 */
export function videoEmbedUrl(rawUrl: string): string {
  try {
    let link = (rawUrl || '').trim();
    if (!link) return '';

    // tolerate links pasted without https://
    if (!/^https?:\/\//i.test(link)) {
      link = 'https://' + link;
    }

    const url = new URL(link);
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    const path = url.pathname;

    // ---------- YouTube ----------
    if (host === 'youtu.be') {
      const id = path.split('/').filter(Boolean)[0] || '';
      return youtubeEmbed(id);
    }

    if (host === 'youtube.com' || host.endsWith('.youtube.com') || host === 'youtube-nocookie.com') {
      // youtube.com/watch?v=ID
      if (path === '/watch' || path === '/watch/') {
        return youtubeEmbed(url.searchParams.get('v') || '');
      }

      // youtube.com/live/ID, /shorts/ID, /embed/ID, /v/ID
      const match = path.match(/^\/(?:live|shorts|embed|v)\/([a-zA-Z0-9_-]{11})/);
      if (match) {
        return youtubeEmbed(match[1]);
      }

      // fallback: ?v=ID on any other youtube path
      return youtubeEmbed(url.searchParams.get('v') || '');
    }

    // ---------- Instagram ----------
    if (host === 'instagram.com' || host.endsWith('.instagram.com')) {
      // instagram.com/reel/CODE, /p/CODE, /tv/CODE, /reels/CODE, /username/reel/CODE
      const match = path.match(/\/(p|reel|reels|tv)\/([A-Za-z0-9_-]+)/);
      if (match) {
        const type = match[1] === 'reels' ? 'reel' : match[1];
        return `https://www.instagram.com/${type}/${match[2]}/embed`;
      }
      return '';
    }

    // ---------- Facebook ----------
    if (host === 'fb.watch' || host === 'facebook.com' || host.endsWith('.facebook.com')) {
      const clean = `${url.origin}${path}${url.search}`;
      return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(clean)}&show_text=false`;
    }

    // ---------- Vimeo ----------
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const match = path.match(/(\d{6,})/);
      if (match) {
        const hash = url.searchParams.get('h');
        return `https://player.vimeo.com/video/${match[1]}${hash ? '?h=' + hash : ''}`;
      }
      return '';
    }

    // ---------- Google Drive ----------
    if (host === 'drive.google.com') {
      const match = path.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
      const id = match ? match[1] : url.searchParams.get('id') || '';
      return id ? `https://drive.google.com/file/d/${id}/preview` : '';
    }

    return '';
  } catch {
    return '';
  }
}

function youtubeEmbed(id: string): string {
  return /^[a-zA-Z0-9_-]{11}$/.test(id)
    ? `https://www.youtube.com/embed/${id}`
    : '';
}
