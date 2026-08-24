export function extractIdFromUrl(url: string): string {
  return url.slice(url.lastIndexOf('/') + 1);
}
