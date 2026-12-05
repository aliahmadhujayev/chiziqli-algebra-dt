export default function MatrixInput({
  matrix,
  onChange,
  label,
  brackets = 'square',
}) {
  const handleCellChange = (rIdx, cIdx, raw) => {
    const parsed = raw === '' || raw === '-' ? raw : Number(raw);
    const next = matrix.map((row, r) =>
      row.map((cell, c) => (r === rIdx && c === cIdx ? (Number.isNaN(parsed) ? 0 : parsed) : cell)),
    );
    onChange(next);
  };

  const borderClass =
    brackets === 'bars'
      ? 'border-x-2 border-slate-800 dark:border-slate-200 px-2.5 py-2'
      : 'rounded-lg border-x-4 border-slate-800 dark:border-slate-200 px-2.5 py-2';

  return (
    <div className="inline-flex flex-col items-start gap-1.5">
      {label && (
        <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
          {label}
        </span>
      )}
      <div className={`max-w-full overflow-x-auto bg-white dark:bg-slate-900 ${borderClass}`}>
        <div className="grid gap-1.5">
          {matrix.map((row, rIdx) => (
            <div key={rIdx} className="flex items-center gap-1.5">
              {row.map((cell, cIdx) => (
                <input
                  key={cIdx}
                  type="number"
                  step="any"
                  value={cell}
                  onChange={(e) => handleCellChange(rIdx, cIdx, e.target.value)}
                  className="w-12 rounded-lg border border-slate-300 bg-slate-50 px-1 py-1.5 text-center font-mono text-sm font-bold text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-white sm:w-14 sm:text-base"
                  aria-label={`${label || 'Matritsa'} [${rIdx + 1}, ${cIdx + 1}]`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function normalizeMatrix(matrix) {
  return matrix.map((row) => row.map((v) => (v === '' || v === '-' ? 0 : Number(v) || 0)));
}
