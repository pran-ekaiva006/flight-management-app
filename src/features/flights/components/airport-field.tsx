'use client';

import { useState } from 'react';
import { PlaneLanding, PlaneTakeoff } from 'lucide-react';
import { airportFor, suggestions } from '../utils/airports';

interface Props {
  name: 'origin' | 'destination';
  value: string;
  error?: string;
  onChange: (value: string) => void;
}

export function AirportField({ name, value, error, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const from = name === 'origin';
  const label = from ? 'From' : 'To';
  const Icon = from ? PlaneTakeoff : PlaneLanding;
  const id = 'search-' + name;
  const list = id + '-options';
  const options = open ? suggestions(value) : [];
  const selected = airportFor(value);
  function close() {
    setOpen(false);
    setActive(-1);
  }
  function choose(city: string) {
    onChange(city);
    close();
  }
  return (
    <div className="airport">
      <label className="route-field" data-invalid={!!error} htmlFor={id}>
        <Icon aria-hidden size={21} />
        <span className="min-w-0 flex-1">
          <span className="field-label">{label}</span>
          <input
            name={name}
            id={id}
            value={value}
            title={selected?.city}
            maxLength={100}
            placeholder={from ? 'Departure city' : 'Arrival city'}
            autoComplete="off"
            spellCheck={false}
            role="combobox"
            aria-label={label}
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={open ? list : undefined}
            aria-activedescendant={options[active] ? list + active : undefined}
            aria-invalid={!!error}
            aria-describedby={error ? id + '-error' : undefined}
            onFocus={(event) => {
              event.target.select();
              if (!error) setOpen(true);
            }}
            onClick={() => setOpen(true)}
            onBlur={() => {
              close();
              if (selected && value !== selected.city) onChange(selected.city);
            }}
            onChange={(e) => {
              onChange(e.target.value);
              setOpen(true);
              setActive(-1);
            }}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return;
              if (event.key === 'Escape') {
                close();
                return;
              }
              if (event.key === 'Enter' && options[active]) {
                event.preventDefault();
                choose(options[active].city);
                return;
              }
              if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
              event.preventDefault();
              const count = open ? options.length : suggestions(value).length;
              if (!count) return;
              const next =
                event.key === 'ArrowDown'
                  ? (active + 1) % count
                  : active <= 0
                    ? count - 1
                    : active - 1;
              setOpen(true);
              setActive(next);
              requestAnimationFrame(() =>
                document
                  .getElementById(list + next)
                  ?.scrollIntoView({ block: 'nearest' }),
              );
            }}
          />
        </span>
        {selected && (
          <span className="airport-code" aria-hidden>
            {selected.code}
          </span>
        )}
      </label>
      {error && (
        <p id={id + '-error'} className="field-error">
          {error}
        </p>
      )}
      <span role="status" className="sr-only">
        {open
          ? options.length
            ? `${options.length} ${options.length === 1 ? 'suggestion' : 'suggestions'}. Use arrow keys to explore.`
            : 'No matching airports.'
          : ''}
      </span>
      {open && (
        <div className="suggestions">
          <ul id={list} role="listbox" aria-label={label + ' airports'}>
            {options.map(({ code, city, name }, index) => (
              <li
                role="option"
                key={code}
                id={list + index}
                aria-selected={index === active}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(city)}
              >
                <span>
                  {city}
                  {name && <small>{name}</small>}
                </span>
                <b>{code}</b>
              </li>
            ))}
          </ul>
          {!options.length && (
            <p className="p-4 text-sm">
              No matching airports. Try a city or three-letter code.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
