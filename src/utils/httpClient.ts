import { HttpError } from './HttpError.js';

export async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new HttpError(response.status, `Request to ${url} failed with status ${response.status}`);
  }

  return response.json() as Promise<T>;
}
