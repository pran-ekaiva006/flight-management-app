'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { SORT_LABELS } from '../types/flight';

/**
 * ─── Sort Controls ──────────────────────────────────────
 * Client component that updates the URL sort param.
 */
export function FlightSortControls() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sort = searchParams.get('sort');
  const currentSort =
    sort && Object.hasOwn(SORT_LABELS, sort) ? sort : 'price_asc';

  function handleSortChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const params = new URLSearchParams(searchParams.toString());
    params.set('sort', e.target.value);
    router.push(`/search?${params.toString()}`);
  }

  return (
    <div className="flex items-center gap-2">
      <label
        htmlFor="sort-flights"
        className="sr-only sm:not-sr-only text-xs font-bold text-muted uppercase tracking-wider"
      >
        Sort by
      </label>
      <select
        id="sort-flights"
        value={currentSort}
        onChange={handleSortChange}
        className="min-h-11 max-w-44 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium
                   text-text shadow-sm transition-colors cursor-pointer
                   focus-visible:outline-[var(--focus)]
                   hover:border-border"
      >
        {Object.entries(SORT_LABELS).map(([value, label]) => (
          <option
            key={value}
            value={value}
            className="bg-card text-text font-medium"
          >
            {label}
          </option>
        ))}
      </select>
    </div>
  );
}
