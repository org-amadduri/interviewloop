import { GoogleGenerativeAI } from '@google/generative-ai';

const USE_STUB = !process.env.GEMINI_API_KEY;

if (USE_STUB) {
  console.warn('[gemini] GEMINI_API_KEY not set — using stub responses');
}

const genai = USE_STUB ? null : new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const model = genai?.getGenerativeModel({ model: 'gemini-2.5-flash' });

function stripFences(text: string): string {
  // Gemini sometimes wraps JSON in ```json ... ``` despite being asked not to.
  return text.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
}

async function ask(prompt: string, retries = 3): Promise<string> {
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const result = await model!.generateContent(prompt);
      return result.response.text();
    } catch (err: unknown) {
      const status = (err as { status?: number }).status;
      const isRetryable = status === 503 || status === 429;
      if (!isRetryable || attempt === retries - 1) throw err;
      const delay = (attempt + 1) * 2000;
      console.warn(`[gemini] ${status} on attempt ${attempt + 1}, retrying in ${delay}ms…`);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw new Error('unreachable');
}

export async function generateQuestion(
  jobDescription: string,
): Promise<{ question: string; questionType: 'behavioral' | 'technical' }> {
  if (USE_STUB || !model) {
    return {
      question:
        'Tell me about a time you had to deliver a project under a tight deadline. How did you prioritize and what was the outcome?',
      questionType: 'behavioral',
    };
  }

  const prompt = `You are an expert technical recruiter. Given the following job description, generate ONE interview question that is most relevant to the role. Decide whether the question should be behavioral (STAR-format) or technical based on the JD content.

Job Description:
${jobDescription}

Respond with valid JSON only, no markdown fences, matching this schema exactly:
{ "question": string, "questionType": "behavioral" | "technical" }`;

  const text = await ask(prompt);
  return JSON.parse(stripFences(text)) as { question: string; questionType: 'behavioral' | 'technical' };
}

export async function generateFeedback(params: {
  jobDescription: string;
  question: string;
  answer: string;
}): Promise<{ feedback: string; sampleResponse: string }> {
  if (USE_STUB || !model) {
    return {
      feedback:
        'Good structure overall. You clearly described the situation and your actions. To strengthen your answer, quantify the impact (e.g. "shipped 2 days early, unblocking 3 downstream teams") and briefly reflect on what you learned.',
      sampleResponse:
        'In my previous role, our team was tasked with migrating the payment service in 3 weeks instead of the planned 6 due to a contract deadline. I triaged the work into must-haves vs. nice-to-haves, pulled in a senior engineer for pair programming on the riskiest module, and set daily check-ins to surface blockers early. We delivered on time with zero P0 incidents post-deploy. I learned that proactive scope negotiation early in a crunch is far more effective than heroics at the end.',
    };
  }

  const prompt = `You are an expert interview coach. Evaluate the candidate's answer to the interview question below, given the job context.

Job Description:
${params.jobDescription}

Question:
${params.question}

Candidate's Answer:
${params.answer}

Provide constructive, specific feedback and a polished sample response that demonstrates best practices.

Respond with valid JSON only, no markdown fences, matching this schema exactly:
{ "feedback": string, "sampleResponse": string }`;

  const text = await ask(prompt);
  return JSON.parse(stripFences(text)) as { feedback: string; sampleResponse: string };
}
