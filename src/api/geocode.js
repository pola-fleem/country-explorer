import { getJson } from "./http.js";

export async function geocodeCapital(capital, cca2, signal) {
  const capitalName = capital.split(",")[0].trim();
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(capitalName)}&count=10&language=en&format=json`;
  const response = await getJson(url, signal, 10000);
  const resultsInCountry = (response.results || []).filter((result) => result.country_code === cca2);
  return resultsInCountry.find((result) => result.feature_code === "PPLC") || resultsInCountry[0] || null;
}
