import { Lightbulb, BookMarked, AlertTriangle } from 'lucide-react';
import { fmtNum, toLatexFrac } from '../utils/mathHelpers';
import { MathTex, RichMath } from './MathTex';

export function FormulaCard({ title, formula, tex, note, accent = 'indigo' }) {
  const styles = {
    indigo:
      'border-indigo-200 bg-indigo-50/70 text-indigo-950 dark:border-indigo-800/70 dark:bg-indigo-950/40 dark:text-indigo-100',
    emerald:
      'border-emerald-200 bg-emerald-50/70 text-emerald-950 dark:border-emerald-800/70 dark:bg-emerald-950/40 dark:text-emerald-100',
    amber:
      'border-amber-200 bg-amber-50/70 text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-100',
  };

  return (
    <div className={`rounded-xl border p-4 sm:p-5 ${styles[accent] || styles.indigo}`}>
      {title && (
        <p className="mb-2 text-xs font-bold uppercase tracking-wider opacity-80">{title}</p>
      )}
      {tex ? (
        <MathTex math={tex} block className="text-base sm:text-lg" />
      ) : (
        <div className="overflow-x-auto font-mono text-base font-bold sm:text-lg">
          <RichMath text={formula} />
        </div>
      )}
      {note && (
        <p className="mt-2 text-sm leading-relaxed opacity-90">
          <RichMath text={note} />
        </p>
      )}
    </div>
  );
}

export function MatrixView({
  matrix,
  label,
  brackets = 'square',
  highlightRow = -1,
  highlightCol = -1,
  augmentCol = -1,
  fractionMode = false,
}) {
  if (!matrix || matrix.length === 0) return null;

  const isDet = brackets === 'bars';
  const borderClass = isDet
    ? 'border-x-2 border-slate-800 dark:border-slate-200 px-3 py-2'
    : 'rounded-lg border-x-4 border-slate-800 dark:border-slate-200 px-3 py-2';

  return (
    <div className="inline-flex flex-col items-center gap-1.5">
      {label && (
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <RichMath text={label} />
        </span>
      )}
      <div className={`inline-block bg-white/70 dark:bg-slate-900/70 ${borderClass}`}>
        <div className="grid gap-1.5 text-sm font-semibold sm:text-base">
          {matrix.map((row, rIdx) => (
            <div key={rIdx} className="flex items-center gap-2">
              {row.map((val, cIdx) => {
                const isHighlighted = rIdx === highlightRow || cIdx === highlightCol;
                const hasAugment = augmentCol > 0 && cIdx === augmentCol;
                const isNum = typeof val === 'number';

                return (
                  <span
                    key={cIdx}
                    className={`inline-flex min-w-[2.75rem] items-center justify-center rounded-md px-1.5 py-1 text-center ${
                      hasAugment
                        ? 'border-l-2 border-dashed border-indigo-400 pl-3 dark:border-indigo-500'
                        : ''
                    } ${
                      isHighlighted
                        ? 'bg-indigo-100 text-indigo-900 dark:bg-indigo-900/70 dark:text-indigo-100'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {isNum ? (
                      fractionMode ? (
                        <MathTex math={toLatexFrac(val)} />
                      ) : (
                        <MathTex math={fmtNum(val)} />
                      )
                    ) : (
                      <RichMath text={val} />
                    )}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TipBox({ title = 'Muhim eslatma', children, variant = 'tip' }) {
  const isWarning = variant === 'warning';
  const Icon = isWarning ? AlertTriangle : Lightbulb;

  return (
    <div
      className={`flex gap-3 rounded-xl border p-4 ${
        isWarning
          ? 'border-amber-300 bg-amber-50/80 text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-100'
          : 'border-sky-200 bg-sky-50/80 text-sky-950 dark:border-sky-800/70 dark:bg-sky-950/40 dark:text-sky-100'
      }`}
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0" />
      <div className="space-y-1 text-sm leading-relaxed sm:text-base">
        <p className="font-bold">
          <RichMath text={title} />
        </p>
        <div>{typeof children === 'string' ? <RichMath text={children} /> : children}</div>
      </div>
    </div>
  );
}

export function SectionTitle({ children }) {
  return (
    <h3 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
      <BookMarked className="h-5 w-5 shrink-0 text-indigo-600 dark:text-indigo-400" />
      <span>{typeof children === 'string' ? <RichMath text={children} /> : children}</span>
    </h3>
  );
}
