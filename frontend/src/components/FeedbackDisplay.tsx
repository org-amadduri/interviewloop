interface Props {
  feedback: string;
  sampleResponse: string;
  onReRecord: () => void;
  onReset: () => void;
}

export function FeedbackDisplay({ feedback, sampleResponse, onReRecord, onReset }: Props) {
  return (
    <div className="flex flex-col gap-5">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-5">
        <h3 className="text-sm font-semibold text-blue-800 mb-2">Feedback</h3>
        <p className="text-sm text-blue-900 leading-relaxed">{feedback}</p>
      </div>
      <div className="bg-green-50 border border-green-200 rounded-lg p-5">
        <h3 className="text-sm font-semibold text-green-800 mb-2">Sample Strong Answer</h3>
        <p className="text-sm text-green-900 leading-relaxed">{sampleResponse}</p>
      </div>
      <div className="flex gap-3">
        <button
          className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium transition-colors"
          onClick={onReRecord}
        >
          🎙 Practice Again
        </button>
        <button
          className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition-colors"
          onClick={onReset}
        >
          ← New Job Description
        </button>
      </div>
    </div>
  );
}
