import { Coordinates } from "./types";
import {
  getWeather,
  getHourlyForecast,
  getWeatherDescription,
  getWeatherEmoji,
  getCurrentTemperature
} from "./weather";

const cities: Record<string, Coordinates> = {
  Berlin: {
    lat: 52.52,
    lon: 13.41
  },

  Paris: {
    lat: 48.85,
    lon: 2.35
  },

  London: {
    lat: 51.51,
    lon: -0.13
  },

  "New York": {
    lat: 40.71,
    lon: -74.01
  }
};

async function displayWeather(
  cityName: string,
  coords: Coordinates
): Promise<void> {
  const result = await getWeather(coords);

  if (!result.success) {
    console.log(`Error loading weather for ${cityName}`);
    return;
  }

  const current = result.data.current_weather;

  console.log(`\nWeather in ${cityName}:`);
  console.log(`Temperature: ${current.temperature}°C`);
  console.log(
    `Condition: ${getWeatherDescription(
      current.weathercode
    )} ${getWeatherEmoji(current.weathercode)}`
  );
  console.log(`Wind: ${current.windspeed} km/h`);

  const forecast = await getHourlyForecast(coords, 6);

  console.log("\nHourly Forecast (next 6 hours):");

  forecast.forEach(item => {
    const time = item.time.split("T")[1] || item.time;

    console.log(
      `${time} - ${item.temperature}°C, ${item.humidity}% humidity`
    );
  });
}

async function compareWeather(
  cityA: string,
  cityB: string
): Promise<void> {
  const coordsA = cities[cityA];
  const coordsB = cities[cityB];

  if (!coordsA || !coordsB) {
    console.log("City not found");
    return;
  }

  const tempA = await getCurrentTemperature(coordsA);
  const tempB = await getCurrentTemperature(coordsB);

  if (tempA === null || tempB === null) {
    console.log("Could not retrieve weather data");
    return;
  }

  console.log(`\nComparing ${cityA} and ${cityB}:`);
  console.log(`${cityA}: ${tempA}°C`);
  console.log(`${cityB}: ${tempB}°C`);

  const diff = Math.abs(tempA - tempB).toFixed(1);

  if (tempA > tempB) {
    console.log(`${cityA} is ${diff}°C warmer`);
  } else {
    console.log(`${cityB} is ${diff}°C warmer`);
  }
}

async function main(): Promise<void> {
  const berlin = cities["Berlin"];

  if (!berlin) {
    console.log("Berlin coordinates not found");
    return;
  }

  await displayWeather("Berlin", berlin);
  await compareWeather("Berlin", "Paris");
}

main();