/** Upper-case extension for the file badge ("Design mockups.pdf" -> "PDF"), or null when there is none. */
export function extensionOf(name: string): string | null {
  const dot = name.lastIndexOf('.');
  if (dot <= 0 || dot === name.length - 1) return null;
  const extension = name.slice(dot + 1);
  return /^[A-Za-z0-9]{1,5}$/.test(extension) ? extension.toUpperCase() : null;
}

/** The newest files first; files without a date go last. */
export function newestFirst<T extends { createdAt: string | null }>(files: readonly T[]): T[] {
  return [...files].sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));
}
