import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Check, Copy, RotateCcw } from "lucide-react";

function textOf(node) {
  if (typeof node === "string") return node;
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (node?.props) return textOf(node.props.children);
  return "";
}

function CodeBlock({ children }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(textOf(children));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable: ignore */
    }
  };

  return (
    <div className="relative">
      <button
        onClick={copy}
        className="absolute right-2 top-2 flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-xs text-sidetext hover:bg-white/20"
        aria-label="Copy code"
      >
        {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? "Copied" : "Copy"}
      </button>
      <pre>{children}</pre>
    </div>
  );
}

export default function MessageBubble({ message, onRetry }) {
  if (message.role === "USER") {
    return (
      <div className="flex flex-col items-end gap-1.5">
        <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-mark px-4 py-2.5 text-[15px] leading-relaxed text-markink">
          {message.content}
        </div>
        {message.failed && (
          <button onClick={() => onRetry(message)} className="flex items-center gap-1.5 text-xs font-medium text-red-600 hover:underline dark:text-red-400">
            <RotateCcw size={13} /> Not sent. Retry
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex">
      <div className="md min-w-0 max-w-full rounded-2xl rounded-bl-md border border-line border-l-4 border-l-pen bg-card px-4 py-3 text-[15px] shadow-sm">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ pre: CodeBlock }}>
          {message.content}
        </ReactMarkdown>
      </div>
    </div>
  );
}
