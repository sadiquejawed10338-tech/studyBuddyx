import { useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble.jsx";
import EmptyState from "./EmptyState.jsx";

function TypingIndicator() {
  return (
    <div className="flex" role="status" aria-label="StudyBuddy is typing">
      <div className="dots rounded-2xl rounded-bl-md border border-line border-l-4 border-l-pen bg-card px-4 py-3.5">
        <span /><span /><span />
      </div>
    </div>
  );
}

export default function ChatWindow({ messages, sending, loading, onRetry, onPick }) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, sending]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-6" aria-busy="true">
        {[60, 85, 45].map((w, i) => (
          <div key={w} className={`h-14 animate-pulse rounded-2xl bg-line ${i % 2 ? "" : "ml-auto"}`} style={{ width: `${w}%` }} />
        ))}
      </div>
    );
  }

  if (messages.length === 0 && !sending) return <EmptyState onPick={onPick} />;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 px-4 py-6">
      {messages.map((m, i) => (
        <MessageBubble key={i} message={m} onRetry={onRetry} />
      ))}
      {sending && <TypingIndicator />}
      <div ref={endRef} />
    </div>
  );
}
