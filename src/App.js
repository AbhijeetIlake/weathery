import React from "react";
import "./App.css";

const App = () => {
  async function fetchWeather() {
    const cityInput = document.getElementById("cityInput");
    const result = document.getElementById("result-box");
    const cityHead = document.getElementById("city");

    result.style.display = "none";

    const city = cityInput.value.trim();
    if (!city) {
      result.innerHTML = "<h4>City name is required</h4>";
      cityHead.innerHTML = "";
      return;
    }

    try {
      const geoRes = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&q=${encodeURIComponent(
          city
        )}`
      );
      const geoData = await geoRes.json();
      if (!geoData || geoData.length === 0) {
        result.innerHTML = "<h4>Location not found</h4>";
        cityHead.innerHTML = "";
        return;
      }
      const addr = geoData[0].address;
      const cityLabel =
        addr.city || addr.town || addr.village || addr.hamlet || "Unknown";
      const countryLabel = addr.country || "";
      const lat = geoData[0].lat;
      const lon = geoData[0].lon;

      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=relativehumidity_2m&daily=sunrise,sunset&timezone=auto`
      );
      const weatherData = await weatherRes.json();

      if (!weatherData.current_weather) {
        result.innerHTML = "<h4>Weather data not available</h4>";
        cityHead.innerHTML = "";
        return;
      }

      const codes = {
        0: "Clear sky",
        1: "Mainly clear",
        2: "Partly cloudy",
        3: "Overcast",
        45: "Fog",
        48: "Rime fog",
        51: "Light drizzle",
        53: "Moderate drizzle",
        55: "Dense drizzle",
        61: "Slight rain",
        63: "Moderate rain",
        65: "Heavy rain",
        71: "Light snow",
        73: "Moderate snow",
        75: "Heavy snow",
        80: "Rain showers",
        81: "Moderate showers",
        82: "Violent showers",
        95: "Thunderstorm",
        96: "Thunderstorm with hail",
        99: "Severe thunderstorm with hail",
      };

      const desc = codes[weatherData.current_weather.weathercode] || "Unknown";
      const humidity = weatherData.hourly?.relativehumidity_2m?.[0] || "N/A";

      result.style.display = "block";
      cityHead.innerHTML = `<h2>${cityLabel}, ${countryLabel}</h2>`;
      result.innerHTML = `
        <p><b>Condition:</b> ${desc}</p>
        <p><b>Temperature:</b> ${weatherData.current_weather.temperature} °C</p>
        <p><b>Humidity:</b> ${humidity} %</p>
        <p><b>Wind:</b> ${weatherData.current_weather.windspeed} m/s</p>
        <p><b>Sunrise:</b> ${new Date(
        weatherData.daily.sunrise[0]
      ).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
        <p><b>Sunset:</b> ${new Date(
        weatherData.daily.sunset[0]
      ).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
      `;

      cityInput.value = "";
    } catch {
      result.innerHTML = "<h4>Failed to fetch data</h4>";
      cityHead.innerHTML = "";
    }
  }

  return (
    <>
      <h1>Weathery</h1>
      <div>
        <h2 id="city"></h2>
        <input type="text" id="cityInput" placeholder="Enter city name" />
        <button onClick={fetchWeather}>Search</button>
        <div id="result-box"></div>
      </div>
    </>
  );
};

export default App;
