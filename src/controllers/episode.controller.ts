import type { Request, Response, NextFunction } from 'express';
import { getEpisodes } from '../services/episode.service.js';
import { getCharactersFromEpisodes } from '../services/character.service.js';
import { ID_LIST_PATTERN } from '../utils/idPattern.js';

export async function getCharactersByEpisode(req: Request, res: Response, next: NextFunction) {
  try {
    const { ids } = req.params;

    if (!ids || !ID_LIST_PATTERN.test(ids)) {
      res.status(400).json({ error: 'ids must be a number or a comma-separated list of numbers' });
      return;
    }

    const episodes = await getEpisodes(ids);
    const characters = await getCharactersFromEpisodes(episodes);
    res.json(characters);
  } catch (error) {
    next(error);
  }
}
