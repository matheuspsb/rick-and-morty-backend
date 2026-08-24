import { Router } from 'express';
import { getCharacter } from '../controllers/character.controller.js';

export const characterRouter = Router();

characterRouter.get('/character/:id', getCharacter);
