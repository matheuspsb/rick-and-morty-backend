import { Router } from 'express';
import { getCharactersByEpisode } from '../controllers/episode.controller.js';

export const episodeRouter = Router();

episodeRouter.get('/episodes/:ids/characters', getCharactersByEpisode);
