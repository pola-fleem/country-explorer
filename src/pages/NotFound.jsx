import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div>
      <h1 className="font-display text-4xl font-bold tracking-tight">This page doesn’t exist.</h1>
      <p className="mt-3 text-ink2">The address may be mistyped. Go back to the list of countries.</p>
      <Link to="/explore" className="press mt-5 inline-block rounded-lg bg-ink px-4 py-2 text-sm font-medium text-white">Explore countries</Link>
    </div>
  );
}
