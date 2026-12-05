import { useMemo, useState } from "react";
import { geoDistance } from "d3-geo";
import { useCountries } from "../hooks/useCountries.jsx";
import Globe, { hasCountryGeometry } from "../components/Globe.jsx";
import { norm } from "../lib/format.js";

const MAX_DISTANCE = 12000;
const distanceKm = (guessedCountry, targetCountry) => Math.round(geoDistance([guessedCountry.latlng[1], guessedCountry.latlng[0]], [targetCountry.latlng[1], targetCountry.latlng[0]]) * 6371);
const proximityLabel = (distance) => {
  if (distance >= 8000) return "Far";
  if (distance >= 4000) return "Quite far";
  if (distance >= 1500) return "Getting warmer";
  if (distance >= 500) return "Close";
  return "Very close";
};
const heatColor = (distance) => {
  const closeness = Math.max(0, Math.min(1, 1 - distance / MAX_DISTANCE));
  const farColor = [220, 87, 76];
  const nearColor = [44, 157, 105];
  const rgb = farColor.map((channel, index) => Math.round(channel + (nearColor[index] - channel) * closeness));
  return `rgb(${rgb.join(",")})`;
};

export default function GamePage() {
  const { list } = useCountries();
  const candidates = useMemo(() => list.filter((country) => country.latlng?.length === 2 && country.latlng[0] > -89 && country.ccn3 && hasCountryGeometry(country.ccn3)), [list]);
  const [round, setRound] = useState(() => ({ target: candidates[Math.floor(Math.random() * candidates.length)], guesses: [] }));
  const [message, setMessage] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [query, setQuery] = useState("");
  const [activeSuggestion, setActiveSuggestion] = useState(0);
  const [focusedCountry, setFocusedCountry] = useState(null);
  const won = round.guesses.some((guess) => guess.code === round.target?.code);
  const colors = Object.fromEntries(round.guesses.map((guess) => [guess.ccn3, guess.color]));
  const suggestions = useMemo(() => {
    const term = norm(query);
    if (!term) return [];
    return candidates
      .map((country) => ({ country, name: norm(country.name), official: norm(country.official), arabic: norm(country.nameAr), code: norm(country.code) }))
      .filter((item) => item.name.includes(term) || item.official.includes(term) || item.arabic.includes(term) || item.code.includes(term))
      .sort((firstMatch, secondMatch) => Number(!firstMatch.name.startsWith(term)) - Number(!secondMatch.name.startsWith(term)) || firstMatch.country.name.localeCompare(secondMatch.country.name))
      .slice(0, 7)
      .map((item) => item.country);
  }, [candidates, query]);

  const newRound = () => {
    const options = candidates.filter((country) => country.code !== round.target?.code);
    const target = options[Math.floor(Math.random() * options.length)] || candidates[0];
    setRound({ target, guesses: [] });
    setMessage("");
    setFeedback(null);
    setQuery("");
    setFocusedCountry(null);
  };

  const guessCountry = (country) => {
    if (!country || !round.target || won) return;
    if (round.guesses.some((guess) => guess.code === country.code)) {
      setMessage(`You already guessed ${country.name}.`);
      setQuery("");
      return;
    }
    const distance = country.code === round.target.code ? 0 : distanceKm(country, round.target);
    const color = heatColor(distance);
    const previousGuess = round.guesses[0];
    setRound((current) => ({ ...current, guesses: [{ ...country, distance, color }, ...current.guesses] }));
    setFocusedCountry(country);
    setQuery("");
    setActiveSuggestion(0);
    setFeedback({ distance, color, solved: distance === 0 });
    if (distance === 0) {
      setMessage("");
    } else if (!previousGuess) {
      setMessage(`${country.name} is about ${distance.toLocaleString()} km away. This is your first guess.`);
    } else {
      const difference = Math.abs(previousGuess.distance - distance);
      const comparison = distance < previousGuess.distance
        ? `${difference.toLocaleString()} km closer than your last guess.`
        : distance > previousGuess.distance
          ? `${difference.toLocaleString()} km farther than your last guess.`
          : "The same distance as your last guess.";
      setMessage(`${country.name} is about ${distance.toLocaleString()} km away. ${comparison}`);
    }
  };

  const submitSearch = (event) => {
    event.preventDefault();
    if (suggestions[activeSuggestion]) guessCountry(suggestions[activeSuggestion]);
    else if (query.trim()) setMessage("Choose a country from the suggestions to make your guess.");
  };

  return (
    <div className="mx-auto grid max-w-6xl items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(16rem,22rem)] lg:grid-cols-[minmax(0,1fr)_minmax(22rem,26rem)] lg:gap-10 xl:gap-12">
      <aside aria-label="Interactive globe" className="mx-auto w-full max-w-[25rem] md:sticky md:top-28 md:col-start-2 md:row-start-1">
        <Globe interactive={false} idleSpin={false} focus={focusedCountry ? { lon: focusedCountry.latlng[1], lat: focusedCountry.latlng[0] } : null} countryColors={colors} label={focusedCountry ? `Globe centred on ${focusedCountry.name}` : "Still globe. Search for a country to make a guess."} />
        <div aria-live="polite" className="mt-5 flex min-h-10 items-center justify-center">
          <span className="inline-flex max-w-full items-start gap-2 rounded-full bg-paper px-4 py-2 text-sm font-semibold text-ink shadow-sm">
            <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: feedback?.color || "#9aadb0" }} aria-hidden="true" />
            <span className="min-w-0 break-words text-center">{feedback ? (feedback.solved ? "You got it!" : proximityLabel(feedback.distance)) : "Make a guess to see how close you are"}</span>
          </span>
        </div>
      </aside>

      <section className="w-full min-w-0 text-center md:col-start-1 md:row-start-1 md:text-left">
        <h1 className="font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl lg:text-4xl">Find the hidden country</h1>

        <form onSubmit={submitSearch} className="mx-auto mt-7 flex w-full max-w-md flex-col gap-3 md:mx-0">
          <div className="relative min-w-0 flex-1">
            <input
              value={query}
              onChange={(event) => { setQuery(event.target.value); setActiveSuggestion(0); setMessage(""); }}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown" && suggestions.length) { event.preventDefault(); setActiveSuggestion((index) => (index + 1) % suggestions.length); }
                if (event.key === "ArrowUp" && suggestions.length) { event.preventDefault(); setActiveSuggestion((index) => (index - 1 + suggestions.length) % suggestions.length); }
                if (event.key === "Escape") setQuery("");
              }}
              placeholder="Search for a country"
              aria-label="Search for a country to guess"
              aria-autocomplete="list"
              aria-controls="country-suggestions"
              aria-expanded={suggestions.length > 0 && !won}
              disabled={won}
              className="field h-12 w-full px-4 text-base"
            />
            {suggestions.length > 0 && !won && (
              <ul id="country-suggestions" role="listbox" className="absolute inset-x-0 top-[calc(100%+6px)] z-10 max-h-72 overflow-y-auto rounded-xl bg-paper py-1 shadow-lg">
                {suggestions.map((country, index) => (
                  <li key={country.code} role="option" aria-selected={activeSuggestion === index}>
                    <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => guessCountry(country)} className={`w-full px-4 py-2.5 text-left text-sm ${activeSuggestion === index ? "bg-[var(--bg)]" : "hover:bg-[var(--bg)]"}`}>
                      <span className="font-medium">{country.name}</span><span className="ml-2 text-ink3">{country.code}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button type="submit" disabled={won || suggestions.length === 0} className="press rounded-lg bg-ink px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45">Guess</button>
          <button type="button" onClick={newRound} className="press rounded-lg bg-paper px-4 py-2.5 text-sm font-medium text-ink shadow-sm">{won ? "Play again" : "Choose another country"}</button>
        </form>
        {won ? (
          <div role="status" className="win-celebration relative mx-auto mt-6 flex w-full max-w-md items-center gap-4 overflow-hidden rounded-2xl bg-emerald-50 px-5 py-5 text-left shadow-sm md:mx-0">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-emerald-600 text-white shadow-sm">
              <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m5 12 4 4L19 6" />
              </svg>
            </div>
            <div className="relative z-[1] min-w-0">
              <h2 className="font-display text-xl font-bold text-emerald-950">You found the country!</h2>
              <p className="mt-1 text-sm text-emerald-900">{round.target.name} · {round.guesses.length} {round.guesses.length === 1 ? "guess" : "guesses"}</p>
            </div>
            <div className="win-confetti" aria-hidden="true"><span /><span /><span /><span /><span /><span /></div>
          </div>
        ) : (
          <p aria-live="polite" className="mx-auto mt-4 min-h-6 max-w-md text-sm text-ink2 md:mx-0">{message || (round.guesses.length ? `${round.guesses.length} ${round.guesses.length === 1 ? "guess" : "guesses"}` : "Start typing to see country suggestions.")}</p>
        )}

        <div className="mt-5 flex flex-col items-center gap-2 text-sm text-ink2 md:items-start" aria-label="Guess distance colors">
          <span className="font-medium">Guess distance</span>
          <span className="h-2.5 w-48 rounded-full" style={{ background: "linear-gradient(90deg, #dc574c, #2c9d69)" }} aria-hidden="true" />
          <span className="flex w-48 justify-between text-xs text-ink3"><span>Far</span><span>Close</span></span>
        </div>

        {round.guesses.length > 0 && (
          <ol className="mx-auto mt-7 w-full max-w-md space-y-2 text-left md:mx-0" aria-label="Your guesses">
            {round.guesses.map((guess) => (
              <li key={guess.code} className="flex items-center justify-between gap-4 rounded-lg bg-paper/70 px-3 py-3 shadow-sm">
                <span className="font-medium">{guess.name}{guess.code === round.target.code && <span className="ml-2 text-sm text-ink3">Found</span>}</span>
                <span className="text-sm text-ink2">{guess.distance === 0 ? "0 km" : `${guess.distance.toLocaleString()} km`}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
