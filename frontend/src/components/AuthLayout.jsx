export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-full lg:grid-cols-2">
      <aside className="grid-paper-dark relative hidden flex-col justify-between overflow-hidden bg-side p-12 text-sidetext lg:flex" style={{
        backgroundImage:
          "linear-gradient(rgb(255 255 255 / 0.05) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.05) 1px, transparent 1px)",
        backgroundSize: "28px 28px",
      }}>
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-md bg-mark font-display text-lg font-bold text-markink">S</span>
          <span className="font-display text-xl font-bold">StudyBuddy</span>
        </div>

        <div className="max-w-md space-y-4">
          <div className="ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-md bg-mark px-4 py-2.5 text-[15px] text-markink">
            Why does binary search need a sorted array?
          </div>
          <div className="w-fit max-w-[95%] rounded-2xl rounded-bl-md border border-white/15 border-l-4 border-l-pen bg-white/5 px-4 py-3 text-[15px] leading-relaxed">
            Each step throws away half the range by comparing with the middle element. That only works if everything left of the middle is smaller and everything right is larger.
          </div>
        </div>

        <p className="font-display text-3xl font-bold leading-tight">Ask, check your understanding, then quiz yourself.</p>
      </aside>

      <main className="flex items-center justify-center bg-paper px-5 py-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="grid h-8 w-8 place-items-center rounded-md bg-mark font-display font-bold text-markink">S</span>
            <span className="font-display text-lg font-bold">StudyBuddy</span>
          </div>
          <h1 className="font-display text-3xl font-bold">{title}</h1>
          <p className="mt-2 text-muted">{subtitle}</p>
          <div className="mt-7">{children}</div>
          <p className="mt-6 text-center text-sm text-muted">{footer}</p>
        </div>
      </main>
    </div>
  );
}
