/** Hands a downloaded Blob to the browser as a file named `fileName`. */
export function saveFile(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  // Some browsers start the download after the click returns, so the URL is released a moment later.
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}
