import { useEffect } from "react";
import { HashRouter, Link, NavLink, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { CountriesProvider } from "./hooks/useCountries.jsx";
import { SavedProvider, useSaved } from "./hooks/useSaved.jsx";
import { APP_NAME } from "./config.js";
import { GlobeLogo } from "./components/Icons.jsx";
import Explore from "./pages/Explore.jsx";
import CountryPage from "./pages/CountryPage.jsx";
import ComparePage from "./pages/ComparePage.jsx";
import SavedPage from "./pages/SavedPage.jsx";
import GamePage from "./pages/GamePage.jsx";
import NotFound from "./pages/NotFound.jsx";
import InstallButton from "./components/InstallButton.jsx";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function Shell() {
  const { codes } = useSaved();
  const location = useLocation();
  const returnTo = `${location.pathname}${location.search}`;
  const link = ({ isActive }) => `press press-hover shrink-0 whitespace-nowrap rounded-lg px-1 py-2 text-xs min-[380px]:px-1.5 min-[380px]:text-[13px] sm:px-3 sm:py-2 sm:text-[15px] ${isActive ? "bg-ink font-medium text-white hover:bg-ink" : "text-ink2"}`;
  return (
    <>
      <header className="sticky top-0 z-20 bg-[var(--bg)]/95 shadow-[0_2px_8px_-6px_rgba(12,42,51,0.28)] backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1240px] flex-col items-center justify-between gap-2 px-4 py-3 sm:flex-row sm:gap-4 sm:px-6 lg:px-8">
          <Link to="/" className="press inline-flex items-center gap-2.5 rounded-lg py-1 font-display text-xl font-bold tracking-tight">
            <GlobeLogo size={26} /> {APP_NAME}
          </Link>
          <nav aria-label="Main" className="nav-scroll flex w-full max-w-full flex-nowrap items-center justify-center gap-0.5 overflow-x-auto sm:w-auto sm:justify-start sm:gap-1 sm:overflow-visible">
            <NavLink to="/" end className={link}>Game</NavLink>
            <NavLink to="/explore" className={link}>Explore</NavLink>
            <NavLink to="/compare" state={{ returnTo }} className={link}>Compare</NavLink>
            <NavLink to="/saved" state={{ returnTo }} className={link}>Saved{codes.length > 0 ? ` (${codes.length})` : ""}</NavLink>
            <InstallButton />
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-[1240px] px-4 pb-14 pt-8 sm:px-6 sm:pb-20 sm:pt-12 lg:px-8 lg:pt-14">
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<GamePage />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/game" element={<Navigate to="/" replace />} />
          <Route path="/country/:code" element={<CountryPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/saved" element={<SavedPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
}

export default function App() {
  return (
    <HashRouter>
      <CountriesProvider>
        <SavedProvider>
          <Shell />
        </SavedProvider>
      </CountriesProvider>
    </HashRouter>
  );
}
