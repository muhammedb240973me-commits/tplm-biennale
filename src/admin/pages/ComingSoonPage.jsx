import React from "react";
import { HelpCircle, Compass, FileText, Sparkles } from "lucide-react";

const META = {
  quiz: {
    icon: HelpCircle,
    title: "Daily Quiz Manager",
    badge: "Coming Next",
    description:
      "Upload daily MCQ quiz drops, set unlock dates & XP rewards, lock correct answers securely in Postgres RPCs, and inspect attempt analytics.",
    planned: [
      "Create & schedule daily quiz questions with 4 options",
      "Auto-score server-side & award XP without exposing answers",
      "Publish/unpublish toggle & live participation counts",
    ],
  },
  "treasure-hunt": {
    icon: Compass,
    title: "Treasure Hunt Builder",
    badge: "Coming Next",
    description:
      "Manage the 7 Rungs clues, secret passphrases, Instagram riddle answers, and printable venue QR codes for Palappettippara.",
    planned: [
      "Add clues, hints, secret answer keys & unlock schedules",
      "Support text, MCQ, and on-site QR venue verification",
      "Track how many students unlocked each rung",
    ],
  },
  writeups: {
    icon: FileText,
    title: "Writeup Analysis & Moderation",
    badge: "Coming Next",
    description:
      "Review, approve, score, and analyze student reflections and Etched Wall writeups before showcasing highlights on the public site.",
    planned: [
      "Approve / reject queue for public Etched Wall submissions",
      "Keyword, theme, and participation insights across sectors",
      "One-click bonus XP awards for standout student entries",
    ],
  },
};

export default function ComingSoonPage({ moduleKey }) {
  const info = META[moduleKey] || META.quiz;
  const Icon = info.icon;

  return (
    <div className="mx-auto max-w-2xl py-8">
      <div className="relative overflow-hidden rounded-3xl border border-dashed border-cream/20 bg-concrete/70 p-7 sm:p-10">
        <span className="absolute inset-x-0 top-0 h-[3px] spectrum-bar opacity-60" />

        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-amberGlow/30 bg-amberGlow/15 text-amberGlow">
          <Icon className="h-7 w-7" />
        </div>

        <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-cream/15 bg-obsidian px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-amberGlow">
          <Sparkles className="h-3 w-3" />
          {info.badge}
        </span>

        <h2 className="mt-3 font-display text-2xl font-bold text-cream sm:text-3xl">
          {info.title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-cream/65">
          {info.description}
        </p>

        <div className="mt-6 rounded-2xl border border-cream/10 bg-obsidian/70 p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-cream/45">
            Planned Capabilities
          </p>
          <ul className="mt-3 space-y-2 text-sm text-cream/75">
            {info.planned.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amberGlow" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}