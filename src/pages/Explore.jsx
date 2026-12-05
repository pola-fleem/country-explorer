import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useCountries } from "../hooks/useCountries.jsx";
import { norm, fmtCompact } from "../lib/format.js";
import { APP_NAME } from "../config.js";
import Globe from "../components/Globe.jsx";
import FlagWall from "../components/FlagWall.jsx";
import CountryTable from "../components/CountryTable.jsx";
import { CloseIcon, GridIcon, SearchIcon, TableIcon } from "../components/Icons.jsx";

gsap.registerPlugin(useGSAP);

const SORTS = {
  name: (firstCountry, secondCountry) => firstCountry.name.localeCompare(secondCountry.name),
  region: (firstCountry, secondCountry) => firstCountry.region.localeCompare(secondCountry.region) || (firstCountry.subregion || "").localeCompare(secondCountry.subregion || "") || firstCountry.name.localeCompare(secondCountry.name),
  pop: (firstCountry, secondCountry) => (secondCountry.population ?? -1) - (firstCountry.population ?? -1),
  area: (firstCountry, secondCountry) => secondCountry.area - firstCountry.area,
};

export function ListState({ status, error, retry, children }) {
  if (status === "loading")
    return (
      <div aria-busy="true" className="grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-3 xl:grid-cols-4">
        {[...Array(12)].map((_, i) => <div key={i}><div className="skeleton h-24 w-36" /><div className="skeleton mt-3 h-4 w-28" /><div className="skeleton mt-2 h-3 w-20" /></div>)}
      </div>
    );
  if (status === "error")
    return (
      <div role="alert" className="rounded-xl bg-red-50 p-5 text-red-900 shadow-sm">
        <p className="font-semibold">Couldn’t load the countries.</p>
        <p className="mt-1 text-sm">{error}. Check your internet connection, then try again.</p>
        <button onClick={retry} className="press mt-3 rounded-lg bg-red-900 px-4 py-2 text-sm font-medium text-white">Try again</button>
      </div>
    );
  return children;
}

export default function Explore() {
  const { status, list, error, retry, byCode } = useCountries();
  const [params, setParams] = useSearchParams();
  const searchQuery = params.get("q") || "";
  const region = params.get("region") || "";
  const language = params.get("lang") || "";
  const sort = SORTS[params.get("sort")] ? params.get("sort") : "name";
  const view = params.get("view") === "table" ? "table" : "flags";

  const updateFilter = useCallback((key, value) => setParams((currentParams) => {
    const nextParams = new URLSearchParams(currentParams);
    if (value) nextParams.set(key, value);
    else nextParams.delete(key);
    return nextParams;
  }, { replace: true }), [setParams]);

  const [text, setText] = useState(searchQuery);
  useEffect(() => { setText(searchQuery); }, [searchQuery]);
  useEffect(() => {
    if (text === searchQuery) return undefined;
    const timeoutId = setTimeout(() => updateFilter("q", text.trim()), 200);
    return () => clearTimeout(timeoutId);
  }, [text]);

  const regions = useMemo(() => [...new Set(list.map((country) => country.region).filter(Boolean))].sort(), [list]);
  const languages = useMemo(() => [...new Set(list.flatMap((country) => country.languages))].sort((firstLanguage, secondLanguage) => firstLanguage.localeCompare(secondLanguage)), [list]);
  const index = useMemo(() => new Map(list.map((country) => [country.code, norm([country.name, country.official, country.capital, country.code, country.nameAr].join(" "))])), [list]);

  const items = useMemo(() => {
    const normalizedQuery = norm(searchQuery);
    return list
      .filter((country) => (!region || country.region === region) && (!language || country.languages.includes(language)) && (!normalizedQuery || index.get(country.code).includes(normalizedQuery)))
      .sort(SORTS[sort]);
  }, [list, searchQuery, region, language, sort, index]);

  const [hover, setHover] = useState(null);
  const timer = useRef();
  const preview = useCallback((code) => { clearTimeout(timer.current); timer.current = setTimeout(() => setHover(code), code ? 90 : 0); }, []);
  const hc = hover ? byCode.get(hover) : null;
  const focus = useMemo(() => (hc?.latlng ? { lon: hc.latlng[1], lat: hc.latlng[0] } : null), [hc]);

  useEffect(() => { document.title = APP_NAME; }, []);

  const root = useRef(null);
  const first = useRef(true);
  const sig = `${searchQuery}|${region}|${language}|${sort}|${view}`;
  useGSAP(() => {
    if (status !== "ready") return undefined;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tiles = gsap.utils.toArray("[data-tile]");
      if (first.current) {
        first.current = false;
        gsap.from(tiles.slice(0, 16), { autoAlpha: 0, y: 14, duration: 0.5, ease: "power3.out", stagger: 0.03, clearProps: "all" });
      } else {
        gsap.fromTo("[data-results]", { autoAlpha: 0.4 }, { autoAlpha: 1, duration: 0.22, ease: "power2.out", clearProps: "all" });
      }
    });
    return () => mm.revert();
  }, { dependencies: [status, sig], scope: root, revertOnUpdate: true });

  const chip = (on) => `press rounded-full px-3.5 py-1.5 text-sm shadow-sm ${on ? "bg-ink text-white" : "bg-paper text-ink2 hover:shadow-md"}`;
  const filtered = region || language || searchQuery;
  const layoutClass = view === "table"
    ? "grid min-w-0 gap-8 2xl:grid-cols-[minmax(0,1fr)_26rem] 2xl:gap-10"
    : "grid min-w-0 gap-8 md:grid-cols-[minmax(0,1fr)_18rem] lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_26rem] xl:gap-10";

  return (
    <div ref={root} className={layoutClass}>
      <section className="min-w-0">
        <h1 className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">Explore the world’s countries</h1>
        <p className="mt-3 max-w-prose text-lg text-ink2">
          Search by name, capital or Arabic name. Open a country for its facts, the weather in its capital, and a currency converter.
        </p>

        <div className="mt-8 flex flex-col gap-3">
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink3"><SearchIcon /></span>
              <input
                value={text} onChange={(event) => setText(event.target.value)}
                placeholder="Search a country, capital or code" aria-label="Search a country, capital or code"
                className="field h-12 w-full pl-11 pr-11 text-base"
              />
              {text && (
                <button onClick={() => { setText(""); updateFilter("q", ""); }} aria-label="Clear search" className="press press-hover absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-ink3"><CloseIcon size={18} /></button>
              )}
            </div>
            <div role="group" aria-label="View" className="flex self-end rounded-[10px] bg-paper p-1 shadow-sm sm:self-auto">
              {[["flags", "Flags", GridIcon], ["table", "Table", TableIcon]].map(([id, name, Icon]) => (
                <button key={id} onClick={() => updateFilter("view", id === "flags" ? "" : id)} aria-pressed={view === id} aria-label={`${name} view`}
                  className={`press grid h-10 w-11 place-items-center rounded-lg ${view === id ? "bg-ink text-white" : "text-ink2"}`}><Icon /></button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Region">
            <button onClick={() => updateFilter("region", "")} aria-pressed={!region} className={chip(!region)}>All regions</button>
            {regions.map((regionName) => <button key={regionName} onClick={() => updateFilter("region", regionName)} aria-pressed={region === regionName} className={chip(region === regionName)}>{regionName}</button>)}
          </div>

          <div className="flex flex-wrap gap-3">
            <label className="flex min-w-0 items-center gap-2 text-sm text-ink2">Language
              <select value={language} onChange={(event) => updateFilter("lang", event.target.value)} className="field h-10 max-w-[11rem] px-3 text-sm text-ink">
                <option value="">Any</option>
                {languages.map((languageName) => <option key={languageName} value={languageName}>{languageName}</option>)}
              </select>
            </label>
            <label className="flex min-w-0 items-center gap-2 text-sm text-ink2">Sort by
              <select value={sort} onChange={(event) => updateFilter("sort", event.target.value === "name" ? "" : event.target.value)} className="field h-10 px-3 text-sm text-ink">
                <option value="name">Name</option><option value="region">Continent</option><option value="pop">Population</option><option value="area">Area</option>
              </select>
            </label>
          </div>
        </div>

        <p aria-live="polite" className="mt-7 text-sm text-ink3">
              {status === "ready" ? `${items.length} of ${list.length} countries` : "\u00A0"}
        </p>

        <div className="mt-4 min-w-0" data-results>
          <ListState status={status} error={error} retry={retry}>
            {items.length === 0 ? (
              <div className="rounded-xl bg-paper p-6 shadow-sm">
                <p className="font-semibold">No countries match {searchQuery ? `“${searchQuery}”` : "these filters"}.</p>
                <p className="mt-1 text-ink2">Check the spelling, or remove a filter.</p>
                {filtered && <button onClick={() => { setText(""); setParams({}, { replace: true }); }} className="press mt-4 rounded-lg bg-ink px-4 py-2 text-sm font-medium text-white">Clear all filters</button>}
              </div>
            ) : view === "table" ? (
              <CountryTable items={items} sort={sort} onSort={(sortKey) => updateFilter("sort", sortKey === "name" ? "" : sortKey)} onPreview={preview} />
            ) : (
              <FlagWall items={items} onPreview={preview} />
            )}
          </ListState>
        </div>
      </section>

      <aside className={view === "table" ? "hidden 2xl:block" : "hidden md:block"} aria-label="Globe">
        <div className="sticky top-24">
          <Globe focus={focus} highlight={hc?.ccn3} label={hc ? `Globe centred on ${hc.name}` : "Slowly turning globe"} />
          <p aria-live="polite" className="mt-6 min-h-[3.5rem] text-center">
            {hc ? (<><span className="block font-display text-xl font-semibold">{hc.name}</span><span className="text-sm text-ink2">{hc.capital ? `${hc.capital}. ` : ""}{hc.population != null ? `${fmtCompact(hc.population)} people` : "Population not available"}</span></>)
              : <span className="text-sm text-ink3">Point at a country to find it on the globe. Drag the globe to turn it.</span>}
          </p>
        </div>
      </aside>
    </div>
  );
}
