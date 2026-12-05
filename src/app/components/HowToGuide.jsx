import Link from "next/link";
import { CheckCircle2, ChevronRight, Phone } from "lucide-react";

/** Colour sets per portal: blue for the public site and the Tourism Office, purple for guides. */
const ACCENTS = {
  blue: {
    chip: "border-blue-200 bg-white text-blue-800 hover:bg-blue-50",
    chipNum: "bg-blue-600 text-white",
    num: "bg-blue-600 text-white ring-blue-100",
    line: "bg-blue-100",
    tile: "bg-blue-50 text-blue-700 ring-blue-100",
    check: "text-blue-600",
    button: "bg-blue-600 text-white hover:bg-blue-700",
    border: "border-zinc-200 hover:border-blue-200",
  },
  purple: {
    chip: "border-purple-200 bg-white text-purple-800 hover:bg-purple-50",
    chipNum: "bg-purple-600 text-white",
    num: "bg-purple-600 text-white ring-purple-100",
    line: "bg-purple-100",
    tile: "bg-purple-50 text-purple-700 ring-purple-100",
    check: "text-purple-600",
    button: "bg-purple-600 text-white hover:bg-purple-700",
    border: "border-zinc-200 hover:border-purple-200",
  },
};

const DANGER = {
  chip: "border-red-200 bg-white text-red-700 hover:bg-red-50",
  chipNum: "bg-red-600 text-white",
  num: "bg-red-600 text-white ring-red-100",
  tile: "bg-red-50 text-red-600 ring-red-100",
  check: "text-red-600",
  button: "bg-red-600 text-white hover:bg-red-700",
  border: "border-red-200 bg-red-50/40",
};

function slug(section, index) {
  return section.id || `step-${index + 1}`;
}

/**
 * Visual step-by-step guide used by every How to Use page.
 * sections: [{ id?, icon, title, summary?, steps: string[], href, action, tone?: "danger", note? }]
 */
export function HowToGuide({ sections = [], accent = "blue", jumpLabel = "Jump to" }) {
  const a = ACCENTS[accent] || ACCENTS.blue;

  return (
    <div className="space-y-6">
      {sections.length > 2 ? (
        <nav aria-label="Steps in this guide" className="-mx-1 overflow-x-auto px-1 pb-1">
          <p className="mb-2 text-[10px] font-black uppercase tracking-widest text-zinc-400">{jumpLabel}</p>
          <ol className="flex w-max gap-2">
            {sections.map((section, index) => {
              const tone = section.tone === "danger" ? DANGER : a;
              return (
                <li key={slug(section, index)}>
                  <a
                    href={`#${slug(section, index)}`}
                    className={`inline-flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-xs font-bold no-underline transition-colors ${tone.chip}`}
                  >
                    <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-black ${tone.chipNum}`}>
                      {index + 1}
                    </span>
                    <span className="whitespace-nowrap">{section.title}</span>
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>
      ) : null}

      <ol className="relative">
        {sections.map((section, index) => {
          const { icon: Icon, title, summary, steps = [], href, action, note } = section;
          const tone = section.tone === "danger" ? DANGER : a;
          const last = index === sections.length - 1;
          const isPhone = typeof href === "string" && href.startsWith("tel:");
          return (
            <li key={slug(section, index)} id={slug(section, index)} className="relative scroll-mt-24 pb-5 pl-12 sm:pl-16">
              {!last ? <span aria-hidden className={`absolute bottom-0 left-[1.1rem] top-10 w-0.5 sm:left-[1.6rem] ${a.line}`} /> : null}
              <span
                aria-hidden
                className={`absolute left-0 top-0 flex h-9 w-9 items-center justify-center rounded-full text-sm font-black ring-4 sm:left-1.5 sm:h-10 sm:w-10 ${tone.num}`}
              >
                {index + 1}
              </span>

              <article className={`rounded-2xl border p-4 shadow-sm transition-colors sm:p-5 ${tone.border} ${section.tone === "danger" ? "" : "bg-white"}`}>
                <div className="flex items-start gap-3">
                  {Icon ? (
                    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${tone.tile}`}>
                      <Icon size={20} aria-hidden />
                    </span>
                  ) : null}
                  <div className="min-w-0">
                    <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Step {index + 1}</p>
                    <h2 className="text-base font-black leading-snug text-zinc-900">{title}</h2>
                    {summary ? <p className="mt-1 text-sm leading-relaxed text-zinc-600">{summary}</p> : null}
                  </div>
                </div>

                {note ? (
                  <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">{note}</p>
                ) : null}

                {steps.length ? (
                  <ul className="mt-4 space-y-2">
                    {steps.map((step) => (
                      <li key={step} className="flex items-start gap-2 text-sm leading-relaxed text-zinc-700">
                        <CheckCircle2 size={16} className={`mt-0.5 shrink-0 ${tone.check}`} aria-hidden />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}

                {href && action ? (
                  <div className="mt-4 border-t border-zinc-100 pt-4">
                    {isPhone ? (
                      <a href={href} className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-xs font-black uppercase tracking-widest no-underline ${tone.button}`}>
                        <Phone size={14} /> {action}
                      </a>
                    ) : (
                      <Link href={href} className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-xs font-black uppercase tracking-widest no-underline ${tone.button}`}>
                        {action} <ChevronRight size={14} />
                      </Link>
                    )}
                  </div>
                ) : null}
              </article>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
