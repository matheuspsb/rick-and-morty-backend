import type { Request, Response, NextFunction } from 'express';
import { getCharacterById } from '../services/character.service.js';
import { SINGLE_ID_PATTERN } from '../utils/idPattern.js';

export async function getCharacter(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;

    if (!id || !SINGLE_ID_PATTERN.test(id)) {
      res.status(400).json({ error: 'id must be a number' });
      return;
    }

    const character = await getCharacterById(id);
    res.json(character);
  } catch (error) {
    next(error);
  }
}
