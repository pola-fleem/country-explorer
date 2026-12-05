import { createContext, useCallback, useContext, useMemo, useState } from "react";

const KEY = "ce:saved";
const Ctx = createContext(null);

export function SavedProvider({ children }) {
  const [codes, setCodes] = useState(() => {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
  });
  const toggle = useCallback((code) => {
    setCodes((currentCodes) => {
      const nextCodes = currentCodes.includes(code) ? currentCodes.filter((savedCode) => savedCode !== code) : [...currentCodes, code];
      try { localStorage.setItem(KEY, JSON.stringify(nextCodes)); } catch {}
      return nextCodes;
    });
  }, []);
  const value = useMemo(() => ({ codes, has: (countryCode) => codes.includes(countryCode), toggle }), [codes, toggle]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useSaved = () => useContext(Ctx);
