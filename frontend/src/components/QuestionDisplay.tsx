interface Props {
  question: string;
  questionType: 'behavioral' | 'technical';
}

export function QuestionDisplay({ question, questionType }: Props) {
  return (
    <div className="bg-violet-50 border border-violet-200 rounded-lg p-5">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xs font-semibold uppercase tracking-wide text-violet-600 bg-violet-100 px-2 py-0.5 rounded">
          {questionType}
        </span>
        <span className="text-xs text-gray-500">Interview Question</span>
      </div>
      <p className="text-gray-900 text-base leading-relaxed font-medium">{question}</p>
    </div>
  );
}
