import { createContext, useContext, useMemo } from "react";
import { getAllCountries } from "../api/countries.js";

const Ctx = createContext(null);

export function CountriesProvider({ children }) {
  const value = useMemo(() => {
    const list = getAllCountries();
    return { status: "ready", list, error: "", retry() {}, byCode: new Map(list.map((country) => [country.code, country])) };
  }, []);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useCountries = () => useContext(Ctx);
