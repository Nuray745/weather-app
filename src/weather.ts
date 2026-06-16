import { fetchJson } from "./api";
import {
  Coordinates,
  ApiResult,
  WeatherResponse,
  HourlyForecast
} from "./types";

export async function getWeather(
  coords: Coordinates
): Promise<ApiResult<WeatherResponse>> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}` +
    `&longitude=${coords.lon}` +
    `&current_weather=true` +
    `&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m`;

  return fetchJson<WeatherResponse>(url);
}

export async function getCurrentTemperature(
  coords: Coordinates
): Promise<number | null> {
  const result = await getWeather(coords);

  if (!result.success) {
    return null;
  }

  return result.data.current_weather.temperature;
}

export async function getHourlyForecast(
  coords: Coordinates,
  hours: number
): Promise<HourlyForecast[]> {
  const result = await getWeather(coords);

  if (!result.success) {
    return [];
  }

  const hourly = result.data.hourly;

  const forecasts: HourlyForecast[] = [];

  for (
    let i = 0;
    i < Math.min(hours, hourly.time.length);
    i++
  ) {
    forecasts.push({
      time: hourly.time[i]!,
      temperature: hourly.temperature_2m[i]!,
      humidity: hourly.relative_humidity_2m[i]!,
      windSpeed: hourly.wind_speed_10m[i]!
    });
  }

  return forecasts;
}

export type WeatherCondition =
  | "clear"
  | "cloudy"
  | "fog"
  | "rain"
  | "snow"
  | "storm";

export function getWeatherCondition(
  code: number
): WeatherCondition {
  if (code === 0) return "clear";

  if ([1, 2, 3].includes(code)) {
    return "cloudy";
  }

  if ([45, 48].includes(code)) {
    return "fog";
  }

  if (
    [
      51,
      53,
      55,
      61,
      63,
      65,
      80,
      81,
      82
    ].includes(code)
  ) {
    return "rain";
  }

  if ([71, 73, 75].includes(code)) {
    return "snow";
  }

  return "storm";
}

export function getWeatherDescription(
  code: number
): string {
  switch (code) {
    case 0:
      return "Clear sky";

    case 1:
      return "Mainly clear";

    case 2:
      return "Partly cloudy";

    case 3:
      return "Overcast";

    case 45:
    case 48:
      return "Fog";

    case 51:
    case 53:
    case 55:
      return "Drizzle";

    case 61:
    case 63:
    case 65:
      return "Rain";

    case 71:
    case 73:
    case 75:
      return "Snow";

    case 80:
    case 81:
    case 82:
      return "Rain showers";

    case 95:
      return "Thunderstorm";

    default:
      return "Unknown";
  }
}

export function getWeatherEmoji(
  code: number
): string {
  switch (getWeatherCondition(code)) {
    case "clear":
      return "☀️";

    case "cloudy":
      return "⛅";

    case "fog":
      return "🌫️";

    case "rain":
      return "🌧️";

    case "snow":
      return "❄️";

    default:
      return "⛈️";
  }
}