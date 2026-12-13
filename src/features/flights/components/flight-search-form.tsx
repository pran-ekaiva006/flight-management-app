'use client';

import { useRef, useState, useTransition, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeftRight, ArrowRight, Search, UserRound } from 'lucide-react';
import { searchFlightsAction } from '../actions/search-flights-action';
import {
  parseSearch,
  searchFields,
  type RouteFields,
  type SearchErrors,
} from '../schemas/flight-search-schema';
import { airportFor } from '../utils/airports';
import { formatDay } from '../utils/calendar';
import { AirportField } from './airport-field';
import { DepartureDate } from './departure-date';

// Read the entry's URL on a history restore, even when Next reuses
// the original server component tree for the homepage.
export function HomeSearch({ demoDate }: { demoDate?: string }) {
  const params = useSearchParams();
  const fields = searchFields(Object.fromEntries(params));
  return <FlightSearchForm defaultValues={fields} demoDate={demoDate} />;
}

interface Props {
  defaultValues: RouteFields;
  initialErrors?: SearchErrors;
  demoDate?: string;
}

export function FlightSearchForm({
  defaultValues,
  initialErrors = {},
  demoDate,
}: Props) {
  const router = useRouter();
  const [fields, setFields] = useState(() => ({
    ...defaultValues,
    origin: airportFor(defaultValues.origin)?.city ?? defaultValues.origin,
    destination:
      airportFor(defaultValues.destination)?.city ?? defaultValues.destination,
  }));
  const [errors, setErrors] = useState(initialErrors);
  const [failed, setFailed] = useState(false);
  const lock = useRef(false);
  const [checking, setChecking] = useState(false);
  const [navigating, startNavigation] = useTransition();
  const pending = checking || navigating;

  function update(changes: Partial<RouteFields>) {
    const next = { ...fields, ...changes };
    setFields(next);
    setFailed(false);
    if (Object.keys(errors).length) {
      const result = parseSearch(next);
      setErrors(result.ok ? {} : result.errors);
    }
  }
  function invalid(errors: SearchErrors) {
    setErrors(errors);
    const field = errors.origin
      ? 'origin'
      : errors.destination
        ? 'destination'
        : errors.departureDate
          ? 'departureDate'
          : 'submit';
    requestAnimationFrame(() =>
      document.getElementById('search-' + field)?.focus(),
    );
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current || pending) return;
    const result = parseSearch(fields);
    if (!result.ok) {
      invalid(result.errors);
      return;
    }
    const data = new FormData(event.currentTarget);
    lock.current = true;
    setChecking(true);
    setErrors({});
    setFailed(false);
    try {
      const response = await searchFlightsAction(data);
      if (response.errors) {
        invalid(response.errors);
        return;
      }
      const url = response.url;
      // Keep the submitted draft on Back, without replacing prior result URLs.
      if (location.pathname === '/')
        window.history.replaceState(
          null,
          '',
          new URL(url, location.origin).search,
        );
      startNavigation(() => {
        if (location.pathname + location.search === url) router.refresh();
        else router.push(url);
      });
    } catch {
      setFailed(true);
    } finally {
      lock.current = false;
      setChecking(false);
    }
  }
  return (
    <form
      className="flight-search"
      aria-label="Flight search"
      onSubmit={submit}
      method="get"
      action="/search"
    >
      <input type="hidden" name="passengers" value="1" />
      <fieldset disabled={pending}>
        <div className="search-options">
          <span>
            <ArrowRight size={17} /> One way
          </span>
          <span>
            <UserRound size={16} /> 1 traveler
          </span>
          {demoDate && (
            <button
              type="button"
              className="demo-route"
              onClick={() =>
                update({
                  origin: 'Delhi',
                  destination: 'Mumbai',
                  departureDate: demoDate,
                })
              }
            >
              Try DEL → BOM ·{' '}
              {formatDay(demoDate, { day: 'numeric', month: 'short' })}
            </button>
          )}
        </div>
        <div className="search-controls">
          <div className="airport-pair">
            <AirportField
              name="origin"
              value={fields.origin}
              error={errors.origin}
              onChange={(origin) => update({ origin })}
            />
            <AirportField
              name="destination"
              value={fields.destination}
              error={errors.destination}
              onChange={(destination) => update({ destination })}
            />
            <button
              type="button"
              className="swap"
              aria-label="Swap airports"
              onClick={() =>
                update({
                  origin: fields.destination,
                  destination: fields.origin,
                })
              }
            >
              <ArrowLeftRight size={18} />
            </button>
          </div>
          <DepartureDate
            value={fields.departureDate}
            error={errors.departureDate}
            onChange={(departureDate) => update({ departureDate })}
          />
          <button
            id="search-submit"
            type="submit"
            className="search-submit"
            aria-busy={pending}
          >
            <Search size={19} aria-hidden />
            {pending ? 'Searching…' : failed ? 'Try again' : 'Search flights'}
          </button>
        </div>
      </fieldset>
      <div role="status" className="sr-only">
        {pending ? 'Searching for flights…' : ''}
      </div>
      {Object.keys(errors).length > 0 && (
        <p
          role="alert"
          className={errors.passengers ? 'field-error' : 'sr-only'}
        >
          {Object.values(errors).join(' ')}
        </p>
      )}
      {failed && (
        <p role="alert" className="field-error">
          We couldn’t complete your search. Check your connection and try again.
        </p>
      )}
    </form>
  );
}
