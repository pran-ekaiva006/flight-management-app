'use client';

import { useFormState, useFormStatus } from 'react-dom';
import {
  searchFlightsAction,
  type SearchActionResult,
} from '../actions/search-flights-action';

function SearchButton() {
  const { pending } = useFormStatus();
  return (
    <button
      id="flight-search-submit"
      disabled={pending}
      className="journey-action"
    >
      {pending ? 'Searching…' : 'Search flights'}
    </button>
  );
}

export function FlightSearchForm({
  defaultValues,
}: {
  defaultValues?: {
    origin?: string;
    destination?: string;
    departureDate?: string;
  };
}) {
  const [state, formAction] = useFormState(
    searchFlightsAction,
    {} as SearchActionResult,
  );
  return (
    <form action={formAction} className="space-y-4">
      <p className="text-sm font-medium text-muted">
        One way <span aria-hidden="true">·</span> 1 traveler
      </p>
      <input type="hidden" name="passengers" value="1" />
      <div className="grid grid-cols-2 items-end gap-3 lg:grid-cols-[1fr_1fr_1fr_auto]">
        {(
          [
            ['origin', 'From', 'City or airport code'],
            ['destination', 'To', 'City or airport code'],
            ['departureDate', 'Departure date', ''],
          ] as const
        ).map(([name, label, placeholder]) => (
          <label
            key={name}
            className="grid min-w-0 gap-1.5 text-sm font-semibold"
          >
            {label}
            <input
              id={`search-${name}`}
              type={name === 'departureDate' ? 'date' : 'text'}
              name={name}
              required
              min={
                name === 'departureDate'
                  ? new Date().toISOString().slice(0, 10)
                  : undefined
              }
              defaultValue={defaultValues?.[name]}
              placeholder={placeholder}
              aria-invalid={!!state.fieldErrors?.[name]}
              className="h-11 w-full min-w-0 rounded-lg border border-border bg-surface px-3 text-sm font-normal text-text focus-visible:outline-primary"
            />
          </label>
        ))}
        <SearchButton />
      </div>
      {state.error && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-300">
          {state.error}
        </p>
      )}
    </form>
  );
}
