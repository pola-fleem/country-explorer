import { useEffect, useMemo, useState } from "react";
import { getCurrencyNames, getRates } from "../api/currency.js";
import { SwapIcon } from "./Icons.jsx";

const POPULAR = ["USD", "EUR", "GBP", "EGP", "SAR", "AED", "JPY", "CNY", "INR", "TRY", "CAD", "AUD", "CHF"];
const KEY = "ce:to";

const money = (amount) => new Intl.NumberFormat("en-US", { maximumFractionDigits: Math.abs(amount) >= 1 ? 2 : 4 }).format(amount);

export default function Converter({ currencies, country }) {
  const ownedCurrencies = currencies.map((currency) => currency.code);
  const [from, setFrom] = useState(ownedCurrencies[0]);
  const [to, setTo] = useState(() => {
    let saved = "USD";
    try { saved = localStorage.getItem(KEY) || "USD"; } catch {}
    return saved === ownedCurrencies[0] ? (saved === "USD" ? "EUR" : "USD") : saved;
  });
  const [isReversed, setIsReversed] = useState(false);
  const [amount, setAmount] = useState("100");
  const [names, setNames] = useState({});
  const [rates, setRates] = useState({ status: "loading", data: null, error: "" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => { const abortController = new AbortController(); getCurrencyNames(abortController.signal).then(setNames).catch(() => {}); return () => abortController.abort(); }, []);

  useEffect(() => {
    const abortController = new AbortController();
    setRates({ status: "loading", data: null, error: "" });
    getRates(from, abortController.signal)
      .then((data) => setRates({ status: "ready", data, error: "" }))
      .catch((error) => { if (!abortController.signal.aborted) setRates({ status: "error", data: null, error: error.message }); });
    return () => abortController.abort();
  }, [from, attempt]);

  const pickTo = (code) => { setTo(code); try { localStorage.setItem(KEY, code); } catch {} };
  const codes = useMemo(() => {
    const all = Object.keys(names);
    const rest = all.filter((currencyCode) => !POPULAR.includes(currencyCode)).sort();
    return { popular: POPULAR.filter((currencyCode) => all.length === 0 || all.includes(currencyCode)), rest };
  }, [names]);
  const label = (currencyCode) => (names[currencyCode] ? `${currencyCode}, ${names[currencyCode]}` : currencyCode);

  const rate = rates.data?.rates?.[to.toLowerCase()];
  const numericAmount = parseFloat(amount.replace(/,/g, ""));
  const valid = Number.isFinite(numericAmount) && numericAmount >= 0;
  const result = valid && rate ? (isReversed ? numericAmount / rate : numericAmount * rate) : null;
  const [displayFrom, displayTo] = isReversed ? [to, from] : [from, to];

  const FromField = (
    ownedCurrencies.length > 1 ? (
      <select value={from} onChange={(event) => setFrom(event.target.value)} aria-label="Currency of this country" className="field h-12 w-full px-3">
        {ownedCurrencies.map((currencyCode) => <option key={currencyCode} value={currencyCode}>{label(currencyCode)}</option>)}
      </select>
    ) : <div className="field flex h-12 items-center px-3">{label(from)}</div>
  );
  const ToField = (
    <select value={to} onChange={(event) => pickTo(event.target.value)} aria-label="Convert to" className="field h-12 w-full px-3">
      <optgroup label="Popular">{codes.popular.map((currencyCode) => <option key={currencyCode} value={currencyCode}>{label(currencyCode)}</option>)}</optgroup>
      {codes.rest.length > 0 && <optgroup label="All currencies">{codes.rest.map((currencyCode) => <option key={currencyCode} value={currencyCode}>{label(currencyCode)}</option>)}</optgroup>}
    </select>
  );

  return (
    <div>
      <div className="grid min-w-0 gap-3 md:grid-cols-[7rem_minmax(0,1fr)_auto_minmax(0,1fr)] md:items-end">
        <label className="block text-sm text-ink2">Amount
          <input value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="decimal" aria-invalid={!valid} className="field mt-1 h-12 w-full px-3 text-base text-ink" />
        </label>
        <div className="min-w-0 text-sm text-ink2"><span className="block">{isReversed ? "From" : `From (${country})`}</span><div className="mt-1 min-w-0 text-ink">{isReversed ? ToField : FromField}</div></div>
        <button onClick={() => setIsReversed((currentValue) => !currentValue)} aria-label="Swap currencies" className="press press-hover grid h-12 w-12 place-items-center justify-self-center rounded-[10px] bg-paper text-ink2 shadow-sm"><SwapIcon /></button>
        <div className="min-w-0 text-sm text-ink2"><span className="block">To</span><div className="mt-1 min-w-0 text-ink">{isReversed ? FromField : ToField}</div></div>
      </div>

      <div aria-live="polite" className="mt-6 min-h-[4rem]">
        {rates.status === "loading" && <div aria-busy="true" className="skeleton h-9 w-2/3" />}
        {rates.status === "error" && (
          <div role="alert" className="text-ink2">
            <p>Exchange rates aren’t available for {from} right now.</p>
            <button onClick={() => setAttempt((attemptNumber) => attemptNumber + 1)} className="press mt-3 rounded-lg bg-ink px-4 py-2 text-sm font-medium text-white">Try again</button>
          </div>
        )}
        {rates.status === "ready" && !valid && <p className="text-ink2">Enter an amount using numbers, for example 100.</p>}
        {rates.status === "ready" && valid && !rate && <p className="text-ink2">There is no rate between {from} and {to}. Pick another currency.</p>}
        {rates.status === "ready" && valid && rate && (
          <>
            <p className="text-2xl font-semibold leading-snug">{money(numericAmount)} {displayFrom} = {money(result)} {displayTo}</p>
            <p className="mt-1 text-sm text-ink3">1 {from} = {money(rate)} {to}. Rates updated {rates.data.date}.</p>
          </>
        )}
      </div>
    </div>
  );
}
