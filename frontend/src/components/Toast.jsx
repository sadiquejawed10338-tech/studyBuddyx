import { useEffect } from "react";
import { X } from "lucide-react";

export default function Toast({ message, onClose }) {
  useEffect(() => {
    if (!message) return undefined;
    const t = setTimeout(onClose, 6000);
    return () => clearTimeout(t);
  }, [message, onClose]);

  if (!message) return null;
  return (
    <div role="alert" className="fixed bottom-24 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-start gap-3 rounded-xl bg-red-600 px-4 py-3 text-sm text-white shadow-lg">
      <p className="flex-1">{message}</p>
      <button onClick={onClose} aria-label="Dismiss error" className="rounded p-0.5 hover:bg-white/20"><X size={16} /></button>
    </div>
  );
}
