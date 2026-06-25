interface Props {
  transcript: string;
  onConfirm: () => void;
  onRetry: () => void;
  loading: boolean;
}

const MIN_TRANSCRIPT_LENGTH = 10;

export function TranscriptReview({ transcript, onConfirm, onRetry, loading }: Props) {
  const isEmpty = transcript.trim().length < MIN_TRANSCRIPT_LENGTH;

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold text-gray-700">Your transcript</h3>
      {isEmpty ? (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-800">
          Didn't catch that — the recording may have been silent or too short. Please try again.
        </div>
      ) : (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm text-gray-800 leading-relaxed">
          {transcript}
        </div>
      )}
      <div className="flex gap-2">
        {!isEmpty && (
          <button
            className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? 'Analyzing…' : 'Looks good, get feedback →'}
          </button>
        )}
        <button
          className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition-colors"
          onClick={onRetry}
          disabled={loading}
        >
          Try again
        </button>
      </div>
    </div>
  );
}
