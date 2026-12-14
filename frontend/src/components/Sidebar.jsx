import { LogOut, Moon, Plus, Sun, Trash2, X } from "lucide-react";

function Skeleton() {
  return (
    <div className="space-y-2 px-3 py-2" aria-hidden="true">
      {[70, 90, 55, 80].map((w) => (
        <div key={w} className="h-9 animate-pulse rounded-lg bg-white/10" style={{ width: `${w}%` }} />
      ))}
    </div>
  );
}

export default function Sidebar({
  conversations, loading, activeId, onSelect, onNew, onDelete,
  user, onLogout, theme, onToggleTheme, open, onClose,
}) {
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-ink/50 md:hidden" onClick={onClose} aria-hidden="true" />}
      <aside
        aria-label="Conversations"
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-side text-sidetext transition-transform duration-200 motion-reduce:transition-none md:static md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-4 pb-3 pt-4">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-md bg-mark font-display text-base font-bold text-markink">S</span>
            <span className="font-display text-lg font-bold">StudyBuddy</span>
          </div>
          <button onClick={onClose} className="rounded-md p-1.5 hover:bg-white/10 md:hidden" aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <div className="px-3 pb-2">
          <button
            onClick={onNew}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-mark px-3 py-2.5 text-sm font-semibold text-markink transition hover:brightness-95 active:scale-[0.98]"
          >
            <Plus size={16} /> New chat
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-2">
          {loading ? (
            <Skeleton />
          ) : conversations.length === 0 ? (
            <p className="px-2 py-3 text-sm text-sidetext/60">Your chats will appear here after you send a message.</p>
          ) : (
            <ul className="space-y-1">
              {conversations.map((c) => {
                const active = c.id === activeId;
                return (
                  <li key={c.id} className="group relative">
                    <button
                      onClick={() => onSelect(c.id)}
                      aria-current={active ? "true" : undefined}
                      className={`w-full truncate rounded-lg px-3 py-2 pr-10 text-left text-sm transition ${
                        active ? "bg-white/15 font-medium" : "text-sidetext/80 hover:bg-white/10"
                      }`}
                    >
                      {c.title}
                    </button>
                    <button
                      onClick={() => onDelete(c.id)}
                      aria-label={`Delete chat: ${c.title}`}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-sidetext/70 hover:bg-white/10 hover:text-white md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100"
                    >
                      <Trash2 size={15} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </nav>

        <div className="flex items-center justify-between gap-2 border-t border-white/10 px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{user?.name}</p>
            <p className="truncate text-xs text-sidetext/60">{user?.email}</p>
          </div>
          <div className="flex shrink-0 gap-1">
            <button
              onClick={onToggleTheme}
              className="rounded-md p-2 hover:bg-white/10"
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
              {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button onClick={onLogout} className="rounded-md p-2 hover:bg-white/10" aria-label="Log out">
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
