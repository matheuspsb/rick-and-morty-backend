import { Router } from 'express';
import { characterRouter } from './character.routes.js';
import { episodeRouter } from './episode.routes.js';

export const router = Router();

router.use(characterRouter);
router.use(episodeRouter);
