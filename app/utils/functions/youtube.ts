/**
 * L'adresse d'intégration d'une vidéo YouTube (`youtu.be/<id>?t=5`, `youtube.com/watch?v=<id>` ou déjà
 * `youtube.com/embed/<id>`), ou null si l'adresse n'en est pas une : on n'intègre jamais une adresse inconnue.
 */
export function youtubeEmbedUrl(url: string | null | undefined): string | null {
  if (!url) {
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./, '');
  let id: string | null = null;

  if (host === 'youtu.be') {
    id = parsed.pathname.slice(1);
  } else if (host === 'youtube.com') {
    id = parsed.searchParams.get('v') ?? (parsed.pathname.startsWith('/embed/') ? parsed.pathname.slice(7) : null);
  }

  if (!id || !/^[\w-]{6,20}$/.test(id)) {
    return null;
  }

  const start = Number(parsed.searchParams.get('t') ?? parsed.searchParams.get('start'));

  return `https://www.youtube-nocookie.com/embed/${id}${start > 0 ? `?start=${Math.floor(start)}` : ''}`;
}
