import { useState, useEffect } from 'react';
import { useRecorder } from '../hooks/useRecorder';

interface Props {
  onAudioReady: (blob: Blob) => void;
  onTextReady: (text: string) => void;
  loading: boolean;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export function AnswerRecorder({ onAudioReady, onTextReady, loading }: Props) {
  const [mode, setMode] = useState<'voice' | 'text'>('voice');
  const [textAnswer, setTextAnswer] = useState('');
  const recorder = useRecorder();

  // Auto-transcribe as soon as the recording is complete — no button needed.
  useEffect(() => {
    if (recorder.state === 'stopped' && recorder.audioBlob) {
      onAudioReady(recorder.audioBlob);
    }
  }, [recorder.state, recorder.audioBlob]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmitText = () => {
    if (textAnswer.trim()) onTextReady(textAnswer.trim());
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Mode toggle */}
      <div className="flex gap-2">
        <button
          className={`px-3 py-1.5 text-sm rounded-md font-medium transition-colors ${mode === 'voice' ? 'bg-violet-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          onClick={() => { setMode('voice'); recorder.reset(); }}
          disabled={loading}
        >
          🎙 Voice
        </button>
        <button
          className={`px-3 py-1.5 text-sm rounded-md font-medium transition-colors ${mode === 'text' ? 'bg-violet-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          onClick={() => setMode('text')}
          disabled={loading}
        >
          ✏️ Type instead
        </button>
      </div>

      {mode === 'voice' && (
        <div className="flex flex-col gap-3">
          {recorder.state === 'denied' && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
              Microphone access was denied. Please use the text input below or allow microphone access in your browser settings.
            </div>
          )}

          {(recorder.state === 'idle' || recorder.state === 'denied') && (
            <button
              className="flex items-center gap-2 px-5 py-3 bg-gray-900 hover:bg-gray-800 text-white rounded-lg font-medium transition-colors w-fit disabled:opacity-50"
              onClick={() => {
                if (recorder.state === 'denied') { setMode('text'); return; }
                recorder.start();
              }}
              disabled={loading}
            >
              <span className="text-lg">🎙</span> Start Recording
            </button>
          )}

          {recorder.state === 'requesting' && (
            <p className="text-sm text-gray-500">Requesting microphone access…</p>
          )}

          {recorder.state === 'recording' && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                <span className="text-sm font-mono text-gray-700">
                  Recording {formatTime(recorder.elapsed)}
                </span>
                <span className="text-xs text-gray-400">
                  (auto-stops at {formatTime(180)})
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1.5">
                <div
                  className="bg-red-500 h-1.5 rounded-full transition-all"
                  style={{ width: `${Math.min(100, (recorder.elapsed / 180) * 100)}%` }}
                />
              </div>
              <button
                className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium w-fit transition-colors"
                onClick={recorder.stop}
              >
                ⏹ Stop Recording
              </button>
            </div>
          )}

          {(recorder.state === 'stopped' || loading) && (
            <p className="text-sm text-gray-500 flex items-center gap-2">
              <svg className="animate-spin h-4 w-4 text-violet-600" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              Transcribing your answer…
            </p>
          )}
        </div>
      )}

      {mode === 'text' && (
        <div className="flex flex-col gap-3">
          <textarea
            className="w-full h-40 p-3 border border-gray-300 rounded-lg resize-none text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
            placeholder="Type your answer here…"
            value={textAnswer}
            onChange={(e) => setTextAnswer(e.target.value)}
            disabled={loading}
          />
          <button
            className="self-end px-5 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors"
            onClick={handleSubmitText}
            disabled={loading || !textAnswer.trim()}
          >
            {loading ? 'Getting Feedback…' : 'Get Feedback →'}
          </button>
        </div>
      )}
    </div>
  );
}
