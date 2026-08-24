import { config } from '../config/env.js';
import { fetchJson } from '../utils/httpClient.js';
import type { Episode } from '../types/episode.types.js';

export async function getEpisodes(ids: string): Promise<Episode[]> {
  const data = await fetchJson<Episode | Episode[]>(`${config.baseUrl}/episode/${ids}`);
  return Array.isArray(data) ? data : [data];
}
