import { CITY_TO_IATA, IATA_TO_CITY } from './airport-codes';

const names: Record<string, string> = {
  DEL: 'Indira Gandhi International Airport',
  BOM: 'Chhatrapati Shivaji Maharaj International Airport',
};
const normalize = (input: string) =>
  input.trim().replace(/\s+/g, ' ').toLowerCase();

const airports = Object.entries(IATA_TO_CITY).map(([code, city]) => {
  const name = names[code];
  const aliases = Object.keys(CITY_TO_IATA).filter(
    (key) => CITY_TO_IATA[key] === code,
  );
  return {
    code,
    city,
    name,
    terms: [
      city.toLowerCase(),
      ...aliases,
      ...(name ? [name.toLowerCase()] : []),
    ],
  };
});

export function airportFor(value: string) {
  const query = normalize(value);
  return airports.find((a) => a.terms.includes(query));
}

export function suggestions(value: string) {
  const query = normalize(value);
  if (!query) return airports.slice(0, 6);
  return airports
    .map((airport) => {
      const { code, terms } = airport;
      const priority =
        code === query.toUpperCase()
          ? 0
          : terms.includes(query)
            ? 1
            : terms.some((t) => t.startsWith(query))
              ? 2
              : terms.some((t) => t.includes(query))
                ? 3
                : 4;
      return { airport, priority };
    })
    .filter((a) => a.priority < 4)
    .sort((a, b) => a.priority - b.priority)
    .slice(0, 8)
    .map((a) => a.airport);
}
