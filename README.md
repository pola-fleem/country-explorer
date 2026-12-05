# Country Explorer

Explore every country in the world. Search, filter and sort, open a country for its facts, live weather in its
capital and a currency converter, compare two countries, and find any country on a real, draggable globe.

Built with React, Vite, Tailwind CSS and GSAP. Frontend only: no server, no API keys.

## Features
- **Explore:** search by name, capital, country code or Arabic name; filter by region and language; sort by name,
  population or area; switch between a flag wall and a sortable table. Filters live in the URL, so links can be shared.
- **Globe:** point at a country and the globe turns to it. Drag to rotate. Opening a country spins the globe from where it stopped.
- **Country page:** facts, live weather and a 5-day outlook for the capital, a currency converter, and clickable neighbours.
- **Compare:** two countries side by side, with bars for population, area and density.
- **Saved:** bookmark countries (kept in this browser).

## Where the data comes from
| Data | Source | How |
| --- | --- | --- |
| Names (also Arabic), codes, capitals, regions, languages, currencies, borders | [mledoze/countries](https://github.com/mledoze/countries) (open data) | bundled snapshot |
| Population | World Bank, via [datasets/population](https://github.com/datasets/population) | bundled snapshot (latest year, usually 2025) |
| Flags | [Flagpedia](https://flagpedia.net) CDN (`flagcdn.com`) | image URLs |
| Capital coordinates | [Open-Meteo Geocoding](https://open-meteo.com/en/docs/geocoding-api) | live, no key |
| Weather in the capital | [Open-Meteo](https://open-meteo.com) | live, no key |
| Exchange rates (200+ currencies, two mirrors) | [Currency-api](https://github.com/fawazahmed0/currency-api) | live, no key |
| Globe outlines | [Natural Earth](https://www.naturalearthdata.com) via the `world-atlas` package | bundled |

**Why a bundled snapshot?** This project first used the REST Countries API (it is still listed as keyless in the
public-apis list), but REST Countries retired its free v3.1 API and its new v5 needs an account and an API key.
Country facts barely change, so they now ship inside the app: the list loads instantly, works offline, and cannot break
when a service changes. Only the things that really change (weather, exchange rates) are fetched live.

The chain that remains: pick a country, look up its capital's coordinates, pass them to the weather API; pass its
currency code to the exchange-rate API.

## Run it
    npm install
    npm run dev

    npm run build

## Install and play offline
Publish the site over HTTPS (the included GitHub Pages workflow does this), then open it in Chrome or Edge on your PC.
Choose **Install app** when the button appears, or use the browser's **Install this site as an app** menu. After the
first online visit, the game shell, country data, globe and game can load without a connection. Weather, exchange rates,
remote flags and web fonts still need internet. Opening `dist/index.html` directly with `file://` does not enable PWA
installation or offline caching; service workers require HTTPS or localhost.

## Refresh the country data
    npm run data

## Put it on GitHub
1. Create a repository and push this folder.
2. Settings > Pages > Source: **GitHub Actions**.
3. The workflow in `.github/workflows/deploy.yml` builds and publishes the site on every push to `main`.

The app uses hash routing (`#/country/EGY`), so it works on GitHub Pages with no extra setup.

## Project structure
    scripts/       build-data.mjs (creates the country snapshot)
    src/
      data/        countries.json (generated snapshot)
      api/         countries.js (snapshot), geocode.js, weather.js, currency.js, http.js
      lib/         format.js (numbers, search text, local time), wmo.js (weather codes), motion.js
      hooks/       useCountries.jsx, useSaved.jsx (bookmarks)
      components/  Globe.jsx, FlagWall.jsx, CountryTable.jsx, WeatherBlock.jsx, Converter.jsx, Flag.jsx, Icons.jsx
      pages/       Explore.jsx, CountryPage.jsx, ComparePage.jsx, SavedPage.jsx, NotFound.jsx

## Known limits
- Population is a yearly estimate, not live. About 34 territories (for example Anguilla or Western Sahara) have no
  World Bank figure and show "Not available".
- The globe uses 110m outlines (175 countries), so very small countries such as Singapore are not coloured.
  Their capital is still marked with a pin.
- If a capital can't be found, the weather is shown for the middle of the country, and the page says so.
- Exchange rates cover the currencies Currency-api lists; others show a clear "not available" message.

## Next step: a backend
A small ASP.NET Core Web API could serve the country data, call the weather and exchange-rate APIs, cache the results,
and store each user's saved countries and rate history in a database.
# country-explorer
