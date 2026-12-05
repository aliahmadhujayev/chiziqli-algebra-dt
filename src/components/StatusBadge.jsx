import { CheckCircle2, Clock } from 'lucide-react';
import { TOPIC_STATUS } from '../data/topics';

export default function StatusBadge({ status, compact = false }) {
  const isReady = status === TOPIC_STATUS.READY;

  if (isReady) {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 font-semibold text-emerald-800 dark:border-emerald-700/60 dark:bg-emerald-950/60 dark:text-emerald-300 ${
          compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
        }`}
      >
        <CheckCircle2 className="h-3 w-3 shrink-0" />
        <span>Tayyor</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-amber-300/90 bg-amber-50 font-medium text-amber-800 dark:border-amber-700/50 dark:bg-amber-950/50 dark:text-amber-300 ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <Clock className="h-3 w-3 shrink-0" />
      <span>Tez kunda</span>
    </span>
  );
}
