import type { Location } from '../types/weather'

/**
 * The preset dashboard cities.
 *
 * Coordinates were cross-checked against the Open-Meteo Geocoding API —
 * notably Zaka (a small town in Masvingo Province), which the geocoder
 * places at (-20.337, 31.464), matching the values below.
 */
export const PRESET_CITIES: Location[] = [
  { id: 'harare', name: 'Harare', country: 'Zimbabwe', latitude: -17.83, longitude: 31.05 },
  { id: 'zaka', name: 'Zaka', country: 'Zimbabwe', admin1: 'Masvingo Province', latitude: -20.34, longitude: 31.47 },
  { id: 'bulawayo', name: 'Bulawayo', country: 'Zimbabwe', latitude: -20.15, longitude: 28.58 },
  { id: 'islamabad', name: 'Islamabad', country: 'Pakistan', latitude: 33.69, longitude: 73.06 },
  { id: 'sandton', name: 'Sandton', country: 'South Africa', admin1: 'Johannesburg', latitude: -26.11, longitude: 28.06 },
]
