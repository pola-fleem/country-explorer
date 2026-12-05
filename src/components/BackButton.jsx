import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft } from "./Icons.jsx";

export default function BackButton({ fallback = "/explore" }) {
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = location.state?.returnTo;
  const current = `${location.pathname}${location.search}`;
  const target = typeof returnTo === "string" && returnTo.startsWith("/") && returnTo !== current ? returnTo : fallback;

  return (
    <button
      type="button"
      onClick={() => navigate(target)}
      aria-label="Go back"
      title="Go back"
      className="press press-hover -ml-2 mb-4 grid h-11 w-11 place-items-center rounded-lg text-ink2"
    >
      <ArrowLeft size={24} />
    </button>
  );
}
