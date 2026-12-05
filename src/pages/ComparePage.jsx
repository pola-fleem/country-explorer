import { useEffect, useRef } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useCountries } from "../hooks/useCountries.jsx";
import { density, fmtNumber } from "../lib/format.js";
import { APP_NAME } from "../config.js";
import { ListState } from "./Explore.jsx";
import { SwapIcon } from "../components/Icons.jsx";
import Flag from "../components/Flag.jsx";
import BackButton from "../components/BackButton.jsx";

gsap.registerPlugin(useGSAP);

function ratioText(metricName, firstCountryName, secondCountryName, firstValue, secondValue) {
  if (!firstValue || !secondValue) return null;
  const ratio = firstValue / secondValue;
  if (ratio > 0.95 && ratio < 1.05) return `${firstCountryName} and ${secondCountryName} have about the same ${metricName}.`;
  const [largerCountry, smallerCountry, sizeRatio] = ratio > 1 ? [firstCountryName, secondCountryName, ratio] : [secondCountryName, firstCountryName, 1 / ratio];
  return `${largerCountry} has ${sizeRatio >= 10 ? Math.round(sizeRatio) : sizeRatio.toFixed(1)} times the ${metricName} of ${smallerCountry}.`;
}

export default function ComparePage() {
  const { status, list, error, retry, byCode } = useCountries();
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const countryA = byCode.get(params.get("a")), countryB = byCode.get(params.get("b"));
  const root = useRef(null);
  useEffect(() => { document.title = `Compare countries | ${APP_NAME}`; }, []);

  const updateParam = (key, value) => setParams((currentParams) => {
    const nextParams = new URLSearchParams(currentParams);
    if (value) nextParams.set(key, value);
    else nextParams.delete(key);
    return nextParams;
  }, { replace: true });
  const swap = () => setParams({ ...(countryB && { a: countryB.code }), ...(countryA && { b: countryA.code }) }, { replace: true });

  useGSAP(() => {
    if (!countryA || !countryB) return undefined;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo("[data-bar]", { scaleX: 0 }, { scaleX: 1, transformOrigin: "left center", duration: 0.7, ease: "power3.out", stagger: 0.06 });
    });
    return () => mm.revert();
  }, { dependencies: [countryA?.code, countryB?.code], scope: root, revertOnUpdate: true });

  const picker = (selectionKey, selectedCountry, otherCountry) => (
    <label className="block text-sm text-ink2">{selectionKey === "a" ? "First country" : "Second country"}
      <select value={selectedCountry?.code || ""} onChange={(event) => updateParam(selectionKey, event.target.value)} className="field mt-1 h-12 w-full px-3 text-base text-ink">
        <option value="">Choose a country</option>
        {list.filter((country) => country.code !== otherCountry?.code).map((country) => <option key={country.code} value={country.code}>{country.name}</option>)}
      </select>
    </label>
  );

  const num = (firstCountry, secondCountry, getValue, formatValue) => {
    const maxValue = Math.max(getValue(firstCountry) ?? 0, getValue(secondCountry) ?? 0, 1e-9);
    return [firstCountry, secondCountry].map((country) => (
      <td key={country.code} className="px-3 py-4 align-top">
        <span className="text-lg font-semibold">{formatValue(getValue(country))}</span>
        <span className="mt-2 block h-1.5 rounded-full bg-ink/10"><span data-bar className="block h-full rounded-full bg-accent" style={{ width: `${((getValue(country) ?? 0) / maxValue) * 100}%` }} /></span>
      </td>
    ));
  };
  const txt = (firstCountry, secondCountry, getValue) => [firstCountry, secondCountry].map((country) => <td key={country.code} className="px-3 py-4 align-top">{getValue(country) || "None"}</td>);

  return (
    <div ref={root}>
      <BackButton />
      <h1 className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">Compare two countries</h1>
      <p className="mt-3 max-w-prose text-lg text-ink2">Pick any two countries to see how they differ in size, population and more.</p>

      <div className="mt-8">
        <ListState status={status} error={error} retry={retry}>
          <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
            {picker("a", countryA, countryB)}
            <button onClick={swap} aria-label="Swap the two countries" className="press press-hover grid h-12 w-12 place-items-center justify-self-center rounded-[10px] bg-paper text-ink2 shadow-sm"><SwapIcon /></button>
            {picker("b", countryB, countryA)}
          </div>

          {countryA && countryB ? (
            <>
              <div className="mt-8 space-y-1 text-lg">
                {[ratioText("population", countryA.name, countryB.name, countryA.population, countryB.population), ratioText("area", countryA.name, countryB.name, countryA.area, countryB.area)].filter(Boolean).map((text) => <p key={text}>{text}</p>)}
              </div>
              <div className="mt-6 overflow-x-auto">
                <table className="w-full min-w-[560px] border-collapse text-[16px]">
                  <thead>
                    <tr className="soft-divider-bottom">
                      <td className="w-36" />
                      {[countryA, countryB].map((country) => (
                        <th key={country.code} scope="col" className="px-3 pb-4 text-left align-bottom">
                          <Flag key={country.code} c={country} className="mb-3 h-16 w-auto max-w-[6rem] rounded-[3px]" />
                          <Link to={`/country/${country.code}`} state={{ returnTo: `${location.pathname}${location.search}` }} className="font-display text-2xl font-semibold hover:underline decoration-accent decoration-2">{country.name}</Link>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="[&>tr]:soft-row">
                    <tr><th scope="row" className="px-3 py-4 text-left align-top text-sm font-medium text-ink3">Capital</th>{txt(countryA, countryB, (country) => country.capital)}</tr>
                    <tr><th scope="row" className="px-3 py-4 text-left align-top text-sm font-medium text-ink3">Region</th>{txt(countryA, countryB, (country) => country.subregion || country.region)}</tr>
                    <tr><th scope="row" className="px-3 py-4 text-left align-top text-sm font-medium text-ink3">Population</th>{num(countryA, countryB, (country) => country.population, fmtNumber)}</tr>
                    <tr><th scope="row" className="px-3 py-4 text-left align-top text-sm font-medium text-ink3">Area (km²)</th>{num(countryA, countryB, (country) => country.area, fmtNumber)}</tr>
                    <tr><th scope="row" className="px-3 py-4 text-left align-top text-sm font-medium text-ink3">People per km²</th>{num(countryA, countryB, density, (densityValue) => (densityValue == null ? "–" : densityValue >= 10 ? fmtNumber(densityValue) : densityValue.toFixed(1)))}</tr>
                    <tr><th scope="row" className="px-3 py-4 text-left align-top text-sm font-medium text-ink3">Languages</th>{txt(countryA, countryB, (country) => country.languages.join(", "))}</tr>
                    <tr><th scope="row" className="px-3 py-4 text-left align-top text-sm font-medium text-ink3">Currencies</th>{txt(countryA, countryB, (country) => country.currencies.map((currency) => currency.name).join(", "))}</tr>
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <p className="mt-10 text-ink2">Choose two countries above to start.</p>
          )}
        </ListState>
      </div>
    </div>
  );
}
