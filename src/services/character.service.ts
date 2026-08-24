import { config } from '../config/env.js';
import { fetchJson } from '../utils/httpClient.js';
import { extractIdFromUrl } from '../utils/extractId.js';
import type { Character } from '../types/character.types.js';
import type { Episode } from '../types/episode.types.js';

export async function getCharacterById(id: string): Promise<Character> {
  return fetchJson<Character>(`${config.baseUrl}/character/${id}`);
}

export async function getCharactersByUrls(urls: string[]): Promise<Character[]> {
  const uniqueIds = [...new Set(urls.map(extractIdFromUrl))];

  if (uniqueIds.length === 0) {
    return [];
  }

  const data = await fetchJson<Character | Character[]>(`${config.baseUrl}/character/${uniqueIds.join(',')}`);
  return Array.isArray(data) ? data : [data];
}

export async function getCharactersFromEpisodes(episodes: Episode[]): Promise<Character[]> {
  const urls = episodes.flatMap((episode) => episode.characters);
  return getCharactersByUrls(urls);
}
