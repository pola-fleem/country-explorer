import { getJson } from "./http.js";

export function fetchWeather(latitude, longitude, signal) {
  const queryString = [
    `latitude=${latitude}`, `longitude=${longitude}`, "timezone=auto", "forecast_days=5",
    "current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day",
    "daily=weather_code,temperature_2m_max,temperature_2m_min",
  ].join("&");
  return getJson(`https://api.open-meteo.com/v1/forecast?${queryString}`, signal, 15000);
}
