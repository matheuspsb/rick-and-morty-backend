import type { Request, Response, NextFunction } from 'express';
import { getCharacterById } from '../services/character.service.js';

export async function getCharacter(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;

    if (!id) {
      res.status(400).json({ error: 'id is required' });
      return;
    }

    const character = await getCharacterById(id);
    res.json(character);
  } catch (error) {
    next(error);
  }
}
