import { useCallback, useEffect, useRef, useState } from "react";
import { Menu } from "lucide-react";
import Sidebar from "../components/Sidebar.jsx";
import ChatWindow from "../components/ChatWindow.jsx";
import ChatInput from "../components/ChatInput.jsx";
import QuizPanel from "../components/QuizPanel.jsx";
import Toast from "../components/Toast.jsx";
import { chatApi } from "../api/chatApi.js";
import { getErrorMessage } from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import useTheme from "../hooks/useTheme.js";

export default function Chat() {
  const { user, logout } = useAuth();
  const [theme, toggleTheme] = useTheme();

  const [conversations, setConversations] = useState([]);
  const [convLoading, setConvLoading] = useState(true);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [mode, setMode] = useState("chat");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [error, setError] = useState("");

  const inputRef = useRef(null);
  const activeRef = useRef(null); // lets async replies check the user has not switched chats
  activeRef.current = activeId;

  const loadConversations = useCallback(async () => {
    try {
      setConversations(await chatApi.conversations());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setConvLoading(false);
    }
  }, []);

  useEffect(() => { loadConversations(); }, [loadConversations]);

  const newChat = () => {
    setActiveId(null);
    setMessages([]);
    setMode("chat");
    setDrawerOpen(false);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const selectConversation = async (id) => {
    setMode("chat");
    setDrawerOpen(false);
    setActiveId(id);
    activeRef.current = id;
    setHistoryLoading(true);
    try {
      const data = await chatApi.history(id);
      if (activeRef.current === id) setMessages(data.map(({ role, content }) => ({ role, content })));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setHistoryLoading(false);
    }
  };

  const deleteConversation = async (id) => {
    if (!window.confirm("Delete this chat? This cannot be undone.")) return;
    try {
      await chatApi.remove(id);
      setConversations((list) => list.filter((c) => c.id !== id));
      if (id === activeId) newChat();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const send = async (text, { retry = false } = {}) => {
    const clean = text.trim();
    if (!clean || sending) return;

    const target = activeId;
    setDraft("");
    setMessages((m) => [...(retry ? m.filter((x) => !x.failed) : m), { role: "USER", content: clean }]);
    setSending(true);

    try {
      const data = await chatApi.send({ message: clean, conversationId: target });
      if (activeRef.current === target) {
        setMessages((m) => [...m, { role: "MODEL", content: data.reply }]);
        setActiveId(data.conversationId);
        activeRef.current = data.conversationId;
      }
      loadConversations();
    } catch (err) {
      if (activeRef.current === target) {
        setMessages((m) => m.map((x, i) => (i === m.length - 1 ? { ...x, failed: true } : x)));
      }
      setError(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  const pickSuggestion = (text) => {
    setDraft(text);
    inputRef.current?.focus();
  };

  const title = conversations.find((c) => c.id === activeId)?.title ?? "New chat";
  const tabClass = (name) =>
    `rounded-md px-3 py-1.5 text-sm font-medium transition ${
      mode === name ? "bg-ink text-paper" : "text-muted hover:text-ink"
    }`;

  return (
    <div className="flex h-full">
      <Sidebar
        conversations={conversations}
        loading={convLoading}
        activeId={activeId}
        onSelect={selectConversation}
        onNew={newChat}
        onDelete={deleteConversation}
        user={user}
        onLogout={logout}
        theme={theme}
        onToggleTheme={toggleTheme}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-line bg-paper px-4 py-3">
          <button onClick={() => setDrawerOpen(true)} className="rounded-md p-1.5 hover:bg-ink/10 md:hidden" aria-label="Open menu">
            <Menu size={20} />
          </button>
          <h2 className="min-w-0 flex-1 truncate font-display text-base font-bold">{mode === "quiz" ? "Quiz" : title}</h2>
          <div role="tablist" aria-label="Mode" className="flex gap-1 rounded-lg border border-line bg-card p-1">
            <button role="tab" aria-selected={mode === "chat"} onClick={() => setMode("chat")} className={tabClass("chat")}>Chat</button>
            <button role="tab" aria-selected={mode === "quiz"} onClick={() => setMode("quiz")} className={tabClass("quiz")}>Quiz</button>
          </div>
        </header>

        {mode === "quiz" ? (
          <div className="grid-paper flex-1 overflow-y-auto"><QuizPanel /></div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto">
              <ChatWindow
                messages={messages}
                sending={sending}
                loading={historyLoading}
                onRetry={(m) => send(m.content, { retry: true })}
                onPick={pickSuggestion}
              />
            </div>
            <ChatInput value={draft} onChange={setDraft} onSend={send} disabled={sending || historyLoading} inputRef={inputRef} />
          </>
        )}
      </div>

      <Toast message={error} onClose={() => setError("")} />
    </div>
  );
}
