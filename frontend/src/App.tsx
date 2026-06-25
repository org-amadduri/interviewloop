import { useState } from 'react';
import { generateQuestion, transcribeAudio, getFeedback } from './api';
import { JobDescriptionInput } from './components/JobDescriptionInput';
import { QuestionDisplay } from './components/QuestionDisplay';
import { AnswerRecorder } from './components/AnswerRecorder';
import { TranscriptReview } from './components/TranscriptReview';
import { FeedbackDisplay } from './components/FeedbackDisplay';
import './index.css';

type Stage =
  | 'jd-input'
  | 'question-ready'
  | 'transcript-review'
  | 'feedback-ready';

interface AppData {
  jobDescription: string;
  question: string;
  questionType: 'behavioral' | 'technical';
  transcript: string;
  feedback: string;
  sampleResponse: string;
}

const STAGES: Stage[] = ['jd-input', 'question-ready', 'transcript-review', 'feedback-ready'];
const STAGE_LABELS = ['Job', 'Question', 'Transcript', 'Feedback'];

export default function App() {
  const [stage, setStage] = useState<Stage>('jd-input');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<Partial<AppData>>({});

  const withLoading = async (fn: () => Promise<void>) => {
    setLoading(true);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateQuestion = (jd: string) =>
    withLoading(async () => {
      const result = await generateQuestion(jd);
      setData({ jobDescription: jd, ...result });
      setStage('question-ready');
    });

  const handleAudioReady = (blob: Blob) =>
    withLoading(async () => {
      const { transcript } = await transcribeAudio(blob);
      setData((d) => ({ ...d, transcript }));
      setStage('transcript-review');
    });

  const handleTextReady = (text: string) =>
    withLoading(async () => {
      const result = await getFeedback({
        jobDescription: data.jobDescription!,
        question: data.question!,
        answer: text,
      });
      setData((d) => ({ ...d, transcript: text, ...result }));
      setStage('feedback-ready');
    });

  const handleConfirmTranscript = () =>
    withLoading(async () => {
      const result = await getFeedback({
        jobDescription: data.jobDescription!,
        question: data.question!,
        answer: data.transcript!,
      });
      setData((d) => ({ ...d, ...result }));
      setStage('feedback-ready');
    });

  const handleRetry = () => {
    setData((d) => ({ ...d, transcript: '' }));
    setStage('question-ready');
    setError(null);
  };

  // Keep the same question, just go back to answer stage so the user can record again.
  const handleReRecord = () => {
    setData((d) => ({ ...d, transcript: '', feedback: '', sampleResponse: '' }));
    setStage('question-ready');
    setError(null);
  };

  const handleReset = () => {
    setData({});
    setStage('jd-input');
    setError(null);
  };

  const stageIndex = STAGES.indexOf(stage);

  return (
    <div className="min-h-screen bg-gray-50 flex items-start justify-center p-6 pt-12">
      <div className="w-full max-w-2xl">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">InterviewLoop</h1>
          <p className="text-gray-500 mt-1 text-sm">AI-powered interview practice</p>
        </header>

        {/* Progress steps */}
        <div className="flex items-center mb-8">
          {STAGES.map((s, i) => (
            <div key={s} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center gap-1">
                <div
                  className={`w-7 h-7 rounded-full text-xs flex items-center justify-center font-semibold transition-colors ${
                    i < stageIndex
                      ? 'bg-violet-200 text-violet-700'
                      : i === stageIndex
                      ? 'bg-violet-600 text-white'
                      : 'bg-gray-200 text-gray-400'
                  }`}
                >
                  {i < stageIndex ? '✓' : i + 1}
                </div>
                <span className={`text-xs ${i === stageIndex ? 'text-violet-700 font-medium' : 'text-gray-400'}`}>
                  {STAGE_LABELS[i]}
                </span>
              </div>
              {i < STAGES.length - 1 && (
                <div className={`flex-1 h-0.5 mx-1 mb-4 ${i < stageIndex ? 'bg-violet-300' : 'bg-gray-200'}`} />
              )}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 flex flex-col gap-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-800 flex justify-between items-start gap-2">
              <span>{error}</span>
              <button
                className="text-red-500 hover:text-red-700 font-medium shrink-0"
                onClick={() => setError(null)}
              >
                Dismiss
              </button>
            </div>
          )}

          {stage === 'jd-input' && (
            <JobDescriptionInput onSubmit={handleGenerateQuestion} loading={loading} />
          )}

          {stage !== 'jd-input' && data.question && (
            <QuestionDisplay question={data.question} questionType={data.questionType!} />
          )}

          {stage === 'question-ready' && (
            <AnswerRecorder
              onAudioReady={handleAudioReady}
              onTextReady={handleTextReady}
              loading={loading}
            />
          )}

          {stage === 'transcript-review' && data.transcript !== undefined && (
            <TranscriptReview
              transcript={data.transcript}
              onConfirm={handleConfirmTranscript}
              onRetry={handleRetry}
              loading={loading}
            />
          )}

          {stage === 'feedback-ready' && data.feedback && (
            <FeedbackDisplay
              feedback={data.feedback}
              sampleResponse={data.sampleResponse!}
              onReRecord={handleReRecord}
              onReset={handleReset}
            />
          )}
        </div>
      </div>
    </div>
  );
}
