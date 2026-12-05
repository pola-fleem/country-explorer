import { getJson } from "./http.js";

const primary = (path) => `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/${path}.min.json`;
const mirror = (path) => `https://latest.currency-api.pages.dev/v1/${path}.json`;

async function firstOk(path, signal) {
  try {
    return await getJson(primary(path), signal, 10000);
  } catch (error) {
    if (signal?.aborted) throw error;
    return getJson(mirror(path), signal, 10000);
  }
}

const rateCache = new Map();
let currencyNames = null;

export async function getRates(base, signal) {
  const key = base.toLowerCase();
  if (rateCache.has(key)) return rateCache.get(key);
  const rateData = await firstOk(`currencies/${key}`, signal);
  if (!rateData[key]) throw new Error(`No exchange rates for ${base}`);
  const result = { date: rateData.date, rates: rateData[key] };
  rateCache.set(key, result);
  return result;
}

export async function getCurrencyNames(signal) {
  if (currencyNames) return currencyNames;
  const currencyData = await firstOk("currencies", signal);
  currencyNames = Object.fromEntries(Object.entries(currencyData).filter(([, currencyName]) => currencyName).map(([currencyCode, currencyName]) => [currencyCode.toUpperCase(), currencyName]));
  return currencyNames;
}
