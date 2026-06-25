import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { generateQuestionRouter } from './routes/generateQuestion';
import { transcribeRouter } from './routes/transcribe';
import { feedbackRouter } from './routes/feedback';

const app = express();
const PORT = process.env.PORT ?? 3001;

const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map((o) => o.trim())
  : ['http://localhost:5173'];

app.use(cors({ origin: allowedOrigins, methods: ['GET', 'POST', 'OPTIONS'] }));
app.options('*', cors({ origin: allowedOrigins, methods: ['GET', 'POST', 'OPTIONS'] }));
app.use(express.json());

// Intentionally NOT using express.json() or body logging middleware on /api/transcribe
// to avoid accidentally logging audio bytes — each route mounts its own parser.
app.use('/api/generate-question', generateQuestionRouter);
app.use('/api/transcribe', transcribeRouter);
app.use('/api/feedback', feedbackRouter);

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`InterviewLoop backend listening on http://localhost:${PORT}`);
});
