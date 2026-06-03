/**
 * Normalize YouTube watch/embed/shorts URLs to an embed URL suitable for WebView.
 */
export function toYouTubeEmbedUrl(url: string | undefined | null): string | null {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  if (trimmed.includes('youtube.com/embed/')) {
    const base = trimmed.split('?')[0];
    return `${base}?playsinline=1`;
  }

  let videoId = '';

  try {
    if (trimmed.includes('youtu.be/')) {
      videoId = trimmed.split('youtu.be/')[1]?.split(/[?&#]/)[0] || '';
    } else if (trimmed.includes('youtube.com/shorts/')) {
      videoId = trimmed.split('youtube.com/shorts/')[1]?.split(/[?&#]/)[0] || '';
    } else if (trimmed.includes('youtube.com/watch')) {
      const u = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
      videoId = u.searchParams.get('v') || '';
    } else if (trimmed.includes('v=')) {
      videoId = trimmed.split('v=')[1]?.split('&')[0] || '';
    }
  } catch {
    return null;
  }

  if (videoId) {
    return `https://www.youtube.com/embed/${videoId}?playsinline=1`;
  }

  return null;
}

export function isProbablyDirectVideo(url: string | undefined | null): boolean {
  if (!url) return false;
  const u = url.toLowerCase();
  return (
    u.endsWith('.mp4') ||
    u.endsWith('.m3u8') ||
    u.includes('.mp4?') ||
    u.includes('video/')
  );
}
