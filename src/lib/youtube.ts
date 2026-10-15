const PATTERNS = [
  /(?:v=|\/embed\/|\.be\/|\/shorts\/)([\w-]{11})/,
  /^([\w-]{11})$/,
];

/** Accepts a full YouTube URL or a bare 11-char video ID. Returns the ID or null. */
export function parseYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  for (const pattern of PATTERNS) {
    const match = trimmed.match(pattern);
    if (match) return match[1];
  }
  return null;
}
