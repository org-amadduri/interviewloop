import { Router, Request, Response } from 'express';
import { generateFeedback } from '../services/llm';

export const feedbackRouter = Router();

feedbackRouter.post('/', async (req: Request, res: Response) => {
  const { jobDescription, question, answer } = req.body as {
    jobDescription?: string;
    question?: string;
    answer?: string;
  };

  if (!jobDescription?.trim() || !question?.trim() || !answer?.trim()) {
    res.status(400).json({ error: 'jobDescription, question, and answer are all required' });
    return;
  }

  try {
    const result = await generateFeedback({ jobDescription, question, answer });
    res.json(result);
  } catch (err) {
    console.error('feedback error:', err);
    res.status(500).json({ error: 'Failed to generate feedback' });
  }
});
