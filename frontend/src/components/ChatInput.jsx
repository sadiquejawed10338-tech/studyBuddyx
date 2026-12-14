import { useEffect } from "react";
import { SendHorizontal } from "lucide-react";

const MAX = 2000;

export default function ChatInput({ value, onChange, onSend, disabled, inputRef }) {
  // grow with content, up to a cap
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [value, inputRef]);

  const canSend = value.trim().length > 0 && !disabled;

  const submit = () => {
    if (canSend) onSend(value);
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="border-t border-line bg-paper/90 px-4 pb-4 pt-3 backdrop-blur">
      <div className="mx-auto flex w-full max-w-3xl items-end gap-2 rounded-2xl border border-line bg-card p-2 shadow-sm focus-within:border-pen focus-within:ring-2 focus-within:ring-pen/25">
        <label htmlFor="chat-input" className="sr-only">Message</label>
        <textarea
          id="chat-input"
          ref={inputRef}
          rows={1}
          value={value}
          maxLength={MAX}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Ask anything. Shift+Enter for a new line."
          className="max-h-44 flex-1 resize-none bg-transparent px-2 py-2 text-[15px] placeholder:text-muted/70 focus:outline-none"
        />
        <button
          onClick={submit}
          disabled={!canSend}
          aria-label="Send message"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-pen text-white transition hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <SendHorizontal size={18} />
        </button>
      </div>
      {value.length > MAX * 0.8 && (
        <p className="mx-auto mt-1.5 max-w-3xl text-right text-xs text-muted">{value.length}/{MAX}</p>
      )}
    </div>
  );
}
