import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useCountries } from "../hooks/useCountries.jsx";
import { useSaved } from "../hooks/useSaved.jsx";
import { APP_NAME } from "../config.js";
import FlagWall from "../components/FlagWall.jsx";
import { ListState } from "./Explore.jsx";
import BackButton from "../components/BackButton.jsx";

export default function SavedPage() {
  const { status, error, retry, byCode } = useCountries();
  const { codes } = useSaved();
  useEffect(() => { document.title = `Saved countries | ${APP_NAME}`; }, []);
  const items = codes.map((countryCode) => byCode.get(countryCode)).filter(Boolean);

  return (
    <div>
      <BackButton />
      <h1 className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">Saved countries</h1>
      <p className="mt-3 max-w-prose text-lg text-ink2">Countries you saved are kept in this browser.</p>
      <div className="mt-10">
        <ListState status={status} error={error} retry={retry}>
          {codes.length === 0 ? (
            <div className="rounded-xl bg-paper p-6 shadow-sm">
              <p className="font-semibold">You haven’t saved any countries yet.</p>
              <p className="mt-1 text-ink2">Select the bookmark on any country to keep it here.</p>
              <Link to="/explore" className="press mt-4 inline-block rounded-lg bg-ink px-4 py-2 text-sm font-medium text-white">Explore countries</Link>
            </div>
          ) : <FlagWall items={items} />}
        </ListState>
      </div>
    </div>
  );
}
