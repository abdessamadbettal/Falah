"use client";

import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { Article } from "@/components/article";
import { Faq } from "@/components/faq";
import { useDict } from "@/components/locale";
import {
  brandCls,
  cardCls,
  Field,
  Input,
  lineCls,
  mutedCls,
  ToolShell,
} from "@/components/ui";
import { faqJsonLd, JsonLd } from "@/lib/json-ld";
import type { ToolArticle } from "@/lib/articles";
import { fracLabel, type Heirs, solve, toNum } from "@/lib/inheritance";

/* ---------------------------------- page ---------------------------------- */

export default function InheritanceClient({ article }: { article: ToolArticle }) {
  const d = useDict();
  const t = d.tools.inheritance;
  const [estate, setEstate] = useState("100000");
  const [heirs, setHeirs] = useState<Heirs>({
    husband: false,
    wives: 0,
    sons: 0,
    daughters: 0,
    father: false,
    mother: false,
    grandfather: false,
    grandmother: false,
    brothers: 0,
    sisters: 0,
  });

  const estateNum = Math.max(0, parseFloat(estate) || 0);
  const anyHeir =
    heirs.husband || heirs.wives > 0 || heirs.sons > 0 || heirs.daughters > 0 ||
    heirs.father || heirs.mother || heirs.grandfather || heirs.grandmother ||
    heirs.brothers > 0 || heirs.sisters > 0;
  const result = anyHeir ? solve(heirs, t) : null;

  const reduce = useReducedMotion();
  const set = <K extends keyof Heirs>(key: K, value: Heirs[K]) =>
    setHeirs((h) => ({ ...h, [key]: value }));

  const countInput = (label: string, key: keyof Heirs, max = 20) => (
    <Field label={label}>
      <Input
        type="number"
        min={0}
        max={max}
        value={heirs[key] as number}
        onChange={(e) => set(key, Math.max(0, Math.min(max, Number(e.target.value) || 0)) as never)}
      />
    </Field>
  );

  const checkbox = (label: string, key: keyof Heirs, disabled = false) => (
    <label className={`flex items-center gap-2 text-sm font-medium ${disabled ? "opacity-40" : ""}`}>
      <input
        type="checkbox"
        className="size-4 accent-emerald-700 dark:accent-emerald-400"
        checked={heirs[key] as boolean}
        disabled={disabled}
        onChange={(e) => set(key, e.target.checked as never)}
      />
      {label}
    </label>
  );

  return (
    <ToolShell icon="ph:tree-structure" title={t.title} side={t.side} intro={t.intro} wide>
      <JsonLd data={faqJsonLd(t.faq)} />
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className={`${cardCls} space-y-5 p-5`}>
          <Field label={t.estate} hint={t.estateHint}>
            <Input inputMode="decimal" value={estate} onChange={(e) => setEstate(e.target.value)} />
          </Field>
          <div>
            <p className="mb-2 text-sm font-semibold">{t.spouse}</p>
            <div className="grid grid-cols-2 items-end gap-3">
              {checkbox(t.husband, "husband", heirs.wives > 0)}
              {countInput(t.wivesLabel, "wives", 4)}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold">{t.descendants}</p>
            <div className="grid grid-cols-2 gap-3">
              {countInput(t.sonsLabel, "sons")}
              {countInput(t.daughtersLabel, "daughters")}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold">{t.ascendants}</p>
            <div className="grid grid-cols-2 gap-2">
              {checkbox(t.father, "father")}
              {checkbox(t.mother, "mother")}
              {checkbox(t.grandfather, "grandfather", heirs.father)}
              {checkbox(t.grandmother, "grandmother", heirs.mother)}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold">{t.siblings}</p>
            <div className="grid grid-cols-2 gap-3">
              {countInput(t.brothersLabel, "brothers")}
              {countInput(t.sistersLabel, "sisters")}
            </div>
          </div>
        </div>

        <div className="space-y-4 self-start">
          {result && result.shares.length > 0 ? (
            <div className={`overflow-hidden rounded-2xl border ${lineCls} bg-white dark:bg-zinc-900/60`}>
              <div className={`flex items-center justify-between border-b ${lineCls} bg-zinc-50 px-5 py-3 text-xs font-semibold uppercase tracking-wide dark:bg-zinc-900`}>
                <span>{t.heir}</span>
                <span>{t.amount}</span>
              </div>
              <ul className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                {result.shares.map((s, i) => {
                  const frac = toNum(s.fraction);
                  return (
                    <li key={s.label} className="px-5 py-4">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="font-medium">{s.label}</span>
                        <span className="font-mono text-sm" dir="ltr">
                          {(estateNum * frac).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center gap-3">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                          <motion.div
                            className="h-full rounded-full bg-emerald-600 dark:bg-emerald-400"
                            initial={reduce ? false : { width: 0 }}
                            animate={{ width: `${Math.min(100, frac * 100)}%` }}
                            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: reduce ? 0 : i * 0.04 }}
                          />
                        </div>
                        <span className={`shrink-0 font-mono text-xs ${brandCls}`} dir="ltr">
                          {fracLabel(s.fraction)}
                          {s.perPerson ? (
                            <span className={`ms-1 ${mutedCls}`}>{t.each(fracLabel(s.perPerson))}</span>
                          ) : null}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : (
            <p className={`${cardCls} p-5 text-sm ${mutedCls}`}>{t.selectPrompt}</p>
          )}
          {result?.notes.map((note) => (
            <p key={note} className={`text-xs leading-relaxed ${mutedCls}`}>• {note}</p>
          ))}
          <p className="rounded-xl border border-amber-400/60 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900 dark:border-amber-300/30 dark:bg-amber-300/10 dark:text-amber-200">
            {t.disclaimer}
          </p>
        </div>
      </div>

      <Article {...article} />
      <Faq eyebrow={t.faqEyebrow} heading={t.faqH2} items={t.faq} />
    </ToolShell>
  );
}
