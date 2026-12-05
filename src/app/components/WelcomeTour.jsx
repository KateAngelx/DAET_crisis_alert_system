"use client";

import React from "react";
import { ArrowLeft, CheckCircle2, ChevronRight, Hand, Loader2, MousePointerClick } from "lucide-react";

/** Header gradient and button colour per portal. */
const THEMES = {
  tourist: {
    hero: "from-blue-600 via-blue-600 to-sky-500",
    bar: "bg-blue-600",
    button: "bg-blue-600 hover:bg-blue-700",
    tip: "border-blue-100 bg-blue-50 text-blue-950",
    tipIcon: "text-blue-600",
  },
  guide: {
    hero: "from-purple-700 via-purple-600 to-fuchsia-500",
    bar: "bg-purple-600",
    button: "bg-purple-700 hover:bg-purple-800",
    tip: "border-purple-100 bg-purple-50 text-purple-950",
    tipIcon: "text-purple-600",
  },
  admin: {
    hero: "from-slate-900 via-slate-800 to-blue-700",
    bar: "bg-blue-700",
    button: "bg-slate-900 hover:bg-slate-800",
    tip: "border-slate-200 bg-slate-50 text-slate-900",
    tipIcon: "text-blue-700",
  },
};

/**
 * The first-time welcome pop-up for tourists, guides and the Tourism Office.
 * steps: [{ icon, title, where, detail }]
 */
export function WelcomeTour({
  theme = "tourist",
  greeting = "Welcome to CONNECT-DAET",
  steps,
  step,
  onStep,
  onSkip,
  onFinish,
  finishing = false,
  error = "",
  finishLabel = "I'm ready",
  titleId = "welcome-tour-title",
}) {
  const t = THEMES[theme] || THEMES.tourist;
  const current = steps[step];
  const Icon = current.icon || Hand;
  const last = step === steps.length - 1;

  return (
    <div className="fixed inset-0 z-[2400] flex items-end justify-center bg-zinc-950/70 p-3 backdrop-blur-sm sm:items-center sm:p-6 animate-in fade-in duration-200">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex max-h-[92dvh] w-full max-w-md flex-col overflow-hidden rounded-3xl bg-white shadow-2xl animate-in zoom-in-95 duration-200"
      >
        <div className={`relative overflow-hidden bg-gradient-to-br px-6 pb-6 pt-5 text-white ${t.hero}`}>
          {/* Soft decorative circles */}
          <span aria-hidden className="absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/10" />
          <span aria-hidden className="absolute -bottom-16 right-16 h-32 w-32 rounded-full bg-white/10" />
          <div className="relative flex items-center justify-between gap-3">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/85">{greeting}</p>
            <button
              type="button"
              onClick={onSkip}
              disabled={finishing}
              className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-white hover:bg-white/25 disabled:opacity-50"
            >
              Skip
            </button>
          </div>
          <div className="relative mt-5 flex items-center gap-4">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/20 ring-1 ring-white/30">
              <Icon size={32} aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-black uppercase tracking-widest text-white/75">
                Step {step + 1} of {steps.length}
              </p>
              <h2 id={titleId} className="text-xl font-black leading-tight tracking-tight">{current.title}</h2>
            </div>
          </div>
        </div>

        {/* Progress: tap a segment to jump to that step */}
        <div className="flex gap-1.5 px-6 pt-4" aria-label="Progress">
          {steps.map((item, index) => (
            <button
              key={item.title}
              type="button"
              onClick={() => onStep(index)}
              aria-label={`Go to step ${index + 1}: ${item.title}`}
              aria-current={index === step ? "step" : undefined}
              className={`h-1.5 flex-1 rounded-full transition-colors ${index <= step ? t.bar : "bg-zinc-200 hover:bg-zinc-300"}`}
            />
          ))}
        </div>

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-6 py-5">
          <div className={`flex items-start gap-3 rounded-2xl border p-3.5 ${t.tip}`}>
            <MousePointerClick size={18} className={`mt-0.5 shrink-0 ${t.tipIcon}`} aria-hidden />
            <p className="text-sm font-bold leading-relaxed">{current.where}</p>
          </div>
          <p className="text-sm leading-relaxed text-zinc-600">{current.detail}</p>
          {error ? (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-bold text-red-800">{error}</p>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-zinc-100 px-6 py-4">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => onStep(step - 1)}
              disabled={finishing}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-xs font-black uppercase tracking-widest text-zinc-600 hover:bg-zinc-100 disabled:opacity-50"
            >
              <ArrowLeft size={15} /> Back
            </button>
          ) : <span />}
          {last ? (
            <button
              type="button"
              onClick={onFinish}
              disabled={finishing}
              className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-5 text-xs font-black uppercase tracking-widest text-white disabled:opacity-60 ${t.button}`}
            >
              {finishing ? <Loader2 size={15} className="animate-spin" /> : <CheckCircle2 size={15} />} {finishLabel}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onStep(step + 1)}
              className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-5 text-xs font-black uppercase tracking-widest text-white ${t.button}`}
            >
              Next <ChevronRight size={15} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
