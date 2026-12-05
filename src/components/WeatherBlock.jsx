import { useEffect, useState } from "react";
import { fetchWeather } from "../api/weather.js";
import { describe } from "../lib/wmo.js";
import { placeTime, weekdayShort } from "../lib/format.js";
import { WeatherIcon } from "./Icons.jsx";

export default function WeatherBlock({ lat, lon, place }) {
  const [state, setState] = useState({ status: "loading", data: null, error: "" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const abortController = new AbortController();
    setState({ status: "loading", data: null, error: "" });
    fetchWeather(lat, lon, abortController.signal)
      .then((weatherData) => setState({ status: "ready", data: weatherData, error: "" }))
      .catch((error) => { if (!abortController.signal.aborted) setState({ status: "error", data: null, error: error.name === "AbortError" ? "The request timed out" : error.message }); });
    return () => abortController.abort();
  }, [lat, lon, attempt]);

  if (state.status === "loading")
    return <div aria-busy="true"><div className="skeleton h-6 w-3/4" /><div className="skeleton mt-3 h-4 w-1/2" /><div className="skeleton mt-6 h-20 w-full" /></div>;
  if (state.status === "error")
    return (
      <div role="alert" className="text-ink2">
        <p>Couldn’t load the weather for {place} ({state.error}).</p>
        <button onClick={() => setAttempt((attemptNumber) => attemptNumber + 1)} className="press mt-3 rounded-lg bg-ink px-4 py-2 text-sm font-medium text-white">Try again</button>
      </div>
    );

  const { current: currentWeather, daily: dailyForecast, utc_offset_seconds: utcOffsetSeconds, timezone } = state.data;
  const [weatherDescription] = describe(currentWeather.weather_code);
  return (
    <div>
      <p className="text-xl leading-snug">
        Right now in {place}: <strong className="font-semibold">{Math.round(currentWeather.temperature_2m)}°C</strong>, {weatherDescription.toLowerCase()}.
      </p>
      <p className="mt-1 text-ink2">
        Local time is {placeTime(utcOffsetSeconds)} ({timezone.replace("_", " ")}). Feels like {Math.round(currentWeather.apparent_temperature)}°, humidity {currentWeather.relative_humidity_2m}%, wind {Math.round(currentWeather.wind_speed_10m)} km/h.
      </p>
      <ul className="soft-divider-top mt-6 grid grid-cols-3 gap-2 pt-5 sm:grid-cols-5">
        {dailyForecast.time.map((date, dayIndex) => (
          <li key={date} className="flex flex-col items-center gap-1.5 text-center">
            <span className="text-sm text-ink2">{dayIndex === 0 ? "Today" : weekdayShort(date)}</span>
            <WeatherIcon kind={describe(dailyForecast.weather_code[dayIndex])[1]} size={26} />
            <span className="font-semibold">{Math.round(dailyForecast.temperature_2m_max[dayIndex])}°</span>
            <span className="text-sm text-ink3">{Math.round(dailyForecast.temperature_2m_min[dayIndex])}°</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
