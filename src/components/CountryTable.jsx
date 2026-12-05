import { Link, useLocation } from "react-router-dom";
import { BookmarkIcon } from "./Icons.jsx";
import Flag from "./Flag.jsx";
import { useSaved } from "../hooks/useSaved.jsx";
import { fmtNumber } from "../lib/format.js";

function Head({ label, sortKey, sort, onSort, right }) {
  const isSorted = sort === sortKey;
  return (
    <th scope="col" aria-sort={isSorted ? (sortKey === "name" || sortKey === "region" ? "ascending" : "descending") : "none"} className={`px-3 py-2.5 font-medium ${right ? "text-right" : "text-left"}`}>
      {onSort ? (
        <button onClick={() => onSort(sortKey)} className={`press press-hover rounded-md px-1.5 py-0.5 -mx-1.5 ${isSorted ? "text-ink font-semibold underline decoration-accent decoration-2 underline-offset-4" : "text-ink2"}`}>{label}</button>
      ) : label}
    </th>
  );
}

export default function CountryTable({ items, sort, onSort, onPreview }) {
  const { codes, toggle } = useSaved();
  const location = useLocation();
  const returnTo = `${location.pathname}${location.search}`;
  const maxPopulation = Math.max(1, ...items.map((country) => country.population ?? 0));
  return (
    <>
      <div className="min-w-0 md:hidden">
        <ul aria-label="Countries list" className="space-y-2">
          {items.map((country) => {
            const saved = codes.includes(country.code);
            return (
              <li key={country.code} data-tile className="grid min-w-0 grid-cols-[3rem_minmax(0,1fr)_2.5rem] items-center gap-x-3 rounded-lg bg-paper/70 px-3 py-3 shadow-sm">
                <Flag c={country} decorative className="h-auto max-h-8 w-12 max-w-full rounded-[2px]" />
                <div className="min-w-0">
                  <Link to={`/country/${country.code}`} state={{ returnTo }} onFocus={() => onPreview?.(country.code)} onBlur={() => onPreview?.(null)} className="block break-words font-semibold hover:underline decoration-accent decoration-2">{country.name}</Link>
                  <p className="mt-0.5 truncate text-sm text-ink2">{country.capital || "No capital"}</p>
                  <p className="mt-1 break-words text-xs text-ink3">{country.region} · Pop. {fmtNumber(country.population)} · {fmtNumber(country.area)} km²</p>
                </div>
                <button onClick={() => toggle(country.code)} aria-pressed={saved} aria-label={saved ? `Remove ${country.name} from saved` : `Save ${country.name}`}
                  className={`press press-hover grid h-10 w-10 place-items-center rounded-lg ${saved ? "text-accent" : "text-ink3"}`}>
                  <BookmarkIcon filled={saved} size={18} />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="hidden w-full min-w-0 max-w-full md:block">
        <div className="max-w-full overflow-x-auto overscroll-x-contain">
          <table className="w-full min-w-[640px] text-[15px]">
        <thead className="soft-divider-bottom text-sm">
          <tr>
            <th scope="col" className="w-16 px-3 py-2.5"><span className="sr-only">Flag</span></th>
            <Head label="Country" sortKey="name" sort={sort} onSort={onSort} />
            <Head label="Capital" />
            <Head label="Region" sortKey="region" sort={sort} onSort={onSort} />
            <Head label="Population" sortKey="pop" sort={sort} onSort={onSort} right />
            <Head label="Area (km²)" sortKey="area" sort={sort} onSort={onSort} right />
            <th scope="col" className="w-12 px-3"><span className="sr-only">Save</span></th>
          </tr>
        </thead>
        <tbody>
          {items.map((country) => {
            const saved = codes.includes(country.code);
            return (
              <tr key={country.code} data-tile className="soft-row press-hover"
                onMouseEnter={() => onPreview?.(country.code)} onMouseLeave={() => onPreview?.(null)}>
                <td className="px-3 py-2"><Flag c={country} decorative className="h-6 w-auto max-w-[2.25rem] rounded-[2px]" /></td>
                <td className="px-3 py-2"><Link to={`/country/${country.code}`} state={{ returnTo }} onFocus={() => onPreview?.(country.code)} onBlur={() => onPreview?.(null)} className="font-semibold hover:underline decoration-accent decoration-2">{country.name}</Link></td>
                <td className="px-3 py-2 text-ink2">{country.capital || "None"}</td>
                <td className="px-3 py-2 text-ink2">{country.region}</td>
                <td className="px-3 py-2 text-right">
                  <span className="relative inline-block min-w-[6.5rem] text-right">
                    {country.population != null && <span className="absolute inset-y-1 right-0 -z-0 rounded-sm bg-accent/15" style={{ width: `${Math.max(2, (country.population / maxPopulation) * 100)}%` }} aria-hidden="true" />}
                    <span className="relative px-1">{fmtNumber(country.population)}</span>
                  </span>
                </td>
                <td className="px-3 py-2 text-right text-ink2">{fmtNumber(country.area)}</td>
                <td className="px-3 py-1 text-right">
                  <button onClick={() => toggle(country.code)} aria-pressed={saved} aria-label={saved ? `Remove ${country.name} from saved` : `Save ${country.name}`}
                    className={`press press-hover grid h-10 w-10 place-items-center rounded-lg ${saved ? "text-accent" : "text-ink3"}`}>
                    <BookmarkIcon filled={saved} size={18} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
