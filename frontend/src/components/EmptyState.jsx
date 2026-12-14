const SUGGESTIONS = [
  "Explain recursion with a worked example and a trace table.",
  "Make a 3-day revision plan for data structures and algorithms.",
  "Summarize these notes in 5 bullet points:\n\n",
  "What is the difference between TCP and UDP? Compare them in a table.",
];

export default function EmptyState({ onPick }) {
  return (
    <div className="grid-paper flex h-full flex-col items-center justify-center px-5 py-10 text-center">
      <h1 className="font-display text-3xl font-bold sm:text-4xl">What are you studying today?</h1>
      <p className="mt-3 max-w-md text-muted">
        Ask a question, paste your notes, or open the Quiz tab to test yourself on them.
      </p>
      <div className="mt-8 grid w-full max-w-2xl gap-3 sm:grid-cols-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => onPick(s)}
            className="rounded-xl border border-line bg-card px-4 py-3 text-left text-sm shadow-sm transition hover:border-pen hover:shadow active:scale-[0.99]"
          >
            {s.trim()}
          </button>
        ))}
      </div>
    </div>
  );
}
