// In dev, Vite proxies /api → localhost:3001.
// In production, set VITE_API_URL to your Railway backend URL (e.g. https://interviewloop-backend.up.railway.app).
const BASE = import.meta.env.VITE_API_URL
  ? `${(import.meta.env.VITE_API_URL as string).replace(/\/$/, '')}/api`
  : '/api';

export async function generateQuestion(
  jobDescription: string,
): Promise<{ question: string; questionType: 'behavioral' | 'technical' }> {
  const res = await fetch(`${BASE}/generate-question`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jobDescription }),
  });
  if (!res.ok) throw new Error(`generate-question failed: ${res.status}`);
  return res.json();
}

export async function transcribeAudio(audioBlob: Blob): Promise<{ transcript: string }> {
  const form = new FormData();
  form.append('audio', audioBlob);
  const res = await fetch(`${BASE}/transcribe`, { method: 'POST', body: form });
  if (!res.ok) throw new Error(`transcribe failed: ${res.status}`);
  return res.json();
}

export async function getFeedback(params: {
  jobDescription: string;
  question: string;
  answer: string;
}): Promise<{ feedback: string; sampleResponse: string }> {
  const res = await fetch(`${BASE}/feedback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error(`feedback failed: ${res.status}`);
  return res.json();
}
