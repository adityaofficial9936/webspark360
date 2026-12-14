import { MousePointer2 } from "lucide-react";

export function ProductMock() {
  return (
    <div className="relative mx-auto w-full max-w-lg">
      <div className="rounded-card border border-border-dark bg-navy-900 p-4 shadow-lg">
        {/* Browser chrome */}
        <div className="flex items-center gap-2 border-b border-border-dark pb-3">
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="ml-2 rounded-full border border-border-dark bg-ink-950/60 px-3 py-0.5 font-mono text-[11px] text-white/70">
            webspark360.com
          </span>
        </div>

        {/* Website UI inside mock */}
        <div className="mt-4 space-y-4 rounded-btn border border-border-dark bg-ink-950/70 p-5">
          <div className="flex items-center justify-between">
            <div className="h-3 w-20 rounded bg-white/80" />
            <div className="flex gap-2">
              <div className="h-2.5 w-10 rounded bg-white/20" />
              <div className="h-2.5 w-10 rounded bg-white/20" />
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <div className="h-4 w-3/4 rounded bg-white" />
            <div className="h-2.5 w-full rounded bg-white/25" />
            <div className="h-2.5 w-2/3 rounded bg-white/25" />
          </div>

          <div className="relative flex items-center gap-3 pt-1">
            <span className="inline-flex h-8 items-center rounded-lg bg-coral-500 px-3.5 text-xs font-semibold text-ink-950">
              Get Started
            </span>
            <span className="inline-flex h-8 items-center rounded-lg border border-white/15 px-3.5 text-xs font-medium text-white/80">
              View Work
            </span>
            <MousePointer2
              aria-hidden="true"
              className="hero-pointer -ml-3 mt-4 h-6 w-6 fill-coral-500 text-white"
              strokeWidth={1.75}
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-2">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="rounded-lg border border-border-dark bg-navy-900/90 p-2.5"
              >
                <div className="h-2 w-8 rounded bg-coral-500/70" />
                <div className="mt-2 h-2 w-full rounded bg-white/20" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Two neutral process floating cards */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:mt-0">
        <div className="sm:absolute sm:-left-5 sm:-bottom-4 rounded-btn border border-border-dark bg-navy-900/95 px-3.5 py-2 shadow-md backdrop-blur">
          <p className="font-mono text-[11px] font-medium text-white/90">
            New enquiry received
          </p>
        </div>
        <div className="sm:absolute sm:-right-4 sm:-top-4 rounded-btn border border-border-dark bg-navy-900/95 px-3.5 py-2 shadow-md backdrop-blur">
          <p className="font-mono text-[11px] font-medium text-coral-500">
            Quotation sent
          </p>
        </div>
      </div>
    </div>
  );
}
