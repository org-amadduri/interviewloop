import { Router, Request, Response } from 'express';
import multer from 'multer';
import { transcribeAudio } from '../services/deepgram';

// memoryStorage ensures the audio buffer never touches disk.
// audioBuffer is request-scoped, never written to disk.
const upload = multer({ storage: multer.memoryStorage() });

export const transcribeRouter = Router();

transcribeRouter.post('/', upload.single('audio'), async (req: Request, res: Response) => {
  if (!req.file) {
    res.status(400).json({ error: 'audio field is required' });
    return;
  }

  try {
    // audioBuffer is request-scoped, never written to disk.
    const audioBuffer = req.file.buffer;
    const mimeType = req.file.mimetype || 'audio/webm';
    const transcript = await transcribeAudio(audioBuffer, mimeType);
    // audioBuffer goes out of scope here — not stored or logged.
    res.json({ transcript });
  } catch (err) {
    console.error('transcribe error:', err);
    res.status(500).json({ error: 'Failed to transcribe audio' });
  }
});
