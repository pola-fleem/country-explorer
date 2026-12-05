import { memo } from "react";
import { Link, useLocation } from "react-router-dom";
import { BookmarkIcon } from "./Icons.jsx";
import Flag from "./Flag.jsx";
import { useSaved } from "../hooks/useSaved.jsx";

const Tile = memo(function Tile({ country, saved, onToggle, onPreview, returnTo }) {
  return (
    <li data-tile className="tile relative">
      <Link
        to={`/country/${country.code}`}
        state={{ returnTo }}
        onMouseEnter={() => onPreview?.(country.code)} onMouseLeave={() => onPreview?.(null)}
        onFocus={() => onPreview?.(country.code)} onBlur={() => onPreview?.(null)}
        className="press block rounded-xl p-2 pr-10 -m-2"
      >
        <span className="flex h-24 items-end">
          <Flag c={country} className="max-h-24 max-w-full rounded-[3px]" />
        </span>
        <span className="tile-name mt-3 block pr-8 font-semibold leading-snug">{country.name}</span>
        <span className="block text-sm text-ink3">{country.capital || "No capital"}</span>
      </Link>
      <button
        onClick={() => onToggle(country.code)}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${country.name} from saved` : `Save ${country.name}`}
        className={`press press-hover absolute right-0 top-[7rem] grid h-10 w-10 place-items-center rounded-lg ${saved ? "text-accent" : "text-ink3"}`}
      >
        <BookmarkIcon filled={saved} size={18} />
      </button>
    </li>
  );
});

export default function FlagWall({ items, onPreview }) {
  const { codes, toggle } = useSaved();
  const location = useLocation();
  const returnTo = `${location.pathname}${location.search}`;
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 min-[400px]:grid-cols-3 sm:gap-x-6 sm:gap-y-9 sm:grid-cols-3 xl:grid-cols-4">
      {items.map((country) => <Tile key={country.code} country={country} saved={codes.includes(country.code)} onToggle={toggle} onPreview={onPreview} returnTo={returnTo} />)}
    </ul>
  );
}
