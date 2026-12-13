'use client';

import { useRef, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  addDays,
  formatDay,
  monthDays,
  shiftMonth,
  today,
  validDay,
} from '../utils/calendar';

interface Props {
  value: string;
  error?: string;
  onChange: (value: string) => void;
}

export function DepartureDate({ value, error, onChange }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [cursor, setCursor] = useState('');
  const [minimum, setMinimum] = useState('');
  const { offset, dates } = cursor
    ? monthDays(cursor)
    : { offset: 0, dates: [] };
  function move(day: string) {
    if (!validDay(day)) return;
    const next = day < minimum ? minimum : day;
    setCursor(next);
    requestAnimationFrame(() =>
      dialog.current
        ?.querySelector<HTMLButtonElement>('[data-day="' + next + '"]')
        ?.focus(),
    );
  }
  return (
    <div>
      <input type="hidden" name="departureDate" value={value} />
      <button
        type="button"
        id="search-departureDate"
        aria-haspopup="dialog"
        aria-describedby={error ? 'date-error' : undefined}
        className="route-field"
        data-invalid={!!error}
        onClick={() => {
          const now = today();
          setMinimum(now);
          move(validDay(value) && value >= now ? value : now);
          dialog.current?.showModal();
        }}
      >
        <CalendarDays size={21} aria-hidden />
        <span>
          <span className="field-label">Departure date</span>
          {validDay(value) ? (
            formatDay(value)
          ) : (
            <span className="text-muted">Select date</span>
          )}
        </span>
      </button>
      {error && (
        <p id="date-error" className="field-error">
          {error}
        </p>
      )}
      <dialog
        ref={dialog}
        aria-label="Choose departure date"
        className="calendar"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div className="p-3">
          <div className="flex items-center gap-1">
            <h2 aria-live="polite" className="mr-auto pl-2 text-lg font-bold">
              {cursor && formatDay(cursor, { month: 'long', year: 'numeric' })}
            </h2>
            <button
              type="button"
              aria-label="Previous month"
              disabled={cursor.slice(0, 7) <= minimum.slice(0, 7)}
              onClick={() => move(shiftMonth(cursor, -1))}
            >
              <ChevronLeft />
            </button>
            <button
              type="button"
              aria-label="Next month"
              disabled={cursor.startsWith('9999-12')}
              onClick={() => move(shiftMonth(cursor, 1))}
            >
              <ChevronRight />
            </button>
            <button
              type="button"
              aria-label="Close calendar"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </div>
          <div className="grid grid-cols-7 text-center text-sm">
            {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((day) => (
              <span key={day} className="py-3 text-muted">
                {day}
              </span>
            ))}
            {dates.map((day, index) => (
              <button
                type="button"
                key={day}
                data-day={day}
                style={
                  index === 0 ? { gridColumnStart: offset + 1 } : undefined
                }
                disabled={day < minimum}
                tabIndex={day === cursor ? 0 : -1}
                aria-pressed={day === value}
                aria-current={day === minimum ? 'date' : undefined}
                aria-label={formatDay(day)}
                onClick={() => {
                  onChange(day);
                  dialog.current?.close();
                }}
                onKeyDown={(e) => {
                  const steps: Record<string, number> = {
                    ArrowLeft: -1,
                    ArrowRight: 1,
                    ArrowUp: -7,
                    ArrowDown: 7,
                    Home: -(index + offset) % 7,
                    End: 6 - ((index + offset) % 7),
                  };
                  const step = steps[e.key];
                  if (step !== undefined) move(addDays(day, step));
                  else if (e.key === 'PageDown' || e.key === 'PageUp')
                    move(
                      shiftMonth(
                        day,
                        (e.key === 'PageDown' ? 1 : -1) * (e.shiftKey ? 12 : 1),
                      ),
                    );
                  else return;
                  e.preventDefault();
                }}
              >
                {index + 1}
              </button>
            ))}
          </div>
          <p className="mt-3 border-t border-border pt-3 text-center text-xs text-muted">
            Today in India · {minimum && formatDay(minimum)}
          </p>
        </div>
      </dialog>
    </div>
  );
}
