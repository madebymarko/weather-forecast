# Weather Forecast

[![CI](https://github.com/madebymarko/weather-forecast/actions/workflows/ci.yml/badge.svg)](https://github.com/madebymarko/weather-forecast/actions/workflows/ci.yml)

**[Live demo](https://weather-forecast-topaz-beta.vercel.app)**

A fully static weather dashboard built with **React + TypeScript + Vite** and styled with **Tailwind CSS v4**. All data comes from the free [Open-Meteo API](https://open-meteo.com/) — no API key, no backend.

![City cards with current conditions](docs/screenshots/home.png)

## Run it

You need Node.js 24.

```bash
git clone https://github.com/madebymarko/weather-forecast.git
cd weather-forecast
npm ci
npm run dev      # http://localhost:5173
npm run build    # type-check + production bundle → dist/
npm run preview  # serve the production build locally
npm test         # date formatting and API error handling
```

## Features

- **Preset city dashboard** — Harare, Zaka, Bulawayo, Islamabad, and Sandton, each with current temperature, conditions, wind, humidity, and a live per-second local clock.
- **Hourly / Daily / Weekly tabs** — 48-hour, 7-day, and 14-day (two-week grouped) forecasts for any selected location.
- **Location search** — debounced (300 ms) autocomplete backed by the Open-Meteo Geocoding API.
- **Detect my location** — browser Geolocation API with explicit handling for permission-denied, unavailable, timeout, and unsupported browsers.
- **Real timezones** — every timestamp and clock uses the IANA timezone returned by the API (`timezone=auto`) via `Intl.DateTimeFormat`; nothing is hard-coded.

## Where things live

| Path | Role |
|---|---|
| `src/api/openMeteo.ts` | **The entire network layer.** URL building, HTTP + in-body error handling, AbortSignal cancellation, session-lifetime forecast cache. Heavily commented. |
| `src/types/weather.ts` | TypeScript interfaces mirroring the geocoding and forecast responses. |
| `src/hooks/` | `useWeather`, `useGeocoding` (debounce), `useGeolocation` (failure paths), `useLocalClock` (timezone-aware ticking clock). |
| `src/config/cities.ts` | Typed preset city array (coordinates verified against the geocoder). |
| `src/utils/weatherCodes.ts` | WMO weather code → description + icon lookup. |
| `src/utils/localTime.ts` | Formatting helpers for the API's local-time ISO strings. |
| `src/components/` | Presentational components — no fetch calls anywhere in here. |

### A note on reverse geocoding

The Open-Meteo Geocoding API is **forward-only** (name → coordinates); it has no coordinates → name endpoint. So the geolocation feature labels the result **"My location"** with its coordinates as the subtitle. The timezone and all weather data still resolve correctly from the coordinates.

## Deploy to Vercel

The app is 100% static. Push the repo to GitHub and import it in Vercel — it auto-detects Vite (build command `npm run build`, output `dist/`) with zero configuration and no environment variables. Geolocation requires HTTPS, which Vercel provides by default.

## Attribution

Weather data by [Open-Meteo.com](https://open-meteo.com/) (CC BY 4.0).

## Contributing and licence

Please open an issue and wait for a reply before starting work: see [CONTRIBUTING.md](CONTRIBUTING.md).
The code is source-available under [PolyForm Noncommercial 1.0.0](LICENSE.md). Commercial use needs my
written agreement.
