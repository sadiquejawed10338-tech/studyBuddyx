import { useState } from "react";
import { Loader2, RotateCcw } from "lucide-react";
import { quizApi } from "../api/chatApi.js";
import { getErrorMessage } from "../api/axios.js";

const MAX_NOTES = 6000;

export default function QuizPanel() {
  const [notes, setNotes] = useState("");
  const [count, setCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [questions, setQuestions] = useState(null);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);

  const reset = () => {
    setQuestions(null);
    setIndex(0);
    setPicked(null);
    setScore(0);
    setError("");
  };

  const generate = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await quizApi.generate({ notes: notes.trim(), count });
      setQuestions(data);
      setIndex(0);
      setPicked(null);
      setScore(0);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const choose = (i) => {
    if (picked !== null) return;
    setPicked(i);
    if (i === questions[index].answerIndex) setScore((s) => s + 1);
  };

  // ---------- setup ----------
  if (!questions) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-6">
        <h2 className="font-display text-2xl font-bold">Quiz yourself on your notes</h2>
        <p className="mt-1 text-muted">Paste what you are studying and StudyBuddy writes multiple-choice questions from it.</p>

        <label htmlFor="quiz-notes" className="mt-5 block text-sm font-medium">Your notes</label>
        <textarea
          id="quiz-notes"
          value={notes}
          maxLength={MAX_NOTES}
          onChange={(e) => setNotes(e.target.value)}
          rows={10}
          placeholder="Paste a chapter summary, lecture notes, or any text you want to be tested on."
          className="input mt-1.5 resize-y"
        />
        <p className="mt-1 text-right text-xs text-muted">{notes.length}/{MAX_NOTES}</p>

        <div className="mt-3 flex flex-wrap items-end gap-4">
          <div>
            <label htmlFor="quiz-count" className="block text-sm font-medium">Questions</label>
            <select id="quiz-count" value={count} onChange={(e) => setCount(Number(e.target.value))} className="input mt-1.5 w-28">
              {[3, 5, 8, 10].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <button onClick={generate} disabled={loading || notes.trim().length < 40} className="btn-primary">
            {loading && <Loader2 size={16} className="animate-spin" />}
            {loading ? "Writing questions" : "Generate quiz"}
          </button>
        </div>
        {notes.trim().length > 0 && notes.trim().length < 40 && (
          <p className="mt-2 text-sm text-muted">Add a little more text (at least 40 characters) to build a quiz.</p>
        )}
        {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">{error}</p>}
      </div>
    );
  }

  // ---------- finished ----------
  const finished = index >= questions.length;
  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="mx-auto w-full max-w-xl px-4 py-12 text-center">
        <p className="font-display text-5xl font-bold">{score}/{questions.length}</p>
        <p className="mt-2 text-lg">{pct >= 80 ? "Strong result." : pct >= 50 ? "Good start. Review the ones you missed." : "Worth another pass through your notes."}</p>
        <div className="mt-6 flex justify-center gap-3">
          <button onClick={() => { setIndex(0); setPicked(null); setScore(0); }} className="btn-primary"><RotateCcw size={16} /> Retry this quiz</button>
          <button onClick={reset} className="rounded-lg border border-line bg-card px-4 py-2.5 text-sm font-semibold hover:border-pen">New quiz</button>
        </div>
      </div>
    );
  }

  // ---------- question ----------
  const q = questions[index];
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6">
      <div className="mb-4 flex items-center justify-between text-sm text-muted">
        <span>Question {index + 1} of {questions.length}</span>
        <span>Score {score}</span>
      </div>
      <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
        <div className="h-full bg-pen transition-all" style={{ width: `${(index / questions.length) * 100}%` }} />
      </div>

      <h2 className="font-display text-xl font-bold leading-snug">{q.question}</h2>

      <ul className="mt-5 space-y-2.5">
        {q.options.map((opt, i) => {
          const isAnswer = i === q.answerIndex;
          const isPicked = i === picked;
          let style = "border-line bg-card hover:border-pen";
          if (picked !== null) {
            if (isAnswer) style = "border-green-600 bg-green-50 dark:bg-green-950/40";
            else if (isPicked) style = "border-red-600 bg-red-50 dark:bg-red-950/40";
            else style = "border-line bg-card opacity-60";
          }
          return (
            <li key={i}>
              <button
                onClick={() => choose(i)}
                disabled={picked !== null}
                className={`w-full rounded-xl border px-4 py-3 text-left text-[15px] transition ${style}`}
              >
                {opt}
                {picked !== null && isAnswer && <span className="ml-2 text-sm font-semibold text-green-700 dark:text-green-400">Correct</span>}
                {picked !== null && isPicked && !isAnswer && <span className="ml-2 text-sm font-semibold text-red-700 dark:text-red-400">Your answer</span>}
              </button>
            </li>
          );
        })}
      </ul>

      {picked !== null && (
        <div className="mt-5" role="status">
          {q.explanation && <p className="rounded-xl border-l-4 border-l-pen bg-card px-4 py-3 text-sm">{q.explanation}</p>}
          <button onClick={() => { setIndex(index + 1); setPicked(null); }} className="btn-primary mt-4">
            {index + 1 === questions.length ? "See results" : "Next question"}
          </button>
        </div>
      )}
    </div>
  );
}
