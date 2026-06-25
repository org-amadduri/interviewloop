import { Router, Request, Response } from 'express';
import { generateQuestion } from '../services/llm';

export const generateQuestionRouter = Router();

generateQuestionRouter.post('/', async (req: Request, res: Response) => {
  const { jobDescription } = req.body as { jobDescription?: string };

  if (!jobDescription?.trim()) {
    res.status(400).json({ error: 'jobDescription is required' });
    return;
  }

  try {
    const result = await generateQuestion(jobDescription);
    res.json(result);
  } catch (err) {
    console.error('generate-question error:', err);
    res.status(500).json({ error: 'Failed to generate question' });
  }
});
