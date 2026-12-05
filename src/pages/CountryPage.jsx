import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { geocodeCapital } from "../api/geocode.js";
import { useCountries } from "../hooks/useCountries.jsx";
import { useSaved } from "../hooks/useSaved.jsx";
import { fmtNumber, density } from "../lib/format.js";
import { prefersReduced } from "../lib/motion.js";
import { APP_NAME } from "../config.js";
import Globe from "../components/Globe.jsx";
import Flag from "../components/Flag.jsx";
import WeatherBlock from "../components/WeatherBlock.jsx";
import Converter from "../components/Converter.jsx";
import { BookmarkIcon, CompareIcon, ExternalIcon } from "../components/Icons.jsx";
import BackButton from "../components/BackButton.jsx";

gsap.registerPlugin(useGSAP);

function CountUp({ value }) {
  const ref = useRef(null);
  useEffect(() => {
    const element = ref.current;
    if (prefersReduced()) { element.textContent = fmtNumber(value); return undefined; }
    const counter = { currentValue: 0 };
    const tween = gsap.to(counter, { currentValue: value, duration: 1, ease: "power3.out", onUpdate: () => { element.textContent = fmtNumber(counter.currentValue); }, onComplete: () => { element.textContent = fmtNumber(value); } });
    return () => tween.kill();
  }, [value]);
  return <span ref={ref}>{fmtNumber(value)}</span>;
}

const Section = ({ title, children }) => (
  <section className="soft-divider-top mt-12 pt-8">
    <h2 className="mb-5 font-display text-2xl font-semibold tracking-tight">{title}</h2>
    {children}
  </section>
);
const Fact = ({ label, children }) => (
  <div className="soft-divider-bottom py-3">
    <dt className="text-sm text-ink3">{label}</dt>
    <dd className="mt-0.5 text-[17px]">{children}</dd>
  </div>
);

export default function CountryPage() {
  const { code = "" } = useParams();
  const countryCode = code.toUpperCase();
  const location = useLocation();
  const { byCode } = useCountries();
  const { has, toggle } = useSaved();
  const country = byCode.get(countryCode);
  const root = useRef(null);

  const [locationPoint, setLocationPoint] = useState(null);
  useEffect(() => {
    setLocationPoint(null);
    if (!country) return undefined;
    const abortController = new AbortController();
    (async () => {
      if (country.capital) {
        try {
          const geocodedLocation = await geocodeCapital(country.capital, country.cca2, abortController.signal);
          if (geocodedLocation) { setLocationPoint({ lat: geocodedLocation.latitude, lon: geocodedLocation.longitude, capital: true }); return; }
        } catch (error) { if (abortController.signal.aborted) return; }
      }
      setLocationPoint(country.latlng ? { lat: country.latlng[0], lon: country.latlng[1], capital: false } : { none: true });
    })();
    return () => abortController.abort();
  }, [country?.code]);

  useEffect(() => { document.title = country ? `${country.name} | ${APP_NAME}` : APP_NAME; }, [country]);

  useGSAP(() => {
    if (!country) return undefined;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .fromTo("[data-flag]", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.8, clearProps: "clipPath" })
        .from("[data-title]", { autoAlpha: 0, y: 16, duration: 0.55, stagger: 0.07, clearProps: "all" }, 0.2);
    });
    return () => mm.revert();
  }, { dependencies: [country?.code], scope: root, revertOnUpdate: true });

  const back = <BackButton />;

  if (!country)
    return (
      <div>{back}<h1 className="font-display text-3xl font-bold">No country has the code “{countryCode}”.</h1>
        <p className="mt-2 text-ink2">Go back to the list and pick a country from there.</p>
        <Link to="/explore" className="press mt-5 inline-block rounded-lg bg-ink px-4 py-2 text-sm font-medium text-white">See all countries</Link></div>
    );

  const saved = has(country.code);
  const capital = country.capitals[0];
  const focus = country.latlng ? { lon: country.latlng[1], lat: country.latlng[0] } : null;
  const marker = locationPoint?.capital ? [locationPoint.lon, locationPoint.lat] : null;
  const populationDensity = density(country);
  const mapPoint = locationPoint && !locationPoint.none ? locationPoint : null;

  return (
    <div ref={root}>
      {back}
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <aside className="lg:col-start-2 lg:row-start-1" aria-label="Location on the globe">
          <div className="mx-auto max-w-[22rem] lg:sticky lg:top-24 lg:max-w-none">
            <Globe focus={focus} highlight={country.ccn3} marker={marker} label={`Globe centred on ${country.name}`} />
            <p className="mt-5 text-center text-sm text-ink3">
              {!capital ? "This country has no capital." : locationPoint?.capital ? `${capital}, the capital, is marked.` : locationPoint ? `The location of ${capital} wasn’t found.` : `Finding ${capital}…`} Drag the globe to turn it.
              {mapPoint && (
                <> <a className="inline-flex items-center gap-1 text-accent underline" target="_blank" rel="noreferrer"
                  href={`https://www.openstreetmap.org/?mlat=${mapPoint.lat}&mlon=${mapPoint.lon}#map=6/${mapPoint.lat}/${mapPoint.lon}`}>Open the map <ExternalIcon size={14} /></a></>
              )}
            </p>
          </div>
        </aside>

        <div className="lg:col-start-1 lg:row-start-1">
          <header className="flex flex-col gap-6 md:flex-row md:items-end">
            <span data-flag className="self-start"><Flag key={country.code} c={country} className="max-h-44 w-auto max-w-[17rem] rounded-[4px]" /></span>
            <div>
              <h1 data-title className="font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">{country.name}</h1>
              <p data-title className="mt-2 text-lg text-ink2">{country.official}</p>
              {country.nameAr && <p data-title lang="ar" dir="rtl" className="mt-1 text-xl text-ink2">{country.nameAr}</p>}
              <p data-title className="mt-2 text-ink3">{[country.subregion, country.region].filter(Boolean).filter((regionName, index, regions) => regions.indexOf(regionName) === index).join(", ")}</p>
            </div>
          </header>

          <div className="mt-7 flex flex-wrap gap-2">
            <button onClick={() => toggle(country.code)} aria-pressed={saved} className={`press inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium shadow-sm ${saved ? "bg-accent text-white" : "bg-paper"}`}>
              <BookmarkIcon filled={saved} size={18} /> {saved ? "Saved" : "Save country"}
            </button>
            <Link to={`/compare?a=${country.code}`} state={{ returnTo: `${location.pathname}${location.search}` }} className="press press-hover inline-flex items-center gap-2 rounded-lg bg-paper px-4 py-2.5 text-sm font-medium shadow-sm"><CompareIcon size={18} /> Compare with another country</Link>
          </div>

          <Section title="Facts">
            <dl className="grid gap-x-10 md:grid-cols-2">
              <Fact label={country.capitals.length > 1 ? "Capitals" : "Capital"}>{country.capitals.join(", ") || "None"}</Fact>
              <Fact label={country.popYear ? `Population (${country.popYear} estimate)` : "Population"}>{country.population != null ? <CountUp value={country.population} /> : "Not available"}</Fact>
              <Fact label="Area">{country.area ? `${fmtNumber(country.area)} km²` : "Not available"}</Fact>
              <Fact label="Population density">{populationDensity == null ? "Not available" : `${populationDensity >= 10 ? fmtNumber(populationDensity) : populationDensity.toFixed(1)} people per km²`}</Fact>
              <Fact label="Languages">{country.languages.join(", ") || "Not listed"}</Fact>
              <Fact label="Currencies">{country.currencies.map((currency) => `${currency.name}${currency.symbol ? ` (${currency.symbol})` : ""}`).join(", ") || "Not listed"}</Fact>
              <Fact label="Calling code">{country.callingCode || "Not listed"}</Fact>
              <Fact label="Internet domain">{country.tld.join(", ") || "None"}</Fact>
              <Fact label="Status">{country.independent ? "Independent" : "Not independent"}{country.unMember ? ", United Nations member" : ""}</Fact>
              <Fact label="Access to the sea">{country.landlocked ? "Landlocked" : "Has a coastline"}</Fact>
              {country.demonym && <Fact label="People are called">{country.demonym}</Fact>}
            </dl>
          </Section>

          <Section title={locationPoint?.capital ? `Weather in ${capital}` : "Weather"}>
            {!locationPoint ? (
              <div aria-busy="true"><div className="skeleton h-6 w-3/4" /><div className="skeleton mt-3 h-4 w-1/2" /><div className="skeleton mt-6 h-20 w-full" /></div>
            ) : locationPoint.none ? (
              <p className="text-ink2">No location is listed for this country, so there is no weather to show.</p>
            ) : (
              <>
                {!locationPoint.capital && <p className="mb-4 text-sm text-ink3">The capital’s location wasn’t found, so this is the weather near the middle of the country.</p>}
                <WeatherBlock lat={locationPoint.lat} lon={locationPoint.lon} place={locationPoint.capital ? capital : `the middle of ${country.name}`} />
              </>
            )}
          </Section>

          <Section title="Money">
            {country.currencies.length ? <Converter key={country.code} currencies={country.currencies} country={country.name} /> : <p className="text-ink2">No currency is listed for this country.</p>}
          </Section>

          <Section title="Neighbours">
            {country.borders.length === 0 ? (
              <p className="text-ink2">{country.name} has no land borders.</p>
            ) : (
              <ul className="flex flex-wrap gap-3">
                {country.borders.map((borderCode) => {
                  const neighbour = byCode.get(borderCode);
                  return (
                    <li key={borderCode}>
                      <Link to={`/country/${borderCode}`} state={{ returnTo: `${location.pathname}${location.search}` }} className="press press-hover inline-flex items-center gap-2.5 rounded-lg bg-paper py-2 pl-2.5 pr-4 shadow-sm">
                        {neighbour && <Flag c={neighbour} decorative className="h-5 w-auto max-w-[2rem] rounded-[2px]" />}
                        <span className="font-medium">{neighbour ? neighbour.name : borderCode}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Section>
        </div>
      </div>
    </div>
  );
}
